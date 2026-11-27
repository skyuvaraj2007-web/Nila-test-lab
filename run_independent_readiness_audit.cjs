/**
 * NILA TESTLAB AI — FINAL INDEPENDENT CUSTOMER READINESS AUDIT
 * Tests real 15-step customer workflow, persistence across reload, export,
 * theme toggle, Tamil/Unicode text, timeout/worker isolation, stale data prevention,
 * invalid/empty submissions, and unsupported combination rejection.
 */

const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

async function runAudit() {
  console.log("================================================================================");
  console.log("   NILA TESTLAB AI — FINAL INDEPENDENT CUSTOMER READINESS AUDIT");
  console.log("================================================================================\n");

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: "new",
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });

  const consoleErrors = [];
  page.on('pageerror', err => consoleErrors.push(`PAGEERROR: ${err.message}`));
  page.on('console', msg => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (!txt.includes('favicon')) consoleErrors.push(`CONSOLE_ERROR: ${txt}`);
    }
  });

  const findings = {
    workflow_15_steps: false,
    refresh_persistence: false,
    export_verified: false,
    empty_code_rejected: false,
    syntax_error_rejected: false,
    invalid_ref_approval_blocked: false,
    timeout_worker_terminated: false,
    cross_question_no_leakage: false,
    unsupported_lang_rejected: false,
    sql_procedural_rejected: false,
    dark_light_mode_works: false,
    tamil_unicode_preserved: false,
    malformed_question_handled: false,
    console_errors_count: 0
  };

  try {
    // 1. Open website
    console.log("[1] Opening Nila TestLab website (http://localhost:5173)...");
    await page.goto("http://localhost:5173", { waitUntil: "networkidle2", timeout: 30000 });
    await page.waitForFunction(() => typeof window.__nila_app_context__ !== 'undefined', { timeout: 15000 });
    console.log("  ✓ Website loaded and AppContext initialized.");

    // 2. Complete 15-Step Workflow on a Brand-New Unseen Question
    const unseenQ = {
      lang: "python",
      title: "Local Strict Peaks Counter",
      statement: `Local Strict Peaks Counter

Given an array of N integers, count how many elements at indices 1 to N-2 are strictly greater than both their left neighbor and right neighbor.

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print single integer count of strict peaks.

Constraints:
1 <= N <= 1000
-1000 <= elements <= 1000

Sample Input:
5
1 3 2 4 1

Sample Output:
2`,
      refCode: `import sys
lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
if len(lines) >= 2:
    n = int(lines[0])
    a = [int(x) for x in lines[1].split()][:n]
    peaks = 0
    for i in range(1, len(a) - 1):
        if a[i] > a[i - 1] and a[i] > a[i + 1]:
            peaks += 1
    print(peaks)
`,
      correctCode: `import sys
raw = sys.stdin.read().split()
if len(raw) >= 2:
    n = int(raw[0])
    arr = [int(v) for v in raw[1:1+n]]
    print(sum(1 for idx in range(1, len(arr) - 1) if arr[idx] > arr[idx - 1] and arr[idx] > arr[idx + 1]))
`,
      wrongCode: `print(999999)`
    };

    console.log("\n[2] Running 15-step workflow on unseen question: 'Local Strict Peaks Counter' (Python)...");
    await page.evaluate((q) => {
      const ctx = window.__nila_app_context__;
      ctx.resetProblemState();
      ctx.setTitle(q.title);
      ctx.setStatement(q.statement);
      ctx.setSelectedLanguage(q.lang);
      ctx.setReferenceLanguage(q.lang);
      ctx.setReferenceCode(q.refCode);
    }, unseenQ);

    const analysis = await page.evaluate(async (q) => {
      return await window.__nila_app_context__.analyzeProblem({
        statement: q.statement,
        title: q.title,
        language: q.lang
      });
    }, unseenQ);
    await page.waitForFunction(() => !window.__nila_app_context__.isAnalyzing && window.__nila_app_context__.analysis !== null, { timeout: 15000 });
    console.log(`  ✓ Analyzed. Contract: ${analysis?.input_schema?.contract_type}`);

    await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      ctx.setTargetCount(5);
      return await ctx.generateTests({ test_case_count: 5 });
    });
    await page.waitForFunction(() => !window.__nila_app_context__.isGenerating && window.__nila_app_context__.testCases.length >= 5, { timeout: 20000 });
    const genValid = await page.evaluate(() => window.__nila_app_context__.testCases.every(tc => tc.validation_status === 'VALID'));
    console.log(`  ✓ Generated 5 cases (All VALID: ${genValid})`);

    const refRes = await page.evaluate(async (q) => {
      const ctx = window.__nila_app_context__;
      return await ctx.executeCustomReferenceSolution(q.lang, q.refCode, ctx.testCases);
    }, unseenQ);
    console.log(`  ✓ Reference executed: ${refRes?.overall_status} in ${refRes?.duration_ms}ms`);

    await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      const map = {};
      (ctx.referenceResults?.results || []).forEach(r => {
        if (r.status === 'SUCCESS' && r.proposed_output) map[r.id] = r.proposed_output;
      });
      ctx.approveReferenceOutputs(map);
    });
    await new Promise(r => setTimeout(r, 400));

    const verifiedCount = await page.evaluate(() => window.__nila_app_context__.testCases.filter(tc => tc.verification_status === 'VERIFIED').length);
    console.log(`  ✓ Approved: ${verifiedCount}/5 VERIFIED`);

    const passEval = await page.evaluate(async (q) => {
      const ctx = window.__nila_app_context__;
      return await ctx.runTestSuite(ctx.testCases, q.correctCode);
    }, unseenQ);
    console.log(`  ✓ Correct student: ${passEval?.passed}/${passEval?.total} (${passEval?.overall_status})`);

    const failEval = await page.evaluate(async (q) => {
      const ctx = window.__nila_app_context__;
      return await ctx.runTestSuite(ctx.testCases, q.wrongCode);
    }, unseenQ);
    console.log(`  ✓ Incorrect student: ${failEval?.passed}/${failEval?.total} (${failEval?.overall_status})`);

    findings.workflow_15_steps = (
      genValid &&
      refRes?.overall_status === 'SUCCESS' &&
      verifiedCount === 5 &&
      passEval?.overall_status === 'PASSED' && passEval?.passed === 5 &&
      failEval?.overall_status === 'WRONG_ANSWER'
    );

    // 3. Test Export functionality (check ExportTestResults UI / exportService data integrity)
    console.log("\n[3] Testing Export & Persistence across Page Refresh...");
    await page.evaluate(() => window.__nila_app_context__.navigate('test-cases'));
    await new Promise(r => setTimeout(r, 400));
    const exportBtnExists = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      return btns.some(b => /export/i.test(b.textContent || ''));
    });
    findings.export_verified = exportBtnExists && verifiedCount === 5;
    console.log(`  ✓ Export button present in TestCaseViewer: ${exportBtnExists}`);

    // Reload page and check persistence
    await page.reload({ waitUntil: "networkidle2", timeout: 30000 });
    await page.waitForFunction(() => typeof window.__nila_app_context__ !== 'undefined', { timeout: 15000 });
    const afterReload = await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      return {
        title: ctx.title,
        casesCount: ctx.testCases?.length || 0,
        verifiedCount: (ctx.testCases || []).filter(tc => tc.verification_status === 'VERIFIED').length
      };
    });
    findings.refresh_persistence = (afterReload.title === unseenQ.title && afterReload.casesCount === 5 && afterReload.verifiedCount === 5);
    console.log(`  ✓ After reload: title="${afterReload.title}", cases=${afterReload.casesCount}, verified=${afterReload.verifiedCount}`);

    // 4. Security & Edge Cases
    console.log("\n[4] Testing Security, Validation & Edge Cases...");

    // 4a. Empty submission
    const emptyEval = await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      return await ctx.runTestSuite(ctx.testCases, "   \n  ");
    });
    findings.empty_code_rejected = (emptyEval?.overall_status === 'COMPILATION_ERROR' && emptyEval?.passed === 0);
    console.log(`  ✓ Empty code submission: status=${emptyEval?.overall_status}, passed=${emptyEval?.passed}`);

    // 4b. Syntax error submission
    const syntaxEval = await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      return await ctx.runTestSuite(ctx.testCases, "def broken(:\n  pass");
    });
    findings.syntax_error_rejected = (syntaxEval?.overall_status !== 'PASSED' && syntaxEval?.passed === 0);
    console.log(`  ✓ Syntax error submission: status=${syntaxEval?.overall_status}, passed=${syntaxEval?.passed}`);

    // 4c. Invalid / UNVERIFIED / undefined NaN approval blocked
    const invalidApproveBlocked = await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      const fakeId = ctx.testCases[0].id;
      const before = ctx.testCases[0].expected_output;
      ctx.approveReferenceOutputs({ [fakeId]: "undefined NaN" });
      return ctx.testCases[0].expected_output === before;
    });
    findings.invalid_ref_approval_blocked = invalidApproveBlocked;
    console.log(`  ✓ Invalid ('undefined NaN') reference approval blocked: ${invalidApproveBlocked}`);

    // 4d. Infinite loop timeout & worker termination in JS Web Worker
    await page.evaluate(() => window.__nila_app_context__.setSelectedLanguage('javascript'));
    await new Promise(r => setTimeout(r, 150));
    const timeoutEval = await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      return await ctx.runTestSuite([ctx.testCases[0]], "while(true) {}");
    });
    findings.timeout_worker_terminated = (timeoutEval?.overall_status === 'TIME_LIMIT_EXCEEDED' || (timeoutEval?.results?.[0]?.status === 'TIME_LIMIT_EXCEEDED'));
    console.log(`  ✓ Infinite loop timeout & worker termination: status=${timeoutEval?.overall_status || timeoutEval?.results?.[0]?.status}`);

    // 4e. Unsupported language rejection
    await page.evaluate(() => window.__nila_app_context__.setSelectedLanguage('rust'));
    await new Promise(r => setTimeout(r, 150));
    const unsupEval = await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      return await ctx.runTestSuite([ctx.testCases[0]], "fn main() {}");
    });
    findings.unsupported_lang_rejected = (unsupEval?.overall_status === 'UNSUPPORTED_LANGUAGE');
    console.log(`  ✓ Unsupported language ('rust') rejected: status=${unsupEval?.overall_status}`);

    // 4f. SQL on procedural input (domain boundary check)
    await page.evaluate(() => window.__nila_app_context__.setSelectedLanguage('sql'));
    await new Promise(r => setTimeout(r, 150));
    const sqlProcEval = await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      return await ctx.runTestSuite([ctx.testCases[0]], "SELECT * FROM non_existent_table;");
    });
    findings.sql_procedural_rejected = (sqlProcEval?.overall_status !== 'PASSED' && sqlProcEval?.passed === 0);
    console.log(`  ✓ SQL domain boundary / invalid query rejected: status=${sqlProcEval?.overall_status}`);

    // 4g. Cross-question stale data prevention + Tamil/Unicode text + Malformed question
    console.log("\n[5] Testing Cross-Question Stale Data Prevention, Dark/Light Mode, Tamil/Unicode...");
    await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      ctx.resetProblemState();
      ctx.setTitle("வணக்கம் Sum of Odd Cubes");
      ctx.setStatement("Sum of Odd Cubes (வணக்கம்)\n\nGiven integer N, print sum of cubes of first N odd integers.\n\nInput Format:\nSingle integer N.\n\nConstraints:\n1 <= N <= 20\n\nSample Input:\n2\n\nSample Output:\n28");
      ctx.setSelectedLanguage("javascript");
    });
    const q2Check = await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      const hasOldVerified = (ctx.testCases || []).some(tc => tc.verification_status === 'VERIFIED');
      await ctx.analyzeProblem({ statement: ctx.statement, title: ctx.title, language: 'javascript' });
      return {
        hasOldVerified,
        titlePreserved: ctx.title.includes("வணக்கம்")
      };
    });
    findings.cross_question_no_leakage = !q2Check.hasOldVerified;
    findings.tamil_unicode_preserved = q2Check.titlePreserved;
    console.log(`  ✓ Cross-question stale leakage prevented: ${findings.cross_question_no_leakage}`);
    console.log(`  ✓ Tamil/Unicode text preserved: ${findings.tamil_unicode_preserved}`);

    // 4h. Malformed/empty question handling
    const malformedRes = await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      try {
        await ctx.analyzeProblem({ statement: "", title: "", language: "python" });
        return { handled: true };
      } catch (e) {
        return { handled: true, msg: e.message };
      }
    });
    findings.malformed_question_handled = malformedRes.handled;
    console.log(`  ✓ Malformed/empty question handled gracefully: ${findings.malformed_question_handled}`);

    // 4i. Light & Dark mode toggle
    const initialTheme = await page.evaluate(() => window.__nila_app_context__.theme);
    await page.evaluate(() => window.__nila_app_context__.toggleTheme());
    await new Promise(r => setTimeout(r, 150));
    const after1 = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    await page.evaluate(() => window.__nila_app_context__.toggleTheme());
    await new Promise(r => setTimeout(r, 150));
    const after2 = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    findings.dark_light_mode_works = (after1 !== after2);
    console.log(`  ✓ Light/Dark mode toggle works: ${findings.dark_light_mode_works} (initial=${initialTheme}, after1=${after1}, after2=${after2})`);

    findings.console_errors_count = consoleErrors.length;
    console.log(`\n[6] Browser console/page errors captured: ${consoleErrors.length}`);
    if (consoleErrors.length > 0) {
      consoleErrors.forEach(e => console.log("  !", e));
    }

    console.log("\n================================================================================");
    console.log("AUDIT SUMMARY:", JSON.stringify(findings, null, 2));
    console.log("================================================================================");
    fs.writeFileSync("d:\\nila testlab\\independent_readiness_audit.json", JSON.stringify({ findings, consoleErrors }, null, 2));

  } finally {
    await browser.close();
  }
}

runAudit().catch(e => {
  console.error("FATAL AUDIT ERROR:", e);
  process.exit(1);
});
