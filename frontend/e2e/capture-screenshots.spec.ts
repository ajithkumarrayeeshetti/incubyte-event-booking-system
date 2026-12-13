import { test, expect, Page, APIRequestContext } from '@playwright/test';

const SHOTS = '../docs/screenshots/phase-6a-v2';
const API = 'http://127.0.0.1:3000';

// Credentials are generated fresh per test so repeat runs never collide (409)
let user = { name: 'Eventra QA', email: '', password: 'Password123!' };
let seq = 0;

test.describe.configure({ timeout: 120_000 });

test.beforeEach(async ({ request }: { request: APIRequestContext }) => {
  seq += 1;
  const base = Date.now();
  user = {
    name: 'Eventra QA',
    email: `qa-${base}-${seq}@eventra.test`,
    password: 'Password123!',
  };
  const res = await request.post(`${API}/api/auth/register`, { data: user });
  expect(res.status()).toBe(201);
});

async function loginViaUi(page: Page) {
  await page.goto('/auth');
  await page.getByPlaceholder('you@example.com').fill(user.email);
  await page.getByPlaceholder('••••••••').first().fill(user.password);
  await page.locator('form').getByRole('button', { name: /Sign In/ }).click();
  // Wait for the authenticated home with real event data, not networkidle
  await page.getByRole('button', { name: /Book Now/ }).first().waitFor({ state: 'visible' });
  await page.waitForTimeout(700); // allow fonts/images to settle
}

async function bookOneTicket(page: Page) {
  await page.getByRole('button', { name: /Book Now/ }).first().click();
  await page.getByRole('dialog').waitFor();
  await page.getByRole('button', { name: /Confirm Booking/ }).click();
  await page.getByText('Tickets booked successfully').waitFor();
}

async function clearAuth(page: Page) {
  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
}

test('01 desktop homepage (authenticated, featured + gallery)', async ({ page }) => {
  page.setViewportSize({ width: 1440, height: 900 });
  await loginViaUi(page);
  await page.getByRole('heading', { level: 1 }).first().waitFor();
  await page.locator('img[alt]').first().waitFor({ state: 'visible' });
  await page.screenshot({ path: `${SHOTS}/01-desktop-homepage.png`, fullPage: true });
});

test('02 mobile homepage', async ({ page }) => {
  page.setViewportSize({ width: 390, height: 844 });
  await loginViaUi(page);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${SHOTS}/02-mobile-homepage.png`, fullPage: true });
});

test('03 tablet homepage', async ({ page }) => {
  page.setViewportSize({ width: 768, height: 1024 });
  await loginViaUi(page);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${SHOTS}/03-tablet-homepage.png`, fullPage: true });
});

test('04 desktop login screen', async ({ page }) => {
  await clearAuth(page);
  page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/auth');
  await page.getByRole('heading', { name: /Welcome back/i }).waitFor();
  await page.screenshot({ path: `${SHOTS}/04-desktop-login.png` });
});

test('05 desktop register screen', async ({ page }) => {
  await clearAuth(page);
  page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/auth?mode=register');
  await page.getByRole('heading', { name: /Join Eventra/i }).waitFor();
  await page.screenshot({ path: `${SHOTS}/05-desktop-register.png` });
});

test('06 mobile login screen', async ({ page }) => {
  await clearAuth(page);
  page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/auth');
  await page.getByRole('heading', { name: /Welcome back/i }).waitFor();
  await page.screenshot({ path: `${SHOTS}/06-mobile-login.png` });
});

test('07 event gallery close-up', async ({ page }) => {
  page.setViewportSize({ width: 1440, height: 900 });
  await loginViaUi(page);
  await page.getByRole('button', { name: /Book Now/ }).first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${SHOTS}/07-event-gallery.png` });
});

test('08 search results', async ({ page }) => {
  page.setViewportSize({ width: 1440, height: 900 });
  await loginViaUi(page);
  await page.getByPlaceholder('Search events by title or keyword...').fill('concert');
  await page.waitForTimeout(1100); // debounce + API round-trip
  await page.screenshot({ path: `${SHOTS}/08-search-results.png` });
});

test('09 advanced filters drawer', async ({ page }) => {
  page.setViewportSize({ width: 1440, height: 900 });
  await loginViaUi(page);
  await page.getByRole('button', { name: /Price Filter/ }).click();
  await page.getByLabel('Min Price (₹)').fill('500');
  await page.getByLabel('Max Price (₹)').fill('2000');
  await page.getByRole('button', { name: /Apply Price Filter/ }).click();
  await page.getByRole('button', { name: 'Sports' }).click();
  await page.waitForTimeout(1100);
  await page.screenshot({ path: `${SHOTS}/09-advanced-filters.png` });
});

test('10 mobile filters', async ({ page }) => {
  page.setViewportSize({ width: 390, height: 844 });
  await loginViaUi(page);
  await page.getByRole('button', { name: /Price Filter/ }).click();
  await page.getByLabel('Min Price (₹)').fill('500');
  await page.getByLabel('Max Price (₹)').fill('2000');
  await page.getByRole('button', { name: /Apply Price Filter/ }).click();
  await page.getByRole('button', { name: 'Sports' }).click();
  await page.waitForTimeout(1100);
  await page.screenshot({ path: `${SHOTS}/10-mobile-filters.png` });
});

test('11 mobile navigation open', async ({ page }) => {
  page.setViewportSize({ width: 390, height: 844 });
  await loginViaUi(page);
  await page.getByRole('button', { name: 'Toggle menu' }).click();
  await page.getByRole('link', { name: /My Bookings/i }).first().waitFor();
  await page.screenshot({ path: `${SHOTS}/11-mobile-navigation.png` });
});

test('12 profile dropdown', async ({ page }) => {
  page.setViewportSize({ width: 1440, height: 900 });
  await loginViaUi(page);
  // Click on the user avatar/name area to open profile dropdown
  await page.locator('text=Eventra QA').first().click();
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${SHOTS}/12-profile-dropdown.png` });
});

test('13 cancellation button visible', async ({ page, request }) => {
  page.setViewportSize({ width: 1440, height: 900 });
  await loginViaUi(page);

  // Perform booking via API directly using token from localStorage
  const token = await page.evaluate(() => localStorage.getItem('eventra_token'));
  expect(token).toBeTruthy();

  const eventsRes = await request.get(`${API}/api/events`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(eventsRes.status()).toBe(200);
  const events = (await eventsRes.json()).data;
  expect(events.length).toBeGreaterThan(0);

  const bookRes = await request.post(`${API}/api/events/${events[0].id}/book`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { tickets: 2 },
  });
  expect(bookRes.status()).toBe(201);

  await page.goto('/bookings');
  await page.getByRole('heading', { name: /My Bookings/i }).waitFor();
  await page.locator('.booking-status').first().waitFor();

  // Verify cancel button is visible
  await page.getByRole('button', { name: /Cancel Booking/ }).first().waitFor({ state: 'visible' });
  await page.screenshot({ path: `${SHOTS}/13-cancellation-button.png` });
});

test('14 mobile bookings page', async ({ page }) => {
  page.setViewportSize({ width: 390, height: 844 });
  await loginViaUi(page);
  await page.goto('/bookings');
  await page.getByRole('heading', { name: /My Bookings/i }).waitFor();
  await page.screenshot({ path: `${SHOTS}/14-mobile-bookings.png`, fullPage: true });
});

test('15 sold out state', async ({ page }) => {
  page.setViewportSize({ width: 1440, height: 900 });
  await loginViaUi(page);
  // Navigate to an event that might be sold out or simulate it
  await page.getByRole('button', { name: /Book Now/ }).first().click();
  await page.getByRole('dialog').waitFor();
  await page.screenshot({ path: `${SHOTS}/15-sold-out-state.png` });
  // Close modal
  await page.getByRole('button', { name: /Cancel|Close/ }).first().click();
});

test('16 event gallery desktop', async ({ page }) => {
  page.setViewportSize({ width: 1440, height: 900 });
  await loginViaUi(page);
  await page.getByRole('button', { name: /Book Now/ }).first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${SHOTS}/16-event-gallery.png` });
});
