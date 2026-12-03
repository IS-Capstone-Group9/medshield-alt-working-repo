import {getJson} from './api-client'

type Watchlist = {
  origin_month: string
  target_month: string
  families: Array<{family: string; months_with_sales: number; recorded_sale: boolean; generics?: string[]}>
  evaluation: {first_target: string; last_target: string; hits: number; baseline_hits: number; slots: number; eligible_sellers: number}
}

const labelMonth = (month: string) => new Date(`${month}-01T00:00:00Z`)
  .toLocaleDateString('en-PH', {month: 'long', year: 'numeric', timeZone: 'UTC'})

export function installMedicineWatchlistPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-inventory')
  const stock = page?.querySelector<HTMLElement>('#stockPolicy')
  if (!page || !stock) return () => {}
  const panel = document.createElement('section')
  panel.id = 'medicineWatchlist'
  panel.setAttribute('aria-labelledby', 'medicineWatchlistTitle')
  panel.innerHTML = `
    <div class="planning-grid">
      <section class="chart-card planning-card" aria-labelledby="medicineWatchlistTitle">
        <div class="planning-heading"><h2 class="chart-title" id="medicineWatchlistTitle">Which medicines sold again?</h2><span class="planning-label">Historical replay</span></div>
        <p class="planning-meta" role="status">Open Inventory Planning to load the watchlist.</p>
        <div data-watchlist-result hidden>
          <div class="planning-hero"><strong data-watchlist-hit></strong><p data-watchlist-caption></p></div>
          <label class="planning-field">Find a medicine family<input type="search" data-watchlist-search autocomplete="off"></label>
          <p class="planning-meta" data-watchlist-count aria-live="polite"></p>
          <div class="table-responsive-wrap" role="region" aria-label="Ranked medicine families" tabindex="0">
            <table class="product-table">
              <thead><tr><th scope="col">Family</th><th scope="col">Prior months sold (of 6)</th><th scope="col">Sold again?</th><th scope="col">Season need</th></tr></thead>
              <tbody></tbody>
            </table>
          </div>
        </div>
      </section>
      <section class="chart-card planning-card" data-watchlist-comparison hidden>
        <h2 class="chart-title">Did six months of sales history help?</h2>
        <p class="planning-meta" data-watchlist-period></p>
        <div class="planning-comparison">
          <div><p>Picked using six months of sales <strong data-watchlist-picks="0"></strong></p><span class="planning-track" aria-hidden="true"><span></span></span></div>
          <div><p>Picked using the previous month <strong data-watchlist-picks="1"></strong></p><span class="planning-track" aria-hidden="true"><span></span></span></div>
        </div>
        <p data-watchlist-difference></p>
        <details class="chart-method"><summary>Pilot results and ranking method</summary>
          <p data-watchlist-evaluation></p>
          <p>The ranking starts with medicine families that account for the first 80% of value across 12 months, using positive net family-month sales.
            It prioritizes families that sold most often in the last six months and uses 12-month sales value to break ties. The same family can appear in more than one month.
            Replenishment quantities require verified SKU, inventory, lead time and expiry data.</p>
        </details>
      </section>
    </div>`
  stock.after(panel)

  const find = (name: string) => panel.querySelector<HTMLElement>(`[data-watchlist-${name}]`)!
  const status = panel.querySelector<HTMLElement>('[role="status"]')!
  const body = panel.querySelector('tbody')!
  const search = panel.querySelector<HTMLInputElement>('[data-watchlist-search]')!
  const filter = () => {
    const query = search.value.trim().toLocaleLowerCase('en-PH')
    const rows = [...body.rows]
    let visible = 0
    for (const row of rows) {
      row.hidden = !row.cells[0].textContent?.toLocaleLowerCase('en-PH').includes(query)
      if (!row.hidden) visible++
    }
    find('count').textContent = visible ? `Showing ${visible} of ${rows.length} families` : 'No matching medicine families.'
  }
  search.addEventListener('input', filter)
  const controller = new AbortController()
  let loading = false, loaded = false, wasActive = false

  const update = async () => {
    const isActive = page.classList.contains('active')
    const activated = isActive && !wasActive
    wasActive = isActive
    if (!activated || loading || loaded) return
    loading = true
    status.textContent = 'Loading the historical watchlist…'
    try {
      // Item 7: season context from Medicine Outlook (exact generic match). Its failure only removes the badges.
      const [data, outlook] = await Promise.all([getJson<Watchlist>('/api/sales/medicine-watchlist', {signal: controller.signal}),
        getJson<{territory_need: {disease: string; generic: string}[]}>('/api/planning/disease-medicine-outlook', {signal: controller.signal}).catch(() => null)])
      if (controller.signal.aborted) return
      const seasonOf = new Map<string, Set<string>>()
      for (const n of outlook?.territory_need ?? []) { const g = n.generic.trim().toLowerCase(); seasonOf.set(g, (seasonOf.get(g) ?? new Set()).add(n.disease)) }
      let hasSeasonNeed = false
      for (const item of data.families) {
        const row = body.insertRow()
        const name = document.createElement('th')
        name.scope = 'row'
        name.textContent = item.family
        row.append(name)
        row.insertCell().textContent = String(item.months_with_sales)
        row.insertCell().textContent = item.recorded_sale ? 'Yes' : 'No'
        const seasons = [...new Set((item.generics ?? []).flatMap(g => [...(seasonOf.get(g) ?? [])]))].sort()
        if (seasons.length) hasSeasonNeed = true
        row.insertCell().textContent = !outlook ? 'Unavailable' : seasons.length ? `${seasons.join(', ')} season` : '–'
      }
      const seasonHeader = panel.querySelector<HTMLElement>('thead th:nth-child(4)')
      if (seasonHeader) seasonHeader.hidden = !hasSeasonNeed
      for (const row of [...body.rows]) {
        const cell = row.cells[3]
        if (cell) cell.hidden = !hasSeasonNeed
      }
      const e = data.evaluation
      find('hit').textContent = `${data.families.filter(item => item.recorded_sale).length} of ${data.families.length}`
      find('caption').textContent = `Watchlisted families with sales in ${labelMonth(data.target_month)}`
      find('period').textContent = `Following-month sales · ${labelMonth(e.first_target)}–${labelMonth(e.last_target)}`
      panel.querySelectorAll<HTMLElement>('[data-watchlist-picks]').forEach((count, index) => {
        const hits = index === 0 ? e.hits : e.baseline_hits
        count.textContent = `${hits} of ${e.slots}`
        const bar = count.parentElement?.nextElementSibling?.firstElementChild as HTMLElement | null
        if (bar) bar.style.width = `${e.slots > 0 ? 100 * hits / e.slots : 0}%`
      })
      const delta = e.hits - e.baseline_hits
      find('difference').textContent = delta === 0 ? 'Both rules found the same number of selections that sold.'
        : `The six-month rule found ${Math.abs(delta)} ${delta > 0 ? 'more' : 'fewer'} selections that sold the following month.`
      find('evaluation').textContent = `From ${labelMonth(e.first_target)} through ${labelMonth(e.last_target)}, ${e.hits} of ${e.slots} selections sold the following month.
        The last-month rule found ${e.baseline_hits} of ${e.slots}. The watchlist captured ${e.hits} of ${e.eligible_sellers.toLocaleString('en-PH')} eligible family-months with sales.`
      status.textContent = `Historical replay for ${labelMonth(data.target_month)} · Ranked using sales through ${labelMonth(data.origin_month)}`
      filter()
      find('result').hidden = false
      find('comparison').hidden = false
      loaded = true
    } catch {
      if (!controller.signal.aborted) {
        body.replaceChildren()
        status.textContent = 'Medicine watchlist unavailable. Reopen Inventory Planning to retry.'
      }
    } finally {
      loading = false
    }
  }

  const observer = new MutationObserver(() => { void update() })
  observer.observe(page, {attributes: true, attributeFilter: ['class']})
  void update()
  return () => {
    observer.disconnect()
    controller.abort()
    panel.remove()
  }
}
