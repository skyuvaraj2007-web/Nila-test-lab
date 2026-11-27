const path = require('path');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

async function auditOfflineScenarios() {
  console.log('================================================================');
  console.log('NILA TESTLAB AI — OFFLINE & ASSET INDEPENDENCE AUDIT');
  console.log('================================================================\n');

  // ==========================================================================
  // TEST 1: Fresh browser, EXTERNAL internet blocked (Zero external requests)
  // Can Java execute on the very first try when external internet is blocked?
  // ==========================================================================
  console.log('--- TEST 1: First-ever Java execution with EXTERNAL internet blocked ---');
  {
    const browser = await puppeteer.launch({
      headless: true,
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    const externalBlocked = [];
    const internalRequests = [];

    await page.setRequestInterception(true);
    page.on('request', req => {
      try {
        const url = new URL(req.url());
        if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
          internalRequests.push(url.pathname);
          req.continue();
        } else {
          externalBlocked.push(req.url());
          req.abort(); // Block all external traffic
        }
      } catch (_) {
        req.continue();
      }
    });

    await page.goto('http://localhost:5173/#code-playground', { waitUntil: 'networkidle2' });

    // Execute Java on the very first try (no pre-warming, fresh page)
    const firstRunResult = await page.evaluate(async () => {
      const svc = await import('/src/services/browserExecutionService.js');
      const code = `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        System.out.println(a + b);
        sc.close();
    }
}`;
      return await svc.executeInBrowser({
        language: 'java',
        source_code: code,
        stdin: '20 30\n'
      });
    });

    console.log('Result 1 (First-ever run with external internet blocked):');
    console.log('  Status:', firstRunResult.status);
    console.log('  Stdout:', JSON.stringify(firstRunResult.stdout));
    console.log('  Stderr:', JSON.stringify(firstRunResult.stderr));
    console.log('  Exit code:', firstRunResult.exit_code);
    console.log('  Internal requests made to localhost:', internalRequests.length);
    console.log('  External requests attempted & blocked:', externalBlocked.length);
    if (externalBlocked.length > 0) {
      console.log('  Blocked external URLs:', externalBlocked);
    }

    await browser.close();
  }

  // ==========================================================================
  // TEST 2: Complete CDP Network Offline Emulation (Even localhost cut off)
  // BEFORE assets are loaded vs AFTER assets are loaded
  // ==========================================================================
  console.log('\n--- TEST 2A: CDP Offline Mode BEFORE any Java assets are loaded ---');
  {
    const browser = await puppeteer.launch({
      headless: true,
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    // Load page HTML/JS
    await page.goto('http://localhost:5173/#code-playground', { waitUntil: 'networkidle2' });

    // Now enable CDP complete offline mode BEFORE Java assets (/java-wasm/) are fetched
    const cdp = await page.target().createCDPSession();
    await cdp.send('Network.emulateNetworkConditions', {
      offline: true,
      latency: 0,
      downloadThroughput: 0,
      uploadThroughput: 0
    });

    const runBeforeAssets = await page.evaluate(async () => {
      const svc = await import('/src/services/browserExecutionService.js');
      try {
        return await svc.executeInBrowser({
          language: 'java',
          source_code: 'public class Main { public static void main(String[] args) { System.out.println(1); } }'
        });
      } catch (e) {
        return { error: e.message };
      }
    });

    console.log('Result 2A (Run when CDP offline before /java-wasm/ assets loaded):');
    console.log('  Status:', runBeforeAssets.status);
    console.log('  Stderr:', runBeforeAssets.stderr || runBeforeAssets.error);

    await browser.close();
  }

  console.log('\n--- TEST 2B: CDP Offline Mode AFTER Java assets are loaded from localhost ---');
  {
    const browser = await puppeteer.launch({
      headless: true,
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.goto('http://localhost:5173/#code-playground', { waitUntil: 'networkidle2' });

    // First load Java assets while localhost is connected
    const loadAssets = await page.evaluate(async () => {
      const svc = await import('/src/services/browserExecutionService.js');
      return await svc.executeInBrowser({
        language: 'java',
        source_code: 'public class Main { public static void main(String[] args) { System.out.println("assets loaded"); } }'
      });
    });
    console.log('Asset Loading Run:', loadAssets.status, loadAssets.stdout?.trim());

    // Now enable complete CDP offline mode (disconnecting all network)
    const cdp = await page.target().createCDPSession();
    await cdp.send('Network.emulateNetworkConditions', {
      offline: true,
      latency: 0,
      downloadThroughput: 0,
      uploadThroughput: 0
    });

    // Execute Java while CDP offline
    const runAfterAssets = await page.evaluate(async () => {
      const svc = await import('/src/services/browserExecutionService.js');
      return await svc.executeInBrowser({
        language: 'java',
        source_code: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println(sc.nextInt() * sc.nextInt());
    }
}`,
        stdin: '6 7\n'
      });
    });

    console.log('Result 2B (Run when CDP offline AFTER /java-wasm/ assets loaded):');
    console.log('  Status:', runAfterAssets.status);
    console.log('  Stdout:', JSON.stringify(runAfterAssets.stdout));
    console.log('  Stderr:', JSON.stringify(runAfterAssets.stderr));

    await browser.close();
  }

  // ==========================================================================
  // TEST 3: Multiple Java executions in the same session
  // ==========================================================================
  console.log('\n--- TEST 3: Multiple Java executions in the same session ---');
  {
    const browser = await puppeteer.launch({
      headless: true,
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.goto('http://localhost:5173/#code-playground', { waitUntil: 'networkidle2' });

    const multiResults = await page.evaluate(async () => {
      const svc = await import('/src/services/browserExecutionService.js');
      const runs = [];

      // Run 1: Scanner addition
      const r1 = await svc.executeInBrowser({
        language: 'java',
        source_code: 'import java.util.Scanner;\npublic class Main { public static void main(String[] args) { Scanner sc = new Scanner(System.in); System.out.println(sc.nextInt() + sc.nextInt()); } }',
        stdin: '10 20\n'
      });
      runs.push({ id: 1, stdout: r1.stdout?.trim(), status: r1.status, ms: r1.execution_time_ms });

      // Run 2: Custom class name Solution
      const r2 = await svc.executeInBrowser({
        language: 'java',
        source_code: 'public class Solution { public static void main(String[] args) { System.out.println(42 * 2); } }'
      });
      runs.push({ id: 2, stdout: r2.stdout?.trim(), status: r2.status, ms: r2.execution_time_ms });

      // Run 3: Loop / calculation
      const r3 = await svc.executeInBrowser({
        language: 'java',
        source_code: 'public class Main { public static void main(String[] args) { int s = 0; for(int i=1;i<=10;i++) s+=i; System.out.println(s); } }'
      });
      runs.push({ id: 3, stdout: r3.stdout?.trim(), status: r3.status, ms: r3.execution_time_ms });

      // Run 4: Syntax error (should report error and not crash runtime)
      const r4 = await svc.executeInBrowser({
        language: 'java',
        source_code: 'public class Main { public static void main(String[] args) { int x = ; } }'
      });
      runs.push({ id: 4, status: r4.status, error: r4.stderr || r4.error_message, ms: r4.execution_time_ms });

      // Run 5: Subsequent valid run after error (runtime must recover cleanly)
      const r5 = await svc.executeInBrowser({
        language: 'java',
        source_code: 'public class Main { public static void main(String[] args) { System.out.println("Recovered successfully"); } }'
      });
      runs.push({ id: 5, stdout: r5.stdout?.trim(), status: r5.status, ms: r5.execution_time_ms });

      return runs;
    });

    console.log('Result 3 (5 consecutive executions in same session):');
    console.table(multiResults);

    await browser.close();
  }

  // ==========================================================================
  // TEST 4: Verification of All Seven Languages
  // ==========================================================================
  console.log('\n--- TEST 4: Verification of All Seven Languages ---');
  {
    const browser = await puppeteer.launch({
      headless: true,
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.goto('http://localhost:5173/#code-playground', { waitUntil: 'networkidle2' });

    const allSeven = await page.evaluate(async () => {
      const svc = await import('/src/services/browserExecutionService.js');
      const res = {};

      // 1. Python
      const py = await svc.executeInBrowser({ language: 'python', source_code: 'print(10 + 20)' });
      res.python = { stdout: py.stdout?.trim(), ok: py.stdout?.trim() === '30' };

      // 2. JavaScript
      const js = await svc.executeInBrowser({ language: 'javascript', source_code: 'console.log(10 + 20);' });
      res.javascript = { stdout: js.stdout?.trim(), ok: js.stdout?.trim() === '30' };

      // 3. TypeScript
      const ts = await svc.executeInBrowser({ language: 'typescript', source_code: 'const a: number = 10; const b: number = 20; console.log(a + b);' });
      res.typescript = { stdout: ts.stdout?.trim(), ok: ts.stdout?.trim() === '30' };

      // 4. SQL
      const sql = await svc.executeInBrowser({ language: 'sql', source_code: 'CREATE TABLE t (x INT); INSERT INTO t VALUES (30); SELECT x FROM t;' });
      res.sql = { stdout: sql.stdout?.trim(), ok: sql.stdout?.includes('30') };

      // 5. C
      const c = await svc.executeInBrowser({ language: 'c', source_code: '#include <stdio.h>\nint main() { printf("30\\n"); return 0; }' });
      res.c = { stdout: c.stdout?.trim(), ok: c.stdout?.trim() === '30' };

      // 6. C++
      const cpp = await svc.executeInBrowser({ language: 'cpp', source_code: '#include <iostream>\nint main() { std::cout << 40 << std::endl; return 0; }' });
      res.cpp = { stdout: cpp.stdout?.trim(), ok: cpp.stdout?.trim() === '40' };

      // 7. Java
      const java = await svc.executeInBrowser({ language: 'java', source_code: 'import java.util.Scanner;\npublic class Main { public static void main(String[] args) { Scanner sc = new Scanner(System.in); System.out.println(sc.nextInt() + sc.nextInt()); } }', stdin: '20 30\n' });
      res.java = { stdout: java.stdout?.trim(), ok: java.stdout?.trim() === '50' };

      return res;
    });

    console.log('Result 4 (All 7 languages):');
    console.table(allSeven);

    await browser.close();
  }
}

auditOfflineScenarios().catch(console.error);
