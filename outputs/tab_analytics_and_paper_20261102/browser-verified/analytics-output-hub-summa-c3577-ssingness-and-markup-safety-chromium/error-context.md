# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: analytics-output-hub.spec.ts >> summaries update from current visible readouts and preserve zero, missingness and markup safety
- Location: e2e\analytics-output-hub.spec.ts:81:1

# Error details

```
Error: page.evaluate: TypeError: Cannot read properties of null (reading 'addEventListener')
    at eval (eval at evaluate (:311:30), <anonymous>:32:47)
    at UtilityScript.evaluate (<anonymous>:313:16)
    at UtilityScript.<anonymous> (<anonymous>:1:44)
```

# Page snapshot

```yaml
- main [ref=e2]
```