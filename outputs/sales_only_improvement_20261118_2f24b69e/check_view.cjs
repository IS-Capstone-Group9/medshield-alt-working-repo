const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');
const {chromium} = require(path.resolve(__dirname, '../../frontend/node_modules/@playwright/test'));

(async () => {
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'view-data.json'), 'utf8'));
  const browser = await chromium.launch({headless: true});
  try {
    const page = await browser.newPage({viewport: {width: 1000, height: 850}});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(pathToFileURL(path.join(__dirname, 'view-preview.html')).href);
    const frame = page.frameLocator('iframe');
    await frame.locator('#adaptation-selected tr').first().waitFor();
    assert.equal(await frame.locator('#adaptation-selected tr').count(), 5);
    assert.equal(await frame.locator('#adaptation-all tr').count(), 10);
    assert.equal(await frame.locator('#adaptation-months tr').count(), 33);
    assert.equal(await frame.locator('#adaptation-method').inputValue(), 'local_ridge_100');
    await page.screenshot({path: path.join(__dirname, 'view-desktop.png'), fullPage: true});
    await frame.locator('summary').nth(1).click();
    await frame.locator('#adaptation-method').selectOption('ses_0.2');
    const first = data.configurations.find(c => c.id === 'ses_0.2').predictions[0];
    const display = await frame.locator('#adaptation-months tr').first().locator('td').nth(3).innerText();
    assert.equal(display, new Intl.NumberFormat('en-PH', {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(first));
    const status = await frame.locator('#adaptation-status').innerText();
    assert.ok(status.includes('Full guard: failed.'));
    await frame.locator('#adaptation-method').selectOption('local_ridge_100');
    await frame.locator('summary').nth(1).click();
    await page.setViewportSize({width: 390, height: 850});
    const root = frame.locator('#sales-adaptation-review');
    const geometry = await root.evaluate(node => ({width: node.getBoundingClientRect().width, viewport: window.innerWidth, document: document.documentElement.scrollWidth}));
    assert.ok(geometry.document <= geometry.viewport + 1, JSON.stringify(geometry));
    await page.screenshot({path: path.join(__dirname, 'view-mobile.png'), fullPage: true});
    assert.deepEqual(errors, []);
    const receipt = {status: 'passed', selected_family_rows: 5, all_configuration_rows: 10, monthly_rows: 33, candidate_selection_updates_values: true, mobile_outer_overflow: false, page_errors: errors};
    fs.writeFileSync(path.join(__dirname, 'view-verification.json'), JSON.stringify(receipt, null, 2) + '\n');
    console.log(JSON.stringify(receipt));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
