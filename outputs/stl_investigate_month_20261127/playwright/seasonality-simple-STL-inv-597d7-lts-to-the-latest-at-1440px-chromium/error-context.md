# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: seasonality-simple.spec.ts >> STL investigation chooses any fitted month and defaults to the latest at 1440px
- Location: e2e\seasonality-simple.spec.ts:77:34

# Error details

```
Error: browserType.launch: Executable doesn't exist at C:\Users\Kerr Atabelo\AppData\Local\Packages\openai.codex_2p2nqsd0c76g0\AC\#!sandbox.{aaf542cf-9547-454d-ac5b-cb658ee32762}\ms-playwright\chromium_headless_shell-1234\chrome-headless-shell-win64\chrome-headless-shell.exe
╔════════════════════════════════════════════════════════════╗
║ Looks like Playwright was just installed or updated.       ║
║ Please run the following command to download new browsers: ║
║                                                            ║
║     npx playwright install                                 ║
║                                                            ║
║ <3 Playwright Team                                         ║
╚════════════════════════════════════════════════════════════╝
```