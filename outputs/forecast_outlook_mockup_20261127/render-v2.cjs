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
<title>MedShield · Sales Forecasts — ${viewTitle} (2026 Bespoke Bento Redesign)</title>
<style>
  @font-face {
    font-family: 'Inter';
    src: url(data:font/ttf;base64,${fontBase64}) format('truetype');
    font-weight: 100 900;
    font-style: normal;
  }
  :root {
    --navy-950: #0b1a28;
    --navy-900: #0f2438;
    --navy-850: #142f49;
    --navy-800: #193b5c;
    --navy-700: #224d74;
    --blue-600: #1d64b8;
    --blue-500: #2a7ae2;
    --blue-400: #5fa0f5;
    --blue-100: #e7f1fd;
    --blue-50: #f3f8fe;
    --amber-700: #924e08;
    --amber-600: #c27213;
    --amber-500: #f59e0b;
    --amber-200: #f5d896;
    --amber-100: #fef3c7;
    --amber-50: #fffcf3;
    --green-700: #157347;
    --green-600: #16a34a;
    --green-100: #dcfce7;
    --canvas: #e9eff5;
    --surface: #ffffff;
    --surface-subtle: #f5f8fc;
    --border: #d5e0eb;
    --border-soft: #e4ecf4;
    --text-primary: #0f2438;
    --text-secondary: #486077;
    --text-muted: #667d94;
    --radius-xl: 18px;
    --radius-lg: 14px;
    --radius-md: 11px;
    --shadow-card: 0 1px 2px rgba(11, 26, 40, 0.04), 0 6px 18px rgba(11, 26, 40, 0.035);
    --shadow-dark: 0 8px 24px rgba(11, 26, 40, 0.14), 0 1px 3px rgba(11, 26, 40, 0.12);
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
  button { font: inherit; }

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
  .sidebar-brand .logo-wrap { width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .sidebar-brand .logo-wrap img { width: 34px; height: 34px; object-fit: contain; display: block; }
  .brand-text strong { display: block; font-size: 16px; font-weight: 800; letter-spacing: -0.02em; color: #ffffff; line-height: 1.1; }
  .brand-text span { display: block; font-size: 9px; font-weight: 600; letter-spacing: 0.14em; color: #8ba3bc; margin-top: 2px; }
  .sidebar-nav { padding: 16px 12px; flex: 1; display: flex; flex-direction: column; gap: 2px; }
  .nav-section { font-size: 10px; font-weight: 700; letter-spacing: 0.1em; color: #6b85a0; padding: 14px 12px 6px; text-transform: uppercase; }
  .nav-item { position: relative; overflow: hidden; display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: 8px; font-size: 13px; font-weight: 500; color: #b7c8d9; }
  .nav-item svg { width: 16px; height: 16px; opacity: 0.85; flex-shrink: 0; }
  .nav-item.active { background: rgba(255,255,255,0.1); color: #ffffff; font-weight: 600; }
  .nav-item.active::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--amber-500); }
  .sidebar-footer { padding: 14px 12px 18px; border-top: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; gap: 6px; }
  .account-card { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.09); border-radius: 10px; padding: 10px; display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
  .account-avatar { width: 30px; height: 30px; border-radius: 8px; background: rgba(255,255,255,0.14); color: #fff; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .account-meta small { display: block; font-size: 9px; letter-spacing: 0.08em; color: #7f98b2; font-weight: 700; }
  .account-meta strong { display: block; font-size: 12px; color: #ffffff; line-height: 1.25; }
  .account-meta span { display: block; font-size: 10px; color: #8da5bd; }

  /* Topbar & Freshness */
  .main-col { display: flex; flex-direction: column; min-width: 0; }
  .topbar { height: 80px; background: #0b1a28; color: #ffffff; padding: 0 28px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.08); }
  .topbar-left { display: flex; align-items: center; gap: 14px; }
  .menu-btn { width: 40px; height: 40px; border-radius: 9px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); color: #e2ecf5; display: flex; align-items: center; justify-content: center; }
  .topbar-title h1 { margin: 0; font-size: 18px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.2; }
  .topbar-title p { margin: 3px 0 0; font-size: 12px; color: #93abc2; }
  .topbar-badge { font-size: 11px; font-weight: 600; letter-spacing: 0.04em; color: #bcd0e4; background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.12); border-radius: 999px; padding: 5px 12px; }

  .freshness-bar { background: #ffffff; border-bottom: 1px solid var(--border); padding: 8px 28px; display: flex; align-items: center; justify-content: space-between; font-size: 12px; color: var(--text-secondary); }
  .freshness-left { display: flex; align-items: center; gap: 10px; }
  .status-dot { width: 7px; height: 7px; border-radius: 50%; background: #16a34a; display: inline-block; }
  .freshness-right { font-weight: 600; color: var(--navy-700); }

  /* Workspace */
  .workspace { padding: 20px 28px 28px; display: flex; flex-direction: column; gap: 16px; max-width: 1188px; }

  /* Streamlined Page Title + Action Row (No redundant white card box!) */
  .page-bar {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
    padding: 2px 2px 4px;
  }
  .page-bar h2 {
    margin: 0;
    font-size: 23px;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: var(--text-primary);
    display: flex;
    align-items: center;
    gap: 11px;
  }
  .page-bar p {
    margin: 4px 0 0;
    font-size: 13px;
    color: var(--text-secondary);
  }
  .header-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

  /* Badges & Buttons */
  .pill-candidate {
    display: inline-flex; align-items: center; gap: 6px;
    background: var(--amber-100); color: var(--amber-700);
    border: 1px solid #f5d388; border-radius: 999px;
    padding: 4px 10px; font-size: 11.5px; font-weight: 700; white-space: nowrap;
  }
  .pill-candidate .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--amber-600); }
  .pill-candidate-dark {
    display: inline-flex; align-items: center; gap: 6px;
    background: rgba(245, 158, 11, 0.16); color: #fcd34d;
    border: 1px solid rgba(245, 158, 11, 0.36); border-radius: 999px;
    padding: 4px 10px; font-size: 11px; font-weight: 700; white-space: nowrap;
  }
  .pill-candidate-dark .dot { width: 6px; height: 6px; border-radius: 50%; background: #fbbf24; }
  .pill-planning {
    display: inline-flex; align-items: center; gap: 6px;
    background: var(--blue-100); color: var(--blue-600);
    border: 1px solid #c5dcf7; border-radius: 999px;
    padding: 3px 10px; font-size: 11px; font-weight: 700; white-space: nowrap;
  }
  .pill-neutral {
    display: inline-flex; align-items: center;
    background: #eef3f8; color: var(--text-secondary);
    border: 1px solid var(--border); border-radius: 999px;
    padding: 3px 9px; font-size: 11px; font-weight: 650; white-space: nowrap; flex-shrink: 0;
  }
  .btn {
    display: inline-flex; align-items: center; gap: 6px;
    min-height: 36px; padding: 0 13px; border-radius: 9px;
    font-size: 12.5px; font-weight: 650;
    border: 1px solid var(--border); background: #ffffff; color: var(--navy-800);
    box-shadow: 0 1px 2px rgba(11, 26, 40, 0.04);
  }
  .btn-primary { background: var(--navy-900); border-color: var(--navy-900); color: #ffffff; }

  /* Primary Navigation Tabs */
  .primary-tabs {
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px;
    background: #dde7f1; border: 1px solid #ccd9e6; border-radius: 12px; padding: 4px;
  }
  .primary-tabs button {
    min-height: 38px; border: 0; border-radius: 9px; background: transparent;
    color: var(--navy-800); font-size: 13px; font-weight: 600;
  }
  .primary-tabs button.active {
    background: var(--navy-900); color: #ffffff; font-weight: 700;
    box-shadow: 0 2px 6px rgba(11, 26, 40, 0.18);
  }

  /* Sub-View Switcher + Guardrail */
  .subview-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
  .outlook-subnav {
    display: inline-flex; align-items: center; gap: 4px;
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 11px; padding: 4px; box-shadow: 0 1px 2px rgba(11, 26, 40, 0.03);
  }
  .outlook-pill {
    min-height: 32px; padding: 0 14px; border-radius: 8px;
    border: 1px solid transparent; background: transparent;
    color: var(--text-secondary); font-size: 12.5px; font-weight: 600;
  }
  .outlook-pill.active {
    background: var(--blue-100); border-color: #bcd6f4; color: var(--navy-900); font-weight: 700;
  }
  .guardrail-note {
    display: inline-flex; align-items: center; gap: 7px;
    font-size: 12px; color: var(--text-secondary);
    background: rgba(255,255,255,0.78); border: 1px solid var(--border);
    border-radius: 999px; padding: 6px 13px;
  }
  .guardrail-note svg { width: 14px; height: 14px; color: var(--blue-600); flex-shrink: 0; }

  /* ===================================================================
     UNIQUE BESPOKE CARD ARCHITECTURE (2026 Editorial Bento System)
     =================================================================== */

  /* 1) QUARTERLY HERO BENTO: Asymmetric Dark Range Console + Accuracy Instrument */
  .hero-bento-q {
    display: grid;
    grid-template-columns: minmax(0, 2.15fr) minmax(0, 1fr);
    gap: 16px;
    align-items: stretch;
  }
  .dark-hero-card {
    background: linear-gradient(135deg, #0d2135 0%, #132e4a 60%, #173859 100%);
    color: #ffffff;
    border-radius: var(--radius-xl);
    padding: 20px 24px 22px;
    box-shadow: var(--shadow-dark);
    border: 1px solid rgba(255,255,255,0.08);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .dark-hero-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-bottom: 14px;
    border-bottom: 1px solid rgba(255,255,255,0.1);
    margin-bottom: 16px;
  }
  .dark-eyebrow {
    font-size: 11.5px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #93b4d4;
  }
  .dark-hero-split {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    position: relative;
  }
  .dark-hero-split::after {
    content: '';
    position: absolute;
    left: 50%;
    top: 4px;
    bottom: 4px;
    width: 1px;
    background: rgba(255,255,255,0.12);
  }
  .range-block-label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12.5px;
    font-weight: 650;
    color: #c9dced;
    margin-bottom: 6px;
  }
  .mid-chip {
    background: rgba(95, 160, 245, 0.2);
    border: 1px solid rgba(95, 160, 245, 0.35);
    color: #dbeafe;
    border-radius: 6px;
    padding: 2px 8px;
    font-size: 11px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .mid-chip.amber {
    background: rgba(245, 158, 11, 0.2);
    border-color: rgba(245, 158, 11, 0.38);
    color: #fde68a;
  }
  .dark-big-range {
    font-size: 27px;
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: 1.15;
    color: #ffffff;
    font-variant-numeric: tabular-nums;
    margin-bottom: 14px;
  }
  /* Visual Aligned Range Bullet Track (Same ₱0–₱120M Scale!) */
  .bullet-track {
    position: relative;
    height: 10px;
    background: rgba(255,255,255,0.1);
    border-radius: 999px;
    margin-bottom: 8px;
  }
  .bullet-span {
    position: absolute;
    top: 0;
    bottom: 0;
    border-radius: 999px;
    background: linear-gradient(90deg, rgba(95,160,245,0.55), rgba(95,160,245,0.92));
  }
  .bullet-span.routine {
    background: linear-gradient(90deg, rgba(52,211,153,0.55), rgba(52,211,153,0.92));
  }
  .bullet-dot {
    position: absolute;
    top: 50%;
    width: 11px;
    height: 11px;
    background: #ffffff;
    border: 2px solid #0d2135;
    transform: translate(-50%, -50%) rotate(45deg);
    box-shadow: 0 0 0 2px rgba(255,255,255,0.28);
  }
  .bullet-scale {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    color: #8ca8c4;
  }

  /* Bespoke Track-Record Instrument Card */
  .ring-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-xl);
    padding: 20px 22px;
    box-shadow: var(--shadow-card);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .ring-card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
  }
  .eyebrow {
    font-size: 11px;
    font-weight: 750;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text-muted);
  }
  .ring-main {
    display: flex;
    align-items: center;
    gap: 16px;
    margin: 4px 0 12px;
  }
  .ring-svg { width: 76px; height: 76px; flex-shrink: 0; }
  .ring-stat strong {
    display: block;
    font-size: 30px;
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: 1.05;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }
  .ring-stat span {
    display: block;
    font-size: 12.5px;
    color: var(--text-secondary);
    margin-top: 4px;
    line-height: 1.35;
  }
  .quarter-ticks {
    background: var(--surface-subtle);
    border: 1px solid var(--border-soft);
    border-radius: 10px;
    padding: 9px 11px;
  }
  .tick-bar {
    display: grid;
    grid-template-columns: repeat(11, 1fr);
    gap: 4px;
    margin-bottom: 6px;
  }
  .tick-bar i { height: 7px; border-radius: 3px; background: #16a34a; display: block; }
  .tick-bar i.out { background: #cbd5e1; }
  .tick-labels { display: flex; justify-content: space-between; font-size: 10.5px; color: var(--text-muted); font-weight: 600; }

  /* 2) MONTHLY BESPOKE TIMELINE RIBBON CARD */
  .baseline-ribbon {
    display: grid;
    grid-template-columns: 315px 1fr;
    border-radius: var(--radius-xl);
    overflow: hidden;
    border: 1px solid #c7d6e6;
    box-shadow: var(--shadow-card);
    margin-bottom: 18px;
  }
  .ribbon-anchor {
    background: linear-gradient(145deg, #0d2135 0%, #153250 100%);
    color: #ffffff;
    padding: 20px 22px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .ribbon-anchor .dark-eyebrow { font-size: 10.5px; }
  .ribbon-anchor .anchor-val {
    font-size: 33px;
    font-weight: 800;
    letter-spacing: -0.035em;
    line-height: 1.1;
    margin: 8px 0 6px;
    font-variant-numeric: tabular-nums;
  }
  .ribbon-anchor .anchor-val span { font-size: 14px; font-weight: 600; color: #9ec0e0; }
  .ribbon-anchor p { margin: 0; font-size: 12px; color: #adc6df; line-height: 1.45; }

  .ribbon-steps {
    background: #f5f9fe;
    padding: 18px 20px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .ribbon-steps-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11.5px;
    font-weight: 700;
    color: var(--text-secondary);
    margin-bottom: 12px;
  }
  .step-track {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 10px;
    position: relative;
  }
  .step-node {
    background: #ffffff;
    border: 1px solid var(--border);
    border-radius: 11px;
    padding: 11px 12px;
    position: relative;
  }
  .step-node.recorded {
    border-color: #b7cae0;
    background: #ffffff;
  }
  .step-node.missing {
    background: #edf1f6;
    border: 1.5px dashed #aebdcd;
  }
  .step-node.candidate {
    background: #ffffff;
    border: 1.5px dashed #3b82f6;
    box-shadow: 0 2px 8px rgba(37, 116, 212, 0.07);
  }
  .step-tag {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 10px;
    font-weight: 750;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
    margin-bottom: 5px;
  }
  .step-tag i { width: 6px; height: 6px; border-radius: 50%; display: inline-block; }
  .step-node.recorded .step-tag i { background: var(--navy-900); }
  .step-node.missing .step-tag i { background: #94a3b8; }
  .step-node.candidate .step-tag i { background: var(--blue-500); }
  .step-node.candidate .step-tag { color: var(--blue-600); }
  .step-month { font-size: 12px; font-weight: 700; color: var(--text-primary); }
  .step-amount {
    font-size: 17px;
    font-weight: 800;
    letter-spacing: -0.025em;
    color: var(--text-primary);
    margin-top: 2px;
    font-variant-numeric: tabular-nums;
  }
  .step-node.missing .step-amount { font-size: 13px; font-weight: 700; color: #64748b; margin-top: 5px; }

  /* 3) ROUTINE & LARGE ORDERS ASYMMETRIC INSTRUMENT BOARD */
  .hero-bento-r {
    display: grid;
    grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
    gap: 16px;
    align-items: stretch;
  }
  .split-instrument {
    display: grid;
    grid-template-columns: 1.15fr 1fr;
    border-radius: var(--radius-xl);
    overflow: hidden;
    border: 1px solid #c6d5e5;
    box-shadow: var(--shadow-card);
  }
  .instrument-dark {
    background: linear-gradient(145deg, #0d2135 0%, #153250 100%);
    color: #ffffff;
    padding: 20px 22px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .instrument-light {
    background: #ffffff;
    padding: 20px 22px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .warm-pulse-card {
    background: linear-gradient(155deg, #fffdf7 0%, #fef7e6 100%);
    border: 1px solid #ecd194;
    border-radius: var(--radius-xl);
    padding: 20px 22px;
    box-shadow: var(--shadow-card);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .pulse-cells {
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    gap: 4px;
    margin: 10px 0 8px;
  }
  .pulse-cells i { height: 14px; border-radius: 4px; background: var(--amber-600); display: block; }
  .pulse-cells i.off { background: rgba(194, 114, 19, 0.16); }

  /* General Cards & Charts */
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-xl);
    padding: 20px 22px;
    box-shadow: var(--shadow-card);
  }
  .card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 14px; }
  .card-title { margin: 0; font-size: 17px; font-weight: 750; letter-spacing: -0.02em; color: var(--text-primary); display: flex; align-items: center; gap: 9px; }
  .card-sub { margin: 3px 0 0; font-size: 12.5px; color: var(--text-secondary); }

  .seg-control { display: inline-flex; background: #e8eff6; border: 1px solid #d4e0ec; border-radius: 9px; padding: 3px; gap: 2px; }
  .seg-control button { border: 0; background: transparent; color: var(--text-secondary); font-size: 12px; font-weight: 600; padding: 5px 12px; border-radius: 7px; }
  .seg-control button.active { background: var(--navy-900); color: #ffffff; font-weight: 700; }

  .chart-legend { display: flex; align-items: center; gap: 18px; font-size: 12px; font-weight: 550; color: var(--text-secondary); margin-bottom: 10px; flex-wrap: wrap; }
  .chart-legend span { display: inline-flex; align-items: center; gap: 7px; }
  .swatch-bar { width: 12px; height: 10px; border-radius: 3px; background: var(--navy-900); display: inline-block; }
  .swatch-amber { width: 12px; height: 10px; border-radius: 3px; background: var(--amber-600); display: inline-block; }
  .swatch-range { width: 12px; height: 12px; border-radius: 3px; background: rgba(37, 116, 212, 0.18); border: 1.5px solid var(--blue-500); display: inline-block; }
  .swatch-diamond { width: 9px; height: 9px; transform: rotate(45deg); background: var(--blue-600); display: inline-block; }
  .swatch-line { width: 18px; height: 0; border-top: 2.5px solid var(--navy-900); display: inline-block; }
  .swatch-dashed { width: 18px; height: 0; border-top: 2.5px dashed var(--blue-600); display: inline-block; }
  .swatch-gap { width: 12px; height: 10px; border-radius: 3px; background: #e2e8f0; border: 1px dashed #94a3b8; display: inline-block; }

  .plot-wrap { position: relative; height: 288px; width: 100%; }

  .card-footer {
    margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--border-soft);
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    font-size: 12px; color: var(--text-muted);
  }
  .inline-disclosure { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 650; color: var(--navy-700); }
  .disclosure-bar {
    background: var(--surface); border: 1px solid var(--border); border-radius: 12px;
    padding: 13px 18px; display: flex; align-items: center; justify-content: space-between;
    box-shadow: 0 1px 2px rgba(11, 26, 40, 0.025);
  }
  .disclosure-bar strong { font-size: 13.5px; font-weight: 650; color: var(--text-primary); display: flex; align-items: center; gap: 9px; }
  .disclosure-bar span { font-size: 12px; color: var(--text-muted); }

  /* Lower Bento Modules */
  .split-bento { display: grid; grid-template-columns: minmax(0, 1.82fr) minmax(0, 1fr); gap: 16px; align-items: stretch; }
  .stack-col { display: flex; flex-direction: column; gap: 14px; }

  /* Order Activity Custom Module */
  .activity-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-left: 4px solid var(--blue-600);
    border-radius: var(--radius-xl);
    padding: 18px 22px;
    box-shadow: var(--shadow-card);
  }
  .activity-banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    background: var(--surface-subtle);
    border: 1px solid var(--border-soft);
    border-radius: 12px;
    padding: 13px 16px;
    margin-bottom: 14px;
  }
  .activity-banner .total-grp small { display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-muted); }
  .activity-banner .total-grp strong { display: block; font-size: 23px; font-weight: 800; letter-spacing: -0.025em; color: var(--text-primary); font-variant-numeric: tabular-nums; line-height: 1.2; }
  .activity-banner .acc-pill {
    background: #ffffff; border: 1px solid var(--border); border-radius: 10px;
    padding: 8px 13px; text-align: right;
  }
  .activity-banner .acc-pill small { display: block; font-size: 10.5px; font-weight: 650; color: var(--text-muted); }
  .activity-banner .acc-pill strong { display: block; font-size: 14px; font-weight: 750; color: var(--navy-900); }

  .segment-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .seg-tile {
    background: #ffffff; border: 1px solid var(--border); border-radius: 11px; padding: 11px 13px;
    display: flex; flex-direction: column; gap: 5px;
  }
  .seg-tile-top { display: flex; justify-content: space-between; align-items: center; }
  .seg-tile-top small { font-size: 11px; font-weight: 750; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.03em; }
  .err-tag { font-size: 10.5px; font-weight: 700; padding: 2px 6px; border-radius: 5px; background: #eef4fa; color: var(--navy-700); }
  .err-tag.good { background: var(--green-100); color: var(--green-700); }
  .seg-tile strong { font-size: 16.5px; font-weight: 800; color: var(--text-primary); font-variant-numeric: tabular-nums; }
  .seg-bar { height: 4px; background: #e8eef5; border-radius: 999px; overflow: hidden; }
  .seg-bar i { display: block; height: 100%; background: var(--blue-500); border-radius: 999px; }
  .seg-tile span { font-size: 11px; color: var(--text-muted); }

  /* Distinct Side Reference Tiles */
  .soft-ref-tile {
    background: linear-gradient(160deg, #f6faff 0%, #edf4fc 100%);
    border: 1px solid #c9dcf0;
    border-radius: var(--radius-xl);
    padding: 18px 20px;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .soft-ref-top { display: flex; justify-content: space-between; align-items: flex-start; }
  .corner-arrow {
    width: 30px; height: 30px; border-radius: 8px;
    background: #ffffff; border: 1px solid #c9dcf0;
    display: flex; align-items: center; justify-content: center;
    color: var(--blue-600); font-weight: 800; font-size: 14px;
  }
  .day20-tile {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-xl);
    padding: 16px 18px;
    box-shadow: var(--shadow-card);
    display: flex;
    align-items: flex-start;
    gap: 14px;
  }
  .cal-badge {
    width: 46px;
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid var(--border);
    text-align: center;
    flex-shrink: 0;
    background: #ffffff;
  }
  .cal-badge span { display: block; background: var(--navy-900); color: #ffffff; font-size: 9px; font-weight: 750; letter-spacing: 0.08em; padding: 3px 0; }
  .cal-badge strong { display: block; font-size: 18px; font-weight: 800; color: var(--text-primary); padding: 4px 0; line-height: 1.1; }

  /* Filter Strip (Monthly) */
  .filter-strip {
    background: var(--surface-subtle); border: 1px solid var(--border-soft);
    border-radius: 12px; padding: 12px 14px;
    display: flex; align-items: flex-end; justify-content: space-between; gap: 14px; flex-wrap: wrap;
    margin-bottom: 16px;
  }
  .filter-group { display: flex; flex-direction: column; gap: 5px; }
  .filter-group label { font-size: 10.5px; font-weight: 750; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); }
  .buyer-pills { display: inline-flex; gap: 3px; background: #ffffff; border: 1px solid var(--border); border-radius: 9px; padding: 3px; }
  .buyer-pills span { font-size: 12px; font-weight: 600; padding: 5px 10px; border-radius: 6px; color: var(--text-secondary); }
  .buyer-pills span.active { background: var(--navy-900); color: #ffffff; font-weight: 700; }
  .filter-selects { display: flex; gap: 10px; flex: 1; justify-content: flex-end; }
  .select-pill { background: #ffffff; border: 1px solid var(--border); border-radius: 9px; padding: 7px 11px; font-size: 12.5px; font-weight: 600; color: var(--text-primary); display: inline-flex; align-items: center; justify-content: space-between; gap: 10px; min-width: 168px; }

  /* Bespoke Error Receipt / Range Gauge Side Cards */
  .scorecard-side {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-xl);
    overflow: hidden;
    box-shadow: var(--shadow-card);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .scorecard-band {
    background: #fef8ea;
    border-bottom: 1px solid #f2dca6;
    padding: 13px 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .scorecard-band strong { font-size: 12px; font-weight: 750; letter-spacing: 0.04em; text-transform: uppercase; color: var(--amber-700); }
  .scorecard-band span { font-size: 11.5px; font-weight: 600; color: #8c5a17; }
  .scorecard-body { padding: 18px 20px 20px; flex: 1; display: flex; flex-direction: column; justify-content: space-between; }

  /* ₱100 Split Bill Bar */
  .peso100-box {
    background: var(--surface-subtle);
    border: 1px solid var(--border-soft);
    border-radius: 11px;
    padding: 12px 13px;
    margin: 10px 0 14px;
  }
  .peso100-bar {
    display: flex;
    height: 12px;
    border-radius: 999px;
    overflow: hidden;
    background: #e2e8f0;
    margin: 7px 0 6px;
  }
  .peso100-miss { width: 45.6%; background: linear-gradient(90deg, #d97706, #b45309); }
  .peso100-rest { flex: 1; background: #dbe5f0; }

  .example-box {
    background: #ffffff;
    border: 1px solid var(--border);
    border-radius: 11px;
    padding: 12px 14px;
    margin-bottom: 14px;
  }
  .example-box h4 { margin: 0 0 9px; font-size: 11px; font-weight: 750; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); }
  .mini-bar-pair { display: flex; flex-direction: column; gap: 7px; margin-bottom: 10px; }
  .mini-bar-row { display: grid; grid-template-columns: 66px 1fr 56px; align-items: center; gap: 8px; font-size: 11.5px; }
  .mini-bar-row .track { height: 7px; background: #e6edf4; border-radius: 999px; overflow: hidden; }
  .mini-bar-row .fill-est { height: 100%; background: var(--blue-500); border-radius: 999px; }
  .mini-bar-row .fill-rec { height: 100%; background: var(--navy-900); border-radius: 999px; }
  .ex-row { display: flex; align-items: center; justify-content: space-between; font-size: 12.5px; padding-top: 8px; border-top: 1px solid var(--border-soft); }
  .miss-pill { background: var(--amber-100); color: var(--amber-700); border-radius: 6px; padding: 3px 8px; font-size: 12px; font-weight: 750; }

  /* Open-Ended Government Range Track */
  .open-range-track {
    position: relative;
    display: flex;
    align-items: center;
    margin: 14px 0 8px;
    gap: 6px;
  }
  .open-range-bar {
    flex: 1;
    height: 12px;
    border-radius: 999px 0 0 999px;
    background: linear-gradient(90deg, #fde68a 0%, #d97706 100%);
    position: relative;
  }
  .open-range-tail {
    width: 44px;
    height: 0;
    border-top: 2.5px dashed #c27213;
    position: relative;
  }
  .open-range-tail::after {
    content: '▶';
    position: absolute;
    right: -6px;
    top: -9px;
    font-size: 11px;
    color: #c27213;
  }

  .link-cta { display: inline-flex; align-items: center; gap: 5px; font-size: 12.5px; font-weight: 700; color: var(--blue-600); text-decoration: none; }

  .day20-strip {
    background: var(--surface); border: 1px solid var(--border); border-radius: 14px;
    padding: 13px 18px; display: flex; align-items: center; justify-content: space-between; gap: 14px;
    box-shadow: var(--shadow-card);
  }
  .preview-footer { display: flex; justify-content: space-between; font-size: 11px; color: var(--text-muted); padding: 2px 4px 0; }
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
      <div class="topbar-badge">DESIGN PREVIEW V2 · BESPOKE BENTO</div>
    </header>

    <div class="freshness-bar">
      <div class="freshness-left">
        <span class="status-dot"></span>
        <strong>Sales approved · 2017–2026</strong>
        <span style="color:#94a3b8">•</span>
        <span>Recorded sales through Sep 2026</span>
      </div>
      <div class="freshness-right">▸ Source details</div>
    </div>

    <main class="workspace">
      <section class="page-bar">
        <div>
          <h2>Sales outlook <span class="pill-candidate"><i class="dot"></i>Unpublished candidate</span></h2>
          <p>Revenue planning ranges and six-month baselines · Recorded sales through Sep 2026</p>
        </div>
        <div class="header-actions">
          <button type="button" class="btn"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 17h.01"/></svg>Help</button>
          <button type="button" class="btn btn-primary">Exports &amp; links <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m6 9 6 6 6-6"/></svg></button>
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
        <span>Design preview v2 · Current screenshot &amp; registered figures · Application unchanged pending approval</span>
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
  <section class="hero-bento-q" aria-label="Quarterly outlook hero">
    <!-- Signature Unified Dark Range Console (Shared ₱0–₱120M Scale!) -->
    <article class="dark-hero-card">
      <div class="dark-hero-top">
        <span class="dark-eyebrow">Next Quarter · Oct–Dec 2026</span>
        <span style="display:inline-flex;align-items:center;gap:8px">
          <span style="font-size:11.5px;color:#9ebbd8;font-weight:600">80% planning range · Shared ₱0–₱120M scale</span>
        </span>
      </div>
      <div class="dark-hero-split">
        <div>
          <div class="range-block-label">
            <span>All sales</span>
            <span class="mid-chip">Est. ₱55.6M</span>
          </div>
          <div class="dark-big-range">₱31.7M–₱113.2M</div>
          <div class="bullet-track" title="₱31.7M to ₱113.2M on a ₱0–₱120M scale">
            <div class="bullet-span" style="left:26.4%;width:67.9%"></div>
            <div class="bullet-dot" style="left:46.3%"></div>
          </div>
          <div class="bullet-scale">
            <span>Includes irregular large orders</span>
            <span>₱120M</span>
          </div>
        </div>
        <div style="padding-left:6px">
          <div class="range-block-label">
            <span>Routine sales</span>
            <span class="mid-chip amber">Est. ₱22.3M</span>
          </div>
          <div class="dark-big-range">₱15.6M–₱36.8M</div>
          <div class="bullet-track" title="₱15.6M to ₱36.8M on the same ₱0–₱120M scale">
            <div class="bullet-span routine" style="left:13.0%;width:17.7%"></div>
            <div class="bullet-dot" style="left:18.6%"></div>
          </div>
          <div class="bullet-scale">
            <span>Steady sales · Excludes ₱500k+ orders</span>
            <span>₱120M</span>
          </div>
        </div>
      </div>
    </article>

    <!-- Bespoke Accuracy Instrument Card -->
    <article class="ring-card">
      <div class="ring-card-head">
        <span class="eyebrow">Past Range Accuracy</span>
        <span class="pill-neutral">All sales</span>
      </div>
      <div class="ring-main">
        <svg class="ring-svg" viewBox="0 0 80 80" aria-hidden="true">
          <circle cx="40" cy="40" r="32" fill="none" stroke="#e4ecf4" stroke-width="8"/>
          <circle cx="40" cy="40" r="32" fill="none" stroke="#16a34a" stroke-width="8" stroke-linecap="round"
                  stroke-dasharray="201.06" stroke-dashoffset="54.83" transform="rotate(-90 40 40)"/>
          <text x="40" y="44" text-anchor="middle" font-family="Inter, sans-serif" font-size="16" font-weight="800" fill="#0f2438">73%</text>
        </svg>
        <div class="ring-stat">
          <strong>8 of 11</strong>
          <span>past quarters landed inside this 80% range</span>
        </div>
      </div>
      <div class="quarter-ticks">
        <div class="tick-bar" aria-hidden="true">
          <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i class="out"></i><i class="out"></i><i class="out"></i>
        </div>
        <div class="tick-labels">
          <span>Jan–Mar 2024</span>
          <span>Jul–Sep 2026</span>
        </div>
      </div>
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
    <article class="activity-card">
      <div class="card-head" style="margin-bottom:12px">
        <div>
          <h3 class="card-title">Order activity outlook <span class="pill-planning">Planning figure</span></h3>
          <p class="card-sub">Routine delivery receipts for staffing and delivery planning · Through Sep 2026</p>
        </div>
      </div>
      <div class="activity-banner">
        <div class="total-grp">
          <small>Next quarter · Oct–Dec 2026 (Company routine)</small>
          <strong>278–378 receipts</strong>
        </div>
        <div class="acc-pill">
          <small>2026 quarterly range check</small>
          <strong>2 of 3 inside range</strong>
        </div>
      </div>
      <div class="segment-grid">
        <div class="seg-tile">
          <div class="seg-tile-top"><small>Private</small><span class="err-tag good">9.7% err</span></div>
          <strong>109–158</strong>
          <div class="seg-bar"><i style="width:82%"></i></div>
          <span>Est. 135.5 receipts</span>
        </div>
        <div class="seg-tile">
          <div class="seg-tile-top"><small>Quezon</small><span class="err-tag">15.6% err</span></div>
          <strong>81–125</strong>
          <div class="seg-bar"><i style="width:60%"></i></div>
          <span>Est. 95.5 receipts</span>
        </div>
        <div class="seg-tile">
          <div class="seg-tile-top"><small>Batangas</small><span class="err-tag">18.8% err</span></div>
          <strong>28–60</strong>
          <div class="seg-bar"><i style="width:28%"></i></div>
          <span>Est. 40.0 receipts</span>
        </div>
      </div>
      <div class="card-footer">
        <span class="inline-disclosure">▸ Monthly values &amp; method</span>
        <span class="inline-disclosure">▸ Past error by year</span>
      </div>
    </article>

    <div class="stack-col">
      <article class="soft-ref-tile">
        <div>
          <div class="soft-ref-top">
            <div>
              <span class="eyebrow" style="color:#1d64b8">Monthly Routine Baseline</span>
              <div style="font-size:28px;font-weight:800;letter-spacing:-0.03em;color:#0f2438;margin-top:6px;font-variant-numeric:tabular-nums">₱7.45M <span style="font-size:13px;font-weight:600;color:#486077">/ mo</span></div>
            </div>
            <div class="corner-arrow" aria-hidden="true">↗</div>
          </div>
          <p style="margin:8px 0 0;font-size:12px;color:#486077;line-height:1.45">Six-month routine sales average, excluding ₱500k+ large orders.</p>
        </div>
        <a class="link-cta" style="margin-top:12px" href="#">Open routine &amp; large orders →</a>
      </article>

      <article class="day20-tile">
        <div class="cal-badge" aria-hidden="true">
          <span>DAY</span>
          <strong>20</strong>
        </div>
        <div style="flex:1">
          <strong style="display:block;font-size:14px;color:#0f2438;margin-bottom:2px">Month-end pace check</strong>
          <div style="font-size:12px;font-weight:650;color:#486077">Nov 2026 sales unavailable</div>
          <a class="link-cta" style="margin-top:8px" href="#">See past accuracy →</a>
        </div>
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
    ctx.fillStyle = 'rgba(42, 122, 226, 0.065)';
    ctx.fillRect(boundary, area.top, area.right - boundary, area.bottom - area.top);
    ctx.strokeStyle = '#7ea0bf';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(boundary, area.top); ctx.lineTo(boundary, area.bottom); ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#486077';
    ctx.font = '600 10.5px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Forecast cutoff · Sep ’26', boundary + 8, area.top + 13);

    const yHigh = y.getPixelForValue(high);
    const yLow = y.getPixelForValue(low);
    const bandW = 34;
    ctx.fillStyle = 'rgba(42, 122, 226, 0.16)';
    ctx.beginPath();
    ctx.roundRect(center - bandW / 2, yHigh, bandW, yLow - yHigh, 8);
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
    const { ctx, scales: { x, y } } = chart;
    ctx.save();
    ctx.font = '700 12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f2438';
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
    ctx.font = '600 11px Inter, sans-serif';
    ctx.fillStyle = '#334e68';
    ctx.fillText('High ₱113.2M', center, yHigh - 8);
    ctx.fillText('Low ₱31.7M', center, yLow + 15);

    const pillW = 86, pillH = 24;
    const pillX = center + 14, pillY = yMid - 12;
    ctx.fillStyle = '#0f2438';
    ctx.beginPath(); ctx.roundRect(pillX, pillY, pillW, pillH, 6); ctx.fill();
    ctx.fillStyle = '#ffffff';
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
        type: 'bar', label: 'Recorded sales', data: recorded,
        backgroundColor: '#122f4b', borderRadius: { topLeft: 7, topRight: 7 }, maxBarThickness: 78
      },
      {
        type: 'line', label: 'Candidate estimate', data: [null, null, null, null, mid],
        showLine: false, pointStyle: 'rectRot', pointRadius: 7,
        backgroundColor: '#1d64b8', borderColor: '#ffffff', borderWidth: 2
      }
    ]
  },
  options: {
    responsive: true, maintainAspectRatio: false, animation: false,
    layout: { padding: { top: 20, right: 20 } },
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    scales: {
      x: { grid: { display: false }, border: { color: '#9ab0c5' }, ticks: { color: '#334e68', font: { size: 12, weight: 600 } } },
      y: { beginAtZero: true, max: 140, border: { display: false }, grid: { color: '#e6edf4' }, ticks: { stepSize: 35, callback: v => '₱' + v + 'M', font: { size: 11.5 } } }
    }
  }
});
`

const MONTHLY_BODY = `
  <section class="card">
    <div class="card-head">
      <div>
        <h3 class="card-title">Monthly sales estimates <span class="pill-neutral">Nov 2026–Jan 2027</span></h3>
        <p class="card-sub">Filter buyer or product scope to inspect the six-month baseline</p>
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
          <span class="active">All</span><span>Government</span><span>Private</span><span>Internal</span><span>Unknown</span>
        </div>
      </div>
      <div class="filter-selects">
        <div class="filter-group"><label>Product scope</label><div class="select-pill"><span>All products (₱)</span><span>▾</span></div></div>
        <div class="filter-group"><label>Target measure</label><div class="select-pill"><span>Recorded net sales (₱)</span><span>▾</span></div></div>
        <div class="filter-group"><label>Display window</label><div class="select-pill" style="min-width:142px"><span>Next 3 months</span><span>▾</span></div></div>
      </div>
    </div>

    <!-- Bespoke Unified Baseline Ribbon (Replaces 3 Repetitive Identical Cards!) -->
    <div class="baseline-ribbon">
      <div class="ribbon-anchor">
        <div>
          <span class="dark-eyebrow">Six-Month Baseline · mean_6</span>
          <div class="anchor-val">₱18.52M <span>/ mo</span></div>
        </div>
        <p>Flat reference projected from the latest 6 recorded months through Sep 2026.</p>
      </div>
      <div class="ribbon-steps">
        <div class="ribbon-steps-head">
          <span>MONTH-BY-MONTH TRANSITION</span>
          <span style="color:#667d94;font-weight:600">Missing months stay blank</span>
        </div>
        <div class="step-track">
          <div class="step-node recorded">
            <div class="step-tag"><i></i>Recorded</div>
            <div class="step-month">Sep 2026</div>
            <div class="step-amount">₱26.05M</div>
          </div>
          <div class="step-node missing">
            <div class="step-tag"><i></i>Gap</div>
            <div class="step-month">Oct 2026</div>
            <div class="step-amount">No data</div>
          </div>
          <div class="step-node candidate">
            <div class="step-tag"><i></i>Candidate</div>
            <div class="step-month">Nov 2026</div>
            <div class="step-amount">₱18.52M</div>
          </div>
          <div class="step-node candidate">
            <div class="step-tag"><i></i>Candidate</div>
            <div class="step-month">Dec 2026</div>
            <div class="step-amount">₱18.52M</div>
          </div>
          <div class="step-node candidate">
            <div class="step-tag"><i></i>Candidate</div>
            <div class="step-month">Jan 2027</div>
            <div class="step-amount">₱18.52M</div>
          </div>
        </div>
      </div>
    </div>

    <div class="split-bento">
      <div style="border:1px solid var(--border-soft);border-radius:14px;padding:18px;background:#ffffff">
        <div class="card-head" style="margin-bottom:8px">
          <div>
            <h4 class="card-title" style="font-size:15.5px">Sales by month</h4>
            <p class="card-sub">Recorded history connected on left; Oct stays blank; flat candidate baseline on right</p>
          </div>
        </div>
        <div class="chart-legend">
          <span><i class="swatch-line"></i>Recorded sales</span>
          <span><i class="swatch-gap"></i>No recorded sales (Oct)</span>
          <span><i class="swatch-dashed"></i>Unpublished estimates</span>
        </div>
        <div class="plot-wrap" style="height:262px"><canvas id="monthlyChart"></canvas></div>
        <div class="card-footer">
          <span>Exploratory revenue estimates · Revenue planning only</span>
          <span class="inline-disclosure">▸ Exact values &amp; method</span>
        </div>
      </div>

      <!-- Bespoke Error Scorecard with Visual ₱100 Split Bar -->
      <aside class="scorecard-side">
        <div class="scorecard-band">
          <strong>Past Forecast Error</strong>
          <span>Jul–Sep 2026 · 3 mos</span>
        </div>
        <div class="scorecard-body">
          <div>
            <div style="display:flex;align-items:baseline;gap:10px">
              <strong style="font-size:36px;font-weight:800;letter-spacing:-0.035em;color:#0f2438;font-variant-numeric:tabular-nums;line-height:1">45.6%</strong>
              <span style="font-size:12px;font-weight:600;color:#667d94">sales-weighted error</span>
            </div>

            <div class="peso100-box">
              <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700">
                <span style="color:#924e08">≈ ₱46 miss</span>
                <span style="color:#486077">per ₱100 of sales</span>
              </div>
              <div class="peso100-bar">
                <div class="peso100-miss"></div>
                <div class="peso100-rest"></div>
              </div>
              <div style="font-size:11px;color:#667d94">Visual scale of average miss size across test months</div>
            </div>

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
                <span style="color:#486077">Difference</span>
                <span class="miss-pill">₱13.88M low</span>
              </div>
            </div>
          </div>
          <a class="link-cta" href="#">See past accuracy →</a>
        </div>
      </aside>
    </div>
  </section>

  <section class="day20-strip">
    <div style="display:flex;align-items:center;gap:14px">
      <div class="cal-badge" style="width:40px" aria-hidden="true"><span>DAY</span><strong style="font-size:15px">20</strong></div>
      <div>
        <strong style="display:block;font-size:13.5px;color:#0f2438">Month-end estimate on day 20</strong>
        <span style="display:block;font-size:12px;color:#667d94">November 2026 sales unavailable · Replay shows how day-20 pace estimates compared in closed months</span>
      </div>
    </div>
    <a class="link-cta" href="#">View day-20 results →</a>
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
    const sepX = x.getPixelForValue(5), octX = x.getPixelForValue(6), novX = x.getPixelForValue(7);
    const leftGap = (sepX + octX) / 2, rightGap = (octX + novX) / 2;
    ctx.save();
    ctx.fillStyle = '#edf2f7';
    ctx.fillRect(leftGap, area.top, rightGap - leftGap, area.bottom - area.top);
    ctx.strokeStyle = '#cbd5e1';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(leftGap, area.top); ctx.lineTo(leftGap, area.bottom);
    ctx.moveTo(rightGap, area.top); ctx.lineTo(rightGap, area.bottom);
    ctx.stroke(); ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(42, 122, 226, 0.065)';
    ctx.fillRect(rightGap, area.top, area.right - rightGap, area.bottom - area.top);

    ctx.fillStyle = '#64748b'; ctx.font = '600 11px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('No data', octX, area.top + (area.bottom - area.top) / 2);

    ctx.fillStyle = '#1d64b8'; ctx.font = '600 10.5px Inter, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('Candidate baseline', rightGap + 10, area.top + 15);
    ctx.restore();
  },
  afterDatasetsDraw(chart) {
    const { ctx, scales: { x, y } } = chart;
    ctx.save();
    const sepX = x.getPixelForValue(5), sepY = y.getPixelForValue(26.05);
    ctx.fillStyle = '#0f2438';
    ctx.beginPath(); ctx.roundRect(sepX - 38, sepY - 29, 76, 21, 5); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '700 11px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('₱26.05M', sepX, sepY - 14.5);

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
        label: 'Recorded sales', data: recorded,
        borderColor: '#122f4b', backgroundColor: 'rgba(18, 47, 75, 0.08)',
        borderWidth: 2.5, pointRadius: 4, pointBackgroundColor: '#ffffff',
        pointBorderColor: '#122f4b', pointBorderWidth: 2.2, fill: true, tension: 0.12
      },
      {
        label: 'Unpublished estimates', data: estimates,
        borderColor: '#1d64b8', borderWidth: 2.5, borderDash: [6, 5],
        pointRadius: 4.5, pointBackgroundColor: '#1d64b8', pointBorderColor: '#ffffff',
        pointBorderWidth: 1.5, fill: false, tension: 0
      }
    ]
  },
  options: {
    responsive: true, maintainAspectRatio: false, animation: false,
    layout: { padding: { top: 28, right: 16 } },
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    scales: {
      x: { grid: { display: false }, border: { color: '#9ab0c5' }, ticks: { color: '#334e68', font: { size: 11.5, weight: 600 } } },
      y: { beginAtZero: true, max: 30, border: { display: false }, grid: { color: '#e6edf4' }, ticks: { stepSize: 10, callback: v => '₱' + v + 'M', font: { size: 11.5 } } }
    }
  }
});
`

const ROUTINE_BODY = `
  <!-- Bespoke Asymmetric Routine vs Large-Order Instrument Board -->
  <section class="hero-bento-r" aria-label="Routine and large order summary">
    <article class="split-instrument">
      <div class="instrument-dark">
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px">
            <span class="dark-eyebrow">Routine Estimate</span>
            <span class="pill-candidate-dark">Oct ’26 · Past target</span>
          </div>
          <div style="font-size:34px;font-weight:800;letter-spacing:-0.035em;line-height:1.1;font-variant-numeric:tabular-nums">₱7.45M</div>
          <div style="font-size:13px;font-weight:600;color:#c9dced;margin-top:6px">Excludes ₱500k+ large orders</div>
        </div>
        <div style="font-size:11.5px;color:#8faac6;padding-top:12px;border-top:1px solid rgba(255,255,255,0.1);margin-top:12px">
          Sales through Sep 2026 · Oct actuals unavailable
        </div>
      </div>

      <div class="instrument-light">
        <div style="display:flex;align-items:center;justify-content:space-between">
          <span class="eyebrow">Past Weighted Error</span>
          <span class="pill-neutral">Itemized</span>
        </div>
        <div style="display:flex;align-items:center;gap:14px;margin:10px 0">
          <svg width="62" height="62" viewBox="0 0 64 64" aria-hidden="true" style="flex-shrink:0">
            <circle cx="32" cy="32" r="25" fill="none" stroke="#e6edf4" stroke-width="7"/>
            <circle cx="32" cy="32" r="25" fill="none" stroke="#1d64b8" stroke-width="7" stroke-linecap="round"
                    stroke-dasharray="157.08" stroke-dashoffset="99.43" transform="rotate(-90 32 32)"/>
          </svg>
          <div>
            <strong style="display:block;font-size:28px;font-weight:800;letter-spacing:-0.03em;line-height:1.05;color:#0f2438;font-variant-numeric:tabular-nums">36.7%</strong>
            <span style="display:block;font-size:12px;font-weight:600;color:#486077;margin-top:3px">101 scored months</span>
          </div>
        </div>
        <div style="font-size:11.5px;color:#667d94">Dec 2017–Sep 2026 routine baseline check</div>
      </div>
    </article>

    <article class="warm-pulse-card">
      <div style="display:flex;align-items:center;justify-content:space-between">
        <span class="eyebrow" style="color:#924e08">Large-Order Frequency</span>
        <span style="background:#fef0c7;border:1px solid #f2cb79;color:#924e08;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:700">Since 2020</span>
      </div>
      <div style="display:flex;align-items:baseline;gap:10px;margin-top:8px">
        <strong style="font-size:34px;font-weight:800;letter-spacing:-0.035em;line-height:1;color:#0f2438;font-variant-numeric:tabular-nums">66.7%</strong>
        <span style="font-size:13px;font-weight:700;color:#924e08">2 in 3 months</span>
      </div>
      <div class="pulse-cells" aria-hidden="true">
        <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i class="off"></i><i class="off"></i><i class="off"></i><i class="off"></i>
      </div>
      <div style="font-size:12px;color:#6d4c1d">Share of recorded months with at least one ₱500k+ order</div>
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

    <!-- Bespoke Government Range Card with Open-Ended Arrow Track -->
    <aside class="scorecard-side">
      <div class="scorecard-band">
        <strong>Government Large Orders</strong>
        <span>Oct ’26 · Past target</span>
      </div>
      <div class="scorecard-body">
        <div>
          <div style="font-size:12px;color:#667d94;font-weight:500">Typical range · Through Sep 2026</div>
          <div style="font-size:31px;font-weight:800;letter-spacing:-0.03em;color:#0f2438;margin-top:6px;font-variant-numeric:tabular-nums">₱0–₱6.63M</div>

          <div class="open-range-track" aria-hidden="true">
            <div class="open-range-bar"></div>
            <div class="open-range-tail"></div>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:650;color:#667d94;margin-bottom:16px">
            <span>₱0</span>
            <span style="color:#924e08">₱6.63M (orders can exceed →)</span>
          </div>

          <div class="example-box">
            <h4>Historical occurrence</h4>
            <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:7px">
              <strong style="font-size:17px;color:#0f2438">17 of 24 months</strong>
              <span style="font-size:12px;font-weight:750;color:#924e08">71%</span>
            </div>
            <div style="height:8px;background:#eef2f7;border-radius:999px;overflow:hidden;margin-bottom:7px">
              <div style="width:70.8%;height:100%;background:linear-gradient(90deg,#f59e0b,#c27213);border-radius:999px"></div>
            </div>
            <div style="font-size:11.5px;color:#486077">Had a government large order · Context only, not a cap</div>
          </div>
        </div>
        <a class="link-cta" href="#">Recorded orders &amp; method →</a>
      </div>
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
      ctx.font = '700 12.5px Inter, sans-serif';
      ctx.fillStyle = '#0f2438';
      ctx.fillText('₱' + tot.toFixed(1) + 'M', topBar.x, topBar.y - 9);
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
      { label: 'Recorded routine sales', data: routine, backgroundColor: '#122f4b', stack: 'mix', maxBarThickness: 86, borderRadius: 0 },
      { label: 'Recorded large orders', data: large, backgroundColor: '#c27213', stack: 'mix', maxBarThickness: 86, borderRadius: { topLeft: 8, topRight: 8 } }
    ]
  },
  options: {
    responsive: true, maintainAspectRatio: false, animation: false,
    layout: { padding: { top: 26, right: 12 } },
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    scales: {
      x: { stacked: true, grid: { display: false }, border: { color: '#9ab0c5' }, ticks: { color: '#334e68', font: { size: 12.5, weight: 600 } } },
      y: { stacked: true, beginAtZero: true, max: 80, border: { display: false }, grid: { color: '#e6edf4' }, ticks: { stepSize: 20, callback: v => '₱' + v + 'M', font: { size: 11.5 } } }
    }
  }
});
`

async function main() {
  const fontBase64 = (await fs.readFile(path.join(frontendDir, 'app/fonts/Inter-variable.ttf'))).toString('base64')
  const logoBase64 = (await fs.readFile(path.join(frontendDir, 'public/ms_logo.png'))).toString('base64')
  const chartJs = await fs.readFile(path.join(frontendDir, 'node_modules/chart.js/dist/chart.umd.js'), 'utf8')

  const views = [
    { key: 'quarterly', title: 'Quarterly outlook', file: 'outlook-quarterly-v2.png', body: QUARTERLY_BODY, script: QUARTERLY_SCRIPT },
    { key: 'monthly', title: 'Monthly estimates', file: 'outlook-monthly-v2.png', body: MONTHLY_BODY, script: MONTHLY_SCRIPT },
    { key: 'routine', title: 'Routine & large orders', file: 'outlook-routine-v2.png', body: ROUTINE_BODY, script: ROUTINE_SCRIPT },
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
      await fs.writeFile(path.join(OUTPUT_DIR, `outlook-${v.key}-v2.html`), html, 'utf8')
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
