import {getJson} from './api-client'
import { businessShareBar } from './business-share-bar'
import {monthLabel} from './panel-kit'

/** Inventory Planning → Stock review: Style B Radial Ring Gauge cards color-coded in MedShield's native palette. */
type Product = {product: string; category: string; large_order_php: number; share_of_product_sales_pct: number | null; share_of_all_large_order_value_pct: number
  large_orders: number; months_with_large_order: number; main_buyer_label: string; main_buyer_share_pct: number; last_large_order_month: string; reading: string}
type Data = {window: {from: string; to: string}; totals: {large_orders: number; large_order_php: number; months_with_large_order: number; months: number; top_products_share_pct: number}
  products: Product[]; notes: {use: string; limits: string}}

const m = (v: number) => `₱${(v / 1e6).toFixed(2)}M`
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const humanLabel = (s: string) =>
  s.replace(/_/g, ' ').trim().toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())

function buyerMeta(label: string): { key: string; label: string; color: string; guide: string } {
  const norm = label.trim().toLowerCase()
  if (norm.includes('gov')) {
    return { key: 'gov', label: 'Government', color: '#0f2a44', guide: 'Government tender-led demand — watch contract schedules rather than inflating routine buffers.' }
  }
  if (norm.includes('hosp')) {
    return { key: 'hosp', label: 'Hospital', color: '#0e6b6f', guide: 'Hospital bulk-order demand — coordinate institutional readiness separately from steady monthly flow.' }
  }
  if (norm.includes('equip') || norm.includes('supply')) {
    return { key: 'equip', label: humanLabel(label), color: '#2c5282', guide: 'Equipment / bulk supply order — keep separate from routine pharmaceutical safety stock.' }
  }
  return { key: norm || 'other', label: humanLabel(label || 'Other'), color: '#64748b', guide: 'Episodic bulk-order buyer — verify confirmed purchase orders before sizing stock.' }
}

function ringSvg(pctVal: number | null, color: string): string {
  return businessShareBar(pctVal,color)
}

const STYLE = `
  #largeOrderProducts .lo-mix-bar{display:flex;gap:3px;height:28px!important;width:100%;margin:14px 0 16px!important;overflow:visible}
  #largeOrderProducts .lo-mix-seg{height:100%!important;min-height:0!important;border:0!important;border-radius:0!important;padding:0 10px!important;color:#ffffff!important;font-size:11.5px!important;font-weight:700!important;line-height:1!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;white-space:nowrap;overflow:hidden;cursor:pointer;transition:transform 220ms cubic-bezier(0.34,1.56,0.64,1),opacity 160ms ease}
  #largeOrderProducts .lo-mix-seg:first-child{border-radius:7px 0 0 7px!important}
  #largeOrderProducts .lo-mix-seg:last-child{border-radius:0 7px 7px 0!important}
  #largeOrderProducts .lo-mix-seg:only-child{border-radius:7px!important}
  #largeOrderProducts .lo-mix-bar:hover .lo-mix-seg{opacity:.48}
  #largeOrderProducts .lo-mix-bar:hover .lo-mix-seg:hover{opacity:1;transform:scaleY(1.18);z-index:2;border-radius:5px!important}
  #largeOrderProducts .lo-toolbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin:0 0 18px!important}
  #largeOrderProducts .lo-filters{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  #largeOrderProducts .lo-chip{display:inline-flex!important;align-items:center!important;gap:6px!important;padding:0 12px!important;height:34px!important;min-height:34px!important;border-radius:8px!important;border:1.5px solid #cbd2d9!important;background:#ffffff!important;color:#334e68!important;font-size:12px!important;font-weight:700!important;line-height:1!important;cursor:pointer;transition:background-color 160ms ease,color 160ms ease,border-color 160ms ease}
  #largeOrderProducts .lo-chip-dot{width:8px;height:8px;border-radius:999px;flex-shrink:0}
  #largeOrderProducts .lo-sort{padding:0 12px!important;height:34px!important;min-height:34px!important;font-size:12px!important;font-weight:600;border-radius:8px!important;border:1px solid #cbd2d9!important;background:#ffffff;color:#0f2a44;cursor:pointer}
  #largeOrderProducts .lo-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
  @media(max-width:960px){#largeOrderProducts .lo-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media(max-width:600px){#largeOrderProducts .lo-grid{grid-template-columns:minmax(0,1fr)}}
  #largeOrderProducts .lo-b-card{width:100%!important;height:auto!important;min-height:0!important;text-align:left!important;white-space:normal!important;border:1.5px solid #d5dee9!important;border-radius:11px!important;padding:14px 15px!important;background:#ffffff!important;color:#0f2a44!important;display:flex!important;flex-direction:column!important;gap:10px!important;cursor:pointer;transition:transform 220ms cubic-bezier(0.34,1.56,0.64,1),box-shadow 180ms ease,border-color 160ms ease}
  #largeOrderProducts .lo-b-card:hover{transform:translateY(-3px);box-shadow:0 10px 20px rgba(15,42,68,0.11)}
  #largeOrderProducts .lo-b-main{width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px}
  #largeOrderProducts .lo-b-info{min-width:0;flex:1;display:flex;flex-direction:column;gap:4px}
  #largeOrderProducts .lo-b-tags{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
  #largeOrderProducts .lo-b-tag{display:inline-block;font-size:10px;font-weight:700;letter-spacing:0.03em;text-transform:uppercase;padding:3px 7px;border-radius:5px;color:#ffffff}
  #largeOrderProducts .lo-b-cat{font-size:11px;font-weight:600;color:#526477}
  #largeOrderProducts .lo-b-name{font-size:13px;font-weight:700;color:#0f2a44;line-height:1.3;overflow-wrap:anywhere}
  #largeOrderProducts .lo-b-val{font-size:17.5px;font-weight:800;color:#0f2a44;font-variant-numeric:tabular-nums;line-height:1.2}
  #largeOrderProducts .lo-b-ring{display:flex;flex-direction:column;align-items:center;flex-shrink:0}
  #largeOrderProducts .lo-b-ring-sub{font-size:10px;font-weight:600;color:#64748b;margin-top:-2px}
  #largeOrderProducts .lo-b-foot{width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:8px;border-top:1px solid #eef2f6;font-size:11.5px;color:#526477;font-variant-numeric:tabular-nums}
  #largeOrderProducts .lo-actions{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin:16px 0 14px!important;font-size:12px;color:#526477}
  #largeOrderProducts .lo-more{background:transparent!important;border:0!important;padding:2px 0!important;height:auto!important;min-height:0!important;color:#0f2a44!important;font-size:12.5px!important;font-weight:700!important;text-decoration:underline;cursor:pointer}
  #largeOrderProducts .lo-inspector{margin:0 0 12px!important;border-radius:10px;padding:14px 16px;background:#e4eef7;border:1px solid #b8cde0;color:#0f2a44;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;font-size:12.5px}
  #largeOrderProducts .lo-inspector strong{font-size:13.5px;display:block;color:#0f2a44}
  #largeOrderProducts .lo-inspector p{margin:4px 0 0;line-height:1.45;color:#243b53}
  #largeOrderProducts .lo-inspector-nums{text-align:right;font-weight:700;color:#0f2a44;font-variant-numeric:tabular-nums;white-space:nowrap}
  #largeOrderProducts .lo-inspector-sub{color:#243b53;font-weight:600;margin-top:2px}
  html[data-theme="dark"] #largeOrderProducts .lo-b-card,html[data-theme="dark"] #largeOrderProducts .lo-sort{background:#14283b!important;border-color:#223848!important;color:#edf6fb!important}
  html[data-theme="dark"] #largeOrderProducts .lo-inspector{background:#17324b;border-color:#2c4d6b;color:#edf6fb}
  html[data-theme="dark"] #largeOrderProducts .lo-inspector strong,html[data-theme="dark"] #largeOrderProducts .lo-inspector-nums{color:#edf6fb}
  html[data-theme="dark"] #largeOrderProducts .lo-inspector p,html[data-theme="dark"] #largeOrderProducts .lo-inspector-sub{color:#c9dceb}
  html[data-theme="dark"] #largeOrderProducts .lo-b-name,html[data-theme="dark"] #largeOrderProducts .lo-b-val,html[data-theme="dark"] #largeOrderProducts .lo-more{color:#edf6fb!important}
  html[data-theme="dark"] #largeOrderProducts .lo-b-cat,html[data-theme="dark"] #largeOrderProducts .lo-b-foot,html[data-theme="dark"] #largeOrderProducts .lo-b-ring-sub,html[data-theme="dark"] #largeOrderProducts .lo-actions{color:#bdd1dc;border-top-color:#223848}
  @media(prefers-reduced-motion:reduce){#largeOrderProducts .lo-b-card,#largeOrderProducts .lo-mix-seg{transition:none!important;transform:none!important}}
`

export function installLargeOrderProductsPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-inventory')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.id = 'largeOrderProducts'; panel.className = 'chart-card planning-card'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">Products that come in large orders</h2>
    <p class="planning-meta">Receipts of ₱500,000 or more. Keep readiness for these instead of counting them as routine demand.</p>
    <p id="loStatus" role="status">Open Inventory Planning to load the list.</p>
    <p id="loSummary" class="planning-meta" hidden></p>
    <div id="loWrap" hidden>
      <div id="loMixBar" class="lo-mix-bar" role="group" aria-label="Large-order value share by main buyer"></div>
      <div class="lo-toolbar">
        <div id="loFilters" class="lo-filters" role="group" aria-label="Filter large-order products by main buyer"></div>
        <select id="loSort" class="lo-sort" aria-label="Sort large-order products">
          <option value="value">Sort: Highest value</option>
          <option value="share">Sort: Highest large-order %</option>
          <option value="orders">Sort: Most orders</option>
        </select>
      </div>
      <section id="loAnswer" class="chart-business-answer" data-summary-keep><h4>Which listed products have the most large-order sales value?</h4><p class="cba-finding"></p><p class="cba-scope"></p><p class="cba-limit">Recorded orders of ₱500,000 or more; source product labels are not verified SKU units. Confirm current stock, supplier lead times and expiry before a procurement decision.</p></section>
      <div id="loBoard" class="lo-grid" aria-label="Large-order products with labeled share bars"></div>
      <div id="loActions" class="lo-actions"></div>
      <div id="loInspector" class="lo-inspector" hidden></div>
    </div>
    <details class="chart-method" id="loMethod" hidden><summary>How to use this list</summary><p id="loNote"></p></details>`
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const place = () => { const host = page.querySelector('#stockPolicy'); if (host && panel.parentElement !== host) host.append(panel); else if (!panel.isConnected) page.append(panel) }
  place()
  const controller = new AbortController(); let disposed = false, loading = false, loaded = false

  const render = (d: Data) => {
    place()
    const t = d.totals
    q('loSummary').textContent = `${monthLabel(d.window.from)}–${monthLabel(d.window.to)}: ${t.large_orders} large orders worth ${m(t.large_order_php)}, in ${t.months_with_large_order} of ${t.months} months. The ${d.products.length} products below carried ${t.top_products_share_pct.toFixed(0)}% of that value.`

    // Aggregate buyer groups ordered by total value
    const buyerMap = new Map<string, { key: string; label: string; color: string; guide: string; count: number; totalPhp: number }>()
    for (const p of d.products) {
      const bm = buyerMeta(p.main_buyer_label)
      const entry = buyerMap.get(bm.key) ?? { ...bm, count: 0, totalPhp: 0 }
      entry.count += 1
      entry.totalPhp += Math.max(0, p.large_order_php)
      buyerMap.set(bm.key, entry)
    }
    const buyerGroups = [...buyerMap.values()].sort((a, b) => b.totalPhp - a.totalPhp)
    const totalShownPhp = Math.max(buyerGroups.reduce((s, g) => s + g.totalPhp, 0), 1)

    let activeBuyer = 'ALL'
    let sortMode: 'value' | 'share' | 'orders' = 'value'
    let showAll = false
    let selectedProduct = d.products[0]?.product ?? ''

    const sortSelect = q<HTMLSelectElement>('loSort')
    sortSelect.onchange = () => {
      sortMode = (sortSelect.value as 'value' | 'share' | 'orders') || 'value'
      drawBoard()
    }

    const drawBoard = () => {
      // 1. Interactive buyer composition bar
      q('loMixBar').innerHTML = buyerGroups
        .map((g) => {
          const share = (g.totalPhp / totalShownPhp) * 100
          const dimmed = activeBuyer !== 'ALL' && activeBuyer !== g.key
          return `<button type="button" class="lo-mix-seg" data-lo-buyer="${esc(g.key)}" title="${esc(g.label)}: ${m(g.totalPhp)} (${share.toFixed(0)}%)"
            style="width:${share.toFixed(2)}%;background:${g.color};opacity:${dimmed ? '0.35' : '1'}">
            ${share >= 14 ? `${esc(g.label)} ${Math.round(share)}%` : ''}
          </button>`
        })
        .join('')

      // 2. Solid color-coded buyer filter pills
      q('loFilters').innerHTML = [
        `<button type="button" class="lo-chip" data-lo-buyer="ALL" aria-pressed="${activeBuyer === 'ALL'}"
          style="background:${activeBuyer === 'ALL' ? '#0f2a44' : '#ffffff'}!important;color:${activeBuyer === 'ALL' ? '#ffffff' : '#334e68'}!important;border-color:${activeBuyer === 'ALL' ? '#0f2a44' : '#cbd2d9'}!important">
          All buyers (${d.products.length})
        </button>`,
        ...buyerGroups.map((g) => {
          const on = activeBuyer === g.key
          return `<button type="button" class="lo-chip" data-lo-buyer="${esc(g.key)}" aria-pressed="${on}"
            style="background:${on ? g.color : '#ffffff'}!important;color:${on ? '#ffffff' : g.color}!important;border-color:${g.color}!important">
            <span class="lo-chip-dot" style="background:${on ? '#ffffff' : g.color}"></span>
            ${esc(g.label)} · ${g.count}
          </button>`
        }),
      ].join('')

      panel.querySelectorAll<HTMLButtonElement>('[data-lo-buyer]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.loBuyer ?? 'ALL'
          activeBuyer = key !== 'ALL' && activeBuyer === key ? 'ALL' : key
          showAll = activeBuyer !== 'ALL'
          drawBoard()
        })
      })

      // 3. Sorted & filtered Style B Radial Ring product cards
      const filtered = (activeBuyer === 'ALL' ? [...d.products] : d.products.filter((p) => buyerMeta(p.main_buyer_label).key === activeBuyer))
        .sort((a, b) =>
          sortMode === 'share'
            ? (b.share_of_product_sales_pct ?? -1) - (a.share_of_product_sales_pct ?? -1)
            : sortMode === 'orders'
              ? b.large_orders - a.large_orders
              : b.large_order_php - a.large_order_php,
        )
      const visible = showAll ? filtered : filtered.slice(0, 6)
      const largest = [...filtered].sort((a,b)=>b.large_order_php-a.large_order_php)[0]
      q('loAnswer').querySelector('.cba-finding')!.textContent = largest ? `Business Answer · ${largest.product} leads this buyer filter with ${m(largest.large_order_php)} across ${largest.large_orders} large orders. Showing ${visible.length} of ${filtered.length} listed products.` : 'Business Answer · No listed products match this buyer filter.'
      q('loAnswer').querySelector('.cba-scope')!.textContent = `${monthLabel(d.window.from)} – ${monthLabel(d.window.to)} · PHP. The composition strip covers the supplied product list, not all company sales. Each product bar uses that product’s own sales denominator.`
      if (!visible.some((p) => p.product === selectedProduct)) {
        selectedProduct = visible[0]?.product ?? ''
      }

      q('loBoard').innerHTML = visible
        .map((p) => {
          const bm = buyerMeta(p.main_buyer_label)
          const active = p.product === selectedProduct
          const cleanCat = humanLabel(p.category || 'Other')
          return `<button type="button" class="lo-b-card" data-lo-prod="${esc(p.product)}" aria-pressed="${active}"
            style="border-color:${active ? bm.color : '#d5dee9'}!important;box-shadow:${active ? `0 0 0 2px ${bm.color}` : 'none'}">
            <div class="lo-b-main">
              <div class="lo-b-info">
                <div class="lo-b-tags">
                  <span class="lo-b-tag" style="background:${bm.color}">${esc(bm.label)} ${p.main_buyer_share_pct.toFixed(0)}%</span>
                  <span class="lo-b-cat">${esc(cleanCat)}</span>
                </div>
                <span class="lo-b-name">${esc(p.product)}</span>
                <span class="lo-b-val">${m(p.large_order_php)}</span>
              </div>
              <div class="lo-b-ring">
                ${ringSvg(p.share_of_product_sales_pct, bm.color)}
              </div>
            </div>
            <div class="lo-b-foot">
              <span>${p.large_orders} orders · ${p.months_with_large_order} mo</span>
              <span>Last: ${esc(monthLabel(p.last_large_order_month))}</span>
            </div>
          </button>`
        })
        .join('')

      q('loBoard')
        .querySelectorAll<HTMLButtonElement>('[data-lo-prod]')
        .forEach((card) => {
          card.addEventListener('click', () => {
            selectedProduct = card.dataset.loProd ?? ''
            drawBoard()
          })
        })

      // 4. Show all / Show top 6 toggle
      const actions = q('loActions')
      if (filtered.length > 6) {
        actions.innerHTML = `<span>Showing ${visible.length} of ${filtered.length} products · Click any card for buyer readiness details</span>
          <button type="button" class="lo-more" id="loMoreBtn">${showAll ? 'Show top 6' : `Show all ${filtered.length}`}</button>`
        actions.querySelector('#loMoreBtn')?.addEventListener('click', () => {
          showAll = !showAll
          drawBoard()
        })
      } else {
        actions.innerHTML = `<span>Showing all ${filtered.length} products · Click any card for buyer readiness details</span>`
      }

      // 5. MedShield-themed live inspector callout
      const activeItem = visible.find((p) => p.product === selectedProduct)
      const inspector = q('loInspector')
      if (activeItem) {
        const bm = buyerMeta(activeItem.main_buyer_label)
        const shareStr = activeItem.share_of_product_sales_pct === null ? 'Unavailable' : `${activeItem.share_of_product_sales_pct.toFixed(0)}% of its own sales`
        inspector.hidden = false
        inspector.style.borderLeft = `5px solid ${bm.color}`
        inspector.innerHTML = `
          <div style="min-width:0;flex:1">
            <strong>${esc(activeItem.product)} · ${esc(humanLabel(activeItem.category || 'Other'))} (${m(activeItem.large_order_php)})</strong>
            <p>${esc(bm.guide)} (${esc(shareStr)}; ${activeItem.main_buyer_share_pct.toFixed(0)}% ${esc(bm.label)}).</p>
          </div>
          <div class="lo-inspector-nums">
            <div>${activeItem.large_orders} orders in ${activeItem.months_with_large_order} mo</div>
            <div class="lo-inspector-sub">Last: ${esc(monthLabel(activeItem.last_large_order_month))}</div>
          </div>`
      } else {
        inspector.hidden = true
      }
    }

    drawBoard()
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
