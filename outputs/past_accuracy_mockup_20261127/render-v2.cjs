const fs = require('node:fs/promises')
const path = require('node:path')
const { createRequire } = require('node:module')

const frontendDir = path.resolve(__dirname, '../../frontend')
const req = createRequire(path.join(frontendDir, 'package.json'))
const { chromium } = req('@playwright/test')

async function main() {
  const outDir = __dirname
  const interFont = (await fs.readFile(path.join(frontendDir, 'app/fonts/Inter-variable.ttf'))).toString('base64')
  const logoPng = (await fs.readFile(path.join(frontendDir, 'public/ms_logo.png'))).toString('base64')
  const chartJs = await fs.readFile(path.join(frontendDir, 'node_modules/chart.js/dist/chart.umd.js'), 'utf8')

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>MedShield · Past Accuracy Redesign v2 (Compact)</title>
<style>
  @font-face {
    font-family: 'Inter';
    src: url(data:font/ttf;base64,${interFont}) format('truetype');
    font-weight: 100 900;
    font-style: normal;
  }

  :root {
    --shell-navy: #0b1a28;
    --shell-border: rgba(255, 255, 255, 0.09);
    --amber-bar: #f4be47;

    --canvas: #e6eef4;
    --surface: #ffffff;
    --surface-subtle: #f6fafc;
    --surface-tint: #eff6fc;
    --border: #cedbe6;
    --border-soft: #e0e9f0;
    --border-strong: #a3bacd;

    --ink: #0f2a44;
    --ink-2: #3c5973;
    --ink-muted: #627b92;

    --navy: #163a59;
    --blue: #1e6ea7;
    --sky: #3b95c9;
    --teal: #0b7a8c;
    --teal-soft: #dbf2f5;
    --teal-ink: #095966;
    --slate-bar: #7c8fa3;

    --amber-bg: #fef3d6;
    --amber-border: #e6c473;
    --amber-ink: #8a4b08;

    --radius-card: 12px;
    --radius-inner: 10px;
    --radius-control: 8px;
    --shadow-card: 0 1px 3px rgba(15, 42, 68, 0.05);
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    background: var(--canvas);
    color: var(--ink);
    font: 14px/1.45 'Inter', system-ui, -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  button { font: inherit; color: inherit; }

  /* Shell */
  .app-shell {
    display: flex;
    width: 1440px;
    background: var(--canvas);
  }

  /* Sidebar */
  .sidebar {
    width: 220px;
    flex: 0 0 220px;
    background: linear-gradient(180deg, #0b1a28 0%, #0f2336 52%, #132c42 100%);
    color: #d3e2ed;
    display: flex;
    flex-direction: column;
    border-right: 1px solid rgba(255, 255, 255, 0.06);
  }
  .sidebar-brand {
    height: 68px;
    padding: 0 18px;
    display: flex;
    align-items: center;
    gap: 11px;
    background: #0b1a28;
    border-bottom: 1px solid var(--shell-border);
  }
  .brand-mark {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 3px;
    flex-shrink: 0;
  }
  .brand-mark img { width: 100%; height: 100%; object-fit: contain; }
  .brand-name { font-size: 15.5px; font-weight: 800; color: #fff; letter-spacing: -0.02em; line-height: 1.1; }
  .brand-sub { font-size: 9px; font-weight: 600; letter-spacing: 0.1em; color: #8ba8be; margin-top: 2px; }

  .sidebar-nav { flex: 1; padding: 12px 11px; }
  .nav-group {
    font-size: 9.5px;
    font-weight: 700;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    color: #7090a8;
    padding: 13px 10px 5px;
  }
  .nav-group:first-child { padding-top: 4px; }
  .nav-item {
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    gap: 10px;
    height: 36px;
    padding: 0 12px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    color: #c7d9e7;
    margin-bottom: 2px;
  }
  .nav-item svg {
    width: 15px; height: 15px; stroke: currentColor; fill: none;
    stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round;
    opacity: 0.8; flex-shrink: 0;
  }
  .nav-item.active {
    background: rgba(255, 255, 255, 0.11);
    color: #ffffff;
    font-weight: 600;
  }
  .nav-item.active svg { opacity: 1; color: var(--amber-bar); }
  .nav-item.active::before {
    content: '';
    position: absolute;
    left: 0; top: 6px; bottom: 6px;
    width: 3px;
    border-radius: 0 3px 3px 0;
    background: var(--amber-bar);
  }
  .sidebar-footer { padding: 12px 11px 14px; border-top: 1px solid var(--shell-border); }
  .account-card {
    display: flex; align-items: center; gap: 9px;
    padding: 9px; border-radius: 8px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.08);
    margin-bottom: 8px;
  }
  .avatar {
    width: 30px; height: 30px; border-radius: 7px;
    background: #1d4766; color: #e6f2fa;
    font-size: 11px; font-weight: 700;
    display: flex; align-items: center; justify-content: center;
  }
  .acct-name { font-size: 12px; font-weight: 650; color: #fff; line-height: 1.2; }
  .acct-role { font-size: 10px; color: #8da9bf; }
  .sidebar-link { display: flex; align-items: center; gap: 8px; padding: 6px 10px; font-size: 12px; color: #9cb6ca; }
  .sidebar-link svg { width: 14px; height: 14px; stroke: currentColor; fill: none; stroke-width: 1.75; }

  /* Main */
  .main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .topbar {
    height: 68px;
    background: #0b1a28;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    padding: 0 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .topbar-left { display: flex; align-items: center; gap: 14px; }
  .menu-btn {
    width: 34px; height: 34px; border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.16);
    background: rgba(255, 255, 255, 0.07);
    color: #e6f1f8;
    display: flex; align-items: center; justify-content: center;
  }
  .menu-btn svg { width: 16px; height: 16px; stroke: currentColor; fill: none; stroke-width: 1.85; }
  .topbar-title { font-size: 15.5px; font-weight: 700; color: #fff; line-height: 1.2; }
  .topbar-sub { font-size: 11.5px; color: #9bb5c9; margin-top: 2px; }
  .topbar-tag {
    font-size: 10.5px; font-weight: 650; letter-spacing: 0.06em; text-transform: uppercase;
    color: #b7cee0; background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.14);
    padding: 5px 11px; border-radius: 999px;
  }

  /* Compact Workspace */
  .workspace {
    width: 100%;
    max-width: 1180px;
    margin: 0 auto;
    padding: 20px 28px 24px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  /* Slim Top Header Row (Directly on Canvas) */
  .top-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .top-title-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .top-row h1 {
    font-size: 22px;
    font-weight: 750;
    letter-spacing: -0.025em;
    color: var(--ink);
  }
  .top-actions { display: flex; align-items: center; gap: 8px; }

  .pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 9px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 650;
    line-height: 1.3;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .pill-neutral { background: #ffffff; color: #36546d; border: 1px solid #c9d8e4; }
  .pill-amber { background: var(--amber-bg); color: var(--amber-ink); border: 1px solid var(--amber-border); }
  .pill-teal { background: var(--teal-soft); color: var(--teal-ink); border: 1px solid #a7dce5; }
  .pill-blue { background: #e6f2fa; color: #155380; border: 1px solid #bfd9ec; }

  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    height: 34px; padding: 0 12px;
    border-radius: var(--radius-control);
    font-size: 12.5px; font-weight: 600;
    border: 1px solid var(--border-strong);
    background: var(--surface); color: var(--ink);
    white-space: nowrap;
  }
  .btn svg { width: 14px; height: 14px; stroke: currentColor; fill: none; stroke-width: 1.85; }
  .btn-primary { background: var(--navy); border-color: var(--navy); color: #fff; }
  .btn-ghost { border-color: var(--border); color: var(--ink-2); }

  /* Segmented Tab Bar */
  .task-tabs {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4px;
    padding: 4px;
    background: #dce8f0;
    border: 1px solid #c6d7e4;
    border-radius: 9px;
  }
  .task-tab {
    height: 34px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: #2c4e69;
    font-size: 13px;
    font-weight: 600;
  }
  .task-tab.active {
    background: var(--navy);
    color: #ffffff;
    font-weight: 650;
    box-shadow: 0 1px 2px rgba(15, 42, 68, 0.2);
  }

  /* Main Section Cards */
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-card);
    padding: 18px 22px 16px;
    box-shadow: var(--shadow-card);
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
  }
  .card-title-row {
    display: flex;
    align-items: center;
    gap: 9px;
  }
  .card-title {
    font-size: 16.5px;
    font-weight: 750;
    letter-spacing: -0.015em;
    color: var(--ink);
  }
  .card-sub {
    font-size: 12.5px;
    color: var(--ink-2);
    margin-top: 2px;
  }

  /* Ultra-Slim Inline Filter Strip */
  .filter-strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 8px 12px;
    background: var(--surface-subtle);
    border: 1px solid var(--border-soft);
    border-radius: 9px;
  }
  .filter-left {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .f-select {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    padding: 0 26px 0 10px;
    border: 1px solid var(--border);
    border-radius: 7px;
    background: #ffffff;
    font-size: 12px;
    position: relative;
  }
  .f-select .k { color: var(--ink-muted); font-weight: 550; }
  .f-select .v { color: var(--ink); font-weight: 650; }
  .f-select::after {
    content: '';
    position: absolute;
    right: 9px;
    top: 50%;
    width: 5px; height: 5px;
    border-right: 1.7px solid var(--ink-muted);
    border-bottom: 1.7px solid var(--ink-muted);
    transform: translateY(-65%) rotate(45deg);
  }

  /* Compact 3-Column KPI Strip */
  .kpi-row {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }
  .kpi {
    border: 1px solid var(--border-soft);
    border-radius: var(--radius-inner);
    padding: 13px 16px;
    background: var(--surface);
  }
  .kpi.is-tint {
    background: var(--surface-tint);
    border-color: #bcd6e8;
  }
  .kpi-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .kpi-label {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.045em;
    text-transform: uppercase;
    color: var(--ink-muted);
  }
  .kpi-val {
    font-size: 29px;
    font-weight: 750;
    letter-spacing: -0.03em;
    line-height: 1.15;
    color: var(--ink);
    font-variant-numeric: tabular-nums;
    margin: 5px 0 4px;
  }
  .kpi-val.is-amber { color: #a14c08; }
  .kpi-meaning {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--ink-2);
  }
  .kpi-meaning.is-amber { color: #8c450a; }

  /* Card 1 Chart Box */
  .chart-panel {
    border: 1px solid var(--border-soft);
    border-radius: var(--radius-inner);
    padding: 14px 16px 12px;
    background: #ffffff;
  }
  .chart-panel-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 8px;
  }
  .chart-panel h3 {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--ink);
  }
  .chart-panel .hint {
    font-size: 11.5px;
    color: var(--ink-muted);
    margin-left: 8px;
    font-weight: 500;
  }
  .legend {
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--ink-2);
  }
  .legend span { display: inline-flex; align-items: center; gap: 6px; }
  .swatch { width: 9px; height: 9px; border-radius: 2.5px; display: inline-block; }
  .plot-1 { position: relative; height: 185px; width: 100%; }

  /* Compact 1-Line Key Bar */
  .key-line {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 10px;
    padding-top: 9px;
    border-top: 1px solid #ecf2f6;
    font-size: 11.5px;
    color: var(--ink-muted);
  }
  .key-line strong { color: var(--ink-2); font-weight: 650; }

  /* Card 2 Compact Horizontal Split */
  .day20-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
    gap: 14px;
    align-items: stretch;
  }
  .plot-2 { position: relative; height: 192px; width: 100%; }

  .day20-right {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .status-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 11px 14px;
    border: 1px dashed #bdd0de;
    border-radius: var(--radius-inner);
    background: var(--surface-subtle);
  }
  .status-left {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 700;
    color: var(--ink);
  }
  .dot { width: 8px; height: 8px; border-radius: 50%; background: #d99b26; flex-shrink: 0; }
  .status-right { font-size: 11.5px; color: var(--ink-muted); font-weight: 550; }

  .replay-card {
    flex: 1;
    border: 1px solid var(--border-soft);
    border-radius: var(--radius-inner);
    padding: 14px 16px;
    background: var(--surface-subtle);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 12px;
  }
  .replay-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .replay-top h3 { font-size: 13.5px; font-weight: 700; color: var(--ink); }
  .bars { display: flex; flex-direction: column; gap: 11px; }
  .bar-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px; }
  .bar-label { font-size: 12px; font-weight: 600; color: var(--ink-2); }
  .bar-val { font-size: 14.5px; font-weight: 750; color: var(--ink); font-variant-numeric: tabular-nums; }
  .track { height: 9px; border-radius: 999px; background: #dfe9f1; overflow: hidden; }
  .fill { height: 100%; border-radius: 999px; }
  .replay-gap {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 11px;
    border-radius: 7px;
    background: #ffffff;
    border: 1px solid #e6d4a8;
    font-size: 12px;
  }
  .replay-gap span { color: var(--ink-2); font-weight: 600; }
  .replay-gap strong { color: var(--amber-ink); font-weight: 750; font-variant-numeric: tabular-nums; }

  /* Single Slim Disclosure Row */
  .disclosure {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 9px 13px;
    border: 1px solid var(--border-soft);
    border-radius: 8px;
    background: #fafcfe;
    font-size: 12.5px;
  }
  .disclosure-left { display: flex; align-items: center; gap: 8px; font-weight: 650; color: var(--ink); }
  .disclosure-left .chev { color: var(--blue); font-weight: 700; }
  .disclosure-right { font-size: 11.5px; color: var(--ink-muted); }

  /* Footer */
  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 2px;
    font-size: 11px;
    color: var(--ink-muted);
  }
</style>
</head>
<body>
<div class="app-shell">
  <!-- Standard MedShield Sidebar -->
  <aside class="sidebar">
    <div class="sidebar-brand">
      <div class="brand-mark"><img src="data:image/png;base64,${logoPng}" alt="MedShield" /></div>
      <div>
        <div class="brand-name">MedShield</div>
        <div class="brand-sub">PHARMA CORP.</div>
      </div>
    </div>
    <nav class="sidebar-nav">
      <div class="nav-item">
        <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
        Overview
      </div>
      <div class="nav-group">Sales</div>
      <div class="nav-item">
        <svg viewBox="0 0 24 24"><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/></svg>
        Sales Analysis
      </div>
      <div class="nav-item">
        <svg viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
        Product Sales
      </div>
      <div class="nav-item">
        <svg viewBox="0 0 24 24"><path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>
        Sales by Area
      </div>
      <div class="nav-group">Planning</div>
      <div class="nav-item active">
        <svg viewBox="0 0 24 24"><path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/></svg>
        Sales Forecasts
      </div>
      <div class="nav-item">
        <svg viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg>
        Inventory Planning
      </div>
      <div class="nav-group">Data &amp; Checks</div>
      <div class="nav-item">
        <svg viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/></svg>
        Data Sources
      </div>
      <div class="nav-item">
        <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M9 4v16"/></svg>
        Sales Records
      </div>
      <div class="nav-item">
        <svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>
        Itemized Sales Preview
      </div>
      <div class="nav-item">
        <svg viewBox="0 0 24 24"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9z"/></svg>
        Weather Data Checks
      </div>
    </nav>
    <div class="sidebar-footer">
      <div class="account-card">
        <div class="avatar">MS</div>
        <div>
          <div class="acct-name">Adn</div>
          <div class="acct-role">Workspace Admin</div>
        </div>
      </div>
      <div class="sidebar-link">
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.6 1.3c0 1.7-2.1 2-2.1 3.2"/><circle cx="12" cy="17.2" r="0.6" fill="currentColor"/></svg>
        Help
      </div>
      <div class="sidebar-link">
        <svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>
        Sign out
      </div>
    </div>
  </aside>

  <!-- Main Workspace -->
  <div class="main">
    <header class="topbar">
      <div class="topbar-left">
        <div class="menu-btn">
          <svg viewBox="0 0 24 24"><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg>
        </div>
        <div>
          <div class="topbar-title">Sales Forecasts</div>
          <div class="topbar-sub">Quarterly outlook, monthly estimates, and past accuracy</div>
        </div>
      </div>
      <span class="topbar-tag">Design Preview v2 · Compact</span>
    </header>

    <main class="workspace">
      <!-- Slim Page Header Row (No Extra Card Overhead) -->
      <div class="top-row">
        <div class="top-title-wrap">
          <h1>Past accuracy</h1>
          <span class="pill pill-neutral">Sales through Sep 2026</span>
          <span class="pill pill-amber">Planning review only</span>
        </div>
        <div class="top-actions">
          <button type="button" class="btn btn-ghost">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.6 1.3c0 1.7-2.1 2-2.1 3.2"/><circle cx="12" cy="17.2" r="0.6" fill="currentColor"/></svg>
            Help
          </button>
          <button type="button" class="btn btn-primary">
            Exports &amp; links
            <svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>
          </button>
        </div>
      </div>

      <!-- Standard MedShield Segmented Tabs -->
      <nav class="task-tabs" aria-label="Forecast views">
        <button type="button" class="task-tab">Outlook</button>
        <button type="button" class="task-tab active">Past accuracy</button>
        <button type="button" class="task-tab">Research</button>
      </nav>

      <!-- CARD 1: Monthly Sales Forecast Accuracy -->
      <section class="card">
        <div class="card-head">
          <div>
            <div class="card-title-row">
              <h2 class="card-title">Monthly sales forecast</h2>
              <span class="pill pill-blue">6-month average</span>
            </div>
            <p class="card-sub">Predicts monthly net sales (₱) from prior 6 months · Tested on Jul–Sep 2026 (3 months)</p>
          </div>
          <button type="button" class="btn">
            <svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>
            Export CSV
          </button>
        </div>

        <!-- Single Compact Filter Strip -->
        <div class="filter-strip">
          <div class="filter-left">
            <div class="f-select"><span class="k">Buyers</span><span class="v">All</span></div>
            <div class="f-select"><span class="k">Products</span><span class="v">All products (₱)</span></div>
            <div class="f-select"><span class="k">Measure</span><span class="v">Net sales (₱)</span></div>
            <div class="f-select"><span class="k">Window</span><span class="v">3 months</span></div>
          </div>
          <span style="font-size:11.5px;color:var(--ink-muted);font-weight:550">Past sales only · No weather/disease inputs</span>
        </div>

        <!-- 3 Crisp KPI Tiles — Straight to the Point -->
        <div class="kpi-row">
          <div class="kpi is-tint">
            <div class="kpi-top">
              <span class="kpi-label">Error rate (WAPE)</span>
              <span class="pill pill-blue">Lower is better</span>
            </div>
            <div class="kpi-val">45.6%</div>
            <div class="kpi-meaning">Off ₱46 per ₱100 of real sales</div>
          </div>

          <div class="kpi">
            <div class="kpi-top">
              <span class="kpi-label">Avg. monthly miss</span>
            </div>
            <div class="kpi-val">₱10.21M</div>
            <div class="kpi-meaning">Typical peso gap each month</div>
          </div>

          <div class="kpi">
            <div class="kpi-top">
              <span class="kpi-label">Direction (Bias)</span>
              <span class="pill pill-amber">Ran too low</span>
            </div>
            <div class="kpi-val is-amber">−₱10.21M</div>
            <div class="kpi-meaning is-amber">Predicted under actual all 3 months</div>
          </div>
        </div>

        <!-- Compact Visual Proof Chart (No Text Wall!) -->
        <div class="chart-panel">
          <div class="chart-panel-head">
            <div>
              <h3>Predicted vs. actual sales <span class="hint">Jul–Sep 2026</span></h3>
            </div>
            <div class="legend">
              <span><i class="swatch" style="background:#163a59"></i>Actual sales</span>
              <span><i class="swatch" style="background:#3b95c9"></i>6-month avg forecast</span>
            </div>
          </div>
          <div class="plot-1">
            <canvas id="backtestChart"></canvas>
          </div>
          <div class="key-line">
            <span><strong>−</strong> = forecast too low &nbsp;·&nbsp; <strong>+</strong> = forecast too high &nbsp;·&nbsp; Plan with ranges in Outlook</span>
            <span>Illustrative monthly split matching totals</span>
          </div>
        </div>

        <!-- Single Consolidated Disclosure -->
        <div class="disclosure">
          <div class="disclosure-left"><span class="chev">▸</span> Model comparison, exact monthly table &amp; source details</div>
          <span class="disclosure-right">4 baselines · Lead 1–3 errors · RMSE · Gold checksum</span>
        </div>
      </section>

      <!-- CARD 2: Mid-Month Check (Day 20) -->
      <section class="card">
        <div class="card-head">
          <div>
            <div class="card-title-row">
              <h2 class="card-title">Mid-month check (Day 20)</h2>
              <span class="pill pill-amber">Historical candidate</span>
            </div>
            <p class="card-sub">Estimates month-end net sales on day 20 using deliveries already recorded that month</p>
          </div>
          <button type="button" class="btn">
            12-month replay
            <svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>
          </button>
        </div>

        <!-- Unified 2-Column Layout (Compact & Scannable) -->
        <div class="day20-grid">
          <div class="chart-panel">
            <div class="chart-panel-head">
              <div>
                <h3>Error vs. 6-month average <span class="hint">Lower bar = closer</span></h3>
              </div>
              <div class="legend">
                <span><i class="swatch" style="background:#0b7a8c"></i>Day-20</span>
                <span><i class="swatch" style="background:#7c8fa3"></i>6-mo avg</span>
              </div>
            </div>
            <div class="plot-2">
              <canvas id="day20Chart"></canvas>
            </div>
            <div class="key-line">
              <span><strong>33-mo bias:</strong> −2.3% (near target) vs. −24.2% (6-mo avg)</span>
              <span class="pill pill-teal">13.0 pts closer overall</span>
            </div>
          </div>

          <div class="day20-right">
            <!-- Slim Current Month Status Bar -->
            <div class="status-bar">
              <div class="status-left"><span class="dot"></span>Nov 2026: Waiting for sales</div>
              <span class="status-right">Records end Sep 2026</span>
            </div>

            <!-- Visual Latest Replay Example -->
            <div class="replay-card">
              <div class="replay-top">
                <h3>Latest example · Sep 2026</h3>
                <span class="pill pill-amber">+15% high</span>
              </div>
              <div class="bars">
                <div>
                  <div class="bar-head">
                    <span class="bar-label">Day-20 estimate</span>
                    <span class="bar-val" style="color:var(--teal-ink)">₱29.89M</span>
                  </div>
                  <div class="track"><div class="fill" style="width:92%;background:#0b7a8c"></div></div>
                </div>
                <div>
                  <div class="bar-head">
                    <span class="bar-label">Actual recorded sales</span>
                    <span class="bar-val">₱26.05M</span>
                  </div>
                  <div class="track"><div class="fill" style="width:80%;background:#163a59"></div></div>
                </div>
              </div>
              <div class="replay-gap">
                <span>Difference</span>
                <strong>+₱3.84M above actual</strong>
              </div>
            </div>
          </div>
        </div>

        <div class="disclosure">
          <div class="disclosure-left"><span class="chev">▸</span> Method &amp; Gold verification</div>
          <span class="disclosure-right">Gold v0 · reg 0976d8fc… · reproduced</span>
        </div>
      </section>

      <footer class="footer">
        <span>Design preview v2 · App code unchanged · Past accuracy does not guarantee future results or authorize purchases</span>
        <span>₱ = pesos · M = million · WAPE = sales-weighted error</span>
      </footer>
    </main>
  </div>
</div>

<script>${chartJs}</script>
<script>
  Chart.defaults.font.family = "'Inter', system-ui, sans-serif";
  Chart.defaults.color = '#557087';

  const makeBarLabels = (fmt) => ({
    id: 'barLabels',
    afterDatasetsDraw(chart) {
      const { ctx } = chart;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      chart.data.datasets.forEach((ds, dsIdx) => {
        const meta = chart.getDatasetMeta(dsIdx);
        meta.data.forEach((bar, i) => {
          const val = ds.data[i];
          if (val == null) return;
          ctx.font = '700 11.5px Inter, sans-serif';
          ctx.fillStyle = chart.canvas.id === 'day20Chart'
            ? (dsIdx === 0 ? '#095966' : '#53697e')
            : (dsIdx === 0 ? '#0f2a44' : '#246b99');
          ctx.fillText(fmt(val), bar.x, bar.y - 5);
        });
      });
      ctx.restore();
    }
  });

  new Chart(document.getElementById('backtestChart'), {
    type: 'bar',
    data: {
      labels: [['Jul 2026', '−₱12.4M low'], ['Aug 2026', '−₱4.3M low'], ['Sep 2026', '−₱13.9M low']],
      datasets: [
        { label: 'Actual', data: [24.60, 16.50, 26.05], backgroundColor: '#163a59', borderRadius: 5, barPercentage: 0.72, categoryPercentage: 0.42 },
        { label: 'Forecast', data: [12.18, 12.18, 12.18], backgroundColor: '#3b95c9', borderRadius: 5, barPercentage: 0.72, categoryPercentage: 0.42 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      layout: { padding: { top: 20, left: 2, right: 6, bottom: 0 } },
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      scales: {
        x: { grid: { display: false }, border: { color: '#bfd0dd' }, ticks: { font: { size: 12, weight: '600' }, color: '#24425c' } },
        y: { beginAtZero: true, max: 30, border: { display: false }, grid: { color: '#eaf1f6' }, ticks: { stepSize: 10, font: { size: 11 }, callback: v => '₱' + v + 'M' } }
      }
    },
    plugins: [makeBarLabels(v => '₱' + Number(v).toFixed(1) + 'M')]
  });

  new Chart(document.getElementById('day20Chart'), {
    type: 'bar',
    data: {
      labels: [['Last 12 months', '6.7 pts closer'], ['Full test (33 months)', '13.0 pts closer']],
      datasets: [
        { label: 'Day-20', data: [30.3, 28.8], backgroundColor: '#0b7a8c', borderRadius: 5, barPercentage: 0.72, categoryPercentage: 0.48 },
        { label: '6-mo avg', data: [37.0, 41.8], backgroundColor: '#7c8fa3', borderRadius: 5, barPercentage: 0.72, categoryPercentage: 0.48 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      layout: { padding: { top: 20, left: 2, right: 6, bottom: 0 } },
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      scales: {
        x: { grid: { display: false }, border: { color: '#bfd0dd' }, ticks: { font: { size: 12, weight: '600' }, color: '#24425c' } },
        y: { beginAtZero: true, max: 50, border: { display: false }, grid: { color: '#eaf1f6' }, ticks: { stepSize: 10, font: { size: 11 }, callback: v => v + '%' } }
      }
    },
    plugins: [makeBarLabels(v => Number(v).toFixed(1) + '%')]
  });
</script>
</body>
</html>`

  const htmlPath = path.join(outDir, 'past-accuracy-preview-v2.html')
  const pngPath = path.join(outDir, 'past-accuracy-redesign-v2.png')
  await fs.writeFile(htmlPath, html, 'utf8')

  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1050 }, deviceScaleFactor: 2 })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.setContent(html, { waitUntil: 'load' })
    await page.evaluate(async () => {
      await document.fonts.ready
      for (const id of ['backtestChart', 'day20Chart']) {
        const c = window.Chart.getChart(id)
        if (c) c.update('none')
      }
    })
    await page.waitForTimeout(150)
    await page.locator('.app-shell').screenshot({ path: pngPath })
    if (errors.length) throw new Error('Render errors: ' + errors.join('; '))
    console.log('Rendered:', pngPath)
  } finally {
    await browser.close()
  }
}

main().catch(err => {
  console.error(err)
  process.exitCode = 1
})
