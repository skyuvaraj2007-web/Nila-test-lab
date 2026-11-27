const puppeteer = require('./frontend/node_modules/puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const APP_URL = 'http://localhost:5173';
const SCREENSHOT_DIR = path.resolve(__dirname, 'audit_screenshots');
if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function setNativeTextareaValue(page, selector, text) {
  await page.evaluate((sel, val) => {
    const el = document.querySelector(sel);
    if (!el) throw new Error('Element not found: ' + sel);
    const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
    nativeSetter.call(el, val);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, selector, text);
}

async function run() {
  console.log('--- Starting Reference Solution Bugfix Verification Suite ---');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    defaultViewport: { width: 1400, height: 950 },
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--window-size=1400,950']
  });

  const page = await browser.newPage();
  page.on('console', (msg) => {
    const text = msg.text();
    if (text.includes('Error') || text.includes('error') || text.includes('Reference') || text.includes('test_case')) {
      console.log('  [Browser Log]:', text);
    }
  });

  try {
    // 1. Navigate to application
    console.log('1. Navigating to', APP_URL);
    await page.goto(APP_URL, { waitUntil: 'networkidle0', timeout: 30000 });
    await delay(1500);

    // 2. Select Normal / Manual Mode
    console.log('2. Selecting Normal / Manual Mode...');
    const manualBtn = await page.waitForSelector('#mode-manual-btn', { visible: true });
    await manualBtn.click();
    await delay(300);

    // 3. Enter question: Factorial of a number
    console.log('3. Entering Factorial problem statement...');
    const factorialQuestion = `Given a non-negative integer n, compute and return the factorial of n (n!).
Input Format:
A single non-negative integer n
Output Format:
An integer representing n!
Constraints:
0 <= n <= 20`;

    await setNativeTextareaValue(page, '#dashboard-statement-textarea', factorialQuestion);
    await delay(500);

    // 4. Click Analyze Question
    console.log('4. Clicking Analyze Question...');
    const analyzeBtn = await page.waitForSelector('#btn-analyze-question:not([disabled])', { visible: true, timeout: 5000 });
    await analyzeBtn.click();
    await delay(2000);

    // Wait for Question Analysis view
    await page.waitForFunction(() => window.location.hash.includes('question-analysis'), { timeout: 10000 });
    console.log('   Arrived at Question Analysis.');

    // 5. Navigate to Test Case Generator
    console.log('5. Navigating to Test Case Generator...');
    const proceedBtn = await page.waitForSelector('#btn-proceed-to-generator', { visible: true, timeout: 5000 });
    await proceedBtn.click();
    await delay(1500);
    await page.waitForFunction(() => window.location.hash.includes('test-case-generator'), { timeout: 10000 });

    // 6. TEST ZERO TEST CASES MODAL STATE (Requirement 5):
    console.log('6. Testing Empty Modal State on Generator (0 test cases)...');
    const openRefModalGen = await page.waitForSelector('#btn-open-ref-generator', { visible: true, timeout: 5000 });
    await openRefModalGen.click();
    await delay(1000);

    // Verify modal is open
    await page.waitForSelector('#reference-solution-modal', { visible: true });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01_modal_0_tests_warning.png') });

    // Check for Requirement 5 warning message
    const warningText = await page.evaluate(() => {
      const banner = document.getElementById('no-test-cases-banner');
      return banner ? banner.innerText : null;
    });
    console.log('   Warning Banner Text:', warningText ? 'PRESENT -> ' + warningText.replace(/\n/g, ' ') : 'NOT FOUND');
    if (!warningText || !warningText.includes('Please generate test cases first')) {
      throw new Error('Requirement 5 FAILED: Expected "Please generate test cases first." message when testCases array is empty.');
    }

    // Check Execute button is disabled with (0 Tests)
    const btnInfo = await page.evaluate(() => {
      const btn = document.getElementById('btn-execute-reference');
      return btn ? { disabled: btn.disabled, text: btn.innerText.trim(), title: btn.title } : null;
    });
    console.log('   Execute Button State (0 tests):', JSON.stringify(btnInfo));
    if (!btnInfo || !btnInfo.disabled || !btnInfo.text.includes('(0 Tests)')) {
      throw new Error('Requirement 4 FAILED: Execute button should be disabled with 0 tests.');
    }

    // Close modal
    const closeBtn = await page.waitForSelector('#btn-close-reference-x');
    await closeBtn.click();
    await delay(500);
    console.log('   Verified empty modal state successfully.');

    // 7. TEST 5 TEST CASES
    console.log('7. Testing 5 Test Cases...');
    // Click 5 Test Cases button
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b5 = btns.find((b) => b.innerText.trim() === '5 Test Cases');
      if (b5) b5.click();
    });
    await delay(500);

    // Click Generate Test Cases
    const genBtn = await page.waitForSelector('#btn-generate-test-cases:not([disabled])', { visible: true, timeout: 5000 });
    await genBtn.click();
    console.log('   Generating 5 test cases...');
    await delay(2500);

    // Wait for Test Case Viewer
    await page.waitForFunction(() => window.location.hash.includes('test-case-viewer'), { timeout: 10000 });
    console.log('   Arrived at Test Case Viewer.');

    // Count displayed cases
    const initialCasesCount = await page.evaluate(() => {
      return document.querySelectorAll('tbody tr').length;
    });
    console.log(`   Initial generated test cases in viewer: ${initialCasesCount}`);
    if (initialCasesCount !== 5) {
      throw new Error(`Expected 5 test cases, got ${initialCasesCount}`);
    }

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02_viewer_5_unverified.png') });

    // Open Reference Solution modal from viewer
    console.log('   Opening Reference Solution Modal for 5 test cases...');
    const openModalViewerBtn = await page.waitForSelector('#btn-open-reference-modal', { visible: true });
    await openModalViewerBtn.click();
    await delay(1000);

    await page.waitForSelector('#reference-solution-modal', { visible: true });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03_modal_5_tests_enabled.png') });

    // Verify Requirement 1, 3, 4: Modal has 5 test cases and button is ENABLED
    const modal5Info = await page.evaluate(() => {
      const modal = document.getElementById('reference-solution-modal');
      const targetText = modal.querySelector('.text-slate-500.font-mono')?.innerText || '';
      const execBtn = document.getElementById('btn-execute-reference');
      return {
        targetText,
        btnDisabled: execBtn ? execBtn.disabled : null,
        btnText: execBtn ? execBtn.innerText.trim() : null
      };
    });
    console.log('   Modal 5 Tests Status:', JSON.stringify(modal5Info));
    if (!modal5Info.targetText.includes('5') || modal5Info.btnDisabled !== false || !modal5Info.btnText.includes('5 Tests')) {
      throw new Error(`Modal execute button not properly enabled for 5 tests: ${JSON.stringify(modal5Info)}`);
    }

    // Enter trusted factorial reference solution
    console.log('   Setting Python reference solution for Factorial...');
    const factorialCode = `import sys
import math

def solve():
    raw = sys.stdin.read().strip()
    if not raw:
        return
    for token in raw.split():
        try:
            n = int(token)
            if 0 <= n <= 20:
                print(math.factorial(n))
        except ValueError:
            pass

if __name__ == '__main__':
    solve()
`;

    await setNativeTextareaValue(page, '#reference-solution-code', factorialCode);
    await delay(500);

    // Execute reference solution
    console.log('   Clicking Execute Reference Solution (5 Tests)...');
    const exec5Btn = await page.waitForSelector('#btn-execute-reference:not([disabled])');
    await exec5Btn.click();

    // Wait for execution to complete
    console.log('   Waiting for Pyodide WebAssembly reference execution...');
    await page.waitForFunction(() => {
      const approveBtn = document.getElementById('btn-approve-reference');
      return approveBtn && !approveBtn.disabled;
    }, { timeout: 45000 });

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04_modal_5_executed_outputs.png') });

    // Review captured outputs
    const review5 = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('#reference-solution-modal table tbody tr'));
      return rows.map((r) => {
        const id = r.cells[1]?.innerText.trim();
        const input = r.cells[3]?.innerText.trim();
        const output = r.cells[4]?.querySelector('textarea')?.value.trim();
        const status = r.cells[5]?.innerText.trim();
        return { id, input, output, status };
      });
    });
    console.log('   Captured outputs for 5 test cases:');
    review5.forEach((r) => console.log(`     [${r.id}] In: "${r.input}" -> Out: "${r.output}" (${r.status})`));

    // Verify all 5 were executed cleanly
    const all5Success = review5.every((r) => r.status === 'SUCCESS' && r.output.length > 0);
    if (!all5Success) {
      throw new Error('Not all 5 test cases executed successfully in reference solution modal.');
    }

    // Approve & Mark Verified
    console.log('   Clicking Approve & Mark Verified...');
    const approveBtn = await page.waitForSelector('#btn-approve-reference');
    await approveBtn.click();
    await delay(1200);

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05_viewer_5_verified.png') });

    // Verify in TestCaseViewer that all 5 are marked Verified (Ref)
    const verifiedStatuses5 = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('tbody tr'));
      return rows.map((r) => {
        const id = r.cells[0]?.innerText.trim();
        const expected = r.cells[3]?.innerText.trim();
        const status = r.cells[4]?.innerText.trim();
        return { id, expected, status };
      });
    });
    console.log('   Viewer statuses after approval:');
    verifiedStatuses5.forEach((s) => console.log(`     [${s.id}] Expected: "${s.expected}" | Status: ${s.status}`));

    const hasUnverified = verifiedStatuses5.some((s) => s.status.toLowerCase().includes('unverified') || s.expected.includes('UNVERIFIED'));
    if (hasUnverified) {
      throw new Error('Test cases still have UNVERIFIED status after reference approval!');
    }
    console.log('   >>> 5 Test Cases Workflow PASSED! <<<');

    // 8. TEST 10 TEST CASES
    console.log('\n8. Testing 10 Test Cases...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b10 = btns.find((b) => b.innerText.trim() === '10');
      if (b10) b10.click();
    });
    await delay(2500);

    const count10Viewer = await page.evaluate(() => document.querySelectorAll('tbody tr').length);
    console.log(`   Generated test cases in viewer: ${count10Viewer}`);
    if (count10Viewer !== 10) {
      throw new Error(`Expected 10 test cases in viewer, got ${count10Viewer}`);
    }

    // Open modal
    const openRefModal10 = await page.waitForSelector('#btn-open-reference-modal, #btn-rerun-reference-modal', { visible: true });
    await openRefModal10.click();
    await delay(1000);

    const modal10Info = await page.evaluate(() => {
      const modal = document.getElementById('reference-solution-modal');
      const targetText = modal.querySelector('.text-slate-500.font-mono')?.innerText || '';
      const execBtn = document.getElementById('btn-execute-reference');
      return {
        targetText,
        btnDisabled: execBtn ? execBtn.disabled : null,
        btnText: execBtn ? execBtn.innerText.trim() : null
      };
    });
    console.log('   Modal 10 Tests Status:', JSON.stringify(modal10Info));
    if (!modal10Info.targetText.includes('10') || modal10Info.btnDisabled !== false || !modal10Info.btnText.includes('10 Tests')) {
      throw new Error(`Modal execute button not dynamically updated to 10 tests: ${JSON.stringify(modal10Info)}`);
    }

    // Execute reference for 10
    const exec10Btn = await page.waitForSelector('#btn-execute-reference');
    await exec10Btn.click();
    await page.waitForFunction(() => {
      const approveBtn = document.getElementById('btn-approve-reference');
      return approveBtn && !approveBtn.disabled;
    }, { timeout: 45000 });

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06_modal_10_executed.png') });
    console.log('   >>> 10 Test Cases Workflow PASSED! <<<');

    // Close modal
    const close10 = await page.waitForSelector('#btn-close-reference-x');
    await close10.click();
    await delay(800);

    // 9. TEST 15 TEST CASES
    console.log('\n9. Testing 15 Test Cases...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b15 = btns.find((b) => b.innerText.trim() === '15');
      if (b15) b15.click();
    });
    await delay(2500);

    const count15Viewer = await page.evaluate(() => document.querySelectorAll('tbody tr').length);
    console.log(`   Generated test cases in viewer: ${count15Viewer}`);
    if (count15Viewer !== 15) {
      throw new Error(`Expected 15 test cases in viewer, got ${count15Viewer}`);
    }

    // Open modal
    const openRefModal15 = await page.waitForSelector('#btn-open-reference-modal, #btn-rerun-reference-modal', { visible: true });
    await openRefModal15.click();
    await delay(1000);

    const modal15Info = await page.evaluate(() => {
      const modal = document.getElementById('reference-solution-modal');
      const targetText = modal.querySelector('.text-slate-500.font-mono')?.innerText || '';
      const execBtn = document.getElementById('btn-execute-reference');
      return {
        targetText,
        btnDisabled: execBtn ? execBtn.disabled : null,
        btnText: execBtn ? execBtn.innerText.trim() : null
      };
    });
    console.log('   Modal 15 Tests Status:', JSON.stringify(modal15Info));
    if (!modal15Info.targetText.includes('15') || modal15Info.btnDisabled !== false || !modal15Info.btnText.includes('15 Tests')) {
      throw new Error(`Modal execute button not dynamically updated to 15 tests: ${JSON.stringify(modal15Info)}`);
    }
    console.log('   >>> 15 Test Cases Dynamic Count PASSED! <<<');

    const close15 = await page.waitForSelector('#btn-close-reference-x');
    await close15.click();
    await delay(800);

    // 10. TEST 20 TEST CASES
    console.log('\n10. Testing 20 Test Cases...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b20 = btns.find((b) => b.innerText.trim() === '20');
      if (b20) b20.click();
    });
    await delay(2500);

    const count20Viewer = await page.evaluate(() => document.querySelectorAll('tbody tr').length);
    console.log(`   Generated test cases in viewer: ${count20Viewer}`);
    if (count20Viewer !== 20) {
      throw new Error(`Expected 20 test cases in viewer, got ${count20Viewer}`);
    }

    // Open modal
    const openRefModal20 = await page.waitForSelector('#btn-open-reference-modal, #btn-rerun-reference-modal', { visible: true });
    await openRefModal20.click();
    await delay(1000);

    const modal20Info = await page.evaluate(() => {
      const modal = document.getElementById('reference-solution-modal');
      const targetText = modal.querySelector('.text-slate-500.font-mono')?.innerText || '';
      const execBtn = document.getElementById('btn-execute-reference');
      return {
        targetText,
        btnDisabled: execBtn ? execBtn.disabled : null,
        btnText: execBtn ? execBtn.innerText.trim() : null
      };
    });
    console.log('   Modal 20 Tests Status:', JSON.stringify(modal20Info));
    if (!modal20Info.targetText.includes('20') || modal20Info.btnDisabled !== false || !modal20Info.btnText.includes('20 Tests')) {
      throw new Error(`Modal execute button not dynamically updated to 20 tests: ${JSON.stringify(modal20Info)}`);
    }

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '07_modal_20_tests_enabled.png') });
    console.log('   >>> 20 Test Cases Dynamic Count PASSED! <<<');

    const close20 = await page.waitForSelector('#btn-close-reference-x');
    await close20.click();
    await delay(800);

    // 11. VERIFY AUTOMATIC MODE
    console.log('\n11. Verifying Automatic Mode...');
    // Navigate to dashboard
    await page.evaluate(() => window.location.hash = 'dashboard');
    await delay(1000);

    // Select Automatic Mode
    const autoModeBtn = await page.waitForSelector('#mode-automatic-btn', { visible: true });
    await autoModeBtn.click();
    await delay(300);

    // Enter Prime Number problem
    const primeQuestion = `Given an integer n, determine whether n is a prime number.
Input Format:
An integer n
Output Format:
true or false
Constraints:
1 <= n <= 10^5`;

    await setNativeTextareaValue(page, '#dashboard-statement-textarea', primeQuestion);
    await delay(500);

    // Analyze
    const autoAnalyzeBtn = await page.waitForSelector('#btn-analyze-question:not([disabled])', { visible: true, timeout: 5000 });
    await autoAnalyzeBtn.click();
    await delay(2000);

    // Proceed to generator
    const autoProceedBtn = await page.waitForSelector('#btn-proceed-to-generator', { visible: true, timeout: 5000 });
    await autoProceedBtn.click();
    await delay(1500);

    // Select 5 test cases and generate
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b5 = btns.find((b) => b.innerText.trim() === '5 Test Cases');
      if (b5) b5.click();
    });
    await delay(300);

    const autoGenBtn = await page.waitForSelector('#btn-generate-test-cases:not([disabled])', { visible: true, timeout: 5000 });
    await autoGenBtn.click();
    await delay(2500);

    // Verify in TestCaseViewer that all 5 are automatically VERIFIED
    const autoStatuses = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('tbody tr'));
      return rows.map((r) => {
        const id = r.cells[0]?.innerText.trim();
        const input = r.cells[2]?.innerText.trim();
        const expected = r.cells[3]?.innerText.trim();
        const status = r.cells[4]?.innerText.trim();
        return { id, input, expected, status };
      });
    });
    console.log('   Automatic Mode Cases:');
    autoStatuses.forEach((s) => console.log(`     [${s.id}] In: "${s.input}" -> Expected: "${s.expected}" | Status: ${s.status}`));

    const allAutoVerified = autoStatuses.every((s) => s.status.toLowerCase().includes('verified') && !s.expected.includes('UNVERIFIED'));
    if (!allAutoVerified) {
      throw new Error('In Automatic Mode, expected outputs should be automatically verified!');
    }

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '08_automatic_mode_verified.png') });
    console.log('   >>> Automatic Mode Verification PASSED! <<<');

    console.log('\n======================================================');
    console.log('   ALL AUDIT CRITERIA AND REQUIREMENTS PASSED 100%!');
    console.log('======================================================\n');
  } catch (err) {
    console.error('\n❌ Test Failure:', err.message);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'error_state.png') });
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

run();
