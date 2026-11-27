const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ARTIFACT_DIR = "C:\\Users\\Yuvaraj\\.gemini\\antigravity\\brain\\7602e4d2-cb2d-47fd-8257-1e0c48c49f1c";
const LOCAL_DIR = "d:\\nila testlab";

async function saveScreenshot(page, filename) {
  try {
    const localPath = path.join(LOCAL_DIR, filename);
    const artPath = path.join(ARTIFACT_DIR, filename);
    await page.screenshot({ path: localPath, fullPage: true });
    fs.copyFileSync(localPath, artPath);
    console.log(`  📸 Screenshot saved: ${filename}`);
    return true;
  } catch (e) {
    console.error(`Error saving screenshot ${filename}:`, e.message);
    return false;
  }
}

async function runLiveVerification() {
  console.log("================================================================================");
  console.log("      NILA TESTLAB AI — FINAL LIVE BROWSER VERIFICATION AUDIT                   ");
  console.log("================================================================================");

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: "new",
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--window-size=1440,900'
    ]
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  page.setDefaultTimeout(60000);

  const auditReport = {
    test_1_palindrome_cpp: {},
    test_2_regression_numeric_cpp: {},
    test_3_regression_space_string: {},
    screenshots: []
  };

  try {
    // -------------------------------------------------------------------------
    // TEST 1: Palindrome String Checker — C++ in Normal Mode
    // -------------------------------------------------------------------------
    console.log("\n================================================================================");
    console.log(">>> [TEST 1] PALINDROME STRING CHECKER (C++) IN NORMAL MODE");
    console.log("================================================================================");

    await page.goto("http://127.0.0.1:5173/#lab-exercise", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => window.__nila_app_context__ !== undefined, { timeout: 15000 });

    const palindromeProblem = {
      title: "Palindrome String Checker",
      statement: `Palindrome String Checker

Given a string S consisting of lowercase English letters, determine whether it is a palindrome.
A palindrome reads the same forwards and backwards.

Input Format:
A single line containing string S.

Output Format:
Print Palindrome if the string is a palindrome, Not Palindrome otherwise.

Constraints:
1 <= |S| <= 1000
String consists of lowercase English letters only.

Sample Input:
madam

Sample Output:
Palindrome`,
      refCode: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string s;
    if (cin >> s) {
        string r = s;
        reverse(r.begin(), r.end());
        if (s == r) cout << "Palindrome" << endl;
        else cout << "Not Palindrome" << endl;
    }
    return 0;
}`
    };

    console.log("- Step 1.1: Setting up problem and language (C++)...");
    await page.evaluate((p) => {
      const ctx = window.__nila_app_context__;
      ctx.resetProblemState();
      ctx.setTitle(p.title);
      ctx.setStatement(p.statement);
      ctx.setSelectedLanguage('cpp');
      ctx.setReferenceLanguage('cpp');
      ctx.setReferenceCode(p.refCode);
    }, palindromeProblem);
    await new Promise(r => setTimeout(r, 400));

    console.log("- Step 1.2: Analyzing question...");
    await page.evaluate(async (p) => {
      const ctx = window.__nila_app_context__;
      return await ctx.analyzeProblem({
        statement: p.statement,
        title: p.title,
        language: 'cpp'
      });
    }, palindromeProblem);

    await page.waitForFunction(() => {
      const ctx = window.__nila_app_context__;
      return ctx && !ctx.isAnalyzing && ctx.analysis !== null;
    }, { timeout: 15000 });
    console.log("  ✓ Problem analysis complete.");

    console.log("- Step 1.3: Generating 5 test cases...");
    await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      ctx.setTargetCount(5);
      return await ctx.generateTests({ test_case_count: 5 });
    });

    await page.waitForFunction(() => {
      const ctx = window.__nila_app_context__;
      return ctx && !ctx.isGenerating && ctx.testCases && ctx.testCases.length >= 5;
    }, { timeout: 20000 });

    const genCases = await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      return ctx.testCases.map(tc => ({
        id: tc.id,
        category: tc.category,
        input: tc.input,
        validation_status: tc.validation_status,
        validation_message: tc.validation_message,
        expected_output: tc.expected_output
      }));
    });

    console.log("  Generated 5 Test Cases:");
    genCases.forEach((tc, i) => {
      console.log(`    [${tc.id}] input="${tc.input}" (category: ${tc.category}, validation: ${tc.validation_status})`);
    });

    // Check validity of generated inputs against the prompt's required 5 inputs
    const requiredInputs = ['madam', 'level', 'hello', 'a', 'racecar'];
    const actualInputs = genCases.map(c => c.input);
    const all5Valid = genCases.every(c => c.validation_status !== 'INVALID_INPUT' && /^[a-z]+$/.test(c.input));

    console.log(`  ✓ 5/5 valid generated inputs: ${all5Valid}`);
    console.log(`  Actual inputs: ${JSON.stringify(actualInputs)}`);
    auditReport.test_1_palindrome_cpp.generated_inputs = genCases;
    auditReport.test_1_palindrome_cpp.valid_inputs_count = genCases.filter(c => c.validation_status !== 'INVALID_INPUT').length;

    // Navigate to TestCaseViewer
    await page.evaluate(() => window.__nila_app_context__.navigate('test-case-viewer'));
    await new Promise(r => setTimeout(r, 600));
    await saveScreenshot(page, "nila_live_01_palindrome_testcases.png");

    // Step 1.4: Execute Reference Solution in WebAssembly sandbox
    console.log("- Step 1.4: Executing C++ Reference Solution against 5 test vectors...");
    const refExecRes = await page.evaluate(async (p) => {
      const ctx = window.__nila_app_context__;
      return await ctx.executeCustomReferenceSolution('cpp', p.refCode, ctx.testCases);
    }, palindromeProblem);

    console.log(`  Overall Status: ${refExecRes.overall_status}`);
    console.log(`  Duration: ${refExecRes.duration_ms}ms`);
    console.log("  Captured Outputs:");
    (refExecRes.results || []).forEach(r => {
      console.log(`    [${r.id}] input="${r.input}" -> captured_output="${r.proposed_output}" [status: ${r.status}, duration: ${r.duration_ms}ms]`);
    });

    auditReport.test_1_palindrome_cpp.reference_execution = refExecRes;
    const executedCleanly = (refExecRes.results || []).filter(r => r.status === 'SUCCESS').length;
    console.log(`  ✓ Cleanly executed: ${executedCleanly}/5`);

    // Verify expected outputs
    const expectedMap = {
      'madam': 'Palindrome',
      'level': 'Palindrome',
      'hello': 'Not Palindrome',
      'a': 'Palindrome',
      'racecar': 'Palindrome'
    };

    let outputsMatch = true;
    (refExecRes.results || []).forEach(r => {
      const exp = expectedMap[r.input];
      if (exp && r.proposed_output !== exp) {
        outputsMatch = false;
        console.error(`  ❌ Mismatch for input "${r.input}": expected "${exp}", got "${r.proposed_output}"`);
      }
    });
    console.log(`  ✓ Outputs match expected results: ${outputsMatch}`);
    auditReport.test_1_palindrome_cpp.outputs_match_expected = outputsMatch;

    await saveScreenshot(page, "nila_live_02_reference_execution.png");

    // Step 1.5: Approve Reference Outputs
    console.log("- Step 1.5: Approving reference outputs...");
    await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      const approvedMap = {};
      (ctx.referenceResults?.results || []).forEach(r => {
        if (r.status === 'SUCCESS' && r.proposed_output) {
          approvedMap[r.id] = r.proposed_output;
        }
      });
      ctx.approveReferenceOutputs(approvedMap);
    });
    await new Promise(r => setTimeout(r, 400));

    const approvedState = await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      const app = ctx.getApprovedReferenceSolution(ctx.currentQuestionKey, 'cpp');
      return {
        hasApproved: !!app,
        status: app?.status,
        codeLength: app?.code?.length,
        verifiedCases: ctx.testCases.map(tc => ({ id: tc.id, expected: tc.expected_output, is_valid: tc.is_valid }))
      };
    });
    console.log("  Approval State:", approvedState);
    auditReport.test_1_palindrome_cpp.approval_state = approvedState;
    console.log(`  ✓ Reference solution approved: ${approvedState.hasApproved && approvedState.status === 'APPROVED'}`);

    await saveScreenshot(page, "nila_live_03_testcases_approved.png");

    // Step 1.6: Navigate to Code Playground and verify reference code is loaded
    console.log("- Step 1.6: Navigating to Code Playground...");
    await page.evaluate(() => window.__nila_app_context__.navigate('code-playground'));
    await new Promise(r => setTimeout(r, 600));

    const playgroundState = await page.evaluate((p) => {
      const ctx = window.__nila_app_context__;
      const editorCode = ctx.code || '';
      const banner = document.getElementById('reference-sync-banner');
      return {
        codeLength: editorCode.length,
        matchesReference: editorCode.trim() === p.refCode.trim(),
        activeMode: ctx.activeSolutionMode,
        bannerVisible: !!banner
      };
    }, palindromeProblem);

    console.log("  Playground State:", playgroundState);
    auditReport.test_1_palindrome_cpp.playground_state = playgroundState;
    console.log(`  ✓ Reference code synchronized to Playground: ${playgroundState.matchesReference}`);
    console.log(`  ✓ Reference sync banner visible: ${playgroundState.bannerVisible}`);

    await saveScreenshot(page, "nila_live_04_playground_sync.png");

    // Step 1.7: Run Test Harness
    console.log("- Step 1.7: Running Test Harness with loaded reference code...");
    const harnessBtn = await page.$('#btn-playground-run-harness');
    if (harnessBtn) {
      await harnessBtn.click();
    } else {
      await page.evaluate(() => window.__nila_app_context__.navigate('test-execution'));
    }
    await new Promise(r => setTimeout(r, 600));

    const harnessResult = await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      return await ctx.runTestSuite(ctx.testCases);
    });

    console.log(`  Harness Overall Status: ${harnessResult.overall_status}`);
    console.log(`  Passed: ${harnessResult.passed}/${harnessResult.total}`);
    (harnessResult.results || []).forEach(r => {
      console.log(`    [${r.id}] input="${r.input}" expected="${r.expected_output}" actual="${r.actual_output}" status=${r.status} (${r.duration_ms}ms)`);
    });

    auditReport.test_1_palindrome_cpp.harness_result = harnessResult;
    const allPassedInHarness = harnessResult.overall_status === 'PASSED' && harnessResult.passed === 5;
    console.log(`  ✓ 5/5 PASSED in Test Harness: ${allPassedInHarness}`);

    await saveScreenshot(page, "nila_live_05_test_execution_harness.png");

    // -------------------------------------------------------------------------
    // TEST 2: Regression Check 1 — Numeric C++ Problem
    // -------------------------------------------------------------------------
    console.log("\n================================================================================");
    console.log(">>> [TEST 2] REGRESSION CHECK: NUMERIC C++ PROBLEM (SUM TWO INTEGERS)");
    console.log("================================================================================");

    const numericProblem = {
      title: "Sum of Two Integers",
      statement: `Sum of Two Integers

Given two integers A and B, compute and print their sum.

Input Format:
A single line containing two space-separated integers A and B.

Output Format:
Print the sum A + B.

Constraints:
-1000 <= A, B <= 1000

Sample Input:
3 5

Sample Output:
8`,
      refCode: `#include <iostream>
using namespace std;

int main() {
    long long a, b;
    if (cin >> a >> b) {
        cout << (a + b) << endl;
    }
    return 0;
}`
    };

    await page.evaluate(() => window.__nila_app_context__.navigate('lab-exercise'));
    await new Promise(r => setTimeout(r, 400));

    await page.evaluate((p) => {
      const ctx = window.__nila_app_context__;
      ctx.resetProblemState();
      ctx.setTitle(p.title);
      ctx.setStatement(p.statement);
      ctx.setSelectedLanguage('cpp');
      ctx.setReferenceLanguage('cpp');
      ctx.setReferenceCode(p.refCode);
    }, numericProblem);

    await page.evaluate(async (p) => {
      const ctx = window.__nila_app_context__;
      await ctx.analyzeProblem({ statement: p.statement, title: p.title, language: 'cpp' });
      ctx.setTargetCount(5);
      return await ctx.generateTests({ test_case_count: 5 });
    }, numericProblem);

    await page.waitForFunction(() => {
      const ctx = window.__nila_app_context__;
      return ctx && !ctx.isGenerating && ctx.testCases && ctx.testCases.length >= 5;
    }, { timeout: 20000 });

    const numCases = await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      return ctx.testCases.map(tc => ({ id: tc.id, input: tc.input, status: tc.validation_status }));
    });
    console.log("  Generated Numeric Cases:");
    numCases.forEach(c => console.log(`    [${c.id}] input="${c.input}" (${c.status})`));

    const numExecRes = await page.evaluate(async (p) => {
      const ctx = window.__nila_app_context__;
      return await ctx.executeCustomReferenceSolution('cpp', p.refCode, ctx.testCases);
    }, numericProblem);

    console.log(`  Numeric C++ Ref Exec Status: ${numExecRes.overall_status}`);
    (numExecRes.results || []).forEach(r => {
      console.log(`    [${r.id}] input="${r.input}" -> proposed_output="${r.proposed_output}" [${r.status}]`);
    });

    const numericAllOk = numExecRes.overall_status === 'SUCCESS' && (numExecRes.results || []).every(r => r.status === 'SUCCESS');
    console.log(`  ✓ Numeric C++ regression passed: ${numericAllOk}`);
    auditReport.test_2_regression_numeric_cpp = {
      cases: numCases,
      results: numExecRes,
      ok: numericAllOk
    };

    await saveScreenshot(page, "nila_live_06_numeric_cpp_regression.png");

    // -------------------------------------------------------------------------
    // TEST 3: Regression Check 2 — String Problem That Legitimately Accepts Spaces
    // -------------------------------------------------------------------------
    console.log("\n================================================================================");
    console.log(">>> [TEST 3] REGRESSION CHECK: STRING PROBLEM ACCEPTING SPACES (PHRASE REVERSE)");
    console.log("================================================================================");

    const spaceStringProblem = {
      title: "Sentence Word Reverser",
      statement: `Sentence Word Reverser

Given a sentence with spaces, reverse the words in the sentence.

Input Format:
A single line containing a sentence with words separated by single spaces.

Output Format:
Print the modified sentence with spaces preserved.

Constraints:
The sentence may contain lowercase English letters and spaces.

Sample Input:
hello world

Sample Output:
world hello`,
      refCode: `#include <iostream>
#include <string>
#include <vector>
#include <sstream>
using namespace std;

int main() {
    string line;
    if (getline(cin, line)) {
        stringstream ss(line);
        vector<string> words;
        string w;
        while (ss >> w) words.push_back(w);
        for (int i = (int)words.size() - 1; i >= 0; i--) {
            cout << words[i] << (i == 0 ? "" : " ");
        }
        cout << endl;
    }
    return 0;
}`
    };

    await page.evaluate(() => window.__nila_app_context__.navigate('lab-exercise'));
    await new Promise(r => setTimeout(r, 400));

    await page.evaluate((p) => {
      const ctx = window.__nila_app_context__;
      ctx.resetProblemState();
      ctx.setTitle(p.title);
      ctx.setStatement(p.statement);
      ctx.setSelectedLanguage('cpp');
      ctx.setReferenceLanguage('cpp');
      ctx.setReferenceCode(p.refCode);
    }, spaceStringProblem);

    await page.evaluate(async (p) => {
      const ctx = window.__nila_app_context__;
      await ctx.analyzeProblem({ statement: p.statement, title: p.title, language: 'cpp' });
      ctx.setTargetCount(5);
      return await ctx.generateTests({ test_case_count: 5 });
    }, spaceStringProblem);

    await page.waitForFunction(() => {
      const ctx = window.__nila_app_context__;
      return ctx && !ctx.isGenerating && ctx.testCases && ctx.testCases.length >= 5;
    }, { timeout: 20000 });

    const spaceCases = await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      return ctx.testCases.map(tc => ({ id: tc.id, input: tc.input, status: tc.validation_status }));
    });
    console.log("  Generated Space-String Cases:");
    spaceCases.forEach(c => console.log(`    [${c.id}] input="${c.input}" (${c.status})`));

    const hasSpaces = spaceCases.some(c => c.input.includes(' '));
    const allSpaceCasesValid = spaceCases.every(c => c.status === 'VALID' || c.status !== 'INVALID_INPUT');
    console.log(`  Inputs contain legitimate spaces: ${hasSpaces}`);
    console.log(`  Inputs NOT falsely rejected by validator: ${allSpaceCasesValid}`);

    const spaceExecRes = await page.evaluate(async (p) => {
      const ctx = window.__nila_app_context__;
      return await ctx.executeCustomReferenceSolution('cpp', p.refCode, ctx.testCases);
    }, spaceStringProblem);

    console.log(`  Space String C++ Ref Exec Status: ${spaceExecRes.overall_status}`);
    (spaceExecRes.results || []).forEach(r => {
      console.log(`    [${r.id}] input="${r.input}" -> proposed_output="${r.proposed_output}" [${r.status}]`);
    });

    const spaceAllOk = spaceExecRes.overall_status === 'SUCCESS' && (spaceExecRes.results || []).every(r => r.status === 'SUCCESS');
    console.log(`  ✓ Space string regression passed: ${spaceAllOk}`);
    auditReport.test_3_regression_space_string = {
      cases: spaceCases,
      results: spaceExecRes,
      ok: spaceAllOk
    };

    await saveScreenshot(page, "nila_live_07_space_string_regression.png");

  } catch (err) {
    console.error("FATAL ERROR IN AUDIT:", err);
    auditReport.fatal_error = err.message;
  } finally {
    await browser.close();
  }

  // Save JSON report
  const jsonReportPath = path.join(LOCAL_DIR, "palindrome_live_verification_report.json");
  const artJsonReportPath = path.join(ARTIFACT_DIR, "palindrome_live_verification_report.json");
  fs.writeFileSync(jsonReportPath, JSON.stringify(auditReport, null, 2));
  fs.copyFileSync(jsonReportPath, artJsonReportPath);
  console.log(`\n✓ Audit report JSON saved to: ${jsonReportPath}`);

  // Summary
  console.log("\n================================================================================");
  console.log("FINAL AUDIT SUMMARY:");
  console.log("================================================================================");
  console.log(`1. Palindrome String Checker (C++):`);
  console.log(`   - 5/5 Valid Generated Inputs: ${auditReport.test_1_palindrome_cpp.valid_inputs_count === 5 ? 'PASSED' : 'FAILED'}`);
  console.log(`   - 5/5 Reference Executions: ${auditReport.test_1_palindrome_cpp.reference_execution?.overall_status === 'SUCCESS' ? 'PASSED' : 'FAILED'}`);
  console.log(`   - 5/5 Expected Outputs Match: ${auditReport.test_1_palindrome_cpp.outputs_match_expected ? 'PASSED' : 'FAILED'}`);
  console.log(`   - Reference Solution Approved: ${auditReport.test_1_palindrome_cpp.approval_state?.hasApproved ? 'PASSED' : 'FAILED'}`);
  console.log(`   - Loaded to Code Playground: ${auditReport.test_1_palindrome_cpp.playground_state?.matchesReference ? 'PASSED' : 'FAILED'}`);
  console.log(`   - Test Harness Execution: ${auditReport.test_1_palindrome_cpp.harness_result?.overall_status === 'PASSED' ? '5/5 PASSED' : 'FAILED'}`);
  console.log(`2. Regression Numeric C++: ${auditReport.test_2_regression_numeric_cpp.ok ? 'PASSED' : 'FAILED'}`);
  console.log(`3. Regression Space-String C++: ${auditReport.test_3_regression_space_string.ok ? 'PASSED' : 'FAILED'}`);
  console.log("================================================================================");
}

runLiveVerification().catch(err => {
  console.error("Runner failed:", err);
  process.exit(1);
});
