import { installRegionalForecastResearch } from '@/services/api/regional-forecast-research'
import { installStlPanel } from '@/services/api/stl-panel'
import { installHistoricalComparisonPanel } from '@/services/api/historical-comparison-panel'
import { installCurrentResearchPanel } from '@/services/api/current-research-panel'
import { installTournamentResearch } from '@/services/api/tournament-research'
import { installAbcResearch } from '@/services/api/abc-research-panel'
import { installUnitResearchPanel } from '@/services/api/unit-research-panel'
import { installDashboardPageLayout } from '@/services/api/page-layout'
import { installDeliveryAreaPanel } from '@/services/api/delivery-area-panel'
import { installAreaPriorityPanel } from '@/services/api/area-priority-panel'
import { installAreaWorkspace } from '@/services/api/area-workspace'
import { installSeasonalOutlookWorkspace } from '@/services/api/seasonal-outlook-workspace'
import { installSettingsPanel } from '@/services/api/settings-panel'
import { installAuditLogsPanel } from '@/services/api/audit-logs-panel'
import { installSalesStreamsPanel } from '@/services/api/sales-streams-panel'
import { installFamilyAbcPanel } from '@/services/api/family-abc-panel'
import { installDiagnosticBreakdownsPanels } from '@/services/api/diagnostic-breakdowns-panel'
import { installDescriptiveProfilePanels } from '@/services/api/descriptive-profile-panel'
import { installMarginDriversPanel } from '@/services/api/margin-drivers-panel'
import { installCatalogAreaPanels } from '@/services/api/catalog-area-panel'
import { installProductCategoryPanel } from '@/services/api/product-category-panel'
import {
  installGoldV2TaxonomyPanel,
  installGoldV2CategoryDriversPanel,
  installGoldV2CategoryPosturePanel,
} from '@/services/api/gold-v2-analytics-panels'
import { installCategoryForecastPanel } from '@/services/api/category-forecast-panel'
import { installProductPlanningPanel } from '@/services/api/product-planning-panel'
import { installDiseaseSalesPanel } from '@/services/api/disease-sales-panel'
import { installForecastGlancePanel } from '@/services/api/forecast-glance-panel'
import { installQuarterlyRangePanel } from '@/services/api/quarterly-range-panel'
import { installReceiptForecastPanel } from '@/services/api/receipt-forecast-panel'
import { installReceiptAccuracyPanel } from '@/services/api/receipt-accuracy-panel'
import { installPesoPlanPanel } from '@/services/api/peso-plan-panel'
import { installLargeOrderProductsPanel } from '@/services/api/large-order-products-panel'
import { installSummaryHeadlines } from '@/services/api/summary-headlines'
import { installMedicineWatchlistPanel } from '@/services/api/medicine-watchlist-panel'
import { installEarlyWarningPanel } from '@/services/api/early-warning-panel'
import { installRegionalMarketContextPanel } from '@/services/api/regional-market-context-panel'
import { installGrowthInflationContext } from '@/services/api/growth-inflation-context'
import { installExploratoryAnomalyPanel } from '@/services/api/exploratory-anomaly-panel'
import { installAreaClassificationPanel } from '@/services/api/area-classification-panel'
import { installActiveIngredientPanel } from '@/services/api/active-ingredient-panel'
import { installDecompositionPanel } from '@/services/api/decomposition-panel'
import { installIngredientSegmentPanel } from '@/services/api/ingredient-segment-panel'
import { installMonthEndEstimatePanel } from '@/services/api/month-end-estimate-panel'
import { installSalesGrowthLayout } from '@/services/api/sales-growth-layout'
import { installSalesAnalysisLayout } from '@/services/api/sales-analysis-layout'
import { installOverviewCompactCards } from '@/services/api/overview-compact-cards'
import { installOverviewMonthlyLayout } from '@/services/api/overview-monthly-layout'
import { installOverviewWorkspace } from '@/services/api/overview-workspace'
import { installInsightCards } from '@/services/api/insight-cards-panel'
import { installSalesMonthlyLayout } from '@/services/api/sales-monthly-layout'
import { installDescriptiveSummaryLayout } from '@/services/api/descriptive-summary-layout'
import { installPrescriptivePolicyPanel } from '@/services/api/prescriptive-policy-panel'
import { installSo4PolicyComparisonPanel } from '@/services/api/so4-policy-comparison-panel'
import { installSo4EoqSensitivityPanel } from '@/services/api/so4-eoq-sensitivity-panel'
import { installAutomaticBaselinePlan } from '@/services/api/automatic-baseline-plan-panel'
import { installSurgePreparednessPanel } from '@/services/api/surge-preparedness-panel'
import { installDiseaseMedicineOutlookPanel } from '@/services/api/disease-medicine-outlook-panel'
import { installLocalCsvPreview } from '@/services/api/csv-view-helpers'
import { installReadinessPanel } from '@/services/api/readiness-panel'
import { installModelRegisterPanel } from '@/services/api/model-register-panel'
import { installProphetComparisonPanel } from '@/services/api/prophet-comparison-panel'
import { installSarimaComparisonPanel } from '@/services/api/sarima-comparison-panel'
import { installSeasonalNaivePanel } from '@/services/api/seasonal-naive-panel'
import { installResearchOutcomesPanel } from '@/services/api/research-outcomes-panel'
import { installHistoricalModelPanel } from '@/services/api/historical-model-panel'
import { installAcceptanceSurveyPanel } from '@/services/api/acceptance-survey-panel'
import { installManagementSummaryPanel } from '@/services/api/management-summary-panel'
import { installPlanningWorkspace } from '@/services/api/planning-workspace'
import { installPlanningSummaryPanel } from '@/services/api/planning-summary-panel'
import { installForecastWorkspace } from '@/services/api/forecast-workspace'
import { installSalesIntake } from '@/services/api/sales-intake-panel'
import { installDiagnosticPanel } from '@/services/api/diagnostic-panel'
import { installSalesOutputSections } from '@/services/api/sales-output-sections'
import { installTabAnimations } from '@/services/api/tab-animations'
import { installChartLoadingAnimations } from '@/services/api/chart-loading-animation'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import Chart from 'chart.js/auto'
import { chartAxisStandard } from '@/services/api/chart-axis-standard'
import { chartBarHover } from '@/services/api/chart-bar-hover'
import { MEDSHIELD_MARKUP, MEDSHIELD_STYLE } from '@/lib/medshieldReference'
import {
  DASHBOARD_GLOBAL_HANDLERS,
  getExecutableDashboardScript,
  runDashboardScript,
  ListenerRecord,
} from '@/services/api/dashboard-engine'
import { enhanceDashboardContent } from '@/services/api/dashboard-enhancements'
import { installDashboardEnhancements } from '@/services/api/dashboard-enhancement-listeners'
import {
  refreshDashboardFromGateway,
  resetDashboardDeferredLoads,
} from '@/services/api/dashboard-interactions'
import { hydrateSidebarAccountCard } from '@/lib/sidebar-account-card'
import type { User } from '@/lib/auth-tokens'
import { ApiRequestError, authenticatedJson } from '@/services/api/api-client'
import { unavailableExplanation } from '@/services/api/load-failure'
import { installProductPageLayout } from '@/services/api/product-page-layout'
import { installOverviewSectorComparison } from '@/services/api/overview-sector-comparison'
import { installAnalyticsOutputHub } from '@/services/api/analytics-output-hub'
import { installOverviewFlatLayout } from '@/services/api/overview-flat-layout'

export function useDashboardRuntime(onLogout: () => Promise<void>, user: User | null) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null)
  const logoutInFlight = useRef(false)
  const logout = useEffectEvent(() => onLogout())
  const installRuntimeEnhancements = useEffectEvent((root: HTMLElement, activeListeners: ListenerRecord[]) => {
    installDashboardEnhancements(root, activeListeners, user)
  })
  const installIntake = useEffectEvent((root: HTMLElement) => installSalesIntake(root, user?.role ?? ''))
  const installSettings = useEffectEvent((root: HTMLElement) => installSettingsPanel(root, user))

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const handleLogout = () => {
      if (logoutInFlight.current) return
      logoutInFlight.current = true
      void logout().finally(() => { logoutInFlight.current = false })
    }

    let disposeStl = () => {}
    let disposeSo1 = () => {}
    let disposeHistorical = () => {}
    let disposeCurrentResearch = () => {}
    let disposeRollingResearch = () => {}
    let disposeTournamentResearch = () => {}
    let disposeRegionalForecastResearch = () => {}
    let disposeAbcResearch = () => {}
    let disposeUnitResearch = () => {}
    let disposeRegionalSales = () => {}
    let disposeDecisionBoard = () => {}
    let disposeAreaPriority = () => {}
    let disposeSalesStreams = () => {}
    let disposeFamilyAbc = () => {}
    let disposeBreakdowns = () => {}
    let disposeDescriptiveProfile = () => {}
    let disposeStockPolicy = () => {}
    let disposeSurgePrep = () => {}
    let disposeCapstonePanels = () => {}
    let disposeSalesIntake = () => {}
    let disposeCsvPreview = () => {}
    let disposeDiagnostics = () => {}
    let disposeOverviewComparison = () => {}
    let disposeAnalyticsOutputs = () => {}
    let disposeAreaWorkspace = () => {}
    let disposeSeasonalOutlook = () => {}
    let disposePageLayout: () => void = () => {}
    let disposePlanningWorkspace = () => {}
    let disposePlanningSummary = () => {}
    let disposeForecastWorkspace = () => {}
    let disposed = false
    let activeListeners: ListenerRecord[] = []
    const ChartConstructor = (Chart as any)?.Chart || (Chart as any)?.default || Chart
    const destroyRootCharts = () => {
      root.querySelectorAll<HTMLCanvasElement>('canvas').forEach((canvas) => {
        ChartConstructor.getChart(canvas)?.destroy()
      })
    }

    root.dataset.sourceState = 'loading'
    root.setAttribute('aria-busy', 'true')
    root.style.visibility = 'visible'
    resetDashboardDeferredLoads()

    const showDatabricksUnavailable = (error?: unknown) => {
      if (disposed || root.dataset.sourceState === 'unavailable') return
      const authenticationUnavailable = error instanceof ApiRequestError && error.code === 'AUTHENTICATION_UNAVAILABLE'
      const unavailable = unavailableExplanation(error)
      root.dataset.sourceState = 'unavailable'
      if (unavailable.category) root.dataset.failureCategory = unavailable.category
      root.removeAttribute('aria-busy')
      root.style.visibility = 'visible'
      destroyRootCharts()
      root.innerHTML = `
        <main role="alert" style="max-width:760px;margin:10vh auto;padding:32px;border:1px solid #d9e2e8;border-radius:14px;background:#fff;color:#12384e;font-family:Arial,sans-serif">
          <h1 style="margin:0 0 12px;font-size:24px">${authenticationUnavailable ? 'Authentication service is unavailable' : 'Databricks data is unavailable'}</h1>
          <p style="margin:0;line-height:1.6">${authenticationUnavailable ? 'Your session could not be verified. Charts and values are unavailable.' : unavailable.message} Reload this page to retry, or contact the administrator if the problem continues.</p>
          <button type="button" style="margin-top:20px;padding:10px 18px;cursor:pointer">Retry loading dashboard</button>
        </main>`
      root.querySelector('button')?.addEventListener('click', () => window.location.reload(), { once: true })
    }

    const styleEl = document.createElement('style')
    styleEl.id = 'medshield-dashboard-styles'
    styleEl.textContent = MEDSHIELD_STYLE
    document.head.appendChild(styleEl)

    // Provide immediate synchronous showPage handler before DOM markup injection
    ;(window as any).showPage = (window as any).showPage || function(name: string, el?: HTMLElement) {
      document.querySelectorAll('.page').forEach((p) => p.classList.remove('active'))
      const target = document.getElementById('page-' + name)
      if (target) target.classList.add('active')
      document.querySelectorAll('.nav-item').forEach((n) => n.classList.remove('active'))
      if (el) el.classList.add('active')
    }

    // Ensure robust Chart constructor resolution
    ;(window as any).Chart = (window as any).Chart || ChartConstructor
    // Next renames its local font, so read the resolved family instead of naming it here.
    const chartFont = document.body && typeof window.getComputedStyle === 'function' ? window.getComputedStyle(document.body).fontFamily : ''
    if (chartFont && ChartConstructor.defaults?.font) ChartConstructor.defaults.font.family = chartFont
    Chart.defaults.color = '#3f6377'
    Chart.defaults.font.size = 12
    Chart.defaults.set('scale.ticks', { padding: 8, font: { size: 12 } })
    Chart.defaults.set('scale.grid', { color: '#e3ecf2' })
    Chart.defaults.set('plugins.legend', { position: 'top', align: 'end' })
    if (!Chart.registry.plugins.get('medshieldAxisStandard')) Chart.register(chartAxisStandard)
    if (!Chart.registry.plugins.get('medshieldBarHover')) Chart.register(chartBarHover)

    root.innerHTML = MEDSHIELD_MARKUP
    enhanceDashboardContent(root)

    const loadingOverlay = document.createElement('div')
    loadingOverlay.className = 'dashboard-loading-overlay'
    loadingOverlay.setAttribute('role', 'status')
    loadingOverlay.setAttribute('aria-live', 'polite')
    loadingOverlay.innerHTML = `
      <div class="dashboard-loading-card">
        <img class="dashboard-loading-logo" src="/ms_logo.png" width="168" height="168" alt="" />
        <strong class="dashboard-loading-title">MedShield</strong>
        <span class="dashboard-loading-brand">PHARMA CORP.</span>
        <span class="dashboard-loading-progress" aria-hidden="true"></span>
        <span class="dashboard-loading-sub">Preparing your dashboard…</span>
      </div>`
    root.appendChild(loadingOverlay)
    // A long first load is usually warehouse start-up or connection retries, not a source rejection.
    const slowLoadTimer = window.setTimeout(() => {
      const sub = loadingOverlay.isConnected ? loadingOverlay.querySelector('.dashboard-loading-sub') : null
      if (sub) sub.textContent = 'Still loading — the analytical warehouse may be starting and the source is being verified. This can take up to 90 seconds.'
    }, 15_000)

    // Yield one frame so the loading shell paints before the legacy dashboard
    // runtime parses and initializes its chart registry.
    new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()))
      .then(() => {
        if (disposed) return []
        return runDashboardScript(getExecutableDashboardScript())
      })
      .then((listeners) => {
        activeListeners = listeners
        if (disposed) {
          for (const { target, type, listener, options } of activeListeners) {
            target.removeEventListener(type, listener, options)
          }
          return
        }
        
        let sourceReady = false
        const markSourceReady = () => {
          if (disposed || sourceReady) return
          sourceReady = true
          root.dataset.sourceState = 'ready'
          root.removeAttribute('aria-busy')
          root.style.visibility = 'visible'
          loadingOverlay.remove()
          disposeStl = installStlPanel(root)
        }
        // Panel listeners read the ready state when the validated data is published.
        root.addEventListener('medshield:source-ready', markSourceReady)
        activeListeners.push({ target: root, type: 'medshield:source-ready', listener: markSourceReady })

        installRuntimeEnhancements(root, activeListeners)
        disposeDiagnostics = installDiagnosticPanel(root)
        disposeOverviewComparison = installOverviewSectorComparison(root)
        installSalesOutputSections(root)
        const disposeAreas = installDeliveryAreaPanel(root)
        disposeRegionalSales = () => { disposeAreas() }
        disposeAreaPriority = installAreaPriorityPanel(root)
        disposeSalesStreams = installSalesStreamsPanel(root)
        disposeFamilyAbc = installFamilyAbcPanel(root)
        disposeBreakdowns = installDiagnosticBreakdownsPanels(root)
        {
          const disposers = [installDescriptiveProfilePanels(root), installMarginDriversPanel(root), installGrowthInflationContext(root), installExploratoryAnomalyPanel(root), installCatalogAreaPanels(root), installProductCategoryPanel(root), installProductPlanningPanel(root), installDiseaseSalesPanel(root), installForecastGlancePanel(root), installQuarterlyRangePanel(root), installReceiptForecastPanel(root), installPesoPlanPanel(root), installLargeOrderProductsPanel(root), installSummaryHeadlines(root), installEarlyWarningPanel(root), installRegionalMarketContextPanel(root), installAreaClassificationPanel(root), installActiveIngredientPanel(root), installDecompositionPanel(root), installIngredientSegmentPanel(root), installMonthEndEstimatePanel(root), installSalesGrowthLayout(root), installOverviewCompactCards(root), installOverviewMonthlyLayout(root)]
          disposers.push(installSalesMonthlyLayout(root))
          disposeDescriptiveProfile = () => disposers.forEach(dispose => dispose())
        }
        const disposePolicy = installPrescriptivePolicyPanel(root)
        const disposeSo4Policy = installSo4PolicyComparisonPanel(root)
        const disposeSo4Eoq = installSo4EoqSensitivityPanel(root)
        const disposeBaselinePlan = installAutomaticBaselinePlan(root)
        const disposeWatchlist = installMedicineWatchlistPanel(root)
        disposeStockPolicy = () => { disposeWatchlist(); disposeBaselinePlan(); disposeSo4Eoq(); disposeSo4Policy(); disposePolicy() }
        {
          const disposeSurge = installSurgePreparednessPanel(root), disposeOutlook = installDiseaseMedicineOutlookPanel(root)
          disposeSurgePrep = () => { disposeOutlook(); disposeSurge() }
        }
        {
          const disposers = [installReadinessPanel(root), installModelRegisterPanel(root), installProphetComparisonPanel(root), installSarimaComparisonPanel(root), installSeasonalNaivePanel(root), installResearchOutcomesPanel(root), installHistoricalModelPanel(root), installAcceptanceSurveyPanel(root), installManagementSummaryPanel(root)]
          disposeCapstonePanels = () => disposers.forEach(dispose => dispose())
        }
        disposeHistorical = installHistoricalComparisonPanel(root)
        disposeCurrentResearch = installCurrentResearchPanel(root)
        disposeRollingResearch = installCurrentResearchPanel(root,{rolling:true})
        disposeTournamentResearch = installTournamentResearch(root)
        disposeRegionalForecastResearch = installRegionalForecastResearch(root)
        disposeAbcResearch = installAbcResearch(root)
        disposeUnitResearch = installUnitResearchPanel(root)
        {
          const disposeLayout = installDashboardPageLayout(root), disposeSummary = installDescriptiveSummaryLayout(root)
          const disposeSalesLayout = installSalesAnalysisLayout(root)
          disposePageLayout = () => { disposeSalesLayout(); disposeSummary(); disposeLayout() }
        }
        disposeSalesIntake = installIntake(root)
        disposeCsvPreview = installLocalCsvPreview(root)
        disposePlanningWorkspace = installPlanningWorkspace(root)
        disposePlanningSummary = installPlanningSummaryPanel(root)
        disposeForecastWorkspace = installForecastWorkspace(root)
        const disposeReceiptAccuracy = installReceiptAccuracyPanel(root)
        const disposeGoldV2Taxonomy = installGoldV2TaxonomyPanel(root)
        const disposeGoldV2Drivers = installGoldV2CategoryDriversPanel(root)
        const disposeCategoryForecast = installCategoryForecastPanel(root)
        const disposeGoldV2Posture = installGoldV2CategoryPosturePanel(root)
        { const disposeHub = installAnalyticsOutputHub(root), disposeFlat = installOverviewFlatLayout(root), disposeProducts = installProductPageLayout(root); disposeAnalyticsOutputs = () => { disposeProducts(); disposeFlat(); disposeHub(); disposeGoldV2Posture(); disposeCategoryForecast(); disposeGoldV2Drivers(); disposeGoldV2Taxonomy(); disposeReceiptAccuracy() } }
        disposeAreaWorkspace = installAreaWorkspace(root)
        disposeSeasonalOutlook = installSeasonalOutlookWorkspace(root)
        const disposeSettings = installSettings(root)
        const disposeAuditLogs = installAuditLogsPanel(root)
        const disposeOverviewWorkspace = installOverviewWorkspace(root)
        const disposeInsightCards = installInsightCards(root)
        const disposeTabAnimations = installTabAnimations(root)
        const disposeChartLoaders = installChartLoadingAnimations(root)
        const prevDisposeAnalyticsOutputs = disposeAnalyticsOutputs
        disposeAnalyticsOutputs = () => { disposeChartLoaders(); disposeTabAnimations(); disposeInsightCards(); disposeAuditLogs(); disposeSettings(); disposeOverviewWorkspace(); prevDisposeAnalyticsOutputs() }

        // A financial-scope refresh may replace the initial request. Only the
        // successful publication for this root can finish its loading shell.
        const sourceError = (event: Event) => showDatabricksUnavailable((event as CustomEvent<unknown>).detail)
        root.addEventListener('medshield:source-error', sourceError)
        activeListeners.push({ target: root, type: 'medshield:source-error', listener: sourceError })
        void refreshDashboardFromGateway()
          .then((applied) => { if (applied !== false) markSourceReady() })
          .catch((error) => {
            if (disposed) return
            if (error instanceof ApiRequestError) console.warn('Dashboard request unavailable:', error.message)
            else console.error('Live Databricks dashboard load failed:', error)
            showDatabricksUnavailable(error)
          })

        // Bind logout click
        const logoutBtn = root.querySelector('#sidebarLogoutBtn')
        if (logoutBtn) {
          logoutBtn.addEventListener('click', handleLogout)
          activeListeners.push({ target: logoutBtn, type: 'click', listener: handleLogout })
        }
      })
      .catch((error) => {
        console.error('Failed to initialize the MedShield dashboard runtime:', error)
        showDatabricksUnavailable()
      })

    return () => {
      disposed = true
      window.clearTimeout(slowLoadTimer)
      disposeSeasonalOutlook()
      disposeAreaWorkspace()
      resetDashboardDeferredLoads()
      disposeStl()
      disposeSo1()
      disposeRegionalSales()
      disposeDecisionBoard()
      disposeAreaPriority()
      disposeSalesStreams()
      disposeFamilyAbc()
      disposeBreakdowns()
      disposeDescriptiveProfile()
      disposePlanningWorkspace()
      disposePlanningSummary()
      disposeForecastWorkspace()
      disposeStockPolicy()
      disposeSurgePrep()
      disposeCapstonePanels()
      disposeHistorical()
      disposeCurrentResearch()
      disposeRollingResearch()
      disposeTournamentResearch()
      disposeRegionalForecastResearch()
      disposeAbcResearch()
      disposeUnitResearch()
      disposeSalesIntake()
      disposeCsvPreview()
      disposeDiagnostics()
      disposeOverviewComparison()
      disposeAnalyticsOutputs()
      disposePageLayout()
      setPortalContainer(null)
      for (const { target, type, listener, options } of activeListeners) {
        target.removeEventListener(type, listener, options)
      }
      // Legacy charts belong to this mount, too. Removing their canvases alone
      // leaves Chart.js instances and responsive listeners alive across remounts.
      destroyRootCharts()
      root.innerHTML = ''
      document.getElementById('medshield-dashboard-styles')?.remove()
      
      for (const name of DASHBOARD_GLOBAL_HANDLERS) {
        delete (window as any)[name]
      }
      delete (window as any).__medshieldAuditInstalled
      delete root.dataset.enhancementsInstalled
      document.body.classList.remove('nav-collapsed', 'nav-hidden', 'nav-open')
      delete document.body.dataset.navState
    }
  }, [])

  useEffect(() => {
    if (rootRef.current) hydrateSidebarAccountCard(rootRef.current, user)
  }, [user])

  return { rootRef, portalContainer }
}
