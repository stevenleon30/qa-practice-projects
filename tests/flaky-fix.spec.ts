import { test, expect } from '@playwright/test';
import path from 'path';

/**
 * PROJECT 3: Flaky test pattern — bad vs good
 *
 * This mimics the most common cause of flaky tests: checking for a
 * result before the page has actually finished doing the thing you're
 * testing. The fixture simulates a network delay with setTimeout.
 *
 * The "BAD pattern" test below uses an artificially short timeout, the
 * same mistake that causes real flaky tests in CI. It will fail most of
 * the time. The "GOOD pattern" test uses Playwright's default expect
 * timeout, which polls and retries until the condition is true, so it
 * passes reliably regardless of the delay.
 */

test.describe('Flaky vs fixed test pattern', () => {

  test('BAD pattern: checks too early, fails intermittently', async ({ page }) => {
    // This test is INTENTIONALLY broken to demonstrate a flaky pattern.
    // test.fail() tells Playwright "this is expected to fail." CI will
    // report it as expected (not a red build) as long as it keeps
    // failing. If someone "fixes" the timeout and it starts passing,
    // Playwright will flag THAT as the unexpected result instead.
    test.fail();

    const fixturePath = path.resolve(__dirname, '../fixtures/async-loader.html');
    await page.goto(`file://${fixturePath}`);

    await page.click('#loadBtn');

    // BUG: a 100ms timeout is nowhere near enough time for the 1.5s
    // delayed content to load. This is the exact pattern that produces
    // a test that "sometimes passes, sometimes fails" in CI.
    await expect(page.locator('#result')).toHaveText('Offer Details Loaded', {
      timeout: 100,
    });
  });

  test('GOOD pattern: waits for the actual condition instead of guessing', async ({ page }) => {
    const fixturePath = path.resolve(__dirname, '../fixtures/async-loader.html');
    await page.goto(`file://${fixturePath}`);

    await page.click('#loadBtn');

    // FIX: no custom timeout here. Playwright's default expect timeout
    // (5 seconds) automatically polls until the text appears, so this
    // test passes deterministically regardless of the delay length.
    await expect(page.locator('#result')).toHaveText('Offer Details Loaded');
  });

});