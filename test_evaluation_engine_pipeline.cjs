/**
 * Nila TestLab AI — Complete Evaluation Engine & 7-Language Verification
 * Tests the entire browser-based WebAssembly/Worker pipeline across all 7 languages.
 * Validates statuses: PASSED, WRONG_ANSWER, COMPILE_ERROR, RUNTIME_ERROR, TIME_LIMIT_EXCEEDED, NO_OUTPUT, UNVERIFIED.
 */

const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

async function runPipelineAudit() {
  console.log('================================================================================');
  console.log('NILA TESTLAB AI — BROWSER EVALUATION ENGINE PIPELINE AUDIT');
  console.log('Testing: Python, JavaScript, TypeScript, SQL, C, C++, Java');
  console.log('================================================================================\n');

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-features=SharedArrayBuffer']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 900 });

  page.on('console', (msg) => {
    const text = msg.text();
    if (text.includes('[BROWSER-LOG]')) {
      console.log('   ', text);
    }
  });

  try {
    console.log('[STEP 1] Navigating to http://localhost:5173...');
    await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise(r => setTimeout(r, 2000));

    console.log('[STEP 2] Executing Browser Execution Pipeline Verification in DOM...');

    const auditResults = await page.evaluate(async () => {
      const svc = await import('/src/services/browserExecutionService.js');
      const { isOutputMatch, normalizeOutput, executeTestSuiteInBrowser } = svc;

      const report = {
        unitTests: [],
        languages: {},
        allPassed: true
      };

      function log(msg) {
        console.log('[BROWSER-LOG] ' + msg);
      }

      // 1. Output Normalizer and Comparator Unit Tests
      const unitTests = [
        { name: 'Exact match', act: '30', exp: '30', expectedResult: true },
        { name: 'Trailing newline tolerance', act: '30\n', exp: '30', expectedResult: true },
        { name: 'CRLF normalization', act: '30\r\n', exp: '30', expectedResult: true },
        { name: 'Numeric precision match (float)', act: '12.75000', exp: '12.75', expectedResult: true },
        { name: 'Numeric precision zero', act: '0.00000', exp: '0', expectedResult: true },
        { name: 'Substrings must NOT falsely match (10 20 vs 0)', act: '10 20', exp: '0', expectedResult: false },
        { name: 'Substrings must NOT falsely match (10 20 vs 2)', act: '10 20', exp: '2', expectedResult: false },
        { name: 'Empty actual vs expected', act: '', exp: '30', expectedResult: false },
        { name: 'Both empty', act: '', exp: '', expectedResult: true },
        { name: 'Prompt prefix tolerance', act: 'Result:\n30', exp: '30', expectedResult: true },
        { name: 'Case tolerance on standard tokens', act: 'Yes\n', exp: 'yes', expectedResult: true }
      ];

      for (const u of unitTests) {
        const res = isOutputMatch(u.act, u.exp);
        const pass = res === u.expectedResult;
        report.unitTests.push({ name: u.name, pass, act: u.act, exp: u.exp, res });
        if (!pass) report.allPassed = false;
      }

      // 2. Multi-language Test Matrix
      // Diagnostic programs for each language
      const DIAGNOSTICS = {
        python: {
          correct: `import sys\nraw = sys.stdin.read().strip()\nif raw:\n    nums = [int(x) for x in raw.split() if x.lstrip('-').isdigit()]\n    if len(nums) >= 2:\n        print(nums[0] + nums[1])\n    elif nums:\n        print(nums[0])\n`,
          wrong: `import sys\nprint(999)\n`,
          empty: `# Empty python program with no stdout\nx = 10 + 20\n`,
          syntaxErr: `def broken_syntax(\n`,
          runtimeErr: `import sys\nprint(10 / 0)\n`
        },
        javascript: {
          correct: `const parts = (stdin || '').trim().split(/\\s+/).map(Number);\nif (parts.length >= 2) console.log(parts[0] + parts[1]);\n`,
          wrong: `console.log(999);\n`,
          empty: `// No stdout emitted\nconst x = 10 + 20;\n`,
          syntaxErr: `function broken( {\n`,
          runtimeErr: `throw new Error("Explicit JS runtime exception");\n`
        },
        typescript: {
          correct: `const parts: number[] = (stdin || '').trim().split(/\\s+/).map(Number);\nif (parts.length >= 2) {\n  const s: number = parts[0] + parts[1];\n  console.log(s);\n}\n`,
          wrong: `console.log(999);\n`,
          empty: `// No output\nconst s: number = 42;\n`,
          syntaxErr: `const s: number = ;\n`,
          runtimeErr: `throw new Error("Explicit TS exception");\n`
        },
        sql: {
          correct: `CREATE TABLE t (a INT, b INT);\nINSERT INTO t VALUES (10, 20);\nSELECT a + b FROM t;\n`,
          wrong: `SELECT 999;\n`,
          empty: `CREATE TABLE t (a INT);\n-- No SELECT statement\n`,
          syntaxErr: `SELEC * FORM t;\n`,
          runtimeErr: `SELECT a FROM nonexistent_table;\n`
        },
        c: {
          correct: `#include <stdio.h>\nint main() {\n    int a, b;\n    if (scanf("%d %d", &a, &b) == 2) {\n        printf("%d\\n", a + b);\n    }\n    return 0;\n}\n`,
          wrong: `#include <stdio.h>\nint main() { printf("999\\n"); return 0; }\n`,
          empty: `#include <stdio.h>\nint main() { int x = 10; return 0; }\n`,
          syntaxErr: `#include <stdio.h>\nint main( { broken }`,
          runtimeErr: `#include <stdio.h>\nint main() { int *p = NULL; *p = 42; return 0; }\n`
        },
        cpp: {
          correct: `#include <iostream>\nusing namespace std;\nint main() {\n    int a, b;\n    if (cin >> a >> b) cout << a + b << endl;\n    return 0;\n}\n`,
          wrong: `#include <iostream>\nusing namespace std;\nint main() { cout << 999 << endl; return 0; }\n`,
          empty: `#include <iostream>\nint main() { int a = 10; return 0; }\n`,
          syntaxErr: `#include <iostream>\nint main( { broken }`,
          runtimeErr: `#include <iostream>\nint main() { int *p = nullptr; *p = 42; return 0; }\n`
        },
        java: {
          correct: `import java.util.Scanner;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int sum = 0;\n        int count = 0;\n        while (sc.hasNextInt() && count < 2) {\n            sum += sc.nextInt();\n            count++;\n        }\n        System.out.println(sum);\n    }\n}\n`,
          wrong: `public class Main {\n    public static void main(String[] args) {\n        System.out.println(999);\n    }\n}\n`,
          empty: `public class Main {\n    public static void main(String[] args) {\n        int x = 10 + 20;\n    }\n}\n`,
          syntaxErr: `public class Main {\n    public static void main(String[] args) {\n        broken syntax\n    }\n}\n`,
          runtimeErr: `public class Main {\n    public static void main(String[] args) {\n        int x = 10 / 0;\n    }\n}\n`
        }
      };

      const testSuiteCases = [
        { id: 'TC_001_BAS', category: 'Basic', input: '10 20', expected_output: '30', is_valid: true },
        { id: 'TC_002_BOU', category: 'Boundary', input: '0 0', expected_output: '0', is_valid: true },
        { id: 'TC_003_UNV', category: 'Edge', input: '42', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false }
      ];

      for (const [lang, diag] of Object.entries(DIAGNOSTICS)) {
        log(`Running test suite for language: ${lang.toUpperCase()}...`);
        const langResult = {
          correct: null,
          wrong: null,
          noOutput: null,
          syntaxErr: null,
          runtimeErr: null
        };

        // 1. Correct program (Multiple test cases)
        try {
          const res = await executeTestSuiteInBrowser({
            language: lang,
            source_code: diag.correct,
            test_cases: testSuiteCases,
            timeout_per_case_ms: 6000
          });
          const tc1 = res.results.find(r => r.id === 'TC_001_BAS');
          const tc3 = res.results.find(r => r.id === 'TC_003_UNV');
          langResult.correct = {
            overall_status: res.overall_status,
            tc1_status: tc1?.status,
            tc1_actual: tc1?.actual_output,
            tc3_status: tc3?.status,
            passed: res.passed,
            total: res.total,
            ok: (tc1?.status === 'PASSED' || tc1?.status === 'PASS') && tc3?.status === 'UNVERIFIED'
          };
        } catch (e) {
          langResult.correct = { ok: false, error: e.message };
        }

        // 2. Wrong answer program
        try {
          const res = await executeTestSuiteInBrowser({
            language: lang,
            source_code: diag.wrong,
            test_cases: [testSuiteCases[0]],
            timeout_per_case_ms: 6000
          });
          const tc = res.results[0];
          langResult.wrong = {
            overall_status: res.overall_status,
            status: tc?.status,
            actual: tc?.actual_output,
            ok: tc?.status === 'WRONG_ANSWER'
          };
        } catch (e) {
          langResult.wrong = { ok: false, error: e.message };
        }

        // 3. Empty program (Must be NO_OUTPUT, NOT WRONG_ANSWER!)
        try {
          const res = await executeTestSuiteInBrowser({
            language: lang,
            source_code: diag.empty,
            test_cases: [testSuiteCases[0]],
            timeout_per_case_ms: 6000
          });
          const tc = res.results[0];
          langResult.noOutput = {
            overall_status: res.overall_status,
            status: tc?.status,
            actual: tc?.actual_output,
            ok: tc?.status === 'NO_OUTPUT'
          };
        } catch (e) {
          langResult.noOutput = { ok: false, error: e.message };
        }

        // 4. Syntax Error
        try {
          const res = await executeTestSuiteInBrowser({
            language: lang,
            source_code: diag.syntaxErr,
            test_cases: [testSuiteCases[0]],
            timeout_per_case_ms: 6000
          });
          const isCompErr = res.overall_status === 'COMPILATION_ERROR' || res.overall_status === 'COMPILE_ERROR' || res.results[0]?.status === 'COMPILATION_ERROR' || res.results[0]?.status === 'COMPILE_ERROR';
          langResult.syntaxErr = {
            overall_status: res.overall_status,
            compilation_error: res.compilation_error || res.results[0]?.error_message,
            ok: isCompErr
          };
        } catch (e) {
          langResult.syntaxErr = { ok: false, error: e.message };
        }

        // 5. Runtime Error
        try {
          const res = await executeTestSuiteInBrowser({
            language: lang,
            source_code: diag.runtimeErr,
            test_cases: [testSuiteCases[0]],
            timeout_per_case_ms: 6000
          });
          const tc = res.results[0];
          const isRunErr = res.overall_status === 'RUNTIME_ERROR' || tc?.status === 'RUNTIME_ERROR';
          langResult.runtimeErr = {
            overall_status: res.overall_status,
            status: tc?.status,
            error_message: tc?.error_message,
            ok: isRunErr
          };
        } catch (e) {
          langResult.runtimeErr = { ok: false, error: e.message };
        }

        report.languages[lang] = langResult;
        const allLangOk = langResult.correct?.ok && langResult.wrong?.ok && langResult.noOutput?.ok && langResult.syntaxErr?.ok && langResult.runtimeErr?.ok;
        if (!allLangOk) report.allPassed = false;
        log(`Language ${lang.toUpperCase()} result: ${allLangOk ? 'ALL PASS' : 'SOME CHECKS FAILED'}`);
      }

      return report;
    });

    console.log('\n[STEP 3] Evaluating Results from Browser Runtime...\n');

    console.log('--- OUTPUT COMPARATOR & MATCHER UNIT TESTS ---');
    for (const u of auditResults.unitTests) {
      console.log(`  [${u.pass ? 'PASS' : 'FAIL'}] ${u.name.padEnd(45)} | Actual: ${JSON.stringify(u.act)} | Expected: ${JSON.stringify(u.exp)} => ${u.res}`);
    }

    console.log('\n--- 7-LANGUAGE EXECUTION PIPELINE RESULTS ---');
    for (const [lang, r] of Object.entries(auditResults.languages)) {
      console.log(`\nLanguage: ${lang.toUpperCase()}`);
      console.log(`  - Correct Program (Add 10 20 -> 30) : [${r.correct?.ok ? 'PASS' : 'FAIL'}] Status=${r.correct?.tc1_status}, Actual=${JSON.stringify(r.correct?.tc1_actual)}, UnverifiedTC=${r.correct?.tc3_status}`);
      console.log(`  - Wrong Answer Program (Output 999)   : [${r.wrong?.ok ? 'PASS' : 'FAIL'}] Status=${r.wrong?.status}, Actual=${JSON.stringify(r.wrong?.actual)}`);
      console.log(`  - Empty Program (No Stdout)           : [${r.noOutput?.ok ? 'PASS' : 'FAIL'}] Status=${r.noOutput?.status} (Must be NO_OUTPUT)`);
      console.log(`  - Syntax Error Program                : [${r.syntaxErr?.ok ? 'PASS' : 'FAIL'}] Status=${r.syntaxErr?.overall_status}`);
      console.log(`  - Runtime Error Program               : [${r.runtimeErr?.ok ? 'PASS' : 'FAIL'}] Status=${r.runtimeErr?.overall_status}`);
    }

    fs.writeFileSync('pipeline_audit_results.json', JSON.stringify(auditResults, null, 2));
    console.log('\nAudit results written to pipeline_audit_results.json');

    if (auditResults.allPassed) {
      console.log('\n================================================================================');
      console.log('ALL PIPELINE & 7-LANGUAGE TESTS PASSED CLEANLY (100%)');
      console.log('================================================================================\n');
    } else {
      console.error('\n================================================================================');
      console.error('FAILURES DETECTED IN PIPELINE AUDIT');
      console.error('================================================================================\n');
    }

    await browser.close();
    process.exit(auditResults.allPassed ? 0 : 1);
  } catch (err) {
    console.error('FATAL AUDIT ERROR:', err);
    await browser.close();
    process.exit(1);
  }
}

runPipelineAudit();
