const fs = require('node:fs/promises')
const path = require('node:path')
const { createRequire } = require('node:module')

const frontendDir = path.resolve(__dirname, '../../frontend')
const frontendRequire = createRequire(path.join(frontendDir, 'package.json'))
const { chromium } = frontendRequire('@playwright/test')

const OUTPUT_DIR = __dirname
const ARTIFACT_DIR = 'C:\\Users\\Adrian\\.gemini\\antigravity\\brain\\7c2940b0-6aa9-4900-b0a5-2815a3f48b88'

function buildHtml({ fontBase64, logoBase64, chartJs }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>MedShield · Seasonal & Health Outlook — Disease & Weather Signals (2026 Redesign Mockup)</title>
<style>
  @font-face {
    font-family: 'Inter';
    src: url(data:font/ttf;base64,${fontBase64}) format('truetype');
    font-weight: 100 900;
    font-style: normal;
  }
  :root {
    --ms-navy: #0f2a44;
    --ms-navy-deep: #0b1f33;
    --ms-navy-soft: #1d3c5c;
    --ms-canvas: #eef3f8;
    --ms-card: #ffffff;
    --ms-card-border: #d5dee9;
    --ms-divider: #e6edf4;
    --ms-ink: #0f1f30;
    --ms-ink-soft: #33485e;
    --ms-muted: #607387;
    --ms-subtle: #8295a8;
    --ms-radius: 12px;
    --ms-green-bg: #ecfdf5;
    --ms-green-text: #047857;
    --ms-green-border: #a7f3d0;
    --ms-amber-bg: #fffbeb;
    --ms-amber-text: #b45309;
    --ms-amber-border: #fde68a;
    --ms-red-bg: #fef2f2;
    --ms-red-text: #b91c1c;
    --ms-red-border: #fecaca;
    --ms-teal: #0e7490;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: var(--ms-canvas);
    color: var(--ms-ink);
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    font-size: 14px;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }
  .app-shell {
    display: grid;
    grid-template-columns: 232px minmax(0, 1fr);
    min-height: 100vh;
  }
  /* Sidebar */
  .sidebar {
    background: var(--ms-navy-deep);
    color: #c8d6e5;
    display: flex;
    flex-direction: column;
    padding: 18px 14px 16px;
    border-right: 1px solid rgba(255,255,255,0.06);
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 4px 8px 18px;
    border-bottom: 1px solid rgba(255,255,255,0.08);
    margin-bottom: 14px;
  }
  .brand img {
    width: 30px;
    height: 30px;
    object-fit: contain;
    border-radius: 6px;
  }
  .brand-name {
    font-size: 15px;
    font-weight: 700;
    color: #ffffff;
    letter-spacing: -0.01em;
    line-height: 1.15;
  }
  .brand-sub {
    font-size: 9.5px;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: #88a2bd;
    text-transform: uppercase;
  }
  .nav-group-label {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.09em;
    color: #6b87a3;
    text-transform: uppercase;
    padding: 12px 10px 6px;
  }
  .nav-item {
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 12px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    color: #b7c9dc;
    margin-bottom: 2px;
  }
  .nav-item.active {
    background: rgba(255,255,255,0.09);
    color: #ffffff;
    font-weight: 600;
  }
  .nav-item.active::before {
    content: '';
    position: absolute;
    left: 0;
    top: 6px;
    bottom: 6px;
    width: 3px;
    background: #f59e0b;
    border-radius: 0 3px 3px 0;
  }
  .nav-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.45;
  }
  .nav-item.active .nav-dot {
    background: #f59e0b;
    opacity: 1;
  }
  .sidebar-footer {
    margin-top: auto;
    padding-top: 14px;
    border-top: 1px solid rgba(255,255,255,0.08);
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .avatar {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: #1d3c5c;
    color: #ffffff;
    font-size: 11px;
    font-weight: 700;
    display: grid;
    place-items: center;
  }
  .user-name { font-size: 12.5px; font-weight: 600; color: #ffffff; line-height: 1.2; }
  .user-role { font-size: 11px; color: #88a2bd; }

  /* Main column */
  .main-col {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  /* Topbar */
  .topbar {
    background: var(--ms-navy);
    color: #ffffff;
    padding: 14px 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .topbar-title {
    margin: 0;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: -0.015em;
    line-height: 1.2;
  }
  .topbar-sub {
    margin: 2px 0 0;
    font-size: 12.5px;
    color: #c5d6e8;
  }
  .topbar-right {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .status-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 11px;
    border-radius: 999px;
    background: rgba(16, 185, 129, 0.16);
    border: 1px solid rgba(16, 185, 129, 0.35);
    color: #a7f3d0;
    font-size: 11.5px;
    font-weight: 600;
  }
  .status-chip::before {
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #34d399;
  }
  .mockup-tag {
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #93b0cd;
    text-transform: uppercase;
    padding: 5px 10px;
    border-radius: 6px;
    border: 1px solid rgba(255,255,255,0.16);
  }

  /* Page content */
  .page-wrap {
    padding: 20px 28px 36px;
    display: flex;
    flex-direction: column;
    gap: 18px;
    max-width: 1240px;
    width: 100%;
    margin: 0 auto;
  }

  /* Slim single-row context bar */
  .context-bar {
    background: var(--ms-card);
    border: 1px solid var(--ms-card-border);
    border-radius: var(--ms-radius);
    padding: 12px 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    box-shadow: 0 1px 2px rgba(15, 42, 68, 0.04);
  }
  .context-left {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    min-width: 0;
  }
  .context-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    border-radius: 999px;
    background: #eff6ff;
    border: 1px solid #bfdbfe;
    color: #1e40af;
    font-size: 11.5px;
    font-weight: 650;
    white-space: nowrap;
  }
  .context-copy {
    font-size: 13px;
    color: var(--ms-ink-soft);
    margin: 0;
  }
  .context-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }
  .btn-ghost {
    padding: 7px 12px;
    border-radius: 8px;
    border: 1px solid var(--ms-card-border);
    background: #ffffff;
    color: var(--ms-ink-soft);
    font-size: 12.5px;
    font-weight: 600;
  }
  .btn-navy {
    padding: 7px 13px;
    border-radius: 8px;
    border: 1px solid var(--ms-navy);
    background: var(--ms-navy);
    color: #ffffff;
    font-size: 12.5px;
    font-weight: 600;
  }

  /* Unified Segmented Primary Task Tabs */
  .segmented-tabs {
    background: #ffffff;
    border: 1px solid #cbd2d9;
    border-radius: 10px;
    padding: 5px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 6px;
    box-shadow: 0 1px 2px rgba(15, 42, 68, 0.03);
  }
  .seg-tab {
    height: 42px;
    border-radius: 7px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--ms-ink-soft);
    font-size: 13.5px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .seg-tab.active {
    background: var(--ms-navy);
    color: #ffffff;
    font-weight: 700;
    box-shadow: 0 1px 3px rgba(15, 42, 68, 0.22);
  }

  /* Primary Analytical Card with Full-Bleed #0f2a44 Header Bar */
  .ms-card {
    background: var(--ms-card);
    border: 1px solid var(--ms-card-border);
    border-radius: var(--ms-radius);
    overflow: hidden;
    box-shadow: 0 2px 6px rgba(15, 42, 68, 0.045);
  }
  .ms-card-header {
    background: var(--ms-navy);
    color: #ffffff;
    padding: 16px 22px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
  }
  .ms-card-title {
    margin: 0;
    font-size: 16.5px;
    font-weight: 700;
    letter-spacing: -0.01em;
    color: #ffffff;
  }
  .ms-card-sub {
    margin: 3px 0 0;
    font-size: 12.5px;
    color: #d5e4ef;
  }
  .header-controls {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .frosted-select {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 7px 12px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.22);
    color: #ffffff;
    font-size: 12.5px;
    font-weight: 600;
  }
  .frosted-select span.lbl {
    color: #b8cfe3;
    font-weight: 500;
  }
  .frosted-btn {
    padding: 7px 13px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.14);
    border: 1px solid rgba(255, 255, 255, 0.25);
    color: #ffffff;
    font-size: 12.5px;
    font-weight: 600;
  }
  .freshness-pill {
    padding: 4px 10px;
    border-radius: 999px;
    background: rgba(255,255,255,0.1);
    color: #d5e4ef;
    font-size: 11.5px;
    font-weight: 500;
  }

  .ms-card-body {
    padding: 20px 22px 18px;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  /* 3-Column Hairline-Divided Executive KPI Strip */
  .kpi-strip {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    border: 1px solid var(--ms-divider);
    border-radius: 10px;
    background: #ffffff;
    overflow: hidden;
  }
  .kpi-cell {
    padding: 16px 20px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .kpi-cell + .kpi-cell {
    border-left: 1px solid var(--ms-divider);
  }
  .kpi-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .kpi-label {
    font-size: 12px;
    font-weight: 650;
    color: var(--ms-muted);
    letter-spacing: 0.01em;
  }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2.5px 9px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 650;
    white-space: nowrap;
  }
  .pill-green { background: var(--ms-green-bg); color: var(--ms-green-text); border: 1px solid var(--ms-green-border); }
  .pill-amber { background: var(--ms-amber-bg); color: var(--ms-amber-text); border: 1px solid var(--ms-amber-border); }
  .pill-red   { background: var(--ms-red-bg); color: var(--ms-red-text); border: 1px solid var(--ms-red-border); }
  .pill-slate { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; }
  .kpi-value {
    font-size: 28px;
    font-weight: 750;
    color: var(--ms-ink);
    letter-spacing: -0.025em;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
  }
  .kpi-value .denom {
    font-size: 15px;
    font-weight: 500;
    color: var(--ms-subtle);
    margin-left: 3px;
  }
  .kpi-meta {
    font-size: 12px;
    color: var(--ms-muted);
  }

  /* 3-Tile Scannable Area Risk Brief (replaces dense text paragraph) */
  .brief-strip {
    display: grid;
    grid-template-columns: 1.15fr 0.85fr 1.35fr;
    gap: 12px;
    background: #f8fafc;
    border: 1px solid var(--ms-divider);
    border-radius: 10px;
    padding: 14px 16px;
  }
  .brief-item {
    display: flex;
    flex-direction: column;
    gap: 3px;
    padding-right: 12px;
  }
  .brief-item + .brief-item {
    border-left: 1px solid #e2e8f0;
    padding-left: 14px;
  }
  .brief-kicker {
    font-size: 10.5px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--ms-muted);
  }
  .brief-main {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--ms-ink);
  }
  .brief-sub {
    font-size: 12px;
    color: var(--ms-ink-soft);
    line-height: 1.4;
  }
  .tag-inline {
    display: inline-block;
    padding: 1px 7px;
    border-radius: 5px;
    background: #e0f2fe;
    color: #0369a1;
    font-size: 11px;
    font-weight: 650;
    margin-left: 4px;
    vertical-align: middle;
  }

  /* Side-by-side Chart Grid */
  .charts-two-col {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }
  .chart-box {
    border: 1px solid var(--ms-divider);
    border-radius: 10px;
    padding: 16px 18px 14px;
    background: #ffffff;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .chart-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
  }
  .chart-title {
    margin: 0;
    font-size: 14px;
    font-weight: 700;
    color: var(--ms-ink);
  }
  .chart-sub {
    margin: 2px 0 0;
    font-size: 12px;
    color: var(--ms-muted);
  }
  .inline-legend {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
    padding-top: 2px;
  }
  .leg-item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--ms-ink-soft);
  }
  .leg-swatch {
    width: 10px;
    height: 10px;
    border-radius: 3px;
  }
  .leg-dash {
    width: 14px;
    height: 0;
    border-top: 2px dashed #d97706;
  }
  .canvas-wrap {
    height: 205px;
    position: relative;
  }
  .canvas-wrap-tall {
    height: 185px;
    position: relative;
  }

  /* Card footer row */
  .card-footer-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-top: 12px;
    border-top: 1px solid var(--ms-divider);
  }
  .footnote {
    font-size: 12px;
    color: var(--ms-muted);
  }
  .disclosure-trigger {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12.5px;
    font-weight: 650;
    color: var(--ms-navy);
    background: #f1f5f9;
    padding: 6px 12px;
    border-radius: 7px;
    border: 1px solid #d5dee9;
  }

  /* Synchronized Historical Timeline Box */
  .sync-box {
    border: 1px solid var(--ms-divider);
    border-radius: 10px;
    padding: 18px 20px;
    background: #ffffff;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }
  .sync-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    flex-wrap: wrap;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--ms-divider);
  }
  .pill-toggle {
    display: inline-flex;
    align-items: center;
    background: #f1f5f9;
    border: 1px solid #d5dee9;
    border-radius: 8px;
    padding: 3px;
    gap: 3px;
  }
  .pill-opt {
    padding: 5px 12px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    color: var(--ms-ink-soft);
  }
  .pill-opt.active {
    background: var(--ms-teal);
    color: #ffffff;
    box-shadow: 0 1px 2px rgba(14, 116, 144, 0.25);
  }
  .sub-plot-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 6px;
  }
  .peak-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 9px;
    border-radius: 6px;
    background: var(--ms-amber-bg);
    border: 1px solid var(--ms-amber-border);
    color: var(--ms-amber-text);
    font-size: 11.5px;
    font-weight: 650;
  }

  /* Bottom Disclosure Pair */
  .disclosure-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  .disclosure-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    border: 1px solid var(--ms-card-border);
    border-radius: 9px;
    background: #f8fafc;
    font-size: 13px;
    font-weight: 650;
    color: var(--ms-ink);
  }
  .disclosure-bar span.meta {
    font-size: 12px;
    font-weight: 500;
    color: var(--ms-muted);
  }
</style>
</head>
<body>
<div class="app-shell">
  <aside class="sidebar">
    <div class="brand">
      <img src="data:image/png;base64,${logoBase64}" alt="MedShield">
      <div>
        <div class="brand-name">MedShield</div>
        <div class="brand-sub">Pharma Corp.</div>
      </div>
    </div>
    <div class="nav-item"><span class="nav-dot"></span>Overview</div>
    <div class="nav-group-label">Sales</div>
    <div class="nav-item"><span class="nav-dot"></span>Sales Analysis</div>
    <div class="nav-item"><span class="nav-dot"></span>Product Sales</div>
    <div class="nav-item"><span class="nav-dot"></span>Sales by Area</div>
    <div class="nav-group-label">Planning</div>
    <div class="nav-item"><span class="nav-dot"></span>Sales Forecasts</div>
    <div class="nav-item"><span class="nav-dot"></span>Inventory Planning</div>
    <div class="nav-item active"><span class="nav-dot"></span>Seasonal &amp; Health</div>
    <div class="nav-group-label">Data &amp; Checks</div>
    <div class="nav-item"><span class="nav-dot"></span>Data Sources</div>
    <div class="nav-item"><span class="nav-dot"></span>Sales Records</div>
    <div class="nav-item"><span class="nav-dot"></span>Weather Data Checks</div>
    <div class="sidebar-footer">
      <div class="avatar">MS</div>
      <div>
        <div class="user-name">Admin</div>
        <div class="user-role">MedShield DSS</div>
      </div>
    </div>
  </aside>

  <div class="main-col">
    <header class="topbar">
      <div>
        <h1 class="topbar-title">Seasonal &amp; Health Outlook</h1>
        <p class="topbar-sub">Seasonal disease, rainfall, and regional health planning signals</p>
      </div>
      <div class="topbar-right">
        <span class="status-chip">Sales approved · 2017–2026</span>
        <span class="mockup-tag">2026 Redesign Preview</span>
      </div>
    </header>

    <main class="page-wrap">
      <!-- Slim single-row context bar -->
      <section class="context-bar" id="section-top-context">
        <div class="context-left">
          <span class="context-pill">Seasonal planning context</span>
          <p class="context-copy">Tracks rainfall, temperature, and disease surges to guide proactive stock readiness and buffer timing.</p>
        </div>
        <div class="context-actions">
          <span class="btn-ghost">Help</span>
          <span class="btn-navy">Exports &amp; links ▾</span>
        </div>
      </section>

      <!-- Unified segmented tabs -->
      <nav class="segmented-tabs" aria-label="Seasonal and health planning views">
        <div class="seg-tab">Seasonal preparedness</div>
        <div class="seg-tab">Regional health market</div>
        <div class="seg-tab active">Disease &amp; weather signals</div>
      </nav>

      <!-- CARD 1: Rain & Disease Indicators -->
      <section class="ms-card" id="card-indicators">
        <div class="ms-card-header">
          <div>
            <h2 class="ms-card-title">Rain &amp; Disease Indicators</h2>
            <p class="ms-card-sub">Early seasonal risk monitor across active delivery provinces · Guides safety-stock timing</p>
          </div>
          <div class="header-controls">
            <span class="freshness-pill">Rain: Oct 2026 · Cases: Sep 2026</span>
            <div class="frosted-select"><span class="lbl">Area</span> Batangas (Normal rain) ▾</div>
          </div>
        </div>

        <div class="ms-card-body">
          <!-- 3-Column KPI Strip -->
          <div class="kpi-strip">
            <div class="kpi-cell">
              <div class="kpi-top">
                <span class="kpi-label">Heavy rain watch</span>
                <span class="pill pill-green">All normal</span>
              </div>
              <div class="kpi-value">0<span class="denom">/ 7 areas</span></div>
              <div class="kpi-meta">NASA POWER rainfall · Oct 2026</div>
            </div>
            <div class="kpi-cell">
              <div class="kpi-top">
                <span class="kpi-label">Dengue above normal</span>
                <span class="pill pill-amber">1 area elevated</span>
              </div>
              <div class="kpi-value">1<span class="denom">/ 7 areas</span></div>
              <div class="kpi-meta">DOH surveillance · Sep 2026</div>
            </div>
            <div class="kpi-cell">
              <div class="kpi-top">
                <span class="kpi-label">Leptospirosis above normal</span>
                <span class="pill pill-red">3 areas elevated</span>
              </div>
              <div class="kpi-value">3<span class="denom">/ 6 areas</span></div>
              <div class="kpi-meta">DOH surveillance · Sep 2026</div>
            </div>
          </div>

          <!-- Scannable 3-tile Area Risk Brief -->
          <div class="brief-strip">
            <div class="brief-item">
              <span class="brief-kicker">Batangas Rain Season</span>
              <span class="brief-main">Wettest Oct–Dec <span class="tag-inline">Prepare by Jul</span></span>
              <span class="brief-sub">38% of annual rainfall occurs in Q4 (8-year baseline)</span>
            </div>
            <div class="brief-item">
              <span class="brief-kicker">Temperature · Oct 2026</span>
              <span class="brief-main">26.9 °C <span style="color:#b45309;font-size:12px;font-weight:650;">(+0.4 °C vs normal)</span></span>
              <span class="brief-sub">Slightly warmer than typical October average</span>
            </div>
            <div class="brief-item">
              <span class="brief-kicker">Active Climate Watch · El Niño</span>
              <span class="brief-main">Dengue &amp; flash-flood preparedness</span>
              <span class="brief-sub">Heat and water storage raise dengue risk; dry soil increases flash-flood runoff when rain returns.</span>
            </div>
          </div>

          <!-- Side-by-side 2026 Charts -->
          <div class="charts-two-col">
            <div class="chart-box">
              <div class="chart-head">
                <div>
                  <h3 class="chart-title">Rainfall Level</h3>
                  <p class="chart-sub">NASA POWER index (0–1 scale) · Batangas</p>
                </div>
                <div class="inline-legend">
                  <span class="leg-item"><span class="leg-swatch" style="background:#3b6d9c"></span>Monthly index</span>
                  <span class="leg-item"><span class="leg-dash"></span>High-rain threshold</span>
                </div>
              </div>
              <div class="canvas-wrap"><canvas id="rainChart"></canvas></div>
            </div>

            <div class="chart-box">
              <div class="chart-head">
                <div>
                  <h3 class="chart-title">Reported Disease Cases</h3>
                  <p class="chart-sub">Cases per 100,000 people · Batangas</p>
                </div>
                <div class="inline-legend">
                  <span class="leg-item"><span class="leg-swatch" style="background:#0f2a44"></span>Dengue</span>
                  <span class="leg-item"><span class="leg-swatch" style="background:#d97706"></span>Leptospirosis</span>
                </div>
              </div>
              <div class="canvas-wrap"><canvas id="diseaseChart"></canvas></div>
            </div>
          </div>

          <!-- Clean Footer Row -->
          <div class="card-footer-row">
            <span class="footnote">Counts cover provinces with usable comparisons. Gaps indicate months without published reports.</span>
            <span class="disclosure-trigger">▸ Province breakdown &amp; methodology (7 areas)</span>
          </div>
        </div>
      </section>

      <!-- CARD 2: Historical Disease & Rainfall Patterns (Quezon Reference) -->
      <section class="ms-card" id="card-historical">
        <div class="ms-card-header">
          <div>
            <h2 class="ms-card-title">Historical Disease &amp; Rainfall Patterns</h2>
            <p class="ms-card-sub">Quezon 9-year seasonal reference (Jan 2017–Dec 2025) · Aligns rainy-season cycles with stock planning</p>
          </div>
          <div class="header-controls">
            <div class="frosted-select"><span class="lbl">Period</span> 2017–2025 ▾</div>
            <div class="frosted-btn">Export CSV</div>
          </div>
        </div>

        <div class="ms-card-body">
          <!-- 3-Column KPI Strip (Coverage + Key Peak Insight) -->
          <div class="kpi-strip">
            <div class="kpi-cell">
              <div class="kpi-top">
                <span class="kpi-label">Dengue surveillance coverage</span>
                <span class="pill pill-slate">89% complete</span>
              </div>
              <div class="kpi-value">96<span class="denom">/ 108 months</span></div>
              <div class="kpi-meta">DOH Quezon provincial reports</div>
            </div>
            <div class="kpi-cell">
              <div class="kpi-top">
                <span class="kpi-label">Tayabas station rainfall</span>
                <span class="pill pill-slate">84 paired months</span>
              </div>
              <div class="kpi-value">96<span class="denom">/ 108 months</span></div>
              <div class="kpi-meta">PAGASA synoptic weather station</div>
            </div>
            <div class="kpi-cell">
              <div class="kpi-top">
                <span class="kpi-label">Highest recorded dengue surge</span>
                <span class="pill pill-amber">Aug 2019</span>
              </div>
              <div class="kpi-value">2,234<span class="denom">cases</span></div>
              <div class="kpi-meta">176.9 mm rainfall recorded same month</div>
            </div>
          </div>

          <!-- Unified Synchronized Timeline Box -->
          <div class="sync-box">
            <div class="sync-header">
              <div>
                <h3 class="chart-title" style="font-size:15px;">Dengue &amp; Rainfall Over Time</h3>
                <p class="chart-sub">Synchronized monthly calendar (2017–2025) · Gaps mark months without published records</p>
              </div>
              <div style="display:flex;align-items:center;gap:10px;">
                <span style="font-size:12px;font-weight:600;color:var(--ms-muted);">Rainfall source</span>
                <div class="pill-toggle">
                  <span class="pill-opt active">Tayabas</span>
                  <span class="pill-opt">Alabat</span>
                  <span class="pill-opt">NASA POWER</span>
                </div>
              </div>
            </div>

            <div>
              <div class="sub-plot-head">
                <div>
                  <h4 class="chart-title" style="font-size:13.5px;">Reported Dengue Cases</h4>
                  <p class="chart-sub">DOH surveillance · Reported cases per month</p>
                </div>
                <span class="peak-badge">Peak: 2,234 cases (Aug 2019)</span>
              </div>
              <div class="canvas-wrap-tall"><canvas id="histDengueChart"></canvas></div>
            </div>

            <div style="padding-top:12px;border-top:1px dashed var(--ms-divider);">
              <div class="sub-plot-head">
                <div>
                  <h4 class="chart-title" style="font-size:13.5px;">Monthly Rainfall</h4>
                  <p class="chart-sub">PAGASA Tayabas station · Millimetres per month</p>
                </div>
                <span class="pill pill-slate">Peak: 1,248 mm (Nov 2020)</span>
              </div>
              <div class="canvas-wrap-tall"><canvas id="histRainChart"></canvas></div>
            </div>
          </div>

          <!-- Clean Bottom Disclosure Pair -->
          <div class="disclosure-grid">
            <div class="disclosure-bar">
              <span>▸ Exact monthly values</span>
              <span class="meta">108 months · Searchable table</span>
            </div>
            <div class="disclosure-bar">
              <span>▸ Data sources &amp; coverage notes</span>
              <span class="meta">DOH · PAGASA · NASA POWER</span>
            </div>
          </div>

          <div class="card-footer-row" style="padding-top:10px;">
            <span class="footnote">Use recurring multi-year seasonal peaks to time buffer reviews ahead of rainy-season demand.</span>
            <span class="footnote">Quezon pilot · All buyer groups</span>
          </div>
        </div>
      </section>
    </main>
  </div>
</div>

<script>${chartJs}</script>
<script>
  Chart.defaults.font.family = "'Inter', sans-serif"
  Chart.defaults.color = '#607387'

  // 1. Batangas Rainfall Indicator (24 months: Nov 2024 – Oct 2026)
  const ewLabels = [
    'Nov 24','Dec 24','Jan 25','Feb 25','Mar 25','Apr 25','May 25','Jun 25','Jul 25','Aug 25','Sep 25','Oct 25',
    'Nov 25','Dec 25','Jan 26','Feb 26','Mar 26','Apr 26','May 26','Jun 26','Jul 26','Aug 26','Sep 26','Oct 26'
  ]
  const ewRain = [0.43,0.77,0.53,0.50,0.41,0.17,0.46,0.52,0.71,0.50,0.69,0.70,0.80,0.57,0.50,0.37,0.19,0.09,0.27,0.39,0.51,0.77,0.52,0.59]
  const thresholdLine = ewRain.map(() => 0.78)

  new Chart(document.getElementById('rainChart'), {
    data: {
      labels: ewLabels,
      datasets: [
        {
          type: 'bar',
          label: 'Rainfall index',
          data: ewRain,
          backgroundColor: ewRain.map(v => v >= 0.75 ? '#0f2a44' : 'rgba(59, 109, 156, 0.52)'),
          borderRadius: 4,
          borderSkipped: false,
          barPercentage: 0.74
        },
        {
          type: 'line',
          label: 'Threshold',
          data: thresholdLine,
          borderColor: '#d97706',
          borderWidth: 1.5,
          borderDash: [5, 4],
          pointRadius: 0,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { maxTicksLimit: 6, font: { size: 11 } } },
        y: { min: 0, max: 1, ticks: { stepSize: 0.2, font: { size: 11 } }, grid: { color: '#eef2f6' }, border: { display: false } }
      }
    }
  })

  // 2. Batangas Reported Disease Cases (per 100k)
  const ewDengue = [27,27,28.5,22,15,9.5,8.5,12.5,26,36,30,27,10.5,8,10.5,8,6,4.5,5.5,7.5,14.5,21.5,6.5,null]
  const ewLepto  = [0.2,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.2,0.5,0.2,0.2,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.2,1.6,0.2,null]

  const dCtx = document.getElementById('diseaseChart').getContext('2d')
  const dGrad = dCtx.createLinearGradient(0, 0, 0, 195)
  dGrad.addColorStop(0, 'rgba(15, 42, 68, 0.14)')
  dGrad.addColorStop(1, 'rgba(15, 42, 68, 0.0)')

  new Chart(dCtx, {
    type: 'line',
    data: {
      labels: ewLabels,
      datasets: [
        {
          label: 'Dengue',
          data: ewDengue,
          borderColor: '#0f2a44',
          backgroundColor: dGrad,
          fill: true,
          borderWidth: 2.2,
          tension: 0.28,
          pointRadius: 2.5,
          pointBackgroundColor: '#0f2a44',
          spanGaps: false
        },
        {
          label: 'Leptospirosis',
          data: ewLepto,
          borderColor: '#d97706',
          backgroundColor: '#d97706',
          fill: false,
          borderWidth: 2,
          tension: 0.25,
          pointRadius: 2,
          spanGaps: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { maxTicksLimit: 6, font: { size: 11 } } },
        y: { min: 0, max: 40, ticks: { stepSize: 10, font: { size: 11 } }, grid: { color: '#eef2f6' }, border: { display: false } }
      }
    }
  })

  // 3 & 4. Quezon 2017-2025 Historical Dengue & Rainfall (108 months)
  const histLabels = []
  for (let y = 2017; y <= 2025; y++) {
    for (let m = 0; m < 12; m++) {
      const names = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
      histLabels.push(names[m] + ' ' + y)
    }
  }
  const histDengue = [
    // 2017 (gap)
    null,null,null,null,null,null,null,null,null,null,null,null,
    // 2018
    120,95,80,75,110,220,440,510,720,600,400,660,
    // 2019 (Aug peak 2234)
    420,240,170,130,260,680,1520,2234,1790,1040,480,310,
    // 2020
    220,160,110,60,40,35,45,65,70,55,40,35,
    // 2021
    30,25,30,40,35,45,75,90,65,55,65,110,
    // 2022
    130,105,85,120,210,360,540,850,490,340,260,210,
    // 2023
    170,155,140,165,240,380,490,520,460,390,480,495,
    // 2024
    340,260,210,200,260,410,680,1190,740,620,660,510,
    // 2025
    680,550,350,240,190,310,480,470,510,490,150,110
  ]
  const histRain = [
    // 2017
    380,160,110,90,150,210,340,280,460,480,820,830,
    // 2018
    360,140,120,80,100,220,290,260,380,260,190,690,
    // 2019
    290,90,60,45,110,160,177,260,280,220,240,350,
    // 2020
    210,130,85,60,180,230,270,220,310,490,1248,790,
    // 2021
    720,280,160,140,120,220,310,320,270,630,680,310,
    // 2022
    180,360,240,250,150,260,310,270,380,710,540,460,
    // 2023
    550,240,120,90,110,210,270,260,190,380,690,510,
    // 2024
    290,140,80,40,190,110,210,490,190,480,420,1120,
    // 2025 (gap after Dec 2024)
    null,null,null,null,null,null,null,null,null,null,null,null
  ]

  const hdCtx = document.getElementById('histDengueChart').getContext('2d')
  const hdGrad = hdCtx.createLinearGradient(0, 0, 0, 175)
  hdGrad.addColorStop(0, 'rgba(180, 83, 9, 0.16)')
  hdGrad.addColorStop(1, 'rgba(180, 83, 9, 0.0)')

  new Chart(hdCtx, {
    type: 'line',
    data: {
      labels: histLabels,
      datasets: [{
        label: 'Reported dengue cases',
        data: histDengue,
        borderColor: '#b45309',
        backgroundColor: hdGrad,
        fill: true,
        borderWidth: 2,
        tension: 0.22,
        spanGaps: false,
        pointRadius: (ctx) => ctx.dataIndex === 31 ? 5 : 0,
        pointBackgroundColor: '#b45309',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { maxTicksLimit: 9, maxRotation: 0, font: { size: 11 } } },
        y: { min: 0, max: 2500, ticks: { stepSize: 500, font: { size: 11 }, callback: v => v >= 1000 ? (v/1000)+'K' : v }, grid: { color: '#eef2f6' }, border: { display: false } }
      }
    }
  })

  const hrCtx = document.getElementById('histRainChart').getContext('2d')
  const hrGrad = hrCtx.createLinearGradient(0, 0, 0, 175)
  hrGrad.addColorStop(0, 'rgba(14, 116, 144, 0.16)')
  hrGrad.addColorStop(1, 'rgba(14, 116, 144, 0.0)')

  new Chart(hrCtx, {
    type: 'line',
    data: {
      labels: histLabels,
      datasets: [{
        label: 'Monthly rainfall (mm)',
        data: histRain,
        borderColor: '#0e7490',
        backgroundColor: hrGrad,
        fill: true,
        borderWidth: 2,
        tension: 0.2,
        spanGaps: false,
        pointRadius: (ctx) => ctx.dataIndex === 46 ? 4.5 : 0,
        pointBackgroundColor: '#0e7490',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { maxTicksLimit: 9, maxRotation: 0, font: { size: 11 } } },
        y: { min: 0, max: 1400, ticks: { stepSize: 400, font: { size: 11 }, callback: v => v >= 1000 ? (v/1000).toFixed(1)+'K' : v }, grid: { color: '#eef2f6' }, border: { display: false } }
      }
    }
  })
</script>
</body>
</html>`
}

async function main() {
  const fontBase64 = (await fs.readFile(path.join(frontendDir, 'app/fonts/Inter-variable.ttf'))).toString('base64')
  const logoBase64 = (await fs.readFile(path.join(frontendDir, 'public/ms_logo.png'))).toString('base64')
  const chartJs = await fs.readFile(path.join(frontendDir, 'node_modules/chart.js/dist/chart.umd.js'), 'utf8')

  const html = buildHtml({ fontBase64, logoBase64, chartJs })
  await fs.writeFile(path.join(OUTPUT_DIR, 'mockup.html'), html, 'utf8')

  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1.5 })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.setContent(html, { waitUntil: 'load' })
  await page.waitForTimeout(250)

  const fullPath = path.join(OUTPUT_DIR, 'disease-weather-full-redesign.png')
  const topPath = path.join(OUTPUT_DIR, 'disease-weather-signals-top.png')
  const bottomPath = path.join(OUTPUT_DIR, 'disease-weather-historical-bottom.png')

  await page.screenshot({ path: fullPath, fullPage: true })
  await page.screenshot({ path: topPath, clip: { x: 0, y: 0, width: 1440, height: 940 } })
  await page.locator('#card-historical').screenshot({ path: bottomPath })

  await browser.close()

  // Copy to artifact directory for user presentation
  await fs.mkdir(ARTIFACT_DIR, { recursive: true })
  for (const file of ['disease-weather-full-redesign.png', 'disease-weather-signals-top.png', 'disease-weather-historical-bottom.png']) {
    await fs.copyFile(path.join(OUTPUT_DIR, file), path.join(ARTIFACT_DIR, file))
  }

  if (errors.length) {
    console.error('Page errors:', errors)
    process.exit(1)
  }
  console.log('Rendered 3 mockup PNGs cleanly.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
