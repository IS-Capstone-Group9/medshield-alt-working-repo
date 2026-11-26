import type { User } from '@/lib/auth-tokens'

/**
 * Sidebar structure, labels, icons, rail tooltips and drawer focus management.
 *
 * This module only rearranges the existing nav nodes. Routing, the active
 * state, filter refreshes and page initialization stay with the delegated
 * listener in dashboard-enhancement-listeners.ts, so no inline handler is added
 * and DASHBOARD_GLOBAL_HANDLERS is unchanged.
 */

const svg = (body: string, size = 20) =>
  `<svg class="nav-icon" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`

const ICONS: Record<string, string> = {
  overview: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  revenue: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
  products: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 8.7 5 8.7-5"/>',
  territory: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  forecast: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  inventory: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
  data: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
  'sales-data': '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  itemized: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
  'weather-validation': '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  signout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
}

type NavGroup = { heading: string | null; items: { page: string; label: string }[] }

const NAV_GROUPS: NavGroup[] = [
  { heading: null, items: [{ page: 'overview', label: 'Overview' }] },
  {
    heading: 'Sales',
    items: [
      { page: 'revenue', label: 'Sales Analysis' },
      { page: 'products', label: 'Product Sales' },
      { page: 'territory', label: 'Sales by Area' },
    ],
  },
  {
    heading: 'Planning',
    items: [
      { page: 'forecast', label: 'Sales Forecasts' },
      { page: 'inventory', label: 'Inventory Planning' },
    ],
  },
  {
    heading: 'Data & checks',
    items: [
      { page: 'data', label: 'Data Sources' },
      { page: 'sales-data', label: 'Sales Records' },
      { page: 'itemized', label: 'Itemized Sales Preview' },
      { page: 'weather-validation', label: 'Weather Data Checks' },
    ],
  },
]

const FOCUSABLE = 'a[href],button:not(:disabled),[tabindex]:not([tabindex="-1"])'

function railActive() {
  return document.body.classList.contains('nav-collapsed') && !document.body.classList.contains('nav-hidden')
}

function drawerOpen() {
  return document.body.classList.contains('nav-hidden') && document.body.classList.contains('nav-open')
}

function buildItemizedLink() {
  const link = document.createElement('a')
  link.href = '/itemized-preview'
  link.className = 'nav-item'
  link.dataset.itemizedPreviewLink = 'true'
  link.dataset.navPage = 'itemized'
  return link
}

function relabelItem(item: HTMLElement, page: string, label: string) {
  const icon = ICONS[page]
  item.querySelector('.nav-icon')?.remove()
  if (icon) item.insertAdjacentHTML('afterbegin', svg(icon))
  let text = item.querySelector<HTMLElement>('.nav-label')
  if (!text) {
    text = document.createElement('span')
    text.className = 'nav-label'
    item.append(text)
  }
  text.textContent = label
  item.setAttribute('aria-label', label)
  item.removeAttribute('title')
  item.dataset.navLabel = label
}

function actionButton(button: HTMLElement | null, icon: string, label: string, ariaLabel?: string) {
  if (!button) return
  button.querySelectorAll('svg,.sidebar-action-label,.logout-text').forEach((node) => node.remove())
  button.insertAdjacentHTML('afterbegin', svg(ICONS[icon], 18))
  const text = document.createElement('span')
  text.className = 'sidebar-action-label'
  text.textContent = label
  button.append(text)
  if (ariaLabel) button.setAttribute('aria-label', ariaLabel)
  button.dataset.navLabel = label
  button.classList.add('sidebar-action')
}

export function installDashboardNavigation(root: HTMLElement, activeListeners: any[], user: User | null) {
  const sidebar = root.querySelector<HTMLElement>('.sidebar')
  const nav = root.querySelector<HTMLElement>('.sidebar .nav')
  const main = root.querySelector<HTMLElement>('.main')
  if (!sidebar || !nav) return

  const listen = (target: EventTarget, type: string, listener: EventListener) => {
    target.addEventListener(type, listener)
    activeListeners.push({ target, type, listener })
  }

  // --- Menu structure -----------------------------------------------------
  nav.setAttribute('aria-label', 'Main navigation')
  const byPage = new Map<string, HTMLElement>()
  nav.querySelectorAll<HTMLElement>('.nav-item[data-dashboard-page]').forEach((item) => {
    byPage.set(item.dataset.dashboardPage as string, item)
  })
  const canSeeItemized = ['admin', 'analyst'].includes(user?.role?.toLowerCase() ?? '')
  if (canSeeItemized) byPage.set('itemized', buildItemizedLink())

  const used = new Set<HTMLElement>()
  const groups = NAV_GROUPS.map((group, index) => {
    const section = document.createElement('div')
    section.className = 'nav-group'
    section.setAttribute('role', 'group')
    if (group.heading) {
      const heading = document.createElement('div')
      heading.className = 'nav-group-label'
      heading.id = `navGroupLabel${index}`
      heading.textContent = group.heading
      section.append(heading)
      section.setAttribute('aria-labelledby', heading.id)
    } else {
      section.setAttribute('aria-label', 'Overview')
    }
    for (const { page, label } of group.items) {
      const item = byPage.get(page)
      if (!item) continue
      relabelItem(item, page, label)
      used.add(item)
      section.append(item)
    }
    return section
  })
  // Any item added by a later feature stays reachable, in the last group.
  nav.querySelectorAll<HTMLElement>('.nav-item').forEach((item) => {
    if (!used.has(item)) groups[groups.length - 1].append(item)
  })
  nav.replaceChildren(...groups)

  // aria-current follows the active class however the page was selected,
  // including the legacy initial selection of Overview.
  const syncCurrent = () => {
    nav.querySelectorAll<HTMLElement>('.nav-item').forEach((item) => {
      if (item.classList.contains('active')) item.setAttribute('aria-current', 'page')
      else item.removeAttribute('aria-current')
    })
  }
  syncCurrent()
  const currentObserver = new MutationObserver(syncCurrent)
  currentObserver.observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] })

  // --- Account footer -----------------------------------------------------
  const footer = sidebar.querySelector<HTMLElement>('.sidebar-footer')
  const user$ = sidebar.querySelector<HTMLElement>('.sidebar-user')
  if (user$) user$.dataset.navLabel = 'Workspace account'
  actionButton(sidebar.querySelector<HTMLElement>('[aria-label="Open help"]'), 'help', 'Help')
  actionButton(sidebar.querySelector<HTMLElement>('#sidebarLogoutBtn'), 'signout', 'Sign out', 'Sign out')
  footer?.querySelector('.sidebar-footer-meta')?.remove()

  // --- Drawer chrome ------------------------------------------------------
  const brand = sidebar.querySelector<HTMLElement>('.brand-logo')
  let closeButton = sidebar.querySelector<HTMLButtonElement>('.sidebar-close')
  if (brand && !closeButton) {
    closeButton = document.createElement('button')
    closeButton.type = 'button'
    closeButton.className = 'sidebar-close'
    closeButton.setAttribute('aria-label', 'Close navigation')
    closeButton.innerHTML = svg(ICONS.close, 20)
    brand.append(closeButton)
  }
  const closeDrawer = () => (window as any).closeNavigation?.()
  if (closeButton) listen(closeButton, 'click', closeDrawer)

  let backdrop = root.querySelector<HTMLElement>('#sidebarBackdrop')
  if (!backdrop) {
    backdrop = document.createElement('div')
    backdrop.id = 'sidebarBackdrop'
    backdrop.className = 'sidebar-backdrop'
    backdrop.setAttribute('aria-hidden', 'true')
    root.append(backdrop)
  }
  listen(backdrop, 'click', closeDrawer)

  let opener: HTMLElement | null = null
  let wasOpen = drawerOpen()
  const onShellChange = () => {
    hideTooltip()
    const open = drawerOpen()
    if (open === wasOpen) return
    wasOpen = open
    if (open) {
      opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
      if (main) main.inert = true
      closeButton?.focus()
    } else {
      if (main) main.inert = false
      const focusLost = document.activeElement === document.body || sidebar.contains(document.activeElement)
      if (focusLost && opener?.isConnected) opener.focus()
      opener = null
    }
  }
  const shellObserver = new MutationObserver(onShellChange)
  shellObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] })

  listen(document, 'keydown', ((event: KeyboardEvent) => {
    if (event.key !== 'Tab' || !drawerOpen()) return
    const controls = Array.from(sidebar.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (element) => element.getClientRects().length > 0,
    )
    const first = controls[0]
    const last = controls[controls.length - 1]
    if (!first || !last) return
    if (!sidebar.contains(document.activeElement)) {
      event.preventDefault()
      first.focus()
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }) as EventListener)

  // --- Focus the selected page heading after navigation -------------------
  const heading = root.querySelector<HTMLElement>('#topbar-title')
  if (heading) {
    heading.tabIndex = -1
    heading.setAttribute('role', 'heading')
    heading.setAttribute('aria-level', '1')
  }
  listen(nav, 'click', ((event: Event) => {
    const item = (event.target as Element | null)?.closest<HTMLElement>('.nav-item[data-dashboard-page]')
    if (!item) return
    // Wait for the delegated page switch (and any drawer close) to finish.
    window.setTimeout(() => {
      if (item.classList.contains('active')) heading?.focus({ preventScroll: true })
    }, 0)
  }) as EventListener)

  // --- Rail tooltips ------------------------------------------------------
  // One floating element avoids per-item pseudo-elements, which would clash
  // with the .nav-item active/hover indicator and its overflow clipping.
  const tooltip = document.createElement('div')
  tooltip.id = 'navRailTooltip'
  tooltip.className = 'nav-rail-tooltip'
  tooltip.setAttribute('role', 'tooltip')
  tooltip.hidden = true
  root.append(tooltip)
  function hideTooltip() {
    tooltip.hidden = true
  }
  const showTooltip = (event: Event) => {
    if (!railActive()) return hideTooltip()
    const owner = (event.target as Element | null)?.closest<HTMLElement>('[data-nav-label]')
    if (!owner || !sidebar.contains(owner)) return hideTooltip()
    const text =
      owner === user$
        ? `Workspace account: ${owner.querySelector('.sidebar-account-name')?.textContent?.trim() ?? ''}`
        : owner.dataset.navLabel
    if (!text) return hideTooltip()
    tooltip.textContent = text
    tooltip.hidden = false
    const rect = owner.getBoundingClientRect()
    tooltip.style.left = `${Math.round(rect.right + 10)}px`
    tooltip.style.top = `${Math.round(rect.top + rect.height / 2)}px`
  }
  listen(sidebar, 'mouseover', showTooltip)
  listen(sidebar, 'focusin', showTooltip)
  listen(sidebar, 'mouseleave', hideTooltip)
  listen(sidebar, 'focusout', hideTooltip)
  listen(nav, 'scroll', hideTooltip)
  listen(document, 'keydown', ((event: KeyboardEvent) => {
    if (event.key === 'Escape') hideTooltip()
  }) as EventListener)

  // The cleanup loop only calls removeEventListener, so use it to also stop
  // the observers and put the page back if the dashboard unmounts.
  activeListeners.push({
    target: {
      removeEventListener() {
        currentObserver.disconnect()
        shellObserver.disconnect()
        if (main) main.inert = false
      },
    } as unknown as EventTarget,
    type: 'dispose',
    listener: () => undefined,
  })
}
