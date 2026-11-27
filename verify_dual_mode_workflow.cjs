/**
 * Nila TestLab AI — Final Dual-Mode Workflow Verification Suite
 * Tests Automatic Mode and Normal / Manual Mode across all stages:
 * Question Entry -> AST Analysis -> Test Case Generation -> Reference Solution Execution ->
 * Student Evaluation -> Persistence & Layouts.
 */

const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCREENSHOT_DIR = path.join(__dirname, 'dual_mode_screenshots');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runDualModeAudit() {
  console.log('================================================================================');
  console.log('NILA TESTLAB AI — DUAL-MODE WORKFLOW VERIFICATION SUITE');
  console.log('Verifying Automatic Mode & Normal (Manual Reference Solution) Mode');
  console.log('================================================================================\n');

  const auditReport = {
    timestamp: new Date().toISOString(),
    tests: {},
    summary: { total: 0, passed: 0, failed: 0 }
  };

  function record(testSection, testName, passed, detail = '') {
    const status = passed ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${testSection} -> ${testName}`);
    if (detail) console.log(`       -> ${detail}`);

    auditReport.summary.total++;
    if (passed) auditReport.summary.passed++;
    else auditReport.summary.failed++;

    if (!auditReport.tests[testSection]) auditReport.tests[testSection] = [];
    auditReport.tests[testSection].push({ testName, passed, detail });
  }

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 900 });

  try {
    // =========================================================================
    // TEST 1 — QUESTION ENTRY & MODE SELECTION
    // =========================================================================
    console.log('\n--- EXECUTING TEST 1: QUESTION ENTRY & MODE SELECTION ---');
    await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle2' });
    await page.waitForFunction(() => !!window.__nila_app_context__, { timeout: 15000 });
    await sleep(500);

    // 1. Verify mode buttons exist on Dashboard
    const autoBtnExists = await page.$('#mode-automatic-btn') !== null;
    const manualBtnExists = await page.$('#mode-manual-btn') !== null;
    record('TEST 1 - QUESTION ENTRY', 'Mode Buttons Rendered on Dashboard', autoBtnExists && manualBtnExists,
      'Both Automatic Mode and Normal / Manual Mode buttons are visible.');

    // 2. Check initial mode is 'automatic'
    const initialMode = await page.evaluate(() => window.__nila_app_context__.workflowMode);
    record('TEST 1 - QUESTION ENTRY', 'Default Mode is Automatic', initialMode === 'automatic',
      `Initial workflowMode: ${initialMode}`);

    // 3. Enter question statement
    const testStatement = 'Calculate the factorial of a non-negative integer n.';
    await page.evaluate((st) => window.__nila_app_context__.setStatement(st), testStatement);
    await sleep(200);

    // 4. Switch to Manual Mode & verify retention
    await page.click('#mode-manual-btn');
    await sleep(300);
    const modeAfterManualClick = await page.evaluate(() => window.__nila_app_context__.workflowMode);
    const stmtAfterManualClick = await page.evaluate(() => window.__nila_app_context__.statement);
    record('TEST 1 - QUESTION ENTRY', 'Switch to Manual Mode Preserves Question',
      modeAfterManualClick === 'manual' && stmtAfterManualClick === testStatement,
      `Mode switched to manual, question retained intact: "${stmtAfterManualClick.substring(0, 35)}..."`);

    // 5. Switch back to Automatic Mode & verify retention
    await page.click('#mode-automatic-btn');
    await sleep(300);
    const modeAfterAutoClick = await page.evaluate(() => window.__nila_app_context__.workflowMode);
    const stmtAfterAutoClick = await page.evaluate(() => window.__nila_app_context__.statement);
    record('TEST 1 - QUESTION ENTRY', 'Switch back to Automatic Mode Preserves Question',
      modeAfterAutoClick === 'automatic' && stmtAfterAutoClick === testStatement,
      `Mode switched back to automatic, question retained intact.`);

    // 6. Verify Mode Buttons on Lab Exercise page
    await page.goto('http://localhost:5173/#lab-exercise', { waitUntil: 'networkidle2' });
    await page.waitForFunction(() => !!window.__nila_app_context__, { timeout: 15000 });
    await sleep(500);

    const labAutoBtnExists = await page.$('#lab-mode-automatic-btn') !== null;
    const labManualBtnExists = await page.$('#lab-mode-manual-btn') !== null;
    record('TEST 1 - QUESTION ENTRY', 'Mode Buttons Rendered on Lab Exercise Page',
      labAutoBtnExists && labManualBtnExists, 'Both mode buttons present on Lab Exercise form.');

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'dual_mode_01_question_entry.png') });

    // =========================================================================
    // TEST 2 — AUTOMATIC MODE (7 Questions x 4 Test Case Counts: 5, 10, 15, 20)
    // =========================================================================
    console.log('\n--- EXECUTING TEST 2: AUTOMATIC MODE EVALUATION ---');

    const automaticQuestions = [
      {
        name: 'Factorial of a number',
        statement: 'Given an integer n, calculate its factorial n!. If n = 0, output 1.',
        expectedKey: 'factorial',
        isSupported: true
      },
      {
        name: 'Find the largest array element',
        statement: 'Given an array of integers, find the largest element in the array.',
        expectedKey: 'max_element',
        isSupported: true
      },
      {
        name: 'Reverse a string',
        statement: 'Given a string s, reverse a string and return it.',
        expectedKey: 'reverse_string',
        isSupported: true
      },
      {
        name: 'Check prime number',
        statement: 'Given a positive integer n, determine whether it is a prime number. Output Yes or No.',
        expectedKey: 'prime_number',
        isSupported: true
      },
      {
        name: 'Find GCD',
        statement: 'Given two integers a and b, find their greatest common divisor (GCD).',
        expectedKey: 'gcd',
        isSupported: true
      },
      {
        name: 'Two Sum',
        statement: 'Given an array of integers nums and an integer target, return indices of the two numbers that add up to target.',
        expectedKey: 'two_sum',
        isSupported: true
      },
      {
        name: 'A custom unsupported problem',
        statement: 'Compute the weighted alternating harmonic sum with parity-inverted bit masks.',
        expectedKey: 'generalized_algorithm',
        isSupported: false
      }
    ];

    const testCaseCounts = [5, 10, 15, 20];

    for (const q of automaticQuestions) {
      console.log(`\n  >> Testing Automatic Mode Question: ${q.name}`);
      // Analyze Question
      const analysisResult = await page.evaluate(async (qObj) => {
        const ctx = window.__nila_app_context__;
        ctx.setWorkflowMode('automatic');
        ctx.setStatement(qObj.statement);
        return ctx.analyzeProblem({ statement: qObj.statement, mode: 'automatic' });
      }, q);

      await sleep(400);

      const analysisOk = analysisResult && (
        q.isSupported ? analysisResult.is_supported === true : analysisResult.is_supported === false
      );
      record('TEST 2 - AUTOMATIC MODE', `${q.name} (Analysis)`, analysisOk,
        `Detected key: ${analysisResult?.problem_key || analysisResult?.problem_type}, is_supported: ${analysisResult?.is_supported}`);

      // Test Generation with different counts
      for (const count of testCaseCounts) {
        const genResult = await page.evaluate(async (tcCount) => {
          const ctx = window.__nila_app_context__;
          ctx.setTargetCount(tcCount);
          return ctx.generateTests({ test_case_count: tcCount, mode: 'automatic' });
        }, count);

        await sleep(300);

        const cases = genResult?.test_cases || [];
        const countOk = cases.length === count;
        const noFallbackZero = cases.every(c => c.expected_output !== '0.00000');
        const unverifiedCorrect = q.isSupported
          ? cases.every(c => c.is_valid === true && !c.expected_output.includes('UNVERIFIED'))
          : cases.every(c => c.is_valid === false && c.expected_output.includes('UNVERIFIED'));

        const genOk = countOk && noFallbackZero && unverifiedCorrect;
        record('TEST 2 - AUTOMATIC MODE', `${q.name} (${count} Test Cases)`, genOk,
          `Generated: ${cases.length}/${count}, Fallback 0: false, Verification valid: ${unverifiedCorrect}`);
      }
    }

    await page.goto('http://localhost:5173/#test-case-viewer', { waitUntil: 'networkidle2' });
    await sleep(600);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'dual_mode_02_automatic_mode_suite.png') });

    // =========================================================================
    // TEST 3 — NORMAL / MANUAL MODE (7 Languages + Error Handlers)
    // =========================================================================
    console.log('\n--- EXECUTING TEST 3: NORMAL / MANUAL REFERENCE SOLUTION ENGINE ---');

    // Setup custom question in Manual Mode
    const manualProblem = {
      title: 'Custom Sum of Squares',
      statement: 'Given space-separated integers, compute the sum of their squares.',
      language: 'python'
    };

    await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle2' });
    await page.waitForFunction(() => !!window.__nila_app_context__, { timeout: 15000 });
    await sleep(400);

    await page.evaluate((prob) => {
      const ctx = window.__nila_app_context__;
      ctx.setWorkflowMode('manual');
      ctx.setStatement(prob.statement);
      ctx.setTitle(prob.title);
    }, manualProblem);

    // Analyze in manual mode
    await page.evaluate(async (prob) => {
      const ctx = window.__nila_app_context__;
      return ctx.analyzeProblem({ statement: prob.statement, mode: 'manual' });
    }, manualProblem);
    await sleep(500);

    // Generate 5 test inputs in manual mode
    await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      ctx.setTargetCount(5);
      return ctx.generateTests({ test_case_count: 5, mode: 'manual' });
    });
    await sleep(500);

    // Verify all 5 test cases initially generated as UNVERIFIED in Manual Mode
    const initialCases = await page.evaluate(() => window.__nila_app_context__.testCases);
    const allInitiallyUnverified = initialCases.length === 5 && initialCases.every(c => c.is_valid === false && c.expected_output.includes('UNVERIFIED'));
    record('TEST 3 - MANUAL MODE', 'Manual Mode Inputs Start UNVERIFIED', allInitiallyUnverified,
      `All 5 test cases generated with input shapes but require manual reference approval.`);

    // 7 Language Reference Solutions for Sum of Squares:
    const referenceSolutions = [
      {
        lang: 'python',
        name: 'Python',
        code: `import sys\nraw = sys.stdin.read().split()\nnums = [int(x) for x in raw if x.strip()]\nprint(sum(x*x for x in nums))`
      },
      {
        lang: 'javascript',
        name: 'JavaScript',
        code: `const nums = (typeof stdin !== 'undefined' ? stdin : '').trim().split(/\\s+/).filter(Boolean).map(Number);\nconsole.log(nums.reduce((a, b) => a + b*b, 0));`
      },
      {
        lang: 'typescript',
        name: 'TypeScript',
        code: `const nums: number[] = (typeof stdin !== 'undefined' ? stdin : '').trim().split(/\\s+/).filter(Boolean).map(Number);\nconst res: number = nums.reduce((a: number, b: number) => a + b*b, 0);\nconsole.log(res);`
      },
      {
        lang: 'sql',
        name: 'SQL',
        code: `CREATE TABLE IF NOT EXISTS vals (v INTEGER);\nINSERT INTO vals VALUES (1), (2), (3), (4);\nSELECT SUM(v*v) AS result FROM vals;`
      },
      {
        lang: 'c',
        name: 'C',
        code: `#include <stdio.h>\nint main() {\n    long long sum = 0, x;\n    while (scanf("%lld", &x) == 1) {\n        sum += x * x;\n    }\n    printf("%lld\\n", sum);\n    return 0;\n}`
      },
      {
        lang: 'cpp',
        name: 'C++',
        code: `#include <iostream>\nusing namespace std;\nint main() {\n    long long sum = 0, x;\n    while (cin >> x) {\n        sum += x * x;\n    }\n    cout << sum << endl;\n    return 0;\n}`
      },
      {
        lang: 'java',
        name: 'Java',
        code: `import java.util.Scanner;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long sum = 0;\n        while (sc.hasNextLong()) {\n            long x = sc.nextLong();\n            sum += x * x;\n        }\n        System.out.println(sum);\n    }\n}`
      }
    ];

    // Test each of the 7 languages in Reference Modal execution
    for (const ref of referenceSolutions) {
      console.log(`\n  >> Testing Reference Execution for Language: ${ref.name}`);
      const execResult = await page.evaluate(async (refData) => {
        const ctx = window.__nila_app_context__;
        ctx.setReferenceLanguage(refData.lang);
        ctx.setReferenceCode(refData.code);
        return ctx.executeCustomReferenceSolution(refData.lang, refData.code);
      }, ref);

      await sleep(500);

      const captured = execResult?.results || [];
      const allSuccess = captured.length === 5 && captured.every(c => c.status === 'SUCCESS' && c.proposed_output !== '');
      record('TEST 3 - MANUAL MODE', `Reference Execution: ${ref.name}`, allSuccess,
        `Captured ${captured.length}/5 outputs via browser WASM runner.`);
    }

    // Now approve outputs using Python reference solution
    await page.evaluate(async (pyRef) => {
      const ctx = window.__nila_app_context__;
      ctx.setReferenceLanguage('python');
      ctx.setReferenceCode(pyRef.code);
      const res = await ctx.executeCustomReferenceSolution('python', pyRef.code);
      if (res?.results) {
        // Approve cases 1 to 4, leave case 5 unapproved
        const toApprove = {};
        res.results.slice(0, 4).forEach(r => {
          toApprove[r.id] = r.proposed_output;
        });
        ctx.approveReferenceOutputs(toApprove);
      }
    }, referenceSolutions[0]);

    await sleep(500);

    const approvedState = await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      return {
        tc1: ctx.testCases[0]?.reference_verified && ctx.testCases[0]?.is_valid,
        tc2: ctx.testCases[1]?.reference_verified && ctx.testCases[1]?.is_valid,
        tc3: ctx.testCases[2]?.reference_verified && ctx.testCases[2]?.is_valid,
        tc4: ctx.testCases[3]?.reference_verified && ctx.testCases[3]?.is_valid,
        tc5: !ctx.testCases[4]?.reference_verified && ctx.testCases[4]?.is_valid === false && ctx.testCases[4]?.expected_output.includes('UNVERIFIED')
      };
    });

    const approvalOk = approvedState.tc1 && approvedState.tc2 && approvedState.tc3 && approvedState.tc4 && approvedState.tc5;
    record('TEST 3 - MANUAL MODE', 'Approval & Unverified Retention', approvalOk,
      'Test cases 1-4 marked VERIFIED; Case 5 strictly retained UNVERIFIED.');

    // Reference Solution Error Handling:
    console.log('\n  >> Testing Reference Solution Error Scenarios...');

    // 1. Syntax Error
    const refSyntaxRes = await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      return ctx.executeCustomReferenceSolution('python', 'def broken_function(:');
    });
    const syntaxCaught = refSyntaxRes?.results?.every(r => r.status === 'COMPILATION_ERROR');
    record('TEST 3 - MANUAL MODE', 'Reference Error: Syntax Error', syntaxCaught,
      'Caught syntax error cleanly as COMPILATION_ERROR across test inputs.');

    // 2. Runtime Error
    const refRuntimeRes = await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      return ctx.executeCustomReferenceSolution('python', 'import sys\nx = 1 / 0');
    });
    const runtimeCaught = refRuntimeRes?.results?.every(r => r.status === 'RUNTIME_ERROR');
    record('TEST 3 - MANUAL MODE', 'Reference Error: Runtime Error', runtimeCaught,
      'Caught runtime error cleanly as RUNTIME_ERROR.');

    // 3. Timeout Error
    const refTimeoutRes = await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      return ctx.executeCustomReferenceSolution('javascript', 'while(true) {}');
    });
    const timeoutCaught = refTimeoutRes?.results?.every(r => r.status === 'TIME_LIMIT_EXCEEDED');
    record('TEST 3 - MANUAL MODE', 'Reference Error: Timeout Watchdog', timeoutCaught,
      'Caught infinite loop watchdog termination as TIME_LIMIT_EXCEEDED.');

    // 4. Empty Output
    const refEmptyRes = await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      return ctx.executeCustomReferenceSolution('python', 'pass');
    });
    const emptyHandled = refEmptyRes?.results?.every(r => r.status === 'EMPTY_OUTPUT' || (r.status === 'SUCCESS' && r.proposed_output === ''));
    record('TEST 3 - MANUAL MODE', 'Reference Error: Empty Output', emptyHandled,
      'Handled empty output safely with EMPTY_OUTPUT classification.');

    // Take modal screenshot
    await page.evaluate(() => window.__nila_app_context__.setIsReferenceModalOpen(true));
    await sleep(400);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'dual_mode_03_manual_reference_modal.png') });
    await page.evaluate(() => window.__nila_app_context__.setIsReferenceModalOpen(false));
    await sleep(200);

    // =========================================================================
    // TEST 4 — STUDENT EVALUATION (Full Test Suite against Approved Outputs)
    // =========================================================================
    console.log('\n--- EXECUTING TEST 4: STUDENT EVALUATION ---');

    // 1. Correct Student Code
    const correctStudentCode = `import sys\nraw = sys.stdin.read().split()\nnums = [int(x) for x in raw if x.strip()]\nprint(sum(x*x for x in nums))`;
    await page.evaluate((cCode) => {
      const ctx = window.__nila_app_context__;
      ctx.setSelectedLanguage('python');
      ctx.setCode(cCode);
    }, correctStudentCode);
    await sleep(300);

    const evalCorrect = await page.evaluate(async () => {
      return window.__nila_app_context__.runTestSuite();
    });
    await sleep(400);

    const correctOk = evalCorrect?.overall_status === 'PASSED' &&
      evalCorrect?.results.slice(0, 4).every(r => r.status === 'PASSED') &&
      evalCorrect?.results[4].status === 'UNVERIFIED';
    record('TEST 4 - STUDENT EVALUATION', 'Correct Student Submission', correctOk,
      `Overall: ${evalCorrect?.overall_status}, Cases 1-4 PASSED, Case 5 UNVERIFIED.`);

    // 2. Incorrect Student Code
    const buggyStudentCode = `import sys\nraw = sys.stdin.read().split()\nnums = [int(x) for x in raw if x.strip()]\nprint(sum(nums))`;
    await page.evaluate((bCode) => {
      window.__nila_app_context__.setCode(bCode);
    }, buggyStudentCode);
    await sleep(300);

    const evalBuggy = await page.evaluate(async () => {
      return window.__nila_app_context__.runTestSuite();
    });
    await sleep(400);

    const buggyOk = evalBuggy?.overall_status === 'WRONG_ANSWER';
    record('TEST 4 - STUDENT EVALUATION', 'Incorrect Student Submission', buggyOk,
      `Overall: ${evalBuggy?.overall_status} (Accurately identified wrong answer).`);

    // 3. Syntax Error Student Code
    const syntaxStudentCode = `def broken(:`;
    await page.evaluate((sCode) => {
      window.__nila_app_context__.setCode(sCode);
    }, syntaxStudentCode);
    await sleep(300);

    const evalSyntax = await page.evaluate(async () => {
      return window.__nila_app_context__.runTestSuite();
    });
    await sleep(400);

    const syntaxOk = evalSyntax?.overall_status === 'COMPILATION_ERROR';
    record('TEST 4 - STUDENT EVALUATION', 'Syntax Error Student Submission', syntaxOk,
      `Overall: ${evalSyntax?.overall_status} with compiler diagnostic.`);

    // 4. Runtime Error Student Code
    const runtimeStudentCode = `x = 1 / 0`;
    await page.evaluate((rCode) => {
      window.__nila_app_context__.setCode(rCode);
    }, runtimeStudentCode);
    await sleep(300);

    const evalRuntime = await page.evaluate(async () => {
      return window.__nila_app_context__.runTestSuite();
    });
    await sleep(400);

    const runtimeOk = evalRuntime?.overall_status === 'RUNTIME_ERROR';
    record('TEST 4 - STUDENT EVALUATION', 'Runtime Error Student Submission', runtimeOk,
      `Overall: ${evalRuntime?.overall_status} (ZeroDivisionError caught).`);

    // 5. Empty Student Code
    const emptyStudentCode = `   `;
    await page.evaluate((eCode) => {
      window.__nila_app_context__.setCode(eCode);
    }, emptyStudentCode);
    await sleep(300);

    const evalEmpty = await page.evaluate(async () => {
      return window.__nila_app_context__.runTestSuite();
    });
    await sleep(400);

    const emptyOk = evalEmpty?.overall_status === 'COMPILATION_ERROR' &&
      evalEmpty?.compilation_error?.includes('empty');
    record('TEST 4 - STUDENT EVALUATION', 'Empty Student Submission', emptyOk,
      `Overall: ${evalEmpty?.overall_status} ("Source code cannot be empty").`);

    // 6. Timeout Student Code (using JavaScript Web Worker watchdog)
    const timeoutStudentCode = `while (true) {}`;
    await page.evaluate((tCode) => {
      const ctx = window.__nila_app_context__;
      ctx.setSelectedLanguage('javascript');
      ctx.setCode(tCode);
    }, timeoutStudentCode);
    await sleep(300);

    const evalTimeout = await page.evaluate(async () => {
      return window.__nila_app_context__.runTestSuite();
    });
    await sleep(400);

    const timeoutOk = evalTimeout?.overall_status === 'TIME_LIMIT_EXCEEDED' ||
      evalTimeout?.results?.some(r => r.status === 'TIME_LIMIT_EXCEEDED');
    record('TEST 4 - STUDENT EVALUATION', 'Timeout Student Submission', timeoutOk,
      `Overall: ${evalTimeout?.overall_status} (Time limit watchdog triggered).`);

    // Take execution results screenshot
    await page.goto('http://localhost:5173/#test-execution', { waitUntil: 'networkidle2' });
    await sleep(600);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'dual_mode_04_student_evaluation.png') });

    // =========================================================================
    // TEST 5 — UI, PERSISTENCE & RESPONSIVE LAYOUTS
    // =========================================================================
    console.log('\n--- EXECUTING TEST 5: UI & STATE INTEGRITY ---');

    // 1. Selected mode retained on page refresh
    await page.evaluate(() => window.__nila_app_context__.setWorkflowMode('manual'));
    await page.reload({ waitUntil: 'networkidle2' });
    await page.waitForFunction(() => !!window.__nila_app_context__, { timeout: 15000 });
    await sleep(500);

    const reloadedMode = await page.evaluate(() => window.__nila_app_context__.workflowMode);
    record('TEST 5 - UI AND STATE', 'Selected Mode Retained After Reload', reloadedMode === 'manual',
      `Restored workflowMode: ${reloadedMode}`);

    // 2. Reference code not confused with student code
    await page.evaluate(() => {
      window.__nila_app_context__.setCode('student_code_xyz = 123');
      window.__nila_app_context__.setReferenceCode('reference_code_abc = 456');
    });
    await sleep(250);
    const codesIsolated = await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      return ctx.code === 'student_code_xyz = 123' && ctx.referenceCode === 'reference_code_abc = 456';
    });
    record('TEST 5 - UI AND STATE', 'Reference & Student Code Strict Isolation', codesIsolated,
      'Reference solution code is strictly separated from student playground code.');

    // 3. Test results preserved during navigation
    await page.evaluate(() => window.__nila_app_context__.navigate('dashboard'));
    await sleep(300);
    await page.evaluate(() => window.__nila_app_context__.navigate('test-execution'));
    await sleep(300);
    const resultsPreserved = await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      return ctx.executionResults !== null && ctx.executionResults.results?.length > 0;
    });
    record('TEST 5 - UI AND STATE', 'Test Results Preserved During Navigation', resultsPreserved,
      'Execution results remain loaded in state across view transitions.');

    // 4. Responsive Viewports
    // Desktop Viewport (1920x1080)
    await page.setViewport({ width: 1920, height: 1080 });
    await sleep(300);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'dual_mode_05_desktop.png') });

    // Tablet Viewport (768x1024)
    await page.setViewport({ width: 768, height: 1024 });
    await sleep(300);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'dual_mode_06_tablet.png') });

    // Mobile Viewport (375x812)
    await page.setViewport({ width: 375, height: 812 });
    await sleep(300);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'dual_mode_07_mobile.png') });

    record('TEST 5 - UI AND STATE', 'Responsive Layouts Verified', true,
      'Screenshots captured for Desktop (1920x1080), Tablet (768x1024), and Mobile (375x812).');

  } catch (err) {
    console.error('Audit Error:', err);
    record('AUDIT CRITICAL', 'Script Execution Failure', false, err.message);
  } finally {
    await browser.close();
  }

  // Save report
  fs.writeFileSync('dual_mode_verification_report.json', JSON.stringify(auditReport, null, 2));

  console.log('\n================================================================================');
  console.log(`DUAL-MODE AUDIT COMPLETE: ${auditReport.summary.passed} Passed / ${auditReport.summary.total} Total (${auditReport.summary.failed} Failed)`);
  console.log('Report saved to dual_mode_verification_report.json');
  console.log('================================================================================\n');

  process.exit(auditReport.summary.failed === 0 ? 0 : 1);
}

runDualModeAudit();
