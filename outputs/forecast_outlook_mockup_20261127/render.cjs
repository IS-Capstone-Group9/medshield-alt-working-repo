const fs = require('node:fs/promises')
const path = require('node:path')
const { createRequire } = require('node:module')

const frontendDir = path.resolve(__dirname, '../../frontend')
const frontendRequire = createRequire(path.join(frontendDir, 'package.json'))
const { chromium } = frontendRequire('@playwright/test')

const OUTPUT_DIR = __dirname
const ARTIFACT_DIR = 'C:\\Users\\Adrian\\.gemini\\antigravity\\brain\\4fb20118-fb0c-4153-bf4b-1977420312f6'

function buildShell({ activeView, viewTitle, bodyHtml, scriptCode, fontBase64, logoBase64, chartJs }) {
  const navTab = (key, label) =>
    `<button type="button" class="outlook-pill${activeView === key ? ' active' : ''}">${label}</button>`

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>MedShield · Sales Forecasts — ${viewTitle} (2026 Redesign Preview)</title>
<style>
  @font-face {
    font-family: 'Inter';
    src: url(data:font/ttf;base64,${fontBase64}) format('truetype');
    font-weight: 100 900;
    font-style: normal;
  }
  :root {
    --navy-950: #0b1a28;
    --navy-900: #10263b;
    --navy-800: #163450;
    --navy-700: #1e466a;
    --blue-600: #1d64b8;
    --blue-500: #2574d4;
    --blue-100: #e8f1fc;
    --blue-50: #f3f8fe;
    --amber-700: #9a5409;
    --amber-600: #c27213;
    --amber-500: #f59e0b;
    --amber-100: #fef3c7;
    --amber-50: #fffbeb;
    --green-700: #157347;
    --green-100: #dcfce7;
    --canvas: #eaf0f6;
    --surface: #ffffff;
    --surface-subtle: #f6f9fc;
    --border: #d7e1ec;
    --border-soft: #e5edf5;
    --text-primary: #0f2438;
    --text-secondary: #486077;
    --text-muted: #667d94;
    --radius-lg: 14px;
    --radius-md: 10px;
    --radius-sm: 8px;
    --shadow-card: 0 1px 2px rgba(15, 36, 56, 0.04), 0 4px 12px rgba(15, 36, 56, 0.03);
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: var(--canvas);
    color: var(--text-primary);
    font: 14px/1.5 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    -webkit-font-smoothing: antialiased;
    font-feature-settings: "cv02", "cv03", "cv04", "cv11";
  }
  button, select { font: inherit; }

  /* Full App Shell */
  .app-shell {
    display: grid;
    grid-template-columns: 224px 1fr;
    min-height: 900px;
    width: 1440px;
    background: var(--canvas);
  }

  /* Sidebar */
  .sidebar {
    background: linear-gradient(180deg, #0b1a28 0px, #0b1a28 80px, #10253a 280px, #122940 100%);
    color: #d7e3ee;
    display: flex;
    flex-direction: column;
    border-right: 1px solid rgba(255,255,255,0.06);
  }
  .sidebar-brand {
    height: 80px;
    padding: 0 20px;
    display: flex;
    align-items: center;
    gap: 11px;
    background: #0b1a28;
    border-bottom: 1px solid rgba(255,255,255,0.07);
  }
  .sidebar-brand .logo-wrap {
    width: 34px;
    height: 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .sidebar-brand .logo-wrap img { width: 34px; height: 34px; object-fit: contain; display: block; }
  .brand-text strong {
    display: block;
    font-size: 16px;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #ffffff;
    line-height: 1.1;
  }
  .brand-text span {
    display: block;
    font-size: 9px;
    font-weight: 600;
    letter-spacing: 0.14em;
    color: #8ba3bc;
    margin-top: 2px;
  }
  .sidebar-nav {
    padding: 16px 12px;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .nav-section {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.1em;
    color: #6b85a0;
    padding: 14px 12px 6px;
    text-transform: uppercase;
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
    color: #b7c8d9;
    text-decoration: none;
  }
  .nav-item svg { width: 16px; height: 16px; opacity: 0.85; flex-shrink: 0; }
  .nav-item.active {
    background: rgba(255,255,255,0.1);
    color: #ffffff;
    font-weight: 600;
  }
  .nav-item.active::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 3px;
    background: var(--amber-500);
  }
  .sidebar-footer {
    padding: 14px 12px 18px;
    border-top: 1px solid rgba(255,255,255,0.08);
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .account-card {
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.09);
    border-radius: 10px;
    padding: 10px;
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 6px;
  }
  .account-avatar {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: rgba(255,255,255,0.14);
    color: #fff;
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .account-meta small { display: block; font-size: 9px; letter-spacing: 0.08em; color: #7f98b2; font-weight: 700; }
  .account-meta strong { display: block; font-size: 12px; color: #ffffff; line-height: 1.25; }
  .account-meta span { display: block; font-size: 10px; color: #8da5bd; }

  /* Main Area */
  .main-col {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .topbar {
    height: 80px;
    background: #0b1a28;
    color: #ffffff;
    padding: 0 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid rgba(255,255,255,0.08);
  }
  .topbar-left {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .menu-btn {
    width: 40px;
    height: 40px;
    border-radius: 9px;
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(255,255,255,0.12);
    color: #e2ecf5;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .topbar-title h1 {
    margin: 0;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.2;
  }
  .topbar-title p {
    margin: 3px 0 0;
    font-size: 12px;
    color: #93abc2;
  }
  .topbar-badge {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.04em;
    color: #bcd0e4;
    background: rgba(255,255,255,0.07);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 999px;
    padding: 5px 12px;
  }

  /* Freshness strip */
  .freshness-bar {
    background: #ffffff;
    border-bottom: 1px solid var(--border);
    padding: 8px 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12px;
    color: var(--text-secondary);
  }
  .freshness-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #16a34a;
    display: inline-block;
  }
  .freshness-right {
    display: flex;
    align-items: center;
    gap: 14px;
    font-weight: 500;
    color: var(--navy-700);
  }

  /* Workspace container */
  .workspace {
    padding: 20px 28px 28px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    max-width: 1188px;
  }

  /* Compact Page Header Card */
  .page-header-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    padding: 16px 20px;
    box-shadow: var(--shadow-card);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .page-header-left h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 750;
    letter-spacing: -0.025em;
    color: var(--text-primary);
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .page-header-left p {
    margin: 4px 0 0;
    font-size: 12.5px;
    color: var(--text-secondary);
  }
  .header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }
  .pill-candidate {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: var(--amber-100);
    color: var(--amber-700);
    border: 1px solid #f6d58e;
    border-radius: 999px;
    padding: 4px 10px;
    font-size: 11.5px;
    font-weight: 650;
    letter-spacing: -0.005em;
  }
  .pill-candidate .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--amber-600);
  }
  .pill-planning {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: var(--blue-100);
    color: var(--blue-600);
    border: 1px solid #c5dcf7;
    border-radius: 999px;
    padding: 4px 10px;
    font-size: 11.5px;
    font-weight: 650;
  }
  .pill-neutral {
    display: inline-flex;
    align-items: center;
    background: #eef3f8;
    color: var(--text-secondary);
    border: 1px solid var(--border);
    border-radius: 999px;
    padding: 3px 9px;
    font-size: 11px;
    font-weight: 650;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    padding: 0 13px;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 600;
    border: 1px solid var(--border);
    background: #ffffff;
    color: var(--navy-800);
  }
  .btn-primary {
    background: var(--navy-900);
    border-color: var(--navy-900);
    color: #ffffff;
  }
  .btn-ghost {
    background: var(--surface-subtle);
    border-color: var(--border);
    color: var(--text-secondary);
  }

  /* Primary Navigation Tabs (Standardized with Sales trend / Growth & margin) */
  .primary-tabs {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 5px;
    background: #dfe8f2;
    border: 1px solid #cedbe8;
    border-radius: 11px;
    padding: 4px;
  }
  .primary-tabs button {
    min-height: 38px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--navy-800);
    font-size: 13px;
    font-weight: 600;
  }
  .primary-tabs button.active {
    background: var(--navy-900);
    color: #ffffff;
    font-weight: 700;
    box-shadow: 0 1px 3px rgba(11, 26, 40, 0.18);
  }

  /* Secondary Outlook Sub-View Strip + Scope Note */
  .subview-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    flex-wrap: wrap;
  }
  .outlook-subnav {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 4px;
    box-shadow: 0 1px 2px rgba(15, 36, 56, 0.03);
  }
  .outlook-pill {
    min-height: 32px;
    padding: 0 14px;
    border-radius: 7px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--text-secondary);
    font-size: 12.5px;
    font-weight: 600;
  }
  .outlook-pill.active {
    background: var(--blue-100);
    border-color: #bdd6f4;
    color: var(--navy-900);
    font-weight: 700;
  }
  .guardrail-note {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 12px;
    color: var(--text-secondary);
    background: rgba(255,255,255,0.72);
    border: 1px solid var(--border);
    border-radius: 999px;
    padding: 6px 12px;
  }
  .guardrail-note svg { width: 14px; height: 14px; color: var(--blue-600); flex-shrink: 0; }

  /* Card Base */
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    padding: 20px 22px;
    box-shadow: var(--shadow-card);
  }
  .card-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 14px;
  }
  .card-title {
    margin: 0;
    font-size: 17px;
    font-weight: 700;
    letter-spacing: -0.015em;
    color: var(--text-primary);
    display: flex;
    align-items: center;
    gap: 9px;
  }
  .card-sub {
    margin: 3px 0 0;
    font-size: 12.5px;
    color: var(--text-secondary);
  }

  /* Segmented Control inside Chart Cards */
  .seg-control {
    display: inline-flex;
    background: #e9f0f7;
    border: 1px solid #d6e2ee;
    border-radius: 8px;
    padding: 3px;
    gap: 2px;
  }
  .seg-control button {
    border: 0;
    background: transparent;
    color: var(--text-secondary);
    font-size: 12px;
    font-weight: 600;
    padding: 5px 12px;
    border-radius: 6px;
  }
  .seg-control button.active {
    background: var(--navy-900);
    color: #ffffff;
    font-weight: 700;
  }

  /* KPI Grid */
  .kpi-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }
  .kpi-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    padding: 18px 20px;
    box-shadow: var(--shadow-card);
    position: relative;
    overflow: hidden;
  }
  .kpi-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 3px;
    background: var(--navy-900);
  }
  .kpi-card.accent-blue::before { background: var(--blue-500); }
  .kpi-card.accent-green::before { background: #15803d; }
  .kpi-card.accent-amber::before { background: var(--amber-600); }
  .kpi-card.accent-dashed::before {
    background: repeating-linear-gradient(90deg, var(--blue-500) 0 8px, transparent 8px 13px);
  }
  .kpi-label {
    font-size: 11.5px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--text-muted);
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .kpi-value {
    font-size: 27px;
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: 1.15;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
    margin-bottom: 8px;
  }
  .kpi-meta {
    font-size: 13px;
    font-weight: 600;
    color: var(--navy-800);
    margin-bottom: 3px;
  }
  .kpi-foot {
    font-size: 12px;
    color: var(--text-muted);
  }

  /* Mini Coverage Dots (11 past quarters: 8 in range, 3 outside) */
  .dot-strip {
    display: flex;
    align-items: center;
    gap: 5px;
    margin: 8px 0 6px;
  }
  .dot-strip i {
    width: 14px;
    height: 7px;
    border-radius: 999px;
    background: #16a34a;
    display: inline-block;
  }
  .dot-strip i.miss {
    background: #cbd5e1;
  }

  /* Progress Bar */
  .meter-track {
    height: 7px;
    width: 100%;
    border-radius: 999px;
    background: #e8eef5;
    overflow: hidden;
    margin: 8px 0 6px;
  }
  .meter-fill {
    height: 100%;
    border-radius: 999px;
    background: var(--amber-600);
  }

  /* Chart Legend */
  .chart-legend {
    display: flex;
    align-items: center;
    gap: 18px;
    font-size: 12px;
    font-weight: 500;
    color: var(--text-secondary);
    margin-bottom: 10px;
    flex-wrap: wrap;
  }
  .chart-legend span {
    display: inline-flex;
    align-items: center;
    gap: 7px;
  }
  .swatch-bar { width: 12px; height: 10px; border-radius: 3px; background: var(--navy-900); display: inline-block; }
  .swatch-amber { width: 12px; height: 10px; border-radius: 3px; background: var(--amber-600); display: inline-block; }
  .swatch-range { width: 12px; height: 12px; border-radius: 3px; background: rgba(37, 116, 212, 0.18); border: 1.5px solid var(--blue-500); display: inline-block; }
  .swatch-diamond { width: 9px; height: 9px; transform: rotate(45deg); background: var(--blue-600); display: inline-block; }
  .swatch-line { width: 18px; height: 0; border-top: 2.5px solid var(--navy-900); display: inline-block; }
  .swatch-dashed { width: 18px; height: 0; border-top: 2.5px dashed var(--blue-600); display: inline-block; }
  .swatch-gap { width: 12px; height: 10px; border-radius: 3px; background: #e2e8f0; border: 1px dashed #94a3b8; display: inline-block; }

  .plot-wrap {
    position: relative;
    height: 292px;
    width: 100%;
  }

  /* Card Footer & Disclosures */
  .card-footer {
    margin-top: 14px;
    padding-top: 12px;
    border-top: 1px solid var(--border-soft);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    font-size: 12px;
    color: var(--text-muted);
  }
  .inline-disclosure {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--navy-700);
  }
  .disclosure-bar {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 11px;
    padding: 13px 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-shadow: 0 1px 2px rgba(15, 36, 56, 0.025);
  }
  .disclosure-bar strong {
    font-size: 13.5px;
    font-weight: 650;
    color: var(--text-primary);
    display: flex;
    align-items: center;
    gap: 9px;
  }
  .disclosure-bar span {
    font-size: 12px;
    color: var(--text-muted);
  }

  /* Two-Column Bento Splits */
  .split-bento {
    display: grid;
    grid-template-columns: minmax(0, 1.85fr) minmax(0, 1fr);
    gap: 16px;
    align-items: stretch;
  }
  .stack-col {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  /* Order Activity Segment Pills */
  .receipt-top {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-bottom: 14px;
  }
  .mini-stat {
    background: var(--surface-subtle);
    border: 1px solid var(--border-soft);
    border-radius: 10px;
    padding: 12px 14px;
  }
  .mini-stat small { display: block; font-size: 11.5px; font-weight: 600; color: var(--text-muted); }
  .mini-stat strong { display: block; font-size: 20px; font-weight: 800; letter-spacing: -0.02em; color: var(--text-primary); margin: 3px 0 2px; font-variant-numeric: tabular-nums; }
  .mini-stat span { font-size: 11.5px; color: var(--text-secondary); }
  .segment-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
  }
  .seg-tile {
    background: #ffffff;
    border: 1px solid var(--border);
    border-radius: 9px;
    padding: 10px 12px;
  }
  .seg-tile small { display: block; font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.03em; }
  .seg-tile strong { display: block; font-size: 15.5px; font-weight: 750; color: var(--text-primary); margin: 3px 0 2px; font-variant-numeric: tabular-nums; }
  .seg-tile span { font-size: 11px; color: var(--text-secondary); }

  /* Quick Reference Side Cards */
  .ref-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    padding: 16px 18px;
    box-shadow: var(--shadow-card);
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .ref-card h3 { margin: 0 0 6px; font-size: 14px; font-weight: 700; color: var(--text-primary); }
  .ref-card .big-num { font-size: 24px; font-weight: 800; letter-spacing: -0.025em; color: var(--navy-900); font-variant-numeric: tabular-nums; }
  .ref-card p { margin: 4px 0 0; font-size: 12px; color: var(--text-secondary); line-height: 1.45; }
  .link-cta {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin-top: 12px;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--blue-600);
    text-decoration: none;
  }

  /* Filter Strip (Monthly Estimates) */
  .filter-strip {
    background: var(--surface-subtle);
    border: 1px solid var(--border-soft);
    border-radius: 11px;
    padding: 12px 14px;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 14px;
    flex-wrap: wrap;
    margin-bottom: 16px;
  }
  .filter-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .filter-group label {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
  }
  .buyer-pills {
    display: inline-flex;
    gap: 4px;
    background: #ffffff;
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 3px;
  }
  .buyer-pills span {
    font-size: 12px;
    font-weight: 600;
    padding: 5px 10px;
    border-radius: 6px;
    color: var(--text-secondary);
  }
  .buyer-pills span.active {
    background: var(--navy-900);
    color: #ffffff;
    font-weight: 700;
  }
  .filter-selects {
    display: flex;
    gap: 10px;
    flex: 1;
    justify-content: flex-end;
  }
  .select-pill {
    background: #ffffff;
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 7px 11px;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--text-primary);
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    min-width: 168px;
  }
  .select-pill .caret { color: var(--text-muted); font-size: 11px; }

  /* Error & Range Side Cards */
  .error-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    padding: 20px;
    box-shadow: var(--shadow-card);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .error-card.amber-top {
    border-top: 3px solid var(--amber-600);
  }
  .error-big {
    font-size: 34px;
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: 1.1;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
    margin: 10px 0 6px;
  }
  .plain-callout {
    background: var(--amber-50);
    border: 1px solid #f5dfa2;
    border-radius: 9px;
    padding: 9px 12px;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--amber-700);
    margin: 12px 0 14px;
  }
  .example-box {
    background: var(--surface-subtle);
    border: 1px solid var(--border-soft);
    border-radius: 10px;
    padding: 13px 14px;
    margin-bottom: 14px;
  }
  .example-box h4 {
    margin: 0 0 10px;
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
  }
  .ex-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 13px;
    padding: 5px 0;
    border-bottom: 1px solid #e9eff5;
  }
  .ex-row:last-child { border-bottom: 0; padding-bottom: 0; padding-top: 8px; }
  .ex-row span { color: var(--text-secondary); }
  .ex-row strong { font-variant-numeric: tabular-nums; color: var(--text-primary); }
  .miss-pill {
    background: var(--amber-100);
    color: var(--amber-700);
    border-radius: 6px;
    padding: 3px 8px;
    font-size: 12px;
    font-weight: 700;
  }
  .mini-bar-pair {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 10px;
  }
  .mini-bar-row {
    display: grid;
    grid-template-columns: 70px 1fr 56px;
    align-items: center;
    gap: 8px;
    font-size: 11.5px;
  }
  .mini-bar-row .track { height: 7px; background: #e6edf4; border-radius: 999px; overflow: hidden; }
  .mini-bar-row .fill-est { height: 100%; background: var(--blue-500); border-radius: 999px; }
  .mini-bar-row .fill-rec { height: 100%; background: var(--navy-900); border-radius: 999px; }

  /* Compact Day-20 Banner */
  .day20-strip {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 13px 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    box-shadow: var(--shadow-card);
  }
  .day20-strip-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .day20-icon {
    width: 34px;
    height: 34px;
    border-radius: 9px;
    background: var(--surface-subtle);
    border: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--navy-800);
    font-size: 13px;
    font-weight: 800;
  }
  .day20-strip strong { display: block; font-size: 13.5px; color: var(--text-primary); }
  .day20-strip span { display: block; font-size: 12px; color: var(--text-muted); }

  .preview-footer {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    color: var(--text-muted);
    padding: 2px 4px 0;
  }
</style>
</head>
<body>
<div class="app-shell">
  <aside class="sidebar">
    <div class="sidebar-brand">
      <div class="logo-wrap"><img src="data:image/png;base64,${logoBase64}" alt="MedShield logo"></div>
      <div class="brand-text"><strong>MedShield</strong><span>PHARMA CORP.</span></div>
    </div>
    <nav class="sidebar-nav">
      <div class="nav-item">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
        Overview
      </div>
      <div class="nav-section">Sales</div>
      <div class="nav-item">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/></svg>
        Sales Analysis
      </div>
      <div class="nav-item">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="M12 12 20 7.5M12 12v9M12 12 4 7.5"/></svg>
        Product Sales
      </div>
      <div class="nav-item">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10Z"/><circle cx="12" cy="11" r="2.2"/></svg>
        Sales by Area
      </div>
      <div class="nav-section">Planning</div>
      <div class="nav-item active">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>
        Sales Forecasts
      </div>
      <div class="nav-item">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/></svg>
        Inventory Planning
      </div>
      <div class="nav-section">Data &amp; Checks</div>
      <div class="nav-item">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>
        Data Sources
      </div>
      <div class="nav-item">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/></svg>
        Sales Records
      </div>
      <div class="nav-item">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg>
        Itemized Sales Preview
      </div>
      <div class="nav-item">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17.5 19H9a5 5 0 1 1 1.1-9.9A6 6 0 0 1 21 12a4 4 0 0 1-3.5 7Z"/></svg>
        Weather Data Checks
      </div>
    </nav>
    <div class="sidebar-footer">
      <div class="account-card">
        <div class="account-avatar">MS</div>
        <div class="account-meta">
          <small>WORKSPACE ACCESS</small>
          <strong>Ads</strong>
          <span>admin · MedShield</span>
        </div>
      </div>
      <div class="nav-item" style="padding:7px 12px;font-size:12.5px">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 17h.01"/></svg>
        Help
      </div>
      <div class="nav-item" style="padding:7px 12px;font-size:12.5px">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>
        Sign out
      </div>
    </div>
  </aside>

  <div class="main-col">
    <header class="topbar">
      <div class="topbar-left">
        <div class="menu-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </div>
        <div class="topbar-title">
          <h1>Sales Forecasts</h1>
          <p>Quarterly outlook, monthly estimates and historical accuracy</p>
        </div>
      </div>
      <div class="topbar-badge">DESIGN PREVIEW · 2026 REDESIGN</div>
    </header>

    <div class="freshness-bar">
      <div class="freshness-left">
        <span class="status-dot"></span>
        <strong>Sales approved · 2017–2026</strong>
        <span style="color:#94a3b8">•</span>
        <span>Recorded sales through Sep 2026</span>
      </div>
      <div class="freshness-right">
        <span>▸ Source details</span>
      </div>
    </div>

    <main class="workspace">
      <section class="page-header-card">
        <div class="page-header-left">
          <h2>Sales outlook <span class="pill-candidate"><i class="dot"></i>Unpublished candidate</span></h2>
          <p>Revenue planning ranges and six-month baselines from recorded sales through Sep 2026.</p>
        </div>
        <div class="header-actions">
          <button type="button" class="btn btn-ghost">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 17h.01"/></svg>
            Help
          </button>
          <button type="button" class="btn btn-primary">
            Exports &amp; links
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m6 9 6 6 6-6"/></svg>
          </button>
        </div>
      </section>

      <nav class="primary-tabs" aria-label="Forecast tasks">
        <button type="button" class="active">Outlook</button>
        <button type="button">Past accuracy</button>
        <button type="button">Research</button>
      </nav>

      <div class="subview-row">
        <div class="outlook-subnav" role="group" aria-label="Outlook views">
          ${navTab('quarterly', 'Quarterly outlook')}
          ${navTab('monthly', 'Monthly estimates')}
          ${navTab('routine', 'Routine & large orders')}
        </div>
        <div class="guardrail-note">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/></svg>
          Revenue planning only · Past accuracy does not guarantee future results or set stock needs
        </div>
      </div>

      ${bodyHtml}

      <footer class="preview-footer">
        <span>Design preview only · Current screenshot &amp; registered figures · Application unchanged pending approval</span>
        <span>₱ = Philippine pesos · M = million</span>
      </footer>
    </main>
  </div>
</div>
<script>${chartJs}</script>
<script>
Chart.defaults.font.family = 'Inter, sans-serif';
Chart.defaults.color = '#52687e';
${scriptCode}
</script>
</body>
</html>`
}

const QUARTERLY_BODY = `
  <section class="kpi-grid-3" aria-label="Quarterly outlook summary">
    <article class="kpi-card">
      <div class="kpi-label"><span>All sales · Oct–Dec 2026</span><span class="pill-neutral">80% range</span></div>
      <div class="kpi-value">₱31.7M–₱113.2M</div>
      <div class="kpi-meta">Midpoint estimate: ₱55.6M</div>
      <div class="kpi-foot">Includes irregular large orders</div>
    </article>
    <article class="kpi-card accent-blue">
      <div class="kpi-label"><span>Routine sales · Oct–Dec 2026</span><span class="pill-neutral">80% range</span></div>
      <div class="kpi-value">₱15.6M–₱36.8M</div>
      <div class="kpi-meta">Midpoint estimate: ₱22.3M</div>
      <div class="kpi-foot">Excludes ₱500k+ large orders</div>
    </article>
    <article class="kpi-card accent-green">
      <div class="kpi-label"><span>Past quarters in range</span><span class="pill-neutral">All sales</span></div>
      <div class="kpi-value">8 of 11</div>
      <div class="dot-strip" aria-hidden="true">
        <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i class="miss"></i><i class="miss"></i><i class="miss"></i>
      </div>
      <div class="kpi-foot">Jan 2024–Sep 2026 actuals fell inside range</div>
    </article>
  </section>

  <section class="card">
    <div class="card-head">
      <div>
        <h3 class="card-title">Sales by quarter</h3>
        <p class="card-sub">Recent recorded quarters compared with the Oct–Dec 2026 candidate planning range</p>
      </div>
      <div class="seg-control" role="group" aria-label="Sales basis">
        <button type="button" class="active">All sales</button>
        <button type="button">Routine sales</button>
      </div>
    </div>
    <div class="chart-legend">
      <span><i class="swatch-bar"></i>Recorded sales</span>
      <span><i class="swatch-diamond"></i>Candidate estimate</span>
      <span><i class="swatch-range"></i>80% planning range</span>
    </div>
    <div class="plot-wrap"><canvas id="qrChart"></canvas></div>
    <div class="card-footer">
      <span>For revenue planning only · Wide range reflects large-order swings</span>
      <span class="inline-disclosure">▸ Quarterly values &amp; method</span>
    </div>
  </section>

  <section class="split-bento">
    <article class="card">
      <div class="card-head" style="margin-bottom:12px">
        <div>
          <h3 class="card-title">Order activity outlook <span class="pill-planning">Planning figure</span></h3>
          <p class="card-sub">Expected routine delivery receipts for staffing and delivery planning · Through Sep 2026</p>
        </div>
      </div>
      <div class="receipt-top">
        <div class="mini-stat">
          <small>Next quarter · Oct–Dec 2026</small>
          <strong>278–378 receipts</strong>
          <span>80% planning range · Company routine</span>
        </div>
        <div class="mini-stat">
          <small>Past quarterly range accuracy</small>
          <strong>2 of 3 in 2026</strong>
          <span>Historical check · See Past error by year</span>
        </div>
      </div>
      <div style="font-size:11.5px;font-weight:700;color:#667d94;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:8px">Next quarter by segment (Oct–Dec 2026)</div>
      <div class="segment-grid">
        <div class="seg-tile">
          <small>Private accounts</small>
          <strong>109–158</strong>
          <span>Est. 135.5 · 9.7% err</span>
        </div>
        <div class="seg-tile">
          <small>Quezon</small>
          <strong>81–125</strong>
          <span>Est. 95.5 · 15.6% err</span>
        </div>
        <div class="seg-tile">
          <small>Batangas</small>
          <strong>28–60</strong>
          <span>Est. 40.0 · 18.8% err</span>
        </div>
      </div>
      <div class="card-footer">
        <span class="inline-disclosure">▸ Monthly values &amp; method</span>
        <span class="inline-disclosure">▸ Past error by year</span>
      </div>
    </article>

    <div class="stack-col">
      <article class="ref-card">
        <div>
          <h3>Monthly routine baseline</h3>
          <div class="big-num">₱7.45M <span style="font-size:13px;font-weight:600;color:#667d94">/ month</span></div>
          <p>Six-month routine average, excluding ₱500k+ large orders.</p>
        </div>
        <a class="link-cta" href="#">View routine &amp; large orders →</a>
      </article>
      <article class="ref-card">
        <div>
          <h3>Month-end estimate on day 20</h3>
          <p style="margin-top:6px;font-size:13px;font-weight:600;color:#0f2438">November 2026 sales unavailable</p>
          <p>Review how day-20 pace estimates performed in past closed months.</p>
        </div>
        <a class="link-cta" href="#">See past accuracy →</a>
      </article>
    </div>
  </section>
`

const QUARTERLY_SCRIPT = `
const labels = ["Oct–Dec ’25", "Jan–Mar ’26", "Apr–Jun ’26", "Jul–Sep ’26", ["Oct–Dec ’26", "Candidate"]];
const recorded = [24.1, 29.0, 43.8, 67.0, null];
const low = 31.7, mid = 55.6, high = 113.2;

const rangePlugin = {
  id: 'quarterCandidateOverlay',
  beforeDatasetsDraw(chart) {
    const { ctx, chartArea: area, scales: { x, y } } = chart;
    const center = x.getPixelForValue(4);
    const prev = x.getPixelForValue(3);
    const boundary = (prev + center) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(37, 116, 212, 0.065)';
    ctx.fillRect(boundary, area.top, area.right - boundary, area.bottom - area.top);
    ctx.strokeStyle = '#7ea0bf';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(boundary, area.top); ctx.lineTo(boundary, area.bottom); ctx.stroke();
    ctx.setLineDash([]);

    // Cutoff tag (cleanly positioned inside top-left of forecast zone, well above High cap)
    ctx.fillStyle = '#486077';
    ctx.font = '600 10.5px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Forecast cutoff · Sep ’26', boundary + 8, area.top + 13);

    // Shaded range band bar + whisker
    const yHigh = y.getPixelForValue(high);
    const yLow = y.getPixelForValue(low);
    const bandW = 34;
    ctx.fillStyle = 'rgba(37, 116, 212, 0.16)';
    ctx.beginPath();
    ctx.roundRect(center - bandW / 2, yHigh, bandW, yLow - yHigh, 7);
    ctx.fill();

    ctx.strokeStyle = '#1d64b8';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(center, yHigh); ctx.lineTo(center, yLow); ctx.stroke();
    for (const capY of [yHigh, yLow]) {
      ctx.beginPath(); ctx.moveTo(center - 10, capY); ctx.lineTo(center + 10, capY); ctx.stroke();
    }
    ctx.restore();
  },
  afterDatasetsDraw(chart) {
    const { ctx, chartArea: area, scales: { x, y } } = chart;
    ctx.save();
    // Bar labels
    ctx.font = '700 12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f2438';
    const meta = chart.getDatasetMeta(0);
    recorded.forEach((v, i) => {
      if (v == null) return;
      const bar = meta.data[i];
      ctx.fillText('₱' + v.toFixed(1) + 'M', bar.x, bar.y - 8);
    });
    // High / Low centered cleanly above/below caps; Est. pill cleanly beside diamond
    const center = x.getPixelForValue(4);
    const yHigh = y.getPixelForValue(high);
    const yLow = y.getPixelForValue(low);
    const yMid = y.getPixelForValue(mid);
    ctx.textAlign = 'center';
    ctx.font = '600 11px Inter, sans-serif';
    ctx.fillStyle = '#334e68';
    ctx.fillText('High ₱113.2M', center, yHigh - 8);
    ctx.fillText('Low ₱31.7M', center, yLow + 15);

    const pillW = 86, pillH = 24;
    const pillX = center + 14;
    const pillY = yMid - 12;
    ctx.fillStyle = '#10263b';
    ctx.beginPath(); ctx.roundRect(pillX, pillY, pillW, pillH, 6); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '700 11px Inter, sans-serif';
    ctx.fillText('Est. ₱55.6M', pillX + pillW / 2, yMid + 4);
    ctx.restore();
  }
};

new Chart(document.getElementById('qrChart'), {
  type: 'bar',
  plugins: [rangePlugin],
  data: {
    labels,
    datasets: [
      {
        type: 'bar',
        label: 'Recorded sales',
        data: recorded,
        backgroundColor: '#13304d',
        borderRadius: { topLeft: 6, topRight: 6 },
        maxBarThickness: 78
      },
      {
        type: 'line',
        label: 'Candidate estimate',
        data: [null, null, null, null, mid],
        showLine: false,
        pointStyle: 'rectRot',
        pointRadius: 7,
        backgroundColor: '#1d64b8',
        borderColor: '#ffffff',
        borderWidth: 2
      }
    ]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    layout: { padding: { top: 20, right: 20 } },
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    scales: {
      x: {
        grid: { display: false },
        border: { color: '#9ab0c5' },
        ticks: { color: '#334e68', font: { size: 12, weight: 600 } }
      },
      y: {
        beginAtZero: true,
        max: 140,
        border: { display: false },
        grid: { color: '#e6edf4' },
        ticks: { stepSize: 35, callback: v => '₱' + v + 'M', font: { size: 11.5 } }
      }
    }
  }
});
`

const MONTHLY_BODY = `
  <section class="card">
    <div class="card-head">
      <div>
        <h3 class="card-title">Monthly sales estimates <span class="pill-neutral">Nov 2026–Jan 2027</span></h3>
        <p class="card-sub">Six-month average baseline (mean_6) · Sales recorded through Sep 2026</p>
      </div>
      <div style="display:flex;align-items:center;gap:10px">
        <span class="inline-disclosure" style="font-size:12px">▸ Source details</span>
        <button type="button" class="btn">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 19h16"/></svg>
          Export CSV
        </button>
      </div>
    </div>

    <div class="filter-strip">
      <div class="filter-group">
        <label>Buyer scope</label>
        <div class="buyer-pills">
          <span class="active">All</span>
          <span>Government</span>
          <span>Private</span>
          <span>Internal</span>
          <span>Unknown</span>
        </div>
      </div>
      <div class="filter-selects">
        <div class="filter-group">
          <label>Product scope</label>
          <div class="select-pill"><span>All products (₱)</span><span class="caret">▾</span></div>
        </div>
        <div class="filter-group">
          <label>Target measure</label>
          <div class="select-pill"><span>Recorded net sales (₱)</span><span class="caret">▾</span></div>
        </div>
        <div class="filter-group">
          <label>Display window</label>
          <div class="select-pill" style="min-width:142px"><span>Next 3 months</span><span class="caret">▾</span></div>
        </div>
      </div>
    </div>

    <div class="kpi-grid-3" style="margin-bottom:18px">
      <article class="kpi-card accent-dashed" style="padding:15px 18px">
        <div class="kpi-label"><span>Nov 2026</span><span class="pill-neutral">Candidate</span></div>
        <div class="kpi-value" style="font-size:25px;margin-bottom:4px">₱18.52M</div>
        <div class="kpi-foot">Six-month average baseline</div>
      </article>
      <article class="kpi-card accent-dashed" style="padding:15px 18px">
        <div class="kpi-label"><span>Dec 2026</span><span class="pill-neutral">Candidate</span></div>
        <div class="kpi-value" style="font-size:25px;margin-bottom:4px">₱18.52M</div>
        <div class="kpi-foot">Six-month average baseline</div>
      </article>
      <article class="kpi-card accent-dashed" style="padding:15px 18px">
        <div class="kpi-label"><span>Jan 2027</span><span class="pill-neutral">Candidate</span></div>
        <div class="kpi-value" style="font-size:25px;margin-bottom:4px">₱18.52M</div>
        <div class="kpi-foot">Six-month average baseline</div>
      </article>
    </div>

    <div class="split-bento">
      <div style="border:1px solid var(--border-soft);border-radius:12px;padding:18px;background:#ffffff">
        <div class="card-head" style="margin-bottom:8px">
          <div>
            <h4 class="card-title" style="font-size:15.5px">Sales by month</h4>
            <p class="card-sub">Recorded months stay connected; October stays blank because no sales are recorded</p>
          </div>
        </div>
        <div class="chart-legend">
          <span><i class="swatch-line"></i>Recorded sales</span>
          <span><i class="swatch-gap"></i>No recorded sales (Oct)</span>
          <span><i class="swatch-dashed"></i>Unpublished estimates</span>
        </div>
        <div class="plot-wrap" style="height:268px"><canvas id="monthlyChart"></canvas></div>
        <div class="card-footer">
          <span>Exploratory revenue estimates · Revenue planning only</span>
          <span class="inline-disclosure">▸ Exact values &amp; method</span>
        </div>
      </div>

      <aside class="error-card">
        <div>
          <h4 class="card-title" style="font-size:15.5px">Past forecast error</h4>
          <p class="card-sub">Jul–Sep 2026 · 3 months tested</p>
          <div class="error-big">45.6%</div>
          <div class="plain-callout">About ₱46 of total miss per ₱100 in recorded sales.</div>

          <div class="example-box">
            <h4>Latest check · September 2026</h4>
            <div class="mini-bar-pair">
              <div class="mini-bar-row">
                <span style="color:#486077;font-weight:600">Estimated</span>
                <div class="track"><div class="fill-est" style="width:46.8%"></div></div>
                <strong style="text-align:right;font-variant-numeric:tabular-nums">₱12.18M</strong>
              </div>
              <div class="mini-bar-row">
                <span style="color:#486077;font-weight:600">Recorded</span>
                <div class="track"><div class="fill-rec" style="width:100%"></div></div>
                <strong style="text-align:right;font-variant-numeric:tabular-nums">₱26.05M</strong>
              </div>
            </div>
            <div class="ex-row">
              <span>Difference</span>
              <span class="miss-pill">₱13.88M low</span>
            </div>
          </div>
        </div>
        <a class="link-cta" style="margin-top:0" href="#">See past accuracy →</a>
      </aside>
    </div>
  </section>

  <section class="day20-strip">
    <div class="day20-strip-left">
      <div class="day20-icon">20</div>
      <div>
        <strong>Month-end estimate on day 20</strong>
        <span>November 2026 sales unavailable · Replay shows how day-20 pace estimates compared in closed months</span>
      </div>
    </div>
    <a class="link-cta" style="margin-top:0" href="#">View day-20 results →</a>
  </section>
`

const MONTHLY_SCRIPT = `
const labels = ["Apr ’26", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan ’27"];
const recorded = [19.1, 9.8, 15.0, 24.8, 16.4, 26.05, null, null, null, null];
const estimates = [null, null, null, null, null, null, null, 18.52, 18.52, 18.52];

const zonePlugin = {
  id: 'monthlyZones',
  beforeDatasetsDraw(chart) {
    const { ctx, chartArea: area, scales: { x } } = chart;
    const sepX = x.getPixelForValue(5);
    const octX = x.getPixelForValue(6);
    const novX = x.getPixelForValue(7);
    const leftGap = (sepX + octX) / 2;
    const rightGap = (octX + novX) / 2;
    ctx.save();
    // Missing Oct gap band
    ctx.fillStyle = '#eef2f6';
    ctx.fillRect(leftGap, area.top, rightGap - leftGap, area.bottom - area.top);
    ctx.strokeStyle = '#cbd5e1';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(leftGap, area.top); ctx.lineTo(leftGap, area.bottom);
    ctx.moveTo(rightGap, area.top); ctx.lineTo(rightGap, area.bottom);
    ctx.stroke();
    ctx.setLineDash([]);

    // Forecast zone
    ctx.fillStyle = 'rgba(37, 116, 212, 0.065)';
    ctx.fillRect(rightGap, area.top, area.right - rightGap, area.bottom - area.top);

    ctx.fillStyle = '#64748b';
    ctx.font = '600 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No data', octX, area.top + (area.bottom - area.top) / 2);

    ctx.fillStyle = '#1d64b8';
    ctx.font = '600 10.5px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Candidate baseline', rightGap + 10, area.top + 15);
    ctx.restore();
  },
  afterDatasetsDraw(chart) {
    const { ctx, scales: { x, y } } = chart;
    ctx.save();
    // Callout for Sep recorded peak
    const sepX = x.getPixelForValue(5), sepY = y.getPixelForValue(26.05);
    ctx.fillStyle = '#10263b';
    ctx.beginPath(); ctx.roundRect(sepX - 38, sepY - 29, 76, 21, 5); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('₱26.05M', sepX, sepY - 14.5);

    // Callout for flat baseline
    const decX = x.getPixelForValue(8), estY = y.getPixelForValue(18.52);
    ctx.fillStyle = '#1d64b8';
    ctx.beginPath(); ctx.roundRect(decX - 36, estY - 28, 72, 21, 5); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText('₱18.52M', decX, estY - 13.5);
    ctx.restore();
  }
};

new Chart(document.getElementById('monthlyChart'), {
  type: 'line',
  plugins: [zonePlugin],
  data: {
    labels,
    datasets: [
      {
        label: 'Recorded sales',
        data: recorded,
        borderColor: '#13304d',
        backgroundColor: 'rgba(19, 48, 77, 0.08)',
        borderWidth: 2.5,
        pointRadius: 4,
        pointBackgroundColor: '#ffffff',
        pointBorderColor: '#13304d',
        pointBorderWidth: 2.2,
        fill: true,
        tension: 0.12
      },
      {
        label: 'Unpublished estimates',
        data: estimates,
        borderColor: '#1d64b8',
        borderWidth: 2.5,
        borderDash: [6, 5],
        pointRadius: 4.5,
        pointBackgroundColor: '#1d64b8',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 1.5,
        fill: false,
        tension: 0
      }
    ]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    layout: { padding: { top: 28, right: 16 } },
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    scales: {
      x: {
        grid: { display: false },
        border: { color: '#9ab0c5' },
        ticks: { color: '#334e68', font: { size: 11.5, weight: 600 } }
      },
      y: {
        beginAtZero: true,
        max: 30,
        border: { display: false },
        grid: { color: '#e6edf4' },
        ticks: { stepSize: 10, callback: v => '₱' + v + 'M', font: { size: 11.5 } }
      }
    }
  }
});
`

const ROUTINE_BODY = `
  <section class="kpi-grid-3" aria-label="Routine sales and large order summary">
    <article class="kpi-card">
      <div class="kpi-label"><span>Routine estimate</span><span class="pill-neutral">Oct ’26 · Past target</span></div>
      <div class="kpi-value">₱7.45M</div>
      <div class="kpi-meta">Excludes ₱500k+ large orders</div>
      <div class="kpi-foot">Through Sep 2026 · Oct actuals unavailable</div>
    </article>
    <article class="kpi-card accent-blue">
      <div class="kpi-label"><span>Past sales-weighted error</span><span class="pill-neutral">Itemized</span></div>
      <div class="kpi-value">36.7%</div>
      <div class="kpi-meta">101 scored months</div>
      <div class="kpi-foot">Dec 2017–Sep 2026 routine baseline check</div>
    </article>
    <article class="kpi-card accent-amber">
      <div class="kpi-label"><span>Months with a large order</span><span class="pill-neutral">Since 2020</span></div>
      <div class="kpi-value">66.7%</div>
      <div class="meter-track"><div class="meter-fill" style="width:66.7%"></div></div>
      <div class="kpi-foot">2 of every 3 recorded months had a ₱500k+ order</div>
    </article>
  </section>

  <section class="split-bento">
    <article class="card">
      <div class="card-head">
        <div>
          <h3 class="card-title">Recorded sales mix by quarter</h3>
          <p class="card-sub">Separates steady routine sales from irregular ₱500k+ large orders</p>
        </div>
        <div class="seg-control" role="group" aria-label="Group by">
          <button type="button" class="active">Quarter</button>
          <button type="button">Month</button>
        </div>
      </div>
      <div class="chart-legend">
        <span><i class="swatch-bar"></i>Recorded routine sales</span>
        <span><i class="swatch-amber"></i>Recorded large orders (₱500k+)</span>
      </div>
      <div class="plot-wrap" style="height:278px"><canvas id="routineChart"></canvas></div>
      <div class="card-footer">
        <span>Large orders exceeded half of sales in each 2026 quarter</span>
        <span class="inline-disclosure">▸ Monthly breakdown &amp; method</span>
      </div>
    </article>

    <aside class="error-card amber-top">
      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px">
          <h3 class="card-title" style="font-size:15.5px">Government large-order range</h3>
        </div>
        <p class="card-sub">Oct 2026 · Past target · Sales through Sep 2026</p>
        <div class="error-big" style="font-size:30px;margin-top:14px">₱0–₱6.63M</div>

        <div class="example-box" style="margin-top:16px">
          <h4>Historical frequency</h4>
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px">
            <strong style="font-size:16px;color:#0f2438">17 of 24 months</strong>
            <span style="font-size:12px;font-weight:700;color:#9a5409">71%</span>
          </div>
          <div class="meter-track" style="margin:0 0 8px"><div class="meter-fill" style="width:70.8%"></div></div>
          <div style="font-size:12px;color:#486077">Had at least one government large order</div>
        </div>

        <div class="plain-callout" style="margin-bottom:14px">
          Orders can exceed this range. Treat as historical context, not a cap or stock target.
        </div>
      </div>
      <a class="link-cta" style="margin-top:0" href="#">Recorded orders &amp; method →</a>
    </aside>
  </section>

  <div style="display:flex;flex-direction:column;gap:10px">
    <div class="disclosure-bar">
      <strong><span>▸</span> Recorded government orders and method</strong>
      <span>Historical tender &amp; order evidence</span>
    </div>
    <div class="disclosure-bar">
      <strong><span>▸</span> Routine sales and large orders · Full evidence</strong>
      <span>Complete monthly table &amp; methodology</span>
    </div>
  </div>
`

const ROUTINE_SCRIPT = `
const labels = ["Jan–Mar 2026", "Apr–Jun 2026", "Jul–Sep 2026"];
const routine = [11.1, 15.0, 29.3];
const large = [17.9, 28.8, 37.7];
const totals = routine.map((r, i) => r + large[i]);

const totalLabelPlugin = {
  id: 'stackTotalLabels',
  afterDatasetsDraw(chart) {
    const { ctx } = chart;
    const topMeta = chart.getDatasetMeta(1);
    const botMeta = chart.getDatasetMeta(0);
    ctx.save();
    ctx.textAlign = 'center';
    totals.forEach((tot, i) => {
      const topBar = topMeta.data[i];
      const botBar = botMeta.data[i];
      // Total label above bar
      ctx.font = '700 12.5px Inter, sans-serif';
      ctx.fillStyle = '#0f2438';
      ctx.fillText('₱' + tot.toFixed(1) + 'M', topBar.x, topBar.y - 9);
      // Inner segment labels
      ctx.font = '600 11px Inter, sans-serif';
      ctx.fillStyle = '#ffffff';
      const topMid = (topBar.y + botBar.y) / 2 + 4;
      const botMid = (botBar.y + botBar.base) / 2 + 4;
      ctx.fillText('₱' + large[i].toFixed(1) + 'M', topBar.x, topMid);
      if (botBar.base - botBar.y > 22) {
        ctx.fillText('₱' + routine[i].toFixed(1) + 'M', botBar.x, botMid);
      }
    });
    ctx.restore();
  }
};

new Chart(document.getElementById('routineChart'), {
  type: 'bar',
  plugins: [totalLabelPlugin],
  data: {
    labels,
    datasets: [
      {
        label: 'Recorded routine sales',
        data: routine,
        backgroundColor: '#13304d',
        stack: 'mix',
        maxBarThickness: 86,
        borderRadius: 0
      },
      {
        label: 'Recorded large orders',
        data: large,
        backgroundColor: '#c27213',
        stack: 'mix',
        maxBarThickness: 86,
        borderRadius: { topLeft: 7, topRight: 7 }
      }
    ]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    layout: { padding: { top: 26, right: 12 } },
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    scales: {
      x: {
        stacked: true,
        grid: { display: false },
        border: { color: '#9ab0c5' },
        ticks: { color: '#334e68', font: { size: 12.5, weight: 600 } }
      },
      y: {
        stacked: true,
        beginAtZero: true,
        max: 80,
        border: { display: false },
        grid: { color: '#e6edf4' },
        ticks: { stepSize: 20, callback: v => '₱' + v + 'M', font: { size: 11.5 } }
      }
    }
  }
});
`

async function main() {
  const fontBase64 = (await fs.readFile(path.join(frontendDir, 'app/fonts/Inter-variable.ttf'))).toString('base64')
  const logoBase64 = (await fs.readFile(path.join(frontendDir, 'public/ms_logo.png'))).toString('base64')
  const chartJs = await fs.readFile(path.join(frontendDir, 'node_modules/chart.js/dist/chart.umd.js'), 'utf8')

  const views = [
    { key: 'quarterly', title: 'Quarterly outlook', file: 'outlook-quarterly-mockup.png', body: QUARTERLY_BODY, script: QUARTERLY_SCRIPT },
    { key: 'monthly', title: 'Monthly estimates', file: 'outlook-monthly-mockup.png', body: MONTHLY_BODY, script: MONTHLY_SCRIPT },
    { key: 'routine', title: 'Routine & large orders', file: 'outlook-routine-mockup.png', body: ROUTINE_BODY, script: ROUTINE_SCRIPT },
  ]

  const browser = await chromium.launch({ headless: true })
  try {
    for (const v of views) {
      const html = buildShell({
        activeView: v.key,
        viewTitle: v.title,
        bodyHtml: v.body,
        scriptCode: v.script,
        fontBase64,
        logoBase64,
        chartJs,
      })
      const htmlPath = path.join(OUTPUT_DIR, `outlook-${v.key}-mockup.html`)
      await fs.writeFile(htmlPath, html, 'utf8')
      const page = await browser.newPage({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 1.5 })
      const errors = []
      page.on('pageerror', err => errors.push(err.message))
      await page.setContent(html)
      await page.evaluate(async () => { await document.fonts.ready })
      await page.waitForTimeout(150)
      const outPath = path.join(OUTPUT_DIR, v.file)
      await page.locator('.app-shell').screenshot({ path: outPath })
      await fs.copyFile(outPath, path.join(ARTIFACT_DIR, v.file))
      await page.close()
      if (errors.length) throw new Error(`Errors in ${v.key}: ${errors.join('; ')}`)
      console.log('Rendered:', outPath)
    }
  } finally {
    await browser.close()
  }
}

main().catch(err => { console.error(err); process.exitCode = 1 })
