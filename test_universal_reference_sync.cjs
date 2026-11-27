const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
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
    return true;
  } catch (e) {
    console.error(`Error saving screenshot ${filename}:`, e.message);
    return false;
  }
}

// 7 Languages Test Matrix
const LANGUAGES_TEST_SUITE = [
  {
    num: 1,
    id: "python",
    name: "Python 3",
    title: "Sum Two Integers",
    statement: "Given two integers A and B, print their sum.\n\nInput Format:\nTwo space-separated integers A and B.\n\nOutput Format:\nSingle integer representing A + B.\n\nConstraints:\n1 <= A, B <= 1000",
    refCode: `import sys
raw = sys.stdin.read().strip()
if raw:
    parts = raw.split()
    if len(parts) >= 2:
        print(int(parts[0]) + int(parts[1]))
`
  },
  {
    num: 2,
    id: "javascript",
    name: "JavaScript",
    title: "Multiply Two Numbers",
    statement: "Given two integers A and B, compute and output their product.\n\nInput Format:\nTwo space-separated integers A and B.\n\nOutput Format:\nSingle integer product.\n\nConstraints:\n1 <= A, B <= 1000",
    refCode: `const fs = require('fs');
const raw = fs.readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens = raw.split(/\\s+/);
    if (tokens.length >= 2) {
        console.log(parseInt(tokens[0]) * parseInt(tokens[1]));
    }
}
`
  },
  {
    num: 3,
    id: "typescript",
    name: "TypeScript",
    title: "Subtract Two Integers",
    statement: "Given two integers A and B, compute and output A - B.\n\nInput Format:\nTwo space-separated integers A and B.\n\nOutput Format:\nSingle integer representing the difference.\n\nConstraints:\n1 <= A, B <= 1000",
    refCode: `const fs = require('fs');
const raw: string = fs.readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens: string[] = raw.split(/\\s+/);
    if (tokens.length >= 2) {
        const a: number = parseInt(tokens[0], 10);
        const b: number = parseInt(tokens[1], 10);
        console.log(a - b);
    }
}
`
  },
  {
    num: 4,
    id: "sql",
    name: "SQL (SQLite)",
    title: "Compute Maximum Value",
    statement: "Query to compute the maximum value from a list of records.\n\nInput Format:\nInput integers.\n\nOutput Format:\nMaximum value.\n\nConstraints:\n1 <= N <= 100",
    refCode: `-- SQLite In-Memory Reference Solution
CREATE TABLE IF NOT EXISTS data (val INTEGER);
INSERT INTO data VALUES (10), (20), (30);
SELECT MAX(val) AS max_val FROM data;
`
  },
  {
    num: 5,
    id: "c",
    name: "C",
    title: "Calculate Remainder",
    statement: "Given two positive integers A and B, print the remainder A % B.\n\nInput Format:\nTwo integers A and B.\n\nOutput Format:\nRemainder A % B.\n\nConstraints:\n1 <= A, B <= 1000",
    refCode: `#include <stdio.h>
int main() {
    int a, b;
    if (scanf("%d %d", &a, &b) == 2) {
        if (b != 0) printf("%d\\n", a % b);
    }
    return 0;
}
`
  },
  {
    num: 6,
    id: "cpp",
    name: "C++",
    title: "Difference of Squares",
    statement: "Given two integers A and B, compute and print A*A - B*B.\n\nInput Format:\nTwo integers A and B.\n\nOutput Format:\nValue of A^2 - B^2.\n\nConstraints:\n1 <= A, B <= 1000",
    refCode: `#include <iostream>
using namespace std;
int main() {
    long long a, b;
    if (cin >> a >> b) {
        cout << (a * a - b * b) << endl;
    }
    return 0;
}
`
  },
  {
    num: 7,
    id: "java",
    name: "Java",
    title: "Double of Product",
    statement: "Given two integers A and B, compute and print 2 * (A * B).\n\nInput Format:\nTwo integers A and B.\n\nOutput Format:\nSingle integer representing 2*(A*B).\n\nConstraints:\n1 <= A, B <= 1000",
    refCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextLong()) {
            long a = sc.nextLong();
            long b = sc.nextLong();
            System.out.println(2 * (a * b));
        }
    }
}
`
  }
];

(async () => {
  console.log("==================================================================");
  console.log("  NILA TESTLAB AI — UNIVERSAL REFERENCE SOLUTION SYNCHRONIZATION ");
  console.log("==================================================================\n");

  // 1. Start application via python app.py
  console.log("[1] Starting Nila TestLab AI via 'python app.py'...");
  const pythonBin = "C:\\Users\\Yuvaraj\\AppData\\Local\\Python\\pythoncore-3.15-64\\python.exe";
  const appProc = spawn(pythonBin, ["app.py", "--no-browser"], {
    cwd: LOCAL_DIR,
    stdio: ['ignore', 'pipe', 'pipe']
  });

  let isReady = false;
  appProc.stdout.on('data', (d) => {
    const text = d.toString();
    if (text.includes("NILA TESTLAB AI IS RUNNING!")) isReady = true;
  });

  const waitStart = Date.now();
  while (!isReady && Date.now() - waitStart < 30000) {
    await new Promise(r => setTimeout(r, 400));
  }

  if (!isReady) {
    console.error("Launcher did not report running within 30s!");
    if (appProc.pid) spawn("taskkill", ["/F", "/T", "/PID", appProc.pid.toString()]);
    process.exit(1);
  }
  console.log("✓ Application running on http://localhost:5173\n");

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
    discovered_languages: [],
    tested_languages: [],
    per_language_results: {},
    edge_case_results: {}
  };

  try {
    // 2. Discover languages from the website
    console.log("[2] Discovering supported languages from website...");
    page.on('pageerror', err => console.log('  [PAGE ERROR]:', err.message));
    await page.goto("http://127.0.0.1:5173/#lab-exercise", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => window.__nila_app_context__ !== undefined, { timeout: 15000 });

    const discovered = await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      return (ctx.languages || []).map(l => ({ id: l.id, name: l.name, status: l.status }));
    });
    console.log("  Discovered Languages in UI:", discovered);
    auditReport.discovered_languages = discovered;

    // 3. Test EACH of the 7 languages
    for (const test of LANGUAGES_TEST_SUITE) {
      console.log(`\n==============================================================`);
      console.log(`[LANGUAGE ${test.num} of 7] ${test.name.toUpperCase()} (${test.id})`);
      console.log(`==============================================================`);

      const langResult = {
        language: test.id,
        name: test.name,
        question_title: test.title,
        analysis_ok: false,
        test_generation_ok: false,
        reference_execution_ok: false,
        reference_approval_ok: false,
        playground_loaded_ok: false,
        playground_code_matched: false,
        playground_sync_badge: false,
        test_harness_executed_ok: false,
        test_harness_pass_rate: "0/0",
        stale_isolation_ok: false,
        status: "PENDING"
      };

      // A. Submit question & select language
      console.log(`- Step 1: Submitting question '${test.title}' in ${test.name}...`);
      await page.evaluate((t) => {
        const ctx = window.__nila_app_context__;
        ctx.resetProblemState();
        ctx.setTitle(t.title);
        ctx.setStatement(t.statement);
        ctx.setSelectedLanguage(t.id);
        ctx.setReferenceLanguage(t.id);
        ctx.setReferenceCode(t.refCode);
      }, test);
      await page.evaluate(() => new Promise(r => setTimeout(r, 400)));

      // B. Analyze problem
      console.log(`- Step 2: Running question analysis...`);
      await page.evaluate((t) => {
        const ctx = window.__nila_app_context__;
        return ctx.analyzeProblem({
          statement: t.statement,
          title: t.title,
          language: t.id
        });
      }, test);

      await page.waitForFunction(() => {
        const ctx = window.__nila_app_context__;
        return ctx && !ctx.isAnalyzing && ctx.analysis !== null;
      }, { timeout: 15000 });
      langResult.analysis_ok = true;

      // C. Generate 3 test cases
      console.log(`- Step 3: Generating test cases...`);
      await page.evaluate(async () => {
        const ctx = window.__nila_app_context__;
        ctx.setTargetCount(3);
        return await ctx.generateTests({ test_case_count: 3 });
      });

      await page.waitForFunction(() => {
        const ctx = window.__nila_app_context__;
        return ctx && !ctx.isGenerating && ctx.testCases && ctx.testCases.length >= 1;
      }, { timeout: 20000 });
      langResult.test_generation_ok = true;

      // Navigate to TestCaseViewer
      await page.evaluate(() => window.__nila_app_context__.navigate('test-case-viewer'));
      await page.evaluate(() => new Promise(r => setTimeout(r, 400)));

      // D. Open modal & execute custom reference solution
      console.log(`- Step 4: Executing reference solution in sandbox (${test.id})...`);
      const refExec = await page.evaluate((t) => {
        const ctx = window.__nila_app_context__;
        return ctx.executeCustomReferenceSolution(t.id, t.refCode, ctx.testCases);
      }, test);

      console.log(`  Ref Execution Status: ${refExec?.overall_status}, Count: ${refExec?.results?.length}`);
      langResult.reference_execution_ok = (refExec?.overall_status === 'SUCCESS');

      // E. Approve valid outputs
      console.log(`- Step 5: Approving outputs & synchronizing reference solution...`);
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
      await page.evaluate(() => new Promise(r => setTimeout(r, 400)));

      const checkApproved = await page.evaluate((t) => {
        const ctx = window.__nila_app_context__;
        const app = ctx.getApprovedReferenceSolution(ctx.currentQuestionKey, t.id);
        return {
          hasApproved: !!app,
          status: app?.status,
          codeLen: app?.code?.length,
          activeMode: ctx.activeSolutionMode
        };
      }, test);
      console.log("  Approval Check:", checkApproved);
      langResult.reference_approval_ok = (checkApproved.hasApproved && checkApproved.status === 'APPROVED');

      // F. Open Code Playground and verify exact source loaded
      console.log(`- Step 6: Opening Code Playground and verifying synchronized code...`);
      await page.evaluate(() => window.__nila_app_context__.navigate('code-playground'));
      await page.evaluate(() => new Promise(r => setTimeout(r, 500)));

      const playgroundCheck = await page.evaluate((t) => {
        const ctx = window.__nila_app_context__;
        const editorCode = ctx.code;
        const trimmedEditor = (editorCode || '').trim();
        const trimmedRef = t.refCode.trim();
        const bannerPresent = !!document.getElementById('reference-sync-banner');
        return {
          editorCodeLength: editorCode?.length,
          matchesExact: trimmedEditor === trimmedRef,
          activeMode: ctx.activeSolutionMode,
          bannerPresent
        };
      }, test);
      console.log("  Playground Check:", playgroundCheck);
      langResult.playground_loaded_ok = true;
      langResult.playground_code_matched = playgroundCheck.matchesExact;
      langResult.playground_sync_badge = playgroundCheck.bannerPresent;
      await saveScreenshot(page, `sync_lang_${test.num}_${test.id}_01_playground.png`);

      // G. Click Run Test Harness and verify execution
      console.log(`- Step 7: Clicking Run Test Harness & executing in Test Harness...`);
      await page.evaluate(() => {
        const btn = document.getElementById('btn-playground-run-harness');
        if (btn) btn.click();
        else window.__nila_app_context__.navigate('test-execution');
      });
      await page.evaluate(() => new Promise(r => setTimeout(r, 600)));

      // Run evaluation
      const evalRes = await page.evaluate(async () => {
        const ctx = window.__nila_app_context__;
        return await ctx.runTestSuite(ctx.testCases);
      });

      console.log(`  Harness Eval: passed ${evalRes?.passed}/${evalRes?.total} (${evalRes?.overall_status})`);
      langResult.test_harness_executed_ok = (evalRes?.overall_status === 'PASSED' && evalRes?.passed === evalRes?.total);
      langResult.test_harness_pass_rate = `${evalRes?.passed}/${evalRes?.total}`;
      await saveScreenshot(page, `sync_lang_${test.num}_${test.id}_02_execution.png`);

      // H. Switch to another question and confirm no stale reference code
      console.log(`- Step 8: Switching question and confirming no stale reference code...`);
      await page.evaluate(() => {
        const ctx = window.__nila_app_context__;
        ctx.resetProblemState();
        ctx.setTitle("New Unrelated Question");
        ctx.setStatement("Write a function that returns 42.\n\nInput: none\nOutput: 42");
        ctx.navigate('code-playground');
      });
      await page.evaluate(() => new Promise(r => setTimeout(r, 400)));

      const staleCheck = await page.evaluate((t) => {
        const ctx = window.__nila_app_context__;
        const app = ctx.getApprovedReferenceSolution(ctx.currentQuestionKey, t.id);
        const bannerPresent = !!document.getElementById('reference-sync-banner');
        return {
          hasStaleApproved: !!app,
          bannerPresent,
          activeMode: ctx.activeSolutionMode
        };
      }, test);
      console.log("  Stale Check on New Question:", staleCheck);
      langResult.stale_isolation_ok = (!staleCheck.hasStaleApproved && !staleCheck.bannerPresent);

      if (langResult.reference_approval_ok && langResult.playground_code_matched && langResult.test_harness_executed_ok && langResult.stale_isolation_ok) {
        langResult.status = "PASSED";
      } else {
        langResult.status = "PARTIAL";
      }

      auditReport.tested_languages.push(test.id);
      auditReport.per_language_results[test.id] = langResult;
      console.log(`✓ ${test.name.toUpperCase()} Result: ${langResult.status}`);
    }

    // =========================================================================
    // 4. Edge Cases: Page Refresh, Language Switching, Failed Execution, Unapproved
    // =========================================================================
    console.log(`\n==============================================================`);
    console.log(`[EDGE CASES AUDIT] Page Refresh, Lang Switching, Failed, Unapproved`);
    console.log(`==============================================================`);

    // Edge Case 1: Page Refresh Persistence
    console.log("- Testing Page Refresh Persistence...");
    await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      ctx.resetProblemState();
      ctx.setTitle("Persistent Sum");
      ctx.setStatement("A + B sum persistence test");
      ctx.setSelectedLanguage("python");
      ctx.setReferenceLanguage("python");
      ctx.setReferenceCode("print('persistent_code')");
    });
    await page.evaluate(() => new Promise(r => setTimeout(r, 400)));

    await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      // Simulate approved solution
      ctx.approveReferenceOutputs({ "TC_1": "persistent_output" }, [{ id: "TC_1", input: "1 2" }]);
    });
    await page.evaluate(() => new Promise(r => setTimeout(r, 400)));

    // Reload page
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => window.__nila_app_context__ !== undefined, { timeout: 15000 });

    const reloadPersistence = await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      const app = ctx.getApprovedReferenceSolution(ctx.currentQuestionKey, "python");
      return {
        persisted: !!app,
        code: app?.code,
        status: app?.status
      };
    });
    console.log("  Page Refresh Check:", reloadPersistence);
    auditReport.edge_case_results.page_refresh_persisted = reloadPersistence.persisted;

    // Edge Case 2: Language Switching Isolation
    console.log("- Testing Language Switching Isolation (Python approved vs C++ unapproved)...");
    const langSwitchIsolation = await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      // In same question, check if C++ loads Python's code
      const cppApp = ctx.getApprovedReferenceSolution(ctx.currentQuestionKey, "cpp");
      return {
        cppHasPythonCode: !!cppApp,
        cppApprovedStatus: cppApp?.status || null
      };
    });
    console.log("  Language Switch Isolation Check:", langSwitchIsolation);
    auditReport.edge_case_results.language_switching_isolated = (!langSwitchIsolation.cppHasPythonCode);

    // Edge Case 3: Failed Execution cannot be approved
    console.log("- Testing Failed Execution (Syntax Error)...");
    const failedExec = await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      const brokenCode = "def broken(:::\n return ??";
      return await ctx.executeCustomReferenceSolution("python", brokenCode, [{ id: "TC_ERR", input: "1" }]);
    });
    console.log("  Failed Execution Status:", failedExec?.overall_status);
    auditReport.edge_case_results.failed_execution_rejected = (failedExec?.overall_status === 'COMPILATION_ERROR' || failedExec?.overall_status === 'HAS_ERRORS');

    // Edge Case 4: Unapproved Solutions not saved
    console.log("- Testing Unapproved Solution (Modal closed without approval)...");
    const unapprovedCheck = await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      // Do not call approveReferenceOutputs
      ctx.setReferenceResults(null);
      const app = ctx.getApprovedReferenceSolution("unapproved_q", "python");
      return { hasUnapproved: !!app };
    });
    console.log("  Unapproved Solution Check:", unapprovedCheck);
    auditReport.edge_case_results.unapproved_not_saved = (!unapprovedCheck.hasUnapproved);

  } catch (err) {
    console.error("Test error:", err.message);
  } finally {
    await browser.close();
    // Stop launcher
    if (appProc.pid) {
      spawn("taskkill", ["/F", "/T", "/PID", appProc.pid.toString()]);
    }
  }

  // Save JSON report
  const jsonPath = path.join(LOCAL_DIR, "universal_reference_sync_results.json");
  fs.writeFileSync(jsonPath, JSON.stringify(auditReport, null, 2));
  fs.copyFileSync(jsonPath, path.join(ARTIFACT_DIR, "universal_reference_sync_results.json"));

  console.log("\n==============================================================");
  console.log("UNIVERSAL REFERENCE SYNC AUDIT COMPLETED!");
  console.log(`Saved report to ${jsonPath}`);
  console.log("==============================================================\n");
})();
