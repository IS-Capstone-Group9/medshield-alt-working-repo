// Run fixture or signed-in specs against the isolated closeout build on :3100.
const path = require('node:path')
module.exports = {
  testDir: path.resolve(__dirname, '../../frontend/e2e'), timeout: 60000, expect: {timeout: 8000}, workers: 2,
  outputDir: path.resolve(__dirname, 'e14-browser-artifacts'),
  reporter: process.env.PLAYWRIGHT_JSON_OUTPUT_FILE ? [['list'], ['json']] : 'list',
  use: {baseURL: 'http://localhost:3100', viewport: {width: 1440, height: 900}, browserName: 'chromium', trace: 'off', screenshot: 'off', video: 'off'},
}
