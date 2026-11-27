const path = require('path');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle2' });
  await page.waitForFunction(() => !!window.__nila_app_context__);

  // Test 1: input()
  const res1 = await page.evaluate(async () => {
    const service = (await import('/src/services/browserExecutionService.js')).default;
    const testCode = `n = input()
print("READ:", n)`;
    return await service.executeInBrowser({ language: 'python', source_code: testCode, stdin: 'hello world\n' });
  });

  console.log('--- TEST 1 (input()): ---');
  console.log(JSON.stringify(res1, null, 2));

  // Test 2: multiple input() calls
  const res2 = await page.evaluate(async () => {
    const service = (await import('/src/services/browserExecutionService.js')).default;
    const testCode = `a = input()
b = input()
print("SUM:", int(a) + int(b))`;
    return await service.executeInBrowser({ language: 'python', source_code: testCode, stdin: '10\n20' });
  });

  console.log('--- TEST 2 (multiple input() without trailing newline on last line): ---');
  console.log(JSON.stringify(res2, null, 2));

  // Test 3: sys.stdin.readline()
  const res3 = await page.evaluate(async () => {
    const service = (await import('/src/services/browserExecutionService.js')).default;
    const testCode = `import sys
lines = sys.stdin.readlines()
print("LINES COUNT:", len(lines))`;
    return await service.executeInBrowser({ language: 'python', source_code: testCode, stdin: '1 2 3 4 5' });
  });

  console.log('--- TEST 3 (sys.stdin.readlines()): ---');
  console.log(JSON.stringify(res3, null, 2));

  // Test 4: Array problem input: two lines vs one line
  const res4 = await page.evaluate(async () => {
    const service = (await import('/src/services/browserExecutionService.js')).default;
    const testCode = `n = int(input())
arr = [int(x) for x in input().split()]
print(sum(arr))`;
    return await service.executeInBrowser({ language: 'python', source_code: testCode, stdin: '1 2 3 4 5' });
  });

  console.log('--- TEST 4 (two-line input() code with single-line test input): ---');
  console.log(JSON.stringify(res4, null, 2));

  await browser.close();
})();
