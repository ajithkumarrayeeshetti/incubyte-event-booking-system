# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: capture-screenshots.spec.ts >> 01 desktop homepage (authenticated, featured + gallery)
- Location: e2e\capture-screenshots.spec.ts:46:1

# Error details

```
Test timeout of 120000ms exceeded.
```

```
Error: locator.waitFor: Test timeout of 120000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /Book Now/ }).first() to be visible

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - generic [ref=e5]:
      - link "Eventra home" [ref=e6] [cursor=pointer]:
        - /url: /
        - generic [ref=e13]:
          - text: EVENT
          - generic [ref=e14]: RA
      - navigation "Primary" [ref=e15]:
        - link "Discover" [ref=e16] [cursor=pointer]:
          - /url: /
      - generic [ref=e17]:
        - link "Sign In" [ref=e18] [cursor=pointer]:
          - /url: ""
        - link "Create Account" [ref=e22] [cursor=pointer]:
          - /url: "?mode=register"
  - main [ref=e26]:
    - generic [ref=e27]:
      - button "Back to Discovery" [ref=e28] [cursor=pointer]
      - generic [ref=e31]:
        - generic [ref=e32]:
          - button "Sign In" [ref=e33] [cursor=pointer]
          - button "Create Account" [ref=e34] [cursor=pointer]
        - generic [ref=e35]:
          - generic [ref=e36]:
            - heading "Welcome back" [level=2] [ref=e37]
            - paragraph [ref=e38]: Sign in to book tickets and manage your events.
          - generic [ref=e39]: Invalid credentials
          - generic [ref=e43]:
            - generic [ref=e44]:
              - generic [ref=e45]: Email
              - textbox "you@example.com" [ref=e46]: qa-1797135824969-1@eventra.test
            - generic [ref=e47]:
              - generic [ref=e48]: Password
              - textbox "••••••••" [ref=e49]: Password123!
            - button "Sign In" [ref=e50] [cursor=pointer]
  - contentinfo [ref=e54]:
    - generic [ref=e55]:
      - generic [ref=e56]:
        - generic [ref=e57]:
          - generic [ref=e64]:
            - text: EVENT
            - generic [ref=e65]: RA
          - paragraph [ref=e66]: Discover, search and book tickets for concerts, sports, theatre and live events — one trustworthy place.
        - navigation "Footer" [ref=e67]:
          - link "Discover" [ref=e68] [cursor=pointer]:
            - /url: /
          - link "Sign In" [ref=e69] [cursor=pointer]:
            - /url: ""
      - generic [ref=e70]:
        - paragraph [ref=e71]: © 2026 Eventra. All rights reserved.
        - paragraph [ref=e72]: Incubyte Event Booking System — assessment build
```

# Test source

```ts
  1   | import { test, expect, Page, APIRequestContext } from '@playwright/test';
  2   | 
  3   | const SHOTS = '../docs/screenshots/phase-6a-v2';
  4   | const API = 'http://127.0.0.1:3000';
  5   | 
  6   | // Credentials are generated fresh per test so repeat runs never collide (409)
  7   | let user = { name: 'Eventra QA', email: '', password: 'Password123!' };
  8   | let seq = 0;
  9   | 
  10  | test.describe.configure({ timeout: 120_000 });
  11  | 
  12  | test.beforeEach(async ({ request }: { request: APIRequestContext }) => {
  13  |   seq += 1;
  14  |   const base = Date.now();
  15  |   user = {
  16  |     name: 'Eventra QA',
  17  |     email: `qa-${base}-${seq}@eventra.test`,
  18  |     password: 'Password123!',
  19  |   };
  20  |   const res = await request.post(`${API}/api/auth/register`, { data: user });
  21  |   expect(res.status()).toBe(201);
  22  | });
  23  | 
  24  | async function loginViaUi(page: Page) {
  25  |   await page.goto('/auth');
  26  |   await page.getByPlaceholder('you@example.com').fill(user.email);
  27  |   await page.getByPlaceholder('••••••••').first().fill(user.password);
  28  |   await page.locator('form').getByRole('button', { name: /Sign In/ }).click();
  29  |   // Wait for the authenticated home with real event data, not networkidle
> 30  |   await page.getByRole('button', { name: /Book Now/ }).first().waitFor({ state: 'visible' });
      |                                                                ^ Error: locator.waitFor: Test timeout of 120000ms exceeded.
  31  |   await page.waitForTimeout(700); // allow fonts/images to settle
  32  | }
  33  | 
  34  | async function bookOneTicket(page: Page) {
  35  |   await page.getByRole('button', { name: /Book Now/ }).first().click();
  36  |   await page.getByRole('dialog').waitFor();
  37  |   await page.getByRole('button', { name: /Confirm Booking/ }).click();
  38  |   await page.getByText('Tickets booked successfully').waitFor();
  39  | }
  40  | 
  41  | async function clearAuth(page: Page) {
  42  |   await page.goto('/');
  43  |   await page.evaluate(() => window.localStorage.clear());
  44  | }
  45  | 
  46  | test('01 desktop homepage (authenticated, featured + gallery)', async ({ page }) => {
  47  |   page.setViewportSize({ width: 1440, height: 900 });
  48  |   await loginViaUi(page);
  49  |   await page.getByRole('heading', { level: 1 }).first().waitFor();
  50  |   await page.locator('img[alt]').first().waitFor({ state: 'visible' });
  51  |   await page.screenshot({ path: `${SHOTS}/01-desktop-homepage.png`, fullPage: true });
  52  | });
  53  | 
  54  | test('02 mobile homepage', async ({ page }) => {
  55  |   page.setViewportSize({ width: 390, height: 844 });
  56  |   await loginViaUi(page);
  57  |   await page.waitForTimeout(400);
  58  |   await page.screenshot({ path: `${SHOTS}/02-mobile-homepage.png`, fullPage: true });
  59  | });
  60  | 
  61  | test('03 tablet homepage', async ({ page }) => {
  62  |   page.setViewportSize({ width: 768, height: 1024 });
  63  |   await loginViaUi(page);
  64  |   await page.waitForTimeout(400);
  65  |   await page.screenshot({ path: `${SHOTS}/03-tablet-homepage.png`, fullPage: true });
  66  | });
  67  | 
  68  | test('04 desktop login screen', async ({ page }) => {
  69  |   await clearAuth(page);
  70  |   page.setViewportSize({ width: 1440, height: 900 });
  71  |   await page.goto('/auth');
  72  |   await page.getByRole('heading', { name: /Welcome back/i }).waitFor();
  73  |   await page.screenshot({ path: `${SHOTS}/04-desktop-login.png` });
  74  | });
  75  | 
  76  | test('05 desktop register screen', async ({ page }) => {
  77  |   await clearAuth(page);
  78  |   page.setViewportSize({ width: 1440, height: 900 });
  79  |   await page.goto('/auth?mode=register');
  80  |   await page.getByRole('heading', { name: /Join Eventra/i }).waitFor();
  81  |   await page.screenshot({ path: `${SHOTS}/05-desktop-register.png` });
  82  | });
  83  | 
  84  | test('06 mobile login screen', async ({ page }) => {
  85  |   await clearAuth(page);
  86  |   page.setViewportSize({ width: 390, height: 844 });
  87  |   await page.goto('/auth');
  88  |   await page.getByRole('heading', { name: /Welcome back/i }).waitFor();
  89  |   await page.screenshot({ path: `${SHOTS}/06-mobile-login.png` });
  90  | });
  91  | 
  92  | test('07 event gallery close-up', async ({ page }) => {
  93  |   page.setViewportSize({ width: 1440, height: 900 });
  94  |   await loginViaUi(page);
  95  |   await page.getByRole('button', { name: /Book Now/ }).first().scrollIntoViewIfNeeded();
  96  |   await page.waitForTimeout(400);
  97  |   await page.screenshot({ path: `${SHOTS}/07-event-gallery.png` });
  98  | });
  99  | 
  100 | test('08 search results', async ({ page }) => {
  101 |   page.setViewportSize({ width: 1440, height: 900 });
  102 |   await loginViaUi(page);
  103 |   await page.getByPlaceholder('Search events by title or keyword...').fill('concert');
  104 |   await page.waitForTimeout(1100); // debounce + API round-trip
  105 |   await page.screenshot({ path: `${SHOTS}/08-search-results.png` });
  106 | });
  107 | 
  108 | test('09 advanced filters drawer', async ({ page }) => {
  109 |   page.setViewportSize({ width: 1440, height: 900 });
  110 |   await loginViaUi(page);
  111 |   await page.getByRole('button', { name: /Price Filter/ }).click();
  112 |   await page.getByLabel('Min Price (₹)').fill('500');
  113 |   await page.getByLabel('Max Price (₹)').fill('2000');
  114 |   await page.getByRole('button', { name: /Apply Price Filter/ }).click();
  115 |   await page.getByRole('button', { name: 'Sports' }).click();
  116 |   await page.waitForTimeout(1100);
  117 |   await page.screenshot({ path: `${SHOTS}/09-advanced-filters.png` });
  118 | });
  119 | 
  120 | test('10 mobile filters', async ({ page }) => {
  121 |   page.setViewportSize({ width: 390, height: 844 });
  122 |   await loginViaUi(page);
  123 |   await page.getByRole('button', { name: /Price Filter/ }).click();
  124 |   await page.getByLabel('Min Price (₹)').fill('500');
  125 |   await page.getByLabel('Max Price (₹)').fill('2000');
  126 |   await page.getByRole('button', { name: /Apply Price Filter/ }).click();
  127 |   await page.getByRole('button', { name: 'Sports' }).click();
  128 |   await page.waitForTimeout(1100);
  129 |   await page.screenshot({ path: `${SHOTS}/10-mobile-filters.png` });
  130 | });
```