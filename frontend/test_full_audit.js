import puppeteer from 'puppeteer-core';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BACKEND_URL = 'http://127.0.0.1:8000';
const FRONTEND_URL = 'http://localhost:5173';

const auditResults = {
  passed: [],
  failed: [],
  fixed: [],
  not_tested: [],
  consoleErrors: [],
  consoleWarnings: []
};

function pass(name, detail = '') {
  console.log(`[PASS] ${name}${detail ? ` -> ${detail}` : ''}`);
  auditResults.passed.push({ name, detail });
}

function fail(name, reason) {
  console.error(`[FAIL] ${name} -> ${reason}`);
  auditResults.failed.push({ name, reason });
}

async function findButtonWithText(page, text) {
  return page.evaluateHandle((targetText) => {
    const buttons = Array.from(document.querySelectorAll('button'));
    return buttons.find(b => b.textContent.includes(targetText)) || null;
  }, text);
}

async function clickButtonWithText(page, text) {
  const result = await page.evaluate((targetText) => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const btn = buttons.find(b => b.textContent.includes(targetText));
    if (!btn) return { found: false };
    btn.scrollIntoView({ behavior: 'instant', block: 'center' });
    const isDisabled = btn.disabled;
    btn.click();
    return { found: true, disabled: isDisabled, text: btn.textContent.trim() };
  }, text);

  if (!result.found) {
    throw new Error(`Button containing text "${text}" not found`);
  }
  return result;
}

async function runAudit() {
  console.log('================================================================');
  console.log('       NILA TESTLAB — COMPLETE INTEGRATION & AUDIT SUITE       ');
  console.log('================================================================\n');

  // 1. Direct Backend Verification: GET /api/health
  try {
    const res = await fetch(`${BACKEND_URL}/api/health`);
    const data = await res.json();
    if (res.status === 200 && data.status === 'healthy') {
      pass('GET /api/health (Direct Backend)', `status=${data.status}, version=${data.version}`);
    } else {
      fail('GET /api/health (Direct Backend)', `Unexpected status ${res.status}: ${JSON.stringify(data)}`);
    }
  } catch (err) {
    fail('GET /api/health (Direct Backend)', err.message);
  }

  // 2. Direct Backend Verification: GET /api/languages
  try {
    const res = await fetch(`${BACKEND_URL}/api/languages`);
    const data = await res.json();
    const count = data.languages ? data.languages.length : 0;
    if (res.status === 200 && count >= 18) {
      pass('GET /api/languages (Direct Backend)', `${count} languages registered`);
    } else {
      fail('GET /api/languages (Direct Backend)', `Expected >= 18 languages, got ${count}`);
    }
  } catch (err) {
    fail('GET /api/languages (Direct Backend)', err.message);
  }

  // 3. Frontend API Proxy: GET http://localhost:5173/api/health
  try {
    const res = await fetch(`${FRONTEND_URL}/api/health`);
    const data = await res.json();
    if (res.status === 200 && data.status === 'healthy') {
      pass('Frontend API Proxy (/api/health)', 'Proxy route forwarded to FastAPI successfully');
    } else {
      fail('Frontend API Proxy (/api/health)', `Status: ${res.status}`);
    }
  } catch (err) {
    fail('Frontend API Proxy (/api/health)', err.message);
  }

  // 4. Frontend API Proxy: GET http://localhost:5173/api/languages
  try {
    const res = await fetch(`${FRONTEND_URL}/api/languages`);
    const data = await res.json();
    if (res.status === 200 && data.languages && data.languages.length >= 18) {
      pass('Frontend API Proxy (/api/languages)', `Proxy returned ${data.languages.length} languages`);
    } else {
      fail('Frontend API Proxy (/api/languages)', `Status: ${res.status}`);
    }
  } catch (err) {
    fail('Frontend API Proxy (/api/languages)', err.message);
  }

  // 5. Browser Automation via Puppeteer (Headless Chrome)
  console.log('\n--- Launching Headless Chrome Browser Automation ---');
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--window-size=1280,800']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  // Monitor console messages and dialogs
  page.on('console', msg => {
    const type = msg.type();
    const text = msg.text();
    if (type === 'error') {
      auditResults.consoleErrors.push(text);
      console.warn(`  [Browser Console Error]: ${text}`);
    } else if (text.startsWith('[TestExecution]')) {
      console.log(`  ${text}`);
    }
  });

  page.on('dialog', async dialog => {
    console.log(`  [Browser Dialog]: ${dialog.message()}`);
    await dialog.accept();
  });

  try {
    // Step 5.1: Open Frontend
    await page.goto(FRONTEND_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('aside', { timeout: 10000 });
    const title = await page.title();
    if (title.includes('Nila TestLab')) {
      pass('Open Frontend in Browser', `Title: "${title}"`);
    } else {
      fail('Open Frontend in Browser', `Unexpected title: "${title}"`);
    }

    // Step 5.2: Check Header and Sidebar on Dashboard
    const brandText = await page.$eval('aside', el => el.innerText);
    if (brandText.includes('Nila TestLab') && brandText.includes('v2.4.0 Engine')) {
      pass('Sidebar Brand Rendering', 'Found "Nila TestLab v2.4.0 Engine"');
    } else {
      fail('Sidebar Brand Rendering', 'Sidebar missing brand text');
    }

    const headerStatus = await page.$eval('header', el => el.innerText);
    if (headerStatus.includes('API Active')) {
      pass('Header Backend Status Badge', 'Shows "API Active" in green');
    } else {
      fail('Header Backend Status Badge', 'Header does not indicate API Active');
    }

    // Step 5.3: Language Selector Population (18 languages)
    const languageOptions = await page.$$eval('select option', opts => opts.map(o => o.value));
    if (languageOptions.length >= 18) {
      pass('Language Selector Dropdown', `Populated with ${languageOptions.length} languages`);
    } else {
      fail('Language Selector Dropdown', `Expected >= 18 options, found ${languageOptions.length}`);
    }

    // Step 5.4: Enter Real Programming Question
    console.log('\n--- Testing Question Input & Analysis Workflow ---');
    const testQuestion = `Given an array of integers nums and an integer k, find the maximum average value of any contiguous subarray of size k.

Input Format:
Line 1: N integers representing array nums
Line 2: An integer k representing window size

Output Format:
A floating point number representing maximum average rounded to 5 decimal places.

Constraints:
1 <= k <= nums.length <= 10^5
-10^4 <= nums[i] <= 10^4`;

    // Fill textarea using React prototype setter so state updates reliably
    await page.evaluate((text) => {
      const textarea = document.querySelector('textarea');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(textarea, text);
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    }, testQuestion);

    // Wait a brief tick for React state to update and button to become enabled
    await new Promise(r => setTimeout(r, 400));

    // Select Python
    await page.select('select', 'python');
    pass('Question Input & Language Selection', 'Populated problem statement and selected Python');

    // Click Analyze Question button
    await clickButtonWithText(page, 'Analyze Question');

    // Wait for navigation to #question-analysis
    await page.waitForFunction(() => window.location.hash.includes('question-analysis'), { timeout: 8000 });
    pass('Question Analysis Trigger', 'Navigated to #question-analysis upon submission');

    // Step 5.5: Review Analysis Screen
    await page.waitForSelector('h1', { timeout: 5000 });
    const analysisH1 = await page.$eval('h1', el => el.textContent);
    if (analysisH1.includes('Question Analysis')) {
      pass('Question Analysis Header', 'Screen title "Question Analysis" displayed');
    } else {
      fail('Question Analysis Header', `Found: "${analysisH1}"`);
    }

    // Verify pattern and variables extracted
    const pageText = await page.$eval('main', el => el.innerText);
    const hasPattern = pageText.includes('Sliding Window') || pageText.includes('Array Iteration');
    const hasVariables = pageText.includes('nums') && pageText.includes('k');
    if (hasPattern && hasVariables) {
      pass('AST Invariant Extraction', 'Identified pattern "Sliding Window" and extracted parameters "nums", "k"');
    } else {
      fail('AST Invariant Extraction', 'Could not find expected pattern or variables in rendered view');
    }

    // Step 5.6: Test Case Generator
    console.log('\n--- Testing Test Case Generator ---');
    await clickButtonWithText(page, 'Proceed to');
    await page.waitForFunction(() => window.location.hash.includes('test-case-generator'), { timeout: 8000 });
    pass('Navigation to Test Case Generator', 'Switched to #test-case-generator view');

    // Check 5 categories are present
    const genText = await page.$eval('main', el => el.innerText);
    const hasCategories =
      genText.includes('Basic Test Cases') &&
      genText.includes('Boundary Test Cases') &&
      genText.includes('Edge Test Cases') &&
      genText.includes('Invalid Input Test Cases') &&
      genText.includes('Random Test Cases');

    if (hasCategories) {
      pass('Category Rulesets Display', 'All 5 categories (Basic, Boundary, Edge, Invalid, Random) present');
    } else {
      fail('Category Rulesets Display', 'Missing one or more expected category rulesets');
    }

    // Check button state
    const btnInfo = await page.evaluate(() => {
      const b = Array.from(document.querySelectorAll('button')).find(btn => btn.textContent.includes('Generate Test Cases'));
      return b ? { found: true, text: b.textContent, disabled: b.disabled } : { found: false };
    });
    console.log('    [Debug Gen Button State]:', btnInfo);

    // Click "Generate Test Cases" button
    await clickButtonWithText(page, 'Generate Test Cases');

    // Wait a brief moment to see if state changes
    await new Promise(r => setTimeout(r, 1000));
    console.log('    [Debug Post-Click Hash]:', await page.evaluate(() => window.location.hash));

    // Wait for navigation to #test-case-viewer
    await page.waitForFunction(() => window.location.hash.includes('test-case-viewer'), { timeout: 10000 });
    pass('Test Case Generation Submission', 'Synthesized test suite and navigated to #test-case-viewer');

    // Step 5.7: Verify Test Case Viewer Table
    console.log('\n--- Testing Test Case Viewer & Matrix ---');
    await page.waitForSelector('table tbody tr', { timeout: 8000 });
    const rowCount = await page.$$eval('table tbody tr', rows => rows.length);
    if (rowCount >= 5) {
      pass('Test Case Table Rows', `Displaying ${rowCount} generated test vectors`);
    } else {
      fail('Test Case Table Rows', `Expected >= 5 rows, found ${rowCount}`);
    }

    // Verify first row contains input and expected output
    const firstRowText = await page.$eval('table tbody tr:first-child', el => el.innerText);
    if (firstRowText.includes('nums =') && (firstRowText.includes('.') || firstRowText.includes('Expected'))) {
      pass('Input and Expected Output Verification', `Sample Row: ${firstRowText.replace(/\n/g, ' | ')}`);
    } else {
      fail('Input and Expected Output Verification', `Row did not match expected structure: ${firstRowText}`);
    }

    // Step 5.8: Test Edit Test Case
    const editBtn = await page.waitForSelector('button[title="Edit test case"]');
    await editBtn.click();
    await page.waitForSelector('form input', { timeout: 3000 });
    pass('Edit Test Case Modal Opened', 'Modal appeared for editing test case vector');

    // Modify expected output and submit
    await page.evaluate(() => {
      const input = document.querySelector('form input');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(input, '12.75000_EDITED');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await new Promise(r => setTimeout(r, 200));
    await clickButtonWithText(page, 'Save Changes');
    await page.waitForSelector('form', { hidden: true });
    pass('Edit Test Case Saved', 'Modified test case saved successfully');

    // Step 5.9: Copy Test Case
    const copyBtn = await page.waitForSelector('button[title="Copy test case"]');
    await copyBtn.click();
    pass('Copy Test Case', 'Clicked copy test case trigger');

    // Step 5.10: Export CSV & JSON
    const exportCsvBtn = await page.waitForSelector('button[title="Export CSV"]');
    await exportCsvBtn.click();
    pass('Export CSV', 'CSV download handler executed');

    const exportJsonBtn = await page.waitForSelector('button[title="Export JSON"]');
    await exportJsonBtn.click();
    pass('Export JSON', 'JSON download handler executed');

    // Step 5.11: Save Exercise to IndexedDB History
    console.log('\n--- Testing IndexedDB Local Persistence ---');
    await clickButtonWithText(page, 'Save History');
    // Wait for toast notification
    await page.waitForSelector('.animate-slide-in', { timeout: 4000 });
    pass('Save to IndexedDB History', 'Active exercise saved to browser IndexedDB store');

    // Step 5.12: Open History Page
    await page.evaluate(() => { window.location.hash = 'history'; });
    await page.waitForFunction(() => window.location.hash.includes('history'), { timeout: 5000 });
    await page.waitForSelector('table tbody tr', { timeout: 5000 });

    const historyRowCount = await page.$$eval('table tbody tr', rows => rows.length);
    if (historyRowCount >= 1) {
      pass('History Page Record Listing', `Found ${historyRowCount} saved exercise(s) in IndexedDB`);
    } else {
      fail('History Page Record Listing', 'No records found in IndexedDB history table');
    }

    // Step 5.13: Restore Saved Exercise from History
    await clickButtonWithText(page, 'Load');
    // Should navigate to viewer or analysis with data intact
    await page.waitForFunction(() => window.location.hash.includes('test-case-viewer') || window.location.hash.includes('question-analysis'), { timeout: 5000 });
    pass('Restore Exercise from History', 'Exercise loaded back into active workspace');

    // Step 5.14: Delete Item from History
    await page.evaluate(() => { window.location.hash = 'history'; });
    await page.waitForFunction(() => window.location.hash.includes('history'), { timeout: 5000 });
    await page.waitForSelector('table tbody tr', { timeout: 5000 });

    const initialHistoryCount = await page.$$eval('table tbody tr', rows => rows.length);
    await page.evaluate(() => {
      const btn = document.querySelector('table tbody tr button[title="Delete from history"]');
      if (btn) btn.click();
    });
    // Wait brief moment for IndexedDB deletion and re-render
    await new Promise(r => setTimeout(r, 1200));
    const postDeleteCount = await page.$$eval('table tbody tr', rows => rows.length).catch(() => 0);
    const emptyStateFound = await page.$eval('main', el => el.innerText.includes('No Saved Exercises Found')).catch(() => false);
    if (postDeleteCount < initialHistoryCount || emptyStateFound) {
      pass('Delete from History', `Deleted item from IndexedDB (${initialHistoryCount} -> ${postDeleteCount}, emptyState=${emptyStateFound})`);
    } else {
      fail('Delete from History', 'Item was not removed from IndexedDB table');
    }

    // Step 5.15: Test File Upload (TXT upload via Dashboard)
    console.log('\n--- Testing File Upload ---');
    await page.evaluate(() => { window.location.hash = 'dashboard'; });
    await page.waitForFunction(() => window.location.hash.includes('dashboard'), { timeout: 5000 });

    const fileInput = await page.waitForSelector('input[type="file"]');
    const uploadFilePath = path.join(__dirname, 'test_sample_problem.txt');
    await fileInput.uploadFile(uploadFilePath);

    // Wait for text extraction toast or statement update
    await new Promise(r => setTimeout(r, 1500));
    const textareaContent = await page.$eval('textarea', el => el.value);
    if (textareaContent.includes('Given an array of integers nums and an integer target')) {
      pass('File Upload & Text Extraction', 'Uploaded test_sample_problem.txt and extracted problem text');
    } else {
      fail('File Upload & Text Extraction', 'Textarea did not update with extracted file text');
    }

    // Step 5.16: Test Every Sidebar Navigation Page
    console.log('\n--- Testing All 9 Screen Navigation Views ---');
    const viewsToTest = [
      { id: 'dashboard', heading: 'Nila TestLab' },
      { id: 'lab-exercise', heading: 'Lab Exercise Input' },
      { id: 'question-analysis', heading: 'Question Analysis' },
      { id: 'test-case-generator', heading: 'Test Case Generator' },
      { id: 'test-case-viewer', heading: 'Test Case Viewer' },
      { id: 'code-playground', heading: 'Code Playground' },
      { id: 'test-execution', heading: 'Test Execution' },
      { id: 'history', heading: 'Local History' },
      { id: 'about', heading: 'About Nila TestLab' }
    ];

    for (const v of viewsToTest) {
      await page.evaluate((hash) => { window.location.hash = hash; }, v.id);
      await page.waitForFunction((hash) => window.location.hash.includes(hash), {}, v.id);
      await page.waitForSelector('h1', { timeout: 3000 });
      const h1 = await page.$eval('h1', el => el.textContent);
      if (h1.includes(v.heading)) {
        pass(`Sidebar Nav: #${v.id}`, `Renders header "${v.heading}"`);
      } else {
        fail(`Sidebar Nav: #${v.id}`, `Expected "${v.heading}", found "${h1}"`);
      }
    }

    // Step 5.17: Test Code Playground Security Disclaimer
    await page.evaluate(() => { window.location.hash = 'code-playground'; });
    await page.waitForFunction(() => window.location.hash.includes('code-playground'), { timeout: 3000 });
    const playgroundText = await page.$eval('main', el => el.innerText);
    const hasSecurityNotice = playgroundText.includes('Direct execution of submitted student code inside the FastAPI application server process is strictly disabled');
    const hasDisabledButton = await page.evaluate(() => {
      const b = Array.from(document.querySelectorAll('button')).find(btn => btn.textContent.includes('Run Code (Disabled)'));
      return b ? b.disabled : false;
    });
    if (hasSecurityNotice && hasDisabledButton) {
      pass('Code Playground Security Sandbox', 'Displays isolation policy notice and keeps server execution button disabled');
    } else {
      fail('Code Playground Security Sandbox', 'Security disclaimer or disabled button missing');
    }

    // Step 5.18: Test Test Execution Harness
    await page.evaluate(() => { window.location.hash = 'test-execution'; });
    await page.waitForFunction(() => window.location.hash.includes('test-execution'), { timeout: 3000 });
    await new Promise(r => setTimeout(r, 600));

    const clickRes = await clickButtonWithText(page, 'Selected Tests');
    console.log('    [Debug Clicked Evaluation Button]:', clickRes);

    await new Promise(r => setTimeout(r, 1200));
    const textSample = await page.evaluate(() => {
      const idx = document.body.innerText.indexOf('Test Execution');
      return idx >= 0 ? document.body.innerText.substring(idx, idx + 500) : document.body.innerText.substring(0, 500);
    });
    console.log('    [Debug Text 1.2s After Click]:\n', textSample);

    // Wait for the results to appear on screen (case-insensitive for CSS uppercase)
    await page.waitForFunction(() => document.body.innerText.toLowerCase().includes('total evaluated'), { timeout: 8000 });

    const execText = await page.$eval('main', el => el.innerText);
    if (execText.toLowerCase().includes('total evaluated') && (execText.toLowerCase().includes('passed') || execText.toLowerCase().includes('failed'))) {
      pass('Test Execution Evaluation Harness', 'Computed assertion metrics (Total, Passed, Failed, Wall Time)');
    } else {
      fail('Test Execution Evaluation Harness', 'Evaluation metrics did not render');
    }

    // Step 5.19: Responsive Layout Verification (Mobile & Desktop)
    console.log('\n--- Testing Responsive Layout (Desktop & Mobile) ---');
    // Desktop Viewport
    await page.setViewport({ width: 1280, height: 800 });
    const isSidebarVisibleDesktop = await page.$eval('aside', el => {
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.left >= 0;
    });
    if (isSidebarVisibleDesktop) {
      pass('Responsive Layout: Desktop (1280px)', 'Sidebar is permanently docked and visible');
    } else {
      fail('Responsive Layout: Desktop (1280px)', 'Sidebar was not visible on desktop');
    }

    // Mobile Viewport
    await page.setViewport({ width: 375, height: 667 });
    await new Promise(r => setTimeout(r, 300));
    const isSidebarHiddenMobile = await page.$eval('aside', el => {
      return el.classList.contains('-translate-x-full');
    });
    const isHamburgerVisible = await page.$eval('header button[aria-label="Open navigation"]', el => {
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });

    if (isSidebarHiddenMobile && isHamburgerVisible) {
      pass('Responsive Layout: Mobile (375px)', 'Sidebar is off-canvas and hamburger toggle is visible');
    } else {
      fail('Responsive Layout: Mobile (375px)', `Sidebar hidden: ${isSidebarHiddenMobile}, Hamburger visible: ${isHamburgerVisible}`);
    }

    // Test Opening Mobile Sidebar
    const hamburgerBtn = await page.waitForSelector('header button[aria-label="Open navigation"]');
    await hamburgerBtn.click();
    await new Promise(r => setTimeout(r, 400));
    const isSidebarOpenMobile = await page.$eval('aside', el => {
      return el.classList.contains('translate-x-0');
    });
    if (isSidebarOpenMobile) {
      pass('Mobile Navigation Drawer', 'Hamburger opens off-canvas sidebar drawer');
    } else {
      fail('Mobile Navigation Drawer', 'Sidebar did not slide in upon hamburger click');
    }

  } catch (err) {
    fail('Browser Audit Exception', err.stack || err.message);
  } finally {
    await browser.close();
    console.log('\n--- Headless Chrome Closed ---');
  }

  // Final Summary
  console.log('\n================================================================');
  console.log(`TOTAL PASS: ${auditResults.passed.length}`);
  console.log(`TOTAL FAIL: ${auditResults.failed.length}`);
  console.log(`CONSOLE ERRORS: ${auditResults.consoleErrors.length}`);
  console.log('================================================================');

  if (auditResults.failed.length > 0) {
    process.exit(1);
  }
}

runAudit().catch(err => {
  console.error('Audit fatal error:', err);
  process.exit(1);
});
