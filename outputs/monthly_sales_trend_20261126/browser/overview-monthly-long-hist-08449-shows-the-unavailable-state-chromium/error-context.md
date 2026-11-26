# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: overview-monthly.spec.ts >> long history keeps every month with year-only labels and no prior-year line; empty data shows the unavailable state
- Location: e2e\overview-monthly.spec.ts:132:1

# Error details

```
Error: browserType.launch: Executable doesn't exist at C:\Users\Kerr Atabelo\AppData\Local\Packages\openai.codex_2p2nqsd0c76g0\AC\#!sandbox.{104e5134-5521-4d3f-b686-a91743c08c31}\ms-playwright\chromium_headless_shell-1234\chrome-headless-shell-win64\chrome-headless-shell.exe
╔════════════════════════════════════════════════════════════╗
║ Looks like Playwright was just installed or updated.       ║
║ Please run the following command to download new browsers: ║
║                                                            ║
║     npx playwright install                                 ║
║                                                            ║
║ <3 Playwright Team                                         ║
╚════════════════════════════════════════════════════════════╝
```