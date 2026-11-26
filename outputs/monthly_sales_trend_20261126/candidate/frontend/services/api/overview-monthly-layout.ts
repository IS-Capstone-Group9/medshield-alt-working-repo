import { createPerformanceChart, type PerformancePayload as Payload } from './performance-chart'

/** Shared Overview shell: monthly columns or the existing annual aggregation as a line.
 * The event name and DOM IDs are retained for the dashboard runtime. Daily detail falls
 * back to the original view. Supporting history and planning content stay visible in both intervals.
 */
const NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const monthName = (period: string) => NAMES[Number(period.slice(5, 7)) - 1]
const monthYear = (period: string) => `${monthName(period)} ${period.slice(0, 4)}`
const rate = (profit: number | null, basis: number | null) => profit != null && basis != null && basis > 0 ? profit / basis * 100 : null
const peso = (v: number, digits = 1) => {
  const abs = Math.abs(v), sign = v < 0 ? '−' : ''
  return abs >= 1e9 ? `${sign}₱${(abs / 1e9).toFixed(digits)}B` : abs >= 1e6 ? `${sign}₱${(abs / 1e6).toFixed(digits)}M` : abs >= 1e3 ? `${sign}₱${(abs / 1e3).toFixed(digits)}K` : `${sign}₱${abs.toFixed(0)}`
}
const exact = (v: number) => (v < 0 ? '−' : '') + '₱' + Math.abs(v).toLocaleString('en-PH', { maximumFractionDigits: 2 })
const span = (first: string, last: string) => first.slice(0, 4) === last.slice(0, 4)
  ? (first === last ? monthYear(first) : `${monthName(first)}–${monthName(last)} ${last.slice(0, 4)}`) : `${monthYear(first)}–${monthYear(last)}`

const $ = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document) => root.querySelector<T>(selector)
const h = (tag: string, props: Record<string, string> = {}, html = '') => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) e.setAttribute(k, v); e.innerHTML = html; return e }

export function installOverviewMonthlyLayout(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-overview')
  if (!page) return () => {}
  let box: HTMLElement | null = null, data: Payload = { active: false }, narrowQuery: MediaQueryList | null = null
  let frame = 0
  const performance = createPerformanceChart()
  const yearly = () => data.interval === 'yearly'
  const moved: Array<() => void> = []
  const mirror = new MutationObserver(() => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; refreshMirrors() }) })
  const move = (node: Element | null, target: Element, where: 'append' | 'prepend' = 'append') => {
    if (!node || node.parentElement === target) return
    const parent = node.parentElement, next = node.nextSibling
    if (where === 'prepend') target.prepend(node); else target.append(node)
    moved.push(() => { if (parent && node.isConnected) parent.insertBefore(node, next && next.parentNode === parent ? next : null) })
  }

  /* ---------- structure ---------- */
  const build = () => {
    const el = h('section', { id: 'overviewMonthly', 'aria-label': 'Monthly overview' })
    el.innerHTML = `
      <div class="ovm-kpis" id="ovmKpis" role="group" aria-label="Headline metrics"></div>
      <div class="ovm-lower" id="ovmLower">
        <div class="ovm-stack" id="ovmStack">
          <button type="button" class="ovm-row" id="ovmRowOutlook"><span><strong>Sales outlook</strong><small class="ovm-status" id="ovmOutlook">Estimates unavailable</small><em id="ovmOutlookContext">Forecast evidence · open for details</em></span><i aria-hidden="true">›</i></button>
        </div>
      </div>
      <section class="ovm-history" id="ovmHistory" aria-labelledby="ovmHistoryTitle"><h2 id="ovmHistoryTitle">Sales history</h2><div class="ovm-historybody" id="ovmHistoryBody"></div></section>`
    $('#ovmKpis', el)!.after(performance.element)
    $('#ovmRowOutlook', el)!.addEventListener('click', () => root.querySelector<HTMLElement>('[data-dashboard-page="forecast"]')?.click())
    return el
  }
  /* ---------- headline strip ---------- */
  const renderKpis = () => {
    const months = data.months ?? [], rec = months.filter(m => m.recorded && m.net != null)
    const total = rec.reduce((s, m) => s + (m.net ?? 0), 0)
    const first = months[0]?.period, last = months.at(-1)?.period
    const scope = first && last ? span(first, last) : 'Selected period'
    const latestYear = rec.length ? rec.at(-1)!.period.slice(0, 4) : ''
    const pairs = months.filter(m => m.recorded && !m.open && m.net != null && m.priorNet != null && (data.periodMode !== 'all' || m.period.startsWith(latestYear)))
    const cur = pairs.reduce((s, m) => s + (m.net ?? 0), 0), prev = pairs.reduce((s, m) => s + (m.priorNet ?? 0), 0)
    const growth = pairs.length && prev > 0 ? (cur - prev) / prev * 100 : null
    const pairText = pairs.length ? span(pairs[0].period, pairs.at(-1)!.period) : ''
    const priorText = pairs.length ? span(pairs[0].priorPeriod, pairs.at(-1)!.priorPeriod) : ''
    const marginMonth = [...months].reverse().find(m => m.recorded && rate(m.profit, m.basis) != null)
    const cov = data.coverage ?? { recorded: 0, elapsed: 0 }
    const cards = [
      { label: 'Net sales', value: rec.length ? peso(total) : 'Unavailable', ctx: rec.length ? scope : 'No recorded months', title: rec.length ? exact(total) : '' },
      { label: 'Sales growth', value: growth == null ? 'Unavailable' : `${growth > 0 ? '▲ +' : growth < 0 ? '▼ −' : ''}${Math.abs(growth).toFixed(1)}%`, cls: growth == null ? '' : growth >= 0 ? 'pos' : 'neg',
        ctx: growth == null ? 'No matched prior-year months' : `vs ${priorText}${pairs.length < rec.filter(m => !m.open).length ? ` · ${pairs.length} matched months` : ''}`, title: pairText ? `${pairText} vs ${priorText}` : '' },
      { label: 'Latest gross margin', value: marginMonth ? `≈${Math.round(rate(marginMonth.profit, marginMonth.basis)!)}%` : 'Unavailable', ctx: marginMonth ? LONG[Number(marginMonth.period.slice(5, 7)) - 1] + ' ' + marginMonth.period.slice(0, 4) : 'No interpretable margin', title: marginMonth ? `${rate(marginMonth.profit, marginMonth.basis)!.toFixed(1)}%` : '' },
      { label: 'Sales records', value: cov.elapsed ? `${cov.recorded} of ${cov.elapsed}` : 'Unavailable', ctx: cov.elapsed ? `months recorded · ${scope}` : 'No elapsed months', meter: cov.elapsed ? cov.recorded / cov.elapsed : null, title: '' },
    ]
    $('#ovmKpis', box!)!.replaceChildren(...cards.map(card => {
      const e = h('div', { class: 'ovm-kpi', ...(card.title ? { title: card.title } : {}) })
      e.innerHTML = `<div class="ovm-kpilabel"></div><div class="ovm-kpivalue ${card.cls ?? ''}"></div><div class="ovm-kpictx"></div>` + (card.meter != null ? '<div class="ovm-meter"><i></i></div>' : '')
      e.children[0].textContent = card.label; e.children[1].textContent = card.value; e.children[2].textContent = card.ctx
      if (card.meter != null) ($('.ovm-meter i', e) as HTMLElement).style.width = `${Math.round(card.meter * 100)}%`
      return e
    }))
  }

  const renderChart = () => performance.render(data)

  /* ---------- mirrors of existing sections ---------- */
  const text = (selector: string) => document.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim() || ''
  const refreshMirrors = () => {
    if (!box || !data.active) return
    const set = (id: string, v: string) => { const e = $(id, box!); if (e && e.textContent !== v) e.textContent = v }
    const outlook = document.getElementById('overview-predictive-result')?.dataset
    const value = Number(outlook?.outlookValue)
    const hasEstimate = outlook?.outlookValue != null && Number.isFinite(value) && outlook.outlookPeriod
    set('#ovmOutlook', hasEstimate ? (/₱|PHP/i.test(outlook?.outlookUnit || '') ? peso(value, 2) : `${value.toLocaleString('en-PH')} ${outlook?.outlookUnit || ''}`) : text('#overview-predictive-result') || 'Estimates unavailable')
    set('#ovmOutlookContext', hasEstimate ? `${outlook?.outlookPeriod} · ${outlook?.outlookStatus} · Forecast scope: ${outlook?.outlookScope || 'selected forecast'}` : 'Forecast evidence · open for details')
    set('#ovmBrief', text('#mgmtSummarySeason h3') || 'Open to load the brief')
    const total = text('#overviewContributionVisual .contribution-total strong')
    const slot = $('#ovmSectorTotal'); if (slot && slot.textContent !== total) { slot.textContent = total; slot.hidden = !total }
    const positive = !total.startsWith('−') && !total.startsWith('-'); slot?.classList.toggle('neg', !positive)
  }

  /* ---------- header: title, status line and filters ---------- */
  let titleBackup = '', topbarBackup = '', filtersHome: Array<() => void> = []
  // Keep the existing selects as state adapters, with visible button choices instead of dropdowns.
  const syncFilterButtons = () => {
    for (const select of root.querySelectorAll<HTMLSelectElement>('#filterBar select')) {
      if (!select.id || select.id === 'chartGranularitySelect') continue
      let choices = document.getElementById('choices-' + select.id)
      if (!choices) {
        const label = Array.from(select.labels?.[0]?.childNodes ?? []).filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim()
        choices = h('div', {id: 'choices-' + select.id, class:'overview-filter-choices', role:'group', 'aria-label':label || select.getAttribute('aria-label') || 'Filter options'})
        ;(select.closest('label') ?? select).after(choices)
        choices.addEventListener('click', event => {
          const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-value]')
          if (!button || button.disabled) return
          select.value = button.dataset.value!
          select.dispatchEvent(new Event('change', {bubbles:true}))
          syncFilterButtons()
        })
      }
      const options = Array.from(select.options)
      const signature = JSON.stringify(options.map(o => [o.value, o.label, o.disabled]))
      if (choices.dataset.options !== signature) {
        choices.replaceChildren(...options.map(option => {
          const button = h('button', {type:'button', 'data-value':option.value}) as HTMLButtonElement
          button.textContent = option.label
          return button
        }))
        choices.dataset.options = signature
      }
      for (const button of choices.querySelectorAll<HTMLButtonElement>('button')) {
        button.setAttribute('aria-pressed', String(button.dataset.value === select.value))
        button.disabled = select.disabled || Boolean(options.find(o => o.value === button.dataset.value)?.disabled)
      }
    }
  }
  const placeFilters = () => {
    filtersHome.forEach(undo => undo()); filtersHome = []
    const actions = $('#overviewPageHeader .overview-page-actions'), seg = $('#ovmInterval')
    if (!actions || !seg) return
    const group = $('#ovmFilterGroup')!
    if (seg.parentElement !== group) group.append(seg)
    group.hidden = false
    const summary = $('#ovmFilterSummary')
    if (summary) summary.hidden = false
    syncFilterButtons()
    updateSummary()
  }
  const updateSummary = () => {
    const months = data.months ?? [], first = months[0]?.period, last = months.at(-1)?.period
    const s = $('#ovmFilterSummary'); if (s) s.textContent = `${first && last ? span(first, last) : 'Selected period'} · ${yearly() ? 'Yearly' : 'Monthly'} · ${data.sector === 'All' || !data.sector ? 'All sectors' : data.sector}`
    const status = $('#ovmStatus')
    if (status) status.innerHTML = `<span class="ovm-chip ${data.approved ? 'ok' : ''}">${data.approved ? 'Sales approved' : 'Candidate data · Approval pending'}</span>`
  }
  const ensureHeader = () => {
    const header = $('#overviewPageHeader'); if (!header) return false
    if (!$('#ovmStatus')) {
      const heading = $('.overview-page-heading', header); heading?.append(h('div', { id: 'ovmStatus', class: 'ovm-status-line' }))
      const actions = $('.overview-page-actions', header)!
      const group = h('div', { id: 'ovmFilterGroup', class: 'ovm-filters', role: 'group', 'aria-label': 'Filters' })
      const seg = h('div', { id: 'ovmInterval', class: 'ovm-field' }, '<span class="ovm-fieldlabel">Interval</span><div class="ovm-seg" role="group" aria-label="Interval"><button type="button" data-g="yearly" aria-pressed="false">Yearly</button><button type="button" data-g="monthly" aria-pressed="true">Monthly</button></div>')
      seg.addEventListener('click', event => {
        const b = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-g]'); const select = document.getElementById('chartGranularitySelect') as HTMLSelectElement | null
        if (!b || !select) return
        select.value = b.dataset.g!; select.dispatchEvent(new Event('change', { bubbles: true }))
      })
      actions.prepend(group); group.append(seg)
      actions.prepend(h('p', { id: 'ovmFilterSummary', class: 'ovm-summary', hidden: '' }))
      // Picking Custom needs the date inputs, which live in the Filters panel
      document.getElementById('descriptivePeriodSelect')?.addEventListener('change', event => {
        if ((event.target as HTMLSelectElement).value === 'custom' && data.active) { const open = document.getElementById('overviewFiltersButton') as HTMLButtonElement | null; if (open?.getAttribute('aria-expanded') !== 'true') open?.click() }
      })
    }
    return true
  }
  const markInterval = (value: 'monthly' | 'yearly' | 'none') => {
    for (const b of document.querySelectorAll<HTMLButtonElement>('#ovmInterval button')) b.setAttribute('aria-pressed', String(b.dataset.g === value))
  }

  /* ---------- activate / deactivate ---------- */
  const activate = () => {
    if (!box) { box = build(); narrowQuery = window.matchMedia('(max-width: 700px)'); narrowQuery.addEventListener('change', () => data.active && (placeFilters(), renderChart())) }
    if (!box.isConnected) page.prepend(box)
    if (!performance.element.isConnected) $('#ovmKpis', box)!.after(performance.element)
    const interval = yearly() ? 'yearly' : 'monthly'
    page.dataset.overviewInterval = interval
    const topbar = root.querySelector<HTMLElement>('#topbar-title')
    if (topbar && topbar.textContent !== 'Overview') { topbarBackup ||= topbar.textContent || ''; topbar.textContent = 'Overview' }
    const title = document.getElementById('overviewWelcomeHeading'); if (title && title.textContent !== 'Sales overview') { titleBackup ||= title.textContent || ''; title.textContent = 'Sales overview' }
    if (ensureHeader()) placeFilters()
    // existing sector section and history charts live inside the Monthly layout while it is active
    const sector = document.getElementById('overviewSectorComparison')
    const lower = $('#ovmLower', box)!
    if (sector && sector.parentElement !== lower) {
      move(sector, lower, 'prepend')
      const head = $('.overview-comparison-head', sector)
      if (head && !$('.ovm-sector-title', sector)) {
        const t = h('h2', { class: 'ovm-sector-title' }, 'Sales change by buyer sector'); head.prepend(t)
        const total = h('div', { id: 'ovmSectorTotal', class: 'ovm-sector-total', hidden: '' }); head.append(total)
        moved.push(() => { t.remove(); total.remove() })
      }
      const footer = $('.overview-comparison-footer', sector)
      if (footer && !$('.ovm-sector-more', sector)) {
        const more = h('details', { class: 'ovm-sector-more' }, '<summary>View sector details</summary>'); sector.append(more); move(footer, more)
        moved.push(() => more.remove())
      }
    }
    const history = document.getElementById('overviewAnalyticalViews')
    if (history) move(history, $('#ovmHistoryBody', box)!)
    mirror.observe(page, { childList: true, characterData: true, subtree: true })
    markInterval(interval)
    renderKpis(); renderChart(); updateSummary(); refreshMirrors()
  }
  const deactivate = () => {
    mirror.disconnect()
    delete page.dataset.overviewInterval
    performance.destroy()
    box?.remove()
    while (moved.length) moved.pop()!()
    filtersHome.forEach(undo => undo()); filtersHome = []
    const title = document.getElementById('overviewWelcomeHeading'); if (title && titleBackup) { title.textContent = titleBackup }
    const topbar = root.querySelector<HTMLElement>('#topbar-title')
    if (topbar?.textContent === 'Overview' && topbarBackup) topbar.textContent = topbarBackup
    const group = $('#ovmFilterGroup'), seg = $('#ovmInterval'), actions = $('#overviewPageHeader .overview-page-actions')
    if (group && seg) { actions?.prepend(group); group.append(seg); group.hidden = false }
    const summary = $('#ovmFilterSummary'); if (summary) summary.hidden = true
    document.getElementById('mgmtSummaryDisclosure')?.classList.remove('ovm-open'); document.getElementById('mgmtSummary')?.classList.remove('ovm-open')
    markInterval(effectiveInterval())
  }
  // With the Monthly layout off, light Yearly when the effective interval is yearly (Automatic over all history counts).
  function effectiveInterval(): 'yearly' | 'none' {
    const select = document.getElementById('chartGranularitySelect') as HTMLSelectElement | null
    const period = document.getElementById('descriptivePeriodSelect') as HTMLSelectElement | null
    return select?.value === 'yearly' || (select?.value === 'auto' && period?.value === 'all') ? 'yearly' : 'none'
  }
  const onData = (event: Event) => {
    const next = (event as CustomEvent<Payload>).detail
    if (next.active && data.active && JSON.stringify(next) === JSON.stringify(data)) { refreshMirrors(); return }
    const was = data.active; data = next
    if (next.active) { activate(); return }
    if (was) deactivate()
    if (ensureHeader()) markInterval(effectiveInterval())
  }
  window.addEventListener('medshield:overview-monthly', onData)
  return () => { window.removeEventListener('medshield:overview-monthly', onData); mirror.disconnect(); cancelAnimationFrame(frame); performance.destroy(); data = { active: false }; deactivate(); $('#ovmFilterGroup')?.remove(); $('#ovmStatus')?.remove(); $('#ovmFilterSummary')?.remove(); root.querySelectorAll('.overview-filter-choices').forEach(el => el.remove()) }
}
