import { test, expect } from '@playwright/test';
import path from 'path';

/**
 * PROJECT 1: UTM redirect chain validation
 *
 * This mimics a real bug class: a campaign link redirects through a
 * tracking script before landing on the final page, and somewhere in
 * that chain a UTM parameter gets silently dropped.
 *
 * Run this test as-is and it will FAIL. That's intentional. Open
 * fixtures/redirect-buggy.html, read the comment explaining the bug,
 * uncomment the fix, save, and re-run to see it pass.
 */

test('UTM parameters survive the redirect chain', async ({ page }) => {
  const fixturePath = path.resolve(__dirname, '../fixtures/redirect-buggy.html');
  const startUrl =
    `file://${fixturePath}` +
    `?utm_source=email&utm_medium=newsletter&utm_campaign=summer-sale&utm_content=cta-button-blue`;

  await page.goto(startUrl);

  // Wait for the redirect script to finish navigating us away
  await page.waitForURL(/landing-page\.html/);

  const finalUrl = new URL(page.url());
  const params = finalUrl.searchParams;

  expect(params.get('utm_source')).toBe('email');
  expect(params.get('utm_medium')).toBe('newsletter');
  expect(params.get('utm_campaign')).toBe('summer-sale');

  // This is the assertion that catches the bug. utm_content gets
  // dropped by the redirect script, so this will fail until fixed.
  expect(params.get('utm_content')).toBe('cta-button-blue');
});
