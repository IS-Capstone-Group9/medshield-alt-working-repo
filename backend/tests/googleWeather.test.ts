import assert from 'node:assert/strict'
import test from 'node:test'
import {
  clearGoogleWeatherCache,
  evaluateOperationalAlertLevel,
  fetchGoogleCurrentConditions,
  fetchGoogleForecastDays,
  fetchGoogleHourlyHistory,
  fetchGooglePublicAlerts,
  getGoogleOperationalWeather,
  GoogleWeatherError,
  validateWeatherArea,
} from '../src/googleWeather'

test.beforeEach(() => {
  clearGoogleWeatherCache()
})

test('validateWeatherArea accepts valid MedShield areas and rejects invalid ones', () => {
  assert.equal(validateWeatherArea('Quezon'), 'Quezon')
  assert.equal(validateWeatherArea('Batangas'), 'Batangas')
  assert.equal(validateWeatherArea('Camarines Sur'), 'Camarines Sur')
  assert.throws(() => validateWeatherArea('London'), /Unknown weather area/)
  assert.throws(() => validateWeatherArea(''), /Area name is required/)
  assert.throws(() => validateWeatherArea(null), /Area name is required/)
})

test('fetchGoogleCurrentConditions parses payload and caches result', async () => {
  let fetchCount = 0
  const fakeResponse = {
    timeZone: { id: 'Asia/Manila' },
    currentTime: '2026-11-17T01:00:00Z',
    weatherCondition: { type: 'CLOUDY', description: { text: 'Cloudy' }, iconBaseUri: 'https://example.com/icon' },
    temperature: { degrees: 26.5 },
    feelsLikeTemperature: { degrees: 28.0 },
    relativeHumidity: 75,
    wind: { speed: { value: 18 }, gust: { value: 25 }, direction: { cardinal: 'NE' } },
    precipitation: { probability: { percent: 20 }, qpf: { quantity: 1.5 } },
    thunderstormProbability: 5,
    cloudCover: 80,
    uvIndex: 0,
    isDaytime: false,
  }

  const customFetch = async () => {
    fetchCount++
    return new Response(JSON.stringify(fakeResponse), { status: 200 })
  }

  const result1 = await fetchGoogleCurrentConditions('Quezon', { fetch: customFetch as any, apiKey: 'fake-key' })
  assert.equal(result1.area, 'Quezon')
  assert.equal(result1.temperatureC, 26.5)
  assert.equal(result1.windSpeedKph, 18)
  assert.equal(result1.condition.type, 'CLOUDY')
  assert.equal(fetchCount, 1)

  // Second call must be served from cache
  const result2 = await fetchGoogleCurrentConditions('Quezon', { fetch: customFetch as any, apiKey: 'fake-key' })
  assert.equal(result2.temperatureC, 26.5)
  assert.equal(fetchCount, 1, 'Cached response should not trigger additional fetch')
})

test('fetchGoogleForecastDays clamps days between 1 and 10 and parses forecast items', async () => {
  const fakeForecast = {
    timeZone: { id: 'Asia/Manila' },
    forecastDays: [
      {
        displayDate: { year: 2026, month: 11, day: 17 },
        maxTemperature: { degrees: 31.0 },
        minTemperature: { degrees: 24.0 },
        daytimeForecast: {
          precipitation: { probability: { percent: 40 }, qpf: { quantity: 12.0 } },
          wind: { speed: { value: 20 } },
          relativeHumidity: 70,
          weatherCondition: { type: 'RAIN_SHOWERS', description: { text: 'Rain showers' } },
        },
      },
    ],
  }

  let requestedUrl = ''
  const customFetch = async (url: string | URL | Request) => {
    requestedUrl = String(url)
    return new Response(JSON.stringify(fakeForecast), { status: 200 })
  }

  const result = await fetchGoogleForecastDays('Quezon', 15, { fetch: customFetch as any, apiKey: 'fake-key' })
  assert.ok(requestedUrl.includes('days=10'), 'Days should be clamped to 10 max')
  assert.equal(result.forecastDays.length, 1)
  assert.equal(result.forecastDays[0].date, '2026-11-17')
  assert.equal(result.forecastDays[0].maxTempC, 31.0)
  assert.equal(result.forecastDays[0].precipitationQpfMm, 12.0)
})

test('fetchGoogleHourlyHistory clamps hours to 24 and aggregates statistics', async () => {
  const fakeHistory = {
    historyHours: [
      { temperature: { degrees: 24 }, wind: { speed: { value: 10 } }, precipitation: { qpf: { quantity: 5.0 } } },
      { temperature: { degrees: 26 }, wind: { speed: { value: 15 } }, precipitation: { qpf: { quantity: 10.0 } } },
    ],
  }

  let requestedUrl = ''
  const customFetch = async (url: string | URL | Request) => {
    requestedUrl = String(url)
    return new Response(JSON.stringify(fakeHistory), { status: 200 })
  }

  const result = await fetchGoogleHourlyHistory('Quezon', 48, { fetch: customFetch as any, apiKey: 'fake-key' })
  assert.ok(requestedUrl.includes('hours=24'), 'Hours should be clamped to 24 max')
  assert.equal(result.totalPrecipitationMm, 15.0)
  assert.equal(result.maxWindSpeedKph, 15.0)
  assert.equal(result.avgTemperatureC, 25.0)
  assert.equal(result.hoursRecorded, 2)
})

test('evaluateOperationalAlertLevel correctly triggers critical, warning, watch and normal states', () => {
  const baseCurrent: any = {
    windSpeedKph: 15,
    windGustKph: 20,
    precipitationProbabilityPct: 10,
    thunderstormProbabilityPct: 0,
  }

  // 1. Normal
  const normal = evaluateOperationalAlertLevel(baseCurrent, [], [])
  assert.equal(normal.alertLevel, 'normal')

  // 2. Watch via rain probability
  const watch = evaluateOperationalAlertLevel({ ...baseCurrent, precipitationProbabilityPct: 55 }, [], [])
  assert.equal(watch.alertLevel, 'watch')

  // 3. Warning via forecast heavy rain
  const warningForecast = evaluateOperationalAlertLevel(baseCurrent, [], [{
    date: '2026-11-18',
    precipitationQpfMm: 60,
    dayWindSpeedKph: 30,
  } as any])
  assert.equal(warningForecast.alertLevel, 'warning')

  // 4. Critical via official severe alert
  const critical = evaluateOperationalAlertLevel(baseCurrent, [{
    headline: 'Tropical Cyclone Signal No. 3',
    severity: 'EXTREME',
    urgency: 'IMMEDIATE',
  } as any], [])
  assert.equal(critical.alertLevel, 'critical')
  assert.ok(critical.alertReason.includes('Tropical Cyclone Signal No. 3'))
})

test('getGoogleOperationalWeather integrates all components into a complete summary', async () => {
  const customFetch = async (url: string | URL | Request) => {
    const s = String(url)
    if (s.includes('currentConditions:lookup')) {
      return new Response(JSON.stringify({
        timeZone: { id: 'Asia/Manila' },
        currentTime: '2026-11-17T01:00:00Z',
        temperature: { degrees: 25 },
        wind: { speed: { value: 12 } },
        precipitation: { probability: { percent: 10 } },
        weatherCondition: { type: 'CLEAR', description: { text: 'Clear' } },
      }), { status: 200 })
    }
    if (s.includes('forecast/days:lookup')) {
      return new Response(JSON.stringify({
        timeZone: { id: 'Asia/Manila' },
        forecastDays: [{ displayDate: { year: 2026, month: 11, day: 17 } }],
      }), { status: 200 })
    }
    if (s.includes('publicAlerts:lookup')) {
      return new Response(JSON.stringify({
        regionCode: 'PH',
        weatherAlerts: [],
      }), { status: 200 })
    }
    if (s.includes('history/hours:lookup')) {
      return new Response(JSON.stringify({
        historyHours: [{ temperature: { degrees: 24 } }],
      }), { status: 200 })
    }
    return new Response('Not found', { status: 404 })
  }

  const result = await getGoogleOperationalWeather('Quezon', { fetch: customFetch as any, apiKey: 'fake-key' })
  assert.equal(result.area, 'Quezon')
  assert.equal(result.alertLevel, 'normal')
  assert.equal(result.evidenceType, 'operational_live_and_forecast')
  assert.equal(result.source, 'weather.googleapis.com')
  assert.equal(result.publicAlerts.length, 0)
  assert.equal(result.tenDayForecast.length, 1)
  assert.equal(result.recent24hHistorySummary?.hoursRecorded, 1)
})
