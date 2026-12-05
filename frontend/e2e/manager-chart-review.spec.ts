import {test, expect} from '@playwright/test'
import {mkdirSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {mountDashboardHarness} from './helpers/dashboard-harness'

const out = path.resolve('../outputs/dashboard_manager_review_20261205')
test('manager review: page and tab inventory with reproducible screenshots', async ({page}) => {
  test.setTimeout(120000)
  mkdirSync(out, {recursive: true})
  await page.setViewportSize({width:1440, height:1000})
  await mountDashboardHarness(page)
  const inventory: unknown[] = []
  const nav = await page.locator('.nav-item[data-dashboard-page]').evaluateAll(nodes => nodes.map(n => ({id:n.getAttribute('data-dashboard-page')!, name:n.textContent?.trim()})))
  for (const item of nav) {
    await page.locator(`.nav-item[data-dashboard-page="${item.id}"]`).click()
    const host = page.locator(`#page-${item.id}`)
    await expect(host).toBeVisible()
    const tabs = await host.locator('[role="tab"],button[data-overview-tab-button]').evaluateAll(nodes => nodes.filter(n => n.getClientRects().length).map(n => ({id:n.id || n.getAttribute('data-overview-tab-button') || '', overview:n.getAttribute('data-overview-tab-button'), text:n.textContent?.trim()})))
    const inspect = async (tab: string) => {
      inventory.push(await host.evaluate((p, context) => ({...context,
        headings:[...p.querySelectorAll('h2,h3')].filter(n=>n.getClientRects().length).map(n=>n.textContent?.trim()),
        charts:[...p.querySelectorAll('canvas[role="img"],canvas[id]')].map(n=>({id:n.id, label:n.getAttribute('aria-label'), visible:!!n.getClientRects().length})),
        statuses:[...p.querySelectorAll('[role="status"]')].filter(n=>n.getClientRects().length).map(n=>n.textContent?.trim()),
      }), {page:item.id, tab}))
    }
    await inspect('default')
    for (const tab of tabs) {
      if (!tab.id) continue
      await page.locator(tab.overview ? `[data-overview-tab-button="${tab.overview}"]` : `[id="${tab.id}"]`).click()
      await inspect(tab.text ?? tab.id)
      await host.screenshot({path:path.join(out,`${process.env.REVIEW_PHASE ?? 'after'}-${item.id}-${tab.id}.png`)})
    }
    if (['overview','products','revenue','territory','inventory','seasonal-outlook','forecast','data','sales-data','weather-validation'].includes(item.id)) {
      await page.screenshot({path:path.join(out,`${process.env.REVIEW_PHASE ?? 'after'}-${item.id}.png`),fullPage:true})
    }
  }
  writeFileSync(path.join(out,`${process.env.REVIEW_PHASE ?? 'after'}-inventory.json`),JSON.stringify(inventory,null,2))
})
