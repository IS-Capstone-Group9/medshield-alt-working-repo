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
<title>MedShield · Sales Forecasts — Past Accuracy Redesign Preview</title>
<style>
  @font-face {
    font-family: 'Inter';
    src: url(data:font/ttf;base64,${interFont}) format('truetype');
    font-weight: 100 900;
    font-style: normal;
  }

  :root {
    --shell-navy: #0b1a28;
    --shell-slate: #13293d;
    --shell-border: rgba(255, 255, 255, 0.09);
    --amber-bar: #f4be47;

    --canvas: #e4edf3;
    --surface: #ffffff;
    --surface-subtle: #f5f9fc;
    --surface-tint: #eef6fb;
    --surface-teal: #edf7f9;
    --border: #ccd9e4;
    --border-soft: #dde7ef;
    --border-strong: #9fb8cb;

    --ink: #0f2a44;
    --ink-2: #36546d;
    --ink-muted: #5a748b;

    --navy: #163a59;
    --blue: #1e6ea7;
    --sky: #3390c4;
    --teal: #0b7a8c;
    --teal-soft: #d9f1f5;
    --teal-ink: #095663;
    --slate-bar: #728599;

    --amber-bg: #fef3d6;
    --amber-border: #e7c574;
    --amber-ink: #7c4a0a;

    --radius-card: 12px;
    --radius-inner: 10px;
    --radius-control: 8px;
    --shadow-card: 0 1px 3px rgba(15, 42, 68, 0.05), 0 1px 2px rgba(15, 42, 68, 0.03);
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    background: var(--canvas);
    color: var(--ink);
    font: 14px/1.5 'Inter', system-ui, -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
    font-feature-settings: 'cv02', 'cv03', 'cv04', 'cv11';
  }
  button, select { font: inherit; color: inherit; }

  /* App Shell */
  .app-shell {
    display: flex;
    width: 1440px;
    min-height: 100vh;
    background: var(--canvas);
  }

  /* Sidebar */
  .sidebar {
    width: 224px;
    flex: 0 0 224px;
    background: linear-gradient(180deg, #0b1a28 0%, #0f2336 48%, #132c42 100%);
    color: #d3e2ed;
    display: flex;
    flex-direction: column;
    border-right: 1px solid rgba(255, 255, 255, 0.06);
  }
  .sidebar-brand {
    height: 72px;
    padding: 0 18px;
    display: flex;
    align-items: center;
    gap: 11px;
    background: #0b1a28;
    border-bottom: 1px solid var(--shell-border);
  }
  .brand-mark {
    width: 34px;
    height: 34px;
    border-radius: 9px;
    background: rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 3px;
    flex-shrink: 0;
  }
  .brand-mark img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .brand-name {
    font-size: 16px;
    font-weight: 800;
    color: #ffffff;
    letter-spacing: -0.02em;
    line-height: 1.1;
  }
  .brand-sub {
    font-size: 9.5px;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: #8ba8be;
    margin-top: 2px;
  }

  .sidebar-nav {
    flex: 1;
    padding: 14px 12px;
  }
  .nav-group {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    color: #7090a8;
    padding: 14px 10px 6px;
  }
  .nav-group:first-child { padding-top: 4px; }
  .nav-item {
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    gap: 10px;
    height: 38px;
    padding: 0 12px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    color: #c7d9e7;
    margin-bottom: 3px;
  }
  .nav-item svg {
    width: 16px;
    height: 16px;
    stroke: currentColor;
    fill: none;
    stroke-width: 1.75;
    stroke-linecap: round;
    stroke-linejoin: round;
    opacity: 0.8;
    flex-shrink: 0;
  }
  .nav-item.active {
    background: rgba(255, 255, 255, 0.11);
    color: #ffffff;
    font-weight: 600;
  }
  .nav-item.active svg { opacity: 1; color: #f4be47; }
  .nav-item.active::before {
    content: '';
    position: absolute;
    left: 0;
    top: 6px;
    bottom: 6px;
    width: 3px;
    border-radius: 0 3px 3px 0;
    background: var(--amber-bar);
  }

  .sidebar-footer {
    padding: 14px 12px 16px;
    border-top: 1px solid var(--shell-border);
  }
  .account-card {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px;
    border-radius: 9px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.08);
    margin-bottom: 10px;
  }
  .avatar {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: #1d4766;
    color: #e6f2fa;
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .acct-name { font-size: 12.5px; font-weight: 650; color: #fff; line-height: 1.2; }
  .acct-role { font-size: 10.5px; color: #8da9bf; }
  .sidebar-link {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 7px 10px;
    font-size: 12.5px;
    color: #9cb6ca;
  }
  .sidebar-link svg {
    width: 15px; height: 15px; stroke: currentColor; fill: none; stroke-width: 1.75;
  }

  /* Main Area */
  .main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .topbar {
    height: 72px;
    background: #0b1a28;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    padding: 0 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .topbar-left {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .menu-btn {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.16);
    background: rgba(255, 255, 255, 0.07);
    color: #e6f1f8;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .menu-btn svg { width: 17px; height: 17px; stroke: currentColor; fill: none; stroke-width: 1.85; }
  .topbar-title {
    font-size: 16px;
    font-weight: 700;
    color: #ffffff;
    line-height: 1.2;
    letter-spacing: -0.01em;
  }
  .topbar-sub {
    font-size: 12px;
    color: #9bb5c9;
    margin-top: 2px;
  }
  .topbar-tag {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: #b5cce0;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.14);
    padding: 5px 11px;
    border-radius: 999px;
  }

  /* Content Workspace */
  .workspace {
    width: 100%;
    max-width: 1180px;
    margin: 0 auto;
    padding: 24px 28px 34px;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  /* Page Header Card */
  .page-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-card);
    padding: 18px 22px;
    box-shadow: var(--shadow-card);
  }
  .page-header h1 {
    font-size: 23px;
    font-weight: 750;
    letter-spacing: -0.025em;
    line-height: 1.2;
    color: var(--ink);
  }
  .page-header .subtitle {
    margin-top: 4px;
    font-size: 13.5px;
    color: var(--ink-2);
  }
  .meta-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 7px;
    margin-top: 10px;
  }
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
  .pill-neutral {
    background: #eef4f8;
    color: #2f516c;
    border: 1px solid #d5e2ec;
  }
  .pill-amber {
    background: var(--amber-bg);
    color: var(--amber-ink);
    border: 1px solid var(--amber-border);
  }
  .pill-teal {
    background: var(--teal-soft);
    color: var(--teal-ink);
    border: 1px solid #a7dce5;
  }
  .pill-blue {
    background: #e6f2fa;
    color: #155380;
    border: 1px solid #bfd9ec;
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 9px;
    flex-shrink: 0;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 36px;
    padding: 0 13px;
    border-radius: var(--radius-control);
    font-size: 13px;
    font-weight: 600;
    border: 1px solid var(--border-strong);
    background: var(--surface);
    color: var(--ink);
    white-space: nowrap;
  }
  .btn svg { width: 15px; height: 15px; stroke: currentColor; fill: none; stroke-width: 1.85; }
  .btn-primary {
    background: var(--navy);
    border-color: var(--navy);
    color: #ffffff;
  }
  .btn-ghost {
    border-color: var(--border);
    color: var(--ink-2);
  }

  /* Unified Segmented Task Tabs (Matches Sales Trend / Growth & Margin) */
  .task-tabs {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 5px;
    padding: 5px;
    background: #dce8f0;
    border: 1px solid #c6d7e4;
    border-radius: 10px;
  }
  .task-tab {
    height: 38px;
    border: 0;
    border-radius: 7px;
    background: transparent;
    color: #2c4e69;
    font-size: 13.5px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
  }
  .task-tab.active {
    background: var(--navy);
    color: #ffffff;
    font-weight: 650;
    box-shadow: 0 1px 3px rgba(15, 42, 68, 0.22);
  }

  /* Compact Predictive Explainer Strip */
  .guide-strip {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    background: var(--surface);
    border: 1px solid var(--border);
    border-left: 4px solid var(--blue);
    border-radius: var(--radius-inner);
    box-shadow: var(--shadow-card);
    overflow: hidden;
  }
  .guide-cell {
    padding: 13px 18px;
    display: flex;
    align-items: flex-start;
    gap: 11px;
  }
  .guide-cell + .guide-cell {
    border-left: 1px solid var(--border-soft);
  }
  .guide-icon {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: #eaf3fa;
    color: var(--blue);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 1px;
  }
  .guide-icon svg { width: 16px; height: 16px; stroke: currentColor; fill: none; stroke-width: 1.9; }
  .guide-kicker {
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--ink-muted);
  }
  .guide-val {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--ink);
    margin-top: 1px;
  }
  .guide-note {
    font-size: 12px;
    color: var(--ink-muted);
    margin-top: 1px;
  }

  /* Section Cards */
  .section-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-card);
    padding: 22px 24px;
    box-shadow: var(--shadow-card);
    display: flex;
    flex-direction: column;
    gap: 18px;
  }
  .section-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
  }
  .section-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .section-title {
    font-size: 18px;
    font-weight: 750;
    letter-spacing: -0.018em;
    color: var(--ink);
  }
  .section-sub {
    font-size: 13px;
    color: var(--ink-2);
    margin-top: 4px;
  }

  /* Clean Inset Filter Bar */
  .filter-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px 16px;
    padding: 12px 16px;
    background: var(--surface-subtle);
    border: 1px solid var(--border-soft);
    border-radius: var(--radius-inner);
  }
  .filter-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .filter-label {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--ink-muted);
  }
  .chip-group {
    display: inline-flex;
    align-items: center;
    height: 36px;
    gap: 3px;
    padding: 3px;
    background: #e6eff6;
    border-radius: 8px;
  }
  .chip-btn {
    height: 30px;
    padding: 0 11px;
    border-radius: 6px;
    border: 0;
    background: transparent;
    font-size: 12.5px;
    font-weight: 550;
    color: #36546d;
  }
  .chip-btn.active {
    background: var(--navy);
    color: #ffffff;
    font-weight: 650;
  }
  .filter-selects {
    display: flex;
    align-items: flex-end;
    gap: 12px;
    flex: 1;
    justify-content: flex-end;
  }
  .select-box {
    height: 36px;
    padding: 0 30px 0 11px;
    border: 1px solid var(--border);
    border-radius: var(--radius-control);
    background: #ffffff;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--ink);
    display: inline-flex;
    align-items: center;
    position: relative;
    white-space: nowrap;
  }
  .select-box::after {
    content: '';
    position: absolute;
    right: 11px;
    top: 50%;
    width: 6px;
    height: 6px;
    border-right: 1.75px solid var(--ink-muted);
    border-bottom: 1.75px solid var(--ink-muted);
    transform: translateY(-65%) rotate(45deg);
  }

  /* KPI Grid (3 Proportional Columns) */
  .kpi-row {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }
  .kpi-card {
    border: 1px solid var(--border);
    border-radius: var(--radius-inner);
    padding: 16px 18px;
    background: var(--surface);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 138px;
  }
  .kpi-card.is-primary {
    background: var(--surface-tint);
    border-color: #b7d3e6;
  }
  .kpi-card.is-teal {
    background: var(--surface-teal);
    border-color: #a9d9e2;
  }
  .kpi-card.is-muted {
    background: #f8fbfd;
    border-style: dashed;
    border-color: #bfd0de;
  }
  .kpi-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .kpi-eyebrow {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--ink-muted);
  }
  .kpi-num {
    font-size: 32px;
    font-weight: 750;
    letter-spacing: -0.03em;
    line-height: 1.15;
    color: var(--ink);
    font-variant-numeric: tabular-nums;
    margin: 8px 0 6px;
  }
  .kpi-num.is-amber { color: #a14c08; }
  .kpi-num.is-teal { color: #095b69; }
  .kpi-status-val {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 19px;
    font-weight: 700;
    color: #36546d;
    margin: 12px 0 8px;
    line-height: 1.25;
  }
  .status-dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: #d99b26;
    flex-shrink: 0;
  }
  .kpi-meaning {
    font-size: 13px;
    font-weight: 650;
    color: #164463;
    line-height: 1.35;
  }
  .kpi-meaning.is-amber { color: #8c450a; }
  .kpi-caption {
    font-size: 11.5px;
    color: var(--ink-muted);
    margin-top: 3px;
    line-height: 1.4;
  }

  /* Split Visual Area */
  .split-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr);
    gap: 16px;
    align-items: stretch;
  }
  .chart-box {
    border: 1px solid var(--border-soft);
    border-radius: var(--radius-inner);
    padding: 16px 18px 14px;
    background: #ffffff;
    display: flex;
    flex-direction: column;
  }
  .chart-box-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 10px;
  }
  .chart-box h3 {
    font-size: 14.5px;
    font-weight: 700;
    color: var(--ink);
    letter-spacing: -0.01em;
  }
  .chart-box .sub {
    font-size: 12px;
    color: var(--ink-muted);
    margin-top: 2px;
  }
  .legend-inline {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
    font-size: 12px;
    font-weight: 550;
    color: var(--ink-2);
    flex-shrink: 0;
  }
  .legend-inline span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .swatch {
    width: 10px;
    height: 10px;
    border-radius: 3px;
    display: inline-block;
  }
  .plot-wrap {
    position: relative;
    height: 235px;
    width: 100%;
    flex: 1;
  }
  .chart-footnote {
    margin-top: 10px;
    padding-top: 8px;
    border-top: 1px solid #ebf1f6;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 11px;
    color: var(--ink-muted);
  }

  /* Side Insight / Example Box */
  .side-box {
    border: 1px solid var(--border-soft);
    border-radius: var(--radius-inner);
    padding: 16px 18px;
    background: var(--surface-subtle);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 14px;
  }
  .side-box h3 {
    font-size: 14.5px;
    font-weight: 700;
    color: var(--ink);
  }
  .takeaway-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-top: 10px;
  }
  .takeaway-item {
    display: flex;
    align-items: flex-start;
    gap: 10px;
  }
  .t-dot {
    width: 22px;
    height: 22px;
    border-radius: 6px;
    background: #ffffff;
    border: 1px solid var(--border);
    color: var(--blue);
    font-size: 11px;
    font-weight: 750;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 1px;
  }
  .takeaway-item strong {
    display: block;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--ink);
    line-height: 1.3;
  }
  .takeaway-item p {
    font-size: 12px;
    color: var(--ink-2);
    margin-top: 2px;
    line-height: 1.45;
  }
  .side-footer-pill {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 9px 12px;
    border-radius: 8px;
    background: #ffffff;
    border: 1px solid var(--border-soft);
    font-size: 12px;
    font-weight: 600;
    color: var(--ink-2);
  }

  /* Replay Mini Comparison Bars (Card 2 Right) */
  .replay-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .replay-bars {
    display: flex;
    flex-direction: column;
    gap: 13px;
    margin-top: 6px;
  }
  .r-row-top {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 5px;
  }
  .r-label { font-size: 12.5px; font-weight: 600; color: var(--ink-2); }
  .r-val { font-size: 15px; font-weight: 750; color: var(--ink); font-variant-numeric: tabular-nums; }
  .r-track {
    height: 10px;
    border-radius: 999px;
    background: #e1ebf2;
    overflow: hidden;
  }
  .r-fill {
    height: 100%;
    border-radius: 999px;
  }
  .replay-diff {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    border-radius: 8px;
    background: #ffffff;
    border: 1px solid #e7d5aa;
  }
  .replay-diff span { font-size: 12px; font-weight: 600; color: var(--ink-2); }
  .replay-diff strong { font-size: 13.5px; font-weight: 750; color: var(--amber-ink); font-variant-numeric: tabular-nums; }
  .replay-caption {
    font-size: 11.5px;
    color: var(--ink-muted);
    line-height: 1.45;
  }

  /* Clean Modern Disclosures */
  .disclosure-stack {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .disclosure-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 11px 15px;
    border: 1px solid var(--border-soft);
    border-radius: 9px;
    background: #fafcfe;
  }
  .disclosure-left {
    display: flex;
    align-items: center;
    gap: 9px;
    font-size: 13px;
    font-weight: 650;
    color: var(--ink);
  }
  .chev {
    color: var(--blue);
    font-size: 13px;
    font-weight: 700;
  }
  .disclosure-right {
    font-size: 12px;
    color: var(--ink-muted);
  }

  /* Page Footer */
  .page-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 2px 4px 0;
    font-size: 11.5px;
    color: var(--ink-muted);
  }
</style>
</head>
<body>
<div class="app-shell">
  <!-- Standard MedShield Left Sidebar -->
  <aside class="sidebar">
    <div class="sidebar-brand">
      <div class="brand-mark"><img src="data:image/png;base64,${logoPng}" alt="MedShield logo" /></div>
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
        <svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h6"/></svg>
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
      <span class="topbar-tag">Design Preview · Redesign Proposal</span>
    </header>

    <main class="workspace">
      <!-- Clean Page Header -->
      <section class="page-header">
        <div>
          <h1>Past accuracy</h1>
          <p class="subtitle">Check how close past sales predictions were to actual recorded sales.</p>
          <div class="meta-row">
            <span class="pill pill-neutral">Retrospective check</span>
            <span class="pill pill-neutral">Recorded sales through Sep 2026</span>
            <span class="pill pill-amber">Planning review only · Not an approved forecast or stock order</span>
          </div>
        </div>
        <div class="header-actions">
          <button type="button" class="btn btn-ghost">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.6 1.3c0 1.7-2.1 2-2.1 3.2"/><circle cx="12" cy="17.2" r="0.6" fill="currentColor"/></svg>
            Help
          </button>
          <button type="button" class="btn btn-primary">
            Exports &amp; links
            <svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>
          </button>
        </div>
      </section>

      <!-- Standardized Segmented Tab Bar -->
      <nav class="task-tabs" aria-label="Forecast views">
        <button type="button" class="task-tab">Outlook</button>
        <button type="button" class="task-tab active">Past accuracy</button>
        <button type="button" class="task-tab">Research</button>
      </nav>

      <!-- Compact 3-Item Plain-Language Predictive Guide -->
      <section class="guide-strip" aria-label="What is being predicted and tested">
        <div class="guide-cell">
          <div class="guide-icon">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/></svg>
          </div>
          <div>
            <div class="guide-kicker">What is predicted</div>
            <div class="guide-val">Monthly net sales (₱)</div>
            <div class="guide-note">Total sales for the selected scope</div>
          </div>
        </div>
        <div class="guide-cell">
          <div class="guide-icon">
            <svg viewBox="0 0 24 24"><path d="M3 17l6-6 4 4 8-8"/></svg>
          </div>
          <div>
            <div class="guide-kicker">Reference method</div>
            <div class="guide-val">6-month sales average</div>
            <div class="guide-note">Past sales only · no weather/disease</div>
          </div>
        </div>
        <div class="guide-cell">
          <div class="guide-icon">
            <svg viewBox="0 0 24 24"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          </div>
          <div>
            <div class="guide-kicker">How we test it</div>
            <div class="guide-val">Past forecasts vs. actuals</div>
            <div class="guide-note">Lower error % = closer to reality</div>
          </div>
        </div>
      </section>

      <!-- CARD 1: Monthly Forecast Accuracy -->
      <section class="section-card">
        <div class="section-head">
          <div>
            <div class="section-title-row">
              <h2 class="section-title">Monthly forecast accuracy</h2>
              <span class="pill pill-blue">6-month average (reference)</span>
            </div>
            <p class="section-sub">Tested across 3 recent months (Jul–Sep 2026) · All buyers · All products (₱)</p>
          </div>
          <button type="button" class="btn">
            <svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>
            Export evidence CSV
          </button>
        </div>

        <!-- Clean Single-Row Filter Bar -->
        <div class="filter-bar">
          <div class="filter-group">
            <span class="filter-label">Buyer scope</span>
            <div class="chip-group">
              <button type="button" class="chip-btn active">All</button>
              <button type="button" class="chip-btn">Government</button>
              <button type="button" class="chip-btn">Private</button>
              <button type="button" class="chip-btn">Internal</button>
              <button type="button" class="chip-btn">Unknown</button>
            </div>
          </div>
          <div class="filter-selects">
            <div class="filter-group">
              <span class="filter-label">Product scope</span>
              <div class="select-box">All products — revenue only</div>
            </div>
            <div class="filter-group">
              <span class="filter-label">Target measure</span>
              <div class="select-box">Net sales (₱)</div>
            </div>
            <div class="filter-group">
              <span class="filter-label">Test window</span>
              <div class="select-box">3 months</div>
            </div>
          </div>
        </div>

        <!-- 3 Proportional KPI Cards with Plain-English Meaning -->
        <div class="kpi-row">
          <div class="kpi-card is-primary">
            <div class="kpi-top">
              <span class="kpi-eyebrow">Overall error (WAPE)</span>
              <span class="pill pill-blue">Lower is better</span>
            </div>
            <div class="kpi-num">45.6%</div>
            <div>
              <div class="kpi-meaning">About ₱46 off per ₱100 of sales</div>
              <div class="kpi-caption">Total miss ÷ total actual sales · 3 months tested</div>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-eyebrow">Typical monthly miss</span>
            </div>
            <div class="kpi-num">₱10.21M</div>
            <div>
              <div class="kpi-meaning">Average gap each month</div>
              <div class="kpi-caption">Exact MAE: ₱10,206,150 · Ignores high/low sign</div>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-eyebrow">Error direction (Bias)</span>
              <span class="pill pill-amber">Ran too low</span>
            </div>
            <div class="kpi-num is-amber">−₱10.21M</div>
            <div>
              <div class="kpi-meaning is-amber">Guessed below actual all 3 months</div>
              <div class="kpi-caption">Minus (−) = too low · Plus (+) = too high</div>
            </div>
          </div>
        </div>

        <!-- Visual Comparison + Plain-English Decode Box -->
        <div class="split-grid">
          <div class="chart-box">
            <div class="chart-box-head">
              <div>
                <h3>Predicted vs. actual sales in tested months</h3>
                <p class="sub">The 6-month average stayed flat while recorded sales rose</p>
              </div>
              <div class="legend-inline">
                <span><i class="swatch" style="background:#163a59"></i>Actual sales</span>
                <span><i class="swatch" style="background:#3390c4"></i>6-month avg prediction</span>
              </div>
            </div>
            <div class="plot-wrap">
              <canvas id="backtestChart"></canvas>
            </div>
            <div class="chart-footnote">
              <span>Origin: Jun 2026 (Jan–Jun avg) · 3 of 3 upcoming months have estimates</span>
              <span>Illustrative monthly split matching totals</span>
            </div>
          </div>

          <aside class="side-box">
            <div>
              <h3>How to read these results</h3>
              <div class="takeaway-list">
                <div class="takeaway-item">
                  <div class="t-dot">1</div>
                  <div>
                    <strong>Why miss &amp; bias match (₱10.21M)</strong>
                    <p>Every tested month beat the forecast, so the average gap and under-forecast bias are identical.</p>
                  </div>
                </div>
                <div class="takeaway-item">
                  <div class="t-dot">2</div>
                  <div>
                    <strong>What 45.6% error means for planning</strong>
                    <p>Point forecasts lag sharp sales jumps — use the 80% planning range in Outlook.</p>
                  </div>
                </div>
                <div class="takeaway-item">
                  <div class="t-dot">3</div>
                  <div>
                    <strong>Important planning limit</strong>
                    <p>Past test results do not guarantee future accuracy or set stock purchases.</p>
                  </div>
                </div>
              </div>
            </div>
            <div class="side-footer-pill">
              <span>Reference baseline</span>
              <span style="color:var(--navy)">mean_6 (6-month avg)</span>
            </div>
          </aside>
        </div>

        <!-- Clean Consolidated Disclosures -->
        <div class="disclosure-stack">
          <div class="disclosure-row">
            <div class="disclosure-left"><span class="chev">▸</span> Compare historical models</div>
            <span class="disclosure-right">4 baselines on common test months</span>
          </div>
          <div class="disclosure-row">
            <div class="disclosure-left"><span class="chev">▸</span> Monthly actuals, predictions &amp; errors by lead</div>
            <span class="disclosure-right">Exact peso table · lead 1–3 months</span>
          </div>
          <div class="disclosure-row">
            <div class="disclosure-left"><span class="chev">▸</span> Validation methods, RMSE, coverage &amp; source details</div>
            <span class="disclosure-right">Formulas, limitations &amp; dataset checksum</span>
          </div>
        </div>
      </section>

      <!-- CARD 2: Mid-Month Check (Day-20 Estimate) -->
      <section class="section-card">
        <div class="section-head">
          <div>
            <div class="section-title-row">
              <h2 class="section-title">Mid-month check: Day-20 estimate vs. 6-month average</h2>
              <span class="pill pill-amber">Historical candidate</span>
            </div>
            <p class="section-sub">On day 20, blends deliveries already recorded that month (75%) with the 6-month average (25%) to estimate month-end.</p>
          </div>
          <button type="button" class="btn">
            View 12-month replay
            <svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>
          </button>
        </div>

        <!-- 3 Balanced KPI Cards -->
        <div class="kpi-row">
          <div class="kpi-card is-muted">
            <div class="kpi-top">
              <span class="kpi-eyebrow">This month (Nov 2026)</span>
            </div>
            <div class="kpi-status-val"><span class="status-dot"></span>Waiting for Nov sales</div>
            <div>
              <div class="kpi-caption">Recorded sales currently end Sep 2026. Live estimate activates once Nov 1–20 sales load.</div>
            </div>
          </div>

          <div class="kpi-card is-teal">
            <div class="kpi-top">
              <span class="kpi-eyebrow">Full test · 33 months</span>
              <span class="pill pill-teal">13.0 pts closer</span>
            </div>
            <div class="kpi-num is-teal">28.8%</div>
            <div>
              <div class="kpi-meaning">vs. 41.8% for 6-month average</div>
              <div class="kpi-caption">Bias −2.3% (balanced) vs. −24.2% (ran low)</div>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-eyebrow">Recent test · 12 months</span>
              <span class="pill pill-teal">6.7 pts closer</span>
            </div>
            <div class="kpi-num">30.3%</div>
            <div>
              <div class="kpi-meaning">vs. 37.0% for 6-month average</div>
              <div class="kpi-caption">Oct 2025 – Sep 2026 · Same-month replay</div>
            </div>
          </div>
        </div>

        <!-- Chart + Latest Real Example Split -->
        <div class="split-grid">
          <div class="chart-box">
            <div class="chart-box-head">
              <div>
                <h3>Sales-weighted error by test window</h3>
                <p class="sub">Shorter bar = smaller error (% of total recorded sales)</p>
              </div>
              <div class="legend-inline">
                <span><i class="swatch" style="background:#0b7a8c"></i>Day-20 estimate</span>
                <span><i class="swatch" style="background:#728599"></i>6-month average</span>
              </div>
            </div>
            <div class="plot-wrap" style="height:215px">
              <canvas id="day20Chart"></canvas>
            </div>
          </div>

          <aside class="side-box">
            <div>
              <div class="replay-head">
                <h3>September 2026 replay</h3>
                <span class="pill pill-amber">+15% high</span>
              </div>
              <p class="replay-caption" style="margin-top:4px">Most recent closed month example</p>

              <div class="replay-bars" style="margin-top:16px">
                <div>
                  <div class="r-row-top">
                    <span class="r-label">Day-20 estimate</span>
                    <span class="r-val" style="color:var(--teal-ink)">₱29.89M</span>
                  </div>
                  <div class="r-track">
                    <div class="r-fill" style="width:93%;background:#0b7a8c"></div>
                  </div>
                </div>
                <div>
                  <div class="r-row-top">
                    <span class="r-label">Actual recorded sales</span>
                    <span class="r-val">₱26.05M</span>
                  </div>
                  <div class="r-track">
                    <div class="r-fill" style="width:81%;background:#163a59"></div>
                  </div>
                </div>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:10px">
              <div class="replay-diff">
                <span>Gap vs. actual</span>
                <strong>+₱3.84M above actual</strong>
              </div>
              <p class="replay-caption">What Day-20 would have estimated on Sep 20. Late-month large orders can still move final totals.</p>
            </div>
          </aside>
        </div>

        <!-- Technical Provenance Tucked Cleanly Into Disclosure -->
        <div class="disclosure-row">
          <div class="disclosure-left"><span class="chev">▸</span> Method, formula &amp; Gold verification</div>
          <span class="disclosure-right">Live Gold v0 · registration 0976d8fc… · past result reproduced</span>
        </div>
      </section>

      <footer class="page-footer">
        <span>Design preview only · App code unchanged · Historical estimates are for planning review, not procurement approval</span>
        <span>₱ = Philippine pesos · M = million · WAPE = sales-weighted error</span>
      </footer>
    </main>
  </div>
</div>

<script>${chartJs}</script>
<script>
  Chart.defaults.font.family = "'Inter', system-ui, sans-serif";
  Chart.defaults.color = '#4e6a82';

  // Plugin factory to draw crisp value labels directly above bars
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
          ctx.fillStyle = dsIdx === 0 ? '#0f2a44' : '#236996';
          if (chart.canvas.id === 'day20Chart') {
            ctx.fillStyle = dsIdx === 0 ? '#095b69' : '#4a6075';
          }
          ctx.fillText(fmt(val), bar.x, bar.y - 6);
        });
      });
      ctx.restore();
    }
  });

  // Chart 1: Predicted vs Actual for Jul–Sep 2026 (mathematically reconciles to 45.6% WAPE, ₱10.21M MAE, -₱10.21M Bias)
  new Chart(document.getElementById('backtestChart'), {
    type: 'bar',
    data: {
      labels: [['Jul 2026', '−₱12.4M low'], ['Aug 2026', '−₱4.3M low'], ['Sep 2026', '−₱13.9M low']],
      datasets: [
        {
          label: 'Actual sales',
          data: [24.60, 16.50, 26.05],
          backgroundColor: '#163a59',
          borderRadius: 5,
          barPercentage: 0.72,
          categoryPercentage: 0.56
        },
        {
          label: '6-month avg prediction',
          data: [12.18, 12.18, 12.18],
          backgroundColor: '#3390c4',
          borderRadius: 5,
          barPercentage: 0.72,
          categoryPercentage: 0.56
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      layout: { padding: { top: 22, left: 4, right: 8, bottom: 0 } },
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false }
      },
      scales: {
        x: {
          grid: { display: false },
          border: { color: '#b8cad8' },
          ticks: { font: { size: 12.5, weight: '600' }, color: '#24425c' }
        },
        y: {
          beginAtZero: true,
          max: 30,
          border: { display: false },
          grid: { color: '#e7eff5' },
          ticks: {
            stepSize: 10,
            font: { size: 11.5 },
            callback: v => '₱' + v + 'M'
          }
        }
      }
    },
    plugins: [makeBarLabels(v => '₱' + Number(v).toFixed(1) + 'M')]
  });

  // Chart 2: Day-20 Estimate vs 6-month Average WAPE
  new Chart(document.getElementById('day20Chart'), {
    type: 'bar',
    data: {
      labels: ['Last 12 months', 'Full test (33 months)'],
      datasets: [
        {
          label: 'Day-20 estimate',
          data: [30.3, 28.8],
          backgroundColor: '#0b7a8c',
          borderRadius: 5,
          barPercentage: 0.72,
          categoryPercentage: 0.52
        },
        {
          label: '6-month average',
          data: [37.0, 41.8],
          backgroundColor: '#728599',
          borderRadius: 5,
          barPercentage: 0.72,
          categoryPercentage: 0.52
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      layout: { padding: { top: 22, left: 4, right: 8, bottom: 0 } },
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false }
      },
      scales: {
        x: {
          grid: { display: false },
          border: { color: '#b8cad8' },
          ticks: { font: { size: 12.5, weight: '600' }, color: '#24425c' }
        },
        y: {
          beginAtZero: true,
          max: 50,
          border: { display: false },
          grid: { color: '#e7eff5' },
          ticks: {
            stepSize: 10,
            font: { size: 11.5 },
            callback: v => v + '%'
          }
        }
      }
    },
    plugins: [makeBarLabels(v => Number(v).toFixed(1) + '%')]
  });
</script>
</body>
</html>`

  const htmlPath = path.join(outDir, 'past-accuracy-preview.html')
  const pngPath = path.join(outDir, 'past-accuracy-redesign-mockup.png')
  await fs.writeFile(htmlPath, html, 'utf8')

  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 2 })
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
