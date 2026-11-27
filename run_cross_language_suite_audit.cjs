/**
 * Nila TestLab AI — 7-Language Custom Reference & Full Test-Suite Accuracy Audit
 * Covers Sections 1 & 2 of Final Reliability and Accuracy Audit.
 */

const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runCrossLanguageSuiteAudit() {
  console.log('================================================================================');
  console.log('NILA TESTLAB AI — 7-LANGUAGE REFERENCE & 5-SUBMISSION TEST-SUITE AUDIT');
  console.log('Testing Python, JavaScript, TypeScript, SQL, C, C++, and Java');
  console.log('================================================================================\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-features=SharedArrayBuffer']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 900 });

  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));

  await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle2' });
  await sleep(1500);

  const suites = [
    // -------------------------------------------------------------------------
    // 1. PYTHON
    // -------------------------------------------------------------------------
    {
      langId: 'python',
      name: 'Python',
      problemTitle: 'Custom Absolute Sum',
      testCases: [
        { id: 'TC-PY-1', category: 'basic', input: '10 -20 30', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-PY-2', category: 'boundary', input: '-5 -15 -25', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-PY-3', category: 'edge', input: '42 -42 0', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-PY-4', category: 'random', input: '100 200 -50', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-PY-5', category: 'invalid', input: '-1 -2 -3 -4 -5', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false }
      ],
      expectedOutputs: ['60', '45', '84', '350', '15'],
      referenceCode: `import sys
raw = sys.stdin.read().split()
if raw:
    print(sum(abs(int(x)) for x in raw if x.lstrip('-').isdigit()))
else:
    print(0)
`,
      correctSolution: `import sys
raw = sys.stdin.read().split()
if raw:
    print(sum(abs(int(x)) for x in raw if x.lstrip('-').isdigit()))
else:
    print(0)
`,
      buggySolution: `import sys
raw = sys.stdin.read().split()
if raw:
    print(sum(int(x) for x in raw if x.lstrip('-').isdigit())) # Bug: missing abs()
else:
    print(0)
`,
      emptySolution: ``,
      syntaxErrorSolution: `def broken_syntax(:
    pass
`,
      runtimeErrorSolution: `import sys
print(1 / 0)
`
    },

    // -------------------------------------------------------------------------
    // 2. JAVASCRIPT
    // -------------------------------------------------------------------------
    {
      langId: 'javascript',
      name: 'JavaScript',
      problemTitle: 'Custom Product of Positive Elements',
      testCases: [
        { id: 'TC-JS-1', category: 'basic', input: '2 3 4', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-JS-2', category: 'boundary', input: '5 10', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-JS-3', category: 'edge', input: '1 1 1 1 5', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-JS-4', category: 'random', input: '7 8', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-JS-5', category: 'invalid', input: '3 3 3', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false }
      ],
      expectedOutputs: ['24', '50', '5', '56', '27'],
      referenceCode: `const tokens = (readline() || stdin || '').trim().split(/\\s+/).map(Number).filter(x => !isNaN(x) && x > 0);
const prod = tokens.reduce((acc, v) => acc * v, 1);
console.log(prod);
`,
      correctSolution: `const tokens = (readline() || stdin || '').trim().split(/\\s+/).map(Number).filter(x => !isNaN(x) && x > 0);
const prod = tokens.reduce((acc, v) => acc * v, 1);
console.log(prod);
`,
      buggySolution: `const tokens = (readline() || stdin || '').trim().split(/\\s+/).map(Number).filter(x => !isNaN(x) && x > 0);
const sum = tokens.reduce((acc, v) => acc + v, 0); // Bug: sum instead of product
console.log(sum);
`,
      emptySolution: ``,
      syntaxErrorSolution: `const x = ; // Syntax error`,
      runtimeErrorSolution: `throw new Error("Deliberate JS runtime error");`
    },

    // -------------------------------------------------------------------------
    // 3. TYPESCRIPT
    // -------------------------------------------------------------------------
    {
      langId: 'typescript',
      name: 'TypeScript',
      problemTitle: 'Custom String Reverser & Uppercaser',
      testCases: [
        { id: 'TC-TS-1', category: 'basic', input: 'hello', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-TS-2', category: 'boundary', input: 'nila', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-TS-3', category: 'edge', input: 'test', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-TS-4', category: 'random', input: 'wasm', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-TS-5', category: 'invalid', input: 'world', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false }
      ],
      expectedOutputs: ['OLLEH', 'ALIN', 'TSET', 'MSAW', 'DLROW'],
      referenceCode: `const raw: string = (readline() || stdin || '').trim();
const res: string = raw.split('').reverse().join('').toUpperCase();
console.log(res);
`,
      correctSolution: `const raw: string = (readline() || stdin || '').trim();
const res: string = raw.split('').reverse().join('').toUpperCase();
console.log(res);
`,
      buggySolution: `const raw: string = (readline() || stdin || '').trim();
const res: string = raw.split('').reverse().join('').toLowerCase(); // Bug: lowercase
console.log(res);
`,
      emptySolution: ``,
      syntaxErrorSolution: `const broken: = 42;`,
      runtimeErrorSolution: `const obj: any = null; obj.nonexistent();`
    },

    // -------------------------------------------------------------------------
    // 4. SQL
    // -------------------------------------------------------------------------
    {
      langId: 'sql',
      name: 'SQL',
      problemTitle: 'Custom Sum Query',
      testCases: [
        { id: 'TC-SQL-1', category: 'basic', input: 'CREATE TABLE t(x INT); INSERT INTO t VALUES (10), (20);', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-SQL-2', category: 'boundary', input: 'CREATE TABLE t(x INT); INSERT INTO t VALUES (5), (15);', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-SQL-3', category: 'edge', input: 'CREATE TABLE t(x INT); INSERT INTO t VALUES (100), (-40);', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-SQL-4', category: 'random', input: 'CREATE TABLE t(x INT); INSERT INTO t VALUES (0), (0);', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-SQL-5', category: 'invalid', input: 'CREATE TABLE t(x INT); INSERT INTO t VALUES (7), (8);', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false }
      ],
      // Expected output formatted by SQLite WASM table generator:
      expectedOutputs: [
        'SUM(x)\n------\n30',
        'SUM(x)\n------\n20',
        'SUM(x)\n------\n60',
        'SUM(x)\n------\n0',
        'SUM(x)\n------\n15'
      ],
      referenceCode: `SELECT SUM(x) FROM t;`,
      correctSolution: `SELECT SUM(x) FROM t;`,
      buggySolution: `SELECT AVG(x) FROM t;`,
      emptySolution: ``,
      syntaxErrorSolution: `SELECT * FORM t;`,
      runtimeErrorSolution: `SELECT * FROM nonexistent_table_error;`
    },

    // -------------------------------------------------------------------------
    // 5. C
    // -------------------------------------------------------------------------
    {
      langId: 'c',
      name: 'C',
      problemTitle: 'Custom Product of Two Numbers',
      testCases: [
        { id: 'TC-C-1', category: 'basic', input: '3 7', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-C-2', category: 'boundary', input: '-4 5', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-C-3', category: 'edge', input: '12 12', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-C-4', category: 'random', input: '0 100', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-C-5', category: 'invalid', input: '10 -10', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false }
      ],
      expectedOutputs: ['21', '-20', '144', '0', '-100'],
      referenceCode: `#include <stdio.h>
int main() {
    long long a, b;
    if (scanf("%lld %lld", &a, &b) == 2) {
        printf("%lld\\n", a * b);
    }
    return 0;
}
`,
      correctSolution: `#include <stdio.h>
int main() {
    long long a, b;
    if (scanf("%lld %lld", &a, &b) == 2) {
        printf("%lld\\n", a * b);
    }
    return 0;
}
`,
      buggySolution: `#include <stdio.h>
int main() {
    long long a, b;
    if (scanf("%lld %lld", &a, &b) == 2) {
        printf("%lld\\n", a + b); // Bug: sum instead of product
    }
    return 0;
}
`,
      emptySolution: ``,
      syntaxErrorSolution: `#include <stdio.h>
int main() {
    broken_syntax_call();
    return 0
}
`,
      runtimeErrorSolution: `#include <stdio.h>
#include <stdlib.h>
int main() {
    abort();
    return 0;
}
`
    },

    // -------------------------------------------------------------------------
    // 6. C++
    // -------------------------------------------------------------------------
    {
      langId: 'cpp',
      name: 'C++',
      problemTitle: 'Custom Difference of Cubes',
      testCases: [
        { id: 'TC-CPP-1', category: 'basic', input: '5 2', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-CPP-2', category: 'boundary', input: '3 1', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-CPP-3', category: 'edge', input: '4 3', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-CPP-4', category: 'random', input: '2 2', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-CPP-5', category: 'invalid', input: '10 5', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false }
      ],
      expectedOutputs: ['117', '26', '37', '0', '875'],
      referenceCode: `#include <iostream>
using namespace std;
int main() {
    long long a, b;
    if (cin >> a >> b) {
        cout << (a * a * a - b * b * b) << "\\n";
    }
    return 0;
}
`,
      correctSolution: `#include <iostream>
using namespace std;
int main() {
    long long a, b;
    if (cin >> a >> b) {
        cout << (a * a * a - b * b * b) << "\\n";
    }
    return 0;
}
`,
      buggySolution: `#include <iostream>
using namespace std;
int main() {
    long long a, b;
    if (cin >> a >> b) {
        cout << (a * a - b * b) << "\\n"; // Bug: difference of squares
    }
    return 0;
}
`,
      emptySolution: ``,
      syntaxErrorSolution: `#include <iostream>
using namespace std;
int main() {
    cout << ;
}
`,
      runtimeErrorSolution: `#include <iostream>
#include <stdlib.h>
using namespace std;
int main() {
    abort();
    return 0;
}
`
    },

    // -------------------------------------------------------------------------
    // 7. JAVA
    // -------------------------------------------------------------------------
    {
      langId: 'java',
      name: 'Java',
      problemTitle: 'Custom Count Digits',
      testCases: [
        { id: 'TC-JAVA-1', category: 'basic', input: '12345', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-JAVA-2', category: 'boundary', input: '7', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-JAVA-3', category: 'edge', input: '100000', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-JAVA-4', category: 'random', input: '987654321', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
        { id: 'TC-JAVA-5', category: 'invalid', input: '42', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false }
      ],
      expectedOutputs: ['5', '1', '6', '9', '2'],
      referenceCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNext()) {
            String s = sc.next().replace("-", "");
            System.out.println(s.length());
        }
        sc.close();
    }
}
`,
      correctSolution: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNext()) {
            String s = sc.next().replace("-", "");
            System.out.println(s.length());
        }
        sc.close();
    }
}
`,
      buggySolution: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNext()) {
            String s = sc.next().replace("-", "");
            System.out.println(s.length() + 1); // Bug: offset by 1
        }
        sc.close();
    }
}
`,
      emptySolution: ``,
      syntaxErrorSolution: `public class Main {
    public static void main(String[] args) {
        int x = ; // Syntax error
    }
}
`,
      runtimeErrorSolution: `public class Main {
    public static void main(String[] args) {
        int a = 10 / 0; // ArithmeticException
    }
}
`
    }
  ];

  const fullAuditResults = [];

  for (let i = 0; i < suites.length; i++) {
    const s = suites[i];
    console.log(`\n================================================================================`);
    console.log(`[LANG ${i + 1}/7] AUDITING: ${s.name.toUpperCase()} (${s.langId})`);
    console.log(`Problem: ${s.problemTitle}`);
    console.log(`================================================================================`);

    const langRecord = {
      langId: s.langId,
      name: s.name,
      problemTitle: s.problemTitle,
      referenceExecution: null,
      partialApproval: null,
      studentSubmissions: {}
    };

    // 1. Load Problem & 5 Test Cases into AppContext
    console.log(`1. Setting up 5 test cases in AppContext...`);
    await page.evaluate((suite) => {
      const ctx = window.__nila_app_context__;
      ctx.setStatement(suite.problemTitle);
      ctx.setSelectedLanguage(suite.langId);
      ctx.setTestCases(suite.testCases);
      ctx.setReferenceResults(null);
      ctx.navigate('test-case-viewer');
    }, s);
    await sleep(600);

    // 2. Open Reference Solution Modal
    console.log(`2. Opening Reference Solution Modal...`);
    await page.evaluate(() => {
      window.__nila_app_context__.setIsReferenceModalOpen(true);
    });
    await page.waitForSelector('#reference-solution-modal', { timeout: 6000 });
    await sleep(400);

    // 3. Set reference language & reference code
    console.log(`3. Setting reference language and code...`);
    await page.evaluate((suite) => {
      const sel = document.getElementById('reference-solution-language');
      sel.value = suite.langId;
      sel.dispatchEvent(new Event('change', { bubbles: true }));

      const ta = document.getElementById('reference-solution-code');
      const proto = window.HTMLTextAreaElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
      setter.call(ta, suite.referenceCode);
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new Event('change', { bubbles: true }));
    }, s);
    await sleep(400);

    // 4. Click Execute Reference Solution
    console.log(`4. Executing reference solution in browser sandbox...`);
    const t0Ref = Date.now();
    await page.click('#btn-execute-reference');

    // Wait for execution to finish (up to 45s for Clang/Java WASM)
    await page.waitForFunction(() => {
      const modal = document.getElementById('reference-solution-modal');
      const isExec = window.__nila_app_context__?.isExecutingReference;
      const hasReview = modal && modal.innerText.toLowerCase().includes('review captured outputs');
      return !isExec && hasReview;
    }, { timeout: 45000 });
    const refDuration = Date.now() - t0Ref;

    // Capture proposed outputs
    const captured = await page.evaluate(() => {
      const modal = document.getElementById('reference-solution-modal');
      const rows = Array.from(modal.querySelectorAll('table tbody tr'));
      return rows.map(r => {
        const cols = r.querySelectorAll('td');
        return {
          id: cols[1]?.innerText.trim(),
          input: cols[3]?.innerText.trim(),
          output: cols[4]?.querySelector('textarea, input')?.value?.trim(),
          status: cols[5]?.innerText.trim()
        };
      });
    });

    console.log(`   Execution completed in ${refDuration}ms.`);
    console.log(`   Captured:`, captured.map(c => `${c.id} -> ${c.output}`).join(', '));

    const matchesExpected = s.expectedOutputs.every((exp, idx) => captured[idx]?.output === exp);
    console.log(`   Outputs Match Expected: ${matchesExpected ? 'YES (PASS)' : 'NO (FAIL)'}`);

    langRecord.referenceExecution = {
      duration_ms: refDuration,
      captured,
      matchesExpected,
      passed: matchesExpected && captured.every(c => c.status === 'SUCCESS')
    };

    // 5. Partial Approval (Uncheck Case 5, Approve Cases 1 to 4)
    console.log(`5. Performing Partial Approval: Unchecking Case 5...`);
    await page.evaluate(() => {
      const modal = document.getElementById('reference-solution-modal');
      const checkboxes = Array.from(modal.querySelectorAll('table tbody tr input[type="checkbox"]'));
      if (checkboxes.length >= 5) {
        checkboxes[4].click(); // uncheck Case 5
      }
    });
    await sleep(300);

    console.log(`   Clicking 'Approve & Mark Verified'...`);
    await page.click('#btn-approve-reference');
    await page.waitForFunction(() => document.getElementById('reference-solution-modal') === null, { timeout: 6000 });
    await sleep(600);

    // Verify in TestCaseViewer: Cases 1-4 are Verified (Ref), Case 5 is Unverified
    const postApprovalStatus = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('table tbody tr'));
      return rows.map(r => {
        const cols = r.querySelectorAll('td');
        return {
          id: cols[0]?.innerText.trim(),
          expected: cols[3]?.innerText.trim(),
          status: cols[4]?.innerText.trim()
        };
      });
    });

    const cases1To4Verified = postApprovalStatus.slice(0, 4).every(c => c.status.toLowerCase().includes('verified'));
    const case5Unverified = postApprovalStatus[4]?.status.toLowerCase().includes('unverified');
    console.log(`   Cases 1-4 Verified: ${cases1To4Verified}, Case 5 Unverified: ${case5Unverified}`);

    langRecord.partialApproval = {
      cases1To4Verified,
      case5Unverified,
      passed: cases1To4Verified && case5Unverified
    };

    // -------------------------------------------------------------------------
    // SECTION 2: Test 5 Student Submission Types Against Full Test Suite
    // -------------------------------------------------------------------------
    const testCasesForSuite = await page.evaluate(() => window.__nila_app_context__.testCases);

    async function evaluateSubmission(type, sourceCode) {
      console.log(`   Evaluating submission: [${type}]...`);
      const result = await page.evaluate(async (lang, code, cases) => {
        const bes = window.__nila_execution_service__ || (await import('/src/services/browserExecutionService.js'));
        return await bes.executeTestSuiteInBrowser({
          language: lang,
          source_code: code,
          test_cases: cases,
          timeout_per_case_ms: 3500
        });
      }, s.langId, sourceCode, testCasesForSuite);

      return result;
    }

    // Sub 1: Correct Solution
    const sub1 = await evaluateSubmission('Correct Solution', s.correctSolution);
    const sub1Cases1To4Passed = sub1.results.slice(0, 4).every(r => r.status === 'PASSED');
    const sub1Case5Unverified = sub1.results[4]?.status === 'UNVERIFIED';
    const sub1Ok = sub1Cases1To4Passed && sub1Case5Unverified;
    console.log(`      -> Correct Sol: Cases 1-4 PASSED: ${sub1Cases1To4Passed}, Case 5 UNVERIFIED: ${sub1Case5Unverified} [${sub1Ok ? 'PASS' : 'FAIL'}]`);

    // Sub 2: Deliberately Incorrect Solution
    const sub2 = await evaluateSubmission('Buggy Solution', s.buggySolution);
    const sub2Wrong = sub2.results.slice(0, 4).some(r => r.status === 'WRONG_ANSWER' || r.status === 'FAIL');
    console.log(`      -> Buggy Sol: Resulted in WRONG_ANSWER: ${sub2Wrong} [${sub2Wrong ? 'PASS' : 'FAIL'}]`);

    // Sub 3: Empty Solution
    const sub3 = await evaluateSubmission('Empty Solution', s.emptySolution);
    const sub3EmptyOk = sub3.overall_status === 'COMPILATION_ERROR' || sub3.overall_status === 'COMPILE_ERROR' || sub3.results.some(r => r.status === 'NO_OUTPUT' || r.status === 'WRONG_ANSWER' || r.status === 'COMPILATION_ERROR' || r.status === 'COMPILE_ERROR');
    console.log(`      -> Empty Sol: Overall status: ${sub3.overall_status} [${sub3EmptyOk ? 'PASS' : 'FAIL'}]`);

    // Sub 4: Syntax Error Solution
    const sub4 = await evaluateSubmission('Syntax Error', s.syntaxErrorSolution);
    const sub4SyntaxOk = sub4.overall_status === 'COMPILATION_ERROR' || sub4.overall_status === 'COMPILE_ERROR' || sub4.compilation_error !== null;
    console.log(`      -> Syntax Err: Overall status: ${sub4.overall_status} (Err: ${Boolean(sub4.compilation_error)}) [${sub4SyntaxOk ? 'PASS' : 'FAIL'}]`);

    // Sub 5: Runtime Error Solution
    const sub5 = await evaluateSubmission('Runtime Error', s.runtimeErrorSolution);
    const sub5RuntimeOk = sub5.overall_status === 'RUNTIME_ERROR' || sub5.results.some(r => r.status === 'RUNTIME_ERROR');
    console.log(`      -> Runtime Err: Overall status: ${sub5.overall_status} [${sub5RuntimeOk ? 'PASS' : 'FAIL'}]`);

    langRecord.studentSubmissions = {
      correct: { passed: sub1Ok, overall_status: sub1.overall_status, sub1Cases1To4Passed, sub1Case5Unverified },
      buggy: { passed: sub2Wrong, overall_status: sub2.overall_status },
      empty: { passed: sub3EmptyOk, overall_status: sub3.overall_status },
      syntaxError: { passed: sub4SyntaxOk, overall_status: sub4.overall_status, compilation_error: sub4.compilation_error },
      runtimeError: { passed: sub5RuntimeOk, overall_status: sub5.overall_status }
    };

    fullAuditResults.push(langRecord);
  }

  // Summary
  const allRefPassed = fullAuditResults.every(r => r.referenceExecution?.passed && r.partialApproval?.passed);
  const allSubmissionsPassed = fullAuditResults.every(r => 
    r.studentSubmissions.correct.passed &&
    r.studentSubmissions.buggy.passed &&
    r.studentSubmissions.empty.passed &&
    r.studentSubmissions.syntaxError.passed &&
    r.studentSubmissions.runtimeError.passed
  );

  const report = {
    timestamp: new Date().toISOString(),
    allLanguagesCount: fullAuditResults.length,
    allRefPassed,
    allSubmissionsPassed,
    browserErrors: pageErrors,
    results: fullAuditResults
  };

  fs.writeFileSync('audit_7_languages_full_suite.json', JSON.stringify(report, null, 2));
  console.log('\n================================================================================');
  console.log(`AUDIT FINISHED: Reference Execution Passed: ${allRefPassed}, All Submissions Passed: ${allSubmissionsPassed}`);
  console.log('Report saved to audit_7_languages_full_suite.json');
  console.log('================================================================================\n');

  await browser.close();
  process.exit((allRefPassed && allSubmissionsPassed) ? 0 : 1);
}

runCrossLanguageSuiteAudit();
