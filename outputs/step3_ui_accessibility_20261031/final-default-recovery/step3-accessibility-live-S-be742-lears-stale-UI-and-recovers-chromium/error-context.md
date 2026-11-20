# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: step3-accessibility-live.spec.ts >> Step 3 source 503 clears stale UI and recovers
- Location: e2e\step3-accessibility-live.spec.ts:55:3

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  locator('.medshield-root')
Expected: "unavailable"
Received: "ready"
Timeout:  90000ms

Call log:
  - Expect "toHaveAttribute" with timeout 90000ms
  - waiting for locator('.medshield-root')
    3 × locator resolved to <div aria-busy="true" class="medshield-root" data-source-state="loading" data-enhancements-installed="true">…</div>
      - unexpected value "loading"
    169 × locator resolved to <div class="medshield-root" data-source-state="ready" data-enhancements-installed="true" data-financial-publication="candidate" data-analytical-scope="itemized_product_sales">…</div>
        - unexpected value "ready"

```

```yaml
- complementary:
  - img "MedShield logo"
  - text: MedShield Pharma Corp.
  - navigation
  - group "Signed-in MedShield account": Workspace access Admin admin@medshield.com
  - button "Open help"
  - button "Log Out"
  - text: v2.5 Enterprise Decision Support
- main:
  - button "Collapse navigation" [expanded]
  - text: Recorded sales overview Sales, profit and coverage Exclude Contracts · 2017–2026 · Approval pending
  - group: Source details
  - heading "Recorded sales overview" [level=1]
  - region "Analysis filters"
  - text: "Financial scope: Exclude Contracts"
  - button "Investigate recorded sales for selected dates"
  - complementary "Evidence and publication status"
  - text: Itemized net sales ₱638,015,352 Gross profit ₱334,666,272 Latest-year sales growth +117.4% Sales record coverage 107/117 Sales performance DATABRICKS GOLD · CANDIDATE All Time · 2017–2026 YTD · Yearly Yearly Detail Show
  - combobox "Show"
  - article "All sectors"
  - group: How to read this graph
  - group: Data coverage and comparison notes
  - heading "Itemized sales · Which sector contributed most to the 2026 change?" [level=2]
  - status: All · selected detail; table includes All sectors · 2026-01-01 – 2026-09-30 vs 2025-01-01 – 2025-09-30 · 9/9 matched recorded months. Candidate; mapping review pending.
  - paragraph: "The largest sector change was Government: +₱48.09M. Named-sector increases and decreases are shown below."
  - text: NET SALES CHANGE · ALL SECTORS
  - strong: +₱75.7M
  - text: ₱64,499,873.14 → ₱140,199,402.67
  - heading "What added to or reduced the change?" [level=3]
  - paragraph: "Left of zero: decrease · Right of zero: increase. Select a sector to investigate."
  - group "Sector contributions to net sales change, in Philippine pesos"
  - paragraph: Shares use the signed net change, so they can exceed 100% or be negative when sectors offset one another. No eligible records means accounting absence, not zero demand.
  - group: View sales, margins and source details
  - button "Export contribution CSV"
  - group: How this comparison works
  - region "Observed sales patterns and coverage"
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test'
  2   | import { writeFile } from 'node:fs/promises'
  3   | import path from 'node:path'
  4   | import { signInToReadyDashboard, waitForReadyDashboard } from './helpers/dashboard'
  5   | 
  6   | // Real local frontend/gateway/Gold. axe checks supplement visual and human AT review.
  7   | test('Step 3 current nine-page responsive accessibility audit', async ({ page }, info) => {
  8   |   test.setTimeout(360000)
  9   |   const errors: string[] = []
  10  |   page.on('pageerror', error => errors.push(error.message))
  11  |   await signInToReadyDashboard(page)
  12  |   await page.emulateMedia({ reducedMotion: 'reduce' })
  13  |   const records: unknown[] = []
  14  |   const ids = ['overview', 'revenue', 'products', 'territory', 'forecast', 'inventory', 'data', 'salesdata', 'weather']
  15  |   const actualIds = await page.locator('[data-dashboard-page]').evaluateAll(nodes => nodes.map(n => n.getAttribute('data-dashboard-page')))
  16  |   // Discover appended ledger/weather IDs from actual markup; never silently omit a page.
  17  |   expect(actualIds.length).toBe(9)
  18  |   expect(actualIds.slice(0, 7)).toEqual(ids.slice(0, 7))
  19  |   for (const width of [1440, 824, 390]) {
  20  |     await page.setViewportSize({ width, height: width === 1440 ? 900 : 1024 })
  21  |     for (const id of actualIds) {
  22  |       const nav = page.locator(`[data-dashboard-page="${id}"]`)
  23  |       if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') {
  24  |         await page.locator('.nav-toggle').click()
  25  |       }
  26  |       await nav.focus()
  27  |       await nav.press('Enter')
  28  |       await expect(page.locator('.page.active')).toHaveAttribute('id', `page-${id}`)
  29  |       await expect(nav).toHaveAttribute('aria-current', 'page')
  30  |       if (width <= 1024) await expect(page.locator('.sidebar')).toHaveAttribute('inert', '')
  31  |       await page.addScriptTag({ path: path.resolve('node_modules/axe-core/axe.min.js') })
  32  |       const audit = await page.evaluate(async () => {
  33  |         const result = await (window as any).axe.run('.medshield-root', {
  34  |           runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
  35  |         })
  36  |         return {
  37  |           violations: result.violations.map((v: any) => ({ id: v.id, impact: v.impact,
  38  |             help: v.help, nodes: v.nodes.map((n: any) => ({ target: n.target, summary: n.failureSummary })) })),
  39  |           incomplete: result.incomplete.map((v: any) => ({ id: v.id, nodes: v.nodes.length })),
  40  |           passes: result.passes.length,
  41  |         }
  42  |       })
  43  |       const geometry = await page.evaluate(() => ({ width: innerWidth, documentWidth: document.documentElement.scrollWidth }))
  44  |       records.push({ id, width, geometry, ...audit })
  45  |       await writeFile(info.outputPath('audit.json'), JSON.stringify({ records, errors }, null, 2))
  46  |       await page.screenshot({ path: info.outputPath(`${id}-${width}.png`), fullPage: true, animations: 'disabled' })
  47  |       expect.soft(geometry.documentWidth, `${id} document overflow at ${width}`).toBeLessThanOrEqual(width + 1)
  48  |       expect.soft(audit.violations, `${id} automated WCAG violations at ${width}`).toEqual([])
  49  |     }
  50  |   }
  51  |   expect(errors).toEqual([])
  52  | })
  53  | 
  54  | for (const failure of ['503', 'network'] as const) {
  55  |   test(`Step 3 source ${failure} clears stale UI and recovers`, async ({ page }, info) => {
  56  |     test.setTimeout(150000)
  57  |     await signInToReadyDashboard(page)
  58  |     await expect(page.locator('canvas').first()).toBeAttached()
  59  |     let intercepted = 0
  60  |     await page.route('**/api/monthly*', route => {
  61  |       intercepted++
  62  |       return failure === '503'
  63  |         ? route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"Browser-only QA simulation"}' })
  64  |         : route.abort('failed')
  65  |     })
  66  |     await page.reload()
> 67  |     await expect(page.locator('.medshield-root')).toHaveAttribute('data-source-state', 'unavailable', { timeout: 90000 })
      |                                                   ^ Error: expect(locator).toHaveAttribute(expected) failed
  68  |     const alert = page.locator('.medshield-root [role="alert"]')
  69  |     await expect(alert).toContainText('Databricks data is unavailable')
  70  |     await expect(page.locator('canvas, #planExport, #researchExport')).toHaveCount(0)
  71  |     expect(intercepted).toBeGreaterThan(0)
  72  |     await alert.screenshot({ path: info.outputPath('unavailable.png') })
  73  |     await page.unroute('**/api/monthly*')
  74  |     await page.reload()
  75  |     await waitForReadyDashboard(page)
  76  |     await expect(page.locator('canvas').first()).toBeAttached()
  77  |     await expect(page.locator('.medshield-root [role="alert"]')).toHaveCount(0)
  78  |     await writeFile(info.outputPath('recovery.json'), JSON.stringify({ failure, intercepted,
  79  |       stale_analytics_removed: true, ready_after_override_removed: true,
  80  |       real_warehouse_outage: false, hosted_or_disaster_recovery_verified: false }, null, 2))
  81  |   })
  82  | }
  83  | 
  84  | test('Step 3 blank Planning expanded fields retain names and keyboard access', async ({ page }, info) => {
  85  |   test.setTimeout(180000)
  86  |   page.setDefaultTimeout(15000)
  87  |   await signInToReadyDashboard(page)
  88  |   await page.locator('[data-dashboard-page="inventory"]').click()
  89  |   await page.selectOption('#planTerritory', 'all')
  90  |   await expect.poll(() => page.locator('#planInputs input').count(), { timeout: 90000 }).toBeGreaterThan(0)
  91  |   const records: unknown[] = []
  92  |   for (const width of [1440, 824, 390]) {
  93  |     await page.setViewportSize({ width, height: 900 })
  94  |     const active = page.locator('#page-inventory')
  95  |     let opened = 0
  96  |     while (await active.locator('details:not([open]) > summary:visible').count()) {
  97  |       expect(opened).toBeLessThan(100)
  98  |       await active.locator('details:not([open]) > summary:visible').first().press('Enter')
  99  |       opened++
  100 |     }
  101 |     const inputs = page.locator('#planInputs input')
  102 |     expect(await inputs.evaluateAll(nodes => nodes.every(n => (n as HTMLInputElement).value === ''))).toBe(true)
  103 |     await expect(page.locator('#planAcknowledged')).not.toBeChecked()
  104 |     await expect(page.locator('#planExport')).toBeDisabled()
  105 |     await page.addScriptTag({ path: path.resolve('node_modules/axe-core/axe.min.js') })
  106 |     const violations = await active.evaluate(async element => {
  107 |       const result = await (window as any).axe.run(element, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })
  108 |       return result.violations.map((v: any) => ({ id: v.id, nodes: v.nodes.map((n: any) => ({ target: n.target, html: n.html })) }))
  109 |     })
  110 |     await inputs.first().focus()
  111 |     for (let step = 0; step < 20; step++) {
  112 |       expect(await page.evaluate(() => !!document.activeElement?.closest('#page-inventory') && !document.activeElement?.closest('[inert]'))).toBe(true)
  113 |       await page.keyboard.press('Tab')
  114 |     }
  115 |     records.push({ width, opened, blank_inputs: await inputs.count(), focus_steps: 20, violations })
  116 |     await writeFile(info.outputPath('planning.json'), JSON.stringify(records, null, 2))
  117 |     await page.screenshot({ path: info.outputPath(`planning-expanded-${width}.png`), animations: 'disabled' })
  118 |     expect.soft(violations, `Planning expanded at ${width}`).toEqual([])
  119 |   }
  120 | })
  121 | 
  122 | test('Step 3 expanded research regions and help keyboard behavior', async ({ page }, info) => {
  123 |   test.setTimeout(240000)
  124 |   page.setDefaultTimeout(15000)
  125 |   await signInToReadyDashboard(page)
  126 |   await page.emulateMedia({ reducedMotion: 'reduce' })
  127 |   const records: unknown[] = []
  128 |   for (const width of [1440, 824, 390]) {
  129 |     await page.setViewportSize({ width, height: 900 })
  130 |     await expect(page.locator('body')).toHaveAttribute('data-nav-state', width <= 1024 ? 'hidden' : 'expanded')
  131 |     for (const id of ['products', 'forecast']) {
  132 |       if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  133 |       await page.locator(`[data-dashboard-page="${id}"]`).click()
  134 |       const active = page.locator(`#page-${id}`)
  135 |       let expanded = 0
  136 |       // Responsive rendering can replace evidence rows; rediscover each summary.
  137 |       while (await active.locator('details:not([open]) > summary:visible').count()) {
  138 |         expect(expanded, 'bounded expansion must finish').toBeLessThan(100)
  139 |         await active.locator('details:not([open]) > summary:visible').first().press('Enter')
  140 |         expanded++
  141 |       }
  142 |       await page.addScriptTag({ path: path.resolve('node_modules/axe-core/axe.min.js') })
  143 |       const violations = await active.evaluate(async element => {
  144 |         const result = await (window as any).axe.run(element, {
  145 |           runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
  146 |         })
  147 |         return result.violations.map((v: any) => ({ id: v.id, nodes: v.nodes.map((n: any) => ({ target: n.target, html: n.html, summary: n.failureSummary })) }))
  148 |       })
  149 |       const wrappers = active.locator('.abc-scroll,.tournament-scroll,.regional-php-scroll')
  150 |       for (const wrapper of await wrappers.all()) {
  151 |         await expect(wrapper).toHaveAttribute('role', 'region')
  152 |         await expect(wrapper).toHaveAttribute('aria-label', /.+/)
  153 |         await wrapper.focus()
  154 |         await expect(wrapper).toBeFocused()
  155 |         const before = await wrapper.evaluate(e => e.scrollLeft)
  156 |         await wrapper.press('ArrowRight')
  157 |         const state = await wrapper.evaluate(e => ({ left: e.scrollLeft, width: e.clientWidth, scrollWidth: e.scrollWidth,
  158 |           outline: getComputedStyle(e).outlineStyle }))
  159 |         expect(state.outline).not.toBe('none')
  160 |         if (state.scrollWidth > state.width + 1) await expect.poll(() => wrapper.evaluate(e => e.scrollLeft)).toBeGreaterThan(before)
  161 |       }
  162 |       records.push({ width, id, expanded, regions: await wrappers.count(), violations })
  163 |       await writeFile(info.outputPath('expanded.json'), JSON.stringify(records, null, 2))
  164 |       await page.screenshot({ path: info.outputPath(`${id}-expanded-${width}.png`), fullPage: true, animations: 'disabled' })
  165 |       expect.soft(violations, `${id} expanded at ${width}`).toEqual([])
  166 |     }
  167 |     if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
```