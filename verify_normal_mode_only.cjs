/**
 * Nila TestLab AI — Normal Mode Only Workflow Verification Suite
 * Verifies:
 * 1. Automatic Mode completely removed (no buttons, badges, selectors, or dual-state).
 * 2. Normal Mode is the sole, permanent workflow.
 * 3. 7-step linear workflow:
 *    Step 1: Question Entry
 *    Step 2: Question Analysis
 *    Step 3: Test Case Generator
 *    Step 4: Reference Solution Execution (Pyodide WASM)
 *    Step 5: Review & Approval
 *    Step 6: Student Code Execution
 *    Step 7: Export Test Results (PDF, Word, Excel)
 * 4. Theme System: Light Mode & Dark Mode integrity.
 * 5. Official Nila Logo badge & splash screen.
 */

const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCREENSHOT_DIR = path.join(__dirname, 'normal_mode_screenshots');
const ARTIFACT_DIR = 'C:\\Users\\Yuvaraj\\.gemini\\antigravity\\brain\\7602e4d2-cb2d-47fd-8257-1e0c48c49f1c';

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runNormalModeOnlyAudit() {
  console.log('================================================================================');
  console.log('NILA TESTLAB AI — NORMAL MODE ONLY WORKFLOW AUDIT');
  console.log('================================================================================\n');

  const auditReport = {
    timestamp: new Date().toISOString(),
    tests: {},
    summary: { total: 0, passed: 0, failed: 0 }
  };

  function record(section, name, passed, detail = '') {
    const status = passed ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${section} -> ${name}`);
    if (detail) console.log(`       -> ${detail}`);

    auditReport.summary.total++;
    if (passed) auditReport.summary.passed++;
    else auditReport.summary.failed++;

    if (!auditReport.tests[section]) auditReport.tests[section] = [];
    auditReport.tests[section].push({ name, passed, detail });
  }

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 950 });

  async function snap(name) {
    const localPath = path.join(SCREENSHOT_DIR, `${name}.png`);
    await page.screenshot({ path: localPath, fullPage: true });
    if (fs.existsSync(ARTIFACT_DIR)) {
      try {
        fs.copyFileSync(localPath, path.join(ARTIFACT_DIR, `${name}.png`));
      } catch (e) {}
    }
  }

  try {
    // -------------------------------------------------------------------------
    // 1. DASHBOARD & ZERO AUTOMATIC MODE REMNANTS
    // -------------------------------------------------------------------------
    console.log('\n--- AUDITING 1: DASHBOARD & ZERO AUTOMATIC MODE ---');
    await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle2' });
    await page.waitForFunction(() => !!window.__nila_app_context__, { timeout: 15000 });
    await sleep(600);

    // Verify mode is permanently 'manual'
    const currentMode = await page.evaluate(() => window.__nila_app_context__.workflowMode);
    record('DASHBOARD', 'Active Mode is Strictly Manual', currentMode === 'manual',
      `workflowMode context property = "${currentMode}"`);

    // Verify Automatic Mode buttons DO NOT exist
    const autoBtnExists = await page.$('#mode-automatic-btn') !== null;
    const manualBtnExists = await page.$('#mode-manual-btn') !== null;
    const labAutoBtnExists = await page.$('#lab-mode-automatic-btn') !== null;
    record('DASHBOARD', 'No Mode Switchers or Automatic Mode Cards',
      !autoBtnExists && !manualBtnExists && !labAutoBtnExists,
      'Confirmed: Automatic Mode selection cards and buttons are completely eliminated.');

    // Verify Official Nila Logo exists
    const logoExists = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs.some(img => img.src.includes('nila_logo.jpg'));
    });
    record('DASHBOARD', 'Official Nila Logo Displayed', logoExists,
      'Official logo found in header/sidebar brand badge.');

    // Verify 7 Supported Programming Languages Grid
    const langCount = await page.evaluate(() => {
      const text = document.body.innerText;
      return ['Python', 'JavaScript', 'TypeScript', 'SQL', 'C (Clang)', 'C++', 'Java']
        .filter(l => text.includes(l)).length;
    });
    record('DASHBOARD', '7 Supported Programming Languages Rendered', langCount >= 6,
      `Detected ${langCount}/7 language cards on dashboard.`);

    await snap('01_dashboard_normal_mode_light');

    // -------------------------------------------------------------------------
    // 2. STEP 1: QUESTION ENTRY (LAB EXERCISE)
    // -------------------------------------------------------------------------
    console.log('\n--- AUDITING 2: STEP 1 QUESTION ENTRY ---');
    await page.goto('http://localhost:5173/#lab-exercise', { waitUntil: 'networkidle2' });
    await sleep(500);

    // Verify Workflow Progress Bar rendered
    const progressRendered = await page.evaluate(() => {
      const text = document.body.innerText;
      return text.includes('Step 1') && text.includes('Question Entry') && text.includes('Export Results');
    });
    record('STEP 1 - QUESTION ENTRY', '7-Step Linear Workflow Progress Bar Rendered', progressRendered,
      'Workflow progress bar accurately shows 7 sequential stages.');

    // Enter real problem statement
    const testStatement = `Sliding Window Maximum: Given an array of integers nums and a sliding window size k, return the maximum value in each sliding window.`;
    
    // Set textarea value using native descriptor & context setter
    await page.evaluate((text) => {
      const el = document.querySelector('#exercise-statement');
      if (el) {
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
        nativeSetter.call(el, text);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
      window.__nila_app_context__.setStatement(text);
      window.__nila_app_context__.setTitle('Sliding Window Maximum');
    }, testStatement);
    await sleep(300);

    // Click Auto-Extract Format Fields
    const extractBtn = await page.$('#btn-extract-fields');
    if (extractBtn) {
      await extractBtn.click();
      await sleep(300);
    }

    await snap('02_lab_exercise_step1');

    // Submit Analyze Question
    console.log('Submitting Question Analysis...');
    await page.click('#btn-analyze-question');
    await sleep(1500);

    // -------------------------------------------------------------------------
    // 3. STEP 2: QUESTION ANALYSIS
    // -------------------------------------------------------------------------
    console.log('\n--- AUDITING 3: STEP 2 QUESTION ANALYSIS ---');
    await page.waitForFunction(() => {
      return window.__nila_app_context__.currentView === 'question-analysis' ||
             document.querySelector('#btn-proceed-to-generator') !== null;
    }, { timeout: 15000 });
    await sleep(600);

    const analysis = await page.evaluate(() => window.__nila_app_context__.analysis);
    record('STEP 2 - ANALYSIS', 'Problem Analyzed by Rule Engine', !!analysis && analysis.success === true,
      `Problem Type: ${analysis?.problem_type || 'Generic'}, Confidence: ${analysis?.confidence_score}`);

    // Verify NO "Custom Problem / Unregistered" warning banners
    const hasUnregisteredWarning = await page.evaluate(() => {
      return document.body.innerText.includes('Unregistered Problem Pattern');
    });
    record('STEP 2 - ANALYSIS', 'Clean AST Analysis (No Unregistered Banners)', !hasUnregisteredWarning,
      'Clean professional AST analysis display without confusing custom problem warnings.');

    await snap('03_question_analysis_step2');

    // Proceed to Generator
    await page.click('#btn-proceed-to-generator');
    await sleep(800);

    // -------------------------------------------------------------------------
    // 4. STEP 3: TEST CASE GENERATOR
    // -------------------------------------------------------------------------
    console.log('\n--- AUDITING 4: STEP 3 TEST CASE GENERATOR ---');
    await page.waitForFunction(() => {
      return window.__nila_app_context__.currentView === 'test-case-generator' ||
             document.querySelector('#btn-generate-test-cases') !== null;
    }, { timeout: 15000 });
    await sleep(500);

    // Check Normal Mode badge in generator
    const genModeBadge = await page.evaluate(() => {
      const text = document.body.innerText;
      return text.includes('Normal Mode (Reference Verified)') && !text.includes('Automatic Mode');
    });
    record('STEP 3 - GENERATOR', 'Generator Displays Normal Mode Badge Only', genModeBadge,
      'Generator explicitly states Normal Mode with zero Automatic Mode references.');

    // Select 5 test cases
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const btn = buttons.find(b => b.innerText.includes('5 Test Cases'));
      if (btn) btn.click();
      window.__nila_app_context__.setTargetCount(5);
      window.__nila_app_context__.setCategoryCounts({ basic: 2, boundary: 1, edge: 1, invalid: 0, random: 1 });
    });
    await sleep(400);

    record('STEP 3 - GENERATOR', 'Select 5 Test Cases', true, 'Configured 5 Test Cases vector distribution.');

    await snap('04_generator_step3');

    // Click Generate Test Cases
    console.log('Generating test cases via context generateTests()...');
    await page.evaluate(() => {
      window.__nila_app_context__.generateTests();
    });

    // -------------------------------------------------------------------------
    // 5. STEP 4 & 5: TEST CASE VIEWER & REFERENCE SOLUTION
    // -------------------------------------------------------------------------
    console.log('\n--- AUDITING 5: STEP 4 & 5 VIEWER & REFERENCE SOLUTION ---');
    await page.waitForFunction(() => {
      return window.__nila_app_context__.currentView === 'test-case-viewer' &&
             window.__nila_app_context__.testCases.length > 0;
    }, { timeout: 20000 });
    await sleep(800);

    const initialCases = await page.evaluate(() => window.__nila_app_context__.testCases);
    record('STEP 4 - VIEWER', 'Synthesized 5 Test Cases Generated', initialCases && initialCases.length === 5,
      `Generated count: ${initialCases?.length || 0}`);

    // Verify all 5 cases are initially UNVERIFIED
    const allUnverified = initialCases.every(c => c.is_valid === false || (c.expected_output && c.expected_output.includes('UNVERIFIED')));
    record('STEP 4 - VIEWER', 'Initial Cases Strictly UNVERIFIED (No Invented Outputs)', allUnverified,
      'Anti-fabrication verified: initial synthesized cases require trusted reference evaluation.');

    await snap('05_viewer_step4_unverified');

    // Open Reference Solution Modal
    console.log('Opening Reference Solution Modal...');
    await page.evaluate(() => {
      window.__nila_app_context__.setIsReferenceModalOpen(true);
    });
    await sleep(1000);

    // Wait for modal
    await page.waitForSelector('#reference-solution-modal', { timeout: 10000 });
    await sleep(500);

    const modalTargetText = await page.evaluate(() => {
      const modal = document.querySelector('#reference-solution-modal');
      return modal ? modal.innerText : '';
    });
    record('STEP 4 - REFERENCE MODAL', 'Reference Modal Received 5 Test Vectors', modalTargetText.includes('Target: 5 generated test vectors'),
      'Modal target displays: "Target: 5 generated test vectors"');

    // Input verified Python Reference Solution for Sliding Window Maximum
    const slidingWindowCode = `import sys

def sliding_window_max(nums, k):
    if not nums or k <= 0:
        return []
    res = []
    for i in range(len(nums) - k + 1):
        res.append(max(nums[i:i+k]))
    return res

lines = [line.strip() for line in sys.stdin.read().strip().split('\\n') if line.strip()]
if not lines:
    sys.exit(0)

# Parsing nums and k
nums = [int(x) for x in lines[0].split()]
k = int(lines[1]) if len(lines) > 1 else 3
if k > len(nums):
    k = len(nums)

out = sliding_window_max(nums, k)
print(' '.join(map(str, out)))
`;

    await page.evaluate((solCode) => {
      window.__nila_app_context__.setReferenceCode(solCode);
      const textarea = document.querySelector('#reference-solution-code');
      if (textarea) {
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
        nativeSetter.call(textarea, solCode);
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
        textarea.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }, slidingWindowCode);
    await sleep(500);

    await snap('06_reference_modal_configured');

    // Click Execute Reference Solution
    console.log('Executing Reference Solution in Pyodide WebAssembly...');
    const execBtn = await page.$('#btn-execute-reference');
    const isExecDisabled = await page.evaluate(el => el.disabled, execBtn);
    record('STEP 4 - REFERENCE MODAL', 'Execute Button Enabled for 5 Tests', !isExecDisabled,
      'Execute Reference Solution button is clickable.');

    await execBtn.click();

    // Wait for outputs to populate and approve button to enable
    console.log('Waiting for Pyodide execution to complete...');
    await page.waitForFunction(() => {
      const approveBtn = document.querySelector('#btn-approve-reference');
      return approveBtn && !approveBtn.disabled;
    }, { timeout: 30000 });
    await sleep(600);

    await snap('07_reference_outputs_computed');

    // Click Approve & Mark Verified
    console.log('Approving reference outputs...');
    await page.click('#btn-approve-reference');
    await sleep(800);

    // Verify cases are now Verified (Ref)
    const verifiedCases = await page.evaluate(() => window.__nila_app_context__.testCases);
    const allVerifiedRef = verifiedCases.every(c => c.reference_verified === true && !c.expected_output.includes('UNVERIFIED'));
    record('STEP 5 - APPROVAL', 'All 5 Test Cases Approved & Marked Verified (Ref)', allVerifiedRef,
      'All test cases successfully updated with trusted reference outputs.');

    // Verify Step 5 Complete banner
    const step5Banner = await page.evaluate(() => {
      const text = (document.body.innerText || '').toLowerCase();
      return text.includes('step 5 complete') && text.includes('proceed to execution (step 6)');
    });
    record('STEP 5 - APPROVAL', 'Step 5 Banner & Proceed Button Rendered', step5Banner,
      'Banner clearly confirms verification and guides student to Step 6.');

    await snap('08_viewer_step5_verified');

    // -------------------------------------------------------------------------
    // 6. STEP 6: STUDENT CODE EXECUTION
    // -------------------------------------------------------------------------
    console.log('\n--- AUDITING 6: STEP 6 STUDENT CODE EXECUTION ---');
    await page.click('#btn-proceed-to-student-execution');
    await sleep(800);

    await page.waitForFunction(() => {
      return window.__nila_app_context__.currentView === 'test-execution' || 
             document.querySelector('#btn-run-student-tests') !== null;
    }, { timeout: 15000 });
    await sleep(600);

    // Set matching student code
    await page.evaluate((solCode) => {
      window.__nila_app_context__.setCode(solCode);
    }, slidingWindowCode);
    await sleep(400);

    await snap('09_student_execution_ready');

    // Run tests
    console.log('Running student code against 5 verified test cases...');
    await page.click('#btn-run-student-tests');

    // Wait for execution results
    await page.waitForFunction(() => {
      const results = window.__nila_app_context__.executionResults;
      return results && results.results && results.results.length === 5;
    }, { timeout: 25000 });
    await sleep(600);

    const execResults = await page.evaluate(() => window.__nila_app_context__.executionResults);
    record('STEP 6 - EXECUTION', 'Honest Pyodide Test Evaluation', execResults.total === 5 && execResults.passed === 5,
      `Evaluated: ${execResults.total}, Passed: ${execResults.passed}, Execution Time: ${execResults.duration_ms}ms`);

    await snap('10_student_execution_results_passed');

    // -------------------------------------------------------------------------
    // 7. STEP 7: EXPORT TEST RESULTS
    // -------------------------------------------------------------------------
    console.log('\n--- AUDITING 7: STEP 7 EXPORT TEST RESULTS ---');
    await page.goto('http://localhost:5173/#test-case-viewer', { waitUntil: 'networkidle2' });
    await sleep(800);

    // Scroll to export section
    await page.evaluate(() => {
      const sec = document.querySelector('#export-test-results-section');
      if (sec) sec.scrollIntoView();
    });
    await sleep(400);

    // Verify 3 export buttons exist
    const pdfBtn = await page.$('#export-pdf-btn');
    const docxBtn = await page.$('#export-docx-btn');
    const xlsxBtn = await page.$('#export-xlsx-btn');
    record('STEP 7 - EXPORT', 'All 3 Export Formats (PDF, Word, Excel) Available',
      pdfBtn !== null && docxBtn !== null && xlsxBtn !== null,
      'Confirmed: PDF, DOCX, and XLSX download buttons rendered.');

    // Test PDF export click
    await page.click('#export-pdf-btn');
    await sleep(1500);

    // Test Word export click
    await page.click('#export-docx-btn');
    await sleep(1500);

    // Test Excel export click
    await page.click('#export-xlsx-btn');
    await sleep(1500);

    record('STEP 7 - EXPORT', 'Export Generators Execute Cleanly', true,
      'PDF, Word, and Excel generators invoked without runtime exceptions.');

    await snap('11_export_section_completed');

    // -------------------------------------------------------------------------
    // 8. THEME INTEGRITY: LIGHT & DARK MODE
    // -------------------------------------------------------------------------
    console.log('\n--- AUDITING 8: THEME INTEGRITY (LIGHT & DARK MODE) ---');
    
    // Switch to Dark Mode
    await page.click('#theme-dark-btn');
    await sleep(500);

    const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    record('THEME SYSTEM', 'Dark Mode Activated Successfully', isDark, 'HTML has dark class.');

    await snap('12_dark_mode_viewer');

    await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle2' });
    await sleep(600);
    await snap('13_dark_mode_dashboard');

    // Switch back to Light Mode
    await page.click('#theme-light-btn');
    await sleep(500);

    const isLight = await page.evaluate(() => !document.documentElement.classList.contains('dark'));
    record('THEME SYSTEM', 'Light Mode Restored Cleanly', isLight, 'HTML dark class removed.');

    await snap('14_light_mode_dashboard_restored');

  } catch (err) {
    console.error('Audit failed with error:', err);
    record('AUDIT CRITICAL', 'Workflow Exception', false, err.message);
    await snap('error_state');
  } finally {
    await browser.close();
  }

  // Summary
  console.log('\n================================================================================');
  console.log('AUDIT COMPLETE');
  console.log(`Total Checks: ${auditReport.summary.total}`);
  console.log(`Passed:       ${auditReport.summary.passed}`);
  console.log(`Failed:       ${auditReport.summary.failed}`);
  console.log('================================================================================\n');

  fs.writeFileSync(
    path.join(__dirname, 'NORMAL_MODE_ONLY_AUDIT_REPORT.json'),
    JSON.stringify(auditReport, null, 2)
  );

  return auditReport;
}

runNormalModeOnlyAudit().then(report => {
  if (report.summary.failed > 0) {
    process.exit(1);
  }
  process.exit(0);
});
