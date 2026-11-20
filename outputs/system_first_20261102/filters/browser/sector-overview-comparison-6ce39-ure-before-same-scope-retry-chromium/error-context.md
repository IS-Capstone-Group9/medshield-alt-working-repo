# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sector-overview.spec.ts >> comparison retains sector in inspection and clears stale results on failure before same-scope retry
- Location: e2e\sector-overview.spec.ts:121:1

# Error details

```
Error: browserType.launch: Executable doesn't exist at C:\Users\Adrian\AppData\Local\Packages\sandbox.{cade9c3c-612c-4879-bebf-ebe7dab8bc8d}\AC\ms-playwright\chromium_headless_shell-1234\chrome-headless-shell-win64\chrome-headless-shell.exe
╔════════════════════════════════════════════════════════════╗
║ Looks like Playwright was just installed or updated.       ║
║ Please run the following command to download new browsers: ║
║                                                            ║
║     npx playwright install                                 ║
║                                                            ║
║ <3 Playwright Team                                         ║
╚════════════════════════════════════════════════════════════╝
```