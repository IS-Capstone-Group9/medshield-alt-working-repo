import {test, expect} from '@playwright/test'
import {readFileSync, writeFileSync} from 'node:fs'
import path from 'node:path'
import {createRequire} from 'node:module'
import {mountDashboardHarness} from './helpers/dashboard-harness'
const {transformSync}=createRequire(path.resolve('../backend/package.json'))('esbuild')
const source=readFileSync(path.resolve('e2e/inventory-category-boards.spec.ts'),'utf8')
const fixtures=new Function(transformSync(source.slice(source.indexOf('const CATEGORY_PAYLOAD'),source.indexOf("test('Inventory" )).replace('const CATEGORY_PAYLOAD','var CATEGORY_PAYLOAD').replace('const LARGE_ORDER_PAYLOAD','var LARGE_ORDER_PAYLOAD'),{loader:'ts'}).code+';return {CATEGORY_PAYLOAD,LARGE_ORDER_PAYLOAD}')()
const out=path.resolve('../outputs/dashboard_manager_review_20261205')
test('same-input manager evidence: trend and inventory',async({page})=>{
  await page.setViewportSize({width:1440,height:1000})
  await mountDashboardHarness(page,{'/api/sales/business-category-analytics':fixtures.CATEGORY_PAYLOAD,'/api/sales/large-order-products':fixtures.LARGE_ORDER_PAYLOAD})
  await expect(page.locator('#ovmChart')).toBeVisible()
  await page.locator('#ovmPerformance').screenshot({path:path.join(out,`${process.env.REVIEW_PHASE??'after'}-performance.png`)})
  await page.locator('[data-dashboard-page="inventory"]').click()
  await expect(page.locator('#gv2PosBoard')).toBeVisible()
  await page.locator('#bizCategoryPosturePanel').screenshot({path:path.join(out,`${process.env.REVIEW_PHASE??'after'}-inventory-categories.png`)})
  await page.locator('#largeOrderProducts').screenshot({path:path.join(out,`${process.env.REVIEW_PHASE??'after'}-large-orders.png`)})
  writeFileSync(path.join(out,'inventory-fixture.json'),JSON.stringify(fixtures,null,2))
})
