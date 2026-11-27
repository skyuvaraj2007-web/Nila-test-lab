const puppeteer = require('puppeteer-core');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function runComprehensiveVerification() {
  console.log('====================================================');
  console.log('🚀 NILA TESTLAB — REAL BROWSER C/C++ EXECUTION AUDIT');
  console.log('====================================================\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security']
  });

  const page = await browser.newPage();
  page.on('console', (msg) => {
    const text = msg.text();
    if (!text.includes('[vite]') && !text.includes('downloadable font')) {
      console.log('  [Browser]', text);
    }
  });
  page.on('pageerror', (err) => console.error('  [PageError]', err.message));
  page.on('requestfailed', (req) => console.error('  [RequestFailed]', req.url(), req.failure()?.errorText));
  page.on('response', (res) => {
    if (res.status() >= 400) {
      console.error('  [HttpError]', res.status(), res.url());
    }
  });

  try {
    console.log('1. Loading Nila TestLab application at http://localhost:5173 ...');
    await page.goto('http://localhost:5173/#code-playground', { waitUntil: 'networkidle2' });

    // Wait for AppContext & services to load
    await page.waitForSelector('h1', { timeout: 10000 });
    console.log('   App loaded successfully.\n');

    // Test 1: Verify Language Registry via browserExecutionService
    console.log('2. Verifying Language Registry in Browser Execution Service...');
    const langCheck = await page.evaluate(async () => {
      // Import browserExecutionService directly through Vite's module loader
      const mod = await import('/src/services/browserExecutionService.js');
      const cLang = mod.BROWSER_LANGUAGES.find((l) => l.id === 'c');
      const cppLang = mod.BROWSER_LANGUAGES.find((l) => l.id === 'cpp');
      return {
        c: { status: cLang.status, version: cLang.version, engine: cLang.engine },
        cpp: { status: cppLang.status, version: cppLang.version, engine: cppLang.engine }
      };
    });
    console.log('   C Language Config:', langCheck.c);
    console.log('   C++ Language Config:', langCheck.cpp);

    if (langCheck.c.status !== 'AVAILABLE' || langCheck.cpp.status !== 'AVAILABLE') {
      throw new Error('C and C++ must be marked as AVAILABLE in browserExecutionService');
    }
    console.log('   ✅ C and C++ are marked AVAILABLE with WebAssembly engines.\n');

    // Test 2: Genuine C Compilation & Execution (User Program)
    console.log('3. Testing Genuine C Compilation & Standard Input (10 20 -> 30)...');
    const cResult = await page.evaluate(async () => {
      const mod = await import('/src/services/browserExecutionService.js');
      const cCode = `#include <stdio.h>

int main() {
    int a, b;
    scanf("%d %d", &a, &b);
    printf("%d\\n", a + b);
    return 0;
}`;
      const res = await mod.executeInBrowser({
        language: 'c',
        source_code: cCode,
        stdin: '10 20\n',
        timeout_ms: 25000
      });
      return res;
    });

    console.log('   C Execution Result:', {
      status: cResult.status,
      stdout: cResult.stdout.trim(),
      duration: `${cResult.execution_time_ms}ms`,
      exit_code: cResult.exit_code
    });

    if (cResult.status !== 'SUCCESS' || cResult.stdout.trim() !== '30') {
      throw new Error(`C test failed: expected stdout "30", got "${cResult.stdout}", stderr: "${cResult.stderr}"`);
    }
    console.log('   ✅ C Program compiled and executed: 10 + 20 = 30!\n');

    // Test 3: Genuine C++ Compilation & Execution (User Program)
    console.log('4. Testing Genuine C++ Compilation & Standard Input (15 25 -> 40)...');
    const cppResult = await page.evaluate(async () => {
      const mod = await import('/src/services/browserExecutionService.js');
      const cppCode = `#include <iostream>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    cout << a + b << endl;
    return 0;
}`;
      const res = await mod.executeInBrowser({
        language: 'cpp',
        source_code: cppCode,
        stdin: '15 25\n',
        timeout_ms: 30000
      });
      return res;
    });

    console.log('   C++ Execution Result:', {
      status: cppResult.status,
      stdout: cppResult.stdout.trim(),
      duration: `${cppResult.execution_time_ms}ms`,
      exit_code: cppResult.exit_code
    });

    if (cppResult.status !== 'SUCCESS' || cppResult.stdout.trim() !== '40') {
      throw new Error(`C++ test failed: expected stdout "40", got "${cppResult.stdout}", stderr: "${cppResult.stderr}"`);
    }
    console.log('   ✅ C++ Program compiled and executed: 15 + 25 = 40!\n');

    // Test 4: C Compilation Error Handling
    console.log('5. Testing C Compilation Error Handling (Invalid syntax)...');
    const cCompileErrResult = await page.evaluate(async () => {
      const mod = await import('/src/services/browserExecutionService.js');
      const badCode = `#include <stdio.h>
int main() {
    broken_syntax_unknown_type x = 123
    return 0;
}`;
      return await mod.executeInBrowser({
        language: 'c',
        source_code: badCode,
        stdin: '',
        timeout_ms: 20000
      });
    });

    console.log('   C Compilation Error Result:', {
      status: cCompileErrResult.status,
      exit_code: cCompileErrResult.exit_code,
      stderrSnippet: cCompileErrResult.stderr.substring(0, 100) + '...'
    });

    if (cCompileErrResult.status !== 'COMPILATION_ERROR' || !cCompileErrResult.stderr.includes('error:')) {
      throw new Error(`Expected COMPILATION_ERROR with diagnostics, got: ${JSON.stringify(cCompileErrResult)}`);
    }
    console.log('   ✅ Clang diagnostics captured with COMPILATION_ERROR!\n');

    // Test 5: C Runtime Error / Trap
    console.log('6. Testing C Runtime Error / Trap (Division by Zero)...');
    const cRuntimeErrResult = await page.evaluate(async () => {
      const mod = await import('/src/services/browserExecutionService.js');
      const trapCode = `#include <stdio.h>
int main() {
    volatile int a = 10;
    volatile int b = 0;
    volatile int c = a / b;
    printf("%d\\n", c);
    return 0;
}`;
      return await mod.executeInBrowser({
        language: 'c',
        source_code: trapCode,
        stdin: '',
        timeout_ms: 20000
      });
    });

    console.log('   C Runtime Error Result:', {
      status: cRuntimeErrResult.status,
      exit_code: cRuntimeErrResult.exit_code,
      error_message: cRuntimeErrResult.error_message
    });

    if (cRuntimeErrResult.status !== 'RUNTIME_ERROR') {
      throw new Error(`Expected RUNTIME_ERROR, got: ${JSON.stringify(cRuntimeErrResult)}`);
    }
    console.log('   ✅ Runtime WebAssembly trap caught as RUNTIME_ERROR!\n');

    // Test 6: Timeout Watchdog
    console.log('7. Testing Timeout Watchdog (Infinite Loop in C)...');
    const cTimeoutResult = await page.evaluate(async () => {
      const mod = await import('/src/services/browserExecutionService.js');
      const loopCode = `#include <stdio.h>
int main() {
    volatile int x = 0;
    while(1) {
        x++;
    }
    return 0;
}`;
      return await mod.executeInBrowser({
        language: 'c',
        source_code: loopCode,
        stdin: '',
        timeout_ms: 5000 // 5s timeout
      });
    });

    console.log('   C Timeout Result:', {
      status: cTimeoutResult.status,
      exit_code: cTimeoutResult.exit_code,
      duration: `${cTimeoutResult.execution_time_ms}ms`
    });

    if (cTimeoutResult.status !== 'TIME_LIMIT_EXCEEDED') {
      throw new Error(`Expected TIME_LIMIT_EXCEEDED, got: ${JSON.stringify(cTimeoutResult)}`);
    }
    console.log('   ✅ Infinite loop safely terminated with TIME_LIMIT_EXCEEDED!\n');

    // Test 7: Test Suite Execution (Multi-case evaluation)
    console.log('8. Testing Full Test Suite Execution for C (Compile Once, Run Vectors)...');
    const cSuiteResult = await page.evaluate(async () => {
      const mod = await import('/src/services/browserExecutionService.js');
      const solutionCode = `#include <stdio.h>
int main() {
    int a, b;
    if (scanf("%d %d", &a, &b) == 2) {
        printf("%d\\n", a + b);
    }
    return 0;
}`;
      const testCases = [
        { id: 'tc-1', input: '10 20', expected_output: '30' },
        { id: 'tc-2', input: '50 25', expected_output: '75' },
        { id: 'tc-3', input: '100 -40', expected_output: '60' },
        { id: 'tc-4', input: '7 8', expected_output: '999' } // Intentional wrong answer
      ];

      return await mod.executeTestSuiteInBrowser({
        language: 'c',
        source_code: solutionCode,
        test_cases: testCases,
        timeout_per_case_ms: 3000
      });
    });

    console.log('   C Test Suite Result:', {
      language: cSuiteResult.language,
      overall_status: cSuiteResult.overall_status,
      total: cSuiteResult.total,
      passed: cSuiteResult.passed,
      failed: cSuiteResult.failed,
      duration: `${cSuiteResult.duration_ms}ms`
    });
    console.log('   Case Results:', cSuiteResult.results.map((r) => `${r.id}: ${r.status} (actual: ${r.actual_output}, expected: ${r.expected_output})`));

    if (cSuiteResult.passed !== 3 || cSuiteResult.failed !== 1 || cSuiteResult.overall_status !== 'WRONG_ANSWER') {
      throw new Error(`Test suite evaluation incorrect: passed=${cSuiteResult.passed}, failed=${cSuiteResult.failed}`);
    }
    console.log('   ✅ Test Suite evaluated vectors accurately (3 PASS, 1 FAIL) without faking!\n');

    // Test 8: Verify Python, JavaScript, TypeScript, SQL are still fully operational
    console.log('9. Regression Testing: Verifying Python, JS, TS, and SQL runtimes...');
    const regressionResults = await page.evaluate(async () => {
      const mod = await import('/src/services/browserExecutionService.js');
      const py = await mod.executeInBrowser({
        language: 'python',
        source_code: 'import sys\na, b = map(int, sys.stdin.read().split())\nprint(a * b)',
        stdin: '6 7\n'
      });
      const js = await mod.executeInBrowser({
        language: 'javascript',
        source_code: 'const [a, b] = stdin.trim().split(/\\s+/).map(Number); console.log(a * b);',
        stdin: '7 8\n'
      });
      const ts = await mod.executeInBrowser({
        language: 'typescript',
        source_code: 'const [a, b]: number[] = stdin.trim().split(/\\s+/).map(Number); console.log(a * b);',
        stdin: '8 9\n'
      });
      const sql = await mod.executeInBrowser({
        language: 'sql',
        source_code: 'CREATE TABLE t (v INT); INSERT INTO t VALUES (42); SELECT v FROM t;'
      });
      return { py, js, ts, sql };
    });

    console.log('   Python output (6 * 7):', regressionResults.py.stdout.trim());
    console.log('   JavaScript output (7 * 8):', regressionResults.js.stdout.trim());
    console.log('   TypeScript output (8 * 9):', regressionResults.ts.stdout.trim());
    console.log('   SQL output (SELECT 42):', regressionResults.sql.stdout.replace(/\n/g, ' '));

    if (
      regressionResults.py.stdout.trim() !== '42' ||
      regressionResults.js.stdout.trim() !== '56' ||
      regressionResults.ts.stdout.trim() !== '72' ||
      !regressionResults.sql.stdout.includes('42')
    ) {
      throw new Error('Regression detected in existing browser runtimes!');
    }
    console.log('   ✅ Python, JavaScript, TypeScript, and SQL runtimes remain 100% operational!\n');

    console.log('====================================================');
    console.log('🎉 ALL AUDIT CHECKS PASSED WITH 100% AUTHENTIC RESULTS');
    console.log('====================================================');

  } catch (err) {
    console.error('\n❌ Verification Failed:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

runComprehensiveVerification();
