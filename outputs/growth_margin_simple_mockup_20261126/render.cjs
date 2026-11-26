const fs = require('node:fs/promises')
const path = require('node:path')
const { createRequire } = require('node:module')
const req = createRequire(path.resolve('package.json'))
const { chromium } = req('@playwright/test')

async function main() {
  const output = path.resolve('../outputs/growth_margin_simple_mockup_20261126')
  const font = (await fs.readFile('app/fonts/Inter-variable.ttf')).toString('base64')
  const chartJs = await fs.readFile('node_modules/chart.js/dist/chart.umd.js', 'utf8')
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>MedShield · Growth & margin design preview</title><style>
  @font-face{font-family:Inter;src:url(data:font/ttf;base64,${font});font-weight:100 900}
  *{box-sizing:border-box}body{margin:0;background:#dbe6ee;color:#0f2a44;font:14px/1.5 Inter,Arial,sans-serif}button,summary{font:inherit}button{cursor:pointer}#preview{width:1180px;padding:24px 26px 22px;margin:0 auto}
  .brand{display:flex;align-items:center;justify-content:space-between;margin:0 0 18px;color:#315472}.brand strong{font-size:20px;color:#102e48}.brand span{margin-left:12px}.brand small{font-size:11px;letter-spacing:.055em;color:#60758c}
  .header,.card,.nav,.more{background:white;border:1px solid #c8d7e5;border-radius:10px}.header{display:flex;justify-content:space-between;align-items:center;padding:17px 20px;margin-bottom:16px}.header h1{font-size:23px;line-height:1.3;margin:0 0 4px;letter-spacing:-.03em}.header p{margin:0;color:#526c85;font-size:13px}.actions{display:flex;align-items:center;gap:9px}.button{min-height:39px;border:1px solid #9eb9d4;border-radius:6px;padding:7px 14px;background:#fff;color:#174572;font-size:13px;font-weight:600}.button.solid{background:#174572;border-color:#174572;color:#fff}.chip{background:#edf3fa;border-radius:5px;padding:4px 9px;color:#315a80;font-size:11px;font-weight:600;margin-right:5px}
  .nav{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;padding:5px;margin:0 0 20px;background:#eaf3f8}.nav button{min-height:38px;border:0;border-radius:5px;color:#224963;background:transparent;font-size:12px;font-weight:500}.nav .active{background:#203e61;color:#fff;font-weight:700}
  .context{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}.context h2{font-size:14px;margin:0;font-weight:700}.context p{margin:0;color:#526c85;font-size:12px}.context strong{font-weight:600;color:#244968}
  .kpis{display:grid;grid-template-columns:1fr 1fr 1.2fr;gap:16px;margin-bottom:18px}.kpi{padding:18px 20px;min-height:150px}.kpi .label{font-size:13px;font-weight:600;color:#3d5b77;margin-bottom:6px}.kpi .number{font-size:32px;font-weight:750;letter-spacing:-.03em;line-height:1.2;margin-bottom:8px;font-variant-numeric:tabular-nums}.positive{color:#187a55}.kpi p{font-size:12px;color:#526c85;margin:0;line-height:1.5}.kpi .plain{font-size:14px;color:#173f5e;font-weight:600;margin-bottom:4px}.kpi .foot{font-size:11px;color:#60758c}
  .charts{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:18px}.chart-card{padding:20px 20px 15px;min-width:0}.chart-card h2{margin:0 0 5px;font-size:17px;line-height:1.3;letter-spacing:-.015em}.chart-card .sub{font-size:12px;color:#526c85;margin:0}.chart-header{min-height:53px}.legend{display:flex;gap:17px;height:31px;align-items:center;font-size:11px;color:#31516e}.legend span{display:inline-flex;align-items:center;gap:6px}.swatch{width:9px;height:9px;border-radius:2px;background:#2f6db5}.swatch.red{background:#b4462f}.legend .line{width:20px;height:0;border-top:2px solid #2f6db5}.plot{position:relative;height:258px}.chart-caption{border-top:1px solid #e0e8f0;padding-top:10px;margin:12px 0 0;color:#526c85;font-size:11px;line-height:1.5}.chart-caption strong{color:#31516e;font-weight:600}
  .more{padding:0 18px;margin-bottom:12px}.more summary{list-style:none;min-height:59px;display:flex;align-items:center;justify-content:space-between;gap:14px;cursor:pointer}.more summary::-webkit-details-marker{display:none}.more summary>span{font-size:14px;font-weight:600}.more small{font-size:12px;font-weight:400;color:#60758c;margin-left:8px}.more .arrow{color:#42678a;font-size:18px}.more p{margin:0 0 16px;color:#526c85}.bottom{display:flex;justify-content:space-between;align-items:center;color:#60758c;font-size:11px;margin:16px 0 0}.interval{display:flex;align-items:center;gap:10px}.interval span{font-weight:600;color:#3e5b76}.seg{display:flex;padding:3px;gap:3px;background:#e3e9f1;border-radius:7px}.seg button{font-size:12px;border:0;background:transparent;padding:6px 12px;border-radius:5px;color:#526c85}.seg .selected{background:#0f2a44;color:white;font-weight:700}
  </style></head><body><main id="preview">
  <div class="brand"><div><strong>MedShield</strong><span>/ Sales Analysis</span></div><small>DESIGN PREVIEW · ILLUSTRATIVE FIGURES</small></div>
  <header class="header"><div><h1>Growth & margin</h1><p>History shown: Jan 2017–Sep 2026</p></div><div class="actions"><span class="chip">Design preview</span><button class="button">Filters</button><button class="button solid">Exports⌄</button></div></header>
  <nav class="nav" aria-label="Sales analysis tabs"><button>Sales trend</button><button class="active">Growth & margin</button><button>Seasonality</button><button>Disease & weather</button><button>Investigate changes</button><button>Territory baseline</button></nav>
  <div class="context"><div><h2>Latest comparison</h2><p><strong>Jan–Sep 2026</strong> compared with Jan–Sep 2025 · 9 matching months</p></div><div class="interval"><span>View</span><div class="seg"><button class="selected">Yearly</button><button>Monthly</button></div></div></div>
  <section class="kpis" aria-label="Latest period summary">
    <div class="card kpi"><div class="label">Net sales</div><div class="number">₱140.20M</div><p>Jan–Sep 2026</p><p class="foot">Recorded sales after discounts</p></div>
    <div class="card kpi"><div class="label">Sales growth</div><div class="number positive">+117.4%</div><p class="plain positive">+₱75.70M in sales</p><p>Compared with the same 9 months in 2025</p></div>
    <div class="card kpi"><div class="label">Gross margin</div><div class="number">50.1%</div><p class="plain">About ₱50 left from each ₱100 of sales*</p><p class="foot">*Sales with usable cost records. Before operating expenses.</p></div>
  </section>
  <section class="charts" aria-label="Sales growth and gross margin history">
    <article class="card chart-card"><div class="chart-header"><h2>Are sales growing?</h2><p class="sub">Change from the same recorded months last year</p></div><div class="legend"><span><i class="swatch"></i>Higher sales</span><span><i class="swatch red"></i>Lower sales</span></div><div class="plot"><canvas id="growth" aria-label="Illustrative yearly change in net sales"></canvas></div><p class="chart-caption"><strong>2026:</strong> January–September compared with January–September 2025.</p></article>
    <article class="card chart-card"><div class="chart-header"><h2>What is left after product costs?</h2><p class="sub">Gross margin (%) · Before operating expenses</p></div><div class="legend"><span><i class="line"></i>Gross margin</span></div><div class="plot"><canvas id="margin" aria-label="Illustrative gross margin history"></canvas></div><p class="chart-caption">Uses each year’s recorded sales with usable costs. <strong>2026 covers Jan–Sep only.</strong></p></article>
  </section>
  <details class="more"><summary><span>What changed in margins?<small>Buyer groups and product types</small></span><span class="arrow">›</span></summary><p>Detailed comparisons, mapping status and source notes would remain here.</p></details>
  <details class="more"><summary><span>Where did sales growth come from?<small>Orders and product contributions</small></span><span class="arrow">›</span></summary><p>Recorded order and product contributions would remain here, with their own dates and coverage.</p></details>
  <details class="more"><summary><span>Definitions, exact values & source notes</span><span class="arrow">›</span></summary><p>Exact values, calculation definitions, coverage and source-specific exports would remain accessible.</p></details>
  <footer class="bottom"><span>Design preview only · Illustrative figures · The app is unchanged</span><span>₱ = Philippine pesos · M = million</span></footer>
  </main><script>${chartJs}</script><script>
  Chart.defaults.font.family='Inter';Chart.defaults.color='#52637a';
  const labels=['2017','2018','2019','2020','2021','2022','2023','2024','2025',['2026','Jan–Sep']];
  const growth=[null,19,20,-21,24,-15,0.5,-34,59,75.7];
  const margin=[68.5,63,70.5,70.3,64.7,66.7,55.4,56.1,48.9,50.1];
  const grid='#e5ecf3',navy='#0f2a44',blue='#2f6db5';
  const base={responsive:true,maintainAspectRatio:false,animation:false,layout:{padding:{top:25,right:3}},plugins:{legend:{display:false},tooltip:{enabled:false}},scales:{x:{grid:{display:false},border:{color:'#73859a'},ticks:{color:'#52637a',font:{size:10.5},maxRotation:0,autoSkip:false}},y:{grid:{color:ctx=>ctx.tick.value===0?'#71849a':grid,lineWidth:ctx=>ctx.tick.value===0?1.4:1},border:{display:false},ticks:{font:{size:11},maxTicksLimit:5}}}};
  const lastLabel=(text,color)=>({id:'lastLabel',afterDatasetsDraw(chart){const item=chart.getDatasetMeta(0).data[9];if(!item)return;const ctx=chart.ctx;ctx.save();ctx.font='700 12px Inter';ctx.textAlign='right';ctx.fillStyle=color;ctx.fillText(text,Math.min(item.x+20,chart.chartArea.right),item.y-13);ctx.restore()}});
    const growthOptions={...base,scales:{x:base.scales.x,y:{...base.scales.y,min:-50,max:100,ticks:{...base.scales.y.ticks,stepSize:50,callback:v=>v===0?'₱0':(v<0?'−':'')+'₱'+Math.abs(v)+'M'}}}};
    new Chart(document.getElementById('growth'),{type:'bar',data:{labels,datasets:[{data:growth,backgroundColor:growth.map(v=>v<0?'#b4462f':blue),borderRadius:3,maxBarThickness:29}]},options:growthOptions,plugins:[lastLabel('+₱75.70M',navy)]});
    const marginOptions={...base,scales:{x:base.scales.x,y:{...base.scales.y,min:0,max:100,ticks:{...base.scales.y.ticks,stepSize:25,callback:v=>v+'%'}}}};
    new Chart(document.getElementById('margin'),{type:'line',data:{labels,datasets:[{data:margin,borderColor:blue,backgroundColor:blue,borderWidth:2.5,pointRadius:3.5,pointHoverRadius:3.5,tension:0,fill:false}]},options:marginOptions,plugins:[lastLabel('50.1%',navy)]});
  </script></body></html>`
  await fs.writeFile(path.join(output, 'growth-margin-preview.html'), html, 'utf8')
  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1180, height: 1100 }, deviceScaleFactor: 1.5 })
    const errors = []; page.on('pageerror', error => errors.push(error.message))
    await page.setContent(html)
    await page.evaluate(async () => { await document.fonts.ready; ['growth', 'margin'].forEach(id => window.Chart.getChart(id).update('none')) })
    await page.screenshot({ path: path.join(output, 'growth-margin-simple-mockup.png'), fullPage: true })
    if (errors.length) throw new Error(errors.join('\n'))
    console.log(path.join(output, 'growth-margin-simple-mockup.png'))
  } finally { await browser.close() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
