const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://localhost:5173';
const SCREENSHOT_DIR = path.join(__dirname, 'theme_screenshots');

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function main() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  await page.goto(`${BASE_URL}/#test-case-viewer`, { waitUntil: 'networkidle0' });
  await page.evaluate(async () => {
    localStorage.setItem('nila_theme', 'dark');
    document.documentElement.classList.add('dark');
    const ctx = window.__nila_app_context__;
    if (ctx) {
      ctx.setTheme('dark');
      ctx.setIsReferenceModalOpen(true);
    }
  });
  await sleep(800);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05_reference_modal_dark.png') });
  console.log('Captured 05_reference_modal_dark.png');

  await browser.close();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
