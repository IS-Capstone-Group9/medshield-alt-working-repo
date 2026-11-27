import { getSalesDiagnostics } from './diagnostics.service'
import type { DiagnosticContribution, DiagnosticDimension, DiagnosticScope, SalesDiagnostics } from '@/types/diagnostics.types'

const PAGE_SIZE = 10
const exactPesos = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 0, maximumFractionDigits: 2 })
const money = (value: number | null) => value == null ? 'Unavailable' : value.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 2 })
const rate = (value: number | null) => value == null ? 'Unavailable' : `${value.toFixed(2)}%`
const dateFormat = new Intl.DateTimeFormat('en-GB', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
const dateRange = (start: string, end: string) => dateFormat.formatRange(new Date(start), new Date(end))
const dateRangeForComparison = (scope: SalesDiagnostics['scope']) =>
  `${dateRange(scope.start_date, scope.end_date)} vs ${dateRange(scope.prior_start_date, scope.prior_end_date)}`

const dimensions: DiagnosticDimension[] = ['sector', 'area', 'product', 'month']
const dimensionLabels: Record<DiagnosticDimension, string> = {
  sector: 'Buyer group',
  area: 'Area',
  product: 'Product',
  month: 'Month',
}
const dimensionPlurals: Record<DiagnosticDimension, [string, string]> = {
  sector: ['buyer group', 'buyer groups'],
  area: ['area', 'areas'],
  product: ['product', 'products'],
  month: ['month', 'months'],
}
const hypotheses = [
  ['Contract or buyer shift', 'Contracts, purchase orders, and account records linked to transactions.'],
  ['Price or product mix', 'Reviewed product identities, comparable packaging/units, and invoices.'],
  ['Stock or supplier delay', 'Dated inventory levels, lost orders, deliveries, and supplier lead times.'],
  ['Disease or weather effect', 'Approved geographic and temporal joins, uncertainty, and competing factors.'],
] as const

/** Every signed partition must explain the same matched-period difference. */
export function diagnosticReconciliation(data: SalesDiagnostics): boolean {
  if (data.totals.delta == null) return true
  return dimensions.every(key => Math.abs(data.contributions[key].reduce((sum, row) => sum + (row.delta ?? 0), 0) - data.totals.delta!) <= 0.02)
}

function compactAmount(value: number | null): string {
  if (value === null) return 'Unavailable'
  const abs = Math.abs(value)
  if (abs >= 1_000_000_000) return '₱' + (abs / 1_000_000_000).toLocaleString('en-PH', { maximumFractionDigits: 2 }) + 'B'
  if (abs >= 10_000_000) return '₱' + (abs / 1_000_000).toLocaleString('en-PH', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + 'M'
  if (abs >= 1_000_000) return '₱' + (abs / 1_000_000).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + 'M'
  if (abs >= 10_000) return '₱' + (abs / 1_000).toLocaleString('en-PH', { maximumFractionDigits: 1 }) + 'K'
  return exactPesos.format(abs)
}

function compactSigned(value: number | null): string {
  if (value === null) return 'Unavailable'
  if (value === 0) return '₱0'
  return (value > 0 ? '+' : '−') + compactAmount(value)
}

function compactTotal(value: number | null): string {
  if (value === null) return 'Unavailable'
  if (value < 0) return '−' + compactAmount(value)
  return compactAmount(value)
}

function compactPercent(value: number | null, signed = false): string {
  if (value === null) return '—'
  if (value === 0) return '0%'
  const abs = Math.abs(value)
  const formatted = abs < 0.05 ? '<0.1%' : abs.toLocaleString('en-PH', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%'
  if (!signed) return formatted
  return (value > 0 ? '+' : '−') + formatted
}

function narrowScope(scope: DiagnosticScope, dimension: DiagnosticDimension, row: DiagnosticContribution): DiagnosticScope {
  if (dimension !== 'month') return { ...scope, [dimension === 'product' ? 'product_id' : dimension]: row.key, label: row.label }
  const end = new Date(Date.UTC(Number(row.key.slice(0, 4)), Number(row.key.slice(5, 7)), 0)).toISOString().slice(0, 10)
  return { ...scope, start_date: [scope.start_date, row.key + '-01'].sort().at(-1)!, end_date: [scope.end_date, end].sort()[0], label: row.label }
}

function computeBarScale(rows: DiagnosticContribution[]) {
  let maxPos = 0
  let maxNeg = 0
  for (const row of rows) {
    if (row.delta == null) continue
    if (row.delta > maxPos) maxPos = row.delta
    if (row.delta < 0 && -row.delta > maxNeg) maxNeg = -row.delta
  }
  const totalSpan = maxPos + maxNeg
  if (totalSpan === 0) return { zeroPct: 50, widthPct: () => 0 }
  if (maxNeg === 0) return { zeroPct: 4, widthPct: (delta: number) => (Math.abs(delta) / maxPos) * 90 }
  if (maxPos === 0) return { zeroPct: 96, widthPct: (delta: number) => (Math.abs(delta) / maxNeg) * 90 }
  const rawZero = 6 + (maxNeg / totalSpan) * 88
  if (rawZero < 14) return { zeroPct: 14, widthPct: (delta: number) => (Math.abs(delta) / maxPos) * 82 }
  if (rawZero > 86) return { zeroPct: 86, widthPct: (delta: number) => (Math.abs(delta) / maxNeg) * 82 }
  return { zeroPct: rawZero, widthPct: (delta: number) => (Math.abs(delta) / totalSpan) * 88 }
}

function createIcon(pathMarkup: string, size = 15): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('width', String(size))
  svg.setAttribute('height', String(size))
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '2')
  svg.setAttribute('aria-hidden', 'true')
  svg.innerHTML = pathMarkup
  return svg
}

export function installDiagnosticPanel(root: HTMLElement): () => void {
  const host = root.querySelector<HTMLElement>('#page-revenue')
  if (!host) return () => {}
  const section = document.createElement('section')
  section.id = 'salesDiagnosticInvestigation'
  section.innerHTML = `<div class="investigation-toolbar">
      <button type="button" class="btn btn-secondary" id="diagnosticDates" aria-controls="diagnosticDateForm" aria-expanded="false">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>
        Change dates
      </button>
    </div>
    <form class="chart-card diagnostic-controls" id="diagnosticDateForm" hidden>
      <label>From <input id="diagnosticStart" type="date" min="2017-01-01" required></label>
      <label>Through <input id="diagnosticEnd" type="date" min="2017-01-01" required></label>
      <button type="submit" class="btn btn-primary" id="diagnosticRun">Analyze dates</button>
      <button type="button" class="btn btn-secondary" id="diagnosticScope">Use dashboard dates</button>
    </form>
    <div class="diagnostic-controls investigation-scope" id="diagnosticScopeBar" hidden>
      <p id="diagnosticBreadcrumb" aria-live="polite"></p>
      <button type="button" class="btn btn-secondary" id="diagnosticBack" disabled>Back one level</button>
    </div>
    <div class="investigation-status">
      <p id="diagnosticStatus" role="status">Choose dates or select a point on a sales chart.</p>
      <button type="button" class="btn btn-secondary" id="diagnosticRetry" hidden>Retry</button>
    </div>
    <div id="diagnosticResults" hidden></div>`
  host.append(section)
  const find = <T extends HTMLElement = HTMLElement>(id: string) => section.querySelector<T>('#' + id)!
  const dateForm = find<HTMLFormElement>('diagnosticDateForm')
  const dateButton = find<HTMLButtonElement>('diagnosticDates')
  const start = find<HTMLInputElement>('diagnosticStart')
  const end = find<HTMLInputElement>('diagnosticEnd')
  const status = find('diagnosticStatus')
  const results = find('diagnosticResults')

  let disposed = false
  let revision = 0
  let scope: DiagnosticScope | null = null
  let result: SalesDiagnostics | null = null
  let dimension: DiagnosticDimension = 'sector'
  let page = 1
  let investigationNotes = ''
  const history: DiagnosticScope[] = []

  const setDateFormOpen = (open: boolean) => {
    dateForm.hidden = !open
    dateButton.setAttribute('aria-expanded', String(open))
  }
  const updateHeaderScope = (label: string | null) => {
    if (label) host.dataset.diagnosticScopeLabel = label
    else delete host.dataset.diagnosticScopeLabel
  }
  const activate = () => {
    if (!host.classList.contains('active')) root.querySelector<HTMLElement>('[data-dashboard-page="revenue"]')?.click()
    if (host.getAttribute('data-sales-output') !== 'diagnostics') root.querySelector<HTMLButtonElement>('[data-sales-output-tab="diagnostics"]')?.click()
    section.scrollIntoView({ block: 'nearest' })
  }

  let controller: AbortController | null = null
  const request = async (next: DiagnosticScope, remember = true) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(next.start_date) || !/^\d{4}-\d{2}-\d{2}$/.test(next.end_date) || next.start_date > next.end_date) {
      status.classList.remove('sr-only')
      status.textContent = 'Choose valid dates with From on or before Through.'
      return
    }
    if (disposed) return
    controller?.abort()
    controller = new AbortController()
    if (remember && scope) history.push(scope)
    investigationNotes = ''
    scope = { ...next }
    result = null
    page = 1
    const requestRevision = ++revision
    if (dateForm.contains(document.activeElement) || results.contains(document.activeElement)) dateButton.focus()
    setDateFormOpen(false)
    results.hidden = true
    results.replaceChildren()
    updateHeaderScope(null)
    find<HTMLButtonElement>('diagnosticBack').disabled = history.length === 0
    find<HTMLButtonElement>('diagnosticRetry').hidden = true
    start.value = scope.start_date
    end.value = scope.end_date
    const scopeLabels = [...new Set([scope.label, scope.product_id, scope.area, scope.sector === 'All' ? null : scope.sector,
      scope.region, scope.territory, scope.category === 'All' ? null : scope.category].filter(Boolean))]
    find('diagnosticBreadcrumb').textContent = scopeLabels.length ? `Filtered scope: ${scopeLabels.join(' · ')}` : ''
    find('diagnosticScopeBar').hidden = !scopeLabels.length && history.length === 0
    status.classList.remove('sr-only')
    status.textContent = 'Comparing sales…'
    section.setAttribute('aria-busy', 'true')
    try {
      const data = await getSalesDiagnostics(scope, { signal: controller.signal })
      if (disposed || revision !== requestRevision) return
      if (scope.expected_release && !Object.keys(scope.expected_release).every(key => JSON.stringify(data.release[key]) === JSON.stringify(scope!.expected_release![key]))) {
        throw new Error('The source release changed since these charts loaded. Refresh the dashboard before investigating this selection.')
      }
      if (!diagnosticReconciliation(data)) throw new Error('Contribution totals do not reconcile. Investigation withheld; retry or review the source release.')
      result = data
      updateHeaderScope(`Comparing ${dateRangeForComparison(data.scope)}`)
      status.textContent = 'Sales comparison ready.'
      render()
      status.classList.add('sr-only')
    } catch (error) {
      if (disposed || revision !== requestRevision) return
      result = null
      results.hidden = true
      results.replaceChildren()
      updateHeaderScope(null)
      status.textContent = error instanceof Error ? error.message : 'Diagnostic evidence is unavailable.'
      find<HTMLButtonElement>('diagnosticRetry').hidden = false
    } finally {
      if (!disposed && revision === requestRevision) section.removeAttribute('aria-busy')
    }
  }

  const makeButton = (label: string, action: () => void, variant = 'btn-secondary') => {
    const node = document.createElement('button')
    node.type = 'button'
    node.className = `btn ${variant}`
    node.textContent = label
    node.onclick = action
    return node
  }
  const paragraph = (text: string) => { const node = document.createElement('p'); node.textContent = text; return node }
  const ledger = (ledgerScope: DiagnosticScope, label: string) => {
    window.dispatchEvent(new CustomEvent('medshield:transactions-open', { detail: { ...ledgerScope, label, release: result!.release } }))
  }
  const exportEvidence = (data: SalesDiagnostics) => {
    const exportData = {
      ...data,
      investigation: {
        status: 'unverified',
        notes: investigationNotes,
        exported_at: new Date().toISOString(),
        required_evidence: hypotheses.map(([hypothesis, evidence]) => [hypothesis, evidence]),
      },
    }
    const url = URL.createObjectURL(new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `medshield-diagnostics-${data.scope.start_date}-${data.scope.end_date}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const render = () => {
    if (!result || !scope) return
    const data = result
    const currentScope = scope
    const wasDetailsOpen = results.querySelector<HTMLDetailsElement>('#diagnosticDetails')?.open ?? false
    const wasLineageOpen = results.querySelector<HTMLDetailsElement>('#diagnosticLineage')?.open ?? false
    results.replaceChildren()
    results.hidden = false

    const totals = data.totals
    const currentRange = dateRange(data.scope.start_date, data.scope.end_date)
    const priorRange = dateRange(data.scope.prior_start_date, data.scope.prior_end_date)
    const matchedLabel = totals.matched_months === 1 && totals.expected_months === 1
      ? '1 of 1 month matched'
      : `${totals.matched_months} of ${totals.expected_months} months matched`

    if (totals.delta === null) {
      const emptyCard = document.createElement('section')
      emptyCard.className = 'chart-card investigation-empty'
      emptyCard.setAttribute('aria-labelledby', 'diagnosticFinding')
      const heading = document.createElement('h3')
      heading.id = 'diagnosticFinding'
      heading.textContent = !totals.matched_months
        ? 'There are no months with sales records in both periods to compare.'
        : 'A sales change could not be calculated for these dates.'
      const sub = paragraph(dateRangeForComparison(data.scope))
      sub.className = 'investigation-rate'
      const cov = paragraph(`Compared ${totals.matched_months} of ${totals.expected_months} months with records in both periods.${data.source.candidate_only === true ? ' Candidate analysis.' : ''}`)
      cov.className = 'investigation-coverage'
      emptyCard.append(heading, sub, cov)
      results.append(emptyCard)
    } else {
      const direction = totals.delta > 0 ? 'up' : totals.delta < 0 ? 'down' : 'flat'
      const kpiStrip = document.createElement('section')
      kpiStrip.className = 'investigation-kpis diagnostic-metrics'
      kpiStrip.setAttribute('aria-label', 'Sales comparison summary')

      // Card 1: Net Sales Change
      const changeCard = document.createElement('article')
      changeCard.className = 'kpi-card investigation-kpi investigation-kpi--hero'
      changeCard.dataset.direction = direction
      const changeTop = document.createElement('div')
      changeTop.className = 'investigation-kpi-top'
      const changeLabel = document.createElement('span')
      changeLabel.className = 'investigation-kpi-label'
      changeLabel.textContent = 'Net sales change'
      const matchPill = document.createElement('span')
      matchPill.className = 'investigation-match-pill'
      matchPill.dataset.fullMatch = String(totals.matched_months === totals.expected_months && totals.matched_months > 0)
      matchPill.textContent = matchedLabel
      changeTop.append(changeLabel, matchPill)

      const changeRow = document.createElement('div')
      changeRow.className = 'investigation-kpi-row'
      const finding = document.createElement('strong')
      finding.id = 'diagnosticFinding'
      finding.className = 'investigation-kpi-figure'
      finding.dataset.direction = direction
      finding.textContent = compactSigned(totals.delta)
      finding.title = money(totals.delta)
      changeRow.append(finding)

      const ratePill = document.createElement('span')
      ratePill.className = 'investigation-rate'
      ratePill.dataset.direction = direction
      if (totals.growth_pct !== null) {
        const arrow = totals.growth_pct > 0 ? '↗ ' : totals.growth_pct < 0 ? '↘ ' : ''
        ratePill.textContent = arrow + compactPercent(totals.growth_pct, true)
        ratePill.title = rate(totals.growth_pct)
        changeRow.append(ratePill)
      }

      const changeFoot = document.createElement('p')
      changeFoot.className = 'investigation-kpi-foot'
      changeFoot.textContent = totals.delta > 0
        ? 'Higher than the same period last year'
        : totals.delta < 0
          ? 'Lower than the same period last year'
          : 'Unchanged from the same period last year'
      changeCard.append(changeTop, changeRow, changeFoot)

      // Card 2: Selected Period
      const currentCard = document.createElement('article')
      currentCard.className = 'kpi-card investigation-kpi'
      currentCard.innerHTML = `<div class="investigation-kpi-top"><span class="investigation-kpi-label">Selected period</span></div>
        <div class="investigation-kpi-row"><strong class="investigation-kpi-figure investigation-total"></strong></div>
        <p class="investigation-kpi-foot"></p>`
      const currentTotal = currentCard.querySelector<HTMLElement>('.investigation-total')!
      currentTotal.textContent = compactTotal(totals.current)
      currentTotal.title = money(totals.current)
      currentCard.querySelector('.investigation-kpi-foot')!.textContent = `${currentRange} · Recorded net sales`

      // Card 3: Same Period Last Year
      const priorCard = document.createElement('article')
      priorCard.className = 'kpi-card investigation-kpi'
      priorCard.innerHTML = `<div class="investigation-kpi-top"><span class="investigation-kpi-label">Same period last year</span></div>
        <div class="investigation-kpi-row"><strong class="investigation-kpi-figure investigation-total investigation-total--muted"></strong></div>
        <p class="investigation-kpi-foot"></p>`
      const priorTotal = priorCard.querySelector<HTMLElement>('.investigation-total')!
      priorTotal.textContent = compactTotal(totals.prior)
      priorTotal.title = money(totals.prior)
      priorCard.querySelector('.investigation-kpi-foot')!.textContent = `${priorRange} · Matched baseline`

      kpiStrip.append(changeCard, currentCard, priorCard)
      results.append(kpiStrip)

      if (data.scope.prior_end_date >= data.scope.start_date) {
        const overlap = paragraph('These date ranges overlap. Choose a shorter range to compare separate periods.')
        overlap.className = 'investigation-warning'
        results.append(overlap)
      }

      // Row 2: Main Contribution Card
      const rows = [...data.contributions[dimension]].sort((a, b) => Math.abs(b.delta ?? 0) - Math.abs(a.delta ?? 0) || a.key.localeCompare(b.key))
      const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
      if (page > totalPages) page = totalPages
      const visibleRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
      const scale = computeBarScale(rows)

      const contribCard = document.createElement('section')
      contribCard.className = 'chart-card investigation-contrib-card'
      contribCard.setAttribute('aria-labelledby', 'diagnosticChangeTitle')

      const header = document.createElement('div')
      header.className = 'chart-header investigation-card-head'
      const headText = document.createElement('div')
      headText.className = 'investigation-card-head__text'
      const title = document.createElement('h2')
      title.className = 'chart-title'
      title.id = 'diagnosticChangeTitle'
      title.textContent = 'Where did sales change?'
      const subtitle = document.createElement('p')
      subtitle.className = 'chart-subtitle'
      subtitle.textContent = `How each group contributed to the ${compactSigned(totals.delta)} change · Click any group to inspect deeper`
      headText.append(title, subtitle)

      const switcher = document.createElement('div')
      switcher.id = 'diagnosticDimension'
      switcher.className = 'investigation-dim-seg'
      switcher.setAttribute('role', 'group')
      switcher.setAttribute('aria-label', 'Break down the change by')
      for (const key of dimensions) {
        const pill = document.createElement('button')
        pill.type = 'button'
        pill.className = 'investigation-dim-pill'
        pill.dataset.diagnosticDimension = key
        pill.setAttribute('aria-pressed', String(key === dimension))
        pill.textContent = dimensionLabels[key]
        if (key === 'area') pill.title = 'Recorded area or channel'
        pill.onclick = () => {
          dimension = key
          page = 1
          render()
          results.querySelector<HTMLButtonElement>(`[data-diagnostic-dimension="${key}"]`)?.focus()
        }
        switcher.append(pill)
      }
      header.append(headText, switcher)
      contribCard.append(header)

      if (!rows.length) {
        const empty = paragraph('Group changes are unavailable for this selection.')
        empty.className = 'investigation-empty-rows'
        contribCard.append(empty)
      } else {
        const tableWrap = document.createElement('div')
        tableWrap.className = 'investigation-table-wrap'
        tableWrap.tabIndex = 0
        tableWrap.setAttribute('role', 'region')
        tableWrap.setAttribute('aria-label', `Sales change contribution by ${dimensionLabels[dimension].toLowerCase()}`)

        const table = document.createElement('table')
        table.id = 'diagnosticContributionTable'
        table.className = 'investigation-table'
        const thead = table.createTHead()
        const headRow = thead.insertRow()
        const columns: Array<[string, string]> = [
          ['Group', 'col-group'],
          ['Last year → Selected', 'col-compare'],
          ['Contribution', 'col-bar'],
          ['Net change', 'col-change num'],
          ['Share', 'col-share num'],
        ]
        for (const [label, cls] of columns) {
          const th = document.createElement('th')
          th.scope = 'col'
          th.className = cls
          if (cls === 'col-bar') {
            th.innerHTML = `<div class="investigation-bar-head"><span>${label}</span><span class="investigation-axis-legend"><span><i class="is-up"></i>Up</span><span><i class="is-down"></i>Down</span></span></div>`
          } else {
            th.textContent = label
          }
          headRow.append(th)
        }

        const tbody = table.createTBody()
        for (const row of visibleRows) {
          const tr = tbody.insertRow()
          const rowDelta = row.delta
          const rowDir = rowDelta == null || rowDelta === 0 ? 'flat' : rowDelta > 0 ? 'up' : 'down'

          // Column 1: Group name + clickable inspect
          const tdGroup = tr.insertCell()
          tdGroup.className = 'col-group'
          const inspect = document.createElement('button')
          inspect.type = 'button'
          inspect.className = 'investigation-group'
          inspect.setAttribute('aria-label', `Inspect ${row.label}`)
          inspect.onclick = () => void request(narrowScope(currentScope, dimension, row))
          const nameSpan = document.createElement('span')
          nameSpan.className = 'investigation-group-name'
          nameSpan.textContent = row.label
          const cue = document.createElement('span')
          cue.className = 'investigation-group-cue'
          cue.setAttribute('aria-hidden', 'true')
          cue.textContent = 'Inspect ›'
          inspect.append(nameSpan, cue)
          tdGroup.append(inspect)

          // Column 2: Last year -> Selected
          const tdCompare = tr.insertCell()
          tdCompare.className = 'col-compare'
          tdCompare.title = `Last year ${money(row.prior)} → Selected ${money(row.current)}`
          const priorSpan = document.createElement('span')
          priorSpan.className = 'investigation-prior'
          priorSpan.textContent = compactTotal(row.prior)
          const arrowSpan = document.createElement('span')
          arrowSpan.className = 'investigation-arrow'
          arrowSpan.setAttribute('aria-hidden', 'true')
          arrowSpan.textContent = '→'
          const nowSpan = document.createElement('span')
          nowSpan.className = 'investigation-now'
          nowSpan.textContent = compactTotal(row.current)
          tdCompare.append(priorSpan, arrowSpan, nowSpan)

          // Column 3: Zero-centered diverging bar
          const tdBar = tr.insertCell()
          tdBar.className = 'col-bar'
          const track = document.createElement('div')
          track.className = 'investigation-bar-track'
          track.style.setProperty('--zero', `${scale.zeroPct.toFixed(2)}%`)
          track.setAttribute('aria-hidden', 'true')
          const bg = document.createElement('div')
          bg.className = 'investigation-bar-bg'
          const zero = document.createElement('div')
          zero.className = 'investigation-zero-line'
          track.append(bg, zero)
          if (rowDelta !== null && rowDelta !== 0) {
            const fill = document.createElement('div')
            fill.className = rowDelta > 0 ? 'investigation-bar-fill is-pos' : 'investigation-bar-fill is-neg'
            fill.style.width = `${scale.widthPct(rowDelta).toFixed(2)}%`
            track.append(fill)
          }
          tdBar.append(track)

          // Column 4: Signed Net Change
          const tdChange = tr.insertCell()
          tdChange.className = `col-change num is-${rowDir}`
          tdChange.textContent = compactSigned(rowDelta)
          tdChange.title = money(rowDelta)

          // Column 5: Share of total change
          const tdShare = tr.insertCell()
          tdShare.className = 'col-share num'
          const sharePill = document.createElement('span')
          sharePill.className = `investigation-share-pill is-${row.contribution_pct == null ? 'flat' : rowDir}`
          sharePill.textContent = compactPercent(row.contribution_pct, true)
          sharePill.title = rate(row.contribution_pct)
          tdShare.append(sharePill)
        }

        const tfoot = table.createTFoot()
        const footRow = tfoot.insertRow()
        const [singular, plural] = dimensionPlurals[dimension]
        const tdTotalLabel = footRow.insertCell()
        tdTotalLabel.className = 'col-group'
        tdTotalLabel.textContent = `Total (${rows.length} ${rows.length === 1 ? singular : plural})`

        const tdTotalCompare = footRow.insertCell()
        tdTotalCompare.className = 'col-compare'
        tdTotalCompare.title = `Last year ${money(totals.prior)} → Selected ${money(totals.current)}`
        const totPrior = document.createElement('span')
        totPrior.className = 'investigation-prior'
        totPrior.textContent = compactTotal(totals.prior)
        const totArrow = document.createElement('span')
        totArrow.className = 'investigation-arrow'
        totArrow.setAttribute('aria-hidden', 'true')
        totArrow.textContent = '→'
        const totNow = document.createElement('span')
        totNow.className = 'investigation-now'
        totNow.textContent = compactTotal(totals.current)
        tdTotalCompare.append(totPrior, totArrow, totNow)

        const tdTotalAxis = footRow.insertCell()
        tdTotalAxis.className = 'col-bar'
        tdTotalAxis.innerHTML = `<div class="investigation-axis-foot" style="--zero:${scale.zeroPct.toFixed(2)}%"><span class="investigation-zero-label">₱0</span><span class="investigation-reconcile-note">All groups add up to total change</span></div>`

        const tdTotalChange = footRow.insertCell()
        tdTotalChange.className = `col-change num is-${direction}`
        tdTotalChange.textContent = compactSigned(totals.delta)
        tdTotalChange.title = money(totals.delta)

        const tdTotalShare = footRow.insertCell()
        tdTotalShare.className = 'col-share num'
        tdTotalShare.textContent = totals.delta === 0 ? '—' : '100.0%'

        tableWrap.append(table)
        contribCard.append(tableWrap)

        if (rows.length > PAGE_SIZE) {
          const pager = document.createElement('div')
          pager.className = 'investigation-pager'
          const from = (page - 1) * PAGE_SIZE + 1
          const to = Math.min(rows.length, page * PAGE_SIZE)
          const count = paragraph(`Showing ${from}–${to} of ${rows.length} ${plural}`)
          count.className = 'investigation-pager-count'
          const controls = document.createElement('div')
          controls.className = 'diagnostic-controls'
          const prev = makeButton('Previous groups', () => { page--; render() })
          prev.disabled = page <= 1
          const pageLabel = paragraph(`Page ${page} of ${totalPages}`)
          pageLabel.className = 'investigation-pager-label'
          const next = makeButton('Next groups', () => { page++; render() })
          next.disabled = page >= totalPages
          controls.append(prev, pageLabel, next)
          pager.append(count, controls)
          contribCard.append(pager)
        }
      }

      // Calm Action Footer
      const footer = document.createElement('div')
      footer.className = 'investigation-card-footer'
      const honesty = document.createElement('div')
      honesty.className = 'investigation-honesty'
      if (data.source.candidate_only === true) {
        const badge = document.createElement('span')
        badge.className = 'investigation-candidate-pill'
        badge.textContent = 'Candidate analysis'
        honesty.append(badge)
      }
      const note = document.createElement('span')
      note.textContent = 'Shows where recorded sales shifted across matched months. Review sales records to confirm why.'
      honesty.append(note)

      const footerActions = document.createElement('div')
      footerActions.className = 'investigation-footer-actions'
      const recordsBtn = makeButton('View sales records', () => ledger(currentScope, 'Current investigation scope'))
      recordsBtn.prepend(createIcon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>', 14))
      const exportBtn = makeButton('Export evidence', () => exportEvidence(data))
      exportBtn.prepend(createIcon('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>', 14))
      footerActions.append(recordsBtn, exportBtn)
      footer.append(honesty, footerActions)
      contribCard.append(footer)
      results.append(contribCard)
    }

    // Row 3: Structured Source Details, Audit Notes & Limitations Drawer
    const details = document.createElement('details')
    details.id = 'diagnosticDetails'
    details.className = 'dashboard-supporting-evidence investigation-disclosure'
    details.open = wasDetailsOpen
    const summary = document.createElement('summary')
    summary.innerHTML = `<span class="investigation-disclosure-title">Source details, audit notes &amp; limitations</span><span class="investigation-disclosure-hint">Exact pesos · Margin basis · Export notes &amp; data rules</span>`
    details.append(summary)

    const detailsBody = document.createElement('div')
    detailsBody.className = 'investigation-details-body'
    const financial = data.totals.current_financial

    // 4-Tile Audit Grid
    const auditGrid = document.createElement('div')
    auditGrid.className = 'investigation-audit-grid'
    const tiles: Array<[string, string, string, string?]> = [
      [
        'Exact net sales',
        totals.delta === null ? 'Unavailable' : (totals.delta > 0 ? '+' : '') + money(totals.delta),
        totals.delta === null ? dateRangeForComparison(data.scope) : `${money(totals.current)} vs ${money(totals.prior)}`,
      ],
      [
        'Gross margin (selected)',
        rate(financial.margin_pct),
        `${compactTotal(financial.income)} profit on ${compactTotal(financial.margin_revenue_basis)} costed sales`,
        `Gross profit ${money(financial.income)} on ${money(financial.margin_revenue_basis)} in sales with usable cost data`,
      ],
      [
        'Eligible records',
        `${financial.net_sales_eligible_rows.toLocaleString('en-PH')} of ${financial.rows.toLocaleString('en-PH')} rows`,
        `Margin basis: ${financial.gross_margin_eligible_rows.toLocaleString('en-PH')} rows · ${financial.adjusted_estimated_rows.toLocaleString('en-PH')} adjusted`,
      ],
      [
        'Period coverage',
        matchedLabel,
        `${data.coverage.unmatched_months.length} unmatched · ${data.coverage.partial_boundary_months.length} partial · Fact v${data.release.fact_delta_version}`,
      ],
    ]
    for (const [label, value, sub, tileTitle] of tiles) {
      const tile = document.createElement('div')
      tile.className = 'investigation-audit-tile'
      if (tileTitle) tile.title = tileTitle
      tile.innerHTML = `<div class="investigation-audit-label"></div><div class="investigation-audit-val"></div><div class="investigation-audit-sub"></div>`
      tile.querySelector('.investigation-audit-label')!.textContent = label
      tile.querySelector('.investigation-audit-val')!.textContent = value
      tile.querySelector('.investigation-audit-sub')!.textContent = sub
      auditGrid.append(tile)
    }
    detailsBody.append(auditGrid)

    // 2-Column Follow-up & Notes Workspace
    const split = document.createElement('div')
    split.className = 'investigation-details-split'

    const leftCol = document.createElement('div')
    const causeHeading = document.createElement('h3')
    causeHeading.className = 'investigation-sub-title'
    causeHeading.textContent = 'What to verify to confirm the cause'
    const checkGrid = document.createElement('div')
    checkGrid.className = 'investigation-check-grid'
    for (const [hypothesis, evidence] of hypotheses) {
      const item = document.createElement('div')
      item.className = 'investigation-check-item'
      const h = document.createElement('strong')
      h.textContent = hypothesis
      const desc = document.createElement('span')
      desc.textContent = evidence
      item.append(h, desc)
      checkGrid.append(item)
    }
    leftCol.append(causeHeading, checkGrid)

    // Nested Technical Lineage & Limitations
    const lineage = document.createElement('details')
    lineage.id = 'diagnosticLineage'
    lineage.className = 'investigation-lineage'
    lineage.open = wasLineageOpen
    const lineageSummary = document.createElement('summary')
    const shortDataset = data.release.dataset_id.length > 10 ? `${data.release.dataset_id.slice(0, 8)}…` : data.release.dataset_id
    lineageSummary.innerHTML = `<span><strong>Technical lineage &amp; data rules (${data.limitations.length})</strong> · Dataset ${shortDataset} · Fact v${data.release.fact_delta_version}</span>`
    lineage.append(lineageSummary)

    const lineageContent = document.createElement('div')
    lineageContent.className = 'investigation-lineage-body'
    const releaseLine = paragraph(`Dataset ${data.release.dataset_id} · Fact version ${data.release.fact_delta_version} · Policy ${data.release.policy_version}. Candidate evidence pending business acceptance.`)
    releaseLine.id = 'diagnosticRelease'
    lineageContent.append(
      releaseLine,
      paragraph(`Original source rows: ${financial.original_source_rows}. Adjusted or estimated rows: ${financial.adjusted_estimated_rows}. Rows with unresolved products: ${financial.unresolved_product_rows}.`),
      paragraph(`Months without records in both periods are excluded. Unmatched months: ${data.coverage.unmatched_months.join(', ') || 'none'}. Partial months: ${data.coverage.partial_boundary_months.join(', ') || 'none'}.`),
      paragraph('The transaction view includes every retained row in the selected scope. Its totals can differ because this comparison uses only eligible sales in matched months.'),
      paragraph('Increases and decreases can offset each other, so a group’s share of the total change can exceed 100%. This percentage is unavailable when the total change is zero.'),
    )
    if (data.contributions.evidence?.length) {
      const evidenceSplit = document.createElement('div')
      evidenceSplit.className = 'investigation-evidence-split'
      const splitHeading = document.createElement('strong')
      splitHeading.textContent = 'Original versus adjusted source financial contributions'
      evidenceSplit.append(splitHeading)
      for (const row of data.contributions.evidence) {
        evidenceSplit.append(paragraph(`${row.label} · Last year ${money(row.prior)} · Selected dates ${money(row.current)} · Change ${money(row.delta)}`))
      }
      lineageContent.append(evidenceSplit)
    }
    if (data.limitations.length) {
      const limList = document.createElement('ul')
      limList.className = 'investigation-limitations'
      for (const limitation of data.limitations) {
        const li = document.createElement('li')
        li.textContent = limitation
        limList.append(li)
      }
      lineageContent.append(limList)
    }
    lineage.append(lineageContent)
    leftCol.append(lineage)

    // Right Column: Notes + Record Shortcuts + JSON Export
    const rightCol = document.createElement('div')
    rightCol.className = 'investigation-notes-box'
    const noteLabel = document.createElement('label')
    noteLabel.htmlFor = 'diagnosticNotes'
    noteLabel.className = 'investigation-sub-title'
    noteLabel.innerHTML = 'Investigation notes <span class="investigation-notes-hint">(included in JSON export)</span>'
    const notes = document.createElement('textarea')
    notes.id = 'diagnosticNotes'
    notes.placeholder = 'Add context, verified causes, or follow-up actions before exporting this evidence package…'
    notes.value = investigationNotes
    notes.oninput = () => { investigationNotes = notes.value }

    const notesActions = document.createElement('div')
    notesActions.className = 'investigation-notes-actions'
    const recordPair = document.createElement('div')
    recordPair.className = 'investigation-notes-pair'
    recordPair.append(
      makeButton('Current records', () => ledger(currentScope, 'Current investigation scope')),
      makeButton('Prior records', () => ledger({ ...currentScope, start_date: data.scope.prior_start_date, end_date: data.scope.prior_end_date }, 'Prior investigation scope')),
    )
    const exportJsonBtn = makeButton('Export JSON evidence', () => exportEvidence(data), 'btn-primary')
    notesActions.append(recordPair, exportJsonBtn)
    rightCol.append(noteLabel, notes, notesActions)

    split.append(leftCol, rightCol)
    detailsBody.append(split)
    details.append(detailsBody)
    results.append(details)
  }

  const dashboardScope = () => (window as Window & { getDiagnosticScope?: () => DiagnosticScope | null }).getDiagnosticScope?.()
  const useDashboardScope = (event?: Event) => {
    const selected = dashboardScope()
    if (!selected) {
      status.classList.remove('sr-only')
      status.textContent = 'Dashboard dates are unavailable. Choose dates to compare.'
      setDateFormOpen(true)
      start.focus()
      return
    }
    history.length = 0
    scope = null
    if (event?.currentTarget !== find('diagnosticScope')) activate()
    void request(selected, false)
  }

  dateButton.onclick = () => {
    const open = dateForm.hidden
    setDateFormOpen(open)
    if (open) start.focus()
  }
  dateForm.onkeydown = event => {
    if (event.key === 'Escape') { setDateFormOpen(false); dateButton.focus() }
  }
  dateForm.onsubmit = event => {
    event.preventDefault()
    void request({ ...scope, start_date: start.value, end_date: end.value })
  }
  find('diagnosticScope').onclick = useDashboardScope
  find('diagnosticRetry').onclick = () => { if (scope) void request(scope, false) }
  find('diagnosticBack').onclick = () => {
    const previous = history.pop()
    if (!previous) return
    if (!history.length) dateButton.focus()
    void request(previous, false)
  }
  const open = (event: Event) => {
    history.length = 0
    scope = null
    activate()
    void request((event as CustomEvent<DiagnosticScope>).detail, false)
  }
  window.addEventListener('medshield:diagnostic-open', open)

  const toolbar = section.querySelector('.investigation-toolbar')!
  const tabObserver = new MutationObserver(() => {
    const active = host.classList.contains('active') && host.getAttribute('data-sales-output') === 'diagnostics'
    const header = active && root.querySelector('#salesGrowthHeader .sales-growth-header__actions')
    const target = header || toolbar
    if (dateButton.parentElement !== target) target.prepend(dateButton)
    if (!active || scope || !dateForm.hidden) return
    const selected = dashboardScope()
    if (!selected) { setDateFormOpen(true); return }
    const spansMoreThanYear = Date.parse(selected.end_date) - Date.parse(selected.start_date) > 365 * 86_400_000
    const startDate = spansMoreThanYear ? selected.end_date.slice(0, 4) + '-01-01' : selected.start_date
    void request({ ...selected, start_date: startDate }, false)
  })
  tabObserver.observe(host, { attributes: true, attributeFilter: ['class', 'data-sales-output'] })

  const shortcuts: HTMLElement[] = []
  for (const pageId of ['overview', 'products', 'territory']) {
    const target = root.querySelector('#page-' + pageId)
    if (!target) continue
    const shortcut = makeButton('Investigate recorded sales for selected dates', () => useDashboardScope())
    shortcut.dataset.diagnosticShortcut = ''
    target.prepend(shortcut)
    shortcuts.push(shortcut)
  }
  return () => {
    disposed = true
    controller?.abort()
    revision++
    tabObserver.disconnect()
    window.removeEventListener('medshield:diagnostic-open', open)
    updateHeaderScope(null)
    dateButton.remove()
    section.remove()
    shortcuts.forEach(node => node.remove())
  }
}
