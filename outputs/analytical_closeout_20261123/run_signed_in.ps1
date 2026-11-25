param(
  [ValidatePattern('^[a-z0-9-]+$')][string]$RunName = 'e14-signed-in',
  [string]$Grep = ''
)
$ErrorActionPreference = 'Stop'
# Run from the repo root with the isolated build receipt and gateway on :5100.
# Supply MEDSHIELD_E2E_USERNAME and MEDSHIELD_E2E_PASSWORD through the process environment.
if (-not $env:MEDSHIELD_E2E_USERNAME -or -not $env:MEDSHIELD_E2E_PASSWORD) { throw 'Set MEDSHIELD_E2E_USERNAME and MEDSHIELD_E2E_PASSWORD in this session first.' }
$out = $PSScriptRoot
$receipt = Get-Content "$out/e14-frontend-build.json" | ConvertFrom-Json
if ($receipt.exit_code -ne 0) { throw 'Run isolated_build.cjs and confirm it passed before starting Playwright.' }
$build = $receipt.isolated_source
$envFile = (Resolve-Path frontend/.env.local).Path
$server = Start-Process node -ArgumentList "`"--env-file=$envFile`"","node_modules/next/dist/bin/next","start","-p","3100" -WorkingDirectory $build -PassThru -WindowStyle Hidden
try {
  $ready = $false
  for ($i = 0; $i -lt 30; $i++) {
    $server.Refresh()
    if ($server.HasExited) { throw 'The isolated Next server exited before serving the login page.' }
    try { Invoke-WebRequest http://localhost:3100/login -UseBasicParsing -TimeoutSec 3 | Out-Null; $ready = $true; break } catch { Start-Sleep 2 }
  }
  if (-not $ready) { throw 'The isolated Next server did not become ready on port 3100.' }
  Push-Location frontend
  try {
    $env:PLAYWRIGHT_JSON_OUTPUT_FILE = "$out/$RunName-results.json"
    $arguments = @('playwright','test','--config',"$out/playwright.closeout.config.cjs",
      '--output',"$out/$RunName-artifacts",'--workers=3',
      'e2e/descriptive-live.spec.ts','e2e/delivery-area-live.spec.ts','e2e/quarterly-range-live.spec.ts',
      'e2e/auth-unavailable-live.spec.ts','e2e/system-first-live.spec.ts')
    if ($Grep) { $arguments += @('--grep', $Grep) }
    npx @arguments 2>&1 | Tee-Object "$out/$RunName.log"
    exit $LASTEXITCODE
  } finally { Pop-Location }
} finally { Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue }
