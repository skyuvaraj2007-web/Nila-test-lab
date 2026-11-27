const fs = require('fs');
const path = require('path');
const puppeteer = require('./frontend/node_modules/puppeteer-core');

const FRONTEND_URL = 'http://localhost:5173';
const OUT_DIR = path.resolve(__dirname, 'responsive_screenshots');
const ARTIFACT_DIR = 'C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/responsive_screenshots';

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

async function main() {
  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto(FRONTEND_URL, { waitUntil: 'networkidle2', timeout: 30000 });
  await page.evaluate(() => sessionStorage.setItem('nila_splash_shown', 'true'));
  await page.reload({ waitUntil: 'networkidle2', timeout: 30000 });
  await page.waitForFunction(() => Boolean(window.__nila_app_context__), { timeout: 15000 });

  await page.evaluate(() => {
    const ctx = window.__nila_app_context__;
    ctx.setTitle('Character Frequency');
    ctx.setStatement('Given an input string, count character frequency in order of first appearance.');
    ctx.setSelectedLanguage('python');
    ctx.setCode('def solve(s):\n    for ch in s:\n        print(ch)\n');
    ctx.setTestCases([
      { id: 'TC-01', category: 'Basic', explanation: 'Multiline frequency check', input: 'level', expected_output: 'l 2\ne 2\nv 1', is_valid: true, reference_verified: true },
      { id: 'TC-02', category: 'Boundary', explanation: 'Longer output check', input: 'hello', expected_output: 'h 1\ne 1\nl 2\no 1', is_valid: true, reference_verified: true }
    ]);
    ctx.setExecutionResults({
      overall_status: 'PASS',
      passed: 2,
      total: 2,
      results: [
        { id: 'TC-01', category: 'Basic', input: 'level', expected_output: 'l 2\ne 2\nv 1', actual_output: 'l 2\ne 2\nv 1', status: 'PASSED', duration_ms: 14 },
        { id: 'TC-02', category: 'Boundary', input: 'hello', expected_output: 'h 1\ne 1\nl 2\no 1', actual_output: 'h 1\ne 1\nl 2\no 1', status: 'PASSED', duration_ms: 11 }
      ]
    });
  });

  const viewports = [
    { name: 'small_mobile', width: 320, height: 640 },
    { name: 'mobile', width: 375, height: 812 },
    { name: 'large_mobile', width: 430, height: 932 },
    { name: 'tablet_portrait', width: 768, height: 1024 },
    { name: 'tablet_landscape', width: 1024, height: 768 },
    { name: 'laptop', width: 1366, height: 768 },
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'large_desktop', width: 1920, height: 1080 }
  ];

  const views = [
    'dashboard',
    'lab-exercise',
    'question-analysis',
    'test-case-generator',
    'test-case-viewer',
    'code-playground',
    'test-execution',
    'history',
    'about'
  ];

  const results = [];

  for (const vp of viewports) {
    await page.setViewport({ width: vp.width, height: vp.height });
    const vpOverflows = [];

    for (const v of views) {
      await page.evaluate((viewName) => window.__nila_app_context__.navigate(viewName), v);
      await new Promise((r) => setTimeout(r, 100));
      const metrics = await page.evaluate(() => ({
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth
      }));
      if (metrics.scrollW > metrics.innerW) {
        vpOverflows.push({ view: v, scrollW: metrics.scrollW, innerW: metrics.innerW });
      }
    }

    // Verify mobile drawer open/close on <1024px
    if (vp.width < 1024) {
      await page.click('button[aria-label="Open navigation"]');
      await new Promise((r) => setTimeout(r, 150));
      const closeBtnExists = await page.evaluate(() => Boolean(document.querySelector('button[aria-label="Close navigation"]')));
      if (!closeBtnExists) throw new Error(`${vp.name}: Mobile drawer failed to open`);
      await page.click('button[aria-label="Close navigation"]');
      await new Promise((r) => setTimeout(r, 150));
    }

    // Capture screenshots for Mobile (375x812), Tablet (768x1024), and Laptop (1366x768)
    if (vp.name === 'mobile' || vp.name === 'tablet_portrait' || vp.name === 'laptop') {
      await page.evaluate(() => window.__nila_app_context__.navigate('test-case-viewer'));
      await new Promise((r) => setTimeout(r, 150));
      const shotPath = path.join(OUT_DIR, `${vp.name}_test_case_viewer.png`);
      await page.screenshot({ path: shotPath });
      fs.copyFileSync(shotPath, path.join(ARTIFACT_DIR, `${vp.name}_test_case_viewer.png`));

      if (vp.name === 'mobile') {
        await page.evaluate(() => window.__nila_app_context__.navigate('code-playground'));
        await new Promise((r) => setTimeout(r, 150));
        const pgShot = path.join(OUT_DIR, 'mobile_code_playground.png');
        await page.screenshot({ path: pgShot });
        fs.copyFileSync(pgShot, path.join(ARTIFACT_DIR, 'mobile_code_playground.png'));
      }
    }

    if (vpOverflows.length > 0) {
      throw new Error(`Horizontal overflow on ${vp.name} (${vp.width}x${vp.height}): ${JSON.stringify(vpOverflows)}`);
    }

    results.push({ viewport: `${vp.name} (${vp.width}x${vp.height})`, routesChecked: views.length, overflows: 0, status: 'PASS' });
    console.log(`[PASS] ${vp.name} (${vp.width}x${vp.height}): 9/9 routes, 0 overflows`);
  }

  // Verify Dark Mode toggle works cleanly without errors
  await page.setViewport({ width: 375, height: 812 });
  await page.click('#theme-dark-btn');
  await new Promise((r) => setTimeout(r, 100));
  const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  if (!isDark) throw new Error('Dark mode failed to activate');
  await page.click('#theme-light-btn');

  await browser.close();
  if (errors.length > 0) throw new Error(`Page errors: ${errors.join('; ')}`);
  console.log('ALL 8 VIEWPORTS x 9 ROUTES RESPONSIVE TESTS PASSED (0 errors)');
}

main().catch((err) => {
  console.error('RESPONSIVE TEST FAILED:', err);
  process.exit(1);
});
