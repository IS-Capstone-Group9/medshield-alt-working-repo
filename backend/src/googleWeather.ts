import { WEATHER_AREA_COORDINATES, type WeatherArea } from './weatherAreas'

const GOOGLE_WEATHER_BASE_URL = 'https://weather.googleapis.com/v1'

export class GoogleWeatherError extends Error {
  readonly status: number
  readonly code: string

  constructor(message: string, status = 502, code = 'GOOGLE_WEATHER_ERROR') {
    super(message)
    this.name = 'GoogleWeatherError'
    this.status = status
    this.code = code
  }
}

export type GoogleWeatherCondition = {
  type: string
  description: string
  iconUri: string
}

export type GoogleCurrentConditions = {
  area: WeatherArea
  latitude: number
  longitude: number
  timeZone: string
  currentTime: string
  temperatureC: number | null
  feelsLikeC: number | null
  humidityPct: number | null
  windSpeedKph: number | null
  windGustKph: number | null
  windDirectionCardinal: string | null
  precipitationProbabilityPct: number | null
  precipitationQpfMm: number | null
  condition: GoogleWeatherCondition
  thunderstormProbabilityPct: number | null
  cloudCoverPct: number | null
  uvIndex: number | null
  isDaytime: boolean
}

export type GoogleDailyForecastItem = {
  date: string
  maxTempC: number | null
  minTempC: number | null
  maxFeelsLikeC: number | null
  minFeelsLikeC: number | null
  precipitationProbabilityPct: number | null
  precipitationQpfMm: number | null
  condition: GoogleWeatherCondition
  dayRelativeHumidityPct: number | null
  dayWindSpeedKph: number | null
  dayWindGustKph: number | null
  dayThunderstormProbabilityPct: number | null
}

export type GooglePublicAlertItem = {
  alertId?: string
  headline: string
  eventDescription: string
  severity: string
  certainty: string
  urgency: string
  effectiveTime: string
  expireTime: string
  instruction?: string
}

export type GoogleOperationalWeatherSummary = {
  area: WeatherArea
  coordinates: readonly [number, number]
  asOf: string
  timeZone: string
  alertLevel: 'normal' | 'watch' | 'warning' | 'critical'
  alertReason: string
  current: GoogleCurrentConditions
  publicAlerts: GooglePublicAlertItem[]
  tenDayForecast: GoogleDailyForecastItem[]
  recent24hHistorySummary: {
    totalPrecipitationMm: number
    maxWindSpeedKph: number
    avgTemperatureC: number | null
    hoursRecorded: number
  } | null
  evidenceType: 'operational_live_and_forecast'
  source: 'weather.googleapis.com'
}

type CacheEntry<T> = {
  value: T
  expiresAt: number
}

const memoryCache = new Map<string, CacheEntry<unknown>>()

function getCached<T>(key: string): T | null {
  const entry = memoryCache.get(key)
  if (!entry) return null
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key)
    return null
  }
  return entry.value as T
}

function setCached<T>(key: string, value: T, ttlMs: number): void {
  memoryCache.set(key, { value, expiresAt: Date.now() + ttlMs })
}

export function clearGoogleWeatherCache(): void {
  memoryCache.clear()
}

export function getGoogleApiKey(): string {
  const key = process.env.GOOGLE_WEATHER_API_KEY?.trim() || process.env.GOOGLE_MAPS_API_KEY?.trim()
  if (!key) {
    throw new GoogleWeatherError(
      'Google Weather API key is not configured. Set GOOGLE_WEATHER_API_KEY in backend/.env',
      503,
      'GOOGLE_WEATHER_KEY_MISSING'
    )
  }
  return key
}

export function validateWeatherArea(area: unknown): WeatherArea {
  if (typeof area !== 'string' || !area.trim()) {
    throw new GoogleWeatherError('Area name is required', 400, 'INVALID_AREA')
  }
  const normalized = area.trim()
  if (!Object.hasOwn(WEATHER_AREA_COORDINATES, normalized)) {
    throw new GoogleWeatherError(
      `Unknown weather area '${area}'. Supported areas: ${Object.keys(WEATHER_AREA_COORDINATES).join(', ')}`,
      400,
      'UNKNOWN_AREA'
    )
  }
  return normalized as WeatherArea
}

type FetchDependencies = {
  fetch?: typeof fetch
  apiKey?: string
}

export async function fetchGoogleCurrentConditions(
  areaInput: unknown,
  deps: FetchDependencies = {}
): Promise<GoogleCurrentConditions> {
  const area = validateWeatherArea(areaInput)
  const [lat, lon] = WEATHER_AREA_COORDINATES[area]
  const cacheKey = `current:${area}`
  const cached = getCached<GoogleCurrentConditions>(cacheKey)
  if (cached) return cached

  const key = deps.apiKey ?? getGoogleApiKey()
  const fetcher = deps.fetch ?? fetch
  const url = `${GOOGLE_WEATHER_BASE_URL}/currentConditions:lookup?key=${encodeURIComponent(key)}&location.latitude=${lat}&location.longitude=${lon}`

  const response = await fetcher(url)
  if (!response.ok) {
    const errorBody = await response.text().catch(() => '')
    throw new GoogleWeatherError(
      `Google Weather API error (${response.status}): ${errorBody.slice(0, 200)}`,
      response.status >= 500 ? 502 : response.status
    )
  }

  const data = await response.json() as Record<string, any>
  const result: GoogleCurrentConditions = {
    area,
    latitude: lat,
    longitude: lon,
    timeZone: data.timeZone?.id ?? 'Asia/Manila',
    currentTime: data.currentTime ?? new Date().toISOString(),
    temperatureC: typeof data.temperature?.degrees === 'number' ? data.temperature.degrees : null,
    feelsLikeC: typeof data.feelsLikeTemperature?.degrees === 'number' ? data.feelsLikeTemperature.degrees : null,
    humidityPct: typeof data.relativeHumidity === 'number' ? data.relativeHumidity : null,
    windSpeedKph: typeof data.wind?.speed?.value === 'number' ? data.wind.speed.value : null,
    windGustKph: typeof data.wind?.gust?.value === 'number' ? data.wind.gust.value : null,
    windDirectionCardinal: data.wind?.direction?.cardinal ?? null,
    precipitationProbabilityPct: typeof data.precipitation?.probability?.percent === 'number'
      ? data.precipitation.probability.percent
      : null,
    precipitationQpfMm: typeof data.precipitation?.qpf?.quantity === 'number'
      ? data.precipitation.qpf.quantity
      : null,
    condition: {
      type: data.weatherCondition?.type ?? 'UNKNOWN',
      description: data.weatherCondition?.description?.text ?? 'Unknown',
      iconUri: data.weatherCondition?.iconBaseUri ?? '',
    },
    thunderstormProbabilityPct: typeof data.thunderstormProbability === 'number'
      ? data.thunderstormProbability
      : null,
    cloudCoverPct: typeof data.cloudCover === 'number' ? data.cloudCover : null,
    uvIndex: typeof data.uvIndex === 'number' ? data.uvIndex : null,
    isDaytime: Boolean(data.isDaytime),
  }

  setCached(cacheKey, result, 15 * 60 * 1000) // 15 min TTL
  return result
}

export async function fetchGoogleForecastDays(
  areaInput: unknown,
  days = 10,
  deps: FetchDependencies = {}
): Promise<{ area: WeatherArea; timeZone: string; forecastDays: GoogleDailyForecastItem[] }> {
  const area = validateWeatherArea(areaInput)
  const [lat, lon] = WEATHER_AREA_COORDINATES[area]
  const clampedDays = Math.max(1, Math.min(10, days))
  const cacheKey = `forecast:${area}:${clampedDays}`
  const cached = getCached<{ area: WeatherArea; timeZone: string; forecastDays: GoogleDailyForecastItem[] }>(cacheKey)
  if (cached) return cached

  const key = deps.apiKey ?? getGoogleApiKey()
  const fetcher = deps.fetch ?? fetch
  const url = `${GOOGLE_WEATHER_BASE_URL}/forecast/days:lookup?key=${encodeURIComponent(key)}&location.latitude=${lat}&location.longitude=${lon}&days=${clampedDays}`

  const response = await fetcher(url)
  if (!response.ok) {
    const errorBody = await response.text().catch(() => '')
    throw new GoogleWeatherError(
      `Google Forecast API error (${response.status}): ${errorBody.slice(0, 200)}`,
      response.status >= 500 ? 502 : response.status
    )
  }

  const data = await response.json() as Record<string, any>
  const rawList = Array.isArray(data.forecastDays) ? data.forecastDays : []
  const forecastDays: GoogleDailyForecastItem[] = rawList.map((item: any) => {
    const dDate = item.displayDate
    const dateStr = dDate && dDate.year && dDate.month && dDate.day
      ? `${dDate.year}-${String(dDate.month).padStart(2, '0')}-${String(dDate.day).padStart(2, '0')}`
      : (item.interval?.startTime?.slice(0, 10) ?? '')

    const dayPart = item.daytimeForecast ?? {}
    return {
      date: dateStr,
      maxTempC: typeof item.maxTemperature?.degrees === 'number' ? item.maxTemperature.degrees : null,
      minTempC: typeof item.minTemperature?.degrees === 'number' ? item.minTemperature.degrees : null,
      maxFeelsLikeC: typeof item.feelsLikeMaxTemperature?.degrees === 'number' ? item.feelsLikeMaxTemperature.degrees : null,
      minFeelsLikeC: typeof item.feelsLikeMinTemperature?.degrees === 'number' ? item.feelsLikeMinTemperature.degrees : null,
      precipitationProbabilityPct: typeof dayPart.precipitation?.probability?.percent === 'number'
        ? dayPart.precipitation.probability.percent
        : null,
      precipitationQpfMm: typeof dayPart.precipitation?.qpf?.quantity === 'number'
        ? dayPart.precipitation.qpf.quantity
        : null,
      condition: {
        type: dayPart.weatherCondition?.type ?? item.weatherCondition?.type ?? 'UNKNOWN',
        description: dayPart.weatherCondition?.description?.text ?? 'Unknown',
        iconUri: dayPart.weatherCondition?.iconBaseUri ?? '',
      },
      dayRelativeHumidityPct: typeof dayPart.relativeHumidity === 'number' ? dayPart.relativeHumidity : null,
      dayWindSpeedKph: typeof dayPart.wind?.speed?.value === 'number' ? dayPart.wind.speed.value : null,
      dayWindGustKph: typeof dayPart.wind?.gust?.value === 'number' ? dayPart.wind.gust.value : null,
      dayThunderstormProbabilityPct: typeof dayPart.thunderstormProbability === 'number' ? dayPart.thunderstormProbability : null,
    }
  })

  const result = {
    area,
    timeZone: data.timeZone?.id ?? 'Asia/Manila',
    forecastDays,
  }

  setCached(cacheKey, result, 60 * 60 * 1000) // 1 hour TTL
  return result
}

export async function fetchGooglePublicAlerts(
  areaInput: unknown,
  deps: FetchDependencies = {}
): Promise<{ area: WeatherArea; regionCode: string; alerts: GooglePublicAlertItem[] }> {
  const area = validateWeatherArea(areaInput)
  const [lat, lon] = WEATHER_AREA_COORDINATES[area]
  const cacheKey = `alerts:${area}`
  const cached = getCached<{ area: WeatherArea; regionCode: string; alerts: GooglePublicAlertItem[] }>(cacheKey)
  if (cached) return cached

  const key = deps.apiKey ?? getGoogleApiKey()
  const fetcher = deps.fetch ?? fetch
  const url = `${GOOGLE_WEATHER_BASE_URL}/publicAlerts:lookup?key=${encodeURIComponent(key)}&location.latitude=${lat}&location.longitude=${lon}`

  const response = await fetcher(url)
  if (!response.ok) {
    const errorBody = await response.text().catch(() => '')
    throw new GoogleWeatherError(
      `Google Public Alerts API error (${response.status}): ${errorBody.slice(0, 200)}`,
      response.status >= 500 ? 502 : response.status
    )
  }

  const data = await response.json() as Record<string, any>
  const rawAlerts = Array.isArray(data.weatherAlerts) ? data.weatherAlerts : []
  const alerts: GooglePublicAlertItem[] = rawAlerts.map((item: any) => ({
    alertId: item.alertId ?? undefined,
    headline: item.headline ?? item.eventDescription ?? 'Weather Advisory',
    eventDescription: item.eventDescription ?? item.headline ?? '',
    severity: String(item.severity ?? 'UNKNOWN').toUpperCase(),
    certainty: String(item.certainty ?? 'UNKNOWN').toUpperCase(),
    urgency: String(item.urgency ?? 'UNKNOWN').toUpperCase(),
    effectiveTime: item.effectiveTime ?? '',
    expireTime: item.expireTime ?? '',
    instruction: item.instruction ?? undefined,
  }))

  const result = {
    area,
    regionCode: data.regionCode ?? 'PH',
    alerts,
  }

  setCached(cacheKey, result, 15 * 60 * 1000) // 15 min TTL
  return result
}

export async function fetchGoogleHourlyHistory(
  areaInput: unknown,
  hours = 24,
  deps: FetchDependencies = {}
): Promise<{
  area: WeatherArea
  totalPrecipitationMm: number
  maxWindSpeedKph: number
  avgTemperatureC: number | null
  hoursRecorded: number
}> {
  const area = validateWeatherArea(areaInput)
  const [lat, lon] = WEATHER_AREA_COORDINATES[area]
  // Google Weather API allows up to 24 hours only. Anything > 24 results in 400.
  const clampedHours = Math.max(1, Math.min(24, hours))
  const cacheKey = `history:${area}:${clampedHours}`
  const cached = getCached<{
    area: WeatherArea
    totalPrecipitationMm: number
    maxWindSpeedKph: number
    avgTemperatureC: number | null
    hoursRecorded: number
  }>(cacheKey)
  if (cached) return cached

  const key = deps.apiKey ?? getGoogleApiKey()
  const fetcher = deps.fetch ?? fetch
  const url = `${GOOGLE_WEATHER_BASE_URL}/history/hours:lookup?key=${encodeURIComponent(key)}&location.latitude=${lat}&location.longitude=${lon}&hours=${clampedHours}`

  const response = await fetcher(url)
  if (!response.ok) {
    const errorBody = await response.text().catch(() => '')
    throw new GoogleWeatherError(
      `Google Hourly History API error (${response.status}): ${errorBody.slice(0, 200)}`,
      response.status >= 500 ? 502 : response.status
    )
  }

  const data = await response.json() as Record<string, any>
  const rawHours = Array.isArray(data.historyHours) ? data.historyHours : []
  let totalPrecipMm = 0
  let maxWindKph = 0
  const temps: number[] = []

  for (const h of rawHours) {
    const precip = h.precipitation?.qpf?.quantity
    if (typeof precip === 'number' && Number.isFinite(precip)) totalPrecipMm += precip
    const wind = h.wind?.speed?.value
    if (typeof wind === 'number' && Number.isFinite(wind)) maxWindKph = Math.max(maxWindKph, wind)
    const t = h.temperature?.degrees
    if (typeof t === 'number' && Number.isFinite(t)) temps.push(t)
  }

  const avgTemp = temps.length ? temps.reduce((a, b) => a + b, 0) / temps.length : null
  const result = {
    area,
    totalPrecipitationMm: Math.round(totalPrecipMm * 10) / 10,
    maxWindSpeedKph: Math.round(maxWindKph * 10) / 10,
    avgTemperatureC: avgTemp !== null ? Math.round(avgTemp * 10) / 10 : null,
    hoursRecorded: rawHours.length,
  }

  setCached(cacheKey, result, 30 * 60 * 1000) // 30 min TTL
  return result
}

export function evaluateOperationalAlertLevel(
  current: GoogleCurrentConditions,
  alerts: GooglePublicAlertItem[],
  forecastDays: GoogleDailyForecastItem[]
): { alertLevel: 'normal' | 'watch' | 'warning' | 'critical'; alertReason: string } {
  // 1. Check official public weather alerts
  if (alerts.length > 0) {
    for (const alert of alerts) {
      if (alert.severity === 'EXTREME' || alert.urgency === 'IMMEDIATE') {
        return { alertLevel: 'critical', alertReason: `Official Severe Weather Alert: ${alert.headline}` }
      }
      if (alert.severity === 'SEVERE' || alert.severity === 'HIGH') {
        return { alertLevel: 'warning', alertReason: `Official Weather Warning: ${alert.headline}` }
      }
    }
    return { alertLevel: 'watch', alertReason: `Official Weather Advisory: ${alerts[0].headline}` }
  }

  // 2. Check current conditions
  if ((current.windSpeedKph ?? 0) >= 60 || (current.windGustKph ?? 0) >= 80) {
    return { alertLevel: 'critical', alertReason: `Severe winds detected: ${current.windSpeedKph} km/h (gusts ${current.windGustKph} km/h)` }
  }
  if ((current.windSpeedKph ?? 0) >= 40 || (current.precipitationProbabilityPct ?? 0) >= 80) {
    return { alertLevel: 'warning', alertReason: `High winds (${current.windSpeedKph} km/h) or very high precipitation probability (${current.precipitationProbabilityPct}%)` }
  }
  if ((current.thunderstormProbabilityPct ?? 0) >= 50 || (current.precipitationProbabilityPct ?? 0) >= 50) {
    return { alertLevel: 'watch', alertReason: `Elevated thunderstorm or rain probability (${current.precipitationProbabilityPct}%)` }
  }

  // 3. Check near-term forecast (next 3 days)
  const next3Days = forecastDays.slice(0, 3)
  for (const day of next3Days) {
    if ((day.dayWindSpeedKph ?? 0) >= 50 || (day.precipitationQpfMm ?? 0) >= 50) {
      return { alertLevel: 'warning', alertReason: `Heavy rain (≥50mm) or strong winds forecasted for ${day.date}` }
    }
    if ((day.precipitationProbabilityPct ?? 0) >= 70 || (day.dayThunderstormProbabilityPct ?? 0) >= 70) {
      return { alertLevel: 'watch', alertReason: `High precipitation probability forecasted for ${day.date}` }
    }
  }

  return { alertLevel: 'normal', alertReason: 'Weather conditions within normal operational thresholds' }
}

export async function getGoogleOperationalWeather(
  areaInput: unknown,
  deps: FetchDependencies = {}
): Promise<GoogleOperationalWeatherSummary> {
  const area = validateWeatherArea(areaInput)
  const [lat, lon] = WEATHER_AREA_COORDINATES[area]

  const [current, forecastRes, alertsRes, historyRes] = await Promise.all([
    fetchGoogleCurrentConditions(area, deps),
    fetchGoogleForecastDays(area, 10, deps),
    fetchGooglePublicAlerts(area, deps),
    fetchGoogleHourlyHistory(area, 24, deps).catch(() => null),
  ])

  const { alertLevel, alertReason } = evaluateOperationalAlertLevel(current, alertsRes.alerts, forecastRes.forecastDays)

  return {
    area,
    coordinates: [lat, lon] as const,
    asOf: new Date().toISOString(),
    timeZone: current.timeZone,
    alertLevel,
    alertReason,
    current,
    publicAlerts: alertsRes.alerts,
    tenDayForecast: forecastRes.forecastDays,
    recent24hHistorySummary: historyRes,
    evidenceType: 'operational_live_and_forecast',
    source: 'weather.googleapis.com',
  }
}
