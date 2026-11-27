const path = require('path');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

(async () => {
  console.log('================================================================');
  console.log('   NILA TESTLAB AI — MULTI-LANGUAGE REFERENCE EXECUTION SUITE    ');
  console.log('================================================================\n');

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle0', timeout: 30000 });

  // 1. Python Test
  console.log('--------------------------------------------------------------');
  console.log('[Language 1/4] Python 3 (Pyodide WebAssembly)');
  console.log('--------------------------------------------------------------');
  const pyRes = await page.evaluate(async () => {
    const bes = window.__nila_browser_exec__;
    return await bes.executeReferenceSolution({
      language: 'python',
      source_code: 'import sys\nprint("PyResult:", sum(int(x) for x in sys.stdin.read().split()))',
      test_cases: [
        { id: 'PY-1', category: 'basic', input: '10 20 30' },
        { id: 'PY-2', category: 'boundary', input: '100 -50 25' }
      ]
    });
  });
  console.log(`Python Status: ${pyRes.overall_status}, Duration: ${pyRes.duration_ms}ms`);
  pyRes.results.forEach(r => console.log(`   ${r.id} -> Captured: "${r.proposed_output}" (${r.status})`));
  const pyPass = pyRes.ok && pyRes.results[0].proposed_output === 'PyResult: 60' && pyRes.results[1].proposed_output === 'PyResult: 75';
  console.log(`Python Verified: ${pyPass ? 'PASSED ✓' : 'FAILED ✗'}`);

  // 2. JavaScript Test
  console.log('\n--------------------------------------------------------------');
  console.log('[Language 2/4] JavaScript (Dedicated Web Worker Sandbox)');
  console.log('--------------------------------------------------------------');
  const jsRes = await page.evaluate(async () => {
    const bes = window.__nila_browser_exec__;
    return await bes.executeReferenceSolution({
      language: 'javascript',
      source_code: `
        const raw = typeof stdin !== 'undefined' ? stdin : (typeof readline === 'function' ? readline() : '');
        const nums = raw.trim().split(/\\s+/).map(Number).filter(n => !isNaN(n));
        console.log(nums.reduce((a, b) => a + b, 0));
      `,
      test_cases: [
        { id: 'JS-1', category: 'basic', input: '1 2 3 4 5' },
        { id: 'JS-2', category: 'edge', input: '10 -20 30' }
      ]
    });
  });
  console.log(`JavaScript Status: ${jsRes.overall_status}, Duration: ${jsRes.duration_ms}ms`);
  jsRes.results.forEach(r => console.log(`   ${r.id} -> Captured: "${r.proposed_output}" (${r.status})`));
  const jsPass = jsRes.ok && jsRes.results[0].proposed_output === '15' && jsRes.results[1].proposed_output === '20';
  console.log(`JavaScript Verified: ${jsPass ? 'PASSED ✓' : 'FAILED ✗'}`);

  // 3. TypeScript Test
  console.log('\n--------------------------------------------------------------');
  console.log('[Language 3/4] TypeScript (Browser Worker Engine)');
  console.log('--------------------------------------------------------------');
  const tsRes = await page.evaluate(async () => {
    const bes = window.__nila_browser_exec__;
    return await bes.executeReferenceSolution({
      language: 'typescript',
      source_code: `
        const raw: string = typeof stdin !== 'undefined' ? stdin : (typeof readline === 'function' ? readline() : '');
        const nums: number[] = raw.trim().split(/\\s+/).map(Number).filter((n: number) => !isNaN(n));
        const sum: number = nums.reduce((a: number, b: number): number => a + b, 0);
        console.log(sum);
      `,
      test_cases: [
        { id: 'TS-1', category: 'basic', input: '5 15 25' },
        { id: 'TS-2', category: 'boundary', input: '0 0 0' }
      ]
    });
  });
  console.log(`TypeScript Status: ${tsRes.overall_status}, Duration: ${tsRes.duration_ms}ms`);
  tsRes.results.forEach(r => console.log(`   ${r.id} -> Captured: "${r.proposed_output}" (${r.status})`));
  const tsPass = tsRes.ok && tsRes.results[0].proposed_output === '45' && tsRes.results[1].proposed_output === '0';
  console.log(`TypeScript Verified: ${tsPass ? 'PASSED ✓' : 'FAILED ✗'}`);

  // 4. Check available language runtimes
  console.log('\n--------------------------------------------------------------');
  console.log('[Language Matrix & Runtimes Configuration]');
  console.log('--------------------------------------------------------------');
  const langs = await page.evaluate(() => {
    return window.__nila_browser_exec__.BROWSER_LANGUAGES.map(l => ({
      id: l.id,
      name: l.name,
      engine: l.engine,
      status: l.status,
      execution_mode: l.execution_mode
    }));
  });
  langs.forEach(l => {
    console.log(`• ${l.name} (${l.id}) | Engine: ${l.engine} | Status: ${l.status}`);
  });

  await browser.close();

  const allPassed = pyPass && jsPass && tsPass;
  console.log('\n================================================================');
  console.log(`MULTI-LANGUAGE VERIFICATION: ${allPassed ? 'ALL CORE RUNTIMES PASSED ✓' : 'SOME RUNTIMES FAILED ✗'}`);
  console.log('================================================================\n');

  process.exit(allPassed ? 0 : 1);
})();
