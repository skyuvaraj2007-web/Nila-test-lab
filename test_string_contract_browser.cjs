/**
 * REGRESSION TEST: Universal String Input Contract & Boundary Verification
 * Tests "Count Vowels and Consonants" (Java) and unseen "Capitalize First Letter of Words" (Python)
 * in real headless Chrome.
 */

const path = require('path');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

async function runStringProblem(page, p) {
  console.log(`\n>>> Testing [${p.lang.toUpperCase()}] "${p.title}"...`);
  await page.evaluate((prob) => {
    const ctx = window.__nila_app_context__;
    ctx.resetProblemState();
    ctx.setTitle(prob.title);
    ctx.setStatement(prob.statement);
    ctx.setSelectedLanguage(prob.lang);
    ctx.setReferenceLanguage(prob.lang);
    ctx.setReferenceCode(prob.refCode);
  }, p);
  await new Promise(r => setTimeout(r, 200));

  const analysis = await page.evaluate(async (prob) => {
    return await window.__nila_app_context__.analyzeProblem({
      statement: prob.statement,
      title: prob.title,
      language: prob.lang
    });
  }, p);
  await page.waitForFunction(() => !window.__nila_app_context__.isAnalyzing && window.__nila_app_context__.analysis !== null, { timeout: 15000 });
  const ctype = analysis?.input_schema?.contract_type;
  if (ctype !== 'STRING_SINGLE') {
    throw new Error(`Expected STRING_SINGLE, got ${ctype}`);
  }
  console.log(`  ✓ Contract: ${ctype}`);

  await page.evaluate(async () => {
    const ctx = window.__nila_app_context__;
    ctx.setTargetCount(5);
    return await ctx.generateTests({ test_case_count: 5 });
  });
  await page.waitForFunction(() => !window.__nila_app_context__.isGenerating && window.__nila_app_context__.testCases.length >= 5, { timeout: 20000 });

  const cases = await page.evaluate(() => window.__nila_app_context__.testCases.map(tc => ({
    id: tc.id,
    input: tc.input,
    validation_status: tc.validation_status
  })));

  if (cases.length < 5 || !cases.every(c => c.validation_status === 'VALID')) {
    throw new Error(`Invalid generated cases: ${JSON.stringify(cases)}`);
  }
  const hasNumericOnly = cases.some(c => /^-?\d+(\.\d+)?$/.test(c.input.trim()));
  const hasSpaces = cases.some(c => c.input.includes(' '));
  const lengths = cases.map(c => c.input.length);
  console.log(`  ✓ Generated ${cases.length} VALID cases; lengths=${JSON.stringify(lengths)}, hasSpaces=${hasSpaces}, hasNumericOnly=${hasNumericOnly}`);
  if (hasNumericOnly) throw new Error("Numeric-only input generated for string problem!");
  if (!hasSpaces) throw new Error("Expected at least one string with spaces!");
  if (!lengths.includes(1) || !lengths.includes(100)) {
    throw new Error(`Expected boundary lengths 1 and 100, got ${JSON.stringify(lengths)}`);
  }

  const refRes = await page.evaluate(async (prob) => {
    const ctx = window.__nila_app_context__;
    return await ctx.executeCustomReferenceSolution(prob.lang, prob.refCode, ctx.testCases);
  }, p);
  if (refRes?.overall_status !== 'SUCCESS') {
    throw new Error(`Ref execution failed: ${JSON.stringify(refRes)}`);
  }
  console.log(`  ✓ Reference execution: SUCCESS (${refRes.duration_ms}ms)`);

  await page.evaluate(() => {
    const ctx = window.__nila_app_context__;
    const map = {};
    (ctx.referenceResults?.results || []).forEach(r => {
      if (r.status === 'SUCCESS' && r.proposed_output) map[r.id] = r.proposed_output;
    });
    ctx.approveReferenceOutputs(map);
  });
  await new Promise(r => setTimeout(r, 300));

  const verifiedCount = await page.evaluate(() => window.__nila_app_context__.testCases.filter(tc => tc.verification_status === 'VERIFIED').length);
  if (verifiedCount !== 5) throw new Error(`Expected 5 verified cases, got ${verifiedCount}`);
  console.log(`  ✓ Approved: ${verifiedCount}/5 VERIFIED`);

  const passEval = await page.evaluate(async (prob) => {
    const ctx = window.__nila_app_context__;
    return await ctx.runTestSuite(ctx.testCases, prob.correctCode);
  }, p);
  if (passEval?.overall_status !== 'PASSED' || passEval?.passed !== 5) {
    throw new Error(`Correct student failed: ${JSON.stringify(passEval)}`);
  }
  console.log(`  ✓ Correct student: ${passEval.passed}/5 PASSED`);

  const failEval = await page.evaluate(async (prob) => {
    const ctx = window.__nila_app_context__;
    return await ctx.runTestSuite(ctx.testCases, prob.wrongCode);
  }, p);
  if (failEval?.overall_status === 'PASSED' || failEval?.passed > 0) {
    throw new Error(`Incorrect student not caught: ${JSON.stringify(failEval)}`);
  }
  console.log(`  ✓ Incorrect student caught: ${failEval.passed}/5 (${failEval.overall_status})`);
}

async function main() {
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

    await runStringProblem(page, {
      lang: "java",
      title: "Count Vowels and Consonants",
      statement: `Count Vowels and Consonants

Given a sentence of English letters and spaces (1 <= length <= 100), count the number of vowels and consonants and print them separated by a space.

Input Format:
A single line containing English letters and spaces.

Output Format:
Print VowelCount and ConsonantCount separated by a space.`,
      refCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextLine()) {
            String s = sc.nextLine().toLowerCase();
            int v = 0, c = 0;
            for (int i = 0; i < s.length(); i++) {
                char ch = s.charAt(i);
                if (ch >= 'a' && ch <= 'z') {
                    if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') v++;
                    else c++;
                }
            }
            System.out.println(v + " " + c);
        }
        sc.close();
    }
}`,
      correctCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (scanner.hasNextLine()) {
            String line = scanner.nextLine();
            int vowels = 0, cons = 0;
            for (char ch : line.toCharArray()) {
                char lower = Character.toLowerCase(ch);
                if (lower >= 'a' && lower <= 'z') {
                    if ("aeiou".indexOf(lower) >= 0) vowels++;
                    else cons++;
                }
            }
            System.out.println(vowels + " " + cons);
        }
        scanner.close();
    }
}`,
      wrongCode: `public class Main { public static void main(String[] args) { System.out.println("-1 -1"); } }`
    });

    await runStringProblem(page, {
      lang: "python",
      title: "Capitalize First Letter of Words",
      statement: `Capitalize First Letter of Words

Given a sentence S consisting of lowercase English letters and spaces, capitalize the first letter of each word and print the resulting sentence.

Constraints:
Length between 1 and 100.`,
      refCode: `import sys
s = sys.stdin.read().strip()
if s:
    print(" ".join(w[0].upper() + w[1:] for w in s.split()))`,
      correctCode: `import sys
text = sys.stdin.read().strip()
if text:
    words = text.split()
    print(" ".join(word.capitalize() for word in words))`,
      wrongCode: `print("INVALID")`
    });

    console.log(`\nConsole/Page errors: ${consoleErrors.length}`);
    console.log("ALL STRING CONTRACT & BOUNDARY BROWSER TESTS PASSED (2/2)");
  } finally {
    await browser.close();
  }
}

main().catch(e => {
  console.error("TEST FAILED:", e);
  process.exit(1);
});
