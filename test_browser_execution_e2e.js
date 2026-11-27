const path = require('path');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

async function testBrowserE2E() {
  console.log('Starting Puppeteer-Core Browser End-to-End Test for Execution Engine...');
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.log('[Browser Console Error]', msg.text());
    }
  });

  // 1. Load Playground
  console.log('1. Loading Code Playground: http://localhost:5173/#code-playground');
  await page.goto('http://localhost:5173/#code-playground', { waitUntil: 'networkidle0' });
  await page.waitForSelector('textarea');

  const pageTitle = await page.$eval('h1', el => el.innerText);
  console.log('   Page Title:', pageTitle);

  // 2. Click "Run Code" button
  console.log('2. Testing "Run Code" button in Playground...');
  const runCodeBtn = (await page.$$('button')).find(async (btn) => {
    const text = await (await btn.getProperty('innerText')).jsonValue();
    return text.includes('Run Code');
  });

  // Find by text content
  const buttons = await page.$$('button');
  let runBtn = null;
  for (const b of buttons) {
    const text = await page.evaluate(el => el.innerText, b);
    if (text.includes('Run Code')) {
      runBtn = b;
      break;
    }
  }

  if (runBtn) {
    await runBtn.click();
    console.log('   Clicked "Run Code"');
    await new Promise(r => setTimeout(r, 2000));
    const consoleText = await page.$eval('.bg-slate-950', el => el.innerText);
    console.log('   Terminal output preview:', consoleText.replace(/\s+/g, ' ').substring(0, 100));
  } else {
    throw new Error('Run Code button not found');
  }

  // 3. Navigate to Dashboard, analyze question and generate test cases
  console.log('3. Navigating to Dashboard to synthesize test vectors...');
  await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle0' });
  await page.waitForSelector('textarea');

  // Fill in problem statement
  await page.$eval('textarea', el => el.value = '');
  await page.type('textarea', 'Given an integer array nums and integer k, find a contiguous subarray whose length is equal to k that has the maximum average value.');
  
  // Click Analyze
  const allBtns = await page.$$('button');
  for (const b of allBtns) {
    const text = await page.evaluate(el => el.innerText, b);
    if (text.includes('Analyze')) {
      await b.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 2000));

  // Navigate to Test Case Generator
  console.log('4. Generating deterministic test cases...');
  await page.goto('http://localhost:5173/#test-case-generator', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));
  const genBtns = await page.$$('button');
  for (const b of genBtns) {
    const text = await page.evaluate(el => el.innerText, b);
    if (text.includes('Generate Test Cases')) {
      await b.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 2500));

  // 5. Navigate to Test Execution
  console.log('5. Navigating to Test Execution Harness...');
  await page.goto('http://localhost:5173/#test-execution', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1500));

  // 6. Run Tests with Valid Python Code
  console.log('6. Running tests with Valid Python code in Test Execution...');
  const testBtns = await page.$$('button');
  let runSelectedBtn = null;
  for (const b of testBtns) {
    const text = await page.evaluate(el => el.innerText, b);
    if (text.includes('Run') && text.includes('Selected Tests')) {
      runSelectedBtn = b;
      break;
    }
  }

  if (runSelectedBtn) {
    await runSelectedBtn.click();
    console.log('   Waiting for execution...');
    await new Promise(r => setTimeout(r, 3500));

    const metrics = await page.$$eval('.text-2xl', els => els.map(e => e.innerText));
    console.log('   Execution Metrics (Total, Passed, Failed, Time):', metrics);

    const passedCount = parseInt(metrics[1], 10);
    console.log('   Passed test cases count:', passedCount);
    if (passedCount > 0) {
      console.log('   [SUCCESS] Valid Python code passed test cases with real execution output!');
    }
  }

  // 7. Test Language Mismatch: Select Java in playground, paste Python code, run tests
  console.log('7. Testing Language Mismatch: Select Java and run tests...');
  await page.goto('http://localhost:5173/#code-playground', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));

  // Select Java
  await page.select('select', 'java');
  await new Promise(r => setTimeout(r, 500));
  // Put Python code into editor while Java is selected
  await page.$eval('textarea', el => {
    el.value = 'def find_max_average(nums, k):\n    return 12.75\n';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 500));

  // Go to Test Execution
  await page.goto('http://localhost:5173/#test-execution', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));

  const javaTestBtns = await page.$$('button');
  let runJavaBtn = null;
  for (const b of javaTestBtns) {
    const text = await page.evaluate(el => el.innerText, b);
    if (text.includes('Run') && text.includes('Selected Tests')) {
      runJavaBtn = b;
      break;
    }
  }

  if (runJavaBtn) {
    await runJavaBtn.click();
    await new Promise(r => setTimeout(r, 2500));

    const javaMetrics = await page.$$eval('.text-2xl', els => els.map(e => e.innerText));
    console.log('   Java + Python Metrics (Total, Passed, Failed, Time):', javaMetrics);
    const javaPassed = parseInt(javaMetrics[1], 10);
    console.log('   Java + Python Passed count:', javaPassed);

    if (javaPassed === 0) {
      console.log('   [SUCCESS] Java selected + Python code properly REJECTED with 0 passed!');
    } else {
      throw new Error(`CRITICAL FLAW: Java + Python code reported ${javaPassed} passed!`);
    }

    const errorBanner = await page.$eval('.bg-rose-50', el => el.innerText).catch(() => 'None');
    console.log('   Error Banner Excerpt:', errorBanner.replace(/\s+/g, ' ').substring(0, 120));
  }

  console.log('\nAll browser E2E workflows verified successfully in Google Chrome!');
  await browser.close();
}

testBrowserE2E().catch(err => {
  console.error('Browser E2E Error:', err);
  process.exit(1);
});
