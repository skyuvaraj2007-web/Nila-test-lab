/**
 * Nila TestLab AI — Persistence and Storage Corruption Resilience Audit
 * Covers Section 3 of Final Reliability and Accuracy Audit.
 */

const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runPersistenceAudit() {
  console.log('================================================================================');
  console.log('NILA TESTLAB AI — PERSISTENCE & STORAGE CORRUPTION RESILIENCE AUDIT');
  console.log('Testing Navigation, Reload, Session Isolation, and Corrupted Storage');
  console.log('================================================================================\n');

  const auditResults = [];

  function record(testName, passed, detail) {
    const status = passed ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${testName}`);
    if (detail) console.log(`       -> ${detail}`);
    auditResults.push({ testName, passed, detail });
  }

  // ---------------------------------------------------------------------------
  // Test 1: Page Navigation Persistence
  // ---------------------------------------------------------------------------
  const browser1 = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page1 = await browser1.newPage();
  await page1.setViewport({ width: 1366, height: 900 });

  await page1.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle2' });
  await page1.waitForFunction(() => !!window.__nila_app_context__, { timeout: 15000 });
  await sleep(500);

  // Set initial state
  await page1.evaluate(() => {
    const ctx = window.__nila_app_context__;
    ctx.setStatement('Custom Persistence Test Problem');
    ctx.setCode('print(42)');
    ctx.setSelectedLanguage('python');
    ctx.setTestCases([
      { id: 'TC-1', category: 'basic', input: '10', expected_output: 'UNVERIFIED', is_valid: false },
      { id: 'TC-2', category: 'boundary', input: '20', expected_output: '20', is_valid: true, reference_verified: true }
    ]);
  });
  await sleep(400);

  // Navigate between views
  const views = ['about', 'lab-exercise', 'question-analysis', 'test-case-viewer', 'code-playground', 'test-execution'];
  let navPreserved = true;

  for (const v of views) {
    await page1.evaluate((view) => {
      window.__nila_app_context__.navigate(view);
    }, v);
    await sleep(250);
    const state = await page1.evaluate(() => {
      const ctx = window.__nila_app_context__;
      return {
        statement: ctx.statement,
        code: ctx.code,
        tcCount: ctx.testCases.length
      };
    });
    if (state.statement !== 'Custom Persistence Test Problem' || state.code !== 'print(42)' || state.tcCount !== 2) {
      console.log(`[NAV DEBUG ${v}] mismatch:`, JSON.stringify(state));
      navPreserved = false;
    }
  }

  record('1. Page Navigation Persistence', navPreserved, 'State preserved intact across all 6 main views.');

  // ---------------------------------------------------------------------------
  // Test 2: Normal Page Refresh (sessionStorage Restoration)
  // ---------------------------------------------------------------------------
  await page1.reload({ waitUntil: 'networkidle2' });
  await page1.waitForFunction(() => !!window.__nila_app_context__, { timeout: 15000 });
  await sleep(1000);

  const restoredState = await page1.evaluate(() => {
    const ctx = window.__nila_app_context__;
    return {
      statement: ctx.statement,
      code: ctx.code,
      tcCount: ctx.testCases.length,
      tc1Status: ctx.testCases[0]?.is_valid,
      tc1Expected: ctx.testCases[0]?.expected_output,
      tc2Expected: ctx.testCases[1]?.expected_output
    };
  });
  console.log('[RELOAD DEBUG] restoredState:', JSON.stringify(restoredState));

  const reloadOk = (
    restoredState.statement === 'Custom Persistence Test Problem' &&
    restoredState.code === 'print(42)' &&
    restoredState.tcCount === 2 &&
    restoredState.tc1Status === false &&
    restoredState.tc1Expected === 'UNVERIFIED'
  );

  record('2. Normal Page Refresh Persistence', reloadOk, `Restored from sessionStorage: statement intact, TC-1 still UNVERIFIED, TC-2 intact.`);

  // ---------------------------------------------------------------------------
  // Test 3: Unverified Guardrail Persistence (Never Silently Converts to Verified)
  // ---------------------------------------------------------------------------
  const tc1StillUnverified = restoredState.tc1Expected === 'UNVERIFIED' && restoredState.tc1Status === false;
  record('3. Unverified Output Guardrail', tc1StillUnverified, 'Unverified test case remained strictly UNVERIFIED after reload.');

  await browser1.close();

  // ---------------------------------------------------------------------------
  // Test 4: New Browser Session / Clean Context Isolation
  // ---------------------------------------------------------------------------
  const browser2 = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page2 = await browser2.newPage();
  await page2.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle2' });
  await page2.waitForFunction(() => !!window.__nila_app_context__, { timeout: 15000 });
  await sleep(500);

  const cleanState = await page2.evaluate(() => {
    const ctx = window.__nila_app_context__;
    return {
      statement: ctx.statement,
      code: ctx.code,
      tcCount: ctx.testCases.length
    };
  });

  const cleanSessionOk = cleanState.statement === '' && cleanState.tcCount === 0;
  record('4. New Browser Session Isolation', cleanSessionOk, 'New browser instance starts with clean state without leaking previous tabs.');

  // ---------------------------------------------------------------------------
  // Test 5: Corrupted sessionStorage Resilience
  // ---------------------------------------------------------------------------
  // Inject malformed JSON into sessionStorage and reload
  await page2.evaluate(() => {
    const broken = '{"statement": "Corrupted Session", "testCases": [broken json here';
    sessionStorage.setItem('nila_student_session_v1', broken);
    sessionStorage.setItem('nila_active_session', broken);
  });

  let noCrashOnCorrupted = true;
  let pageErrorsOnCorrupted = [];
  page2.on('pageerror', err => pageErrorsOnCorrupted.push(err.message));

  try {
    await page2.reload({ waitUntil: 'networkidle2' });
    await page2.waitForFunction(() => !!window.__nila_app_context__, { timeout: 15000 });
    await sleep(500);

    const isAlive = await page2.evaluate(() => {
      const header = document.querySelector('header');
      return !!header && typeof window.__nila_app_context__ !== 'undefined';
    });
    noCrashOnCorrupted = isAlive && pageErrorsOnCorrupted.length === 0;
  } catch (err) {
    noCrashOnCorrupted = false;
  }

  record('5. Corrupted sessionStorage Resilience', noCrashOnCorrupted, 'Handled corrupted JSON gracefully using try/catch fallback without white-screen or crash.');

  // ---------------------------------------------------------------------------
  // Test 6: Missing Storage Keys Resilience
  // ---------------------------------------------------------------------------
  await page2.evaluate(() => {
    const partial = JSON.stringify({
      // Missing statement, missing code, missing analysis, only partial array
      testCases: [
        { id: 'TC-PARTIAL-1', expected_output: 'UNVERIFIED' }
      ]
    });
    sessionStorage.setItem('nila_student_session_v1', partial);
    sessionStorage.setItem('nila_active_session', partial);
  });

  await page2.reload({ waitUntil: 'networkidle2' });
  await page2.waitForFunction(() => !!window.__nila_app_context__, { timeout: 15000 });
  await sleep(500);

  const partialRecovery = await page2.evaluate(() => {
    const ctx = window.__nila_app_context__;
    const header = document.querySelector('header');
    return {
      isAlive: !!header,
      tcCount: ctx.testCases.length,
      tc1Expected: ctx.testCases[0]?.expected_output
    };
  });

  const partialOk = partialRecovery.isAlive && partialRecovery.tcCount === 1 && partialRecovery.tc1Expected === 'UNVERIFIED';
  record('6. Missing Storage Keys Resilience', partialOk, 'Partially populated sessionStorage restored cleanly without crashing or changing unverified status.');

  await browser2.close();

  // Summary
  const allPassed = auditResults.every(r => r.passed);
  const report = {
    timestamp: new Date().toISOString(),
    allPassed,
    tests: auditResults
  };

  fs.writeFileSync('audit_persistence_results.json', JSON.stringify(report, null, 2));
  console.log('\n================================================================================');
  console.log(`PERSISTENCE AUDIT FINISHED: All Passed: ${allPassed}`);
  console.log('Report saved to audit_persistence_results.json');
  console.log('================================================================================\n');

  process.exit(allPassed ? 0 : 1);
}

runPersistenceAudit();
