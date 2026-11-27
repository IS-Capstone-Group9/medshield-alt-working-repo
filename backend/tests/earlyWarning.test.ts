import test from 'node:test'
import assert from 'node:assert/strict'
import {buildEarlyWarning, EW_TERRITORIES} from '../src/earlyWarning'

const territories = Object.keys(EW_TERRITORIES)
const id = (t: string) => 'PH-PROVINCE-' + t.toUpperCase().replace(/ /g, '-')
function fixture(octRsi: number) {
  const rain = territories.flatMap(t => [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026].flatMap(y => ['09', '10'].map(m => ({territory: t, month: `${y}-${m}`,
    rsi: String(y === 2026 && m === '10' ? (t === 'Quezon' ? octRsi : 0.3) : 0.2 + (y - 2018) * 0.05), rain_mm: '300'}))))
  const cases = territories.flatMap(t => [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026].map(y => ({territory: t, month: `${y}-09`, disease: 'Dengue', cases: y === 2026 ? '200' : '100'})))
  const population = territories.flatMap(t => [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026].map(y => ({territory_id: id(t), year: String(y), population: '1000000'})))
  return {rain, cases, population}
}

test('flags a territory whose latest rain is at or above its 75th percentile for that month, and compares disease with normal', () => {
  const f = fixture(0.9), out = buildEarlyWarning('5df98130b9ec13ef', f.rain, f.cases, f.population)
  assert.equal(out.latest_rain_month, '2026-10'); assert.equal(out.latest_disease_month, '2026-09')
  const q = out.territories.find(t => t.territory === 'Quezon')!, b = out.territories.find(t => t.territory === 'Batangas')!
  assert.equal(q.rain_flag, true); assert.equal(b.rain_flag, false); assert.equal(q.history_years, 8)
  assert.equal(q.disease.Dengue.dii, 20); assert.equal(q.disease.Dengue.normal_dii, 10); assert.equal(q.disease.Dengue.ratio, 2)
  assert.equal(q.disease.Leptospirosis.dii, 0)  // a month with no DOH row counts as zero reported cases
  assert.equal(out.forecast_approved, false)
  assert.equal(out.enso, null)
  const withEnso = buildEarlyWarning('5df98130b9ec13ef', f.rain, f.cases, f.population, [{month: '2026-09', season: 'ASO', oni: '2.46', phase: 'El Nino', strength: 'strong'}])
  assert.equal(withEnso.enso?.oni, 2.46); assert.equal(withEnso.enso?.phase, 'El Nino')
})

test('a territory missing from rainfall fails instead of being left out', () => {
  const f = fixture(0.9)
  assert.throws(() => buildEarlyWarning('5df98130b9ec13ef', f.rain.filter(r => r.territory !== 'Laguna'), f.cases, f.population), /Territory missing/)
})

test('item 5: observed rain season wraps Dec→Jan and prepare-by is one quarter earlier', async () => {
  const {rainSeason} = await import('../src/earlyWarning')
  const m = new Map<string, number>()
  for (const y of [2019, 2020, 2021]) for (let i = 1; i <= 12; i++) m.set(`${y}-${String(i).padStart(2, '0')}`, [12, 1, 2].includes(i) ? 500 : i === 11 ? 300 : 100)
  m.set('2022-01', 999)   // incomplete year is ignored
  const s = rainSeason(m, 2018)!
  assert.deepEqual(s.peak_months, ['Dec', 'Jan', 'Feb']); assert.equal(s.prepare_by, 'Sep'); assert.equal(s.years, 3)
  assert.equal(rainSeason(new Map([['2020-01', 1]]), 2018), null)
})

test('item 6: ENSO phase maps to context text only', async () => {
  const {ensoContext} = await import('../src/earlyWarning')
  assert.match(ensoContext('El Nino'), /dengue/); assert.match(ensoContext('La Niña'), /leptospirosis/); assert.match(ensoContext('Neutral'), /no ENSO-driven/)
})

test('phase 3: temperature anomaly vs the same calendar month, with a dengue watch month two months later', () => {
  const f = fixture(0.5)
  const rain = f.rain.map(r => ({...r, temp_c: r.month === '2026-10' ? (r.territory === 'Quezon' ? '28.6' : '28.0') : '28.0'}))
  const out = buildEarlyWarning('5df98130b9ec13ef', rain, f.cases, f.population)
  const q = out.territories.find(t => t.territory === 'Quezon')!.temperature!, b = out.territories.find(t => t.territory === 'Batangas')!.temperature!
  assert.ok(Math.abs(q.anomaly_c! - 0.6) < 1e-9); assert.equal(q.watch_dengue_from, '2026-12')
  assert.equal(b.anomaly_c, 0); assert.equal(b.watch_dengue_from, null)
  // Without a temperature column the field is null, not zero.
  assert.equal(buildEarlyWarning('5df98130b9ec13ef', f.rain, f.cases, f.population).territories[0].temperature, null)
})
