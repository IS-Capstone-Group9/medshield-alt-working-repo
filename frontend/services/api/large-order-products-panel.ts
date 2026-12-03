import {getJson} from './api-client'
import {monthLabel} from './panel-kit'

/** Inventory Planning → Stock review: products that historically arrived inside large orders (descriptive, for pre-positioning review). */
type Product = {product: string; category: string; large_order_php: number; share_of_product_sales_pct: number | null; share_of_all_large_order_value_pct: number
  large_orders: number; months_with_large_order: number; main_buyer_label: string; main_buyer_share_pct: number; last_large_order_month: string; reading: string}
type Data = {window: {from: string; to: string}; totals: {large_orders: number; large_order_php: number; months_with_large_order: number; months: number; top_products_share_pct: number}
  products: Product[]; notes: {use: string; limits: string}}

const m = (v: number) => `₱${(v / 1e6).toFixed(2)}M`
const title = (s: string) => s.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())

export function installLargeOrderProductsPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-inventory')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.id = 'largeOrderProducts'; panel.className = 'chart-card planning-card'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<h2 class="chart-title">Products that come in large orders</h2>
    <p class="planning-meta">Receipts of ₱500,000 or more. Keep readiness for these instead of counting them as routine demand.</p>
    <p id="loStatus" role="status">Open Inventory Planning to load the list.</p>
    <p id="loSummary" class="planning-meta" hidden></p>
    <div class="table-responsive-wrap" tabindex="0" role="region" aria-label="Products that arrived in large orders" hidden id="loWrap"><table class="product-table" id="loTable"></table></div>
    <details class="chart-method" id="loMethod" hidden><summary>How to use this list</summary><p id="loNote"></p></details>`
  const q = (id: string) => panel.querySelector<HTMLElement>('#' + id)!
  const place = () => { const host = page.querySelector('#stockPolicy'); if (host && panel.parentElement !== host) host.append(panel); else if (!panel.isConnected) page.append(panel) }
  place()
  const controller = new AbortController(); let disposed = false, loading = false, loaded = false

  const render = (d: Data) => {
    place()
    const t = d.totals
    q('loSummary').textContent = `${monthLabel(d.window.from)}–${monthLabel(d.window.to)}: ${t.large_orders} large orders worth ${m(t.large_order_php)}, in ${t.months_with_large_order} of ${t.months} months. The ${d.products.length} products below carried ${t.top_products_share_pct.toFixed(0)}% of that value.`
    const table = q('loTable') as HTMLTableElement; table.replaceChildren()
    const h = table.createTHead().insertRow()
    ;['Product (source label)', 'Value in large orders', 'Share of its own sales', 'Large orders', 'Main buyer label', 'Last large order'].forEach((l, i) => {
      const th = document.createElement('th'); th.scope = 'col'; th.textContent = l; th.classList.toggle('num', [1, 2, 3].includes(i)); h.append(th) })
    const body = table.createTBody()
    for (const p of d.products) {
      const row = body.insertRow(), name = document.createElement('th'); name.scope = 'row'; name.textContent = p.product; row.append(name)
      ;[m(p.large_order_php), p.share_of_product_sales_pct === null ? '–' : `${p.share_of_product_sales_pct.toFixed(0)}%${p.reading === 'mostly_large_orders' ? ' (mostly large)' : ''}`,
        `${p.large_orders} in ${p.months_with_large_order} months`, `${title(p.main_buyer_label)} (${p.main_buyer_share_pct.toFixed(0)}%)`, monthLabel(p.last_large_order_month)]
        .forEach((v, i) => { const td = row.insertCell(); td.textContent = v; td.classList.toggle('num', i < 3) })
    }
    q('loNote').textContent = `${d.notes.use} ${d.notes.limits}`.replace(/\s*\(p\s*=\s*[\d.]+\)/gi, '')
    for (const id of ['loSummary', 'loWrap', 'loMethod']) q(id).hidden = false
    q('loStatus').textContent = 'Recorded sales history · not a forecast or purchase quantity'
  }
  const load = () => {
    if (loading || loaded || disposed) return
    loading = true; q('loStatus').textContent = 'Loading from the warehouse…'
    getJson<Data>('/api/sales/large-order-products', {signal: controller.signal}).then(d => { if (disposed) return; render(d); loaded = true })
      .catch(() => { if (disposed || controller.signal.aborted) return
        for (const id of ['loSummary', 'loWrap', 'loMethod']) q(id).hidden = true
        q('loStatus').textContent = 'Large-order product list unavailable. No substitute list is shown. Reopen Inventory Planning to retry.' })
      .finally(() => { loading = false })
  }
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page') === 'inventory') load()
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (page.classList.contains('active')) load()
  return () => { disposed = true; controller.abort(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
