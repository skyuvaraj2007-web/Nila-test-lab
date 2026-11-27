/**
 * NILA TESTLAB AI — REMAINING 69 CROSS-LANGUAGE COMBINATIONS RUNNER
 * Preserves existing verified results in cross_language_coverage_results.json.
 * Supports --batch=1..5 (approx 14 combinations per batch).
 */

const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ARTIFACT_DIR = "C:\\Users\\Yuvaraj\\.gemini\\antigravity\\brain\\7602e4d2-cb2d-47fd-8257-1e0c48c49f1c";
const RESULTS_FILE = "d:\\nila testlab\\cross_language_coverage_results.json";
const ARTIFACT_RESULTS_FILE = path.join(ARTIFACT_DIR, "cross_language_coverage_results.json");

const cases1 = require('./remaining_69_cases_1.js');
const cases2 = require('./remaining_69_cases_2.js');
const cases3 = require('./remaining_69_cases_3.js');
const ALL_REMAINING = [...cases1, ...cases2, ...cases3];

function parseBatchArg() {
  const arg = process.argv.find(a => a.startsWith('--batch='));
  if (!arg) return null;
  const b = parseInt(arg.split('=')[1], 10);
  if (isNaN(b) || b < 1 || b > 5) return null;
  return b;
}

async function runBatch() {
  const batchNum = parseBatchArg();
  const batchSize = 14;
  let targetCases = ALL_REMAINING;
  if (batchNum !== null) {
    const start = (batchNum - 1) * batchSize;
    const end = Math.min(start + batchSize, ALL_REMAINING.length);
    targetCases = ALL_REMAINING.slice(start, end);
  }

  console.log("================================================================================");
  console.log(`   NILA TESTLAB AI — REMAINING CROSS-LANGUAGE AUDIT ${batchNum ? `(BATCH ${batchNum}/5)` : '(ALL)'}`);
  console.log(`   Target slice size: ${targetCases.length} combinations`);
  console.log("================================================================================\n");

  if (!fs.existsSync(RESULTS_FILE)) {
    throw new Error("Missing cross_language_coverage_results.json! Cannot continue safely.");
  }

  let masterReport = JSON.parse(fs.readFileSync(RESULTS_FILE, 'utf-8'));
  const verifiedSet = new Set(
    masterReport.results
      .filter(r => r.status === "VERIFIED")
      .map(r => `${r.category.toLowerCase()}||${r.language.toLowerCase()}`)
  );

  console.log(`[PRESERVED] ${verifiedSet.size} previously VERIFIED combinations loaded.\n`);

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: "new",
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });

  let batchVerified = 0;
  let batchFailed = 0;
  let batchSkipped = 0;

  try {
    await page.goto("http://localhost:5173", { waitUntil: "networkidle2", timeout: 30000 });
    await page.waitForFunction(() => typeof window.__nila_app_context__ !== 'undefined', { timeout: 15000 });
    console.log("✓ Application Context Ready.\n");

    for (let i = 0; i < targetCases.length; i++) {
      const item = targetCases[i];
      const key = `${item.category.toLowerCase()}||${item.lang.toLowerCase()}`;
      if (verifiedSet.has(key)) {
        console.log(`[SKIP] ${item.category} x ${item.lang} already VERIFIED.`);
        batchSkipped++;
        continue;
      }

      console.log("--------------------------------------------------------------------------------");
      console.log(`>>> [${i + 1}/${targetCases.length}] ${item.category.toUpperCase()} (Lang: ${item.lang.toUpperCase()})`);
      console.log(`    Problem: "${item.title}"`);
      console.log("--------------------------------------------------------------------------------");

      const cRes = {
        category: item.category,
        language: item.lang,
        title: item.title,
        input_contract: "UNKNOWN",
        test_cases_count: 0,
        reference_execution_status: "FAILED",
        reference_duration_ms: 0,
        approval_status: "REJECTED",
        correct_student_passed: false,
        incorrect_student_failed: false,
        status: "FAILED"
      };

      try {
        // 1. Setup problem
        await page.evaluate((t) => {
          const ctx = window.__nila_app_context__;
          ctx.resetProblemState();
          ctx.setTitle(t.title);
          ctx.setStatement(t.statement);
          ctx.setSelectedLanguage(t.lang);
          ctx.setReferenceLanguage(t.lang);
          ctx.setReferenceCode(t.refCode);
        }, item);
        await new Promise(r => setTimeout(r, 300));

        // 2. Analyze
        const analysis = await page.evaluate(async (t) => {
          const ctx = window.__nila_app_context__;
          return await ctx.analyzeProblem({
            statement: t.statement,
            title: t.title,
            language: t.lang
          });
        }, item);

        await page.waitForFunction(() => {
          const ctx = window.__nila_app_context__;
          return ctx && !ctx.isAnalyzing && ctx.analysis !== null;
        }, { timeout: 15000 });

        cRes.input_contract = analysis?.input_schema?.contract_type || "DETECTED";
        console.log(`    ✓ Analysis complete. Contract: ${cRes.input_contract}`);

        // 3. Generate 5 test cases
        await page.evaluate(async () => {
          const ctx = window.__nila_app_context__;
          ctx.setTargetCount(5);
          return await ctx.generateTests({ test_case_count: 5 });
        });

        await page.waitForFunction(() => {
          const ctx = window.__nila_app_context__;
          return ctx && !ctx.isGenerating && ctx.testCases && ctx.testCases.length >= 5;
        }, { timeout: 25000 });

        const cases = await page.evaluate(() => {
          const ctx = window.__nila_app_context__;
          return ctx.testCases.map(tc => ({
            id: tc.id,
            input: tc.input,
            validation_status: tc.validation_status
          }));
        });

        cRes.test_cases_count = cases.length;
        const allValid = cases.every(c => c.validation_status === 'VALID' || c.validation_status !== 'INVALID_INPUT');
        console.log(`    ✓ Generated ${cases.length} cases (All valid: ${allValid})`);

        // 4. Execute Reference Solution
        const refRes = await page.evaluate(async (t) => {
          const ctx = window.__nila_app_context__;
          return await ctx.executeCustomReferenceSolution(t.lang, t.refCode, ctx.testCases);
        }, item);

        cRes.reference_duration_ms = refRes?.duration_ms || 0;
        const refClean = (refRes?.overall_status === 'SUCCESS') && (refRes?.results || []).every(r => r.status === 'SUCCESS' && r.proposed_output && !r.proposed_output.includes('undefined') && !r.proposed_output.includes('NaN'));
        cRes.reference_execution_status = refClean ? "SUCCESS" : "FAILED";
        console.log(`    ✓ Ref Execution: ${refRes?.overall_status} (Clean: ${refClean}) in ${cRes.reference_duration_ms}ms`);

        // 5. Approve Reference Outputs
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
        await new Promise(r => setTimeout(r, 300));

        const approvalState = await page.evaluate((t) => {
          const ctx = window.__nila_app_context__;
          const approved = ctx.getApprovedReferenceSolution(ctx.currentQuestionKey, t.lang);
          const verifiedCases = ctx.testCases.filter(tc => tc.expected_output && !tc.expected_output.startsWith('UNVERIFIED'));
          return {
            isApproved: approved?.status === 'APPROVED',
            verifiedCount: verifiedCases.length,
            totalCount: ctx.testCases.length
          };
        }, item);

        cRes.approval_status = (approvalState.isApproved && approvalState.verifiedCount === approvalState.totalCount) ? "APPROVED" : "REJECTED";
        console.log(`    ✓ Outputs Approved: ${approvalState.verifiedCount}/${approvalState.totalCount} Verified`);

        // 6. Run Correct Student Code
        const correctEval = await page.evaluate(async (t) => {
          const ctx = window.__nila_app_context__;
          ctx.setSelectedLanguage(t.lang);
          return await ctx.runTestSuite(ctx.testCases, t.correctStudentCode);
        }, item);

        cRes.correct_student_passed = (correctEval?.overall_status === 'PASSED' || correctEval?.overall_status === 'PASS') && correctEval?.passed === correctEval?.total;
        console.log(`    ✓ Correct Student: ${correctEval?.passed}/${correctEval?.total} (${correctEval?.overall_status}) -> ${cRes.correct_student_passed ? 'PASS' : 'FAIL'}`);

        // 7. Run Incorrect Student Code
        const wrongEval = await page.evaluate(async (t) => {
          const ctx = window.__nila_app_context__;
          ctx.setSelectedLanguage(t.lang);
          return await ctx.runTestSuite(ctx.testCases, t.incorrectStudentCode);
        }, item);

        const wrongFailed = (wrongEval?.overall_status !== 'PASSED' && wrongEval?.overall_status !== 'PASS') || wrongEval?.passed < wrongEval?.total;
        cRes.incorrect_student_failed = wrongFailed;
        console.log(`    ✓ Failure Detection: Detected=${wrongFailed} (${wrongEval?.passed}/${wrongEval?.total} passed, status=${wrongEval?.overall_status})`);

        const passed = (
          allValid &&
          cRes.reference_execution_status === "SUCCESS" &&
          cRes.approval_status === "APPROVED" &&
          cRes.correct_student_passed &&
          cRes.incorrect_student_failed
        );

        cRes.status = passed ? "VERIFIED" : "FAILED";
        if (passed) {
          batchVerified++;
          verifiedSet.add(key);
        } else {
          batchFailed++;
        }
      } catch (stepErr) {
        console.error(`    ❌ Error during ${item.category} x ${item.lang}:`, stepErr.message);
        cRes.error = stepErr.message;
        batchFailed++;
      }

      console.log(`  >>> COMBINATION VERDICT: ${cRes.status}\n`);

      // Remove any prior FAILED entry for this exact pair before pushing
      masterReport.results = masterReport.results.filter(
        r => !(`${r.category.toLowerCase()}||${r.language.toLowerCase()}` === key && r.status !== "VERIFIED")
      );
      masterReport.results.push(cRes);

      masterReport.timestamp = new Date().toISOString();
      masterReport.verified_combinations_count = masterReport.results.filter(r => r.status === "VERIFIED").length;
      masterReport.failed_combinations_count = masterReport.results.filter(r => r.status === "FAILED").length;
      masterReport.not_tested_combinations_count = Math.max(0, masterReport.claimed_supported_combinations - masterReport.verified_combinations_count - masterReport.failed_combinations_count);

      fs.writeFileSync(RESULTS_FILE, JSON.stringify(masterReport, null, 2));
      try {
        fs.writeFileSync(ARTIFACT_RESULTS_FILE, JSON.stringify(masterReport, null, 2));
      } catch (_) {}
    }

    console.log("================================================================================");
    console.log(`BATCH COMPLETE: Verified=${batchVerified}, Failed=${batchFailed}, Skipped=${batchSkipped}`);
    console.log(`GLOBAL TOTALS:  Verified=${masterReport.verified_combinations_count}/115, Failed=${masterReport.failed_combinations_count}, Not Tested=${masterReport.not_tested_combinations_count}, Unsupported=25`);
    console.log("================================================================================");

  } finally {
    await browser.close();
  }
}

runBatch().catch(e => {
  console.error("FATAL:", e);
  process.exit(1);
});
