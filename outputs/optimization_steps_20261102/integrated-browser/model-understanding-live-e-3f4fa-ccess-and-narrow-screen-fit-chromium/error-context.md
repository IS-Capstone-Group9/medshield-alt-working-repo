# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: model-understanding.spec.ts >> live existing gateway evidence readouts retain scope, keyboard access and narrow-screen fit
- Location: e2e\model-understanding.spec.ts:93:1

# Error details

```
TimeoutError: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation to "**/" until "load"
============================================================
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - main "MedShield Enterprise Sign In" [ref=e2]:
    - region "MedShield Identity" [ref=e3]:
      - generic [ref=e4]:
        - generic [ref=e5]:
          - img "MedShield Crest" [ref=e7]
          - generic [ref=e8]:
            - heading "MedShield" [level=1] [ref=e9]
            - generic [ref=e10]: PHARMA CORP
        - heading "ENTERPRISE DECISION SUPPORT SYSTEM" [level=2] [ref=e12]: ENTERPRISEDECISIONSUPPORT SYSTEM
        - generic [ref=e13]: © 2026 MedShield Pharma Corp. Authorized Personnel Only.
    - region "Account Sign In" [ref=e14]:
      - generic [ref=e15]:
        - generic [ref=e16]:
          - heading "Welcome Back!" [level=2] [ref=e17]
          - paragraph [ref=e18]: Please Log in to your account.
        - generic [ref=e19]:
          - generic [ref=e20]: Authentication service is unavailable
          - generic [ref=e21]:
            - generic [ref=e22]: Username or Email
            - textbox "Username or Email" [ref=e23]:
              - /placeholder: Enter username or email
              - text: admin
          - generic [ref=e24]:
            - generic [ref=e25]: Password
            - generic [ref=e26]:
              - textbox "Password" [ref=e27]:
                - /placeholder: ••••••••••••
                - text: Medshield!2025
              - button "Show password" [ref=e28] [cursor=pointer]
          - generic [ref=e32]:
            - generic [ref=e33] [cursor=pointer]:
              - checkbox "Remember me" [ref=e34]
              - generic [ref=e35]: Remember me
            - button "Forgot password?" [ref=e36] [cursor=pointer]
          - button "Login" [ref=e38] [cursor=pointer]
        - generic [ref=e39]: Access is limited to accounts provisioned by MedShield system administrators.
  - button "Open Next.js Dev Tools" [ref=e45] [cursor=pointer]
  - alert [ref=e49]
```

# Test source

```ts
  1  | import { expect, type Page } from '@playwright/test'
  2  | 
  3  | export async function signInToReadyDashboard(page: Page) {
  4  |   await page.goto('/login')
  5  |   await page.fill('#username', process.env.MEDSHIELD_E2E_USERNAME || 'admin')
  6  |   await page.fill('#password', process.env.MEDSHIELD_E2E_PASSWORD || 'Medshield!2025')
  7  |   await page.getByRole('button', { name: 'Login', exact: true }).click()
> 8  |   await page.waitForURL('**/', { timeout: 30000 })
     |              ^ TimeoutError: page.waitForURL: Timeout 30000ms exceeded.
  9  |   await waitForReadyDashboard(page)
  10 | }
  11 | 
  12 | export async function waitForReadyDashboard(page: Page) {
  13 |   const root = page.locator('.medshield-root')
  14 |   try {
  15 |     await expect.poll(() => root.getAttribute('data-source-state'), {
  16 |       timeout: 90000, message: 'Dashboard must finish the Databricks loading gate',
  17 |     }).toMatch(/^(ready|unavailable)$/)
  18 |     await expect(root, 'Databricks core data must be ready before dashboard assertions').toHaveAttribute('data-source-state', 'ready')
  19 |   } catch (error) {
  20 |     const diagnostic = await page.locator('.data-freshness-bar, .medshield-root [role="alert"]').first().textContent({ timeout: 1000 }).catch(() => null)
  21 |     throw new Error(`Dashboard readiness failed. Source state: ${await root.getAttribute('data-source-state').catch(() => null)}. Provenance: ${diagnostic ?? 'not rendered'}`, { cause: error })
  22 |   }
  23 |   await expect(page.locator('#topbar-title')).toBeVisible()
  24 | }
  25 | 
```