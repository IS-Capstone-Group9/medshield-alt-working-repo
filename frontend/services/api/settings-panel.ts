import type { User } from '@/lib/auth-tokens'
import { formatWorkspaceRole } from '@/lib/sidebar-account-card'
import { authenticatedJson } from './api-client'

export type NumberFormatMode = 'compact' | 'exact'
export type TableDensityMode = 'comfortable' | 'compact'
export type DefaultPeriodMode = 'all' | '12' | '6' | '3'
export type DefaultLeadDaysMode = '7' | '14' | '30'

export interface WorkspacePreferences {
  numberFormat: NumberFormatMode
  tableDensity: TableDensityMode
  defaultPeriod: DefaultPeriodMode
  defaultLeadDays: DefaultLeadDaysMode
}

export const WORKSPACE_PREFS_STORAGE_KEY = 'medshield-workspace-prefs-v1'

export const DEFAULT_WORKSPACE_PREFERENCES: WorkspacePreferences = {
  numberFormat: 'compact',
  tableDensity: 'comfortable',
  defaultPeriod: 'all',
  defaultLeadDays: '14',
}

type SettingsTabId = 'preferences' | 'account' | 'system'

function isValidChoice<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value)
}

export function loadWorkspacePreferences(): WorkspacePreferences {
  try {
    const raw = window.localStorage.getItem(WORKSPACE_PREFS_STORAGE_KEY)
    if (!raw) return { ...DEFAULT_WORKSPACE_PREFERENCES }
    const parsed = JSON.parse(raw) as Record<string, unknown>
    return {
      numberFormat: isValidChoice(parsed.numberFormat, ['compact', 'exact'] as const)
        ? parsed.numberFormat
        : DEFAULT_WORKSPACE_PREFERENCES.numberFormat,
      tableDensity: isValidChoice(parsed.tableDensity, ['comfortable', 'compact'] as const)
        ? parsed.tableDensity
        : DEFAULT_WORKSPACE_PREFERENCES.tableDensity,
      defaultPeriod: isValidChoice(parsed.defaultPeriod, ['all', '12', '6', '3'] as const)
        ? parsed.defaultPeriod
        : DEFAULT_WORKSPACE_PREFERENCES.defaultPeriod,
      defaultLeadDays: isValidChoice(parsed.defaultLeadDays, ['7', '14', '30'] as const)
        ? parsed.defaultLeadDays
        : DEFAULT_WORKSPACE_PREFERENCES.defaultLeadDays,
    }
  } catch {
    return { ...DEFAULT_WORKSPACE_PREFERENCES }
  }
}

export function saveWorkspacePreferences(prefs: WorkspacePreferences): boolean {
  try {
    window.localStorage.setItem(WORKSPACE_PREFS_STORAGE_KEY, JSON.stringify(prefs))
    return true
  } catch {
    return false
  }
}

export function applyWorkspacePreferences(root: HTMLElement, prefs: WorkspacePreferences) {
  document.documentElement.removeAttribute('data-theme')

  root.dataset.msNumberFormat = prefs.numberFormat
  root.dataset.msTableDensity = prefs.tableDensity
  root.dataset.msDefaultPeriod = prefs.defaultPeriod
  root.dataset.msDefaultLeadDays = prefs.defaultLeadDays

  const leadSelect = root.querySelector<HTMLSelectElement>('#prescriptiveLeadDays')
  if (leadSelect && leadSelect.value !== prefs.defaultLeadDays) {
    const hasOption = Array.from(leadSelect.options).some((opt) => opt.value === prefs.defaultLeadDays)
    if (hasOption) {
      leadSelect.value = prefs.defaultLeadDays
      leadSelect.dispatchEvent(new Event('change', { bubbles: true }))
    }
  }

  root.dispatchEvent(new CustomEvent('medshield:preferences-changed', { detail: { ...prefs } }))
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function accountInitials(name: string): string {
  const parts = name
    .replace(/@.*/, '')
    .split(/[._\-\s]+/)
    .filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase() || 'MS'
}

function isTechnicalAdmin(role?: string | null): boolean {
  const normalized = (role ?? '').trim().toLowerCase()
  return !normalized || normalized === 'admin'
}

function buildSettingsMarkup(user: User | null): string {
  const rawName = user?.username || user?.email || 'MedShield Account'
  const displayName = escapeHtml(rawName)
  const initials = escapeHtml(accountInitials(rawName))
  const rawEmail = user?.email?.trim() ?? ''
  const emailText = escapeHtml(
    !rawEmail || rawEmail.toLowerCase().endsWith('@internal.medshield.local')
      ? 'No email set yet'
      : rawEmail,
  )
  const roleLabel = escapeHtml(formatWorkspaceRole(user?.role))
  const showTechnicalTab = isTechnicalAdmin(user?.role)

  return `
    <div class="ms-settings-shell" id="settingsWorkspace">
      <div class="dashboard-task-tabs settings-task-tabs" role="tablist" aria-label="Settings sections">
        <button type="button" id="settingsTab-preferences" data-settings-tab="preferences" role="tab" aria-selected="true" aria-controls="settingsPanel-preferences" tabindex="0">
          <svg class="ms-settings-tab-icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>
          <span>Preferences</span>
        </button>
        <button type="button" id="settingsTab-account" data-settings-tab="account" role="tab" aria-selected="false" aria-controls="settingsPanel-account" tabindex="-1">
          <svg class="ms-settings-tab-icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          <span>Account</span>
        </button>
        ${showTechnicalTab ? `
        <button type="button" id="settingsTab-system" data-settings-tab="system" role="tab" aria-selected="false" aria-controls="settingsPanel-system" tabindex="-1">
          <svg class="ms-settings-tab-icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          <span>System</span>
        </button>
        ` : ''}
      </div>

      <section id="settingsPanel-preferences" data-settings-panel="preferences" role="tabpanel" aria-labelledby="settingsTab-preferences" tabindex="0">
        <div class="ms-settings-card">
          <div class="ms-settings-card-head">
            <div>
              <h2 class="ms-settings-card-title">Workspace Preferences</h2>
              <p class="ms-settings-card-sub">Saved locally in this browser. Gold records and CSV exports are never modified.</p>
            </div>
            <div class="ms-settings-head-actions">
              <span class="ms-settings-save-pill" id="settingsSaveStatus" role="status" aria-live="polite">
                <span class="ms-settings-status-dot" aria-hidden="true"></span>
                <span>Saved automatically</span>
              </span>
              <button type="button" class="ms-settings-reset-btn" id="settingsResetDefaults">Reset defaults</button>
            </div>
          </div>

          <div class="ms-settings-section-kicker">Display &amp; Formatting</div>
          <div class="ms-settings-rows">
            <div class="ms-settings-row">
              <div class="ms-settings-row-info">
                <div class="ms-settings-row-label" id="settingsNumberFormatLabel">Number Format</div>
                <div class="ms-settings-row-desc">Summary KPI display; CSV exports always keep full centavo precision</div>
              </div>
              <div class="ms-settings-seg" role="group" aria-labelledby="settingsNumberFormatLabel" data-pref-group="numberFormat">
                <button type="button" class="ms-settings-seg-btn" data-pref-key="numberFormat" data-pref-value="compact" aria-pressed="true">Compact · ₱638.0M</button>
                <button type="button" class="ms-settings-seg-btn" data-pref-key="numberFormat" data-pref-value="exact" aria-pressed="false">Exact</button>
              </div>
            </div>

            <div class="ms-settings-row">
              <div class="ms-settings-row-info">
                <div class="ms-settings-row-label" id="settingsTableDensityLabel">Table Density</div>
                <div class="ms-settings-row-desc">Row spacing for Sales Records and Product tables</div>
              </div>
              <div class="ms-settings-seg" role="group" aria-labelledby="settingsTableDensityLabel" data-pref-group="tableDensity">
                <button type="button" class="ms-settings-seg-btn" data-pref-key="tableDensity" data-pref-value="comfortable" aria-pressed="true">Comfortable</button>
                <button type="button" class="ms-settings-seg-btn" data-pref-key="tableDensity" data-pref-value="compact" aria-pressed="false">Compact</button>
              </div>
            </div>
          </div>

          <div class="ms-settings-section-kicker">Defaults &amp; Planning</div>
          <div class="ms-settings-rows">
            <div class="ms-settings-row">
              <div class="ms-settings-row-info">
                <label class="ms-settings-row-label" for="settingsDefaultPeriod">Default Period</label>
                <div class="ms-settings-row-desc">Initial timeframe applied to Overview and Sales Analysis</div>
              </div>
              <select id="settingsDefaultPeriod" class="ms-settings-select" aria-label="Default period">
                <option value="all">All Time · Yearly</option>
                <option value="12">Last 12 Months</option>
                <option value="6">Last 6 Months</option>
                <option value="3">Last 3 Months</option>
              </select>
            </div>

            <div class="ms-settings-row">
              <div class="ms-settings-row-info">
                <div class="ms-settings-row-label-wrap">
                  <span class="ms-settings-row-label" id="settingsLeadTimeLabel">Default Lead Time</span>
                  <span class="ms-settings-amber-tag">Assumptions only</span>
                </div>
                <div class="ms-settings-row-desc">Pre-fills Inventory Planning what-if inputs only — never modifies forecasts</div>
              </div>
              <div class="ms-settings-seg" role="group" aria-labelledby="settingsLeadTimeLabel" data-pref-group="defaultLeadDays">
                <button type="button" class="ms-settings-seg-btn" data-pref-key="defaultLeadDays" data-pref-value="7" aria-pressed="false">7d</button>
                <button type="button" class="ms-settings-seg-btn" data-pref-key="defaultLeadDays" data-pref-value="14" aria-pressed="true">14d</button>
                <button type="button" class="ms-settings-seg-btn" data-pref-key="defaultLeadDays" data-pref-value="30" aria-pressed="false">30d</button>
              </div>
            </div>
          </div>

          <div class="ms-settings-card-foot">
            Read-only boundaries: Approved sales baseline (Sep 2026) · Reference forecast: Six-month sales average (mean_6, locked) · Outage policy: Fail-closed (503)
          </div>
        </div>
      </section>

      <section id="settingsPanel-account" data-settings-panel="account" role="tabpanel" aria-labelledby="settingsTab-account" tabindex="0" hidden>
        <div class="ms-settings-card">
          <div class="ms-settings-card-head">
            <div>
              <h2 class="ms-settings-card-title">Account &amp; Session</h2>
              <p class="ms-settings-card-sub">Signed-in workspace identity managed by Supabase Auth.</p>
            </div>
            <span class="ms-settings-save-pill">
              <span class="ms-settings-status-dot" aria-hidden="true"></span>
              <span>Secure session</span>
            </span>
          </div>

          <div class="ms-settings-profile-banner">
            <div class="ms-settings-profile-left">
              <span class="ms-settings-profile-avatar" aria-hidden="true">${initials}</span>
              <div>
                <div class="ms-settings-profile-name" id="settingsAccountName">${displayName}</div>
                <div class="ms-settings-profile-email" id="settingsAccountEmail">${emailText}</div>
              </div>
            </div>
            <span class="ms-settings-badge" id="settingsAccountRole">${roleLabel}</span>
          </div>

          <div class="ms-settings-rows">
            <div class="ms-settings-row">
              <div class="ms-settings-row-info">
                <div class="ms-settings-row-label">Authentication Provider</div>
                <div class="ms-settings-row-desc">Verified session token with append-only login audit</div>
              </div>
              <div class="ms-settings-value">Supabase Auth</div>
            </div>

            <div class="ms-settings-row">
              <div class="ms-settings-row-info">
                <div class="ms-settings-row-label">Role Governance</div>
                <div class="ms-settings-row-desc">Permissions are enforced server-side and cannot be changed in-browser</div>
              </div>
              <div class="ms-settings-value">Administrator-managed</div>
            </div>

            <div class="ms-settings-row">
              <div class="ms-settings-row-info">
                <div class="ms-settings-row-label">Workspace Scope</div>
                <div class="ms-settings-row-desc">${showTechnicalTab ? 'Full technical operations, data pipelines, and DSS oversight' : 'Full executive DSS analytics, planning, sales records, and audit logs'}</div>
              </div>
              <div class="ms-settings-value">${showTechnicalTab ? 'Technical Admin' : 'Executive DSS'}</div>
            </div>

            <div class="ms-settings-row">
              <div class="ms-settings-row-info">
                <div class="ms-settings-row-label">Sign Out</div>
                <div class="ms-settings-row-desc">End your active MedShield session on this browser</div>
              </div>
              <button type="button" class="ms-settings-signout-btn" id="settingsSignOutBtn">Sign out</button>
            </div>
          </div>
        </div>
      </section>

      <section id="settingsPanel-system" data-settings-panel="system" role="tabpanel" aria-labelledby="settingsTab-system" tabindex="0" hidden>
        <div class="ms-settings-card">
          <div class="ms-settings-card-head">
            <div>
              <h2 class="ms-settings-card-title">System &amp; Analytical Boundaries</h2>
              <p class="ms-settings-card-sub">Read-only governance controls enforced by the MedShield gateway.</p>
            </div>
            <div class="ms-settings-head-actions">
              <span class="ms-settings-save-pill" id="settingsGatewayBadge" role="status" aria-live="polite">
                <span class="ms-settings-status-dot" aria-hidden="true"></span>
                <span id="settingsGatewayStatusText">Checking gateway…</span>
              </span>
              <button type="button" class="ms-settings-reset-btn" id="settingsRecheckHealth">Re-check</button>
            </div>
          </div>

          <div class="ms-settings-gov-grid">
            <div class="ms-settings-gov-cell">
              <span class="ms-settings-gov-kicker">Approved Gold Dataset</span>
              <strong class="ms-settings-gov-val">Gold v0 · Sep 2026</strong>
              <span class="ms-settings-gov-sub">Databricks Unity Catalog · 40,171 lines · ₱638.0M</span>
            </div>
            <div class="ms-settings-gov-cell">
              <span class="ms-settings-gov-kicker">Reference Forecast</span>
              <strong class="ms-settings-gov-val">mean_6 / mean_2</strong>
              <span class="ms-settings-gov-sub">Locked under Decision 017 (disease &amp; weather inform planning only)</span>
            </div>
            <div class="ms-settings-gov-cell">
              <span class="ms-settings-gov-kicker">Authentication &amp; Audit</span>
              <strong class="ms-settings-gov-val">Supabase Auth · Active</strong>
              <span class="ms-settings-gov-sub">Linked application roles and append-only audit trail</span>
            </div>
            <div class="ms-settings-gov-cell">
              <span class="ms-settings-gov-kicker">Data Outage Policy</span>
              <strong class="ms-settings-gov-val">Fail-Closed (HTTP 503)</strong>
              <span class="ms-settings-gov-sub">No bundled, mock, or fallback analytical values on failure</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  `
}

export function installSettingsPanel(root: HTMLElement, user: User | null): () => void {
  const page = root.querySelector<HTMLElement>('#page-settings')
  if (!page) return () => {}

  let prefs = loadWorkspacePreferences()
  applyWorkspacePreferences(root, prefs)

  page.innerHTML = buildSettingsMarkup(user)

  const listeners: Array<{ target: EventTarget; type: string; listener: EventListener }> = []
  const listen = (target: EventTarget, type: string, listener: EventListener) => {
    target.addEventListener(type, listener)
    listeners.push({ target, type, listener })
  }

  let gatewayChecked = false
  let healthController: AbortController | null = null

  const updateGatewayHealth = async (force = false) => {
    if (gatewayChecked && !force) return
    gatewayChecked = true
    const badge = page.querySelector<HTMLElement>('#settingsGatewayBadge')
    const text = page.querySelector<HTMLElement>('#settingsGatewayStatusText')
    if (!badge || !text) return
    badge.dataset.state = 'loading'
    text.textContent = 'Checking gateway…'
    healthController?.abort()
    healthController = new AbortController()
    try {
      const payload = await authenticatedJson<{ status?: string; ok?: boolean }>('/api/health', {
        signal: healthController.signal,
      })
      const ok =
        payload?.ok === true ||
        String(payload?.status ?? '').toLowerCase() === 'ok' ||
        String(payload?.status ?? '').toLowerCase() === 'healthy'
      badge.dataset.state = ok ? 'ok' : 'warn'
      text.textContent = ok ? 'Gateway healthy' : 'Gateway status unavailable'
    } catch {
      badge.dataset.state = 'unavailable'
      text.textContent = 'Gateway check unavailable'
    }
  }

  const syncControls = (statusMessage?: string) => {
    page.querySelectorAll<HTMLButtonElement>('.ms-settings-seg-btn').forEach((btn) => {
      const key = btn.dataset.prefKey as keyof WorkspacePreferences | undefined
      const val = btn.dataset.prefValue
      if (!key || !val) return
      const active = prefs[key] === val
      btn.setAttribute('aria-pressed', String(active))
      btn.classList.toggle('is-active', active)
    })

    const periodSelect = page.querySelector<HTMLSelectElement>('#settingsDefaultPeriod')
    if (periodSelect) periodSelect.value = prefs.defaultPeriod

    if (statusMessage) {
      const statusText = page.querySelector<HTMLElement>('#settingsSaveStatus span:last-child')
      if (statusText) statusText.textContent = statusMessage
    }
  }

  const commitPreferences = (next: WorkspacePreferences, message = 'Saved automatically') => {
    prefs = next
    const saved = saveWorkspacePreferences(prefs)
    applyWorkspacePreferences(root, prefs)
    syncControls(saved ? message : 'Applied for this session')
  }

  const tabs = Array.from(page.querySelectorAll<HTMLButtonElement>('[data-settings-tab]'))
  const panels = Array.from(page.querySelectorAll<HTMLElement>('[data-settings-panel]'))

  const selectTab = (tabId: SettingsTabId, focusTab = false) => {
    tabs.forEach((tab) => {
      const active = tab.dataset.settingsTab === tabId
      tab.setAttribute('aria-selected', String(active))
      tab.tabIndex = active ? 0 : -1
      if (active && focusTab) tab.focus()
    })
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.settingsPanel !== tabId
    })
    if (tabId === 'system') {
      void updateGatewayHealth()
    }
  }

  tabs.forEach((tab, index) => {
    listen(tab, 'click', () => {
      const id = tab.dataset.settingsTab as SettingsTabId | undefined
      if (id) selectTab(id)
    })
    listen(tab, 'keydown', (event) => {
      const key = (event as KeyboardEvent).key
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) return
      event.preventDefault()
      const nextIndex =
        key === 'Home'
          ? 0
          : key === 'End'
            ? tabs.length - 1
            : (index + (key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
      const nextId = tabs[nextIndex]?.dataset.settingsTab as SettingsTabId | undefined
      if (nextId) selectTab(nextId, true)
    })
  })

  page.querySelectorAll<HTMLButtonElement>('.ms-settings-seg-btn').forEach((btn) => {
    listen(btn, 'click', () => {
      const key = btn.dataset.prefKey as keyof WorkspacePreferences | undefined
      const val = btn.dataset.prefValue
      if (!key || !val || prefs[key] === val) return
      commitPreferences({ ...prefs, [key]: val } as WorkspacePreferences)
    })
  })

  const periodSelect = page.querySelector<HTMLSelectElement>('#settingsDefaultPeriod')
  if (periodSelect) {
    listen(periodSelect, 'change', () => {
      const val = periodSelect.value as DefaultPeriodMode
      if (isValidChoice(val, ['all', '12', '6', '3'] as const)) {
        commitPreferences({ ...prefs, defaultPeriod: val })
        const topbarPeriod = root.querySelector<HTMLSelectElement>('#descriptivePeriodSelect')
        if (topbarPeriod && topbarPeriod.value !== val) {
          topbarPeriod.value = val
          topbarPeriod.dispatchEvent(new Event('change', { bubbles: true }))
        }
      }
    })
  }

  const resetBtn = page.querySelector<HTMLButtonElement>('#settingsResetDefaults')
  if (resetBtn) {
    listen(resetBtn, 'click', () => {
      commitPreferences({ ...DEFAULT_WORKSPACE_PREFERENCES }, 'Defaults restored')
    })
  }

  const recheckBtn = page.querySelector<HTMLButtonElement>('#settingsRecheckHealth')
  if (recheckBtn) {
    listen(recheckBtn, 'click', () => {
      void updateGatewayHealth(true)
    })
  }

  const signOutBtn = page.querySelector<HTMLButtonElement>('#settingsSignOutBtn')
  if (signOutBtn) {
    listen(signOutBtn, 'click', () => {
      root.querySelector<HTMLElement>('#sidebarLogoutBtn')?.click()
    })
  }

  syncControls()

  return () => {
    healthController?.abort()
    for (const { target, type, listener } of listeners) {
      target.removeEventListener(type, listener)
    }
    page.innerHTML = ''
  }
}
