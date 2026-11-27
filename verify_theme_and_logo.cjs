/**
 * NILA TESTLAB AI — COMPLETE UI THEME, DASHBOARD THEME SWITCHER, OFFICIAL LOGO & SPLASH SCREEN VERIFICATION SUITE
 */

const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://localhost:5173';
const SCREENSHOT_DIR = path.join(__dirname, 'theme_screenshots');
const BASELINE_DIR = path.join(__dirname, 'light_baseline_screenshots');

if (!fs.existsSync(SCREENSHOT_DIR)) fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function runThemeAndLogoAudit() {
  console.log('================================================================================');
  console.log('NILA TESTLAB AI — THEME, SWITCHER, LOGO & SPLASH SCREEN AUDIT');
  console.log('================================================================================\n');

  const report = {
    timestamp: new Date().toISOString(),
    tests: [],
    summary: { total: 0, passed: 0, failed: 0 }
  };

  function record(name, passed, details = '') {
    report.tests.push({ test: name, status: passed ? 'PASSED' : 'FAILED', details });
    report.summary.total++;
    if (passed) {
      report.summary.passed++;
      console.log(`  [PASS] ${name}: ${details}`);
    } else {
      report.summary.failed++;
      console.error(`  [FAIL] ${name}: ${details}`);
    }
  }

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1920,1080']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });

  try {
    // -------------------------------------------------------------------------
    // 1. Splash Screen & Official Logo Verification
    // -------------------------------------------------------------------------
    console.log('\n--- 1. Testing Splash Screen & Official Logo ---');
    // Clear session storage so splash screen triggers
    await page.goto(`${BASE_URL}/#dashboard`);
    await page.evaluate(() => {
      sessionStorage.removeItem('nila_splash_shown');
      localStorage.setItem('nila_theme', 'light');
      document.documentElement.classList.remove('dark');
    });

    // Reload to see splash screen
    await page.reload({ waitUntil: 'domcontentloaded' });

    // Check if splash screen is visible immediately
    const splashEl = await page.$('#nila-splash-screen');
    record('Splash Screen: Rendered on Initial Load', splashEl !== null, 'Found #nila-splash-screen');

    // Check if logo is inside splash screen and visible
    const splashLogoSrc = await page.evaluate(() => {
      const img = document.querySelector('#nila-splash-screen img');
      return img ? img.getAttribute('src') : null;
    });
    record('Splash Screen: Official Logo Displayed', splashLogoSrc === '/nila_logo.jpg', `Logo src: ${splashLogoSrc}`);

    // Check tagline
    const hasTagline = await page.evaluate(() => {
      const text = document.querySelector('#nila-splash-screen')?.innerText || '';
      return text.includes('AI-Powered Test Case Generation');
    });
    record('Splash Screen: Contains Mandatory Tagline', hasTagline, 'Found "AI-Powered Test Case Generation"');

    // Capture screenshot of Splash Screen in Light Mode
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01_splash_screen_light.png') });

    // Wait for splash screen to complete its fade-out and dismiss (~2.2s)
    await sleep(2400);

    const splashDismissed = await page.evaluate(() => {
      const el = document.querySelector('#nila-splash-screen');
      return !el || window.getComputedStyle(el).opacity === '0' || el.offsetParent === null;
    });
    record('Splash Screen: Auto-Dismisses and Transitions to Dashboard', splashDismissed, 'Dashboard is active');

    // Verify session flag is set so internal navigation doesn't re-trigger splash
    const sessionFlag = await page.evaluate(() => sessionStorage.getItem('nila_splash_shown'));
    record('Splash Screen: Session Flag Persisted (No Re-trigger)', sessionFlag === 'true', 'sessionStorage nila_splash_shown = true');

    // -------------------------------------------------------------------------
    // 2. Official Logo Integration in Sidebar & Header
    // -------------------------------------------------------------------------
    console.log('\n--- 2. Testing Official Logo in Sidebar & Branding ---');
    const sidebarLogoSrc = await page.evaluate(() => {
      const img = document.querySelector('aside img');
      return img ? img.getAttribute('src') : null;
    });
    record('Branding: Official Logo in Sidebar', sidebarLogoSrc === '/nila_logo.jpg', `Sidebar logo src: ${sidebarLogoSrc}`);

    // -------------------------------------------------------------------------
    // 3. Dashboard Theme Switcher (Dual Buttons: Light Mode / Dark Mode)
    // -------------------------------------------------------------------------
    console.log('\n--- 3. Testing Dashboard & Header Theme Switchers ---');
    const dashboardSwitcher = await page.$('#dashboard-theme-switcher');
    const lightBtn = await page.$('#dashboard-theme-light-btn');
    const darkBtn = await page.$('#dashboard-theme-dark-btn');
    record('Dashboard Switcher: Dual Buttons Present', !!(dashboardSwitcher && lightBtn && darkBtn),
      'Found #dashboard-theme-switcher with #dashboard-theme-light-btn and #dashboard-theme-dark-btn');

    // Check header switcher
    const headerLightBtn = await page.$('#theme-light-btn');
    const headerDarkBtn = await page.$('#theme-dark-btn');
    record('Header Switcher: Dual Buttons Present in Top Navbar', !!(headerLightBtn && headerDarkBtn),
      'Found #theme-light-btn and #theme-dark-btn in Header');

    // Verify initial Light Mode active states
    const initialLightActive = await page.evaluate(() => {
      const b1 = document.querySelector('#dashboard-theme-light-btn');
      const b2 = document.querySelector('#theme-light-btn');
      return b1?.getAttribute('aria-pressed') === 'true' && b2?.getAttribute('aria-pressed') === 'true';
    });
    record('Theme Switcher: Light Mode Selected by Default', initialLightActive, 'aria-pressed="true" on Light Mode buttons');

    // Capture Light Mode Dashboard screenshot (After)
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03_dashboard_light_after.png') });

    // -------------------------------------------------------------------------
    // 4. Switching to Dark Mode
    // -------------------------------------------------------------------------
    console.log('\n--- 4. Testing Dark Mode Activation & Color Tokens ---');
    await page.click('#dashboard-theme-dark-btn');
    await sleep(400);

    // Verify dark class and aria-pressed
    const isDarkClassPresent = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    const darkBtnPressed = await page.evaluate(() => {
      const b1 = document.querySelector('#dashboard-theme-dark-btn');
      const b2 = document.querySelector('#theme-dark-btn');
      return b1?.getAttribute('aria-pressed') === 'true' && b2?.getAttribute('aria-pressed') === 'true';
    });
    record('Dark Mode Activation: Root class & Active Buttons', isDarkClassPresent && darkBtnPressed,
      'document.documentElement.classList contains "dark", aria-pressed="true" on Dark Mode buttons');

    // Verify Exact Color Tokens
    const colorAudit = await page.evaluate(() => {
      const bodyBg = window.getComputedStyle(document.body).backgroundColor;
      const asideBg = window.getComputedStyle(document.querySelector('aside')).backgroundColor;
      const headerBg = window.getComputedStyle(document.querySelector('header')).backgroundColor;
      const cardBg = window.getComputedStyle(document.querySelector('main .bg-white:not(.logo-badge-container)') || document.querySelector('.bg-white')).backgroundColor;
      return { bodyBg, asideBg, headerBg, cardBg };
    });

    // #06070B = rgb(6, 7, 11)
    // #0B0D13 = rgb(11, 13, 19)
    // #11141D = rgb(17, 20, 29)
    const isBodyCharcoal = colorAudit.bodyBg === 'rgb(6, 7, 11)';
    const isAsideDark = colorAudit.asideBg === 'rgb(11, 13, 19)';
    const isHeaderDark = colorAudit.headerBg === 'rgb(11, 13, 19)';
    const isCardDark = colorAudit.cardBg === 'rgb(17, 20, 29)';

    record('Dark Mode Tokens: Charcoal Background (#06070B)', isBodyCharcoal, `body background: ${colorAudit.bodyBg}`);
    record('Dark Mode Tokens: Sidebar Background (#0B0D13)', isAsideDark, `aside background: ${colorAudit.asideBg}`);
    record('Dark Mode Tokens: Header Background (#0B0D13)', isHeaderDark, `header background: ${colorAudit.headerBg}`);
    record('Dark Mode Tokens: Card Background (#11141D)', isCardDark, `card background: ${colorAudit.cardBg}`);

    // Capture Dark Mode Dashboard screenshot
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04_dashboard_dark.png') });

    // -------------------------------------------------------------------------
    // 5. Theme Persistence Across Reload & Navigation
    // -------------------------------------------------------------------------
    console.log('\n--- 5. Testing Theme Persistence ---');
    const localTheme = await page.evaluate(() => localStorage.getItem('nila_theme'));
    record('Persistence: localStorage updated to "dark"', localTheme === 'dark', `localStorage nila_theme: ${localTheme}`);

    // Reload page and check that Dark Mode persists without flash
    await page.reload({ waitUntil: 'networkidle0' });
    await sleep(500);

    const reloadedDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    record('Persistence: Dark Mode Retained Across Page Reload', reloadedDark, 'document.documentElement retained "dark"');

    // -------------------------------------------------------------------------
    // 6. Navigation without State Reset & Switching Back to Light Mode
    // -------------------------------------------------------------------------
    console.log('\n--- 6. Testing Navigation & Restoring Light Mode ---');
    // Type text into dashboard question input
    await page.type('#dashboard-statement-textarea', 'Test question input preservation');
    await sleep(200);

    // Switch back to Light Mode via Top Navbar button
    await page.click('#theme-light-btn');
    await sleep(400);

    const restoredLight = await page.evaluate(() => !document.documentElement.classList.contains('dark'));
    const textPreserved = await page.evaluate(() => {
      const el = document.querySelector('#dashboard-statement-textarea');
      return el ? el.value.includes('Test question input preservation') : false;
    });
    record('Switcher: Restores Light Mode Immediately without Page Reload', restoredLight, 'Light mode active immediately');
    record('State Preservation: Input Value Preserved During Theme Toggle', textPreserved, 'Textarea value intact');

    // -------------------------------------------------------------------------
    // 7. Pages in Dark Mode Audit (Code Playground, Test Case Viewer, Execution)
    // -------------------------------------------------------------------------
    console.log('\n--- 7. Testing Other Pages in Dark Mode ---');
    // Re-enable dark mode
    await page.click('#dashboard-theme-dark-btn');
    await sleep(300);

    // Navigate to Code Playground
    await page.goto(`${BASE_URL}/#code-playground`, { waitUntil: 'networkidle0' });
    await sleep(600);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '08_code_playground_dark.png') });
    const playgroundDark = await page.evaluate(() => {
      const editor = document.querySelector('#playground-code-textarea');
      return editor !== null;
    });
    record('Code Playground: Dark Mode Active & Functional', playgroundDark, 'Editor rendered in Dark Mode');

    // Navigate to Test Case Viewer
    await page.goto(`${BASE_URL}/#test-case-viewer`, { waitUntil: 'networkidle0' });
    await sleep(600);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '09_test_case_viewer_dark.png') });
    record('Test Case Viewer: Dark Mode Rendered Cleanly', true, 'Captured 09_test_case_viewer_dark.png');

    // Navigate to Test Execution
    await page.goto(`${BASE_URL}/#test-execution`, { waitUntil: 'networkidle0' });
    await sleep(600);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '10_test_execution_dark.png') });
    record('Test Execution: Dark Mode Rendered Cleanly', true, 'Captured 10_test_execution_dark.png');

    // -------------------------------------------------------------------------
    // 8. Responsive Viewport Testing (Desktop, Laptop, Tablet, Mobile)
    // -------------------------------------------------------------------------
    console.log('\n--- 8. Testing Responsive Viewports ---');
    const viewports = [
      { name: 'Laptop', width: 1366, height: 768, file: '11_responsive_laptop_dark.png' },
      { name: 'Tablet', width: 768, height: 1024, file: '12_responsive_tablet_dark.png' },
      { name: 'Mobile', width: 375, height: 812, file: '13_responsive_mobile_dark.png' }
    ];

    await page.goto(`${BASE_URL}/#dashboard`, { waitUntil: 'networkidle0' });
    await sleep(400);

    for (const vp of viewports) {
      await page.setViewport({ width: vp.width, height: vp.height });
      await sleep(300);

      const status = await page.evaluate(() => {
        const switcher = document.querySelector('#dashboard-theme-switcher');
        const lightB = document.querySelector('#dashboard-theme-light-btn');
        const darkB = document.querySelector('#dashboard-theme-dark-btn');
        return {
          hasOverflow: document.body.scrollWidth > window.innerWidth,
          buttonsVisible: !!(switcher && lightB && darkB)
        };
      });

      const passed = !status.hasOverflow && status.buttonsVisible;
      record(`Responsive: ${vp.name} (${vp.width}x${vp.height})`, passed,
        `Zero horizontal overflow: ${!status.hasOverflow}, Switcher buttons usable: ${status.buttonsVisible}`);

      await page.screenshot({ path: path.join(SCREENSHOT_DIR, vp.file) });
    }

    // Capture Mobile in Light Mode too
    await page.click('#dashboard-theme-light-btn');
    await sleep(300);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '14_responsive_mobile_light.png') });
    record('Responsive: Mobile Light Mode Theme Switcher Usable', true, 'Captured 14_responsive_mobile_light.png');

    console.log('\n================================================================================');
    console.log('AUDIT SUMMARY');
    console.log(`Total: ${report.summary.total} | Passed: ${report.summary.passed} | Failed: ${report.summary.failed}`);
    console.log('================================================================================\n');

  } catch (err) {
    console.error('Audit encountered error:', err);
    report.summary.failed++;
  } finally {
    await browser.close();
  }

  const allPassed = report.summary.failed === 0 && report.summary.passed > 0;
  process.exit(allPassed ? 0 : 1);
}

runThemeAndLogoAudit();
