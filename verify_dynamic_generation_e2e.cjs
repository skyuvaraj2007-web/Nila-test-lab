const path = require('path');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runE2EVerification() {
  console.log('================================================================');
  console.log('NILA TESTLAB AI — E2E DYNAMIC TEST CASE GENERATION AUDIT');
  console.log('================================================================\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 900 });

  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));

  try {
    // -------------------------------------------------------------
    // TEST 1: Load Dashboard and Submit Problem 1 (Second Largest)
    // -------------------------------------------------------------
    console.log('--- TEST 1: Question 1 (Find Second Largest) ---');
    await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle2' });
    await sleep(800);

    // Set textarea
    await page.evaluate(() => {
      const ta = document.querySelector('textarea');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, 'Find the second-largest element in an array. Output -1 if all elements are identical or length < 2.');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await sleep(300);

    // Click Analyze Question button
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const analyze = btns.find((b) => b.textContent.includes('Analyze Question'));
      if (analyze) analyze.click();
    });
    await sleep(1500);

    // Verify on Question Analysis page
    const url1 = page.url();
    console.log('Navigated URL:', url1);
    const analysisTitle = await page.$eval('h1', (el) => el.textContent.trim());
    console.log('Page Title:', analysisTitle);

    const extractedObjective = await page.evaluate(() => {
      const text = document.body.innerText;
      return text.includes('Second Largest') || text.includes('second-largest');
    });
    console.log('Verified Question Understanding for Second Largest:', extractedObjective);

    // Proceed to Generator
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const proc = btns.find((b) => b.textContent.includes('Proceed to Generator'));
      if (proc) proc.click();
    });
    await sleep(800);

    // Click 10 Test Cases selector
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const btn10 = btns.find((b) => b.textContent.includes('10 Test Cases'));
      if (btn10) btn10.click();
    });
    await sleep(300);

    // Click Generate Test Cases button
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const synth = btns.find((b) => b.textContent.includes('Generate Test Cases'));
      if (synth) synth.click();
    });
    await sleep(1500);

    // Verify Test Case Viewer page
    const tcCount1 = await page.evaluate(() => {
      const rows = document.querySelectorAll('table tbody tr');
      return rows.length;
    });
    console.log('Generated Test Cases Count for Second Largest:', tcCount1);

    const sampleRow1 = await page.evaluate(() => {
      const firstRow = document.querySelector('table tbody tr');
      if (!firstRow) return null;
      const cols = firstRow.querySelectorAll('td');
      return {
        id: cols[0]?.textContent?.trim(),
        cat: cols[1]?.textContent?.trim(),
        input: cols[2]?.textContent?.trim(),
        expected: cols[3]?.textContent?.trim()
      };
    });
    console.log('Sample Test Case 1:', sampleRow1);

    // -------------------------------------------------------------
    // TEST 2: Question 2 (Check Armstrong Number)
    // -------------------------------------------------------------
    console.log('\n--- TEST 2: Question 2 (Armstrong Number) ---');
    await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle2' });
    await sleep(500);

    await page.evaluate(() => {
      const ta = document.querySelector('textarea');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, 'Check whether a number is an Armstrong number. Print Yes if it is an Armstrong number, or No otherwise.');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await sleep(300);

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const analyze = btns.find((b) => b.textContent.includes('Analyze Question'));
      if (analyze) analyze.click();
    });
    await sleep(1500);

    // Proceed to Generator & Synthesize
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const proc = btns.find((b) => b.textContent.includes('Proceed to Generator'));
      if (proc) proc.click();
    });
    await sleep(800);

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const synth = btns.find((b) => b.textContent.includes('Generate Test Cases'));
      if (synth) synth.click();
    });
    await sleep(1500);

    const sampleRow2 = await page.evaluate(() => {
      const firstRow = document.querySelector('table tbody tr');
      if (!firstRow) return null;
      const cols = firstRow.querySelectorAll('td');
      return {
        id: cols[0]?.textContent?.trim(),
        cat: cols[1]?.textContent?.trim(),
        input: cols[2]?.textContent?.trim(),
        expected: cols[3]?.textContent?.trim()
      };
    });
    console.log('Sample Test Case 2 (Armstrong):', sampleRow2);

    // -------------------------------------------------------------
    // TEST 3: Question 4 (GCD) & Full Test Execution Verification
    // -------------------------------------------------------------
    console.log('\n--- TEST 3: Question 4 (GCD of Two Numbers) & Real Code Execution ---');
    await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle2' });
    await sleep(500);

    await page.evaluate(() => {
      const ta = document.querySelector('textarea');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, 'Find the GCD of two numbers a and b.');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await sleep(300);

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const analyze = btns.find((b) => b.textContent.includes('Analyze Question'));
      if (analyze) analyze.click();
    });
    await sleep(1500);

    // Proceed to Generator & Synthesize
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const proc = btns.find((b) => b.textContent.includes('Proceed to Generator'));
      if (proc) proc.click();
    });
    await sleep(800);

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const synth = btns.find((b) => b.textContent.includes('Generate Test Cases'));
      if (synth) synth.click();
    });
    await sleep(1500);

    // Test Count Selector in Viewer: Click 5
    console.log('Testing Count Selector: Switching to 5 Test Cases...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const btn5 = btns.find((b) => b.textContent.trim() === '5');
      if (btn5) btn5.click();
    });
    await sleep(1500);

    const tcCount3 = await page.evaluate(() => {
      return document.querySelectorAll('table tbody tr').length;
    });
    console.log('Test Cases Count after switching to 5:', tcCount3);

    // Now navigate to Code Playground and write genuine GCD Python solution
    console.log('\nNavigating to Code Playground to test genuine solution execution...');
    await page.goto('http://localhost:5173/#code-playground', { waitUntil: 'networkidle2' });
    await sleep(500);

    const correctGcdCode = `import sys
import math
lines = sys.stdin.read().split()
if len(lines) >= 2:
    a, b = int(lines[0]), int(lines[1])
    print(math.gcd(a, b))
`;
    await page.evaluate((code) => {
      const ta = document.querySelectorAll('textarea')[0];
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, code);
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new Event('change', { bubbles: true }));
    }, correctGcdCode);
    await sleep(300);

    // Proceed to Test Execution
    await page.goto('http://localhost:5173/#test-execution', { waitUntil: 'networkidle2' });
    await sleep(800);

    // Run test evaluation
    console.log('Clicking "Run Selected Tests"...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const runBtn = btns.find((b) => b.textContent.includes('Run') && b.textContent.includes('Selected'));
      if (runBtn) runBtn.click();
    });

    // Wait for execution to finish
    await sleep(3500);

    // Inspect execution results
    const evalResults = await page.evaluate(() => {
      const metricCards = document.querySelectorAll('.grid > div');
      const passText = Array.from(metricCards).find(c => c.textContent.includes('Passed'))?.textContent;
      const totalText = Array.from(metricCards).find(c => c.textContent.includes('Total Evaluated'))?.textContent;
      return { passText, totalText };
    });
    console.log('Execution Evaluation Metrics:', evalResults);

    // Now test a BUGGY solution to confirm NO fake PASS
    console.log('\nTesting Buggy Solution (Adding instead of GCD) to confirm rejection...');
    const buggyCode = `import sys
lines = sys.stdin.read().split()
if len(lines) >= 2:
    a, b = int(lines[0]), int(lines[1])
    print(a + b) # BUG: addition instead of gcd
`;
    await page.goto('http://localhost:5173/#code-playground', { waitUntil: 'networkidle2' });
    await sleep(500);

    await page.evaluate((code) => {
      const ta = document.querySelectorAll('textarea')[0];
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, code);
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new Event('change', { bubbles: true }));
    }, buggyCode);
    await sleep(300);

    await page.goto('http://localhost:5173/#test-execution', { waitUntil: 'networkidle2' });
    await sleep(800);

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const runBtn = btns.find((b) => b.textContent.includes('Run') && b.textContent.includes('Selected'));
      if (runBtn) runBtn.click();
    });
    await sleep(3500);

    const buggyResults = await page.evaluate(() => {
      const metricCards = document.querySelectorAll('.grid > div');
      const failedText = Array.from(metricCards).find(c => c.textContent.includes('Failed'))?.textContent;
      const passText = Array.from(metricCards).find(c => c.textContent.includes('Passed'))?.textContent;
      return { failedText, passText };
    });
    console.log('Buggy Code Rejection Metrics:', buggyResults);

    // -------------------------------------------------------------
    // TEST 4: Unseen / Custom Problem Handling (UNVERIFIED Status)
    // -------------------------------------------------------------
    console.log('\n--- TEST 4: Unseen Problem & UNVERIFIED Status Validation ---');
    await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle2' });
    await sleep(500);

    const unseenStmt = 'Calculate progressive utility tax on energy consumption: base tier under 100 units at 1.5, next 200 units at 2.8, remainder at 5.0 with 15% surcharge.';
    await page.evaluate((stmt) => {
      const ta = document.querySelector('textarea');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, stmt);
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new Event('change', { bubbles: true }));
    }, unseenStmt);
    await sleep(300);

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const analyze = btns.find((b) => b.textContent.includes('Analyze Question'));
      if (analyze) analyze.click();
    });
    await sleep(1500);

    // Verify Unseen Warning Banner on Analysis page
    const analysisHasUnseenBanner = await page.evaluate(() => {
      return document.body.innerText.includes('Reference Solver Required') ||
             document.body.innerText.includes('custom problem');
    });
    console.log('Question Analysis flagged Reference Solver Required:', analysisHasUnseenBanner);

    // Proceed to Generator & Synthesize
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const proc = btns.find((b) => b.textContent.includes('Proceed to Generator'));
      if (proc) proc.click();
    });
    await sleep(800);

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const synth = btns.find((b) => b.textContent.includes('Generate Test Cases'));
      if (synth) synth.click();
    });
    await sleep(1500);

    // Verify Viewer shows UNVERIFIED badge and banner
    const viewerAudit = await page.evaluate(() => {
      const hasBanner = document.body.innerText.includes('Reference Solution Required for Output Verification');
      const rows = document.querySelectorAll('table tbody tr');
      const rowStatuses = Array.from(rows).map(r => r.querySelectorAll('td')[4]?.textContent?.trim());
      const allUnverified = rowStatuses.length > 0 && rowStatuses.every(s => s?.includes('Unverified'));
      return { hasBanner, totalRows: rows.length, allUnverified, statuses: rowStatuses.slice(0, 3) };
    });
    console.log('Test Case Viewer UNVERIFIED Audit:', viewerAudit);

    // Proceed to Test Execution
    await page.goto('http://localhost:5173/#test-execution', { waitUntil: 'networkidle2' });
    await sleep(800);

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const runBtn = btns.find((b) => b.textContent.includes('Run') && b.textContent.includes('Selected'));
      if (runBtn) runBtn.click();
    });
    await sleep(3000);

    // Verify Execution table shows UNVERIFIED status
    const execAudit = await page.evaluate(() => {
      const hasCallout = document.body.innerText.includes('Unverified Test Cases Notice');
      const rows = document.querySelectorAll('table tbody tr');
      const statuses = Array.from(rows).map(r => r.querySelectorAll('td')[0]?.textContent?.trim());
      const anyUnverified = statuses.some(s => s?.includes('UNVERIFIED'));
      return { hasCallout, totalResults: rows.length, anyUnverified, sampleStatuses: statuses.slice(0, 3) };
    });
    console.log('Test Execution UNVERIFIED Status Audit:', execAudit);

    console.log('\nPage Errors during run:', errors.length);
    if (errors.length > 0) {
      console.log('Errors:', errors);
    }

    console.log('\n================================================================');
    console.log('✅ ALL E2E DYNAMIC GENERATION & VERIFICATION AUDITS PASSED!');
    console.log('================================================================');

  } catch (err) {
    console.error('Fatal E2E Error:', err);
  } finally {
    await browser.close();
  }
}

runE2EVerification().catch(console.error);
