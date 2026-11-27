const fs = require('fs');
const path = require('path');
const puppeteer = require('./frontend/node_modules/puppeteer-core');

const FRONTEND_URL = 'http://localhost:5173';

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

const SOLUTIONS = {
  python: {
    correct: `import sys\ns = sys.stdin.read().strip()\nprint(s[::-1])`,
    wrong: `import sys\ns = sys.stdin.read().strip()\nprint("WRONG_" + s)`,
    runtimeErr: `raise RuntimeError("Intentional Python Ref Error")`
  },
  javascript: {
    correct: `const fs = require("fs");\nconst s = fs.readFileSync(0, "utf8").trim();\nconsole.log(s.split("").reverse().join(""));`,
    wrong: `console.log("WRONG");`,
    runtimeErr: `throw new Error("Intentional JS Ref Error");`
  },
  typescript: {
    correct: `import * as fs from "fs";\nconst s: string = fs.readFileSync(0, "utf8").trim();\nconsole.log(s.split("").reverse().join(""));`,
    wrong: `console.log("WRONG");`,
    runtimeErr: `throw new Error("Intentional TS Ref Error");`
  },
  c: {
    correct: `#include <stdio.h>\n#include <string.h>\nint main(void) {\n  char s[256];\n  if (!fgets(s, sizeof(s), stdin)) return 0;\n  int n = (int)strlen(s);\n  while (n > 0 && (s[n-1] == '\\n' || s[n-1] == '\\r')) n--;\n  for (int i = n - 1; i >= 0; i--) putchar(s[i]);\n  putchar('\\n');\n  return 0;\n}`,
    wrong: `#include <stdio.h>\nint main(void) { printf("WRONG\\n"); return 0; }`,
    runtimeErr: `#include <stdlib.h>\nint main(void) { abort(); return 1; }`
  },
  cpp: {
    correct: `#include <iostream>\n#include <string>\n#include <algorithm>\nint main() {\n  std::string s;\n  if (std::getline(std::cin, s)) {\n    std::reverse(s.begin(), s.end());\n    std::cout << s << "\\n";\n  }\n  return 0;\n}`,
    wrong: `#include <iostream>\nint main() { std::cout << "WRONG\\n"; return 0; }`,
    runtimeErr: `#include <cstdlib>\nint main() { std::abort(); return 1; }`
  },
  java: {
    correct: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    if (sc.hasNextLine()) {\n      String s = sc.nextLine();\n      System.out.println(new StringBuilder(s).reverse().toString());\n    }\n  }\n}`,
    wrong: `public class Main { public static void main(String[] args) { System.out.println("WRONG"); } }`,
    runtimeErr: `public class Main { public static void main(String[] args) { throw new RuntimeException("Intentional Java Ref Error"); } }`
  }
};

const TEST_CASES = [
  { id: 'TC-01', category: 'Basic', explanation: 'Odd palindrome', input: 'level', expected_output: 'UNVERIFIED', is_valid: false },
  { id: 'TC-02', category: 'Normal', explanation: 'Standard word', input: 'hello', expected_output: 'UNVERIFIED', is_valid: false },
  { id: 'TC-03', category: 'Boundary', explanation: '1-char string', input: 'a', expected_output: 'UNVERIFIED', is_valid: false },
  { id: 'TC-04', category: 'Edge', explanation: 'Mixed case', input: 'NilaLab', expected_output: 'UNVERIFIED', is_valid: false },
  { id: 'TC-05', category: 'Special', explanation: 'Special chars', input: 'a!@#b', expected_output: 'UNVERIFIED', is_valid: false }
];

const EXPECTED_ORACLE = {
  'TC-01': 'level',
  'TC-02': 'olleh',
  'TC-03': 'a',
  'TC-04': 'baLaliN',
  'TC-05': 'b#@!a'
};

async function main() {
  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto(FRONTEND_URL, { waitUntil: 'networkidle2', timeout: 30000 });
  await page.evaluate(() => sessionStorage.setItem('nila_splash_shown', 'true'));
  await page.reload({ waitUntil: 'networkidle2', timeout: 30000 });
  await page.waitForFunction(() => Boolean(window.__nila_app_context__ && window.__nila_browser_exec__), { timeout: 15000 });

  const summary = [];

  for (const lang of ['python', 'javascript', 'typescript', 'c', 'cpp', 'java']) {
    // 1. Reset session with 5 UNVERIFIED test cases
    await page.evaluate(({ lang, cases }) => {
      const ctx = window.__nila_app_context__;
      ctx.resetProblemState();
      ctx.setTitle('Reverse a String');
      ctx.setStatement('Given a string, print the reversed string.');
      ctx.setSelectedLanguage(lang);
      ctx.setReferenceLanguage(lang);
      ctx.setTestCases(cases);
      ctx.navigate('test-case-viewer');
    }, { lang, cases: TEST_CASES });

    // 2. Verify unverified student run returns UNVERIFIED (never PASS)
    const unverifiedStu = await page.evaluate(async ({ lang, code, cases }) => {
      return await window.__nila_browser_exec__.executeTestSuiteInBrowser({
        language: lang,
        source_code: code,
        test_cases: cases,
        timeout_per_case_ms: 10000
      });
    }, { lang, code: SOLUTIONS[lang].correct, cases: TEST_CASES });
    if (unverifiedStu.overall_status !== 'UNVERIFIED') {
      throw new Error(`${lang}: Expected UNVERIFIED before approval, got ${unverifiedStu.overall_status}`);
    }

    // 3. Verify failing reference solution produces RUNTIME_ERROR (never SUCCESS)
    const badRef = await page.evaluate(async ({ lang, code, cases }) => {
      return await window.__nila_browser_exec__.executeReferenceSolution({
        language: lang,
        source_code: code,
        test_cases: cases,
        timeout_per_case_ms: 10000
      });
    }, { lang, code: SOLUTIONS[lang].runtimeErr, cases: TEST_CASES });
    if (badRef.overall_status === 'SUCCESS') {
      throw new Error(`${lang}: Failing reference solution was marked SUCCESS`);
    }

    // 4. Execute valid reference solution through AppContext & approve outputs
    const goodRef = await page.evaluate(async ({ lang, code, cases }) => {
      const ctx = window.__nila_app_context__;
      ctx.setReferenceLanguage(lang);
      ctx.setReferenceCode(code);
      const res = await ctx.executeCustomReferenceSolution(lang, code, cases);
      if (!res || res.overall_status !== 'SUCCESS') {
        return { ok: false, res };
      }
      const approvedMap = {};
      res.results.forEach((r) => { approvedMap[r.id] = r.proposed_output; });
      ctx.approveReferenceOutputs(approvedMap, cases);
      return { ok: true, res };
    }, { lang, code: SOLUTIONS[lang].correct, cases: TEST_CASES });

    if (!goodRef.ok) {
      throw new Error(`${lang} reference execution failed: ${JSON.stringify(goodRef.res)}`);
    }

    for (const r of goodRef.res.results) {
      if (r.proposed_output !== EXPECTED_ORACLE[r.id]) {
        throw new Error(`${lang} output mismatch on ${r.id}: got "${r.proposed_output}", expected "${EXPECTED_ORACLE[r.id]}"`);
      }
    }

    // 5. Execute CORRECT student code independently -> 5/5 PASSED
    const stuPass = await page.evaluate(async ({ lang, code }) => {
      const ctx = window.__nila_app_context__;
      ctx.setActiveSolutionMode('student');
      ctx.setCode(code);
      return await ctx.runTestSuite(null, code);
    }, { lang, code: SOLUTIONS[lang].correct });

    if (!stuPass || stuPass.passed !== 5 || stuPass.failed !== 0) {
      throw new Error(`${lang} correct student execution failed: ${JSON.stringify(stuPass)}`);
    }

    // 6. Execute INCORRECT student code independently -> 0/5 PASSED, 5/5 FAILED
    const stuFail = await page.evaluate(async ({ lang, code }) => {
      const ctx = window.__nila_app_context__;
      ctx.setActiveSolutionMode('student');
      ctx.setCode(code);
      return await ctx.runTestSuite(null, code);
    }, { lang, code: SOLUTIONS[lang].wrong });

    if (!stuFail || stuFail.passed !== 0 || stuFail.failed !== 5) {
      throw new Error(`${lang} incorrect student execution not rejected: ${JSON.stringify(stuFail)}`);
    }

    const row = {
      language: lang.toUpperCase(),
      refExecuted: `${goodRef.res.results.filter((r) => r.status === 'SUCCESS').length}/5`,
      studentCorrect: `${stuPass.passed}/${stuPass.total} (${stuPass.overall_status})`,
      studentIncorrect: `${stuFail.passed}/${stuFail.total} (${stuFail.overall_status})`
    };
    summary.push(row);
    console.log(`[PASS] ${row.language}: Ref=${row.refExecuted}, CorrectStudent=${row.studentCorrect}, WrongStudent=${row.studentIncorrect}`);
  }

  await browser.close();
  if (errors.length > 0) throw new Error(`Page errors: ${errors.join('; ')}`);
  console.log('ALL 6 LANGUAGES REFERENCE + STUDENT EXECUTION VERIFIED (0 errors)');
}

main().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
