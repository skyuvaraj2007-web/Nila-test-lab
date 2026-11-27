const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://localhost:5173';
const DIR = path.join(__dirname, 'light_baseline_screenshots');

const pages = [
  { name: 'about', hash: '#about' },
  { name: 'code-playground', hash: '#code-playground' },
  { name: 'dashboard', hash: '' },
  { name: 'history', hash: '#history' },
  { name: 'lab-exercise', hash: '#lab-exercise' },
  { name: 'question-analysis', hash: '#question-analysis' },
  { name: 'test-case-generator', hash: '#test-case-generator' },
  { name: 'test-case-viewer', hash: '#test-case-viewer' },
  { name: 'test-execution', hash: '#test-execution' }
];

async function main() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // Ensure light mode is set in localStorage
  await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    localStorage.setItem('nila_theme', 'light');
    sessionStorage.setItem('nila_splash_shown', 'true');
    document.documentElement.classList.remove('dark');
  });

  console.log('--- Capturing Light Mode After Screenshots ---');
  for (const p of pages) {
    const url = `${BASE_URL}/${p.hash}`;
    await page.goto(url, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 600));

    const filename = `after_light_${p.name}.png`;
    const filepath = path.join(DIR, filename);
    await page.screenshot({ path: filepath, fullPage: false });

    const beforeFilename = `before_light_${p.name}.png`;
    const beforeFilepath = path.join(DIR, beforeFilename);
    const beforeSize = fs.existsSync(beforeFilepath) ? fs.statSync(beforeFilepath).size : 0;
    const afterSize = fs.statSync(filepath).size;

    console.log(`[CAPTURE] ${p.name.padEnd(22)}: Before=${beforeSize}B, After=${afterSize}B (Diff: ${afterSize - beforeSize}B)`);
  }

  await browser.close();
  console.log('All 9 Light Mode After screenshots captured successfully.');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
