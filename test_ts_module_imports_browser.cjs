/**
 * REGRESSION TEST: TypeScript ES Module Imports & Reference Execution in Browser
 * Verifies Sucrase 'imports' + 'typescript' transpilation, fs stdin mock,
 * unsupported module rejection, interfaces/types, duplicate price sorting,
 * syntax errors, and full student evaluation in real Chrome.
 */

const path = require('path');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

async function runTests() {
  console.log("================================================================================");
  console.log("   TYPESCRIPT MODULE IMPORT & REFERENCE EXECUTION REGRESSION AUDIT");
  console.log("================================================================================\n");

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: "new",
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,900']
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  page.on('pageerror', err => consoleErrors.push(err.message));

  try {
    await page.goto("http://localhost:5173", { waitUntil: "networkidle2", timeout: 30000 });
    await page.waitForFunction(() => typeof window.__nila_app_context__ !== 'undefined', { timeout: 15000 });

    // -------------------------------------------------------------------------
    // TEST 1: Exact Reproduction - Sort Products by Price with `import * as fs from 'fs'`
    // -------------------------------------------------------------------------
    console.log("[1] Testing Sort Products by Price (import * as fs from 'fs', duplicate prices, interfaces)...");
    const prodProblem = {
      lang: "typescript",
      title: "Sort Products by Price",
      statement: `Sort Products by Price

Given N products with product name and price, sort products in descending order of price. If two products have equal price, sort them alphabetically by name in ascending order.

Input Format:
The first line contains integer N.
The next N lines each contain ProductName Price.

Output Format:
Print N lines, each containing ProductName Price.

Constraints:
1 <= N <= 100
0 <= Price <= 10000

Sample Input:
3
Laptop 50000
Mouse 1000
Keyboard 1000

Sample Output:
Laptop 50000
Keyboard 1000
Mouse 1000`,
      refCode: `import * as fs from 'fs';

interface Product {
    name: string;
    price: number;
}

const raw: string = fs.readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines: string[] = raw.split('\\n').map((l: string) => l.trim()).filter(Boolean);
    const n: number = parseInt(lines[0], 10);
    const products: Product[] = [];
    for (let i = 1; i <= n && i < lines.length; i++) {
        const parts: string[] = lines[i].split(/\\s+/);
        if (parts.length >= 2) {
            products.push({ name: parts[0], price: parseInt(parts[1], 10) });
        }
    }
    products.sort((a: Product, b: Product) => (b.price - a.price) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const p of products) {
        console.log(\`\${p.name} \${p.price}\`);
    }
}
`,
      correctCode: `import { readFileSync } from 'fs';

type Entry = { title: string; cost: number };

const data: string = readFileSync(0, 'utf-8').trim();
if (data) {
    const tokens: string[] = data.split(/\\s+/);
    const count: number = Number(tokens[0]);
    const list: Entry[] = [];
    for (let i = 0; i < count; i++) {
        const nm = tokens[1 + 2 * i];
        const pr = Number(tokens[2 + 2 * i]);
        if (nm !== undefined && !isNaN(pr)) list.push({ title: nm, cost: pr });
    }
    list.sort((x, y) => (y.cost - x.cost) || (x.title < y.title ? -1 : x.title > y.title ? 1 : 0));
    list.forEach(item => console.log(\`\${item.title} \${item.cost}\`));
}
`,
      wrongCode: `console.log("undefined NaN");`
    };

    await page.evaluate((p) => {
      const ctx = window.__nila_app_context__;
      ctx.resetProblemState();
      ctx.setTitle(p.title);
      ctx.setStatement(p.statement);
      ctx.setSelectedLanguage(p.lang);
      ctx.setReferenceLanguage(p.lang);
      ctx.setReferenceCode(p.refCode);
    }, prodProblem);
    await new Promise(r => setTimeout(r, 200));

    await page.evaluate(async (p) => {
      return await window.__nila_app_context__.analyzeProblem({
        statement: p.statement,
        title: p.title,
        language: p.lang
      });
    }, prodProblem);
    await page.waitForFunction(() => !window.__nila_app_context__.isAnalyzing && window.__nila_app_context__.analysis !== null, { timeout: 15000 });

    await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      ctx.setTargetCount(5);
      return await ctx.generateTests({ test_case_count: 5 });
    });
    await page.waitForFunction(() => !window.__nila_app_context__.isGenerating && window.__nila_app_context__.testCases.length >= 5, { timeout: 20000 });

    const refRes = await page.evaluate(async (p) => {
      const ctx = window.__nila_app_context__;
      return await ctx.executeCustomReferenceSolution(p.lang, p.refCode, ctx.testCases);
    }, prodProblem);

    if (refRes?.overall_status !== 'SUCCESS') {
      throw new Error(`Sort Products by Price ref execution failed: ${JSON.stringify(refRes)}`);
    }
    console.log(`  ✓ Reference Execution: SUCCESS (${refRes.duration_ms}ms), Sample Output:\n    ${refRes.results[0].proposed_output.replace(/\n/g, ' | ')}`);

    await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      const map = {};
      (ctx.referenceResults?.results || []).forEach(r => {
        if (r.status === 'SUCCESS' && r.proposed_output) map[r.id] = r.proposed_output;
      });
      ctx.approveReferenceOutputs(map);
    });
    await new Promise(r => setTimeout(r, 300));

    const passEval = await page.evaluate(async (p) => {
      const ctx = window.__nila_app_context__;
      return await ctx.runTestSuite(ctx.testCases, p.correctCode);
    }, prodProblem);
    if (passEval?.overall_status !== 'PASSED' || passEval?.passed !== 5) {
      throw new Error(`Correct student failed: ${JSON.stringify(passEval)}`);
    }
    console.log(`  ✓ Correct Student (named import { readFileSync } from 'fs'): ${passEval.passed}/5 PASSED`);

    const failEval = await page.evaluate(async (p) => {
      const ctx = window.__nila_app_context__;
      return await ctx.runTestSuite(ctx.testCases, p.wrongCode);
    }, prodProblem);
    if (failEval?.overall_status === 'PASSED' || failEval?.passed > 0) {
      throw new Error(`Incorrect student was not rejected: ${JSON.stringify(failEval)}`);
    }
    console.log(`  ✓ Incorrect Student Rejected: ${failEval.passed}/5 (${failEval.overall_status})`);

    // -------------------------------------------------------------------------
    // TEST 2: TypeScript without imports (direct stdin)
    // -------------------------------------------------------------------------
    console.log("\n[2] Testing TypeScript without imports (direct stdin)...");
    const noImportEval = await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      return await ctx.runTestSuite(
        [{ id: 'T1', input: '5\n1 2 3 4 5', expected_output: '15' }],
        `const nums: number[] = stdin.trim().split(/\\s+/).map(Number).slice(1); console.log(nums.reduce((a, b) => a + b, 0));`
      );
    });
    if (noImportEval?.overall_status !== 'PASSED') throw new Error(`No-import TS failed: ${JSON.stringify(noImportEval)}`);
    console.log("  ✓ TypeScript without imports: PASSED");

    // -------------------------------------------------------------------------
    // TEST 3: TypeScript export + type annotations
    // -------------------------------------------------------------------------
    console.log("\n[3] Testing TypeScript export + interface/type annotations...");
    const exportEval = await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      return await ctx.runTestSuite(
        [{ id: 'T2', input: '7', expected_output: '49' }],
        `export interface Box { val: number; }\nexport const sq = (b: Box): number => b.val * b.val;\nconst n: number = parseInt(stdin.trim(), 10);\nconsole.log(sq({ val: n }));`
      );
    });
    if (exportEval?.overall_status !== 'PASSED') throw new Error(`Export/interface TS failed: ${JSON.stringify(exportEval)}`);
    console.log("  ✓ TypeScript export + interface/type annotations: PASSED");

    // -------------------------------------------------------------------------
    // TEST 4: Unsupported Node.js import (`import * as http from 'http'`) MUST be rejected
    // -------------------------------------------------------------------------
    console.log("\n[4] Testing unsupported Node.js import rejection (http)...");
    const badImportEval = await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      return await ctx.runTestSuite(
        [{ id: 'T3', input: '1', expected_output: '1' }],
        `import * as http from 'http';\nconsole.log(typeof http);`
      );
    });
    if (badImportEval?.overall_status !== 'RUNTIME_ERROR' || !String(badImportEval?.results?.[0]?.error_message || '').includes('not supported in browser sandbox')) {
      throw new Error(`Unsupported import was not properly rejected: ${JSON.stringify(badImportEval)}`);
    }
    console.log(`  ✓ Unsupported Node.js import ('http') explicitly rejected: ${badImportEval.overall_status}`);

    // -------------------------------------------------------------------------
    // TEST 5: TypeScript syntax error
    // -------------------------------------------------------------------------
    console.log("\n[5] Testing TypeScript syntax error...");
    const syntaxEval = await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      return await ctx.runTestSuite(
        [{ id: 'T4', input: '1', expected_output: '1' }],
        `const broken: number = ;`
      );
    });
    if (syntaxEval?.overall_status !== 'COMPILATION_ERROR') {
      throw new Error(`Syntax error expected COMPILATION_ERROR, got ${JSON.stringify(syntaxEval)}`);
    }
    console.log("  ✓ TypeScript syntax error: COMPILATION_ERROR");

    console.log(`\nConsole/Page errors: ${consoleErrors.length}`);
    console.log("================================================================================");
    console.log("ALL TYPESCRIPT MODULE & EXECUTION REGRESSION TESTS PASSED (5/5)");
    console.log("================================================================================");
  } finally {
    await browser.close();
  }
}

runTests().catch(err => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
