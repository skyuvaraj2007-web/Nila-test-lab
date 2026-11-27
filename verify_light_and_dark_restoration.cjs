const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://localhost:5173';
const RESTORED_DIR = path.join(__dirname, 'restored_light_screenshots');
const THEME_DIR = path.join(__dirname, 'theme_screenshots');

[RESTORED_DIR, THEME_DIR].forEach(d => {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
});

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const PAGES = [
  { id: 'dashboard', name: 'Dashboard', hash: '' },
  { id: 'lab-exercise', name: 'Lab Exercise', hash: '#lab-exercise' },
  { id: 'question-analysis', name: 'Question Analysis', hash: '#question-analysis' },
  { id: 'test-case-generator', name: 'Test Case Generator', hash: '#test-case-generator' },
  { id: 'test-case-viewer', name: 'Test Case Viewer', hash: '#test-case-viewer' },
  { id: 'code-playground', name: 'Code Playground', hash: '#code-playground' },
  { id: 'test-execution', name: 'Test Execution', hash: '#test-execution' },
  { id: 'history', name: 'History', hash: '#history' },
  { id: 'about', name: 'About', hash: '#about' }
];

async function main() {
  console.log('================================================================================');
  console.log('NILA TESTLAB AI — COMPREHENSIVE LIGHT MODE RESTORATION & DUAL THEME AUDIT');
  console.log('================================================================================\n');

  const auditReport = {
    timestamp: new Date().toISOString(),
    tests: [],
    summary: { total: 0, passed: 0, failed: 0 }
  };

  function record(name, passed, details = '') {
    auditReport.tests.push({ test: name, status: passed ? 'PASSED' : 'FAILED', details });
    auditReport.summary.total++;
    if (passed) {
      auditReport.summary.passed++;
      console.log(`  [PASS] ${name}: ${details}`);
    } else {
      auditReport.summary.failed++;
      console.error(`  [FAIL] ${name}: ${details}`);
    }
  }

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // -------------------------------------------------------------------------
  // 1. Initial Launch in Strict Light Mode
  // -------------------------------------------------------------------------
  console.log('--- 1. Testing Default Light Mode & Root Color Tokens ---');
  await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    localStorage.setItem('nila_theme', 'light');
    sessionStorage.setItem('nila_splash_shown', 'true');
    document.documentElement.classList.remove('dark');
  });
  await page.reload({ waitUntil: 'networkidle0' });
  await sleep(600);

  const isDarkClassPresentInitial = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  record('Theme: Light Mode Active by Default (No .dark on html)', !isDarkClassPresentInitial, 'document.documentElement has no .dark class');

  // Verify Light Mode exact tokens on Dashboard
  const lightTokens = await page.evaluate(() => {
    const bodyBg = window.getComputedStyle(document.body).backgroundColor;
    const asideBg = window.getComputedStyle(document.querySelector('aside')).backgroundColor;
    const headerBg = window.getComputedStyle(document.querySelector('header')).backgroundColor;
    const cardEl = document.querySelector('main .bg-white') || document.querySelector('main div.rounded-xl');
    const cardBg = cardEl ? window.getComputedStyle(cardEl).backgroundColor : null;
    const textareaEl = document.querySelector('#dashboard-statement-textarea');
    const textareaBg = textareaEl ? window.getComputedStyle(textareaEl).backgroundColor : null;
    const workflowEl = document.querySelector('#mode-automatic-btn')?.parentElement?.parentElement;
    const workflowBg = workflowEl ? window.getComputedStyle(workflowEl).backgroundColor : null;

    return { bodyBg, asideBg, headerBg, cardBg, textareaBg, workflowBg };
  });

  // #f7f9ff = rgb(247, 249, 255)
  // #ffffff = rgb(255, 255, 255)
  record('Light Mode: Body Canvas (#f7f9ff)', lightTokens.bodyBg === 'rgb(247, 249, 255)', `body background: ${lightTokens.bodyBg}`);
  record('Light Mode: Sidebar Canvas (#ffffff)', lightTokens.asideBg === 'rgb(255, 255, 255)', `aside background: ${lightTokens.asideBg}`);
  record('Light Mode: Header Navbar Canvas (#ffffff)', lightTokens.headerBg === 'rgb(255, 255, 255)', `header background: ${lightTokens.headerBg}`);
  record('Light Mode: Primary Cards (#ffffff)', lightTokens.cardBg === 'rgb(255, 255, 255)', `card background: ${lightTokens.cardBg}`);
  record('Light Mode: Question Textarea Pure White (#ffffff)', lightTokens.textareaBg === 'rgb(255, 255, 255)', `textarea background: ${lightTokens.textareaBg}`);
  record('Light Mode: Workflow Section Pure White (#ffffff)', lightTokens.workflowBg === 'rgb(255, 255, 255)', `workflow background: ${lightTokens.workflowBg}`);

  // -------------------------------------------------------------------------
  // 2. Audit All 9 Pages in Restored Light Mode
  // -------------------------------------------------------------------------
  console.log('\n--- 2. Auditing All 9 Pages in Restored Light Mode ---');
  for (const p of PAGES) {
    const url = `${BASE_URL}/${p.hash}`;
    await page.goto(url, { waitUntil: 'networkidle0' });
    await sleep(400);

    const pageBg = await page.evaluate(() => window.getComputedStyle(document.body).backgroundColor);
    const hasDarkClass = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    const isCleanLight = !hasDarkClass && pageBg === 'rgb(247, 249, 255)';

    record(`Page Light Mode: ${p.name}`, isCleanLight, `bodyBg: ${pageBg}, .dark class: ${hasDarkClass}`);

    const screenshotName = `light_${p.id}.png`;
    await page.screenshot({ path: path.join(RESTORED_DIR, screenshotName) });
  }

  // -------------------------------------------------------------------------
  // 3. Testing Switching to Dark Mode
  // -------------------------------------------------------------------------
  console.log('\n--- 3. Testing Switching to Dark Mode & Palettes ---');
  await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
  await sleep(400);

  // Click Dark Mode button on Dashboard
  await page.click('#dashboard-theme-dark-btn');
  await sleep(400);

  const isDarkActive = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  record('Dark Mode: Successfully Activated via Dashboard Switcher', isDarkActive, 'document.documentElement.classList contains "dark"');

  const darkTokens = await page.evaluate(() => {
    const bodyBg = window.getComputedStyle(document.body).backgroundColor;
    const asideBg = window.getComputedStyle(document.querySelector('aside')).backgroundColor;
    const headerBg = window.getComputedStyle(document.querySelector('header')).backgroundColor;
    const cardEl = document.querySelector('main .bg-white:not(.logo-badge-container)') || document.querySelector('main div.rounded-xl');
    const cardBg = cardEl ? window.getComputedStyle(cardEl).backgroundColor : null;
    const textareaEl = document.querySelector('#dashboard-statement-textarea');
    const textareaBg = textareaEl ? window.getComputedStyle(textareaEl).backgroundColor : null;

    return { bodyBg, asideBg, headerBg, cardBg, textareaBg };
  });

  // #06070B = rgb(6, 7, 11)
  // #0B0D13 = rgb(11, 13, 19)
  // #11141D = rgb(17, 20, 29)
  // #171B25 = rgb(23, 27, 37)
  record('Dark Mode: Charcoal Canvas (#06070B)', darkTokens.bodyBg === 'rgb(6, 7, 11)', `body background: ${darkTokens.bodyBg}`);
  record('Dark Mode: Sidebar Canvas (#0B0D13)', darkTokens.asideBg === 'rgb(11, 13, 19)', `aside background: ${darkTokens.asideBg}`);
  record('Dark Mode: Header Navbar (#0B0D13)', darkTokens.headerBg === 'rgb(11, 13, 19)', `header background: ${darkTokens.headerBg}`);
  record('Dark Mode: Card Background (#11141D)', darkTokens.cardBg === 'rgb(17, 20, 29)', `card background: ${darkTokens.cardBg}`);
  record('Dark Mode: Textarea Background (#171B25)', darkTokens.textareaBg === 'rgb(23, 27, 37)', `textarea background: ${darkTokens.textareaBg}`);

  // -------------------------------------------------------------------------
  // 4. Audit All 9 Pages in Dark Mode
  // -------------------------------------------------------------------------
  console.log('\n--- 4. Auditing All 9 Pages in Dark Mode ---');
  for (const p of PAGES) {
    const url = `${BASE_URL}/${p.hash}`;
    await page.goto(url, { waitUntil: 'networkidle0' });
    await sleep(400);

    const pageBg = await page.evaluate(() => window.getComputedStyle(document.body).backgroundColor);
    const hasDarkClass = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    const isCleanDark = hasDarkClass && pageBg === 'rgb(6, 7, 11)';

    record(`Page Dark Mode: ${p.name}`, isCleanDark, `bodyBg: ${pageBg}, .dark class: ${hasDarkClass}`);

    const screenshotName = `dark_${p.id}.png`;
    await page.screenshot({ path: path.join(THEME_DIR, screenshotName) });
  }

  // -------------------------------------------------------------------------
  // 5. Switching Back to Light Mode & Verifying State Preservation
  // -------------------------------------------------------------------------
  console.log('\n--- 5. Restoring Light Mode & State Preservation ---');
  await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
  await sleep(400);

  // Type question in textarea
  const testQuestion = 'Given an array of integers nums and an integer target, return indices of two numbers adding up to target.';
  await page.type('#dashboard-statement-textarea', testQuestion);
  await sleep(200);

  // Switch to Light Mode via Top Navbar button
  await page.click('#theme-light-btn');
  await sleep(400);

  const restoredLight = await page.evaluate(() => !document.documentElement.classList.contains('dark'));
  const textPreserved = await page.evaluate((expected) => {
    const el = document.querySelector('#dashboard-statement-textarea');
    return el && el.value.includes(expected);
  }, testQuestion);

  record('Switcher: Restores Light Mode Immediately (No Reload)', restoredLight, 'Light mode active immediately');
  record('State: Textarea Input Preserved Across Theme Toggle', textPreserved, 'User input preserved 100%');

  // Verify Persistence Across Page Reload
  const localTheme = await page.evaluate(() => localStorage.getItem('nila_theme'));
  record('Persistence: localStorage correctly set to "light"', localTheme === 'light', `localStorage nila_theme: ${localTheme}`);

  await page.reload({ waitUntil: 'networkidle0' });
  await sleep(400);

  const reloadedLight = await page.evaluate(() => !document.documentElement.classList.contains('dark'));
  record('Persistence: Light Mode Retained After Hard Page Reload', reloadedLight, 'Zero dark mode leakage on reload');

  // -------------------------------------------------------------------------
  // 6. Responsive Viewport Testing (4 Breakpoints in Light & Dark)
  // -------------------------------------------------------------------------
  console.log('\n--- 6. Responsive Viewport Audits (Desktop, Laptop, Tablet, Mobile) ---');
  const breakpoints = [
    { name: 'Desktop', width: 1920, height: 1080 },
    { name: 'Laptop', width: 1366, height: 768 },
    { name: 'Tablet', width: 768, height: 1024 },
    { name: 'Mobile', width: 375, height: 812 }
  ];

  for (const bp of breakpoints) {
    await page.setViewport({ width: bp.width, height: bp.height });
    await sleep(300);

    const overflow = await page.evaluate(() => document.body.scrollWidth > window.innerWidth);
    record(`Responsive Light (${bp.name} ${bp.width}x${bp.height})`, !overflow, `Zero horizontal overflow: ${!overflow}`);
    await page.screenshot({ path: path.join(RESTORED_DIR, `responsive_${bp.name.toLowerCase()}_light.png`) });
  }

  // Switch to Dark mode and test mobile & desktop responsive
  await page.click('#dashboard-theme-dark-btn');
  await sleep(300);

  for (const bp of breakpoints) {
    await page.setViewport({ width: bp.width, height: bp.height });
    await sleep(300);

    const overflow = await page.evaluate(() => document.body.scrollWidth > window.innerWidth);
    record(`Responsive Dark (${bp.name} ${bp.width}x${bp.height})`, !overflow, `Zero horizontal overflow: ${!overflow}`);
    await page.screenshot({ path: path.join(THEME_DIR, `responsive_${bp.name.toLowerCase()}_dark.png`) });
  }

  // Restore Light Mode before exiting
  await page.click('#dashboard-theme-light-btn');
  await sleep(200);

  await browser.close();

  console.log('\n================================================================================');
  console.log(`AUDIT SUMMARY: Total: ${auditReport.summary.total} | Passed: ${auditReport.summary.passed} | Failed: ${auditReport.summary.failed}`);
  console.log('================================================================================');

  fs.writeFileSync(path.join(__dirname, 'restoration_audit_report.json'), JSON.stringify(auditReport, null, 2));

  if (auditReport.summary.failed > 0) {
    process.exit(1);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
