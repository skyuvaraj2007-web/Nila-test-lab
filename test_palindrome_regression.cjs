/**
 * NILA TESTLAB AI — PALINDROME FIX REGRESSION TEST
 * Tests 5 scenarios through the actual live browser:
 *   1. Palindrome String Checker — C++ (primary fix target)
 *   2. Reverse a String — C++ (another single-token string problem)
 *   3. Sum of Two Integers — Python (numeric problem, ensure not broken)
 *   4. Array Rotation — Python (array problem, ensure not broken)
 *   5. Balanced Parentheses — C (previously working, ensure still working)
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:5173';
const SCREENSHOT_DIR = path.join(__dirname);
const RESULTS = [];

const SCENARIOS = [
  {
    id: 'TC-01',
    name: 'Palindrome String Checker — C++',
    language: 'C++',
    statement: `Palindrome String Checker

Given a string S consisting of lowercase English letters, determine whether it is a palindrome.
A palindrome reads the same forwards and backwards.

Input Format:
A single line containing string S.

Output Format:
Print YES if the string is a palindrome, NO otherwise.

Constraints:
1 <= |S| <= 1000
String consists of lowercase English letters only.

Sample Input:
madam

Sample Output:
YES`,
    expectNoSpaces: true,
    expectLowercase: true,
    expectNoDigits: true,
  },
  {
    id: 'TC-02',
    name: 'Reverse a String — C++',
    language: 'C++',
    statement: `Reverse a String

Given a string S, print the string reversed.

Input Format:
A single line containing the input string S.

Output Format:
Print the reversed string.

Constraints:
1 <= |S| <= 100
String consists of lowercase English letters only.

Sample Input:
hello

Sample Output:
olleh`,
    expectNoSpaces: true,
    expectLowercase: true,
    expectNoDigits: true,
  },
  {
    id: 'TC-03',
    name: 'Sum of Two Integers — Python',
    language: 'Python',
    statement: `Sum of Two Integers

Given two integers A and B, print their sum.

Input Format:
A single line containing two integers A and B separated by a space.

Output Format:
Print the sum A + B.

Constraints:
-1000 <= A, B <= 1000

Sample Input:
3 5

Sample Output:
8`,
    expectNoSpaces: false,
    expectLowercase: false,
    expectNoDigits: false,
  },
  {
    id: 'TC-04',
    name: 'Array Rotation — Python',
    language: 'Python',
    statement: `Array Rotation

Given an array of N integers and a rotation count K, rotate the array left by K positions and print the result.

Input Format:
Line 1: space-separated integers representing the array
Line 2: integer K (rotation count)

Output Format:
Print the rotated array elements space-separated.

Constraints:
1 <= N <= 100
0 <= K <= N
-100 <= array[i] <= 100

Sample Input:
1 2 3 4 5
2

Sample Output:
3 4 5 1 2`,
    expectNoSpaces: false,
    expectLowercase: false,
    expectNoDigits: false,
  },
  {
    id: 'TC-05',
    name: 'Balanced Parentheses — C',
    language: 'C',
    statement: `Balanced Parentheses

Given a string containing only the characters (, ), {, }, [ and ], determine if the input string is valid.
An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.

Input Format:
A single line containing the bracket string.

Output Format:
Print YES if balanced, NO otherwise.

Constraints:
1 <= |S| <= 10^4

Sample Input:
{[()]}

Sample Output:
YES`,
    expectNoSpaces: false,
    expectLowercase: false,
    expectNoDigits: false,
  },
];

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function saveScreenshot(page, scenarioId, label) {
  const fname = `palindrome_regression_${scenarioId}_${label}.png`;
  const fpath = path.join(SCREENSHOT_DIR, fname);
  await page.screenshot({ path: fpath, fullPage: false });
  console.log(`  📸 Screenshot: ${fname}`);
  return fpath;
}

async function waitForSelector(page, selector, timeout = 15000) {
  try {
    await page.waitForSelector(selector, { visible: true, timeout });
    return true;
  } catch {
    return false;
  }
}

async function runScenario(browser, scenario) {
  const result = {
    id: scenario.id,
    name: scenario.name,
    language: scenario.language,
    status: 'PENDING',
    generatedInputs: [],
    badInputs: [],
    errors: [],
    screenshots: [],
  };

  const page = await browser.newPage();
  page.setDefaultTimeout(30000);

  try {
    console.log(`\n${'='.repeat(70)}`);
    console.log(`Running: ${scenario.name}`);
    console.log(`${'='.repeat(70)}`);

    // Navigate
    await page.goto(BASE_URL, { waitUntil: 'networkidle2' });
    await delay(1000);

    // Go to Code Playground
    const playgroundLink = await page.$('a[href*="playground"], nav a, [data-page="playground"]');
    if (!playgroundLink) {
      // Try navigation
      await page.goto(`${BASE_URL}`, { waitUntil: 'networkidle2' });
      await delay(500);
    }

    // Click Code Playground or navigate to it
    const navLinks = await page.$$('nav a, .nav a, header a, [role="navigation"] a');
    let foundPlayground = false;
    for (const link of navLinks) {
      const text = await page.evaluate(el => el.textContent, link);
      if (text && text.toLowerCase().includes('playground')) {
        await link.click();
        foundPlayground = true;
        await delay(1000);
        break;
      }
    }

    if (!foundPlayground) {
      await page.goto(`${BASE_URL}/playground`, { waitUntil: 'networkidle2' });
      await delay(1000);
    }

    const ss1 = await saveScreenshot(page, scenario.id, '01_initial');
    result.screenshots.push(ss1);

    // Find question textarea or input
    let questionInput = await page.$('textarea[placeholder*="question"], textarea[placeholder*="Question"], textarea[placeholder*="problem"], textarea[placeholder*="Problem"], textarea[placeholder*="Enter"], textarea[name*="statement"], textarea[name*="question"]');
    
    if (!questionInput) {
      // Try any visible large textarea
      const textareas = await page.$$('textarea');
      for (const ta of textareas) {
        const visible = await page.evaluate(el => {
          const rect = el.getBoundingClientRect();
          return rect.width > 100 && rect.height > 50;
        }, ta);
        if (visible) {
          questionInput = ta;
          break;
        }
      }
    }

    if (!questionInput) {
      result.status = 'SETUP_FAILED';
      result.errors.push('Could not find question input textarea on Code Playground');
      await page.close();
      return result;
    }

    // Clear and type the question statement
    await questionInput.click({ clickCount: 3 });
    await page.keyboard.down('Control');
    await page.keyboard.press('KeyA');
    await page.keyboard.up('Control');
    await page.keyboard.press('Delete');
    await delay(300);
    await questionInput.type(scenario.statement, { delay: 2 });
    await delay(500);

    console.log('  ✓ Question statement entered');

    // Select language
    const langSelectors = await page.$$('select, [role="combobox"], [data-testid*="lang"]');
    let langSelected = false;
    for (const sel of langSelectors) {
      try {
        const tagName = await page.evaluate(el => el.tagName, sel);
        if (tagName === 'SELECT') {
          const options = await page.evaluate(el => Array.from(el.options).map(o => o.text), sel);
          const targetOption = options.find(o => o.toLowerCase().includes(scenario.language.toLowerCase()) ||
            (scenario.language === 'C++' && (o.includes('C++') || o.includes('cpp'))) ||
            (scenario.language === 'C' && (o === 'C' || o.trim() === 'C')));
          if (targetOption) {
            await page.select(`select:nth-of-type(${langSelectors.indexOf(sel) + 1})`, targetOption);
            langSelected = true;
            break;
          }
        }
      } catch {}
    }

    if (!langSelected) {
      // Try clicking language dropdown and selecting
      const langButtons = await page.$$('[data-lang], [data-language], button[class*="lang"]');
      for (const btn of langButtons) {
        const text = await page.evaluate(el => el.textContent, btn);
        if (text && text.toLowerCase().includes(scenario.language.toLowerCase())) {
          await btn.click();
          langSelected = true;
          break;
        }
      }
    }

    console.log(`  ${langSelected ? '✓' : '⚠'} Language selection: ${scenario.language}`);

    // Click Generate Test Cases button
    const buttons = await page.$$('button');
    let genButton = null;
    for (const btn of buttons) {
      const text = await page.evaluate(el => el.textContent || el.innerText, btn);
      if (text && (text.toLowerCase().includes('generate') || text.toLowerCase().includes('test case'))) {
        genButton = btn;
        break;
      }
    }

    if (!genButton) {
      result.status = 'SETUP_FAILED';
      result.errors.push('Could not find Generate Test Cases button');
      await page.close();
      return result;
    }

    await genButton.click();
    console.log('  ✓ Clicked Generate Test Cases');
    await delay(3000);

    const ss2 = await saveScreenshot(page, scenario.id, '02_generated');
    result.screenshots.push(ss2);

    // Extract generated test case inputs from the UI
    // Look for test case input cells/fields
    const inputCells = await page.$$('[data-testcase-input], .test-case-input, .tc-input, td:nth-child(2), .input-cell');
    const allInputTexts = [];

    if (inputCells.length > 0) {
      for (const cell of inputCells) {
        const text = await page.evaluate(el => el.textContent || el.innerText, cell);
        if (text && text.trim()) allInputTexts.push(text.trim());
      }
    }

    // Also try table rows
    if (allInputTexts.length === 0) {
      const rows = await page.$$('table tr, .test-row, [class*="test-case"]');
      for (const row of rows) {
        const text = await page.evaluate(el => el.textContent || el.innerText, row);
        if (text && text.trim() && !text.toLowerCase().includes('category') && !text.toLowerCase().includes('explanation')) {
          allInputTexts.push(text.trim());
        }
      }
    }

    // Try getting all text content from the test case viewer section
    const tcSection = await page.$('.test-cases, [class*="TestCase"], [data-section="testcases"], main');
    if (tcSection) {
      const pageText = await page.evaluate(el => el.innerText, tcSection);
      // Look for input patterns in the text
      const lines = pageText.split('\n').map(l => l.trim()).filter(Boolean);
      for (const line of lines) {
        // Single word (no spaces) lowercase = likely string input
        if (/^[a-z]+$/.test(line) && line.length >= 1 && line.length <= 50) {
          allInputTexts.push(line);
        }
        // Also capture what looks like bracket sequences
        if (/^[\(\)\[\]\{\}]+$/.test(line)) {
          allInputTexts.push(line);
        }
        // Numeric tuples
        if (/^-?\d+(\s+-?\d+)*$/.test(line)) {
          allInputTexts.push(line);
        }
      }
    }

    result.generatedInputs = [...new Set(allInputTexts)].slice(0, 10);
    console.log(`  Generated inputs found: ${result.generatedInputs.length}`);
    if (result.generatedInputs.length > 0) {
      console.log(`  Inputs: ${JSON.stringify(result.generatedInputs.slice(0, 5))}`);
    }

    // Check for bad inputs if this is a string problem with constraints
    if (scenario.expectNoSpaces || scenario.expectLowercase || scenario.expectNoDigits) {
      for (const inp of result.generatedInputs) {
        const hasSpace = scenario.expectNoSpaces && inp.includes(' ');
        const hasUpper = scenario.expectLowercase && /[A-Z]/.test(inp);
        const hasDigit = scenario.expectNoDigits && /\d/.test(inp);
        if (hasSpace || hasUpper || hasDigit) {
          result.badInputs.push({ input: inp, hasSpace, hasUpper, hasDigit });
        }
      }
    }

    if (result.badInputs.length > 0) {
      console.log(`  ⚠ BAD INPUTS detected: ${JSON.stringify(result.badInputs)}`);
      result.status = 'INPUT_CONTRACT_VIOLATION';
    } else {
      console.log(`  ✓ All generated inputs conform to contract`);
      result.status = 'INPUT_CONTRACT_OK';
    }

    const ss3 = await saveScreenshot(page, scenario.id, '03_final');
    result.screenshots.push(ss3);

  } catch (err) {
    console.error(`  ✗ Error: ${err.message}`);
    result.errors.push(err.message);
    result.status = 'ERROR';
    try {
      const ssErr = await saveScreenshot(page, scenario.id, '99_error');
      result.screenshots.push(ssErr);
    } catch {}
  } finally {
    await page.close();
  }

  return result;
}

async function main() {
  console.log('NILA TESTLAB AI — PALINDROME FIX REGRESSION TEST');
  console.log(`Base URL: ${BASE_URL}`);
  console.log(`Time: ${new Date().toISOString()}`);
  console.log('='.repeat(70));

  let browser;
  try {
    browser = await puppeteer.launch({
      headless: false,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1400,900'],
      defaultViewport: { width: 1400, height: 900 },
    });

    for (const scenario of SCENARIOS) {
      const result = await runScenario(browser, scenario);
      RESULTS.push(result);
    }

  } catch (err) {
    console.error('Fatal error:', err.message);
  } finally {
    if (browser) await browser.close();
  }

  // Write results JSON
  const resultsPath = path.join(SCREENSHOT_DIR, 'palindrome_regression_results.json');
  fs.writeFileSync(resultsPath, JSON.stringify(RESULTS, null, 2));

  // Print summary
  console.log('\n' + '='.repeat(70));
  console.log('REGRESSION TEST SUMMARY');
  console.log('='.repeat(70));

  let passed = 0;
  let failed = 0;
  let errors = 0;

  for (const r of RESULTS) {
    const icon = r.status === 'INPUT_CONTRACT_OK' ? '✅' : r.status === 'INPUT_CONTRACT_VIOLATION' ? '❌' : '⚠️';
    console.log(`${icon} ${r.id}: ${r.name}`);
    console.log(`   Status: ${r.status}`);
    if (r.badInputs.length > 0) {
      console.log(`   Bad inputs: ${JSON.stringify(r.badInputs)}`);
    }
    if (r.errors.length > 0) {
      console.log(`   Errors: ${r.errors.join('; ')}`);
    }

    if (r.status === 'INPUT_CONTRACT_OK') passed++;
    else if (r.status === 'INPUT_CONTRACT_VIOLATION') failed++;
    else errors++;
  }

  console.log('\n' + '-'.repeat(70));
  console.log(`Total: ${RESULTS.length} | Passed: ${passed} | Failed: ${failed} | Errors: ${errors}`);
  console.log(`Results saved: ${resultsPath}`);

  process.exit(failed > 0 || errors > 0 ? 1 : 0);
}

main();
