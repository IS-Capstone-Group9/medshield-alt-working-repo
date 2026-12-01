const fs = require('node:fs/promises')
const path = require('node:path')
const { createRequire } = require('node:module')

const frontendDir = path.resolve(__dirname, '../../frontend')
const frontendRequire = createRequire(path.join(frontendDir, 'package.json'))
const { chromium } = frontendRequire('@playwright/test')

const OUTPUT_DIR = __dirname
const ARTIFACT_DIR = 'C:\\Users\\Adrian\\.gemini\\antigravity\\brain\\4fb20118-fb0c-4153-bf4b-1977420312f6'

function buildShell({ activeView, viewTitle, bodyHtml, scriptCode, fontBase64, logoBase64, chartJs }) {
  const subTab = (key, label) =>
    `<button type="button" class="sub-tab${activeView === key ? ' active' : ''}">${label}</button>`

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>MedShield · Sales Forecasts — ${viewTitle} (Minimalist v3)</title>
<style>
  @font-face {
    font-family: 'Inter';
    src: url(data:font/ttf;base64,${fontBase64}) format('truetype');
    font-weight: 100 900;
    font-style: normal;
  }
  :root {
    --ink: #112233;
    --ink-soft: #2c4156;
    --muted: #64748b;
    --subtle: #8b9bb0;
    --accent: #2f5d8a;       /* restrained steel blue */
    --accent-soft: #eef3f8;
    --stone: #9a7b4f;        /* muted warm stone for large orders */
    --stone-soft: #f7f4ee;
    --canvas: #f3f5f8;
    --surface: #ffffff;
    --surface-tint: #f8fafc;
    --hairline: #e2e8f0;
    --border: #d8e0ea;
    --radius: 12px;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: var(--canvas);
    color: var(--ink);
    font: 14px/1.5 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    -webkit-font-smoothing: antialiased;
    font-feature-settings: "cv02", "cv03", "cv04", "cv11";
  }
  button { font: inherit; }

  .app-shell {
    display: grid;
    grid-template-columns: 224px 1fr;
    min-height: 880px;
    width: 1440px;
    background: var(--canvas);
  }

  /* Standard MedShield Sidebar (Unchanged shell standard) */
  .sidebar {
    background: linear-gradient(180deg, #0b1a28 0px, #0b1a28 80px, #10253a 280px, #122940 100%);
    color: #d7e3ee;
    display: flex;
    flex-direction: column;
    border-right: 1px solid rgba(255,255,255,0.06);
  }
  .sidebar-brand {
    height: 80px; padding: 0 20px; display: flex; align-items: center; gap: 11px;
    background: #0b1a28; border-bottom: 1px solid rgba(255,255,255,0.07);
  }
  .sidebar-brand .logo-wrap { width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .sidebar-brand .logo-wrap img { width: 34px; height: 34px; object-fit: contain; display: block; }
  .brand-text strong { display: block; font-size: 16px; font-weight: 800; letter-spacing: -0.02em; color: #ffffff; line-height: 1.1; }
  .brand-text span { display: block; font-size: 9px; font-weight: 600; letter-spacing: 0.14em; color: #8ba3bc; margin-top: 2px; }
  .sidebar-nav { padding: 16px 12px; flex: 1; display: flex; flex-direction: column; gap: 2px; }
  .nav-section { font-size: 10px; font-weight: 700; letter-spacing: 0.1em; color: #6b85a0; padding: 14px 12px 6px; text-transform: uppercase; }
  .nav-item { position: relative; overflow: hidden; display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: 8px; font-size: 13px; font-weight: 500; color: #b7c8d9; }
  .nav-item svg { width: 16px; height: 16px; opacity: 0.85; flex-shrink: 0; }
  .nav-item.active { background: rgba(255,255,255,0.1); color: #ffffff; font-weight: 600; }
  .nav-item.active::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: #f59e0b; }
  .sidebar-footer { padding: 14px 12px 18px; border-top: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; gap: 6px; }
  .account-card { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.09); border-radius: 10px; padding: 10px; display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
  .account-avatar { width: 30px; height: 30px; border-radius: 8px; background: rgba(255,255,255,0.14); color: #fff; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .account-meta small { display: block; font-size: 9px; letter-spacing: 0.08em; color: #7f98b2; font-weight: 700; }
  .account-meta strong { display: block; font-size: 12px; color: #ffffff; line-height: 1.25; }
  .account-meta span { display: block; font-size: 10px; color: #8da5bd; }

  /* Topbar & Freshness */
  .main-col { display: flex; flex-direction: column; min-width: 0; }
  .topbar { height: 80px; background: #0b1a28; color: #ffffff; padding: 0 32px; display: flex; align-items: center; justify-content: space-between; }
  .topbar-left { display: flex; align-items: center; gap: 14px; }
  .menu-btn { width: 40px; height: 40px; border-radius: 8px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); color: #e2ecf5; display: flex; align-items: center; justify-content: center; }
  .topbar-title h1 { margin: 0; font-size: 18px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.2; }
  .topbar-title p { margin: 3px 0 0; font-size: 12px; color: #93abc2; }
  .topbar-badge { font-size: 11px; font-weight: 600; letter-spacing: 0.04em; color: #a9bfd4; }

  .freshness-bar {
    background: #ffffff; border-bottom: 1px solid var(--hairline);
    padding: 8px 32px; display: flex; align-items: center; justify-content: space-between;
    font-size: 12px; color: var(--muted);
  }
  .freshness-left { display: flex; align-items: center; gap: 8px; }
  .freshness-left strong { color: var(--ink-soft); font-weight: 600; }
  .freshness-right { color: var(--ink-soft); font-weight: 500; }

  /* Calm Minimalist Workspace */
  .workspace { padding: 24px 32px 32px; display: flex; flex-direction: column; gap: 18px; max-width: 1188px; }

  /* Quiet Editorial Header */
  .page-head {
    display: flex; align-items: flex-end; justify-content: space-between; gap: 16px;
  }
  .page-head h2 {
    margin: 0; font-size: 22px; font-weight: 750; letter-spacing: -0.03em; color: var(--ink);
    display: flex; align-items: center; gap: 10px;
  }
  .page-head p { margin: 4px 0 0; font-size: 13px; color: var(--muted); }
  .status-tag {
    display: inline-flex; align-items: center; gap: 6px;
    font-size: 11.5px; font-weight: 600; color: #7c5620;
    background: #faf6ee; border: 1px solid #e8dcc4;
    border-radius: 6px; padding: 3px 9px; white-space: nowrap;
  }
  .status-tag i { width: 5px; height: 5px; border-radius: 50%; background: #b47a22; display: inline-block; }
  .neutral-tag {
    display: inline-flex; align-items: center;
    font-size: 11px; font-weight: 600; color: var(--muted);
    background: var(--surface-tint); border: 1px solid var(--hairline);
    border-radius: 5px; padding: 2px 8px; white-space: nowrap;
  }
  .actions { display: flex; align-items: center; gap: 8px; }
  .btn {
    display: inline-flex; align-items: center; gap: 6px;
    height: 34px; padding: 0 13px; border-radius: 8px;
    font-size: 12.5px; font-weight: 600;
    border: 1px solid var(--border); background: #ffffff; color: var(--ink);
  }
  .btn-dark { background: var(--ink); border-color: var(--ink); color: #ffffff; }

  /* Minimalist Primary + Secondary Navigation Block */
  .nav-strip {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .primary-tabs {
    display: flex;
    gap: 24px;
    border-bottom: 1px solid var(--border);
  }
  .primary-tabs button {
    border: 0;
    background: transparent;
    padding: 0 2px 10px;
    font-size: 13.5px;
    font-weight: 500;
    color: var(--muted);
    position: relative;
  }
  .primary-tabs button.active {
    color: var(--ink);
    font-weight: 700;
  }
  .primary-tabs button.active::after {
    content: '';
    position: absolute;
    left: 0; right: 0; bottom: -1px;
    height: 2px;
    background: var(--ink);
  }

  .sub-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
  }
  .sub-tabs {
    display: inline-flex;
    gap: 4px;
    background: #e9edf3;
    padding: 3px;
    border-radius: 9px;
  }
  .sub-tab {
    border: 0;
    background: transparent;
    color: var(--muted);
    font-size: 12.5px;
    font-weight: 600;
    padding: 6px 13px;
    border-radius: 7px;
  }
  .sub-tab.active {
    background: #ffffff;
    color: var(--ink);
    font-weight: 700;
    box-shadow: 0 1px 2px rgba(17, 34, 51, 0.07);
  }
  .quiet-note {
    font-size: 12px;
    color: var(--muted);
  }

  /* ===================================================================
     UNIQUE MINIMALIST ARCHITECTURAL LEDGER CARDS (Pure White + Hairlines)
     =================================================================== */

  /* Unified Horizontal Scorecard Strip (Not generic separate boxes!) */
  .ledger-strip {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    display: grid;
    overflow: hidden;
  }
  .ledger-strip.cols-q { grid-template-columns: 1.32fr 1.22fr 0.92fr; }
  .ledger-strip.cols-r { grid-template-columns: 1.15fr 1fr 1.15fr; }

  .ledger-cell {
    padding: 20px 24px;
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .ledger-cell + .ledger-cell {
    border-left: 1px solid var(--hairline);
  }
  .ledger-cell.subtle-bg {
    background: #fafbfd;
  }

  .cell-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 10px;
  }
  .cell-label {
    font-size: 11.5px;
    font-weight: 650;
    letter-spacing: 0.03em;
    color: var(--muted);
  }
  .cell-value {
    font-size: 27px;
    font-weight: 750;
    letter-spacing: -0.035em;
    line-height: 1.12;
    color: var(--ink);
    font-variant-numeric: tabular-nums;
  }
  .cell-value .denom {
    font-size: 18px;
    font-weight: 500;
    color: var(--subtle);
    margin-left: 2px;
  }
  .cell-meta {
    margin-top: 6px;
    font-size: 12.5px;
    color: var(--ink-soft);
    font-weight: 550;
  }
  .cell-foot {
    margin-top: 3px;
    font-size: 11.5px;
    color: var(--muted);
  }

  /* Whisper-Thin Minimalist Hairline Range Scale (Shared ₱0–₱120M) */
  .hairline-scale {
    margin: 14px 0 6px;
    position: relative;
    height: 6px;
    background: #edf1f6;
    border-radius: 999px;
  }
  .hairline-span {
    position: absolute;
    top: 0; bottom: 0;
    background: #b8c9dc;
    border-radius: 999px;
  }
  .hairline-span.ink { background: #1c3954; opacity: 0.72; }
  .hairline-mark {
    position: absolute;
    top: 50%;
    width: 9px; height: 9px;
    background: var(--ink);
    border: 2px solid #ffffff;
    transform: translate(-50%, -50%) rotate(45deg);
    box-shadow: 0 0 0 1px var(--ink);
  }
  .scale-caption {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    color: var(--subtle);
    font-variant-numeric: tabular-nums;
  }

  /* Minimalist 11-Quarter / 12-Month Hairline Ticks */
  .tick-row {
    display: grid;
    gap: 4px;
    margin: 14px 0 6px;
  }
  .tick-row.t11 { grid-template-columns: repeat(11, 1fr); }
  .tick-row.t12 { grid-template-columns: repeat(12, 1fr); }
  .tick-row i {
    height: 6px;
    border-radius: 2px;
    background: var(--ink);
    display: block;
  }
  .tick-row i.stone { background: var(--stone); }
  .tick-row i.off { background: #e2e8f0; }

  /* Unified Monthly Timeline Ribbon (Minimalist Pure White + Hairlines) */
  .timeline-strip {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    display: grid;
    grid-template-columns: 270px 1fr;
    overflow: hidden;
    margin-bottom: 18px;
  }
  .timeline-anchor {
    padding: 20px 22px;
    border-right: 1px solid var(--hairline);
    background: #fafbfd;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .timeline-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
  }
  .t-step {
    padding: 18px 16px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    border-left: 1px solid var(--hairline);
  }
  .t-step:first-child { border-left: 0; }
  .t-step.gap { background: #f8fafc; }
  .t-step.cand { background: #ffffff; }
  .t-kind {
    font-size: 10.5px;
    font-weight: 650;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--subtle);
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 10px;
  }
  .t-kind i { width: 5px; height: 5px; border-radius: 50%; background: var(--ink); display: inline-block; }
  .t-step.gap .t-kind i { background: #cbd5e1; }
  .t-step.cand .t-kind { color: var(--accent); }
  .t-step.cand .t-kind i { background: var(--accent); }
  .t-month { font-size: 12px; font-weight: 600; color: var(--muted); }
  .t-val {
    font-size: 19px;
    font-weight: 750;
    letter-spacing: -0.025em;
    color: var(--ink);
    font-variant-numeric: tabular-nums;
    margin-top: 2px;
  }
  .t-step.gap .t-val { font-size: 13px; font-weight: 600; color: var(--subtle); margin-top: 6px; }
  .t-underline {
    height: 2px;
    margin-top: 12px;
    background: var(--ink);
    border-radius: 99px;
  }
  .t-step.gap .t-underline { background: transparent; border-top: 1.5px dashed #cbd5e1; height: 0; }
  .t-step.cand .t-underline { background: transparent; border-top: 2px dashed var(--accent); height: 0; }

  /* Main Pure-White Panel */
  .panel {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 22px 24px;
  }
  .panel-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 14px;
  }
  .panel-title {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: -0.015em;
    color: var(--ink);
    display: flex;
    align-items: center;
    gap: 9px;
  }
  .panel-sub {
    margin: 3px 0 0;
    font-size: 12.5px;
    color: var(--muted);
  }

  /* Minimalist Segmented Toggle */
  .seg {
    display: inline-flex;
    background: #eef1f5;
    padding: 3px;
    border-radius: 8px;
    gap: 2px;
  }
  .seg button {
    border: 0;
    background: transparent;
    color: var(--muted);
    font-size: 12px;
    font-weight: 600;
    padding: 5px 12px;
    border-radius: 6px;
  }
  .seg button.active {
    background: #ffffff;
    color: var(--ink);
    font-weight: 700;
    box-shadow: 0 1px 2px rgba(17, 34, 51, 0.08);
  }

  /* Legend */
  .legend {
    display: flex; align-items: center; gap: 18px;
    font-size: 12px; color: var(--muted); margin-bottom: 10px; flex-wrap: wrap;
  }
  .legend span { display: inline-flex; align-items: center; gap: 7px; }
  .sw-ink { width: 11px; height: 9px; border-radius: 2px; background: #1b3650; display: inline-block; }
  .sw-stone { width: 11px; height: 9px; border-radius: 2px; background: var(--stone); display: inline-block; }
  .sw-range { width: 11px; height: 11px; border-radius: 2px; background: #e3ecf5; border: 1.5px solid var(--accent); display: inline-block; }
  .sw-diamond { width: 8px; height: 8px; transform: rotate(45deg); background: var(--accent); display: inline-block; }
  .sw-line { width: 16px; height: 0; border-top: 2px solid var(--ink); display: inline-block; }
  .sw-dash { width: 16px; height: 0; border-top: 2px dashed var(--accent); display: inline-block; }
  .sw-gap { width: 11px; height: 9px; border-radius: 2px; background: #eef1f5; border: 1px dashed #94a3b8; display: inline-block; }

  .plot-wrap { position: relative; height: 286px; width: 100%; }

  .panel-foot {
    margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--hairline);
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    font-size: 12px; color: var(--muted);
  }
  .action-link {
    font-size: 12.5px; font-weight: 650; color: var(--ink); text-decoration: none;
    display: inline-flex; align-items: center; gap: 5px;
  }
  .action-link.muted { color: var(--accent); }

  /* Two-Column Architectural Split (Single Unified Container or Crisp Pair) */
  .split-2 {
    display: grid;
    grid-template-columns: minmax(0, 1.85fr) minmax(0, 1fr);
    gap: 16px;
    align-items: stretch;
  }
  .unified-split {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    display: grid;
    grid-template-columns: minmax(0, 1.85fr) minmax(0, 1fr);
    overflow: hidden;
  }
  .unified-split > .pane { padding: 22px 24px; }
  .unified-split > .pane + .pane {
    border-left: 1px solid var(--hairline);
    background: #fafbfd;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  /* Minimalist Segment Table-Cards inside Order Activity */
  .activity-row {
    display: grid;
    grid-template-columns: 1.2fr 1fr 1fr 1fr;
    border-top: 1px solid var(--hairline);
    border-bottom: 1px solid var(--hairline);
    margin: 14px 0;
  }
  .act-cell {
    padding: 14px 14px 14px 0;
  }
  .act-cell + .act-cell {
    padding-left: 16px;
    border-left: 1px solid var(--hairline);
  }
  .act-cell small { display: block; font-size: 11px; font-weight: 600; color: var(--muted); }
  .act-cell strong { display: block; font-size: 18px; font-weight: 750; color: var(--ink); font-variant-numeric: tabular-nums; margin: 3px 0 2px; letter-spacing: -0.02em; }
  .act-cell span { display: block; font-size: 11px; color: var(--subtle); }

  /* Right Reference Stack (Clean Vertical Split Card) */
  .ref-stack {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .ref-item {
    padding: 18px 20px;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .ref-item + .ref-item {
    border-top: 1px solid var(--hairline);
    background: #fafbfd;
  }

  /* Filter Row (Monthly) */
  .filter-bar {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 14px;
    flex-wrap: wrap;
    padding-bottom: 16px;
    margin-bottom: 16px;
    border-bottom: 1px solid var(--hairline);
  }
  .fg { display: flex; flex-direction: column; gap: 5px; }
  .fg label { font-size: 11px; font-weight: 650; color: var(--muted); }
  .pills { display: inline-flex; gap: 2px; background: #eef1f5; padding: 3px; border-radius: 8px; }
  .pills span { font-size: 12px; font-weight: 600; color: var(--muted); padding: 5px 10px; border-radius: 6px; }
  .pills span.active { background: #ffffff; color: var(--ink); font-weight: 700; box-shadow: 0 1px 2px rgba(17,34,51,0.07); }
  .selects { display: flex; gap: 10px; }
  .sel {
    background: #ffffff; border: 1px solid var(--border); border-radius: 8px;
    padding: 6px 11px; font-size: 12.5px; font-weight: 550; color: var(--ink);
    display: inline-flex; align-items: center; justify-content: space-between; gap: 12px; min-width: 158px;
  }

  /* Minimalist Comparison Bars inside Error & Gov Range Panes */
  .thin-bar-track { height: 5px; background: #e6ebf1; border-radius: 999px; overflow: hidden; margin: 7px 0 6px; }
  .thin-bar-fill { height: 100%; background: var(--ink); border-radius: 999px; }
  .thin-bar-fill.stone { background: var(--stone); }
  .thin-bar-fill.accent { background: var(--accent); }

  .kv-list { border-top: 1px solid var(--hairline); margin-top: 14px; padding-top: 12px; display: flex; flex-direction: column; gap: 8px; }
  .kv-row { display: flex; justify-content: space-between; align-items: center; font-size: 12.5px; }
  .kv-row span { color: var(--muted); }
  .kv-row strong { color: var(--ink); font-variant-numeric: tabular-nums; }

  .open-hairline {
    display: flex; align-items: center; gap: 5px; margin: 14px 0 6px;
  }
  .open-hairline .solid { flex: 1; height: 5px; border-radius: 999px 0 0 999px; background: var(--stone); }
  .open-hairline .dashed { width: 42px; border-top: 2px dashed var(--stone); position: relative; }
  .open-hairline .dashed::after { content: '›'; position: absolute; right: -4px; top: -11px; font-size: 15px; font-weight: 700; color: var(--stone); }

  /* Clean Minimalist Disclosures */
  .disclosure-stack {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    overflow: hidden;
  }
  .disc-row {
    padding: 13px 20px;
    display: flex; align-items: center; justify-content: space-between;
    font-size: 13px;
  }
  .disc-row + .disc-row { border-top: 1px solid var(--hairline); }
  .disc-row strong { font-weight: 600; color: var(--ink); display: flex; align-items: center; gap: 8px; }
  .disc-row span { font-size: 12px; color: var(--subtle); }

  .foot-strip {
    background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
    padding: 13px 20px; display: flex; align-items: center; justify-content: space-between; gap: 14px;
  }
  .preview-footer { display: flex; justify-content: space-between; font-size: 11px; color: var(--subtle); padding: 0 2px; }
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
      <div class="nav-item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>Overview</div>
      <div class="nav-section">Sales</div>
      <div class="nav-item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/></svg>Sales Analysis</div>
      <div class="nav-item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="M12 12 20 7.5M12 12v9M12 12 4 7.5"/></svg>Product Sales</div>
      <div class="nav-item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10Z"/><circle cx="12" cy="11" r="2.2"/></svg>Sales by Area</div>
      <div class="nav-section">Planning</div>
      <div class="nav-item active"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>Sales Forecasts</div>
      <div class="nav-item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/></svg>Inventory Planning</div>
      <div class="nav-section">Data &amp; Checks</div>
      <div class="nav-item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>Data Sources</div>
      <div class="nav-item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/></svg>Sales Records</div>
      <div class="nav-item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg>Itemized Sales Preview</div>
      <div class="nav-item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17.5 19H9a5 5 0 1 1 1.1-9.9A6 6 0 0 1 21 12a4 4 0 0 1-3.5 7Z"/></svg>Weather Data Checks</div>
    </nav>
    <div class="sidebar-footer">
      <div class="account-card">
        <div class="account-avatar">MS</div>
        <div class="account-meta"><small>WORKSPACE ACCESS</small><strong>Ads</strong><span>admin · MedShield</span></div>
      </div>
      <div class="nav-item" style="padding:7px 12px;font-size:12.5px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 17h.01"/></svg>Help</div>
      <div class="nav-item" style="padding:7px 12px;font-size:12.5px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>Sign out</div>
    </div>
  </aside>

  <div class="main-col">
    <header class="topbar">
      <div class="topbar-left">
        <div class="menu-btn"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg></div>
        <div class="topbar-title"><h1>Sales Forecasts</h1><p>Quarterly outlook, monthly estimates and historical accuracy</p></div>
      </div>
      <div class="topbar-badge">MINIMALIST PREVIEW · V3</div>
    </header>

    <div class="freshness-bar">
      <div class="freshness-left">
        <strong>Sales approved · 2017–2026</strong>
        <span>·</span>
        <span>Recorded sales through Sep 2026</span>
      </div>
      <div class="freshness-right">▸ Source details</div>
    </div>

    <main class="workspace">
      <section class="page-head">
        <div>
          <h2>Sales outlook <span class="status-tag"><i></i>Unpublished candidate</span></h2>
          <p>Revenue planning ranges and six-month baselines · Through Sep 2026</p>
        </div>
        <div class="actions">
          <button type="button" class="btn">Help</button>
          <button type="button" class="btn btn-dark">Exports &amp; links ▾</button>
        </div>
      </section>

      <div class="nav-strip">
        <nav class="primary-tabs" aria-label="Forecast tasks">
          <button type="button" class="active">Outlook</button>
          <button type="button">Past accuracy</button>
          <button type="button">Research</button>
        </nav>
        <div class="sub-row">
          <div class="sub-tabs" role="group" aria-label="Outlook views">
            ${subTab('quarterly', 'Quarterly outlook')}
            ${subTab('monthly', 'Monthly estimates')}
            ${subTab('routine', 'Routine & large orders')}
          </div>
          <span class="quiet-note">Revenue planning only · Past accuracy does not guarantee future results or set stock needs</span>
        </div>
      </div>

      ${bodyHtml}

      <footer class="preview-footer">
        <span>Minimalist design preview v3 · Current screenshot &amp; registered figures · Application unchanged pending approval</span>
        <span>₱ = Philippine pesos · M = million</span>
      </footer>
    </main>
  </div>
</div>
<script>${chartJs}</script>
<script>
Chart.defaults.font.family = 'Inter, sans-serif';
Chart.defaults.color = '#64748b';
${scriptCode}
</script>
</body>
</html>`
}

const QUARTERLY_BODY = `
  <!-- Unique Minimalist Unified Architectural Ledger Strip (3 asymmetric zones separated by crisp hairlines) -->
  <section class="ledger-strip cols-q" aria-label="Quarterly outlook summary">
    <div class="ledger-cell">
      <div>
        <div class="cell-head">
          <span class="cell-label">All sales · Oct–Dec 2026</span>
          <span class="neutral-tag">80% range</span>
        </div>
        <div class="cell-value">₱31.7M–₱113.2M</div>
        <div class="cell-meta">Estimate ₱55.6M</div>
      </div>
      <div>
        <div class="hairline-scale" aria-hidden="true">
          <div class="hairline-span" style="left:26.4%;width:67.9%"></div>
          <div class="hairline-mark" style="left:46.3%"></div>
        </div>
        <div class="scale-caption">
          <span>Includes large orders</span>
          <span>₱0–₱120M scale</span>
        </div>
      </div>
    </div>

    <div class="ledger-cell">
      <div>
        <div class="cell-head">
          <span class="cell-label">Routine sales · Oct–Dec 2026</span>
          <span class="neutral-tag">80% range</span>
        </div>
        <div class="cell-value">₱15.6M–₱36.8M</div>
        <div class="cell-meta">Estimate ₱22.3M</div>
      </div>
      <div>
        <div class="hairline-scale" aria-hidden="true">
          <div class="hairline-span ink" style="left:13.0%;width:17.7%"></div>
          <div class="hairline-mark" style="left:18.6%"></div>
        </div>
        <div class="scale-caption">
          <span>Excludes ₱500k+ orders</span>
          <span>Same scale</span>
        </div>
      </div>
    </div>

    <div class="ledger-cell subtle-bg">
      <div>
        <div class="cell-head">
          <span class="cell-label">Past quarters in range</span>
          <span class="neutral-tag">All sales</span>
        </div>
        <div class="cell-value">8<span class="denom">/ 11</span></div>
        <div class="cell-meta">73% fell inside range</div>
      </div>
      <div>
        <div class="tick-row t11" aria-hidden="true">
          <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i class="off"></i><i class="off"></i><i class="off"></i>
        </div>
        <div class="scale-caption">
          <span>Jan 2024</span>
          <span>Sep 2026</span>
        </div>
      </div>
    </div>
  </section>

  <section class="panel">
    <div class="panel-head">
      <div>
        <h3 class="panel-title">Sales by quarter</h3>
        <p class="panel-sub">Recorded quarters compared with the Oct–Dec 2026 candidate planning range</p>
      </div>
      <div class="seg" role="group" aria-label="Sales basis">
        <button type="button" class="active">All sales</button>
        <button type="button">Routine sales</button>
      </div>
    </div>
    <div class="legend">
      <span><i class="sw-ink"></i>Recorded sales</span>
      <span><i class="sw-diamond"></i>Candidate estimate</span>
      <span><i class="sw-range"></i>80% planning range</span>
    </div>
    <div class="plot-wrap"><canvas id="qrChart"></canvas></div>
    <div class="panel-foot">
      <span>For revenue planning only · Wide range reflects irregular large orders</span>
      <span class="action-link">▸ Quarterly values &amp; method</span>
    </div>
  </section>

  <section class="split-2">
    <article class="panel">
      <div class="panel-head" style="margin-bottom:4px">
        <div>
          <h3 class="panel-title">Order activity outlook <span class="neutral-tag">Planning figure</span></h3>
          <p class="panel-sub">Expected routine delivery receipts · Oct–Dec 2026 · Through Sep 2026</p>
        </div>
        <span style="font-size:12px;color:#64748b;font-weight:550">2026 range check: <strong style="color:#112233">2 of 3</strong></span>
      </div>

      <div class="activity-row">
        <div class="act-cell">
          <small>Company routine</small>
          <strong>278–378</strong>
          <span>80% range · receipts</span>
        </div>
        <div class="act-cell">
          <small>Private accounts</small>
          <strong>109–158</strong>
          <span>Est. 135.5 · 9.7% err</span>
        </div>
        <div class="act-cell">
          <small>Quezon</small>
          <strong>81–125</strong>
          <span>Est. 95.5 · 15.6% err</span>
        </div>
        <div class="act-cell">
          <small>Batangas</small>
          <strong>28–60</strong>
          <span>Est. 40.0 · 18.8% err</span>
        </div>
      </div>

      <div class="panel-foot" style="margin-top:0;padding-top:0;border-top:0">
        <span class="action-link">▸ Monthly values &amp; method</span>
        <span class="action-link">▸ Past error by year</span>
      </div>
    </article>

    <aside class="ref-stack">
      <div class="ref-item">
        <div>
          <span class="cell-label">Monthly routine baseline</span>
          <div style="font-size:24px;font-weight:750;letter-spacing:-0.03em;color:#112233;margin-top:4px;font-variant-numeric:tabular-nums">₱7.45M <span style="font-size:12.5px;font-weight:500;color:#64748b">/ month</span></div>
          <div class="cell-foot" style="margin-top:4px">Six-month routine average, excluding ₱500k+ orders</div>
        </div>
        <a class="action-link muted" style="margin-top:10px" href="#">Open routine &amp; large orders →</a>
      </div>
      <div class="ref-item">
        <div>
          <span class="cell-label">Month-end estimate on day 20</span>
          <div style="font-size:13px;font-weight:600;color:#112233;margin-top:5px">November 2026 sales unavailable</div>
        </div>
        <a class="action-link muted" style="margin-top:8px" href="#">See past accuracy →</a>
      </div>
    </aside>
  </section>
`

const QUARTERLY_SCRIPT = `
const labels = ["Oct–Dec ’25", "Jan–Mar ’26", "Apr–Jun ’26", "Jul–Sep ’26", ["Oct–Dec ’26", "Candidate"]];
const recorded = [24.1, 29.0, 43.8, 67.0, null];
const low = 31.7, mid = 55.6, high = 113.2;

const rangePlugin = {
  id: 'quarterMinimalOverlay',
  beforeDatasetsDraw(chart) {
    const { ctx, chartArea: area, scales: { x, y } } = chart;
    const center = x.getPixelForValue(4);
    const prev = x.getPixelForValue(3);
    const boundary = (prev + center) / 2;
    ctx.save();
    ctx.fillStyle = '#f6f9fc';
    ctx.fillRect(boundary, area.top, area.right - boundary, area.bottom - area.top);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(boundary, area.top); ctx.lineTo(boundary, area.bottom); ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#64748b';
    ctx.font = '500 10.5px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Cutoff · Sep ’26', boundary + 8, area.top + 13);

    const yHigh = y.getPixelForValue(high);
    const yLow = y.getPixelForValue(low);
    const bandW = 28;
    ctx.fillStyle = 'rgba(47, 93, 138, 0.12)';
    ctx.beginPath();
    ctx.roundRect(center - bandW / 2, yHigh, bandW, yLow - yHigh, 5);
    ctx.fill();

    ctx.strokeStyle = '#2f5d8a';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(center, yHigh); ctx.lineTo(center, yLow); ctx.stroke();
    for (const capY of [yHigh, yLow]) {
      ctx.beginPath(); ctx.moveTo(center - 9, capY); ctx.lineTo(center + 9, capY); ctx.stroke();
    }
    ctx.restore();
  },
  afterDatasetsDraw(chart) {
    const { ctx, scales: { x, y } } = chart;
    ctx.save();
    ctx.font = '600 11.5px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#112233';
    const meta = chart.getDatasetMeta(0);
    recorded.forEach((v, i) => {
      if (v == null) return;
      const bar = meta.data[i];
      ctx.fillText('₱' + v.toFixed(1) + 'M', bar.x, bar.y - 8);
    });
    const center = x.getPixelForValue(4);
    const yHigh = y.getPixelForValue(high);
    const yLow = y.getPixelForValue(low);
    const yMid = y.getPixelForValue(mid);
    ctx.font = '500 11px Inter, sans-serif';
    ctx.fillStyle = '#475569';
    ctx.fillText('High ₱113.2M', center, yHigh - 8);
    ctx.fillText('Low ₱31.7M', center, yLow + 15);

    ctx.textAlign = 'left';
    ctx.font = '700 11.5px Inter, sans-serif';
    ctx.fillStyle = '#112233';
    ctx.fillText('Est. ₱55.6M', center + 16, yMid + 4);
    ctx.restore();
  }
};

new Chart(document.getElementById('qrChart'), {
  type: 'bar',
  plugins: [rangePlugin],
  data: {
    labels,
    datasets: [
      { type: 'bar', label: 'Recorded sales', data: recorded, backgroundColor: '#1b3650', borderRadius: { topLeft: 4, topRight: 4 }, maxBarThickness: 70 },
      { type: 'line', label: 'Candidate estimate', data: [null, null, null, null, mid], showLine: false, pointStyle: 'rectRot', pointRadius: 6, backgroundColor: '#2f5d8a', borderColor: '#ffffff', borderWidth: 1.8 }
    ]
  },
  options: {
    responsive: true, maintainAspectRatio: false, animation: false,
    layout: { padding: { top: 20, right: 20 } },
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    scales: {
      x: { grid: { display: false }, border: { color: '#cbd5e1' }, ticks: { color: '#334155', font: { size: 12, weight: 500 } } },
      y: { beginAtZero: true, max: 140, border: { display: false }, grid: { color: '#eef2f6' }, ticks: { stepSize: 35, callback: v => '₱' + v + 'M', font: { size: 11.5 } } }
    }
  }
});
`

const MONTHLY_BODY = `
  <section class="panel" style="padding-bottom:20px">
    <div class="panel-head" style="margin-bottom:14px">
      <div>
        <h3 class="panel-title">Monthly sales estimates <span class="neutral-tag">Nov 2026–Jan 2027</span></h3>
        <p class="panel-sub">Six-month average baseline (mean_6) · Sales recorded through Sep 2026</p>
      </div>
      <div class="actions">
        <span class="action-link" style="font-size:12px;color:#64748b">▸ Source details</span>
        <button type="button" class="btn">Export CSV</button>
      </div>
    </div>

    <div class="filter-bar">
      <div class="fg">
        <label>Buyer scope</label>
        <div class="pills">
          <span class="active">All</span><span>Government</span><span>Private</span><span>Internal</span><span>Unknown</span>
        </div>
      </div>
      <div class="selects">
        <div class="fg"><label>Product scope</label><div class="sel"><span>All products (₱)</span><span style="color:#94a3b8">▾</span></div></div>
        <div class="fg"><label>Target measure</label><div class="sel"><span>Net sales (₱)</span><span style="color:#94a3b8">▾</span></div></div>
        <div class="fg"><label>Window</label><div class="sel" style="min-width:128px"><span>3 months</span><span style="color:#94a3b8">▾</span></div></div>
      </div>
    </div>

    <!-- Unique Minimalist Horizontal Timeline Ledger Strip (Pure white + crisp hairlines) -->
    <div class="timeline-strip">
      <div class="timeline-anchor">
        <div>
          <span class="cell-label">Six-month baseline</span>
          <div class="cell-value" style="margin-top:6px">₱18.52M<span class="denom"> / mo</span></div>
        </div>
        <div class="cell-foot" style="margin-top:10px">Average of latest 6 recorded months through Sep 2026</div>
      </div>
      <div class="timeline-grid">
        <div class="t-step">
          <div>
            <div class="t-kind"><i></i>Recorded</div>
            <div class="t-month">Sep 2026</div>
            <div class="t-val">₱26.05M</div>
          </div>
          <div class="t-underline"></div>
        </div>
        <div class="t-step gap">
          <div>
            <div class="t-kind"><i></i>Missing</div>
            <div class="t-month">Oct 2026</div>
            <div class="t-val">No data</div>
          </div>
          <div class="t-underline"></div>
        </div>
        <div class="t-step cand">
          <div>
            <div class="t-kind"><i></i>Candidate</div>
            <div class="t-month">Nov 2026</div>
            <div class="t-val">₱18.52M</div>
          </div>
          <div class="t-underline"></div>
        </div>
        <div class="t-step cand">
          <div>
            <div class="t-kind"><i></i>Candidate</div>
            <div class="t-month">Dec 2026</div>
            <div class="t-val">₱18.52M</div>
          </div>
          <div class="t-underline"></div>
        </div>
        <div class="t-step cand">
          <div>
            <div class="t-kind"><i></i>Candidate</div>
            <div class="t-month">Jan 2027</div>
            <div class="t-val">₱18.52M</div>
          </div>
          <div class="t-underline"></div>
        </div>
      </div>
    </div>

    <!-- Unified Hairline-Divided Chart + Error Pane -->
    <div class="unified-split">
      <div class="pane">
        <div class="panel-head" style="margin-bottom:8px">
          <div>
            <h4 class="panel-title" style="font-size:15px">Sales by month</h4>
            <p class="panel-sub">Missing months stay blank · Revenue planning only</p>
          </div>
        </div>
        <div class="legend">
          <span><i class="sw-line"></i>Recorded sales</span>
          <span><i class="sw-gap"></i>No recorded sales (Oct)</span>
          <span><i class="sw-dash"></i>Unpublished estimates</span>
        </div>
        <div class="plot-wrap" style="height:262px"><canvas id="monthlyChart"></canvas></div>
        <div class="panel-foot">
          <span>Exploratory revenue estimates</span>
          <span class="action-link">▸ Exact values &amp; method</span>
        </div>
      </div>

      <aside class="pane">
        <div>
          <div class="cell-head" style="margin-bottom:6px">
            <span class="cell-label">Past forecast error</span>
            <span class="neutral-tag">Jul–Sep 2026</span>
          </div>
          <div class="cell-value" style="font-size:34px;margin-top:4px">45.6%</div>
          <div class="cell-meta" style="font-weight:500;color:#475569">About ₱46 miss per ₱100 of sales</div>
          <div class="thin-bar-track" style="margin-top:10px"><div class="thin-bar-fill stone" style="width:45.6%"></div></div>
          <div class="cell-foot">3 months tested</div>

          <div class="kv-list" style="margin-top:18px">
            <div style="font-size:11.5px;font-weight:650;color:#64748b;margin-bottom:2px">September 2026 example</div>
            <div>
              <div class="kv-row"><span>Estimated</span><strong>₱12.18M</strong></div>
              <div class="thin-bar-track" style="margin:4px 0 8px"><div class="thin-bar-fill accent" style="width:46.8%"></div></div>
              <div class="kv-row"><span>Recorded</span><strong>₱26.05M</strong></div>
              <div class="thin-bar-track" style="margin:4px 0 8px"><div class="thin-bar-fill" style="width:100%"></div></div>
            </div>
            <div class="kv-row" style="padding-top:6px;border-top:1px solid #e2e8f0">
              <span>Difference</span>
              <strong style="color:#7c5620">₱13.88M low</strong>
            </div>
          </div>
        </div>
        <a class="action-link muted" style="margin-top:16px" href="#">See past accuracy →</a>
      </aside>
    </div>
  </section>

  <section class="foot-strip">
    <div>
      <strong style="font-size:13.5px;color:#112233">Month-end estimate on day 20</strong>
      <span style="margin-left:10px;font-size:12.5px;color:#64748b">November 2026 sales unavailable</span>
    </div>
    <a class="action-link muted" href="#">View day-20 results →</a>
  </section>
`

const MONTHLY_SCRIPT = `
const labels = ["Apr ’26", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan ’27"];
const recorded = [19.1, 9.8, 15.0, 24.8, 16.4, 26.05, null, null, null, null];
const estimates = [null, null, null, null, null, null, null, 18.52, 18.52, 18.52];

const zonePlugin = {
  id: 'monthlyMinimalZones',
  beforeDatasetsDraw(chart) {
    const { ctx, chartArea: area, scales: { x } } = chart;
    const sepX = x.getPixelForValue(5), octX = x.getPixelForValue(6), novX = x.getPixelForValue(7);
    const leftGap = (sepX + octX) / 2, rightGap = (octX + novX) / 2;
    ctx.save();
    ctx.fillStyle = '#f1f4f8';
    ctx.fillRect(leftGap, area.top, rightGap - leftGap, area.bottom - area.top);
    ctx.strokeStyle = '#cbd5e1';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(leftGap, area.top); ctx.lineTo(leftGap, area.bottom);
    ctx.moveTo(rightGap, area.top); ctx.lineTo(rightGap, area.bottom);
    ctx.stroke(); ctx.setLineDash([]);

    ctx.fillStyle = '#f7fafe';
    ctx.fillRect(rightGap, area.top, area.right - rightGap, area.bottom - area.top);

    ctx.fillStyle = '#64748b'; ctx.font = '500 11px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('No data', octX, area.top + (area.bottom - area.top) / 2);

    ctx.fillStyle = '#475569'; ctx.font = '500 10.5px Inter, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('Candidate baseline', rightGap + 10, area.top + 14);
    ctx.restore();
  },
  afterDatasetsDraw(chart) {
    const { ctx, scales: { x, y } } = chart;
    ctx.save();
    const sepX = x.getPixelForValue(5), sepY = y.getPixelForValue(26.05);
    ctx.fillStyle = '#112233'; ctx.font = '700 11.5px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('₱26.05M', sepX, sepY - 10);

    const decX = x.getPixelForValue(8), estY = y.getPixelForValue(18.52);
    ctx.fillStyle = '#2f5d8a'; ctx.font = '700 11.5px Inter, sans-serif';
    ctx.fillText('₱18.52M', decX, estY - 10);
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
        label: 'Recorded sales', data: recorded,
        borderColor: '#1b3650', backgroundColor: 'rgba(27, 54, 80, 0.04)',
        borderWidth: 2.2, pointRadius: 3.5, pointBackgroundColor: '#ffffff',
        pointBorderColor: '#1b3650', pointBorderWidth: 2, fill: true, tension: 0.08
      },
      {
        label: 'Unpublished estimates', data: estimates,
        borderColor: '#2f5d8a', borderWidth: 2.2, borderDash: [5, 5],
        pointRadius: 3.8, pointBackgroundColor: '#2f5d8a', pointBorderColor: '#ffffff',
        pointBorderWidth: 1.5, fill: false, tension: 0
      }
    ]
  },
  options: {
    responsive: true, maintainAspectRatio: false, animation: false,
    layout: { padding: { top: 24, right: 16 } },
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    scales: {
      x: { grid: { display: false }, border: { color: '#cbd5e1' }, ticks: { color: '#334155', font: { size: 11.5, weight: 500 } } },
      y: { beginAtZero: true, max: 30, border: { display: false }, grid: { color: '#eef2f6' }, ticks: { stepSize: 10, callback: v => '₱' + v + 'M', font: { size: 11.5 } } }
    }
  }
});
`

const ROUTINE_BODY = `
  <!-- Unique Minimalist Unified 3-Zone Architectural Strip -->
  <section class="ledger-strip cols-r" aria-label="Routine and large order summary">
    <div class="ledger-cell">
      <div>
        <div class="cell-head">
          <span class="cell-label">Routine estimate</span>
          <span class="neutral-tag">Oct ’26 · Past target</span>
        </div>
        <div class="cell-value">₱7.45M</div>
        <div class="cell-meta">Excludes ₱500k+ large orders</div>
      </div>
      <div class="cell-foot" style="margin-top:12px">Through Sep 2026 · Oct actuals unavailable</div>
    </div>

    <div class="ledger-cell">
      <div>
        <div class="cell-head">
          <span class="cell-label">Past sales-weighted error</span>
          <span class="neutral-tag">Itemized</span>
        </div>
        <div class="cell-value">36.7%</div>
        <div class="cell-meta">101 scored months</div>
      </div>
      <div class="cell-foot" style="margin-top:12px">Dec 2017–Sep 2026 routine check</div>
    </div>

    <div class="ledger-cell subtle-bg">
      <div>
        <div class="cell-head">
          <span class="cell-label">Months with a large order</span>
          <span class="neutral-tag">Since 2020</span>
        </div>
        <div class="cell-value">66.7%<span class="denom"> · 2 in 3 mos</span></div>
      </div>
      <div>
        <div class="tick-row t12" aria-hidden="true">
          <i class="stone"></i><i class="stone"></i><i class="stone"></i><i class="stone"></i><i class="stone"></i><i class="stone"></i><i class="stone"></i><i class="stone"></i><i class="off"></i><i class="off"></i><i class="off"></i><i class="off"></i>
        </div>
        <div class="scale-caption"><span>Share of recorded months with a ₱500k+ order</span></div>
      </div>
    </div>
  </section>

  <!-- Unified Hairline-Divided Chart + Government Range Pane -->
  <section class="unified-split">
    <div class="pane">
      <div class="panel-head">
        <div>
          <h3 class="panel-title">Recorded sales mix by quarter</h3>
          <p class="panel-sub">Routine sales vs. ₱500k+ large orders</p>
        </div>
        <div class="seg" role="group" aria-label="Group by">
          <button type="button" class="active">Quarter</button>
          <button type="button">Month</button>
        </div>
      </div>
      <div class="legend">
        <span><i class="sw-ink"></i>Recorded routine sales</span>
        <span><i class="sw-stone"></i>Recorded large orders (₱500k+)</span>
      </div>
      <div class="plot-wrap" style="height:274px"><canvas id="routineChart"></canvas></div>
      <div class="panel-foot">
        <span>Large orders exceeded half of sales in each 2026 quarter</span>
        <span class="action-link">▸ Monthly breakdown &amp; method</span>
      </div>
    </div>

    <aside class="pane">
      <div>
        <div class="cell-head" style="margin-bottom:6px">
          <span class="cell-label">Government large-order range</span>
          <span class="neutral-tag">Oct ’26</span>
        </div>
        <div class="cell-foot" style="margin-top:0">Past target · Sales through Sep 2026</div>
        <div class="cell-value" style="font-size:30px;margin-top:12px">₱0–₱6.63M</div>

        <div class="open-hairline" aria-hidden="true">
          <div class="solid"></div>
          <div class="dashed"></div>
        </div>
        <div class="scale-caption" style="margin-bottom:18px">
          <span>₱0</span>
          <span style="color:#7c5620;font-weight:600">Orders can exceed ₱6.63M</span>
        </div>

        <div class="kv-list">
          <div class="kv-row"><span>Historical frequency</span><strong>17 of 24 months (71%)</strong></div>
          <div class="thin-bar-track"><div class="thin-bar-fill stone" style="width:70.8%"></div></div>
          <div class="cell-foot">Months with at least one government large order. Historical context only, not a cap.</div>
        </div>
      </div>
      <a class="action-link muted" style="margin-top:18px" href="#">Recorded orders &amp; method →</a>
    </aside>
  </section>

  <section class="disclosure-stack">
    <div class="disc-row">
      <strong><span>▸</span> Recorded government orders and method</strong>
      <span>Tender &amp; large-order records</span>
    </div>
    <div class="disc-row">
      <strong><span>▸</span> Routine sales and large orders · Full evidence</strong>
      <span>Monthly table &amp; methodology</span>
    </div>
  </section>
`

const ROUTINE_SCRIPT = `
const labels = ["Jan–Mar 2026", "Apr–Jun 2026", "Jul–Sep 2026"];
const routine = [11.1, 15.0, 29.3];
const large = [17.9, 28.8, 37.7];
const totals = routine.map((r, i) => r + large[i]);

const totalLabelPlugin = {
  id: 'stackMinimalLabels',
  afterDatasetsDraw(chart) {
    const { ctx } = chart;
    const topMeta = chart.getDatasetMeta(1);
    const botMeta = chart.getDatasetMeta(0);
    ctx.save();
    ctx.textAlign = 'center';
    totals.forEach((tot, i) => {
      const topBar = topMeta.data[i];
      const botBar = botMeta.data[i];
      ctx.font = '700 12px Inter, sans-serif';
      ctx.fillStyle = '#112233';
      ctx.fillText('₱' + tot.toFixed(1) + 'M', topBar.x, topBar.y - 9);
      ctx.font = '500 11px Inter, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('₱' + large[i].toFixed(1) + 'M', topBar.x, (topBar.y + botBar.y) / 2 + 4);
      if (botBar.base - botBar.y > 22) {
        ctx.fillText('₱' + routine[i].toFixed(1) + 'M', botBar.x, (botBar.y + botBar.base) / 2 + 4);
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
      { label: 'Recorded routine sales', data: routine, backgroundColor: '#1b3650', stack: 'mix', maxBarThickness: 78, borderRadius: 0 },
      { label: 'Recorded large orders', data: large, backgroundColor: '#9a7b4f', stack: 'mix', maxBarThickness: 78, borderRadius: { topLeft: 5, topRight: 5 } }
    ]
  },
  options: {
    responsive: true, maintainAspectRatio: false, animation: false,
    layout: { padding: { top: 24, right: 12 } },
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    scales: {
      x: { stacked: true, grid: { display: false }, border: { color: '#cbd5e1' }, ticks: { color: '#334155', font: { size: 12, weight: 500 } } },
      y: { stacked: true, beginAtZero: true, max: 80, border: { display: false }, grid: { color: '#eef2f6' }, ticks: { stepSize: 20, callback: v => '₱' + v + 'M', font: { size: 11.5 } } }
    }
  }
});
`

async function main() {
  const fontBase64 = (await fs.readFile(path.join(frontendDir, 'app/fonts/Inter-variable.ttf'))).toString('base64')
  const logoBase64 = (await fs.readFile(path.join(frontendDir, 'public/ms_logo.png'))).toString('base64')
  const chartJs = await fs.readFile(path.join(frontendDir, 'node_modules/chart.js/dist/chart.umd.js'), 'utf8')

  const views = [
    { key: 'quarterly', title: 'Quarterly outlook', file: 'outlook-quarterly-v3.png', body: QUARTERLY_BODY, script: QUARTERLY_SCRIPT },
    { key: 'monthly', title: 'Monthly estimates', file: 'outlook-monthly-v3.png', body: MONTHLY_BODY, script: MONTHLY_SCRIPT },
    { key: 'routine', title: 'Routine & large orders', file: 'outlook-routine-v3.png', body: ROUTINE_BODY, script: ROUTINE_SCRIPT },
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
      await fs.writeFile(path.join(OUTPUT_DIR, `outlook-${v.key}-v3.html`), html, 'utf8')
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
