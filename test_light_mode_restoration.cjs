const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://localhost:5173';
const TEST_DIR = path.join(__dirname, 'restored_light_screenshots');

if (!fs.existsSync(TEST_DIR)) fs.mkdirSync(TEST_DIR, { recursive: true });

async function main() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // Load dashboard and force light mode
  await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    localStorage.setItem('nila_theme', 'light');
    sessionStorage.setItem('nila_splash_shown', 'true');
    document.documentElement.classList.remove('dark');
  });
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));

  // Inspect computed styles of body, aside, main card, workflow section, and textarea
  const styles = await page.evaluate(() => {
    const bodyBg = window.getComputedStyle(document.body).backgroundColor;
    const asideBg = window.getComputedStyle(document.querySelector('aside')).backgroundColor;
    const headerBg = window.getComputedStyle(document.querySelector('header')).backgroundColor;
    const cardEl = document.querySelector('main .bg-white') || document.querySelector('main div');
    const cardBg = cardEl ? window.getComputedStyle(cardEl).backgroundColor : 'none';
    const textareaEl = document.querySelector('#dashboard-statement-textarea');
    const textareaBg = textareaEl ? window.getComputedStyle(textareaEl).backgroundColor : 'none';
    const textareaColor = textareaEl ? window.getComputedStyle(textareaEl).color : 'none';
    const workflowEl = document.querySelector('#mode-automatic-btn')?.parentElement?.parentElement;
    const workflowBg = workflowEl ? window.getComputedStyle(workflowEl).backgroundColor : 'none';

    return { bodyBg, asideBg, headerBg, cardBg, textareaBg, textareaColor, workflowBg };
  });

  console.log('--- COMPUTED LIGHT MODE STYLES ---');
  console.log('Body background:', styles.bodyBg, '(Expected: rgb(247, 249, 255) / #f7f9ff)');
  console.log('Aside background:', styles.asideBg, '(Expected: rgb(255, 255, 255) / #ffffff)');
  console.log('Header background:', styles.headerBg, '(Expected: rgb(255, 255, 255) / #ffffff)');
  console.log('Card background:', styles.cardBg, '(Expected: rgb(255, 255, 255) / #ffffff)');
  console.log('Textarea background:', styles.textareaBg, '(Expected: rgb(255, 255, 255) / #ffffff)');
  console.log('Textarea text color:', styles.textareaColor, '(Expected: rgb(30, 41, 59) / slate-800)');
  console.log('Workflow section bg:', styles.workflowBg, '(Expected: rgb(255, 255, 255) / #ffffff)');

  await page.screenshot({ path: path.join(TEST_DIR, '01_dashboard_light_restored.png') });
  console.log('Captured 01_dashboard_light_restored.png');

  await browser.close();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
