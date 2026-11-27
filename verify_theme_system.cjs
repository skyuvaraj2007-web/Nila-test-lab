const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://localhost:5173';
const FINAL_LIGHT_DIR = path.join(__dirname, 'real_student_acceptance_screenshots', 'light_mode_final');
const DARK_DIR = path.join(__dirname, 'real_student_acceptance_screenshots', 'dark_mode');

[FINAL_LIGHT_DIR, DARK_DIR].forEach(d => {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
});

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

async function verifyTheme() {
  console.log('================================================================================');
  console.log('NILA TESTLAB AI — THEME SYSTEM VERIFICATION');
  console.log('Testing Light Mode Preservation, Dark Mode Palette, Toggle, and Refresh Persistence');
  console.log('================================================================================\n');

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1920,1080']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });

  // 1. Load initial page in Light Mode
  await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));

  // Ensure starting in light mode
  await page.evaluate(() => {
    localStorage.removeItem('nila_theme');
    sessionStorage.removeItem('nila_theme');
    document.documentElement.classList.remove('dark');
  });
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));

  const isDarkInitial = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  console.log(`Initial theme is dark: ${isDarkInitial} (Expected: false)`);

  // Capture final Light Mode screenshots for all views
  console.log('\n--- Capturing Final Light Mode Screenshots ---');
  for (const view of views) {
    await page.evaluate((targetView) => {
      const buttons = Array.from(document.querySelectorAll('aside nav button'));
      for (const b of buttons) {
        if (b.textContent.toLowerCase().includes(targetView.replace('-', ' '))) {
          b.click();
          break;
        }
      }
    }, view);
    await new Promise(r => setTimeout(r, 500));
    const p = path.join(FINAL_LIGHT_DIR, `${view}_light_final.png`);
    await page.screenshot({ path: p, fullPage: true });
    console.log(`Saved: ${p}`);
  }

  // 2. Click Theme Toggle to switch to Dark Mode
  console.log('\n--- Toggling to Dark Mode ---');
  const toggleBtn = await page.$('#theme-toggle-btn');
  if (!toggleBtn) {
    throw new Error('Theme toggle button #theme-toggle-btn not found in header!');
  }
  await toggleBtn.click();
  await new Promise(r => setTimeout(r, 600));

  const isDarkAfterToggle = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  console.log(`Theme is dark after toggle: ${isDarkAfterToggle} (Expected: true)`);

  // Verify Dark Mode palette computed styles
  const colors = await page.evaluate(() => {
    const bodyBg = window.getComputedStyle(document.body).backgroundColor;
    const aside = document.querySelector('aside');
    const header = document.querySelector('header');
    const asideBg = aside ? window.getComputedStyle(aside).backgroundColor : null;
    const headerBg = header ? window.getComputedStyle(header).backgroundColor : null;
    return { bodyBg, asideBg, headerBg };
  });
  console.log('Dark mode computed colors:', colors);

  // Capture Dark Mode screenshots for all views
  console.log('\n--- Capturing Dark Mode Screenshots ---');
  for (const view of views) {
    await page.evaluate((targetView) => {
      const buttons = Array.from(document.querySelectorAll('aside nav button'));
      for (const b of buttons) {
        if (b.textContent.toLowerCase().includes(targetView.replace('-', ' '))) {
          b.click();
          break;
        }
      }
    }, view);
    await new Promise(r => setTimeout(r, 500));
    const p = path.join(DARK_DIR, `${view}_dark.png`);
    await page.screenshot({ path: p, fullPage: true });
    console.log(`Saved: ${p}`);
  }

  // 3. Test persistence across page reload
  console.log('\n--- Testing Persistence across Page Reload ---');
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));

  const isDarkAfterReload = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  const storedTheme = await page.evaluate(() => localStorage.getItem('nila_theme'));
  console.log(`Theme is dark after reload: ${isDarkAfterReload} (Expected: true)`);
  console.log(`Stored localStorage theme: ${storedTheme} (Expected: 'dark')`);

  // 4. Toggle back to Light Mode
  console.log('\n--- Toggling back to Light Mode ---');
  await page.click('#theme-toggle-btn');
  await new Promise(r => setTimeout(r, 500));

  const isDarkAfterReturn = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  const returnStoredTheme = await page.evaluate(() => localStorage.getItem('nila_theme'));
  console.log(`Theme is dark after return: ${isDarkAfterReturn} (Expected: false)`);
  console.log(`Stored localStorage theme: ${returnStoredTheme} (Expected: 'light')`);

  await browser.close();

  const success = !isDarkInitial && isDarkAfterToggle && isDarkAfterReload && !isDarkAfterReturn && (storedTheme === 'dark') && (returnStoredTheme === 'light');
  console.log(`\nTheme Verification Overall Status: ${success ? 'PASSED' : 'FAILED'}`);
  process.exit(success ? 0 : 1);
}

verifyTheme().catch(err => {
  console.error('Theme verification failed with error:', err);
  process.exit(1);
});
