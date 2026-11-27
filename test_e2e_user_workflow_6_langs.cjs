const fs = require('fs');
const path = require('path');
const puppeteer = require('./frontend/node_modules/puppeteer-core');

const FRONTEND_URL = 'http://localhost:5173';
const OUT_DIR = path.resolve(__dirname, 'e2e_regression_samples');
const ARTIFACT_DIR = 'C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/e2e_regression_samples';

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

function findChrome() {
  for (const p of [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ]) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Chrome/Edge executable not found');
}

async function waitForNewFile(dir, beforeSet, ext, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const files = fs.readdirSync(dir).filter((f) => f.endsWith(`.${ext}`) && !f.endsWith('.crdownload') && !beforeSet.has(f));
    if (files.length > 0) {
      const fullPath = path.join(dir, files[0]);
      if (fs.statSync(fullPath).size > 0) return fullPath;
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for .${ext} download`);
}

const SCENARIOS = [
  {
    lang: 'python',
    title: 'Sum of Even Numbers',
    statement: 'Given an integer N on the first line and N space-separated integers on the second line, print the sum of all even integers.',
    constraints: '1 <= N <= 50',
    refCode: `import sys\ndata = sys.stdin.read().split()\nif data:\n    n = int(data[0])\n    nums = list(map(int, data[1:1+n]))\n    print(sum(x for x in nums if x % 2 == 0))`,
    wrongCode: `print(-999999)`,
    runtimeErrCode: `raise RuntimeError("Student runtime crash")`
  },
  {
    lang: 'javascript',
    title: 'Character Frequency Counter',
    statement: 'Given a string S consisting of lowercase English letters, print each unique character and its frequency separated by a space on a new line in order of first appearance.',
    constraints: '1 <= |S| <= 100',
    refCode: `const fs = require("fs");\nconst s = fs.readFileSync(0, "utf8").trim();\nconst m = new Map();\nfor (const c of s) m.set(c, (m.get(c) || 0) + 1);\nconsole.log(Array.from(m.entries()).map(([k, v]) => k + " " + v).join("\\n"));`,
    wrongCode: `console.log("WRONG_OUTPUT");`,
    runtimeErrCode: `throw new Error("JS student crash");`
  },
  {
    lang: 'typescript',
    title: 'Reverse a String',
    statement: 'Given a string S of lowercase English letters, reverse the string and print the result.',
    constraints: '1 <= |S| <= 100',
    refCode: `import * as fs from "fs";\nconst s: string = fs.readFileSync(0, "utf8").trim();\nconsole.log(s.split("").reverse().join(""));`,
    wrongCode: `console.log("WRONG_REV");`,
    runtimeErrCode: `throw new Error("TS student crash");`
  },
  {
    lang: 'c',
    title: 'Maximum Element in Array',
    statement: 'Given an integer N on the first line and N space-separated integers on the second line, find and print the maximum element in the array.',
    constraints: '1 <= N <= 50',
    refCode: `#include <stdio.h>\nint main(void) {\n  int n, x, mx;\n  if (scanf("%d", &n) != 1 || n <= 0) return 0;\n  scanf("%d", &mx);\n  for (int i = 1; i < n; i++) { if (scanf("%d", &x) == 1 && x > mx) mx = x; }\n  printf("%d\\n", mx);\n  return 0;\n}`,
    wrongCode: `#include <stdio.h>\nint main(void) { printf("-999999\\n"); return 0; }`,
    runtimeErrCode: `#include <stdlib.h>\nint main(void) { abort(); return 1; }`
  },
  {
    lang: 'cpp',
    title: 'Count Vowels in String',
    statement: 'Given a string S of lowercase English letters, count and print the number of vowels (a, e, i, o, u) in S.',
    constraints: '1 <= |S| <= 100',
    refCode: `#include <iostream>\n#include <string>\nint main() {\n  std::string s;\n  if (std::getline(std::cin, s)) {\n    int cnt = 0;\n    for (char c : s) if (c=='a'||c=='e'||c=='i'||c=='o'||c=='u') cnt++;\n    std::cout << cnt << "\\n";\n  }\n  return 0;\n}`,
    wrongCode: `#include <iostream>\nint main() { std::cout << -1 << "\\n"; return 0; }`,
    runtimeErrCode: `#include <cstdlib>\nint main() { std::abort(); return 1; }`
  },
  {
    lang: 'java',
    title: 'Palindrome Checker',
    statement: 'Given a string S of lowercase English letters, print YES if S is a palindrome, otherwise print NO.',
    constraints: '1 <= |S| <= 100',
    refCode: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    if (sc.hasNextLine()) {\n      String s = sc.nextLine().trim();\n      String rev = new StringBuilder(s).reverse().toString();\n      System.out.println(s.equals(rev) ? "YES" : "NO");\n    }\n  }\n}`,
    wrongCode: `public class Main { public static void main(String[] args) { System.out.println("MAYBE"); } }`,
    runtimeErrCode: `public class Main { public static void main(String[] args) { throw new RuntimeException("Java crash"); } }`
  }
];

async function main() {
  for (const f of fs.readdirSync(OUT_DIR)) fs.unlinkSync(path.join(OUT_DIR, f));

  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  const client = await page.target().createCDPSession();
  await client.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: OUT_DIR, eventsEnabled: true });

  await page.goto(FRONTEND_URL, { waitUntil: 'networkidle2', timeout: 30000 });
  await page.evaluate(() => sessionStorage.setItem('nila_splash_shown', 'true'));
  await page.reload({ waitUntil: 'networkidle2', timeout: 30000 });
  await page.waitForFunction(() => Boolean(window.__nila_app_context__), { timeout: 15000 });

  let previousTitles = new Set();
  const report = [];

  for (const sc of SCENARIOS) {
    // 1. Reset & enter Question via real Analyze + Generate flow
    const prep = await page.evaluate(async (sc) => {
      const ctx = window.__nila_app_context__;
      ctx.resetProblemState();
      ctx.setTitle(sc.title);
      ctx.setStatement(sc.statement);
      ctx.setConstraints(sc.constraints);
      ctx.setSelectedLanguage(sc.lang);
      await new Promise((r) => setTimeout(r, 60));

      const analysis = await ctx.analyzeProblem({
        title: sc.title,
        statement: sc.statement,
        constraints: sc.constraints,
        language: sc.lang
      });
      if (!analysis) throw new Error(`Analyze returned null for ${sc.lang}`);

      const gen = await ctx.generateTests({
        analysis,
        statement: sc.statement,
        language: sc.lang,
        test_case_count: 5
      });
      if (!gen || !gen.test_cases || gen.test_cases.length === 0) {
        throw new Error(`Generate failed for ${sc.lang}`);
      }
      return {
        contract: analysis.input_schema?.contract_type,
        generatedCount: gen.test_cases.length,
        allInitialUnverified: gen.test_cases.every((tc) => !tc.is_valid && !tc.reference_verified),
        inputsSample: gen.test_cases.slice(0, 2).map((tc) => tc.input)
      };
    }, sc);

    if (!prep.allInitialUnverified) {
      throw new Error(`${sc.lang}: Generated cases were unexpectedly pre-verified`);
    }

    // Verify cross-question isolation: no stale approved solution for this new question
    const hasStaleRef = await page.evaluate((lang) => {
      const ctx = window.__nila_app_context__;
      return Boolean(ctx.getApprovedReferenceSolution(ctx.currentQuestionKey, lang));
    }, sc.lang);
    if (hasStaleRef) {
      throw new Error(`${sc.lang}: Stale reference solution leaked into new question!`);
    }

    // 2. Execute Reference Solution & Approve Verified Outputs
    await page.evaluate((lang) => {
      window.__nila_app_context__.setReferenceLanguage(lang);
    }, sc.lang);
    await new Promise((r) => setTimeout(r, 60));

    const refOutcome = await page.evaluate(async (sc) => {
      const ctx = window.__nila_app_context__;
      ctx.setReferenceCode(sc.refCode);
      const res = await ctx.executeCustomReferenceSolution(sc.lang, sc.refCode, ctx.testCases);
      if (!res || !res.results || res.results.length === 0) {
        throw new Error(`Reference execution returned empty results for ${sc.lang}`);
      }
      const approvedMap = {};
      let validSuccessCount = 0;
      res.results.forEach((r) => {
        if (r.status === 'SUCCESS' && r.validation_status !== 'INVALID_INPUT' && r.proposed_output) {
          approvedMap[r.id] = r.proposed_output;
          validSuccessCount++;
        }
      });
      if (validSuccessCount === 0) {
        throw new Error(`Reference execution produced 0 valid outputs for ${sc.lang}: ${JSON.stringify(res)}`);
      }
      ctx.approveReferenceOutputs(approvedMap, ctx.testCases);
      return { validSuccessCount, totalRef: res.results.length, overallStatus: res.overall_status };
    }, sc);
    await new Promise((r) => setTimeout(r, 80));

    // 3. Student Execution: Correct, Wrong, and Runtime Error
    const stuOutcomes = await page.evaluate(async (sc) => {
      const ctx = window.__nila_app_context__;
      const verifiedCases = ctx.testCases.filter((tc) => tc.is_valid && tc.reference_verified);
      if (verifiedCases.length === 0) throw new Error(`No verified cases after approval for ${sc.lang}`);

      window.__nila_app_context__.setActiveSolutionMode('student');
      window.__nila_app_context__.setCode(sc.refCode);
      const passRes = await window.__nila_app_context__.runTestSuite(verifiedCases, sc.refCode);

      window.__nila_app_context__.setCode(sc.wrongCode);
      const wrongRes = await window.__nila_app_context__.runTestSuite(verifiedCases, sc.wrongCode);

      window.__nila_app_context__.setCode(sc.runtimeErrCode);
      const errRes = await window.__nila_app_context__.runTestSuite(verifiedCases, sc.runtimeErrCode);

      return {
        verifiedCount: verifiedCases.length,
        pass: { passed: passRes.passed, failed: passRes.failed, status: passRes.overall_status, lang: passRes.language, err: passRes.compilation_error || passRes.results?.[0]?.error_message },
        wrong: { passed: wrongRes.passed, failed: wrongRes.failed, status: wrongRes.overall_status },
        runtimeErr: { passed: errRes.passed, failed: errRes.failed, status: errRes.overall_status }
      };
    }, sc);

    if (stuOutcomes.pass.passed !== stuOutcomes.verifiedCount || stuOutcomes.pass.failed !== 0) {
      throw new Error(`${sc.lang}: Correct student program failed: ${JSON.stringify(stuOutcomes.pass)}`);
    }
    if (stuOutcomes.wrong.passed !== 0 || stuOutcomes.wrong.failed !== stuOutcomes.verifiedCount) {
      throw new Error(`${sc.lang}: Wrong student program was not rejected: ${JSON.stringify(stuOutcomes.wrong)}`);
    }
    if (stuOutcomes.runtimeErr.passed !== 0 || stuOutcomes.runtimeErr.status === 'PASSED') {
      throw new Error(`${sc.lang}: Runtime error student program became PASS: ${JSON.stringify(stuOutcomes.runtimeErr)}`);
    }

    // 4. Export PDF, DOCX, XLSX on Java (and verify all 3 download cleanly)
    if (sc.lang === 'java') {
      await page.evaluate(() => window.__nila_app_context__.navigate('test-case-viewer'));
      await page.waitForSelector('#export-pdf-btn');

      const beforePdf = new Set(fs.readdirSync(OUT_DIR));
      await page.evaluate(() => document.getElementById('export-pdf-btn').click());
      const pdfPath = await waitForNewFile(OUT_DIR, beforePdf, 'pdf');

      const beforeDocx = new Set(fs.readdirSync(OUT_DIR));
      await page.evaluate(() => document.getElementById('export-docx-btn').click());
      const docxPath = await waitForNewFile(OUT_DIR, beforeDocx, 'docx');

      const beforeXlsx = new Set(fs.readdirSync(OUT_DIR));
      await page.evaluate(() => document.getElementById('export-xlsx-btn').click());
      const xlsxPath = await waitForNewFile(OUT_DIR, beforeXlsx, 'xlsx');

      fs.copyFileSync(pdfPath, path.join(ARTIFACT_DIR, path.basename(pdfPath)));
      fs.copyFileSync(docxPath, path.join(ARTIFACT_DIR, path.basename(docxPath)));
      fs.copyFileSync(xlsxPath, path.join(ARTIFACT_DIR, path.basename(xlsxPath)));
      await page.screenshot({ path: path.join(ARTIFACT_DIR, 'e2e_final_java_viewer.png') });
    }

    previousTitles.add(sc.title);
    const entry = {
      lang: sc.lang.toUpperCase(),
      question: sc.title,
      contract: prep.contract,
      ref: `${refOutcome.validSuccessCount}/${refOutcome.totalRef}`,
      correctStu: `${stuOutcomes.pass.passed}/${stuOutcomes.verifiedCount} (${stuOutcomes.pass.status})`,
      wrongStu: `${stuOutcomes.wrong.passed}/${stuOutcomes.verifiedCount} (${stuOutcomes.wrong.status})`,
      runtimeErrStu: `${stuOutcomes.runtimeErr.passed}/${stuOutcomes.verifiedCount} (${stuOutcomes.runtimeErr.status})`
    };
    report.push(entry);
    console.log(`[E2E PASS] ${entry.lang} | ${entry.question} (${entry.contract}) | Ref=${entry.ref} | Pass=${entry.correctStu} | Wrong=${entry.wrongStu} | Err=${entry.runtimeErrStu}`);
  }

  await browser.close();
  if (errors.length > 0) throw new Error(`Page errors: ${errors.join('; ')}`);
  console.log('FULL END-TO-END REGRESSION AUDIT PASSED (6/6 LANGUAGES, 0 ERRORS)');
}

main().catch((err) => {
  console.error('E2E REGRESSION AUDIT FAILED:', err);
  process.exit(1);
});
