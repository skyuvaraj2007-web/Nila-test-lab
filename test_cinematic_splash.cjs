const fs = require('fs');
const path = require('path');
const puppeteer = require('./frontend/node_modules/puppeteer-core');

const FRONTEND_URL = 'http://localhost:5173';
const OUT_DIR = path.resolve(__dirname, 'splash_screenshots');
const ARTIFACT_DIR = 'C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/splash_screenshots';

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

function findChrome() {
  for (const p of [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ]) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Chrome/Edge executable not found');
}

async function testViewport(browser, name, viewport) {
  const page = await browser.newPage();
  await page.setViewport(viewport);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto(FRONTEND_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForSelector('#nila-splash-screen', { timeout: 10000 });
  const start = Date.now();

  const captureAt = async (ms, label) => {
    const wait = ms - (Date.now() - start);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    const file = path.join(OUT_DIR, `${name}_${label}.png`);
    await page.screenshot({ path: file });
    fs.copyFileSync(file, path.join(ARTIFACT_DIR, `${name}_${label}.png`));
  };

  await captureAt(500, '01_trails');
  await captureAt(1400, '02_symbol_orbit');
  await captureAt(2400, '03_full_logo');
  await captureAt(3400, '04_brand_shine');
  await captureAt(4350, '05_explosion_sweep');

  // Wait until just after 5000ms -> splash must dismiss and reveal homepage
  const remaining = 5350 - (Date.now() - start);
  if (remaining > 0) await new Promise((r) => setTimeout(r, remaining));

  const splashStillVisible = await page.evaluate(() => Boolean(document.getElementById('nila-splash-screen')));
  const sessionFlag = await page.evaluate(() => sessionStorage.getItem('nila_splash_shown'));
  await captureAt(5400, '06_homepage_revealed');

  // Verify internal navigation does NOT re-trigger splash
  await page.evaluate(() => window.__nila_app_context__?.navigate('about'));
  await new Promise((r) => setTimeout(r, 200));
  const splashOnNav = await page.evaluate(() => Boolean(document.getElementById('nila-splash-screen')));

  await page.close();

  if (splashStillVisible) throw new Error(`${name}: Splash still visible after 5.35s`);
  if (sessionFlag !== 'true') throw new Error(`${name}: nila_splash_shown not set`);
  if (splashOnNav) throw new Error(`${name}: Splash reappeared on internal navigation`);
  if (errors.length > 0) throw new Error(`${name}: Console errors: ${errors.join('; ')}`);

  console.log(`[PASS] ${name.toUpperCase()} (${viewport.width}x${viewport.height}): 5s sequence verified, dismissed cleanly, 0 errors`);
}

async function main() {
  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  await testViewport(browser, 'desktop', { width: 1440, height: 900 });
  await testViewport(browser, 'mobile', { width: 390, height: 844 });

  await browser.close();
  console.log('ALL CINEMATIC SPLASH SCREEN TESTS PASSED (DESKTOP + MOBILE)');
}

main().catch((err) => {
  console.error('SPLASH TEST FAILED:', err);
  process.exit(1);
});
