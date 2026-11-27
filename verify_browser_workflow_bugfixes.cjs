const path = require('path');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const FRONTEND_URL = 'http://localhost:5173';

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function main() {
  console.log('================================================================================');
  console.log('NILA TESTLAB AI — FULL BROWSER E2E WORKFLOW & BUGFIX AUDIT');
  console.log('================================================================================\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  page.on('console', msg => console.log('   [BROWSER CONSOLE]', msg.text()));
  page.on('pageerror', err => console.log('   [PAGE ERROR]', err.message));

  try {
    // 1. Navigate to Frontend
    console.log('1. Loading http://localhost:5173...');
    await page.goto(FRONTEND_URL, { waitUntil: 'networkidle0', timeout: 30000 });
    await sleep(2200); // Allow splash screen to dismiss

    // 2. Select 'Sliding Window Maximum' template
    console.log('2. Selecting Quick Template: Sliding Window Maximum...');
    const clickedTemplate = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const slidingBtn = buttons.find(b => b.innerText && b.innerText.includes('Sliding Window Maximum'));
      if (slidingBtn) {
        slidingBtn.click();
        return true;
      }
      return false;
    });
    console.log('   Template clicked:', clickedTemplate);
    await sleep(500);

    // Verify textarea content
    const statementVal = await page.evaluate(() => {
      const ta = document.querySelector('#dashboard-statement-textarea');
      return ta ? ta.value : '';
    });
    console.log('   Textarea populated with:', statementVal.split('\n')[0]);
    if (!statementVal.includes('sliding window')) throw new Error('Textarea was not populated with Sliding Window problem');

    // 3. Click Analyze Question
    console.log('\n3. Clicking "Analyze Question"...');
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const analyzeBtn = buttons.find(b => b.innerText && b.innerText.includes('Analyze Question'));
      if (analyzeBtn) analyzeBtn.click();
    });

    // Wait for navigation to question-analysis
    await page.waitForFunction(() => window.location.hash.includes('question-analysis'), { timeout: 15000 });
    await sleep(1000);

    const patternText = await page.evaluate(() => {
      return document.body.innerText;
    });
    const hasSlidingPattern = patternText.includes('Sliding Window') || patternText.includes('Array Iteration');
    console.log('   Pattern identified correctly:', hasSlidingPattern ? 'YES (Sliding Window)' : 'NO');
    if (!hasSlidingPattern) throw new Error('Pattern analysis failed for Sliding Window');

    // 4. Proceed to Generator
    console.log('\n4. Navigating to Generator & Synthesizing 10 Vectors...');
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const genBtn = buttons.find(b => b.innerText && b.innerText.includes('Proceed to Generator'));
      if (genBtn) genBtn.click();
    });

    await page.waitForFunction(() => window.location.hash.includes('test-case-generator'), { timeout: 15000 });
    await sleep(1000);

    // Click "Generate Test Cases" button
    const genBtnResult = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const btn = buttons.find(b => b.innerText && b.innerText.toLowerCase().includes('generate test cases'));
      if (btn) {
        const disabled = btn.disabled;
        btn.click();
        return { found: true, text: btn.innerText, disabled };
      }
      return { found: false, allBtns: buttons.map(b => b.innerText) };
    });
    console.log('   Generate button click info:', genBtnResult);

    // Wait for navigation to test-case-viewer
    await page.waitForFunction(() => window.location.hash.includes('test-case-viewer'), { timeout: 20000 });
    await sleep(1500);

    // 5. Inspect Generated Test Cases
    console.log('\n5. Inspecting Generated Test Cases in Test Case Viewer...');
    const testCasesData = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('tbody tr'));
      return rows.map(r => {
        const cells = r.querySelectorAll('td');
        return {
          id: cells[0]?.innerText.trim(),
          category: cells[1]?.innerText.trim(),
          input: cells[2]?.innerText.trim(),
          expected: cells[3]?.innerText.trim()
        };
      });
    });

    console.log(`   Found ${testCasesData.length} test cases in viewer.`);
    testCasesData.slice(0, 3).forEach(tc => {
      console.log(`   ${tc.id}: Input = ${JSON.stringify(tc.input)}, Expected = ${JSON.stringify(tc.expected)}`);
    });

    // Bug 1 Check: Verify these are NOT Array Sum test cases (which were 1 2 3 4 5 -> 15)
    const isArraySumLeak = testCasesData.some(tc => tc.input === '1 2 3 4 5' && tc.expected === '15');
    console.log('   Array Sum Cross-Contamination Detected:', isArraySumLeak ? 'YES (FAIL)' : 'NO (PASSED)');
    if (isArraySumLeak) throw new Error('BUG 1 REGRESSION: Array Sum test cases leaked into Sliding Window!');

    const hasSlidingCase = testCasesData.some(tc => tc.expected === '12.75000' || tc.expected === '5.00000');
    console.log('   Genuine Sliding Window Cases Present:', hasSlidingCase ? 'YES (PASSED)' : 'NO (FAIL)');
    if (!hasSlidingCase) throw new Error('Sliding Window test cases missing from generated suite');

    // Capture screenshot of Test Case Viewer
    await page.screenshot({ path: 'audit_screenshots/bugfix_sliding_window_test_cases.png', fullPage: false });
    console.log('   Saved screenshot: audit_screenshots/bugfix_sliding_window_test_cases.png');

    // 6. Navigate to Test Execution & Run Test Harness (Bug 2 Verification)
    console.log('\n6. Navigating to Test Execution & Evaluating Pyodide WebAssembly...');
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const harnessBtn = buttons.find(b => b.innerText && b.innerText.includes('Run Test Harness'));
      if (harnessBtn) harnessBtn.click();
    });

    await page.waitForFunction(() => window.location.hash.includes('test-execution'), { timeout: 15000 });
    await sleep(1500);

    // Click "Run Test Suite"
    console.log('   Clicking "#btn-run-student-tests" button...');
    const clickedHarness = await page.evaluate(() => {
      const btn = document.querySelector('#btn-run-student-tests');
      if (btn) {
        btn.click();
        return { found: true, text: btn.innerText, disabled: btn.disabled };
      }
      return { found: false };
    });
    console.log('   Run button info:', clickedHarness);

    // Wait for execution to finish (may take a few seconds to load Pyodide WASM and run 10 cases)
    console.log('   Waiting for Pyodide WebAssembly execution...');
    await page.waitForFunction(() => {
      const btn = document.querySelector('#btn-run-student-tests');
      const isExecuting = btn ? btn.innerText.includes('Executing') : false;
      const body = document.body.innerText;
      return !isExecuting && (body.includes('Passed') || body.includes('WRONG_ANSWER') || body.includes('NO_OUTPUT') || body.includes('PASSED'));
    }, { timeout: 45000 });
    await sleep(2000);

    // Inspect execution results
    const execSummary = await page.evaluate(() => {
      const body = document.body.innerText;
      const statusPill = document.querySelector('span.px-2\\.5');
      return {
        bodySnippet: body.substring(0, 500),
        hasPassedAll: body.includes('10 / 10') || body.includes('10/10') || body.includes('Passed 10 / 10'),
        hasNoOutputError: body.includes('NO_OUTPUT') || body.includes('Program terminated without printing to stdout')
      };
    });

    console.log('   Evaluation completed.');
    console.log('   All 10 Test Cases Passed:', execSummary.hasPassedAll ? 'YES (PASSED)' : 'NO');
    console.log('   NO_OUTPUT bug reproduced:', execSummary.hasNoOutputError ? 'YES (FAIL)' : 'NO (FIX CONFIRMED)');

    if (execSummary.hasNoOutputError) {
      throw new Error('BUG 2 REGRESSION: Pyodide execution still produced NO_OUTPUT error!');
    }
    if (!execSummary.hasPassedAll) {
      throw new Error('Execution did not achieve 10/10 Passed status');
    }

    // Capture screenshot of Test Execution passed
    await page.screenshot({ path: 'audit_screenshots/bugfix_sliding_window_passed.png', fullPage: false });
    console.log('   Saved screenshot: audit_screenshots/bugfix_sliding_window_passed.png');

    // 7. Verify Session Isolation by Loading 'Two Sum Problem'
    console.log('\n7. Verifying Session Isolation: Loading Two Sum Problem...');
    await page.goto(FRONTEND_URL + '#dashboard', { waitUntil: 'networkidle0' });
    await sleep(1000);

    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const twoSumBtn = buttons.find(b => b.innerText && b.innerText.includes('Two Sum Problem'));
      if (twoSumBtn) twoSumBtn.click();
    });
    await sleep(500);

    // Click Analyze Question
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const analyzeBtn = buttons.find(b => b.innerText && b.innerText.includes('Analyze Question'));
      if (analyzeBtn) analyzeBtn.click();
    });
    await page.waitForFunction(() => window.location.hash.includes('question-analysis'), { timeout: 15000 });
    await sleep(800);

    // Proceed to Generator
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const genBtn = buttons.find(b => b.innerText && b.innerText.includes('Proceed to Generator'));
      if (genBtn) genBtn.click();
    });
    await page.waitForFunction(() => window.location.hash.includes('test-case-generator'), { timeout: 15000 });
    await sleep(800);

    // Generate Test Cases (10)
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const btn = buttons.find(b => b.innerText && b.innerText.toLowerCase().includes('generate test cases'));
      if (btn) btn.click();
    });
    await page.waitForFunction(() => window.location.hash.includes('test-case-viewer'), { timeout: 20000 });
    await sleep(1500);

    // Verify Two Sum cases appeared
    const twoSumCases = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('tbody tr'));
      return rows.map(r => {
        const cells = r.querySelectorAll('td');
        return {
          id: cells[0]?.innerText.trim(),
          input: cells[2]?.innerText.trim(),
          expected: cells[3]?.innerText.trim()
        };
      });
    });

    console.log(`   Found ${twoSumCases.length} Two Sum test cases.`);
    console.log(`   TC1: Input = ${JSON.stringify(twoSumCases[0]?.input)}, Expected = ${JSON.stringify(twoSumCases[0]?.expected)}`);

    const hasTwoSumVector = twoSumCases.some(tc => tc.input && tc.input.includes('2 7 11 15') && tc.expected === '0 1');
    const hasOldSlidingLeak = twoSumCases.some(tc => tc.expected === '12.75000');
    console.log('   Two Sum Vector Present:', hasTwoSumVector ? 'YES (PASSED)' : 'NO');
    console.log('   Old Sliding Window Vector Leaked:', hasOldSlidingLeak ? 'YES (FAIL)' : 'NO (PASSED)');

    if (!hasTwoSumVector || hasOldSlidingLeak) {
      throw new Error('Session isolation failed: old vectors remained or new vectors not synthesized');
    }

    // Capture screenshot of Two Sum Viewer
    await page.screenshot({ path: 'audit_screenshots/bugfix_session_isolation_two_sum.png', fullPage: false });
    console.log('   Saved screenshot: audit_screenshots/bugfix_session_isolation_two_sum.png');

    console.log('\n================================================================================');
    console.log('ALL BROWSER E2E TESTS PASSED • BUG FIXES 100% VERIFIED');
    console.log('================================================================================\n');

  } finally {
    await browser.close();
  }
}

main().catch(err => {
  console.error('\n[FATAL AUDIT ERROR]:', err);
  process.exit(1);
});
