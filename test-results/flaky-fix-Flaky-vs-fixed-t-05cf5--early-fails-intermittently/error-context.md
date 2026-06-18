# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: flaky-fix.spec.ts >> Flaky vs fixed test pattern >> BAD pattern: checks too early, fails intermittently
- Location: tests/flaky-fix.spec.ts:20:7

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('#result')
Expected: "Offer Details Loaded"
Received: ""
Timeout:  100ms

Call log:
  - Expect "toHaveText" with timeout 100ms
  - waiting for locator('#result')
    5 × locator resolved to <div id="result"></div>
      - unexpected value ""

```

```yaml
- button "Load Offer Details"
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import path from 'path';
  3  | 
  4  | /**
  5  |  * PROJECT 3: Flaky test pattern — bad vs good
  6  |  *
  7  |  * This mimics the most common cause of flaky tests: checking for a
  8  |  * result before the page has actually finished doing the thing you're
  9  |  * testing. The fixture simulates a network delay with setTimeout.
  10 |  *
  11 |  * The "BAD pattern" test below uses an artificially short timeout, the
  12 |  * same mistake that causes real flaky tests in CI. It will fail most of
  13 |  * the time. The "GOOD pattern" test uses Playwright's default expect
  14 |  * timeout, which polls and retries until the condition is true, so it
  15 |  * passes reliably regardless of the delay.
  16 |  */
  17 | 
  18 | test.describe('Flaky vs fixed test pattern', () => {
  19 | 
  20 |   test('BAD pattern: checks too early, fails intermittently', async ({ page }) => {
  21 |     const fixturePath = path.resolve(__dirname, '../fixtures/async-loader.html');
  22 |     await page.goto(`file://${fixturePath}`);
  23 | 
  24 |     await page.click('#loadBtn');
  25 | 
  26 |     // BUG: a 100ms timeout is nowhere near enough time for the 1.5s
  27 |     // delayed content to load. This is the exact pattern that produces
  28 |     // a test that "sometimes passes, sometimes fails" in CI.
> 29 |     await expect(page.locator('#result')).toHaveText('Offer Details Loaded', {
     |                                           ^ Error: expect(locator).toHaveText(expected) failed
  30 |       timeout: 100,
  31 |     });
  32 |   });
  33 | 
  34 |   test('GOOD pattern: waits for the actual condition instead of guessing', async ({ page }) => {
  35 |     const fixturePath = path.resolve(__dirname, '../fixtures/async-loader.html');
  36 |     await page.goto(`file://${fixturePath}`);
  37 | 
  38 |     await page.click('#loadBtn');
  39 | 
  40 |     // FIX: no custom timeout here. Playwright's default expect timeout
  41 |     // (5 seconds) automatically polls until the text appears, so this
  42 |     // test passes deterministically regardless of the delay length.
  43 |     await expect(page.locator('#result')).toHaveText('Offer Details Loaded');
  44 |   });
  45 | 
  46 | });
  47 | 
```