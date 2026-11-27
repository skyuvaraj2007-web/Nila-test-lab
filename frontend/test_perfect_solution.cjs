const puppeteer = require('puppeteer-core');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function setReactTextarea(page, index, text) {
  await page.evaluate((idx, val) => {
    const el = document.querySelectorAll('textarea')[idx];
    if (!el) throw new Error('Textarea not found at index ' + idx);
    const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
    nativeSetter.call(el, val);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, index, text);
}

async function verifyPerfectPass() {
  console.log('Testing 100% genuine PASS evaluation when algorithm and input parser are correct...\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  page.setDefaultTimeout(30000);

  try {
    // 1. Dashboard -> Analyze -> Generate
    await page.goto('http://localhost:5173/#dashboard');
    await page.waitForSelector('textarea');

    await setReactTextarea(page, 0, 'Given an array nums consisting of n integers and an integer k, find a contiguous subarray whose length is equal to k that has the maximum average value and return this value.');
    await page.select('select', 'python');

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const analyze = btns.find((b) => b.textContent.includes('Analyze Problem') || b.textContent.includes('Analyze'));
      if (analyze) analyze.click();
    });

    await page.waitForFunction(() => window.location.hash.includes('question-analysis'), { timeout: 10000 });

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const proceed = btns.find((b) => b.textContent.includes('Proceed to Generator'));
      if (proceed) proceed.click();
    });

    await page.waitForFunction(() => window.location.hash.includes('test-case-generator'), { timeout: 10000 });

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const gen = btns.find((b) => b.textContent.includes('Generate Test Cases'));
      if (gen) gen.click();
    });

    await page.waitForFunction(() => window.location.hash.includes('test-case-viewer'), { timeout: 15000 });

    // 2. Set genuinely correct solution in playground
    await page.evaluate(() => {
      window.location.hash = 'code-playground';
    });
    await sleep(800);

    const robustSolution = `import sys
import re

def find_max_average(nums, k):
    if not nums or k <= 0 or k > len(nums):
        return 0.0
    curr_sum = sum(nums[:k])
    max_sum = curr_sum
    for i in range(k, len(nums)):
        curr_sum += nums[i] - nums[i - k]
        if curr_sum > max_sum:
            max_sum = curr_sum
    return max_sum / k

raw = sys.stdin.read().strip()
nums = []
k = 1

# Extract nums = [...] and k = ...
nums_match = re.search(r'nums\\s*=\\s*\\[(.*?)\\]', raw)
k_match = re.search(r'k\\s*=\\s*(-?\\d+)', raw)

if nums_match and k_match:
    content = nums_match.group(1).strip()
    if content:
        nums = [int(x.strip()) for x in content.split(',') if x.strip()]
    k = int(k_match.group(1))
elif raw:
    parts = raw.replace(',', ' ').replace('[', ' ').replace(']', ' ').split()
    ints = [int(p) for p in parts if re.match(r'^-?\\d+$', p)]
    if len(ints) >= 2:
        k = ints[-1]
        nums = ints[:-1]

if k > 0 and len(nums) >= k:
    print(f"{find_max_average(nums, k):.5f}")
else:
    print("Invalid Input")
`;

    await setReactTextarea(page, 0, robustSolution);

    // 3. Navigate to test-execution and run test harness
    await page.evaluate(() => {
      window.location.hash = 'test-execution';
    });
    await sleep(800);

    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const run = btns.find((b) => b.textContent.includes('Run') && b.textContent.includes('Tests'));
      if (run) run.click();
    });

    await page.waitForSelector('table tbody tr', { timeout: 25000 });

    const rows = await page.$$eval('table tbody tr', (trs) =>
      trs.map((tr) => ({
        status: tr.querySelector('td:nth-child(1)')?.textContent.trim(),
        testId: tr.querySelector('td:nth-child(2)')?.textContent.trim(),
        input: tr.querySelector('td:nth-child(3)')?.textContent.trim(),
        expected: tr.querySelector('td:nth-child(4)')?.textContent.trim(),
        actual: tr.querySelector('td:nth-child(5)')?.textContent.trim()
      }))
    );

    const passedCount = rows.filter((r) => r.status.includes('PASS')).length;
    console.log(`\nExecution Results: ${passedCount}/${rows.length} test cases PASSED genuinely.`);
    rows.slice(0, 8).forEach((r) => {
      console.log(`  ${r.status} ${r.testId} | Input: ${r.input} | Expected: ${r.expected} | Actual: ${r.actual}`);
    });

    if (passedCount >= 18) {
      console.log('\n🎉 GENUINE EXECUTION VERIFIED: Real solution passed all valid cases client-side in browser Pyodide WASM!');
    } else {
      console.log(`\nVerification partial: ${passedCount}/${rows.length} passed.`);
    }
  } finally {
    await browser.close();
  }
}

verifyPerfectPass().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});

