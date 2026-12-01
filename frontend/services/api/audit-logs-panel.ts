import { ApiRequestError, getJson } from './api-client'

export interface AuditLogEntry {
  log_id?: number | string
  event_id?: string
  username?: string
  action?: string
  detail?: string
  ip_address?: string
  user_agent?: string
  created_at?: string
}

type QuickCategory = 'all' | 'auth' | 'data' | 'alerts'

const PAGE_STEP = 25

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return `"${safe.replaceAll('"', '""')}"`
}

function formatManilaTimestamp(iso?: string): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  try {
    return new Intl.DateTimeFormat('en-PH', {
      timeZone: 'Asia/Manila',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date)
  } catch {
    return iso
  }
}

function formatRelativeTime(iso?: string): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  const diffSec = Math.round((Date.now() - date.getTime()) / 1000)
  if (diffSec < 0) return 'Just now'
  if (diffSec < 60) return 'Just now'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  const diffDay = Math.floor(diffHr / 24)
  if (diffDay < 30) return `${diffDay}d ago`
  return formatManilaTimestamp(iso)
}

function userInitials(username: string): string {
  const parts = username
    .replace(/@.*/, '')
    .split(/[._\-\s]+/)
    .filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return username.slice(0, 2).toUpperCase() || 'MS'
}

function actionTone(action: string): 'danger' | 'warn' | 'info' | 'neutral' {
  const upper = action.toUpperCase()
  if (upper.includes('FAIL') || upper.includes('DENY') || upper.includes('ERROR')) return 'danger'
  if (upper.includes('LOGOUT') || upper.includes('RESET') || upper.includes('WARN')) return 'warn'
  if (upper.includes('LOGIN') || upper.includes('AUTH') || upper.includes('SURVEY')) return 'info'
  return 'neutral'
}

function matchesQuickCategory(action: string, category: QuickCategory): boolean {
  if (category === 'all') return true
  const upper = action.toUpperCase()
  if (category === 'auth') {
    return upper.includes('LOGIN') || upper.includes('LOGOUT') || upper.includes('AUTH') || upper.includes('PASSWORD')
  }
  if (category === 'data') {
    return upper.includes('EXPORT') || upper.includes('INGEST') || upper.includes('PLAN') || upper.includes('PROMOTE') || upper.includes('SURVEY')
  }
  return upper.includes('FAIL') || upper.includes('DENY') || upper.includes('ERROR') || upper.includes('WARN')
}

function formatDetailPreview(raw?: string): string {
  const text = String(raw ?? '').trim()
  if (!text) return '—'
  if (text.startsWith('{') && text.endsWith('}')) {
    try {
      const parsed = JSON.parse(text) as Record<string, unknown>
      const summary = Object.entries(parsed)
        .slice(0, 3)
        .map(([k, v]) => `${k}: ${typeof v === 'object' && v !== null ? '…' : String(v)}`)
        .join(' · ')
      if (summary) return summary
    } catch {
      // Fall through to plain text
    }
  }
  return text.length > 140 ? `${text.slice(0, 137)}…` : text
}

function buildAuditMarkup(): string {
  return `
    <div class="ms-settings-shell ms-audit-shell" id="auditLogsWorkspace">
      <div class="ms-audit-kpi-strip" aria-label="Audit summary metrics">
        <div class="ms-audit-kpi">
          <span class="ms-audit-kpi-label">Total Events</span>
          <strong class="ms-audit-kpi-value" id="auditKpiTotal">—</strong>
          <span class="ms-audit-kpi-sub">Recorded in Supabase</span>
        </div>
        <div class="ms-audit-kpi">
          <span class="ms-audit-kpi-label">Active Accounts</span>
          <strong class="ms-audit-kpi-value" id="auditKpiUsers">—</strong>
          <span class="ms-audit-kpi-sub">Distinct signed-in users</span>
        </div>
        <div class="ms-audit-kpi">
          <span class="ms-audit-kpi-label">Latest Activity</span>
          <strong class="ms-audit-kpi-value" id="auditKpiLatest">—</strong>
          <span class="ms-audit-kpi-sub" id="auditKpiLatestSub">Waiting for audit stream</span>
        </div>
      </div>

      <div class="ms-settings-card ms-audit-card">
        <div class="ms-settings-card-head">
          <div>
            <h2 class="ms-settings-card-title">Activity Trail</h2>
            <p class="ms-settings-card-sub">Append-only audit history from Supabase via the MedShield gateway.</p>
          </div>
          <div class="ms-settings-head-actions">
            <span class="ms-settings-save-pill" id="auditLogsCountBadge" role="status" aria-live="polite">
              <span class="ms-settings-status-dot" aria-hidden="true"></span>
              <span id="auditLogsCountText">Ready</span>
            </span>
            <button type="button" class="ms-settings-reset-btn" id="auditLogsExportBtn" disabled>Export CSV</button>
            <button type="button" class="ms-settings-reset-btn" id="auditLogsRefreshBtn">Refresh</button>
          </div>
        </div>

        <div class="ms-audit-toolbar">
          <div class="ms-audit-search-wrap">
            <svg class="ms-audit-search-icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
            </svg>
            <label for="auditLogsSearch" class="sr-only">Search audit logs</label>
            <input id="auditLogsSearch" class="ms-audit-input" type="search" placeholder="Search user, action, or detail…" />
          </div>

          <div class="ms-audit-quick-pills" role="group" aria-label="Quick event filter">
            <button type="button" class="ms-audit-qpill is-active" data-audit-quick="all" aria-pressed="true">All</button>
            <button type="button" class="ms-audit-qpill" data-audit-quick="auth" aria-pressed="false">Auth</button>
            <button type="button" class="ms-audit-qpill" data-audit-quick="data" aria-pressed="false">Exports &amp; Plans</button>
            <button type="button" class="ms-audit-qpill" data-audit-quick="alerts" aria-pressed="false">Alerts</button>
          </div>

          <div class="ms-audit-filter-wrap">
            <label for="auditLogsActionFilter" class="sr-only">Filter by exact action</label>
            <select id="auditLogsActionFilter" class="ms-settings-select" aria-label="Filter by action">
              <option value="all">All actions</option>
            </select>
          </div>
        </div>

        <div id="auditLogsStateBox" class="ms-audit-state" role="status" aria-live="polite" hidden></div>

        <div class="ms-audit-table-wrap" id="auditLogsTableWrap" tabindex="0" role="region" aria-label="Audit log entries">
          <table class="ms-audit-table" id="auditLogsTable" aria-label="MedShield audit logs">
            <thead>
              <tr>
                <th scope="col">Account</th>
                <th scope="col">Event</th>
                <th scope="col">Summary</th>
                <th scope="col" class="ms-audit-th-right">Time (Manila)</th>
              </tr>
            </thead>
            <tbody id="auditLogsTableBody">
              <tr><td colspan="4" class="ms-audit-empty">Open Audit Logs to load recent activity…</td></tr>
            </tbody>
          </table>
        </div>

        <div class="ms-audit-more-bar" id="auditLogsMoreBar" hidden>
          <span class="ms-audit-more-meta" id="auditLogsMoreMeta"></span>
          <button type="button" class="ms-audit-more-btn" id="auditLogsMoreBtn">Show more</button>
        </div>

        <div class="ms-settings-card-foot">
          Source: Supabase <code>audit_logs</code> (<code>GET /api/audit</code>) · Admin or Manager role required · Read-only
        </div>
      </div>
    </div>
  `
}

export function installAuditLogsPanel(root: HTMLElement): () => void {
  const page = root.querySelector<HTMLElement>('#page-audit-logs')
  if (!page) return () => {}

  page.innerHTML = buildAuditMarkup()

  const listeners: Array<{ target: EventTarget; type: string; listener: EventListener }> = []
  const listen = (target: EventTarget, type: string, listener: EventListener) => {
    target.addEventListener(type, listener)
    listeners.push({ target, type, listener })
  }

  let allEntries: AuditLogEntry[] = []
  let filteredEntries: AuditLogEntry[] = []
  let quickCategory: QuickCategory = 'all'
  let visibleLimit = PAGE_STEP
  let loadedOnce = false
  let controller: AbortController | null = null

  const badge = page.querySelector<HTMLElement>('#auditLogsCountBadge')
  const countText = page.querySelector<HTMLElement>('#auditLogsCountText')
  const stateBox = page.querySelector<HTMLElement>('#auditLogsStateBox')
  const tableWrap = page.querySelector<HTMLElement>('#auditLogsTableWrap')
  const tbody = page.querySelector<HTMLElement>('#auditLogsTableBody')
  const searchInput = page.querySelector<HTMLInputElement>('#auditLogsSearch')
  const actionSelect = page.querySelector<HTMLSelectElement>('#auditLogsActionFilter')
  const exportBtn = page.querySelector<HTMLButtonElement>('#auditLogsExportBtn')
  const refreshBtn = page.querySelector<HTMLButtonElement>('#auditLogsRefreshBtn')
  const moreBar = page.querySelector<HTMLElement>('#auditLogsMoreBar')
  const moreMeta = page.querySelector<HTMLElement>('#auditLogsMoreMeta')
  const moreBtn = page.querySelector<HTMLButtonElement>('#auditLogsMoreBtn')
  const kpiTotal = page.querySelector<HTMLElement>('#auditKpiTotal')
  const kpiUsers = page.querySelector<HTMLElement>('#auditKpiUsers')
  const kpiLatest = page.querySelector<HTMLElement>('#auditKpiLatest')
  const kpiLatestSub = page.querySelector<HTMLElement>('#auditKpiLatestSub')

  const updateKpis = (entries: AuditLogEntry[], unavailableLabel?: string) => {
    if (unavailableLabel) {
      if (kpiTotal) kpiTotal.textContent = '—'
      if (kpiUsers) kpiUsers.textContent = '—'
      if (kpiLatest) kpiLatest.textContent = '—'
      if (kpiLatestSub) kpiLatestSub.textContent = unavailableLabel
      return
    }
    const users = new Set(entries.map((e) => String(e.username ?? '').trim()).filter(Boolean))
    const latest = entries[0]
    if (kpiTotal) kpiTotal.textContent = entries.length.toLocaleString('en-US')
    if (kpiUsers) kpiUsers.textContent = users.size.toLocaleString('en-US')
    if (kpiLatest) kpiLatest.textContent = latest ? formatRelativeTime(latest.created_at) : 'None'
    if (kpiLatestSub) {
      kpiLatestSub.textContent = latest
        ? `${String(latest.action ?? 'EVENT')} · ${formatManilaTimestamp(latest.created_at)}`
        : 'No audit entries recorded'
    }
  }

  const showState = (kind: 'restricted' | 'unavailable' | 'loading', message: string) => {
    if (stateBox) {
      stateBox.hidden = false
      stateBox.dataset.kind = kind
      stateBox.textContent = message
    }
    if (tableWrap) tableWrap.hidden = kind !== 'loading'
    if (moreBar) moreBar.hidden = true
    if (exportBtn) exportBtn.disabled = true
  }

  const populateActionFilter = (entries: AuditLogEntry[]) => {
    if (!actionSelect) return
    const prev = actionSelect.value || 'all'
    const actions = Array.from(
      new Set(entries.map((entry) => String(entry.action ?? '').trim()).filter(Boolean)),
    ).sort((a, b) => a.localeCompare(b))
    actionSelect.innerHTML =
      '<option value="all">All actions</option>' +
      actions.map((action) => `<option value="${escapeHtml(action)}">${escapeHtml(action)}</option>`).join('')
    actionSelect.value = actions.includes(prev) ? prev : 'all'
  }

  const renderRows = () => {
    if (!tbody || !tableWrap || !stateBox) return
    const query = (searchInput?.value ?? '').trim().toLowerCase()
    const selectedAction = actionSelect?.value ?? 'all'

    filteredEntries = allEntries.filter((entry) => {
      const action = String(entry.action ?? '').trim()
      if (!matchesQuickCategory(action, quickCategory)) return false
      if (selectedAction !== 'all' && action !== selectedAction) return false
      if (!query) return true
      const haystack = `${entry.username ?? ''} ${action} ${entry.detail ?? ''} ${entry.created_at ?? ''}`.toLowerCase()
      return haystack.includes(query)
    })

    stateBox.hidden = true
    tableWrap.hidden = false
    if (exportBtn) exportBtn.disabled = filteredEntries.length === 0

    if (countText) {
      countText.textContent =
        filteredEntries.length === allEntries.length
          ? `${allEntries.length} ${allEntries.length === 1 ? 'entry' : 'entries'}`
          : `${filteredEntries.length} of ${allEntries.length} entries`
    }

    if (filteredEntries.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="ms-audit-empty">No matching audit entries found.</td></tr>'
      if (moreBar) moreBar.hidden = true
      return
    }

    const slice = filteredEntries.slice(0, visibleLimit)
    tbody.innerHTML = slice
      .map((entry) => {
        const userRaw = String(entry.username ?? 'unknown').trim() || 'unknown'
        const user = escapeHtml(userRaw)
        const initials = escapeHtml(userInitials(userRaw))
        const action = String(entry.action ?? 'EVENT').trim() || 'EVENT'
        const detail = escapeHtml(formatDetailPreview(entry.detail))
        const fullDetail = escapeHtml(String(entry.detail ?? ''))
        const tone = actionTone(action)
        const rel = escapeHtml(formatRelativeTime(entry.created_at))
        const manila = escapeHtml(formatManilaTimestamp(entry.created_at))
        const isoTitle = escapeHtml(String(entry.created_at ?? ''))
        return `
          <tr>
            <td class="ms-audit-user-cell">
              <div class="ms-audit-actor">
                <span class="ms-audit-avatar" aria-hidden="true">${initials}</span>
                <span class="ms-audit-user">${user}</span>
              </div>
            </td>
            <td>
              <span class="ms-audit-pill ms-audit-pill--${tone}">
                <span class="ms-audit-pill-dot" aria-hidden="true"></span>
                <span>${escapeHtml(action)}</span>
              </span>
            </td>
            <td class="ms-audit-detail" title="${fullDetail}">${detail}</td>
            <td class="ms-audit-ts" title="${isoTitle}">
              <span class="ms-audit-ts-rel">${rel}</span>
              <span class="ms-audit-ts-abs">${manila}</span>
            </td>
          </tr>
        `
      })
      .join('')

    if (moreBar && moreMeta) {
      const remaining = filteredEntries.length - slice.length
      if (remaining > 0) {
        moreBar.hidden = false
        moreMeta.textContent = `Showing ${slice.length} of ${filteredEntries.length} events`
      } else {
        moreBar.hidden = true
      }
    }
  }

  const loadAuditLogs = async () => {
    controller?.abort()
    controller = new AbortController()
    visibleLimit = PAGE_STEP
    if (badge) badge.dataset.state = 'loading'
    if (countText) countText.textContent = 'Loading…'
    if (tbody) tbody.innerHTML = '<tr><td colspan="4" class="ms-audit-empty">Loading audit logs…</td></tr>'
    if (stateBox) stateBox.hidden = true
    if (tableWrap) tableWrap.hidden = false
    if (moreBar) moreBar.hidden = true
    if (exportBtn) exportBtn.disabled = true

    try {
      const rows = await getJson<AuditLogEntry[]>('/api/audit', { signal: controller.signal })
      allEntries = Array.isArray(rows) ? rows : []
      loadedOnce = true
      if (badge) badge.dataset.state = 'ok'
      updateKpis(allEntries)
      populateActionFilter(allEntries)
      renderRows()
    } catch (error) {
      if ((error as Error)?.name === 'AbortError') return
      allEntries = []
      filteredEntries = []
      if (error instanceof ApiRequestError && error.status === 403) {
        if (badge) badge.dataset.state = 'warn'
        if (countText) countText.textContent = 'Restricted'
        if (error.code === 'MFA_REQUIRED') {
          updateKpis([], 'Authenticator verification required')
          showState('restricted', 'Verify your authenticator to view audit logs.')
          const link = document.createElement('a')
          link.href = '/security/mfa'
          link.textContent = 'Verify your authenticator'
          stateBox?.append(' ', link)
          return
        }
        updateKpis([], 'Admin or Manager role required')
        showState('restricted', 'Access restricted: Admin or Manager role is required to view Supabase audit logs.')
        return
      }
      if (badge) badge.dataset.state = 'unavailable'
      if (countText) countText.textContent = 'Unavailable'
      updateKpis([], 'Audit source unavailable')
      showState('unavailable', 'Audit logs are currently unavailable. Check gateway connectivity and retry.')
    }
  }

  page.querySelectorAll<HTMLButtonElement>('[data-audit-quick]').forEach((btn) => {
    listen(btn, 'click', () => {
      const next = btn.dataset.auditQuick as QuickCategory | undefined
      if (!next || next === quickCategory) return
      quickCategory = next
      visibleLimit = PAGE_STEP
      page.querySelectorAll<HTMLButtonElement>('[data-audit-quick]').forEach((other) => {
        const active = other === btn
        other.classList.toggle('is-active', active)
        other.setAttribute('aria-pressed', String(active))
      })
      renderRows()
    })
  })

  if (searchInput) {
    listen(searchInput, 'input', () => {
      visibleLimit = PAGE_STEP
      renderRows()
    })
  }
  if (actionSelect) {
    listen(actionSelect, 'change', () => {
      visibleLimit = PAGE_STEP
      renderRows()
    })
  }
  if (refreshBtn) listen(refreshBtn, 'click', () => { void loadAuditLogs() })
  if (moreBtn) {
    listen(moreBtn, 'click', () => {
      visibleLimit += PAGE_STEP
      renderRows()
    })
  }

  if (exportBtn) {
    listen(exportBtn, 'click', () => {
      if (filteredEntries.length === 0) return
      const header = ['timestamp_utc', 'timestamp_manila', 'username', 'action', 'detail', 'event_id']
      const lines = [
        header.join(','),
        ...filteredEntries.map((entry) =>
          [
            csvCell(String(entry.created_at ?? '')),
            csvCell(formatManilaTimestamp(entry.created_at)),
            csvCell(String(entry.username ?? '')),
            csvCell(String(entry.action ?? '')),
            csvCell(String(entry.detail ?? '')),
            csvCell(String(entry.event_id ?? entry.log_id ?? '')),
          ].join(','),
        ),
      ]
      const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `medshield-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`
      document.body.append(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)
    })
  }

  const navClick = (event: Event) => {
    const target = event.target as HTMLElement | null
    const nav = target?.closest<HTMLElement>('[data-dashboard-page="audit-logs"]')
    if (nav && !loadedOnce) {
      void loadAuditLogs()
    }
  }
  listen(root, 'click', navClick)

  if (page.classList.contains('active')) {
    void loadAuditLogs()
  }

  return () => {
    controller?.abort()
    for (const { target, type, listener } of listeners) {
      target.removeEventListener(type, listener)
    }
    page.innerHTML = ''
  }
}
