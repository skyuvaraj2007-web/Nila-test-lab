const fs = require('fs');
const path = require('path');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const BASE_URL = 'http://localhost:5173';
const OUT_DIR = path.join(__dirname, 'real_student_acceptance_screenshots', 'light_mode_original');

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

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

async function capture() {
  console.log('Launching browser to capture baseline Light Mode screenshots...');
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1920,1080']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });

  await page.goto(BASE_URL, { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1000));

  for (const view of views) {
    console.log(`Navigating to view: ${view}`);
    await page.evaluate((v) => {
      window.__appContextNavigate ? window.__appContextNavigate(v) : null;
    }, view);

    // If helper not on window, click sidebar button
    const btnSelector = `aside button:nth-child(${views.indexOf(view) + 1})`;
    try {
      const clicked = await page.evaluate((targetView) => {
        // Try finding button with text matching
        const buttons = Array.from(document.querySelectorAll('aside nav button'));
        for (const b of buttons) {
          if (b.textContent.toLowerCase().includes(targetView.replace('-', ' '))) {
            b.click();
            return true;
          }
        }
        return false;
      }, view);
      await new Promise(r => setTimeout(r, 600));
    } catch (e) {}

    const screenshotPath = path.join(OUT_DIR, `${view}_light_baseline.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`Saved screenshot: ${screenshotPath}`);
  }

  await browser.close();
  console.log('Baseline Light Mode capture complete!');
}

capture().catch(err => {
  console.error('Error during baseline capture:', err);
  process.exit(1);
});
