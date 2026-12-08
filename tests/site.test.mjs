// Playwright checks for the Hemline site. Usage: node test.mjs http://localhost:8765 <shots-dir>
import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://localhost:8765';
const SHOTS = process.argv[3] || '.';
const IDS = ['streetwear', 'smart-casual', 'business-formal', 'old-money', 'athleisure', 'minimalist', 'boho', 'y2k', 'grunge', 'summer-linen', 'winter-layers', 'shalwar-kameez'];
let failed = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failed++; };

const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];
async function newPage(opts = {}) {
  const ctx = await browser.newContext({ colorScheme: 'light', ...opts });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !page.url().includes('missing-page')) errors.push(`console: ${m.text()}`); });
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('missing-page')) errors.push(`${r.status()} ${r.url()}`); });
  return page;
}
const imagesOk = (page) => page.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));

// Home, desktop
let page = await newPage({ viewport: { width: 1280, height: 860 } });
await page.goto(BASE + '/');
await page.waitForLoadState('networkidle');
check((await page.locator('.card').count()) === 12, 'home shows 12 outfit cards');
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await page.waitForTimeout(800);
await page.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => (i.loading = 'eager')));
await page.waitForLoadState('networkidle');
check(await imagesOk(page), 'all photos on home load');
await page.evaluate(() => window.scrollTo(0, 0));
const first = await page.locator('[data-name]').textContent();
await page.click('[data-step="1"]');
const second = await page.locator('[data-name]').textContent();
check(first !== second && second === 'Smart casual', `showroom next button: ${first} -> ${second}`);
await page.waitForFunction(() => document.querySelector('#showroom img')?.src.includes('smart-casual') && document.querySelector('#showroom img').complete);
check(true, 'showroom photo swaps to the new outfit');
await page.screenshot({ path: `${SHOTS}/home-desktop.png` });
await page.click('#chips button[data-cat="smart"]');
check((await page.locator('.card').count()) === 3, 'Smart filter shows 3 outfits');
await page.click('#chips button[data-cat="all"]');
await page.fill('#search', 'boots');
const boots = await page.locator('.card').count();
check(boots > 0 && boots < 12, `search "boots" narrows to ${boots}`);
await page.fill('#search', 'zzzz');
check((await page.locator('#status').textContent()).includes('Nothing matches'), 'empty search shows a message');
await page.fill('#search', '');
await page.locator('#lookbook').scrollIntoViewIfNeeded();
await page.screenshot({ path: `${SHOTS}/lookbook-desktop.png` });

// Every outfit page
for (const id of IDS) {
  await page.goto(`${BASE}/outfit.html?id=${id}`);
  await page.waitForLoadState('networkidle');
  const h1 = await page.locator('h1').textContent();
  const ok = (await page.locator('.panels section').count()) === 3 && (await imagesOk(page));
  check(ok && h1.length > 0, `outfit page ${id}: "${h1}"`);
}
await page.goto(`${BASE}/outfit.html?id=boho`);
await page.waitForLoadState('networkidle');
await page.screenshot({ path: `${SHOTS}/outfit-desktop.png`, fullPage: true });
await page.goto(`${BASE}/outfit.html?id=nope`);
check((await page.locator('h1').textContent()).includes('could not find'), 'unknown outfit shows not-found message');
await page.goto(`${BASE}/about.html`);
check((await page.locator('h1').textContent()) === 'About Hemline', 'about page loads');
const r404 = await page.goto(`${BASE}/missing-page`);
console.log(`INFO  /missing-page status ${r404.status()} (404 page is served by Nginx in Docker)`);

// Mobile
page = await newPage({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
await page.goto(BASE + '/');
await page.waitForLoadState('networkidle');
const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
check(!overflow, 'no sideways scrolling on mobile');
await page.screenshot({ path: `${SHOTS}/home-mobile.png`, fullPage: false });
await page.click('.menu-btn');
check(await page.locator('#site-nav').isVisible(), 'mobile menu opens');
await page.goto(`${BASE}/outfit.html?id=shalwar-kameez`);
await page.waitForLoadState('networkidle');
await page.screenshot({ path: `${SHOTS}/outfit-mobile.png`, fullPage: true });

// Dark mode
page = await newPage({ viewport: { width: 1280, height: 860 }, colorScheme: 'dark' });
await page.goto(BASE + '/');
await page.waitForLoadState('networkidle');
check((await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark', 'dark mode follows the system setting');
await page.click('.theme-toggle');
check((await page.evaluate(() => document.documentElement.dataset.theme)) === 'light', 'theme toggle switches to light');
await page.click('.theme-toggle');
await page.screenshot({ path: `${SHOTS}/home-dark.png` });

check(errors.length === 0, `no console errors or failed requests${errors.length ? ': ' + errors.join(' | ') : ''}`);
await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);


