# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: step3-accessibility-live.spec.ts >> Step 3 expanded research regions and help keyboard behavior
- Location: e2e\step3-accessibility-live.spec.ts:54:1

# Error details

```
Error: products expanded at 1440

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 16

- Array []
+ Array [
+   Object {
+     "id": "role-img-alt",
+     "nodes": Array [
+       Array [
+         "#abcChart",
+       ],
+       Array [
+         "#paretoCurveChart",
+       ],
+       Array [
+         "#productBubbleChart",
+       ],
+     ],
+   },
+ ]
```

```
Error: forecast expanded at 1440

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 13

- Array []
+ Array [
+   Object {
+     "id": "scrollable-region-focusable",
+     "nodes": Array [
+       Array [
+         "div[data-forecast-validation=\"\"] > details[open=\"\"]:nth-child(10) > div",
+       ],
+       Array [
+         "details[open=\"\"]:nth-child(7) > div",
+       ],
+     ],
+   },
+ ]
```

```
Error: expect(locator).toBeFocused() failed

Locator:  getByRole('button', { name: 'Open help', exact: true })
Expected: focused
Received: inactive
Timeout:  5000ms

Call log:
  - Expect "toBeFocused" with timeout 5000ms
  - waiting for getByRole('button', { name: 'Open help', exact: true })
    13 × locator resolved to <button type="button" onclick="openHelp()" aria-label="Open help" class="sidebar-footer-btn">…</button>
       - unexpected value "inactive"

```

```yaml
- button "Open help":
  - img
```

# Test source

```ts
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
  54  | test('Step 3 expanded research regions and help keyboard behavior', async ({ page }, info) => {
  55  |   test.setTimeout(240000)
  56  |   await signInToReadyDashboard(page)
  57  |   await page.emulateMedia({ reducedMotion: 'reduce' })
  58  |   const records: unknown[] = []
  59  |   for (const width of [1440, 824, 390]) {
  60  |     await page.setViewportSize({ width, height: 900 })
  61  |     for (const id of ['products', 'forecast']) {
  62  |       if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  63  |       await page.locator(`[data-dashboard-page="${id}"]`).click()
  64  |       const active = page.locator(`#page-${id}`)
  65  |       const summaries = active.locator('details > summary')
  66  |       let expanded = 0
  67  |       for (const summary of await summaries.all()) {
  68  |         if (await summary.isVisible() && !(await summary.evaluate(s => (s.parentElement as HTMLDetailsElement).open))) {
  69  |           await summary.focus()
  70  |           await summary.press('Enter')
  71  |           await expect(summary.locator('..')).toHaveAttribute('open', '')
  72  |           expanded++
  73  |         }
  74  |       }
  75  |       await page.addScriptTag({ path: path.resolve('node_modules/axe-core/axe.min.js') })
  76  |       const violations = await active.evaluate(async element => {
  77  |         const result = await (window as any).axe.run(element, {
  78  |           runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
  79  |         })
  80  |         return result.violations.map((v: any) => ({ id: v.id, nodes: v.nodes.map((n: any) => n.target) }))
  81  |       })
  82  |       const wrappers = active.locator('.abc-scroll,.tournament-scroll,.regional-php-scroll')
  83  |       for (const wrapper of await wrappers.all()) {
  84  |         await expect(wrapper).toHaveAttribute('role', 'region')
  85  |         await expect(wrapper).toHaveAttribute('aria-label', /.+/)
  86  |         await wrapper.focus()
  87  |         await expect(wrapper).toBeFocused()
  88  |         const before = await wrapper.evaluate(e => e.scrollLeft)
  89  |         await wrapper.press('ArrowRight')
  90  |         const state = await wrapper.evaluate(e => ({ left: e.scrollLeft, width: e.clientWidth, scrollWidth: e.scrollWidth,
  91  |           outline: getComputedStyle(e).outlineStyle }))
  92  |         expect(state.outline).not.toBe('none')
  93  |         if (state.scrollWidth > state.width + 1) await expect.poll(() => wrapper.evaluate(e => e.scrollLeft)).toBeGreaterThan(before)
  94  |       }
  95  |       records.push({ width, id, expanded, regions: await wrappers.count(), violations })
  96  |       await writeFile(info.outputPath('expanded.json'), JSON.stringify(records, null, 2))
  97  |       await page.screenshot({ path: info.outputPath(`${id}-expanded-${width}.png`), fullPage: true, animations: 'disabled' })
  98  |       expect.soft(violations, `${id} expanded at ${width}`).toEqual([])
  99  |     }
  100 |     const opener = page.getByRole('button', { name: 'Open help', exact: true })
  101 |     await opener.focus(); await opener.press('Enter')
  102 |     const dialog = page.getByRole('dialog')
  103 |     await expect(dialog).toBeVisible()
  104 |     await expect(dialog).toHaveAccessibleName(/.+/)
  105 |     for (let i = 0; i < 8; i++) {
  106 |       await page.keyboard.press(i % 2 ? 'Shift+Tab' : 'Tab')
  107 |       expect(await dialog.evaluate(d => d.contains(document.activeElement))).toBe(true)
  108 |     }
  109 |     await page.keyboard.press('Escape')
  110 |     await expect(dialog).not.toBeVisible()
> 111 |     await expect(opener).toBeFocused()
      |                          ^ Error: expect(locator).toBeFocused() failed
  112 |   }
  113 | })
  114 | 
```