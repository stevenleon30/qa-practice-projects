import { test, expect } from '@playwright/test';
import path from 'path';

/**
 * PROJECT 2: Required disclosure language validation
 *
 * This mimics the HGV-specific risk discussed earlier: a campaign email
 * promises a discounted package tied to a mandatory sales presentation.
 * If the disclosure language about that requirement gets stripped by a
 * templating bug, that's not cosmetic, it's a legal and compliance risk.
 *
 * The "good" test should pass. The "buggy" test is intentionally written
 * to fail, demonstrating exactly how this kind of check catches a real
 * production issue before it ships.
 */

const REQUIRED_DISCLOSURE = 'mandatory 2-hour vacation ownership presentation';

test('Correct email includes the required disclosure language', async ({ page }) => {
  const fixturePath = path.resolve(__dirname, '../fixtures/email-disclosure-good.html');
  await page.goto(`file://${fixturePath}`);

  await expect(page.locator('body')).toContainText(REQUIRED_DISCLOSURE);
});

test('Buggy email is missing the required disclosure language', async ({ page }) => {
  const fixturePath = path.resolve(__dirname, '../fixtures/email-disclosure-bug.html');
  await page.goto(`file://${fixturePath}`);

  // This assertion is expected to FAIL. The fixture's templating bug
  // stripped the disclosure block entirely. In a real CI pipeline, this
  // failure is exactly what should block the campaign from shipping.
  await expect(page.locator('body')).toContainText(REQUIRED_DISCLOSURE);
});
