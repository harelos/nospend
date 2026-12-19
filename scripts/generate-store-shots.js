#!/usr/bin/env node
// NoSpend: the 5 Google Play phone screenshots (1080x1920 PNG, opaque), made from the REAL app in this folder.
//
// The app is served at its production address (https://harelos.github.io/nospend/), answered from this folder,
// nothing goes online. The phone is seeded with one realistic No-Buy January: 14 green days in a row at $10/day
// plus 7 resisted impulses ($272) = "$412" total cash saved, "14-day green streak". Every caption number is
// read from the seeded phone, never typed in.
//
// Usage:   node scripts/generate-store-shots.js [outDir]        (default: store/screenshots)
// Needs:   playwright or playwright-core (NODE_PATH or PW_MODULE=<path>), and Chromium
//          (CHROME=<path to chrome> or Playwright's own browser).
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'store', 'screenshots'));
const HOST = 'https://harelos.github.io/nospend/';

function loadPlaywright() {
  const tries = [process.env.PW_MODULE, 'playwright', 'playwright-core'].filter(Boolean);
  for (const t of tries) { try { return require(t); } catch (e) { /* next */ } }
  throw new Error('Playwright not found: npm i -D playwright-core, or set PW_MODULE=/path/to/playwright-core');
}

// ---- the seeded phone: same data every run ----
const DAILY = 10;
const IMPULSES = [ // item, $, category, day of December/January (local)
  ['Late-night takeout', 38, 'Takeout & delivery', '2027-01-02T22:40'],
  ['Noise-cancelling headphones', 89, 'Amazon at night', '2027-01-04T23:15'],
  ['Oat latte', 6, 'Coffee runs', '2027-01-06T08:20'],
  ['Running shoes (3rd pair)', 54, 'Online shopping', '2027-01-08T13:05'],
  ['Pastry + latte', 7, 'Coffee runs', '2027-01-10T08:40'],
  ['Sushi delivery', 42, 'Takeout & delivery', '2027-01-12T20:30'],
  ['Phone case + charger', 36, 'Amazon at night', '2027-01-14T23:50'],
];
function phone() {
  const days = {};
  for (let d = 1; d <= 14; d++) days['2027-01-' + String(d).padStart(2, '0')] = 'saved';
  const state = { v: 2, preset: 'jan', name: 'No-Buy January', start: '2027-01-01', len: 31, daily: DAILY, days, red: ['Takeout & delivery', 'Amazon at night', 'Coffee runs'], green: ['Rent', 'Groceries', 'Bills'] };
  const impulses = IMPULSES.map(([item, amt, cat, at], i) => ({ id: i + 1, t: new Date(at + ':00-05:00').getTime(), item, amt, cat }));
  const resisted = impulses.reduce((a, x) => a + x.amt, 0);
  return { state, impulses, resisted, green: 14, total: resisted + 14 * DAILY };
}
const P = phone();

// ---- the five screens (clock: New York) ----
const SHOTS = [
  {
    file: '01-cash-saved.png', at: '2027-01-15T09:10:00', title: `$${P.total} saved. Real cash.`, sub: 'Every impulse you resist lands in one number you can watch grow.',
    async prep() {},
  },
  {
    file: '02-resist.png', at: '2027-01-15T12:35:00', title: 'Put it back? Log it in 3 seconds', sub: 'One button: what you almost bought and what it cost.',
    async prep(page) {
      await page.click('[data-act=resist]');
      await page.fill('#rItem', 'Takeout & delivery');
      await page.fill('#rAmt', '27');
      await page.evaluate(() => document.activeElement && document.activeElement.blur());
    },
  },
  {
    file: '03-green-streak.png', at: '2027-01-15T09:12:00', title: '14-day green streak', sub: 'Green days and slips on one calendar. A slip is logged, and you move on.',
    async prep(page) { await page.click('[data-tab=cal]'); },
  },
  {
    file: '04-triggers-goal.png', at: '2027-01-15T09:14:00', title: 'See where your money tries to leak', sub: 'Your biggest triggers, a 2027 total and a goal that fills as you resist.',
    async prep(page) { await page.click('[data-tab=vault]'); await page.evaluate(() => { const c = document.querySelector('#catCard'); window.scrollTo(0, c.getBoundingClientRect().top + window.scrollY - 24); }); },
  },
  {
    file: '05-challenges.png', at: '2026-12-28T20:05:00', fresh: true, title: 'No-Buy January. Or all of 2027.', sub: 'Pick a challenge in one tap. A 7-day reset if you want to start small.',
    async prep() {},
  },
];

async function main() {
  const { chromium } = loadPlaywright();
  fs.mkdirSync(OUT, { recursive: true });
  const raw = fs.mkdtempSync(path.join(require('os').tmpdir(), 'ns-shots-'));
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--headless=new'] });
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };
  const report = [];
  try {
    for (const shot of SHOTS) {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'en-US', timezoneId: 'America/New_York', serviceWorkers: 'block', colorScheme: 'dark' });
      await ctx.route(HOST + '**', (route) => {
        const rel = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/nospend\/?/, '') || 'index.html';
        const f = path.join(ROOT, rel);
        if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return route.fulfill({ status: 404, body: 'not found' });
        return route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': types[path.extname(f)] || 'application/octet-stream' } });
      });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      const at = new Date(shot.at + '-05:00').getTime();
      await page.clock.install({ time: at });
      await page.clock.pauseAt(at);
      const data = shot.fresh ? {} : {
        ns_state: P.state, ns_impulses: P.impulses, ns_flags: { pw3: true }, ns_goal: { name: 'Lisbon trip', target: 1200 },
        ns_ent: { pro: true }, gk_NoSpend_review: 'done',
      };
      await page.goto(HOST);
      await page.evaluate((d) => { localStorage.clear(); for (const [k, v] of Object.entries(d)) localStorage.setItem(k, JSON.stringify(v)); }, data);
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      await shot.prep(page);
      await page.waitForTimeout(500);
      const seen = await page.evaluate(() => ({ total: (document.querySelector('#total') || {}).textContent, streak: (document.querySelector('#sStreak') || {}).textContent, paywall: !!document.querySelector('#pwOv.open'), review: !!document.querySelector('.gk-ov,.tbg-ov') }));
      if (seen.paywall || seen.review) throw new Error(shot.file + ': an overlay is open');
      if (!shot.fresh && (seen.total !== '$' + P.total || seen.streak !== '14')) throw new Error(shot.file + ': the phone shows ' + JSON.stringify(seen) + ', expected $' + P.total + ' and 14');
      await page.evaluate(() => { const t = document.querySelector('.toast'); if (t) t.remove(); });
      await page.screenshot({ path: path.join(raw, shot.file) });
      if (errors.length) throw new Error(shot.file + ': page error ' + errors[0]);
      report.push({ file: shot.file, ...seen });
      await ctx.close();
    }
    // the store frame: caption on top, the app below, 1080x1920, opaque
    const font = 'data:font/woff2;base64,' + fs.readFileSync(path.join(ROOT, 'fonts', 'inter-latin.woff2')).toString('base64');
    const frame = await browser.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    const fp = await frame.newPage();
    for (const shot of SHOTS) {
      const img = 'data:image/png;base64,' + fs.readFileSync(path.join(raw, shot.file)).toString('base64');
      await fp.setContent(`<!doctype html><html><head><style>
@font-face{font-family:I;src:url(${font}) format('woff2');font-weight:400 800}
html,body{margin:0;width:1080px;height:1920px;background:#0F1419;overflow:hidden}
body{background:radial-gradient(900px 560px at 50% 0%,rgba(16,185,129,.16),rgba(15,20,25,0) 70%),#0F1419}
.cap{position:absolute;left:80px;right:80px;top:116px;text-align:center}
h1{margin:0;font:800 74px/1.08 I,sans-serif;letter-spacing:-.03em;color:#EEF2F4}
h1 b{color:#34D399;font-weight:800}
p{margin:24px 0 0;font:500 34px/1.4 I,sans-serif;color:#9AA7B0}
.ph{position:absolute;left:180px;top:400px;width:720px;height:1440px;border-radius:56px;overflow:hidden;border:2px solid rgba(255,255,255,.10);box-shadow:0 40px 120px rgba(0,0,0,.6)}
.ph img{display:block;width:720px;height:1440px}
</style></head><body><div class="cap"><h1>${shot.title.replace(/(\$\d[\d,]*|14-day)/, '<b>$1</b>')}</h1><p>${shot.sub}</p></div><div class="ph"><img src="${img}"></div></body></html>`);
      await fp.evaluate(() => document.fonts.ready);
      await fp.waitForTimeout(150);
      await fp.screenshot({ path: path.join(OUT, shot.file), omitBackground: false });
    }
    await frame.close();
  } finally {
    await browser.close();
    fs.rmSync(raw, { recursive: true, force: true });
  }
  console.log(JSON.stringify({ out: OUT, shots: report, seeded: { total: P.total, resisted: P.resisted, impulses: P.impulses.length, green_streak: 14, daily: DAILY } }, null, 1));
}

main().catch((e) => { console.error(e); process.exit(1); });
