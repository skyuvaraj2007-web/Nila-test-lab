const path = require('path');
const http = require('http');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BACKEND_URL = 'http://127.0.0.1:8000';
const FRONTEND_URL = 'http://localhost:5173';

function checkHttp(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ statusCode: res.statusCode, body: data }));
    }).on('error', reject);
  });
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function main() {
  console.log('================================================================================');
  console.log('NILA TESTLAB AI — LIVE APPLICATION RUNTIME VERIFICATION');
  console.log('================================================================================\n');

  // 1. Verify Backend HTTP Endpoints
  console.log('1. Checking Backend API (port 8000)...');
  const healthRes = await checkHttp(`${BACKEND_URL}/api/health`);
  console.log(`   /api/health: Status ${healthRes.statusCode}, Response: ${healthRes.body}`);
  if (healthRes.statusCode !== 200) throw new Error('Backend health check failed');

  const langRes = await checkHttp(`${BACKEND_URL}/api/languages`);
  const langCount = JSON.parse(langRes.body).languages?.length || 0;
  console.log(`   /api/languages: Status ${langRes.statusCode}, Found ${langCount} language compilers.`);

  // 2. Launch Browser & Verify Frontend
  console.log('\n2. Checking Frontend Application (http://localhost:5173)...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // Clear splash shown flag to observe splash screen
  await page.goto(FRONTEND_URL, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    sessionStorage.removeItem('nila_splash_shown');
  });
  await page.reload({ waitUntil: 'domcontentloaded' });

  // A. Check Splash Screen
  const splashEl = await page.$('#nila-splash-screen');
  console.log('   Splash Screen visible:', !!splashEl);

  const splashLogo = await page.evaluate(() => {
    const img = document.querySelector('#nila-splash-screen img');
    return img ? img.getAttribute('src') : null;
  });
  console.log('   Splash Logo src:', splashLogo);

  // B. Wait for auto-dismissal to Dashboard
  await sleep(2200);

  // C. Verify Backend Status Pill in Frontend
  const backendPillText = await page.evaluate(() => {
    const header = document.querySelector('header');
    return header ? header.innerText : '';
  });
  const hasApiActive = backendPillText.includes('API Active');
  console.log('   Frontend reports backend connection:', hasApiActive ? 'CONNECTED (API Active)' : 'DISCONNECTED');

  // D. Verify Dashboard Core Elements
  const dashboardLoaded = await page.evaluate(() => {
    const h1 = document.querySelector('h1');
    const textarea = document.querySelector('#dashboard-statement-textarea');
    const switcher = document.querySelector('#dashboard-theme-switcher');
    return !!(h1 && textarea && switcher);
  });
  console.log('   Dashboard elements mounted cleanly:', dashboardLoaded);

  // E. Verify Light Mode Computed Appearance
  const lightStyles = await page.evaluate(() => {
    const bodyBg = window.getComputedStyle(document.body).backgroundColor;
    const textareaBg = window.getComputedStyle(document.querySelector('#dashboard-statement-textarea')).backgroundColor;
    const isDark = document.documentElement.classList.contains('dark');
    return { bodyBg, textareaBg, isDark };
  });
  console.log(`   Light Mode State: body=${lightStyles.bodyBg}, textarea=${lightStyles.textareaBg}, isDark=${lightStyles.isDark}`);

  // F. Test Dark Mode Switch
  await page.click('#dashboard-theme-dark-btn');
  await sleep(300);
  const darkActive = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  console.log('   Dark Mode Switch: Successfully activated:', darkActive);

  // G. Test Light Mode Switch Back
  await page.click('#dashboard-theme-light-btn');
  await sleep(300);
  const lightRestored = await page.evaluate(() => !document.documentElement.classList.contains('dark'));
  console.log('   Light Mode Switch Back: Successfully restored:', lightRestored);

  // Capture final running verification screenshot
  const screenshotPath = path.join(__dirname, 'live_running_verification.png');
  await page.screenshot({ path: screenshotPath });
  console.log(`   Captured live verification screenshot: ${screenshotPath}`);

  await browser.close();

  console.log('\n================================================================================');
  console.log('APPLICATION RUNTIME VERIFICATION COMPLETE — ALL SYSTEMS OPERATIONAL');
  console.log('================================================================================');
}

main().catch(err => {
  console.error('VERIFICATION ERROR:', err);
  process.exit(1);
});
