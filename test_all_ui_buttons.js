const path = require('path');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

async function testAllButtons() {
  console.log('====================================================');
  console.log('UI BUTTONS & WORKFLOW COMPREHENSIVE AUDIT');
  console.log('====================================================\n');

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  let passed = 0;
  let total = 0;

  function report(name, ok, detail) {
    total++;
    if (ok) {
      passed++;
      console.log(`[PASS] ${name}`);
      if (detail) console.log(`       -> ${detail}`);
    } else {
      console.error(`[FAIL] ${name}`);
      if (detail) console.error(`       -> ${detail}`);
    }
  }

  // React-safe controlled value setter
  async function setControlledValue(selector, value, index = 0) {
    await page.evaluate((sel, val, idx) => {
      const els = document.querySelectorAll(sel);
      const el = els[idx];
      if (el) {
        const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
        setter.call(el, val);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }, selector, value, index);
  }

  // Helper to click button by text or title
  async function clickButtonWithText(matchText) {
    return page.evaluate((text) => {
      const btns = Array.from(document.querySelectorAll('button'));
      const target = btns.find(b => b.innerText.toLowerCase().includes(text.toLowerCase()) || (b.title && b.title.toLowerCase().includes(text.toLowerCase())));
      if (target) {
        target.click();
        return true;
      }
      return false;
    }, matchText);
  }

  // 1. Navigate to Code Playground
  await page.goto('http://localhost:5173/#code-playground', { waitUntil: 'networkidle0' });
  await page.waitForSelector('textarea');

  // Button 1: Language Selector Dropdown -> JavaScript
  await page.select('select', 'javascript');
  await new Promise(r => setTimeout(r, 600));
  const jsCode = await page.$eval('textarea', el => el.value);
  report('Playground: Language Selector changes language and updates template to JS', jsCode.includes('findMaxAverage'), `Template: "${jsCode.split('\n')[0]}"`);

  // Switch back to Python
  await page.select('select', 'python');
  await new Promise(r => setTimeout(r, 600));
  const pyCode = await page.$eval('textarea', el => el.value);
  report('Playground: Language Selector changes back to Python and updates template', pyCode.includes('find_max_average'), `Template: "${pyCode.split('\n')[0]}"`);

  // Button 2: Reset Button
  await setControlledValue('textarea', '# dirty user text', 0);
  await new Promise(r => setTimeout(r, 200));
  await clickButtonWithText('Reset');
  await new Promise(r => setTimeout(r, 400));
  const restoredCode = await page.$eval('textarea', el => el.value);
  report('Playground: "Reset" button restores language boilerplate template', restoredCode.includes('find_max_average'), 'Boilerplate template restored');

  // Button 3: Clear Button
  await clickButtonWithText('Clear editor and terminal');
  await new Promise(r => setTimeout(r, 400));
  const clearedCode = await page.$eval('textarea', el => el.value);
  report('Playground: "Clear" button clears code editor and terminal', clearedCode === '', `Code length: ${clearedCode.length}`);

  // Button 4: Run Code button with custom Python code and STDIN
  await setControlledValue('textarea', 'import sys\nname = sys.stdin.read().strip()\nprint(f"Hello, {name}!")\n', 0);
  await setControlledValue('textarea', 'Nila Automation Tester', 1);
  await new Promise(r => setTimeout(r, 300));

  await clickButtonWithText('Run Code');
  await new Promise(r => setTimeout(r, 2500));
  const terminalText = await page.$eval('.bg-slate-950', el => el.innerText);
  report(
    'Playground: "Run Code" button executes code, reads stdin, and updates terminal',
    terminalText.includes('Hello, Nila Automation Tester!') && terminalText.includes('SUCCESS'),
    `Terminal Output: "${terminalText.replace(/\s+/g, ' ').substring(0, 80)}"`
  );

  // Button 5: Clear STDIN button
  await page.evaluate(() => {
    const panels = Array.from(document.querySelectorAll('.bg-white'));
    const stdinPanel = panels.find(p => p.innerText.includes('STANDARD INPUT'));
    if (stdinPanel) {
      const clearBtn = Array.from(stdinPanel.querySelectorAll('button')).find(b => b.innerText.includes('Clear'));
      if (clearBtn) clearBtn.click();
    }
  });
  await new Promise(r => setTimeout(r, 300));
  const textareas = await page.$$('textarea');
  const stdinVal = await page.evaluate(el => el.value, textareas[1]);
  report('Playground: "Clear" button on STDIN panel clears input', stdinVal === '', `Stdin is empty: ${stdinVal === ''}`);

  // Button 6: Run Test Harness button navigates to Test Execution
  await clickButtonWithText('Run Test Harness');
  await new Promise(r => setTimeout(r, 1000));
  const currentHash = await page.evaluate(() => window.location.hash);
  report('Playground: "Run Test Harness" button navigates to Test Execution view', currentHash === '#test-execution', `Current URL Hash: ${currentHash}`);

  // ----------------- TEST EXECUTION PAGE -----------------
  // 1. Dashboard: Click Example template to populate question
  await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle0' });
  await page.waitForSelector('textarea');
  await clickButtonWithText('Sliding Window Maximum');
  await new Promise(r => setTimeout(r, 600));

  // Click "Analyze Question"
  await clickButtonWithText('Analyze Question');
  await page.waitForFunction(() => window.location.hash === '#question-analysis', { timeout: 8000 });
  await new Promise(r => setTimeout(r, 800));

  // Click "Proceed to Test Case Generator"
  await clickButtonWithText('Proceed to Test Case Generator');
  await page.waitForFunction(() => window.location.hash === '#test-case-generator', { timeout: 8000 });
  await new Promise(r => setTimeout(r, 800));

  // Click "Generate Test Cases"
  await clickButtonWithText('Generate Test Cases');
  await page.waitForFunction(() => window.location.hash === '#test-case-viewer', { timeout: 8000 });
  await new Promise(r => setTimeout(r, 800));

  // Set valid solution code in playground
  await page.goto('http://localhost:5173/#code-playground', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));
  const validSol = `def find_max_average(nums: list, k: int) -> float:
    curr_sum = sum(nums[:k])
    max_sum = curr_sum
    for i in range(k, len(nums)):
        curr_sum += nums[i] - nums[i - k]
        if curr_sum > max_sum:
            max_sum = curr_sum
    return max_sum / k

import sys
raw = sys.stdin.read().strip()
if raw:
    lines = [l.strip() for l in raw.split("\\n") if l.strip()]
    nums = [int(x) for x in lines[0].split()]
    k = int(lines[1]) if len(lines) > 1 else nums.pop()
    print(f"{find_max_average(nums, k):.5f}")
`;
  await setControlledValue('textarea', validSol, 0);

  // Navigate to Test Execution
  await page.goto('http://localhost:5173/#test-execution', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));

  // Button 7: "View Playground Code" button
  await clickButtonWithText('View Playground Code');
  await new Promise(r => setTimeout(r, 600));
  const backToPlayground = await page.evaluate(() => window.location.hash);
  report('Test Execution: "View Playground Code" button navigates to Playground', backToPlayground === '#code-playground', `Hash: ${backToPlayground}`);

  // Return to Test Execution
  await page.goto('http://localhost:5173/#test-execution', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));

  // Button 8: Filter Pills
  await clickButtonWithText('boundary');
  await new Promise(r => setTimeout(r, 500));
  const selectedText = await page.$eval('.text-blue-600.font-bold', el => el.innerText);
  report('Test Execution: Filter pills update active selection matrix', selectedText.includes('of') && !selectedText.includes('0 of'), `Selection text: "${selectedText}"`);

  // Switch back to "All"
  await clickButtonWithText('all');
  await new Promise(r => setTimeout(r, 500));

  // Button 9: Individual test case checkbox toggling
  const checkboxes = await page.$$('input[type="checkbox"]');
  if (checkboxes.length > 0) {
    const initialChecked = await page.evaluate(el => el.checked, checkboxes[0]);
    await checkboxes[0].click();
    const afterClick = await page.evaluate(el => el.checked, checkboxes[0]);
    report('Test Execution: Individual test vector checkbox toggles selection state', initialChecked !== afterClick, `Toggled checkbox 0: ${initialChecked} -> ${afterClick}`);
    if (!afterClick) await checkboxes[0].click();
  }

  // Button 10: "Run Selected Tests" button executes real suite
  await clickButtonWithText('Selected Tests');
  await new Promise(r => setTimeout(r, 4000));

  // Query metrics cards
  const metricValues = await page.$$eval('.bg-white.rounded-xl.border .text-2xl', els => els.map(e => e.innerText));
  const totalCount = parseInt(metricValues[0] || '0', 10);
  const passedCount = parseInt(metricValues[1] || '0', 10);
  report(
    'Test Execution: "Run Selected Tests" executes code and renders verified metrics',
    totalCount > 0 && passedCount > 0,
    `Total Evaluated: ${metricValues[0]}, Passed: ${metricValues[1]}, Failed: ${metricValues[2]}, Time: ${metricValues[3]}`
  );

  console.log('\n====================================================');
  console.log(`UI AUDIT SUMMARY: ${passed} / ${total} TESTS PASSED (${Math.round((passed/total)*100)}%)`);
  console.log('====================================================\n');

  await browser.close();
}

testAllButtons().catch(err => {
  console.error('UI Audit Error:', err);
  process.exit(1);
});
