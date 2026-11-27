const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  console.log('================================================================');
  console.log('   NILA TESTLAB AI — 5-LANGUAGE FULL ACCEPTANCE AUDIT SUITE    ');
  console.log('================================================================\n');

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  page.setDefaultTimeout(60000);

  // Monitor logs
  page.on('console', msg => {
    const text = msg.text();
    if (text.includes('Error') || text.includes('failed') || text.includes('yowasp-llvm')) {
      // console.log(`   [Browser]: ${text.slice(0, 100)}`);
    }
  });

  await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle0', timeout: 35000 });

  const auditReport = {
    languages: {},
    error_modes: {},
    summary: { total_tests: 0, passed_tests: 0, failed_tests: 0 }
  };

  function record(lang, name, passed, details = '') {
    if (!auditReport.languages[lang]) auditReport.languages[lang] = [];
    auditReport.languages[lang].push({ name, passed, details });
    auditReport.summary.total_tests++;
    if (passed) auditReport.summary.passed_tests++;
    else auditReport.summary.failed_tests++;
    console.log(`[${passed ? 'PASS ✓' : 'FAIL ✗'}] ${lang.toUpperCase()} - ${name}: ${details}`);
  }

  // =========================================================================
  // 1. PYTHON 3 (Pyodide WebAssembly)
  // =========================================================================
  console.log('\n==============================================================');
  console.log('LANGUAGE 1/5: PYTHON 3 (Pyodide WASM)');
  console.log('==============================================================');

  // Problem 1: Factorial
  const pyFactorial = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'python',
      source_code: `
import math
n = int(input().strip())
print(math.factorial(n))
      `,
      test_cases: [
        { id: 'PY-FAC-1', category: 'Basic', input: '5' },
        { id: 'PY-FAC-2', category: 'Boundary', input: '1' },
        { id: 'PY-FAC-3', category: 'Normal', input: '6' }
      ]
    });
  });
  const pyFacPass = pyFactorial.ok &&
    pyFactorial.results[0].proposed_output === '120' &&
    pyFactorial.results[1].proposed_output === '1' &&
    pyFactorial.results[2].proposed_output === '720';
  record('python', 'Problem 1: Factorial', pyFacPass, `Captured: [${pyFactorial.results.map(r => r.proposed_output).join(', ')}]`);

  // Problem 2: Count Even Numbers (two-line input contract)
  const pyEven = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'python',
      source_code: `
n = int(input().strip())
arr = [int(x) for x in input().strip().split()]
print(sum(1 for x in arr if x % 2 == 0))
      `,
      test_cases: [
        { id: 'PY-EVN-1', category: 'Basic', input: '5\n1 2 3 4 5' },
        { id: 'PY-EVN-2', category: 'Boundary', input: '4\n2 4 6 8' },
        { id: 'PY-EVN-3', category: 'Edge', input: '3\n1 3 5' }
      ]
    });
  });
  const pyEvnPass = pyEven.ok &&
    pyEven.results[0].proposed_output === '2' &&
    pyEven.results[1].proposed_output === '4' &&
    pyEven.results[2].proposed_output === '0';
  record('python', 'Problem 2: Count Even Numbers', pyEvnPass, `Captured: [${pyEven.results.map(r => r.proposed_output).join(', ')}]`);

  // Python Error Modes
  const pyCompErr = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'python',
      source_code: `def broken_func(`,
      test_cases: [{ id: 'PY-ERR-1', input: '5' }]
    });
  });
  record('python', 'Error Mode: Compilation / Syntax Error', pyCompErr.overall_status === 'COMPILATION_ERROR', `Status: ${pyCompErr.overall_status}`);

  const pyRuntimeErr = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'python',
      source_code: `print(1 / 0)`,
      test_cases: [{ id: 'PY-ERR-2', input: '5' }]
    });
  });
  record('python', 'Error Mode: Runtime Error', pyRuntimeErr.results[0].status === 'RUNTIME_ERROR', `Status: ${pyRuntimeErr.results[0].status}`);

  const pyEmpty = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'python',
      source_code: `pass`,
      test_cases: [{ id: 'PY-ERR-3', input: '5' }]
    });
  });
  record('python', 'Error Mode: Empty Output Trapped', pyEmpty.results[0].status === 'EMPTY_OUTPUT', `Status: ${pyEmpty.results[0].status}`);

  // =========================================================================
  // 2. JAVASCRIPT (Sandboxed Web Worker)
  // =========================================================================
  console.log('\n==============================================================');
  console.log('LANGUAGE 2/5: JAVASCRIPT (Dedicated Web Worker)');
  console.log('==============================================================');

  // Problem 1: Array Sum
  const jsArraySum = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'javascript',
      source_code: `
        const raw = typeof stdin !== 'undefined' ? stdin : '';
        const nums = raw.trim().split(/\\s+/).map(Number).filter(n => !isNaN(n));
        console.log(nums.reduce((a, b) => a + b, 0));
      `,
      test_cases: [
        { id: 'JS-SUM-1', category: 'Basic', input: '1 2 3 4 5' },
        { id: 'JS-SUM-2', category: 'Boundary', input: '100 -50 25' }
      ]
    });
  });
  const jsSumPass = jsArraySum.ok &&
    jsArraySum.results[0].proposed_output === '15' &&
    jsArraySum.results[1].proposed_output === '75';
  record('javascript', 'Problem 1: Array Sum', jsSumPass, `Captured: [${jsArraySum.results.map(r => r.proposed_output).join(', ')}]`);

  // Problem 2: Reverse String
  const jsReverse = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'javascript',
      source_code: `
        const raw = typeof stdin !== 'undefined' ? stdin.trim() : '';
        console.log(raw.split('').reverse().join(''));
      `,
      test_cases: [
        { id: 'JS-REV-1', category: 'Basic', input: 'hello' },
        { id: 'JS-REV-2', category: 'Edge', input: 'racecar' }
      ]
    });
  });
  const jsRevPass = jsReverse.ok &&
    jsReverse.results[0].proposed_output === 'olleh' &&
    jsReverse.results[1].proposed_output === 'racecar';
  record('javascript', 'Problem 2: Reverse String', jsRevPass, `Captured: [${jsReverse.results.map(r => r.proposed_output).join(', ')}]`);

  // JS Error Modes
  const jsRuntimeErr = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'javascript',
      source_code: `throw new Error('Explicit JS test failure');`,
      test_cases: [{ id: 'JS-ERR-1', input: 'test' }]
    });
  });
  record('javascript', 'Error Mode: Runtime Exception', jsRuntimeErr.results[0].status === 'RUNTIME_ERROR', `Status: ${jsRuntimeErr.results[0].status}`);

  const jsEmpty = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'javascript',
      source_code: `// no output`,
      test_cases: [{ id: 'JS-ERR-2', input: 'test' }]
    });
  });
  record('javascript', 'Error Mode: Empty Output Trapped', jsEmpty.results[0].status === 'EMPTY_OUTPUT', `Status: ${jsEmpty.results[0].status}`);

  // =========================================================================
  // 3. C (YoWASP Clang WebAssembly)
  // =========================================================================
  console.log('\n==============================================================');
  console.log('LANGUAGE 3/5: C (YoWASP Clang WASM)');
  console.log('==============================================================');

  // Problem 1: Factorial in C
  const cFactorial = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'c',
      source_code: `
#include <stdio.h>
int main() {
    int n;
    if (scanf("%d", &n) == 1) {
        long long f = 1;
        for (int i = 1; i <= n; i++) f *= i;
        printf("%lld\\n", f);
    }
    return 0;
}
      `,
      test_cases: [
        { id: 'C-FAC-1', category: 'Basic', input: '5\n' },
        { id: 'C-FAC-2', category: 'Boundary', input: '6\n' }
      ]
    });
  });
  const cFacPass = cFactorial.ok &&
    cFactorial.results[0].proposed_output === '120' &&
    cFactorial.results[1].proposed_output === '720';
  record('c', 'Problem 1: Factorial', cFacPass, `Captured: [${cFactorial.results.map(r => r.proposed_output).join(', ')}]`);

  // Problem 2: Array Sum in C
  const cArraySum = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'c',
      source_code: `
#include <stdio.h>
int main() {
    int val, sum = 0;
    while (scanf("%d", &val) == 1) {
        sum += val;
    }
    printf("%d\\n", sum);
    return 0;
}
      `,
      test_cases: [
        { id: 'C-SUM-1', category: 'Basic', input: '10 20 30\n' },
        { id: 'C-SUM-2', category: 'Edge', input: '5 -5 100\n' }
      ]
    });
  });
  const cSumPass = cArraySum.ok &&
    cArraySum.results[0].proposed_output === '60' &&
    cArraySum.results[1].proposed_output === '100';
  record('c', 'Problem 2: Array Sum', cSumPass, `Captured: [${cArraySum.results.map(r => r.proposed_output).join(', ')}]`);

  // C Error Modes
  const cCompErr = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'c',
      source_code: `int main() { invalid_c_syntax }`,
      test_cases: [{ id: 'C-ERR-1', input: '10' }]
    });
  });
  record('c', 'Error Mode: Compilation Error', cCompErr.overall_status === 'COMPILATION_ERROR', `Status: ${cCompErr.overall_status}`);

  const cEmpty = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'c',
      source_code: `int main() { return 0; }`,
      test_cases: [{ id: 'C-ERR-2', input: '10' }]
    });
  });
  record('c', 'Error Mode: Empty Output Trapped', cEmpty.results[0].status === 'EMPTY_OUTPUT', `Status: ${cEmpty.results[0].status}`);

  // =========================================================================
  // 4. C++ (YoWASP Clang++ WebAssembly)
  // =========================================================================
  console.log('\n==============================================================');
  console.log('LANGUAGE 4/5: C++ (YoWASP Clang++ WASM)');
  console.log('==============================================================');

  // Problem 1: Reverse String in C++
  const cppReverse = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'cpp',
      source_code: `
#include <iostream>
#include <string>
#include <algorithm>
using namespace std;
int main() {
    string s;
    if (cin >> s) {
        reverse(s.begin(), s.end());
        cout << s << endl;
    }
    return 0;
}
      `,
      test_cases: [
        { id: 'CPP-REV-1', category: 'Basic', input: 'world\n' },
        { id: 'CPP-REV-2', category: 'Boundary', input: 'developer\n' }
      ]
    });
  });
  const cppRevPass = cppReverse.ok &&
    cppReverse.results[0].proposed_output === 'dlrow' &&
    cppReverse.results[1].proposed_output === 'repoleved';
  record('cpp', 'Problem 1: Reverse String', cppRevPass, `Captured: [${cppReverse.results.map(r => r.proposed_output).join(', ')}]`);

  // Problem 2: Max Element in C++
  const cppMax = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'cpp',
      source_code: `
#include <iostream>
using namespace std;
int main() {
    int val, mx = -999999;
    while (cin >> val) {
        if (val > mx) mx = val;
    }
    cout << mx << endl;
    return 0;
}
      `,
      test_cases: [
        { id: 'CPP-MAX-1', category: 'Basic', input: '10 50 30 20 40\n' },
        { id: 'CPP-MAX-2', category: 'Edge', input: '-10 -5 -20 -1\n' }
      ]
    });
  });
  const cppMaxPass = cppMax.ok &&
    cppMax.results[0].proposed_output === '50' &&
    cppMax.results[1].proposed_output === '-1';
  record('cpp', 'Problem 2: Find Largest Element', cppMaxPass, `Captured: [${cppMax.results.map(r => r.proposed_output).join(', ')}]`);

  // C++ Error Modes
  const cppCompErr = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'cpp',
      source_code: `int main() { broken cpp << }`,
      test_cases: [{ id: 'CPP-ERR-1', input: '1' }]
    });
  });
  record('cpp', 'Error Mode: Compilation Error', cppCompErr.overall_status === 'COMPILATION_ERROR', `Status: ${cppCompErr.overall_status}`);

  const cppEmpty = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'cpp',
      source_code: `int main() { return 0; }`,
      test_cases: [{ id: 'CPP-ERR-2', input: '1' }]
    });
  });
  record('cpp', 'Error Mode: Empty Output Trapped', cppEmpty.results[0].status === 'EMPTY_OUTPUT', `Status: ${cppEmpty.results[0].status}`);

  // =========================================================================
  // 5. JAVA (OpenJDK + TeaVM WebAssembly)
  // =========================================================================
  console.log('\n==============================================================');
  console.log('LANGUAGE 5/5: JAVA (TeaVM WASM)');
  console.log('==============================================================');

  // Problem 1: Factorial in Java
  const javaFactorial = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'java',
      source_code: `
import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            long f = 1;
            for (int i = 1; i <= n; i++) f *= i;
            System.out.println(f);
        }
        sc.close();
    }
}
      `,
      test_cases: [
        { id: 'JAVA-FAC-1', category: 'Basic', input: '5\n' },
        { id: 'JAVA-FAC-2', category: 'Boundary', input: '4\n' }
      ]
    });
  });
  const javaFacPass = javaFactorial.ok &&
    javaFactorial.results[0].proposed_output === '120' &&
    javaFactorial.results[1].proposed_output === '24';
  record('java', 'Problem 1: Factorial', javaFacPass, `Captured: [${javaFactorial.results.map(r => r.proposed_output).join(', ')}]`);

  // Problem 2: Array Sum in Java
  const javaArraySum = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'java',
      source_code: `
import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int sum = 0;
        while (sc.hasNextInt()) {
            sum += sc.nextInt();
        }
        System.out.println(sum);
        sc.close();
    }
}
      `,
      test_cases: [
        { id: 'JAVA-SUM-1', category: 'Basic', input: '10 20 30 40\n' },
        { id: 'JAVA-SUM-2', category: 'Edge', input: '100 -50 25\n' }
      ]
    });
  });
  const javaSumPass = javaArraySum.ok &&
    javaArraySum.results[0].proposed_output === '100' &&
    javaArraySum.results[1].proposed_output === '75';
  record('java', 'Problem 2: Array Sum', javaSumPass, `Captured: [${javaArraySum.results.map(r => r.proposed_output).join(', ')}]`);

  // Java Error Modes
  const javaCompErr = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'java',
      source_code: `public class Main { broken java syntax }`,
      test_cases: [{ id: 'JAVA-ERR-1', input: '5' }]
    });
  });
  record('java', 'Error Mode: Compilation Error', javaCompErr.overall_status === 'COMPILATION_ERROR' || javaCompErr.results[0].status === 'COMPILATION_ERROR', `Status: ${javaCompErr.overall_status}`);

  const javaEmpty = await page.evaluate(async () => {
    return await window.__nila_browser_exec__.executeReferenceSolution({
      language: 'java',
      source_code: `public class Main { public static void main(String[] args) {} }`,
      test_cases: [{ id: 'JAVA-ERR-2', input: '5' }]
    });
  });
  record('java', 'Error Mode: Empty Output Trapped', javaEmpty.results[0].status === 'EMPTY_OUTPUT', `Status: ${javaEmpty.results[0].status}`);

  await browser.close();

  // Summary
  console.log('\n==============================================================');
  console.log(`ACCEPTANCE AUDIT SUMMARY: ${auditReport.summary.passed_tests} / ${auditReport.summary.total_tests} PASSED`);
  console.log('==============================================================\n');

  fs.writeFileSync(path.join(__dirname, 'acceptance_results.json'), JSON.stringify(auditReport, null, 2));

  process.exit(auditReport.summary.failed_tests === 0 ? 0 : 1);
})();
