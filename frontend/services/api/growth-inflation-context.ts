import { getJson } from './api-client'

/**
 * Sales Analysis → Growth & Margin: compact Medicine Price Inflation Context (PSA 06.1.1).
 * External diagnostic benchmark (decision 040); helps separate real sales/basket growth from
 * general Philippine medicine inflation without modifying any Gold KPI or forecast.
 */

interface AnnualCpi {
  region: string
  region_code: string
  year: number
  months_covered: number
  avg_medicines_cpi: number
  avg_all_items_cpi: number
  yoy_medicines_pct: number | null
  deflator_vs_2021: number | null
}

interface CpiSummary {
  region_code: string
  latest_month: string
  medicines_cum_change_vs_2021_01_pct: number | null
}

interface Payload {
  medicines_cpi_summary: CpiSummary[]
  medicines_cpi_annual: AnnualCpi[]
  source: { psa_cpi_period: string; cpi_sha256: string }
}

interface MarginDriverYear {
  year: number
  months: number
  net_php: number
}

interface MarginDriversPayload {
  years: MarginDriverYear[]
}

const fmtPesoM = (v: number) => `₱${(v / 1e6).toFixed(1)}M`
const fmtSignedPct = (v: number | null) =>
  v === null || !Number.isFinite(v) ? '–' : `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(1)}%`

const STYLE = `
#growthInflationContext { margin-top: 14px; border: 1px solid #e2e8f0; border-radius: 10px; background: #ffffff; padding: 12px 16px; }
#growthInflationContext > summary { cursor: pointer; font-weight: 700; font-size: 13.5px; color: #0f2a44; list-style: none; display: flex; justify-content: space-between; align-items: center; gap: 10px; }
#growthInflationContext > summary::-webkit-details-marker { display: none; }
#growthInflationContext > summary > span:first-child { display: inline-flex; align-items: center; gap: 8px; }
#growthInflationContext > summary > span:first-child::before { content: '▸'; font-size: 12px; color: #475569; transition: transform 0.15s ease; }
#growthInflationContext[open] > summary > span:first-child::before { transform: rotate(90deg); }
#growthInflationContext .gic-pill { font-size: 11px; font-weight: 600; padding: 2px 9px; border-radius: 999px; background: #eff6ff; color: #1e3a5f; border: 1px solid #dbeafe; }
#growthInflationContext .gic-lead { margin: 10px 0; font-size: 12.5px; color: #334155; line-height: 1.5; }
#growthInflationContext .gic-scroll { overflow-x: auto; max-width: 100%; }
#growthInflationContext table { width: 100%; border-collapse: collapse; font-size: 12px; font-variant-numeric: tabular-nums; }
#growthInflationContext th, #growthInflationContext td { padding: 7px 9px; border-bottom: 1px solid #f1f5f9; text-align: left; white-space: nowrap; }
#growthInflationContext th { border-bottom: 1px solid #cbd5e1; color: #64748b; font-weight: 600; }
#growthInflationContext th.num, #growthInflationContext td.num { text-align: right; }
#growthInflationContext .gic-note { margin: 8px 0 0; font-size: 11.5px; color: #64748b; }
`

export function installGrowthInflationContext(root: HTMLElement) {
  const growth = root.querySelector<HTMLElement>('#salesOutputPanel-growth')
  if (!growth) return () => {}

  const details = document.createElement('details')
  details.id = 'growthInflationContext'
  details.className = 'growth-more'
  details.setAttribute('data-runtime-panel', '')
  details.dataset.summaryLayout = 'done'
  details.innerHTML = `<style>${STYLE}</style>
    <summary>
      <span>Medicine price inflation benchmark (PSA 2021–2026)</span>
      <span class="gic-pill">Diagnostic context · Not Gold sales</span>
    </summary>
    <p id="gicStatus" class="gic-lead" role="status">Open to compare nominal sales growth against official Philippine medicine inflation.</p>
    <div id="gicBody" hidden>
      <p id="gicLead" class="gic-lead"></p>
      <div class="gic-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="CALABARZON annual medicines CPI and real-value deflator">
        <table id="gicTable" class="product-table"></table>
      </div>
      <p id="gicNote" class="gic-note"></p>
    </div>`

  growth.append(details)

  const q = <T extends HTMLElement = HTMLElement>(id: string) => details.querySelector<T>('#' + id)!
  let loaded = false
  let loading = false
  let disposed = false
  const controller = new AbortController()

  const load = () => {
    if (loaded || loading) return
    loading = true
    q('gicStatus').textContent = 'Loading PSA Medicines CPI from Databricks…'
    q('gicStatus').hidden = false
    Promise.all([
      getJson<Payload>('/api/external/regional-market-context?region=ALL&medical_scope=strict', { signal: controller.signal }),
      getJson<MarginDriversPayload>('/api/sales/margin-drivers', { signal: controller.signal }).catch(() => null),
    ])
      .then(([d, md]) => {
        if (disposed) return
        const iva = d.medicines_cpi_summary.find((c) => c.region_code === 'IV-A')
        const ivb = d.medicines_cpi_summary.find((c) => c.region_code === 'IV-B')
        const v = d.medicines_cpi_summary.find((c) => c.region_code === 'V')
        const fmt = (x?: CpiSummary) =>
          x && x.medicines_cum_change_vs_2021_01_pct !== null ? `+${x.medicines_cum_change_vs_2021_01_pct.toFixed(1)}%` : '–'

        const salesByYear = new Map<number, MarginDriverYear>((md?.years ?? []).map((y) => [y.year, y]))
        const rows = d.medicines_cpi_annual.filter((r) => r.region_code === 'IV-A').sort((a, b) => a.year - b.year)
        const hasSales = rows.some((r) => salesByYear.has(r.year))

        let realNote = ''
        if (hasSales) {
          const y21 = salesByYear.get(2021)
          const y25 = salesByYear.get(2025)
          const c25 = rows.find((r) => r.year === 2025)
          if (y21 && y25 && y21.net_php > 0 && c25?.deflator_vs_2021) {
            const nomChg = ((y25.net_php / y21.net_php) - 1) * 100
            const real25 = y25.net_php / c25.deflator_vs_2021
            const realChg = ((real25 / y21.net_php) - 1) * 100
            realNote = ` From 2021 to 2025 (full years), recorded net sales changed ${fmtSignedPct(nomChg)} nominal vs ${fmtSignedPct(realChg)} in constant 2021 pesos (CALABARZON Medicines CPI deflator ${c25.deflator_vs_2021.toFixed(2)}×).`
          }
        }

        q('gicLead').textContent = `Official medicine prices rose ${fmt(iva)} in CALABARZON (MedShield's primary territory), ${fmt(ivb)} in MIMAROPA, and ${fmt(v)} in Bicol from Jan 2021 to ${iva?.latest_month ?? '2026-10'}.${realNote || ' Divide nominal peso sales or value-per-receipt growth by the deflator below to estimate real volume growth.'}`

        const tb = q<HTMLTableElement>('gicTable')
        tb.replaceChildren()
        const head = tb.createTHead().insertRow()
        const cols: Array<[string, boolean]> = hasSales
          ? [
              ['Year', false],
              ['CPI mo', true],
              ['Medicine CPI', true],
              ['CPI YoY', true],
              ['Deflator vs 2021', true],
              ['Nominal net sales', true],
              ['Real sales (2021 ₱)', true],
              ['Nominal vs Real YoY', true],
            ]
          : [
              ['Year', false],
              ['Months', true],
              ['Medicine price index', true],
              ['Yearly inflation', true],
              ['Price level vs 2021', true],
              ['₱1.00M (2021) equals', true],
            ]
        for (const [label, isNum] of cols) {
          const th = document.createElement('th')
          th.scope = 'col'
          th.textContent = label
          th.classList.toggle('num', isNum)
          head.append(th)
        }
        const body = tb.createTBody()
        let prevFull: { year: number; nom: number; real: number } | null = null
        for (const r of rows) {
          const tr = body.insertRow()
          const yoy = fmtSignedPct(r.yoy_medicines_pct)
          const defl = r.deflator_vs_2021 !== null ? `${r.deflator_vs_2021.toFixed(2)}×` : '–'
          if (hasSales) {
            const s = salesByYear.get(r.year)
            const nom = s ? s.net_php : null
            const real = nom !== null && r.deflator_vs_2021 && r.deflator_vs_2021 > 0 ? nom / r.deflator_vs_2021 : null
            const isFull = s ? s.months === 12 : false
            let yoyPair = '–'
            if (isFull && nom !== null && real !== null && prevFull && prevFull.year === r.year - 1 && prevFull.nom > 0 && prevFull.real > 0) {
              const nomYoy = ((nom / prevFull.nom) - 1) * 100
              const realYoy = ((real / prevFull.real) - 1) * 100
              yoyPair = `${fmtSignedPct(nomYoy)} / ${fmtSignedPct(realYoy)}`
            } else if (s && s.months < 12) {
              yoyPair = `YTD (${s.months} mo)`
            }
            if (isFull && nom !== null && real !== null) {
              prevFull = { year: r.year, nom, real }
            }
            const vals = [
              String(r.year),
              String(r.months_covered),
              r.avg_medicines_cpi.toFixed(1),
              yoy,
              defl,
              nom !== null ? fmtPesoM(nom) : '–',
              real !== null ? fmtPesoM(real) : '–',
              yoyPair,
            ]
            vals.forEach((val, idx) => {
              const td = tr.insertCell()
              td.textContent = val
              td.classList.toggle('num', idx > 0)
            })
          } else {
            const eq = r.deflator_vs_2021 !== null ? `₱${r.deflator_vs_2021.toFixed(2)}M` : '–'
            const vals = [String(r.year), String(r.months_covered), r.avg_medicines_cpi.toFixed(1), yoy, defl, eq]
            vals.forEach((val, idx) => {
              const td = tr.insertCell()
              td.textContent = val
              td.classList.toggle('num', idx > 0)
            })
          }
        }
        q('gicNote').textContent = `Source: PSA OpenSTAT Medicines CPI (06.1.1, 2018=100 · ${d.source.psa_cpi_period} · SHA-256 ${d.source.cpi_sha256.slice(0, 12)}…). Real (2021 ₱) figures are an external diagnostic benchmark (nominal net sales ÷ CALABARZON Medicines CPI deflator); partial-year YTD rows are never compared directly against full years. Gold sales and forecasts are unchanged.`
        q('gicStatus').hidden = true
        q('gicBody').hidden = false
        loaded = true
      })
      .catch(() => {
        if (!disposed && !controller.signal.aborted) {
          q('gicStatus').textContent = 'Official medicine inflation benchmark is unavailable. No substitute values are used.'
          q('gicStatus').hidden = false
          q('gicBody').hidden = true
        }
      })
      .finally(() => { loading = false })
  }

  details.addEventListener('toggle', () => {
    if (details.open) load()
  })

  return () => {
    disposed = true
    controller.abort()
    details.remove()
  }
}
