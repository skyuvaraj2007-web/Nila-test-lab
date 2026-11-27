const path = require('path');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

async function verifyAll7Languages() {
  console.log('================================================================');
  console.log('NILA TESTLAB AI — ALL 7 LANGUAGES COMPILATION & EXECUTION SUITE');
  console.log('================================================================\n');

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-features=SharedArrayBuffer']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 900 });

  let passedTests = 0;
  let totalTests = 0;

  function report(name, ok, detail = '') {
    totalTests++;
    if (ok) {
      passedTests++;
      console.log(`[PASS] ${name}`);
      if (detail) console.log(`       ${detail}`);
    } else {
      console.error(`[FAIL] ${name}`);
      if (detail) console.error(`       ${detail}`);
    }
  }

  try {
    console.log('STEP 1: Connecting to http://localhost:5173...');
    await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise(r => setTimeout(r, 2000));

    // 1. Check UI Language Dropdown on Dashboard
    const EXPECTED_7 = ['python', 'javascript', 'typescript', 'sql', 'c', 'cpp', 'java'];
    const REMOVED_11 = ['go', 'rust', 'csharp', 'php', 'ruby', 'kotlin', 'swift', 'dart', 'r', 'scala', 'perl'];

    const dashLangs = await page.evaluate(() => {
      const select = document.querySelector('select');
      return select ? Array.from(select.options).map(o => o.value.toLowerCase()) : [];
    });
    const dashExact7 = dashLangs.length === 7 && EXPECTED_7.every(l => dashLangs.includes(l)) && !REMOVED_11.some(l => dashLangs.includes(l));
    report('Dashboard contains EXACTLY 7 languages', dashExact7, `Found: ${dashLangs.join(', ')}`);

    // 2. Check UI About Page Status Table
    await page.goto('http://localhost:5173/#about', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1000));
    const aboutData = await page.evaluate(() => {
      const rows = document.querySelectorAll('table tbody tr');
      return Array.from(rows).map(r => {
        const cols = r.querySelectorAll('td');
        return {
          lang: cols[0]?.querySelector('.font-semibold')?.textContent?.trim() || cols[0]?.textContent?.trim(),
          status: cols[1]?.textContent?.trim()
        };
      });
    });
    console.log('\nUI Language Status Table in About Page:');
    console.table(aboutData);

    const all7Available = aboutData.length === 7 && aboutData.every(d => d.status.includes('Available') && !d.status.includes('Not'));
    report('All 7 languages marked AVAILABLE in About Page status table', all7Available, `Count = ${aboutData.length}/7`);

    // 3. Test In-Browser Execution of All 7 Languages
    console.log('\nSTEP 2: Executing Live In-Browser WebAssembly/Worker Tests...');

    const execResults = await page.evaluate(async () => {
      const svc = await import('/src/services/browserExecutionService.js');
      const r = {};

      // 1. Python
      try {
        const py = await svc.executeInBrowser({
          language: 'python',
          source_code: 'import sys\nraw = sys.stdin.read().strip()\na, b = map(int, raw.split())\nprint(a + b)\n',
          stdin: '10 20'
        });
        r.python = { stdout: py.stdout?.trim(), ok: py.status === 'SUCCESS' && py.stdout?.trim() === '30' };
      } catch (e) { r.python = { error: e.message }; }

      // 2. JavaScript
      try {
        const js = await svc.executeInBrowser({
          language: 'javascript',
          source_code: 'const parts = (stdin || "10 20").trim().split(" ").map(Number);\nconsole.log(parts[0] + parts[1]);\n',
          stdin: '10 20'
        });
        r.javascript = { stdout: js.stdout?.trim(), ok: js.status === 'SUCCESS' && js.stdout?.trim() === '30' };
      } catch (e) { r.javascript = { error: e.message }; }

      // 3. TypeScript
      try {
        const ts = await svc.executeInBrowser({
          language: 'typescript',
          source_code: 'const nums: number[] = (stdin || "10 20").trim().split(" ").map(Number);\nconst sum: number = nums[0] + nums[1];\nconsole.log(sum);\n',
          stdin: '10 20'
        });
        r.typescript = { stdout: ts.stdout?.trim(), ok: ts.status === 'SUCCESS' && ts.stdout?.trim() === '30' };
      } catch (e) { r.typescript = { error: e.message }; }

      // 4. SQL
      try {
        const sql = await svc.executeInBrowser({
          language: 'sql',
          source_code: 'CREATE TABLE t (a INT, b INT);\nINSERT INTO t VALUES (10, 20);\nSELECT a + b AS sum_ab FROM t;'
        });
        r.sql = { stdout: sql.stdout?.trim(), ok: sql.status === 'SUCCESS' && sql.stdout?.includes('30') };
      } catch (e) { r.sql = { error: e.message }; }

      // 5. C
      try {
        const c = await svc.executeInBrowser({
          language: 'c',
          source_code: '#include <stdio.h>\nint main() {\n    int a, b;\n    if (scanf("%d %d", &a, &b) == 2) {\n        printf("%d\\n", a + b);\n    }\n    return 0;\n}\n',
          stdin: '10 20'
        });
        r.c = { stdout: c.stdout?.trim(), ok: c.status === 'SUCCESS' && c.stdout?.trim() === '30' };
      } catch (e) { r.c = { error: e.message }; }

      // 6. C++
      try {
        const cpp = await svc.executeInBrowser({
          language: 'cpp',
          source_code: '#include <iostream>\nusing namespace std;\nint main() {\n    int a, b;\n    if (cin >> a >> b) {\n        cout << a + b << endl;\n    }\n    return 0;\n}\n',
          stdin: '15 25'
        });
        r.cpp = { stdout: cpp.stdout?.trim(), ok: cpp.status === 'SUCCESS' && cpp.stdout?.trim() === '40' };
      } catch (e) { r.cpp = { error: e.message }; }

      // 7. Java (Valid Program via OpenJDK javac + TeaVM WebAssembly)
      try {
        const java = await svc.executeInBrowser({
          language: 'java',
          source_code: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        System.out.println(a + b);
        sc.close();
    }
}`,
          stdin: '20 30\n'
        });
        r.java = {
          stdout: java.stdout?.trim(),
          status: java.status,
          ok: java.status === 'SUCCESS' && java.stdout?.trim() === '50'
        };
      } catch (e) { r.java = { error: e.message }; }

      // 8. Java Test Suite (Multiple Test Cases)
      try {
        const javaSuite = await svc.executeTestSuiteInBrowser({
          language: 'java',
          source_code: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int a = sc.nextInt();
            int b = sc.nextInt();
            System.out.println(a + b);
        }
    }
}`,
          test_cases: [
            { id: 1, category: 'Basic', input: '10 20', expected_output: '30' },
            { id: 2, category: 'Boundary', input: '0 0', expected_output: '0' },
            { id: 3, category: 'Edge', input: '-5 15', expected_output: '10' }
          ]
        });
        r.java_suite = {
          passed: javaSuite.passed,
          total: javaSuite.total,
          ok: javaSuite.overall_status === 'PASS' && javaSuite.passed === 3
        };
      } catch (e) { r.java_suite = { error: e.message }; }

      // 9. Java Negative: Syntax Error
      try {
        const javaSyntax = await svc.executeInBrowser({
          language: 'java',
          source_code: `public class Main {
    public static void main(String[] args) {
        broken syntax here;
    }
}`
        });
        r.java_syntax = {
          status: javaSyntax.status,
          isCaptured: javaSyntax.status === 'COMPILATION_ERROR'
        };
      } catch (e) { r.java_syntax = { error: e.message }; }

      // 10. Java Negative: Wrong Logic against Test Suite (Multiplication instead of addition)
      try {
        const javaWrong = await svc.executeTestSuiteInBrowser({
          language: 'java',
          source_code: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        System.out.println(a * b); // Wrong logic
    }
}`,
          test_cases: [
            { id: 1, category: 'Basic', input: '10 20', expected_output: '30' },
            { id: 2, category: 'Basic', input: '2 3', expected_output: '5' }
          ]
        });
        r.java_wrong = {
          passed: javaWrong.passed,
          failed: javaWrong.failed,
          ok: javaWrong.overall_status === 'FAIL' && javaWrong.passed === 0 && javaWrong.failed === 2
        };
      } catch (e) { r.java_wrong = { error: e.message }; }

      // 11. Java Negative: Infinite Loop Timeout Protection
      try {
        const javaLoop = await svc.executeInBrowser({
          language: 'java',
          source_code: `public class Main {
    public static void main(String[] args) {
        while(true) {}
    }
}`,
          timeout_ms: 2500
        });
        r.java_timeout = {
          status: javaLoop.status,
          ok: javaLoop.status === 'TIME_LIMIT_EXCEEDED'
        };
      } catch (e) { r.java_timeout = { error: e.message }; }

      return r;
    });

    console.log('\nExecution Results:');
    report('1. Python (Pyodide 0.26 WASM): 10 20 -> 30', execResults.python?.ok, `stdout = "${execResults.python?.stdout}"`);
    report('2. JavaScript (Web Worker): 10 20 -> 30', execResults.javascript?.ok, `stdout = "${execResults.javascript?.stdout}"`);
    report('3. TypeScript (Sucrase + Worker): 10 20 -> 30', execResults.typescript?.ok, `stdout = "${execResults.typescript?.stdout}"`);
    report('4. SQL (SQLite 3.46 WASM): 10 20 -> 30', execResults.sql?.ok, `stdout preview: ${execResults.sql?.stdout?.replace(/\n/g, ' ')}`);
    report('5. C (YoWASP Clang 22 + WASI): 10 20 -> 30', execResults.c?.ok, `stdout = "${execResults.c?.stdout}"`);
    report('6. C++ (YoWASP Clang++ 22 + WASI): 15 25 -> 40', execResults.cpp?.ok, `stdout = "${execResults.cpp?.stdout}"`);
    report('7. Java (OpenJDK javac + TeaVM WASM): 20 30 -> 50', execResults.java?.ok, `stdout = "${execResults.java?.stdout}", status = ${execResults.java?.status}`);
    report('8. Java Multi-Case Test Suite: 3/3 Cases PASS', execResults.java_suite?.ok, `Passed = ${execResults.java_suite?.passed}/${execResults.java_suite?.total}`);
    report('9. Java Syntax Error: Captured as COMPILATION_ERROR', execResults.java_syntax?.isCaptured, `status = ${execResults.java_syntax?.status}`);
    report('10. Java Wrong Logic: Correctly FAILS test cases', execResults.java_wrong?.ok, `Passed = ${execResults.java_wrong?.passed}, Failed = ${execResults.java_wrong?.failed}`);
    report('11. Java Timeout Watchdog: Infinite loop safely terminates', execResults.java_timeout?.ok, `status = ${execResults.java_timeout?.status}`);

    console.log('\n================================================================');
    console.log(`FINAL VERIFICATION RESULT: ${passedTests} / ${totalTests} TESTS PASSED`);
    console.log('================================================================\n');

  } catch (err) {
    console.error('Fatal error in verification:', err);
  } finally {
    await browser.close();
  }
}

verifyAll7Languages().catch(console.error);

