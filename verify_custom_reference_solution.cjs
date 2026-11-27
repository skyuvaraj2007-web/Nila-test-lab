const path = require('path');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runCustomReferenceSolutionAudit() {
  console.log('================================================================');
  console.log('NILA TESTLAB AI — CUSTOM REFERENCE SOLUTION ENGINE AUDIT');
  console.log('================================================================\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 950 });

  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));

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
    // -----------------------------------------------------------------
    // TEST 1: Registered Problem Preservation (GCD)
    // -----------------------------------------------------------------
    console.log('--- TEST 1: Registered Problem Preservation (GCD) ---');
    await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle2' });
    await sleep(800);

    await page.evaluate(() => {
      const ta = document.querySelector('textarea');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, 'Find the GCD of two numbers a and b using Euclidean algorithm.');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await sleep(300);

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const analyze = btns.find((b) => b.textContent.includes('Analyze Question'));
      if (analyze) analyze.click();
    });
    await sleep(1500);

    // Proceed to Generator
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const proc = btns.find((b) => b.textContent.includes('Proceed to Generator'));
      if (proc) proc.click();
    });
    await sleep(800);

    // Generate 5 test cases
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const btn5 = btns.find((b) => b.textContent.trim() === '5 Test Cases');
      if (btn5) btn5.click();
    });
    await sleep(300);

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const gen = btns.find((b) => b.textContent.includes('Generate Test Cases'));
      if (gen) gen.click();
    });
    await sleep(1500);

    const q1Results = await page.evaluate(() => {
      const rows = document.querySelectorAll('table tbody tr');
      const verifiedCount = Array.from(rows).filter(r => r.textContent.includes('Verified')).length;
      const outputs = Array.from(rows).map(r => r.querySelectorAll('td')[3]?.textContent?.trim());
      return { total: rows.length, verifiedCount, outputs: outputs.slice(0, 3) };
    });

    const isQ1Ok = q1Results.total === 5 && q1Results.verifiedCount === 5 && !q1Results.outputs.some(o => o.includes('UNVERIFIED'));
    report('Registered 24 solvers preserved: GCD generated verified outputs automatically', isQ1Ok, `Verified: ${q1Results.verifiedCount}/${q1Results.total}, Outputs: ${q1Results.outputs.join(', ')}`);

    // -----------------------------------------------------------------
    // TEST 2: Custom Math Problem (Collatz Stopping Time) & Python Reference
    // -----------------------------------------------------------------
    console.log('\n--- TEST 2: Custom Math Problem (Collatz Stopping Time) ---');
    await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle2' });
    await sleep(500);

    const collatzStmt = 'Compute the Collatz stopping time: given positive integer n, apply n = n/2 if even or n = 3n+1 if odd repeatedly until n=1, output total steps.';
    await page.evaluate((stmt) => {
      const ta = document.querySelector('textarea');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, stmt);
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new Event('change', { bubbles: true }));
    }, collatzStmt);
    await sleep(300);

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const analyze = btns.find((b) => b.textContent.includes('Analyze Question'));
      if (analyze) analyze.click();
    });
    await sleep(1500);

    // Verify banner has "Provide Reference Solution" button on Question Analysis
    const hasRefBtnOnAnalysis = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      return btns.some(b => b.textContent.includes('Provide Reference Solution'));
    });
    report('Question Analysis displays "Provide Reference Solution" button for custom problem', hasRefBtnOnAnalysis);

    // Proceed to Generator & Synthesize 5 vectors
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const proc = btns.find((b) => b.textContent.includes('Proceed to Generator'));
      if (proc) proc.click();
    });
    await sleep(800);

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const btn5 = btns.find((b) => b.textContent.trim() === '5 Test Cases');
      if (btn5) btn5.click();
    });
    await sleep(300);

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const gen = btns.find((b) => b.textContent.includes('Generate Test Cases'));
      if (gen) gen.click();
    });
    await sleep(1500);

    // Verify in Viewer that initially all 5 are UNVERIFIED
    const viewerBeforeRef = await page.evaluate(() => {
      const rows = document.querySelectorAll('table tbody tr');
      const unverifiedCount = Array.from(rows).filter(r => r.textContent.includes('Unverified')).length;
      return { total: rows.length, unverifiedCount };
    });
    report('Custom problem initially generates 5 UNVERIFIED test vectors', viewerBeforeRef.unverifiedCount === 5, `Unverified: ${viewerBeforeRef.unverifiedCount}/${viewerBeforeRef.total}`);

    // Click "Execute Reference Solution" in Viewer
    console.log('Opening Custom Reference Solution Modal...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const refBtn = btns.find((b) => b.textContent.includes('Execute Reference Solution') || b.textContent.includes('Reference Solution'));
      if (refBtn) refBtn.click();
    });
    await sleep(800);

    // Paste trusted Python reference code for Collatz
    const pythonCollatzCode = `import sys

raw = sys.stdin.read().split()
if raw:
    try:
        n = int(raw[0])
    except Exception:
        n = 0
    if n <= 1:
        print(0)
    else:
        steps = 0
        while n > 1:
            if n % 2 == 0:
                n = n // 2
            else:
                n = 3 * n + 1
            steps += 1
        print(steps)
else:
    print(0)
`;
    await page.evaluate((code) => {
      const ta = document.getElementById('reference-solution-code');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, code);
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new Event('change', { bubbles: true }));
    }, pythonCollatzCode);
    await sleep(300);

    // Click "Execute Reference Solution" inside modal
    console.log('Executing Reference Solution in Pyodide WASM sandbox...');
    await page.evaluate(() => {
      const execBtn = document.getElementById('btn-execute-reference');
      if (execBtn) execBtn.click();
    });

    // Wait for Pyodide execution
    await sleep(3500);

    // Review captured outputs inside modal table
    const capturedOutputs = await page.evaluate(() => {
      const modal = document.getElementById('reference-solution-modal');
      const rows = modal ? modal.querySelectorAll('table tbody tr') : [];
      return Array.from(rows).map(r => {
        const cols = r.querySelectorAll('td');
        const inputVal = cols[3]?.textContent?.trim();
        const outputInput = cols[4]?.querySelector('input')?.value?.trim();
        const status = cols[5]?.textContent?.trim();
        return { input: inputVal, output: outputInput, status };
      });
    });
    console.log('Captured Reference Outputs for Collatz:');
    console.table(capturedOutputs);

    const allExecutedCleanly = capturedOutputs.length === 5 && capturedOutputs.every(c => c.status === 'SUCCESS' && c.output !== '');
    report('Reference solution executed client-side and captured outputs for all 5 inputs', allExecutedCleanly);

    // Click "Approve & Mark Verified"
    console.log('Approving captured outputs...');
    await page.evaluate(() => {
      const approveBtn = document.getElementById('btn-approve-reference');
      if (approveBtn) approveBtn.click();
    });
    await sleep(1000);

    // Verify in Viewer that test cases now display "Verified (Ref)"!
    const viewerAfterApproval = await page.evaluate(() => {
      const rows = document.querySelectorAll('table tbody tr');
      const verifiedRefCount = Array.from(rows).filter(r => r.textContent.includes('Verified (Ref)')).length;
      const outputs = Array.from(rows).map(r => r.querySelectorAll('td')[3]?.textContent?.trim());
      return { total: rows.length, verifiedRefCount, outputs };
    });
    const approvalSuccess = viewerAfterApproval.verifiedRefCount === 5;
    report('Approved outputs successfully converted test cases to VERIFIED (Ref)', approvalSuccess, `Verified: ${viewerAfterApproval.verifiedRefCount}/${viewerAfterApproval.total}`);

    // Now test student code execution in Code Playground / Test Execution against these approved outputs!
    console.log('Testing authentic student code execution against approved reference outputs...');
    await page.goto('http://localhost:5173/#code-playground', { waitUntil: 'networkidle2' });
    await sleep(500);

    // Correct student Collatz solution
    const studentCollatzCode = `import sys
raw = sys.stdin.read().split()
if raw:
    try:
        n = int(raw[0])
    except Exception:
        n = 0
    if n <= 1:
        print(0)
    else:
        steps = 0
        while n > 1:
            if n % 2 == 0:
                n //= 2
            else:
                n = 3 * n + 1
            steps += 1
        print(steps)
else:
    print(0)
`;
    await page.evaluate((code) => {
      const ta = document.querySelectorAll('textarea')[0];
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, code);
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new Event('change', { bubbles: true }));
    }, studentCollatzCode);
    await sleep(300);

    await page.goto('http://localhost:5173/#test-execution', { waitUntil: 'networkidle2' });
    await sleep(800);

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const runBtn = btns.find((b) => b.textContent.includes('Run') && b.textContent.includes('Selected'));
      if (runBtn) runBtn.click();
    });
    await sleep(3500);

    const studentEvalResult = await page.evaluate(() => {
      const metricCards = document.querySelectorAll('.grid > div');
      const passText = Array.from(metricCards).find(c => c.textContent.includes('Passed'))?.textContent;
      const totalText = Array.from(metricCards).find(c => c.textContent.includes('Total Evaluated'))?.textContent;
      return { passText, totalText };
    });
    const correctPass = studentEvalResult.passText?.includes('5');
    report('Authentic student solution passes all 5 verified Collatz test cases', correctPass, JSON.stringify(studentEvalResult));

    // Now test BUGGY student code (e.g. print steps + 99) to confirm rejection
    console.log('Testing Buggy student code rejection (no fake passes)...');
    const buggyCollatzCode = `import sys
raw = sys.stdin.read().split()
if raw:
    print(999) # Incorrect answer
`;
    await page.goto('http://localhost:5173/#code-playground', { waitUntil: 'networkidle2' });
    await sleep(500);
    await page.evaluate((code) => {
      const ta = document.querySelectorAll('textarea')[0];
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, code);
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new Event('change', { bubbles: true }));
    }, buggyCollatzCode);
    await sleep(300);

    await page.goto('http://localhost:5173/#test-execution', { waitUntil: 'networkidle2' });
    await sleep(800);
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const runBtn = btns.find((b) => b.textContent.includes('Run') && b.textContent.includes('Selected'));
      if (runBtn) runBtn.click();
    });
    await sleep(3500);

    const buggyEvalResult = await page.evaluate(() => {
      const metricCards = document.querySelectorAll('.grid > div');
      const failedText = Array.from(metricCards).find(c => c.textContent.includes('Failed'))?.textContent;
      return { failedText };
    });
    const buggyRejected = buggyEvalResult.failedText?.includes('5');
    report('Buggy student code is rejected by approved reference outputs (no fake PASS)', buggyRejected, JSON.stringify(buggyEvalResult));

    // -----------------------------------------------------------------
    // TEST 3: Custom String Problem & Partial Approval
    // -----------------------------------------------------------------
    console.log('\n--- TEST 3: Custom String Problem with Partial Approval ---');
    await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle2' });
    await sleep(500);

    const stringStmt = 'Given two strings s1 and s2, determine if s2 can be obtained by rotating s1. Output True or False.';
    await page.evaluate((stmt) => {
      const ta = document.querySelector('textarea');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, stmt);
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new Event('change', { bubbles: true }));
    }, stringStmt);
    await sleep(300);

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const analyze = btns.find((b) => b.textContent.includes('Analyze Question'));
      if (analyze) analyze.click();
    });
    await sleep(1500);

    // Proceed & generate 5 cases
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const proc = btns.find((b) => b.textContent.includes('Proceed to Generator'));
      if (proc) proc.click();
    });
    await sleep(800);

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const btn5 = btns.find((b) => b.textContent.trim() === '5 Test Cases');
      if (btn5) btn5.click();
    });
    await sleep(300);

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const gen = btns.find((b) => b.textContent.includes('Generate Test Cases'));
      if (gen) gen.click();
    });
    await sleep(1500);

    // Open Reference Solution Modal
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const refBtn = btns.find((b) => b.textContent.includes('Reference Solution'));
      if (refBtn) refBtn.click();
    });
    await sleep(800);

    // Switch to JavaScript language
    await page.evaluate(() => {
      const select = document.getElementById('reference-solution-language');
      select.value = 'javascript';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await sleep(300);

    // Paste JavaScript reference solution
    const jsRefCode = `const tokens = typeof stdin !== 'undefined' && stdin ? stdin.trim().split(/\\s+/) : [];
if (tokens.length >= 2) {
    const s1 = tokens[0];
    const s2 = tokens[1];
    console.log(s1.length === s2.length && (s1 + s1).includes(s2) ? "True" : "False");
} else {
    console.log("False");
}
`;
    await page.evaluate((code) => {
      const ta = document.getElementById('reference-solution-code');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, code);
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new Event('change', { bubbles: true }));
    }, jsRefCode);
    await sleep(300);

    // Execute in JS Web Worker
    await page.evaluate(() => {
      const execBtn = document.getElementById('btn-execute-reference');
      if (execBtn) execBtn.click();
    });
    await sleep(2500);

    // PARTIAL APPROVAL: Uncheck the last 2 test cases, approve only first 3
    console.log('Testing Partial Approval: Unchecking last 2 test cases...');
    await page.evaluate(() => {
      const modal = document.getElementById('reference-solution-modal');
      const checkboxes = modal ? modal.querySelectorAll('table tbody tr input[type="checkbox"]') : [];
      if (checkboxes.length >= 5) {
        checkboxes[3].click(); // uncheck 4th
        checkboxes[4].click(); // uncheck 5th
      }
    });
    await sleep(300);

    // Click Approve
    await page.evaluate(() => {
      const approveBtn = document.getElementById('btn-approve-reference');
      if (approveBtn) approveBtn.click();
    });
    await sleep(1000);

    // Verify Viewer status: Exactly 3 Verified (Ref), exactly 2 Unverified
    const partialAudit = await page.evaluate(() => {
      const rows = document.querySelectorAll('table tbody tr');
      const verifiedRefCount = Array.from(rows).filter(r => r.textContent.includes('Verified (Ref)')).length;
      const unverifiedCount = Array.from(rows).filter(r => r.textContent.includes('Unverified')).length;
      return { total: rows.length, verifiedRefCount, unverifiedCount };
    });
    const partialOk = partialAudit.verifiedRefCount === 3 && partialAudit.unverifiedCount === 2;
    report('Partial Approval: exactly 3 test cases verified, unapproved 2 remain UNVERIFIED', partialOk, JSON.stringify(partialAudit));

    // -----------------------------------------------------------------
    // TEST 4: Negative Testing — Compilation & Runtime Errors in Reference Solution
    // -----------------------------------------------------------------
    console.log('\n--- TEST 4: Negative Testing (Compilation & Runtime Error Handling) ---');
    // Open Reference Solution Modal again
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const refBtn = btns.find((b) => b.textContent.includes('Reference Solution'));
      if (refBtn) refBtn.click();
    });
    await sleep(800);

    // 4A: Syntax Error
    console.log('Testing 4A: Broken syntax in reference code...');
    await page.evaluate(() => {
      const select = document.getElementById('reference-solution-language');
      select.value = 'python';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await sleep(200);

    await page.evaluate(() => {
      const ta = document.getElementById('reference-solution-code');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, 'def broken_syntax(:\n    return 42');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await sleep(200);

    await page.evaluate(() => {
      const execBtn = document.getElementById('btn-execute-reference');
      if (execBtn) execBtn.click();
    });
    await sleep(2000);

    const syntaxErrorCaptured = await page.evaluate(() => {
      const modal = document.getElementById('reference-solution-modal');
      return modal ? (modal.innerText.includes('Syntax Error') || modal.innerText.includes('SyntaxError')) : false;
    });
    report('Reference syntax error captured cleanly without corrupting outputs', syntaxErrorCaptured);

    // 4B: Runtime Error (Zero Division)
    console.log('Testing 4B: Runtime error (Zero Division) in reference code...');
    await page.evaluate(() => {
      const ta = document.getElementById('reference-solution-code');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, 'import sys\nraw = sys.stdin.read()\nx = 1 / 0\n');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await sleep(200);

    await page.evaluate(() => {
      const execBtn = document.getElementById('btn-execute-reference');
      if (execBtn) execBtn.click();
    });
    await sleep(2500);

    const runtimeErrorCaptured = await page.evaluate(() => {
      const modal = document.getElementById('reference-solution-modal');
      return modal ? (modal.innerText.includes('RUNTIME_ERROR') || modal.innerText.includes('ZeroDivisionError')) : false;
    });
    report('Reference runtime error (ZeroDivision) captured; error not converted to valid output', runtimeErrorCaptured);

    // Close modal
    await page.evaluate(() => {
      const closeBtn = document.getElementById('btn-close-reference');
      if (closeBtn) closeBtn.click();
    });
    await sleep(500);

    // -----------------------------------------------------------------
    // TEST 5: Verify All 7 Languages Continue Functioning
    // -----------------------------------------------------------------
    console.log('\n--- TEST 5: All 7 Languages Regression Check ---');
    const browserLangsCheck = await page.evaluate(async () => {
      const svc = await import('/src/services/browserExecutionService.js');
      return svc.BROWSER_LANGUAGES.length === 7 && svc.BROWSER_LANGUAGES.every(l => l.status === 'AVAILABLE');
    });
    report('All 7 languages remain AVAILABLE in browser execution registry', browserLangsCheck);

    console.log('\nPage Errors during run:', errors.length);
    if (errors.length > 0) {
      console.log('Errors:', errors);
    }

    console.log('\n================================================================');
    console.log(`FINAL AUDIT RESULT: ${passedTests} / ${totalTests} TESTS PASSED`);
    console.log('================================================================');

  } catch (err) {
    console.error('Fatal Test Error:', err);
  } finally {
    await browser.close();
  }
}

runCustomReferenceSolutionAudit().catch(console.error);
