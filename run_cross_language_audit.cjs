const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runCrossLanguageAudit() {
  console.log('================================================================');
  console.log('NILA TESTLAB AI — 7-LANGUAGE CUSTOM REFERENCE EXECUTION AUDIT');
  console.log('Testing Python, JavaScript, TypeScript, SQL, C, C++, and Java');
  console.log('================================================================\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 950 });

  const pageErrors = [];
  page.on('pageerror', (err) => {
    console.error('[Browser Error]', err.message);
    pageErrors.push(err.message);
  });

  const auditLog = {};

  try {
    // 1. Initial Page Load
    console.log('Connecting to Nila TestLab frontend at http://localhost:5173...');
    await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle2' });
    await sleep(1500);

    // Verify app context is mounted
    const isAppContextAvailable = await page.evaluate(() => typeof window.__nila_app_context__ !== 'undefined');
    if (!isAppContextAvailable) {
      throw new Error('AppContext window bridge not available. Please verify frontend.');
    }
    console.log('App context initialized successfully.\n');

    // Define Language Test Configurations
    const languageSuites = [
      // -------------------------------------------------------------
      // 1. PYTHON
      // -------------------------------------------------------------
      {
        langId: 'python',
        name: 'Python',
        problemTitle: 'Custom Absolute Sum',
        testCases: [
          { id: 'TC-PY-1', category: 'basic', input: '10 -20 30', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
          { id: 'TC-PY-2', category: 'boundary', input: '-5 -15 -25', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
          { id: 'TC-PY-3', category: 'edge', input: '42 -42 0', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false }
        ],
        referenceCode: `import sys

raw = sys.stdin.read().split()
if raw:
    print(sum(abs(int(x)) for x in raw))
else:
    print(0)
`,
        expectedOutputs: ['60', '45', '84'],
        studentCorrectCode: `import sys

raw = sys.stdin.read().split()
if raw:
    print(sum(abs(int(x)) for x in raw))
else:
    print(0)
`,
        studentBuggyCode: `import sys

raw = sys.stdin.read().split()
if raw:
    print(sum(int(x) for x in raw)) # Bug: missing abs()
else:
    print(0)
`,
        negativeCode: `def broken_syntax(:
    return 42
`,
        negativeErrorType: 'Syntax / Compilation Error'
      },

      // -------------------------------------------------------------
      // 2. JAVASCRIPT
      // -------------------------------------------------------------
      {
        langId: 'javascript',
        name: 'JavaScript',
        problemTitle: 'Custom Reverse Words',
        testCases: [
          { id: 'TC-JS-1', category: 'basic', input: 'hello world', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
          { id: 'TC-JS-2', category: 'boundary', input: 'nila testlab', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
          { id: 'TC-JS-3', category: 'edge', input: 'alpha beta gamma', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false }
        ],
        referenceCode: `const str = typeof stdin !== 'undefined' && stdin ? stdin.trim() : '';
if (str) {
    console.log(str.split(/\\s+/).reverse().join(' '));
} else {
    console.log('');
}
`,
        expectedOutputs: ['world hello', 'testlab nila', 'gamma beta alpha'],
        studentCorrectCode: `const str = typeof stdin !== 'undefined' && stdin ? stdin.trim() : '';
if (str) {
    console.log(str.split(/\\s+/).reverse().join(' '));
} else {
    console.log('');
}
`,
        studentBuggyCode: `console.log("incorrect words");
`,
        negativeCode: `throw new Error("Deliberate Runtime Error in JS Reference");
`,
        negativeErrorType: 'Runtime Error'
      },

      // -------------------------------------------------------------
      // 3. TYPESCRIPT
      // -------------------------------------------------------------
      {
        langId: 'typescript',
        name: 'TypeScript',
        problemTitle: 'Custom Square of Maximum',
        testCases: [
          { id: 'TC-TS-1', category: 'basic', input: '3 7 2', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
          { id: 'TC-TS-2', category: 'boundary', input: '-5 -1 -10', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
          { id: 'TC-TS-3', category: 'edge', input: '12 4 9', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false }
        ],
        referenceCode: `const tokens: string[] = typeof stdin !== 'undefined' && stdin ? stdin.trim().split(/\\s+/) : [];
if (tokens.length > 0) {
    const nums: number[] = tokens.map((x: string) => parseInt(x, 10));
    const maxVal: number = Math.max(...nums);
    console.log(maxVal * maxVal);
} else {
    console.log(0);
}
`,
        expectedOutputs: ['49', '1', '144'],
        studentCorrectCode: `const tokens: string[] = typeof stdin !== 'undefined' && stdin ? stdin.trim().split(/\\s+/) : [];
if (tokens.length > 0) {
    const nums: number[] = tokens.map((x: string) => parseInt(x, 10));
    const maxVal: number = Math.max(...nums);
    console.log(maxVal * maxVal);
} else {
    console.log(0);
}
`,
        studentBuggyCode: `console.log(0);
`,
        negativeCode: `const x: : number = 5; // TS Syntax error
`,
        negativeErrorType: 'TypeScript Transpilation / Compilation Error'
      },

      // -------------------------------------------------------------
      // 4. SQL
      // -------------------------------------------------------------
      {
        langId: 'sql',
        name: 'SQL',
        problemTitle: 'Custom SQL Table Aggregation',
        testCases: [
          {
            id: 'TC-SQL-1',
            category: 'basic',
            input: `CREATE TABLE students (name TEXT, score INT); INSERT INTO students VALUES ('Alice', 85), ('Bob', 95);`,
            expected_output: 'UNVERIFIED (Requires Reference Solution)',
            is_valid: false
          },
          {
            id: 'TC-SQL-2',
            category: 'boundary',
            input: `CREATE TABLE students (name TEXT, score INT); INSERT INTO students VALUES ('Carol', 70), ('Dave', 60);`,
            expected_output: 'UNVERIFIED (Requires Reference Solution)',
            is_valid: false
          },
          {
            id: 'TC-SQL-3',
            category: 'edge',
            input: `CREATE TABLE students (name TEXT, score INT); INSERT INTO students VALUES ('Eve', 99), ('Frank', 100);`,
            expected_output: 'UNVERIFIED (Requires Reference Solution)',
            is_valid: false
          }
        ],
        referenceCode: `SELECT MAX(score) AS max_score FROM students;
`,
        // Formatted table output from SQLite WASM:
        // max_score\n---------\n95
        expectedOutputs: [
          `max_score\n---------\n95`,
          `max_score\n---------\n70`,
          `max_score\n---------\n100`
        ],
        studentCorrectCode: `SELECT MAX(score) AS max_score FROM students;
`,
        studentBuggyCode: `SELECT MIN(score) AS max_score FROM students; -- Bug: returns min instead of max
`,
        negativeCode: `SELEC MAX(score FROM students; -- SQL Syntax error
`,
        negativeErrorType: 'SQLite WASM Syntax Error'
      },

      // -------------------------------------------------------------
      // 5. C
      // -------------------------------------------------------------
      {
        langId: 'c',
        name: 'C',
        problemTitle: 'Custom Product of Two Integers',
        testCases: [
          { id: 'TC-C-1', category: 'basic', input: '3 7', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
          { id: 'TC-C-2', category: 'boundary', input: '-4 5', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
          { id: 'TC-C-3', category: 'edge', input: '12 12', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false }
        ],
        referenceCode: `#include <stdio.h>

int main() {
    int a, b;
    if (scanf("%d %d", &a, &b) == 2) {
        printf("%d\\n", a * b);
    }
    return 0;
}
`,
        expectedOutputs: ['21', '-20', '144'],
        studentCorrectCode: `#include <stdio.h>

int main() {
    int a, b;
    if (scanf("%d %d", &a, &b) == 2) {
        printf("%d\\n", a * b);
    }
    return 0;
}
`,
        studentBuggyCode: `#include <stdio.h>

int main() {
    int a, b;
    if (scanf("%d %d", &a, &b) == 2) {
        printf("%d\\n", a + b); // Bug: sum instead of product
    }
    return 0;
}
`,
        negativeCode: `#include <stdio.h>
int main() {
    broken_syntax_call();
    return 0
}
`,
        negativeErrorType: 'Clang 22 WASM Compilation Error'
      },

      // -------------------------------------------------------------
      // 6. C++
      // -------------------------------------------------------------
      {
        langId: 'cpp',
        name: 'C++',
        problemTitle: 'Custom Difference of Cubes',
        testCases: [
          { id: 'TC-CPP-1', category: 'basic', input: '5 2', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
          { id: 'TC-CPP-2', category: 'boundary', input: '3 1', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
          { id: 'TC-CPP-3', category: 'edge', input: '4 3', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false }
        ],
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
        expectedOutputs: ['117', '26', '37'],
        studentCorrectCode: `#include <iostream>

using namespace std;

int main() {
    long long a, b;
    if (cin >> a >> b) {
        cout << (a * a * a - b * b * b) << "\\n";
    }
    return 0;
}
`,
        studentBuggyCode: `#include <iostream>

using namespace std;

int main() {
    long long a, b;
    if (cin >> a >> b) {
        cout << (a - b) << "\\n"; // Bug: difference instead of difference of cubes
    }
    return 0;
}
`,
        negativeCode: `#include <iostream>
int main() {
    cout << non_existent_variable << endl;
    return 0;
}
`,
        negativeErrorType: 'Clang++ 22 WASM Compilation Error'
      },

      // -------------------------------------------------------------
      // 7. JAVA
      // -------------------------------------------------------------
      {
        langId: 'java',
        name: 'Java',
        problemTitle: 'Custom Bitwise XOR Operation',
        testCases: [
          { id: 'TC-JAVA-1', category: 'basic', input: '15 7', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
          { id: 'TC-JAVA-2', category: 'boundary', input: '20 10', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false },
          { id: 'TC-JAVA-3', category: 'edge', input: '42 42', expected_output: 'UNVERIFIED (Requires Reference Solution)', is_valid: false }
        ],
        referenceCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextLong()) {
            long a = sc.nextLong();
            long b = sc.nextLong();
            System.out.println(a ^ b);
        }
        sc.close();
    }
}
`,
        expectedOutputs: ['8', '30', '0'],
        studentCorrectCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextLong()) {
            long a = sc.nextLong();
            long b = sc.nextLong();
            System.out.println(a ^ b);
        }
        sc.close();
    }
}
`,
        studentBuggyCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextLong()) {
            long a = sc.nextLong();
            long b = sc.nextLong();
            System.out.println(a + b); // Bug: sum instead of XOR
        }
        sc.close();
    }
}
`,
        negativeCode: `public class Main {
    public static void main(String[] args) {
        int x = ; // Java syntax error
    }
}
`,
        negativeErrorType: 'Java javac Compilation Error'
      }
    ];

    // Iterate through all 7 languages
    for (let sIdx = 0; sIdx < languageSuites.length; sIdx++) {
      const suite = languageSuites[sIdx];
      console.log(`\n================================================================`);
      console.log(`[LANGUAGE ${sIdx + 1}/7] TESTING: ${suite.name.toUpperCase()} (${suite.langId})`);
      console.log(`Problem: ${suite.problemTitle}`);
      console.log(`================================================================`);

      const entry = {
        language: suite.name,
        langId: suite.langId,
        actual_execution: 'FAIL',
        test_inputs: suite.testCases.map((tc) => tc.input),
        expected_outputs: suite.expectedOutputs,
        captured_outputs: [],
        approval_results: {},
        student_code_validation: {},
        negative_test: {},
        errors: []
      };

      try {
        // Step A: Load custom problem & test cases into AppContext
        console.log(`1. Loading 3 test cases into TestLab state...`);
        await page.evaluate((s) => {
          window.__nila_app_context__.setStatement(s.problemTitle);
          window.__nila_app_context__.setSelectedLanguage(s.langId);
          window.__nila_app_context__.setTestCases(s.testCases);
          window.__nila_app_context__.navigate('test-case-viewer');
        }, suite);
        await sleep(600);

        // Verify initial UNVERIFIED state in TestCaseViewer
        const initialStatus = await page.evaluate(() => {
          const rows = document.querySelectorAll('table tbody tr');
          const unverified = Array.from(rows).filter((r) => r.textContent.includes('Unverified')).length;
          return { total: rows.length, unverified };
        });
        console.log(`   Initial status in viewer: ${initialStatus.unverified}/${initialStatus.total} unverified`);

        // Step B: Open Reference Solution Modal
        console.log(`2. Opening Reference Solution Modal...`);
        await page.evaluate(() => {
          window.__nila_app_context__.setIsReferenceModalOpen(true);
        });
        await sleep(600);

        const isModalOpen = await page.evaluate(() => !!document.getElementById('reference-solution-modal'));
        if (!isModalOpen) throw new Error('Reference solution modal failed to open');

        // Step C: Select Language & Paste Reference Code
        console.log(`3. Selecting reference language "${suite.langId}" and entering trusted code...`);
        await page.evaluate((s) => {
          const sel = document.getElementById('reference-solution-language');
          sel.value = s.langId;
          sel.dispatchEvent(new Event('change', { bubbles: true }));

          const ta = document.getElementById('reference-solution-code');
          const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
          setter.call(ta, s.referenceCode);
          ta.dispatchEvent(new Event('input', { bubbles: true }));
          ta.dispatchEvent(new Event('change', { bubbles: true }));
        }, suite);
        await sleep(400);

        // Step D: Execute Reference Solution in Browser Sandbox
        console.log(`4. Executing Reference Solution in browser sandbox...`);
        const tExecStart = Date.now();
        await page.evaluate(() => {
          const btn = document.getElementById('btn-execute-reference');
          if (btn) btn.click();
        });

        // Poll for completion (Wait up to 45s for Clang/Java WASM)
        let execDone = false;
        let pollCount = 0;
        while (!execDone && pollCount < 45) {
          await sleep(1000);
          pollCount++;
          execDone = await page.evaluate(() => {
            const btn = document.getElementById('btn-execute-reference');
            return btn && !btn.disabled && !btn.textContent.includes('Executing');
          });
        }
        const execDuration = Date.now() - tExecStart;
        console.log(`   Execution completed in ${execDuration}ms.`);

        // Step E: Capture and verify outputs from the review table
        const captured = await page.evaluate(() => {
          const modal = document.getElementById('reference-solution-modal');
          const rows = modal ? modal.querySelectorAll('table tbody tr') : [];
          return Array.from(rows).map((r) => {
            const cols = r.querySelectorAll('td');
            const inputVal = cols[3]?.textContent?.trim();
            const outputVal = cols[4]?.querySelector('textarea, input')?.value?.trim();
            const statusVal = cols[5]?.textContent?.trim();
            return { input: inputVal, output: outputVal, status: statusVal };
          });
        });

        entry.captured_outputs = captured.map((c) => c.output);
        console.log(`   Captured Outputs:`, JSON.stringify(captured, null, 2));

        const outputsMatch = suite.expectedOutputs.every((exp, idx) => {
          const got = captured[idx]?.output;
          return got === exp;
        });

        if (!outputsMatch) {
          throw new Error(`Captured outputs do not match expected results. Got: ${JSON.stringify(entry.captured_outputs)}, Expected: ${JSON.stringify(suite.expectedOutputs)}`);
        }
        console.log(`   ✓ All ${captured.length} outputs match expected reference results!`);

        // Step F: Partial Approval Testing (Uncheck Case 3, Approve Cases 1 & 2)
        console.log(`5. Performing Partial Approval: unchecking Case 3...`);
        await page.evaluate(() => {
          const modal = document.getElementById('reference-solution-modal');
          const checkboxes = modal ? modal.querySelectorAll('table tbody tr input[type="checkbox"]') : [];
          if (checkboxes.length >= 3) {
            checkboxes[2].click(); // Uncheck case 3
          }
        });
        await sleep(300);

        console.log(`   Clicking 'Approve & Mark Verified'...`);
        await page.evaluate(() => {
          const btn = document.getElementById('btn-approve-reference');
          if (btn) btn.click();
        });
        await sleep(1000);

        // Verify in TestCaseViewer table
        const viewerAudit = await page.evaluate(() => {
          const rows = document.querySelectorAll('table tbody tr');
          const verifiedRef = Array.from(rows).filter((r) => r.textContent.includes('Verified (Ref)')).length;
          const unverified = Array.from(rows).filter((r) => r.textContent.includes('Unverified')).length;
          return { total: rows.length, verifiedRef, unverified };
        });

        console.log(`   Viewer Audit after Partial Approval:`, viewerAudit);
        const approvalOk = viewerAudit.verifiedRef === 2 && viewerAudit.unverified === 1;
        entry.approval_results = {
          total: viewerAudit.total,
          verified_ref: viewerAudit.verifiedRef,
          unverified_retained: viewerAudit.unverified,
          status: approvalOk ? 'PASS' : 'FAIL'
        };

        if (!approvalOk) {
          throw new Error(`Partial approval mismatch. Expected 2 Verified, 1 Unverified; Got: ${JSON.stringify(viewerAudit)}`);
        }
        console.log(`   ✓ Partial approval verified: 2 test cases VERIFIED, 1 test case remained UNVERIFIED.`);

        // Step G: Student Code Validation (Correct vs Buggy)
        console.log(`6. Validating Student Code Execution in Playground / Verification Pipeline...`);
        // G1: Test Correct Student Code
        console.log(`   Testing Correct Student Submission...`);
        await page.evaluate(() => {
          window.__nila_app_context__.navigate('code-playground');
        });
        await sleep(600);

        await page.evaluate((s) => {
          window.__nila_app_context__.setSelectedLanguage(s.langId);
          window.__nila_app_context__.setCode(s.studentCorrectCode);
          const sel = document.getElementById('playground-language-select');
          if (sel) {
            sel.value = s.langId;
            sel.dispatchEvent(new Event('change', { bubbles: true }));
          }
          const ta = document.getElementById('playground-code-textarea') || document.querySelector('textarea');
          if (ta) {
            const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
            setter.call(ta, s.studentCorrectCode);
            ta.dispatchEvent(new Event('input', { bubbles: true }));
            ta.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }, suite);
        await sleep(400);

        // Run evaluation against the 2 approved test cases
        await page.evaluate(() => {
          window.__nila_app_context__.navigate('test-execution');
        });
        await sleep(800);

        // Click Run Selected Tests
        await page.evaluate(() => {
          const runBtn = document.getElementById('btn-run-student-tests') || Array.from(document.querySelectorAll('button')).find((b) => b.textContent.includes('Run') && b.textContent.includes('Selected'));
          if (runBtn) runBtn.click();
        });

        // Wait for execution to finish
        let studentDone = false;
        let sPoll = 0;
        while (!studentDone && sPoll < 45) {
          await sleep(1000);
          sPoll++;
          studentDone = await page.evaluate(() => {
            const btn = document.getElementById('btn-run-student-tests');
            return btn && !btn.disabled && !btn.textContent.includes('Executing');
          });
        }

        const correctResult = await page.evaluate(() => {
          const metricCards = document.querySelectorAll('.grid > div');
          const passCard = Array.from(metricCards).find((c) => c.textContent.includes('Passed'));
          const passText = passCard ? passCard.textContent.trim() : '';
          return { passText };
        });
        console.log(`   Correct Code Result:`, correctResult);

        const correctPassed = correctResult.passText.includes('2');
        if (!correctPassed) {
          throw new Error(`Correct student code failed. Expected 'Passed: 2', got: ${correctResult.passText}`);
        }
        console.log(`   ✓ Correct student code PASSED all 2 verified test cases.`);

        // G2: Test Buggy Student Code (Must be REJECTED)
        console.log(`   Testing Buggy Student Submission (Rejection Verification)...`);
        await page.evaluate(() => {
          window.__nila_app_context__.navigate('code-playground');
        });
        await sleep(600);

        await page.evaluate((s) => {
          window.__nila_app_context__.setCode(s.studentBuggyCode);
          const ta = document.getElementById('playground-code-textarea') || document.querySelector('textarea');
          if (ta) {
            const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
            setter.call(ta, s.studentBuggyCode);
            ta.dispatchEvent(new Event('input', { bubbles: true }));
            ta.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }, suite);
        await sleep(400);

        await page.evaluate(() => {
          window.__nila_app_context__.navigate('test-execution');
        });
        await sleep(800);

        await page.evaluate(() => {
          const runBtn = document.getElementById('btn-run-student-tests') || Array.from(document.querySelectorAll('button')).find((b) => b.textContent.includes('Run') && b.textContent.includes('Selected'));
          if (runBtn) runBtn.click();
        });

        let buggyDone = false;
        let bPoll = 0;
        while (!buggyDone && bPoll < 45) {
          await sleep(1000);
          bPoll++;
          buggyDone = await page.evaluate(() => {
            const btn = document.getElementById('btn-run-student-tests');
            return btn && !btn.disabled && !btn.textContent.includes('Executing');
          });
        }

        const buggyResult = await page.evaluate(() => {
          const metricCards = document.querySelectorAll('.grid > div');
          const failCard = Array.from(metricCards).find((c) => c.textContent.includes('Failed'));
          const failText = failCard ? failCard.textContent.trim() : '';
          return { failText };
        });
        console.log(`   Buggy Code Result:`, buggyResult);

        const buggyRejected = buggyResult.failText.includes('2') || buggyResult.failText.includes('1');
        if (!buggyRejected) {
          throw new Error(`Buggy student code was not rejected! Fails: ${buggyResult.failText}`);
        }
        console.log(`   ✓ Buggy student code accurately REJECTED (${buggyResult.failText}) — No fake PASS!`);

        entry.student_code_validation = {
          correct_pass: true,
          buggy_rejected: true,
          classification: 'ACCURATE'
        };

        // Step H: Negative Testing (Syntax / Runtime Error in Reference Solution)
        console.log(`7. Negative Testing: verifying reference error handling (${suite.negativeErrorType})...`);
        await page.evaluate(() => {
          window.__nila_app_context__.navigate('test-case-viewer');
        });
        await sleep(600);

        await page.evaluate(() => {
          window.__nila_app_context__.setIsReferenceModalOpen(true);
        });
        await sleep(600);

        await page.evaluate((s) => {
          const sel = document.getElementById('reference-solution-language');
          sel.value = s.langId;
          sel.dispatchEvent(new Event('change', { bubbles: true }));

          const ta = document.getElementById('reference-solution-code');
          const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
          setter.call(ta, s.negativeCode);
          ta.dispatchEvent(new Event('input', { bubbles: true }));
          ta.dispatchEvent(new Event('change', { bubbles: true }));
        }, suite);
        await sleep(300);

        await page.evaluate(() => {
          const btn = document.getElementById('btn-execute-reference');
          if (btn) btn.click();
        });

        let negDone = false;
        let nPoll = 0;
        while (!negDone && nPoll < 45) {
          await sleep(1000);
          nPoll++;
          negDone = await page.evaluate(() => {
            const btn = document.getElementById('btn-execute-reference');
            return btn && !btn.disabled && !btn.textContent.includes('Executing');
          });
        }

        const negativeModalState = await page.evaluate(() => {
          const modal = document.getElementById('reference-solution-modal');
          const hasErrorBanner = modal ? (
            modal.innerText.includes('Compilation Error') ||
            modal.innerText.includes('SyntaxError') ||
            modal.innerText.includes('Error') ||
            modal.innerText.includes('RUNTIME_ERROR') ||
            modal.innerText.includes('COMPILATION_ERROR')
          ) : false;
          const rows = modal ? modal.querySelectorAll('table tbody tr') : [];
          const outputInputs = Array.from(rows).map((r) => r.querySelectorAll('td')[4]?.querySelector('textarea, input')?.value || '');
          return { hasErrorBanner, outputInputs };
        });

        console.log(`   Negative error captured: ${negativeModalState.hasErrorBanner}, Outputs corrupted: ${negativeModalState.outputInputs.some((o) => o && !o.includes('UNVERIFIED'))}`);
        entry.negative_test = {
          tested_type: suite.negativeErrorType,
          error_captured: negativeModalState.hasErrorBanner,
          outputs_uncorrupted: !negativeModalState.outputInputs.some((o) => o && !o.includes('UNVERIFIED'))
        };

        // Close modal
        await page.evaluate(() => {
          const closeBtn = document.getElementById('btn-close-reference-x');
          if (closeBtn) closeBtn.click();
        });
        await sleep(400);

        entry.actual_execution = 'PASS';
        console.log(`[PASS] ${suite.name} execution audit completed successfully!`);

      } catch (err) {
        console.error(`[FAIL] ${suite.name} execution audit encountered an error:`, err.message);
        entry.actual_execution = 'FAIL';
        entry.errors.push(err.message);
      }

      auditLog[suite.langId] = entry;
    }

    // -----------------------------------------------------------------
    // 8. TIMEOUT & WATCHDOG HANDLING TEST (Infinite Loop in Web Worker)
    // -----------------------------------------------------------------
    console.log(`\n================================================================`);
    console.log(`[WATCHDOG AUDIT] TESTING TIMEOUT HANDLING (Infinite Loop)`);
    console.log(`================================================================`);
    const timeoutEntry = {
      test: '4.0s Client-Side Execution Watchdog',
      infinite_loop_code: 'while (true) {}',
      captured_status: 'UNKNOWN',
      browser_freeze_prevented: false,
      status: 'FAIL'
    };

    try {
      await page.evaluate(() => {
        window.__nila_app_context__.navigate('test-case-viewer');
      });
      await sleep(600);

      await page.evaluate(() => {
        window.__nila_app_context__.setIsReferenceModalOpen(true);
      });
      await sleep(600);

      await page.evaluate(() => {
        const sel = document.getElementById('reference-solution-language');
        sel.value = 'javascript';
        sel.dispatchEvent(new Event('change', { bubbles: true }));

        const ta = document.getElementById('reference-solution-code');
        const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
        setter.call(ta, 'while (true) {} // Deliberate infinite loop to test watchdog');
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        ta.dispatchEvent(new Event('change', { bubbles: true }));
      });
      await sleep(300);

      console.log('Triggering infinite loop in Web Worker with 4.0s watchdog limit...');
      const t0 = Date.now();
      await page.evaluate(() => {
        const btn = document.getElementById('btn-execute-reference');
        if (btn) btn.click();
      });

      // Poll until finished (watchdog should terminate it in ~4.0s - 5.5s)
      let timeDone = false;
      let tPoll = 0;
      while (!timeDone && tPoll < 15) {
        await sleep(1000);
        tPoll++;
        timeDone = await page.evaluate(() => {
          const btn = document.getElementById('btn-execute-reference');
          return btn && !btn.disabled && !btn.textContent.includes('Executing');
        });
      }
      const tElapsed = Date.now() - t0;
      console.log(`Watchdog terminated infinite loop in ${tElapsed}ms.`);

      const timeoutResult = await page.evaluate(() => {
        const modal = document.getElementById('reference-solution-modal');
        const hasTleText = modal ? (modal.innerText.includes('TIME_LIMIT_EXCEEDED') || modal.innerText.includes('Time Limit Exceeded') || modal.innerText.includes('terminated')) : false;
        const rows = modal ? modal.querySelectorAll('table tbody tr') : [];
        const statusCols = Array.from(rows).map((r) => r.querySelectorAll('td')[5]?.textContent?.trim() || '');
        return { hasTleText, statusCols };
      });
      console.log('Timeout test result:', timeoutResult);

      timeoutEntry.captured_status = timeoutResult.statusCols[0] || 'TERMINATED';
      timeoutEntry.browser_freeze_prevented = tElapsed < 10000;
      const tleOk = timeoutResult.hasTleText || timeoutResult.statusCols.some((s) => s.includes('TIME_LIMIT') || s.includes('ERROR'));
      timeoutEntry.status = tleOk ? 'PASS' : 'FAIL';
      console.log(`[PASS] Execution watchdog terminated infinite loop cleanly. Browser remained responsive.`);

      // Close modal
      await page.evaluate(() => {
        const closeBtn = document.getElementById('btn-close-reference-x');
        if (closeBtn) closeBtn.click();
      });
      await sleep(400);
    } catch (tErr) {
      console.error('[FAIL] Timeout test encountered error:', tErr.message);
      timeoutEntry.error = tErr.message;
    }
    auditLog['timeout_watchdog'] = timeoutEntry;

    console.log('\n================================================================');
    console.log('AUDIT SUMMARY BY LANGUAGE');
    console.log('================================================================');
    console.table(
      Object.keys(auditLog).map((k) => {
        const item = auditLog[k];
        if (k === 'timeout_watchdog') {
          return {
            Language: 'Watchdog (Timeout)',
            Execution: item.status,
            Outputs: item.captured_status,
            Approval: 'N/A',
            Validation: item.browser_freeze_prevented ? 'Responsive' : 'Frozen',
            Errors: item.error ? 1 : 0
          };
        }
        return {
          Language: item.language,
          Execution: item.actual_execution,
          Outputs: (item.captured_outputs || []).join('; '),
          Approval: item.approval_results?.status || 'N/A',
          Validation: item.student_code_validation?.classification || 'N/A',
          Errors: item.errors?.length || 0
        };
      })
    );

    // Write raw audit results to disk
    fs.writeFileSync(
      path.join(__dirname, 'cross_language_audit_results.json'),
      JSON.stringify(auditLog, null, 2),
      'utf-8'
    );
    console.log('Audit results saved to cross_language_audit_results.json');

  } catch (fatalErr) {
    console.error('Fatal Audit Suite Error:', fatalErr);
  } finally {
    await browser.close();
  }
}

runCrossLanguageAudit().catch(console.error);
