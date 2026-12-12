import { test, expect } from '@playwright/test';

test.use({ baseURL: 'http://localhost:5173' });

test('capture Phase 6A screenshots', async ({ page }) => {
  // Desktop homepage
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: '../docs/screenshots/phase-6a/01-desktop-homepage.png', fullPage: true });

  // Mobile homepage
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: '../docs/screenshots/phase-6a/02-mobile-homepage.png', fullPage: true });

  // Desktop Sign In page
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/auth');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: '../docs/screenshots/phase-6a/03-auth-signin.png' });

  // Desktop Register page
  await page.goto('/auth?mode=register');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: '../docs/screenshots/phase-6a/04-auth-register.png' });
});
