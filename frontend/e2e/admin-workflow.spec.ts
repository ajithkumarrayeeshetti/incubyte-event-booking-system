import { test, expect, Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const SHOTS = '../docs/screenshots/admin';
const API = 'http://127.0.0.1:3000';
const ADMIN_EMAIL = 'qa-admin@eventra.test';
const ADMIN_PASS = 'Password123!';
const USER_EMAIL = 'qa-user@eventra.test';
const USER_PASS = 'Password123!';

const EVENT_CODE = 'QA-ADMIN-WF';
const EVENT_NAME = 'QA Admin Workflow Event';
const UPDATED_NAME = 'QA Admin Workflow Event-v2';

async function loginAs(email: string, password: string): Promise<string | null> {
  const res = await fetch(`${API}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (res.status === 429) throw new Error('API rate limit (429) — retry after the window resets');
  if (!res.ok) return null;
  const body = await res.json();
  return body.token;
}

// Provision an isolated account. Registers only when login fails (i.e. the
// account does not exist yet), so repeated runs stay inside the API rate limit.
async function ensureAccount(email: string, password: string) {
  const token = await loginAs(email, password);
  if (token) return;
  const res = await fetch(`${API}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'QA', email, password }),
  });
  if (!res.ok && res.status !== 409) throw new Error(`register ${email}: ${res.status}`);
}

// Idempotent: drop any leftover event from a previous run so test 3 can create it.
async function deleteEventByCode(token: string, code: string) {
  const list = await (await fetch(`${API}/api/events`, { headers: { Authorization: `Bearer ${token}` } })).json();
  for (const e of list.data ?? []) {
    if (e.code === code) {
      await fetch(`${API}/api/events/${e.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    }
  }
}

test.describe.configure({ timeout: 120_000 });

test.beforeAll(async () => {
  mkdirSync(dirname(SHOTS), { recursive: true });
  await ensureAccount(ADMIN_EMAIL, ADMIN_PASS);
  await ensureAccount(USER_EMAIL, USER_PASS);
  const admin = await loginAs(ADMIN_EMAIL, ADMIN_PASS);
  if (!admin) throw new Error('admin account could not be provisioned');
  await deleteEventByCode(admin, EVENT_CODE);
});

// Each test runs in a fresh browser context, so (re)authenticate explicitly.
async function login(page: Page, email: string, password: string) {
  await page.goto('/auth');
  await page.evaluate(() => window.localStorage.clear());
  await page.getByPlaceholder('you@example.com').fill(email);
  await page.getByPlaceholder('••••••••').first().fill(password);
  await page.locator('form').getByRole('button', { name: /Sign In/ }).click();
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'My Bookings' }).waitFor({ state: 'visible' });
}

function qaRow(page: Page) {
  return page.locator('tr', { hasText: EVENT_CODE });
}

test('1. regular USER is denied admin access', async ({ page }) => {
  await login(page, USER_EMAIL, USER_PASS);
  await page.goto('/admin');
  await expect(page).toHaveURL('/');
});

test('2. admin login reaches Event Management', async ({ page }) => {
  await login(page, ADMIN_EMAIL, ADMIN_PASS);
  await page.screenshot({ path: `${SHOTS}/admin-login.png` });
  await page.goto('/admin');
  await expect(page.getByRole('heading', { name: 'Event Management' })).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/event-management.png`, fullPage: true });
});

test('3. create temporary event with 100 seats', async ({ page }) => {
  await login(page, ADMIN_EMAIL, ADMIN_PASS);
  await page.goto('/admin');
  await page.getByRole('button', { name: 'Create Event' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  await page.screenshot({ path: `${SHOTS}/create-event.png` });

  await dialog.getByLabel('Event Code', { exact: true }).fill(EVENT_CODE);
  await dialog.getByLabel('Event Name', { exact: true }).fill(EVENT_NAME);
  await dialog.getByLabel('Venue', { exact: true }).fill('QA Hall');
  await dialog.getByLabel('Category', { exact: true }).selectOption('Workshop');
  await dialog.getByLabel('Event Date', { exact: true }).fill('2027-01-01');
  await dialog.getByLabel('Event Time', { exact: true }).fill('12:00');
  await dialog.getByLabel('Ticket Price (₹)', { exact: true }).fill('500');
  await dialog.getByLabel('Available Seats', { exact: true }).fill('100');

  await dialog.getByRole('button', { name: 'Create Event', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(qaRow(page)).toContainText(EVENT_CODE);
});

test('4. update name and ticket price', async ({ page }) => {
  await login(page, ADMIN_EMAIL, ADMIN_PASS);
  await page.goto('/admin');
  await qaRow(page).getByLabel('Edit event').click();
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  await page.screenshot({ path: `${SHOTS}/edit-event.png` });

  await dialog.getByLabel('Event Name', { exact: true }).fill(UPDATED_NAME);
  await dialog.getByLabel('Ticket Price (₹)', { exact: true }).fill('750');
  await dialog.getByRole('button', { name: 'Update Event' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(qaRow(page)).toContainText(UPDATED_NAME);
  await expect(qaRow(page)).toContainText('₹750');
});

test('5. add 25 seats → availability 125', async ({ page }) => {
  await login(page, ADMIN_EMAIL, ADMIN_PASS);
  await page.goto('/admin');
  await qaRow(page).getByLabel('Add seats').click();
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  await page.screenshot({ path: `${SHOTS}/add-seats.png` });

  await dialog.locator('#seats').fill('25');
  await dialog.getByRole('button', { name: 'Add Seats' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(qaRow(page)).toContainText('125 / 125');
});

test('6. changes appear on the customer homepage', async ({ page }) => {
  await login(page, USER_EMAIL, USER_PASS);
  await page.goto('/');
  await expect(page.getByAltText(UPDATED_NAME)).toBeVisible();
});

test('7. delete the temporary event', async ({ page }) => {
  await login(page, ADMIN_EMAIL, ADMIN_PASS);
  await page.goto('/admin');
  await qaRow(page).getByLabel('Delete event').click();
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  await page.screenshot({ path: `${SHOTS}/delete-confirmation.png` });

  await dialog.getByRole('button', { name: 'Delete Event' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(qaRow(page)).toHaveCount(0);
});

test('8. deletion persists after refresh', async ({ page }) => {
  await login(page, ADMIN_EMAIL, ADMIN_PASS);
  await page.goto('/admin');
  await page.reload();
  await page.getByRole('heading', { name: 'Event Management' }).waitFor();
  await expect(qaRow(page)).toHaveCount(0);
});

test('9. admin logout', async ({ page }) => {
  await login(page, ADMIN_EMAIL, ADMIN_PASS);
  await page.goto('/admin');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.locator('header').getByRole('link', { name: 'Sign In' })).toBeVisible();
});
