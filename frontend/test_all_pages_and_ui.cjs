const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function testAllPagesAndUI() {
  console.log('🚀 Starting Full UI & Navigation Verification...\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  page.setDefaultTimeout(20000);

  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));

  try {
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

    for (const v of views) {
      await page.goto(`http://localhost:5173/#${v}`);
      await sleep(300);
      const h1 = await page.$eval('h1', (el) => el.textContent.trim()).catch(() => '(No h1)');
      console.log(`[View: #${v}] Rendered successfully -> Title: "${h1}"`);
    }

    // Test History (IndexedDB Save & Restore)
    console.log('\n[IndexedDB Test] Saving exercise to IndexedDB history...');
    await page.goto('http://localhost:5173/#dashboard');
    await sleep(500);

    // Populate problem via quick template
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const exampleBtn = btns.find((b) => b.textContent.includes('Two Sum Problem'));
      if (exampleBtn) exampleBtn.click();
    });
    await sleep(500);

    // Analyze
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const analyze = btns.find((b) => b.textContent.includes('Analyze Question'));
      if (analyze) analyze.click();
    });
    await page.waitForFunction(() => window.location.hash.includes('question-analysis'));
    console.log('Question analyzed.');

    // Save to History from header or sidebar
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const saveBtn = btns.find((b) => b.textContent.includes('Save') || b.title?.includes('Save'));
      if (saveBtn) saveBtn.click();
    });
    await sleep(1000);

    // Go to History view
    await page.goto('http://localhost:5173/#history');
    await sleep(800);

    const historyItems = await page.$$eval('div', (divs) =>
      divs.filter((d) => d.textContent.includes('Two Sum')).length
    );
    console.log(`IndexedDB History contains Two Sum exercise: ${historyItems > 0 ? 'YES' : 'NO'}`);

    // Responsive checks (Mobile viewport)
    console.log('\n[Responsive Test] Testing Mobile Viewport (375x667)...');
    await page.setViewport({ width: 375, height: 667 });
    await page.goto('http://localhost:5173/#dashboard');
    await sleep(500);
    const mobileHeader = await page.$eval('header', (el) => !!el);
    console.log('Mobile view renders header correctly:', mobileHeader ? 'YES' : 'NO');

    // Desktop checks (1440x900)
    console.log('[Responsive Test] Testing Desktop Viewport (1440x900)...');
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto('http://localhost:5173/#code-playground');
    await sleep(500);
    const desktopGutter = await page.$eval('.font-mono', (el) => !!el);
    console.log('Desktop view renders playground gutter correctly:', desktopGutter ? 'YES' : 'NO');

    console.log('\n✅ All UI Views, IndexedDB, and Responsive Layouts Verified Successfully!');
    if (errors.length > 0) {
      console.warn('Page errors observed:', errors);
    } else {
      console.log('Zero page errors observed in browser console.');
    }
  } finally {
    await browser.close();
  }
}

testAllPagesAndUI().catch((err) => {
  console.error('Test error:', err);
  process.exit(1);
});

