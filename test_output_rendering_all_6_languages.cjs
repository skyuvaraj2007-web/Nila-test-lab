/**
 * COMPLETE OUTPUT RENDERING & DISPLAY AUDIT ACROSS ALL 6 SUPPORTED LANGUAGES
 * Python, JavaScript, TypeScript, C, C++, Java
 */

const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ARTIFACT_DIR = "C:\\Users\\Yuvaraj\\.gemini\\antigravity\\brain\\7602e4d2-cb2d-47fd-8257-1e0c48c49f1c\\output_audit_screenshots";
const LOCAL_DIR = "d:\\nila testlab\\output_audit_screenshots";
if (!fs.existsSync(ARTIFACT_DIR)) fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
if (!fs.existsSync(LOCAL_DIR)) fs.mkdirSync(LOCAL_DIR, { recursive: true });

function saveShot(page, name) {
  return page.screenshot({ path: path.join(LOCAL_DIR, name), fullPage: true }).then(() => {
    fs.copyFileSync(path.join(LOCAL_DIR, name), path.join(ARTIFACT_DIR, name));
  });
}

const LANG_TESTS = [
  {
    lang: 'python',
    name: 'Python 3',
    code: `import sys
mode = sys.stdin.read().strip()
if mode == "single":
    print("42")
elif mode == "multi":
    print("l 2")
    print("e 2")
    print("v 1")
elif mode == "twenty":
    for i in range(1, 23):
        print(f"line_{i:02d} value={i*10}")
elif mode == "long":
    print("A" * 160)
elif mode == "unicode":
    print("வணக்கம் αβγ")
elif mode == "spaces":
    print("  a   b  ")
elif mode == "special":
    print("!@#$%^&*()_+-=[]{}|;':\\",.<>?/")
elif mode == "empty":
    pass
`,
    wrongCode: `print("WRONG_OUTPUT")`
  },
  {
    lang: 'javascript',
    name: 'JavaScript',
    code: `const mode = (typeof stdin !== 'undefined' ? stdin : '').trim();
if (mode === "single") console.log("42");
else if (mode === "multi") { console.log("l 2"); console.log("e 2"); console.log("v 1"); }
else if (mode === "twenty") { for (let i = 1; i <= 22; i++) console.log("line_" + String(i).padStart(2, '0') + " value=" + (i * 10)); }
else if (mode === "long") console.log("A".repeat(160));
else if (mode === "unicode") console.log("வணக்கம் αβγ");
else if (mode === "spaces") console.log("  a   b  ");
else if (mode === "special") console.log("!@#$%^&*()_+-=[]{}|;':\\",.<>?/");
`,
    wrongCode: `console.log("WRONG_OUTPUT");`
  },
  {
    lang: 'typescript',
    name: 'TypeScript',
    code: `const mode: string = (typeof stdin !== 'undefined' ? stdin : '').trim();
if (mode === "single") console.log("42");
else if (mode === "multi") { console.log("l 2"); console.log("e 2"); console.log("v 1"); }
else if (mode === "twenty") { for (let i: number = 1; i <= 22; i++) console.log(\`line_\${String(i).padStart(2, '0')} value=\${i * 10}\`); }
else if (mode === "long") console.log("A".repeat(160));
else if (mode === "unicode") console.log("வணக்கம் αβγ");
else if (mode === "spaces") console.log("  a   b  ");
else if (mode === "special") console.log("!@#$%^&*()_+-=[]{}|;':\\",.<>?/");
`,
    wrongCode: `console.log("WRONG_OUTPUT");`
  },
  {
    lang: 'c',
    name: 'C',
    code: `#include <stdio.h>
#include <string.h>
int main() {
    char mode[64] = {0};
    if (scanf("%63s", mode) != 1) return 0;
    if (strcmp(mode, "single") == 0) printf("42\\n");
    else if (strcmp(mode, "multi") == 0) printf("l 2\\ne 2\\nv 1\\n");
    else if (strcmp(mode, "twenty") == 0) { for (int i = 1; i <= 22; i++) printf("line_%02d value=%d\\n", i, i * 10); }
    else if (strcmp(mode, "long") == 0) { for (int i = 0; i < 160; i++) putchar('A'); putchar('\\n'); }
    else if (strcmp(mode, "unicode") == 0) printf("வணக்கம் αβγ\\n");
    else if (strcmp(mode, "spaces") == 0) printf("  a   b  \\n");
    else if (strcmp(mode, "special") == 0) printf("!@#$%%^&*()_+-=[]{}|;':\\",.<>?/\\n");
    return 0;
}
`,
    wrongCode: `#include <stdio.h>\nint main(){ printf("WRONG_OUTPUT\\n"); return 0; }`
  },
  {
    lang: 'cpp',
    name: 'C++',
    code: `#include <iostream>
#include <string>
#include <iomanip>
using namespace std;
int main() {
    string mode;
    if (!(cin >> mode)) return 0;
    if (mode == "single") cout << "42\\n";
    else if (mode == "multi") cout << "l 2\\ne 2\\nv 1\\n";
    else if (mode == "twenty") {
        for (int i = 1; i <= 22; i++) {
            cout << "line_" << setw(2) << setfill('0') << i << " value=" << (i * 10) << "\\n";
        }
    }
    else if (mode == "long") cout << string(160, 'A') << "\\n";
    else if (mode == "unicode") cout << "வணக்கம் αβγ\\n";
    else if (mode == "spaces") cout << "  a   b  \\n";
    else if (mode == "special") cout << "!@#$%^&*()_+-=[]{}|;':\\",.<>?/\\n";
    return 0;
}
`,
    wrongCode: `#include <iostream>\nint main(){ std::cout << "WRONG_OUTPUT\\n"; return 0; }`
  },
  {
    lang: 'java',
    name: 'Java',
    code: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNext()) return;
        String mode = sc.next();
        if (mode.equals("single")) System.out.println("42");
        else if (mode.equals("multi")) { System.out.println("l 2"); System.out.println("e 2"); System.out.println("v 1"); }
        else if (mode.equals("twenty")) {
            for (int i = 1; i <= 22; i++) System.out.printf("line_%02d value=%d%n", i, i * 10);
        }
        else if (mode.equals("long")) {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < 160; i++) sb.append('A');
            System.out.println(sb.toString());
        }
        else if (mode.equals("unicode")) System.out.println("வணக்கம் αβγ");
        else if (mode.equals("spaces")) System.out.println("  a   b  ");
        else if (mode.equals("special")) System.out.println("!@#$%^&*()_+-=[]{}|;':\\",.<>?/");
        sc.close();
    }
}
`,
    wrongCode: `public class Main { public static void main(String[] args) { System.out.println("WRONG_OUTPUT"); } }`
  }
];

const CASES_TEMPLATE = [
  { id: 'TC_SINGLE', category: 'Basic', input: 'single', expected_output: '42', explanation: 'Single line' },
  { id: 'TC_MULTI', category: 'Normal', input: 'multi', expected_output: 'l 2\ne 2\nv 1', explanation: 'Multiline frequency' },
  { id: 'TC_TWENTY', category: 'Boundary', input: 'twenty', expected_output: Array.from({ length: 22 }, (_, i) => `line_${String(i + 1).padStart(2, '0')} value=${(i + 1) * 10}`).join('\n'), explanation: '22 lines output' },
  { id: 'TC_LONG', category: 'Edge', input: 'long', expected_output: 'A'.repeat(160), explanation: '160-char line' },
  { id: 'TC_UNICODE', category: 'Special', input: 'unicode', expected_output: 'வணக்கம் αβγ', explanation: 'Unicode UTF-8' },
  { id: 'TC_SPACES', category: 'Edge', input: 'spaces', expected_output: '  a   b  ', explanation: 'Leading/trailing/internal spaces' },
  { id: 'TC_SPECIAL', category: 'Special', input: 'special', expected_output: "!@#$%^&*()_+-=[]{}|;':\",.<>?/", explanation: 'Special characters' }
];

(async () => {
  console.log("================================================================================");
  console.log("   COMPLETE OUTPUT RENDERING & DISPLAY AUDIT (ALL 6 LANGUAGES)");
  console.log("================================================================================\n");

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: "new",
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const consoleErrors = [];
  page.on('pageerror', err => consoleErrors.push(err.message));

  await page.goto("http://localhost:5173", { waitUntil: "networkidle2", timeout: 30000 });
  await page.waitForFunction(() => typeof window.__nila_app_context__ !== 'undefined', { timeout: 15000 });

  // 1. Capture AFTER screenshots on the exact "level" / "hello" character frequency problem
  console.log("[1] Capturing AFTER screenshots for 'Character Frequency Counter' (level / hello)...");
  const freqStmt = `Character Frequency Counter\n\nGiven a string S, print each distinct character and its frequency in order of first appearance, one per line.\n\nSample Input:\nlevel\n\nSample Output:\nl 2\ne 2\nv 1`;
  const freqRef = `import sys\ns = sys.stdin.read().strip()\nseen = []\nfor ch in s:\n    if ch not in seen: seen.append(ch)\nfor ch in seen:\n    print(f"{ch} {s.count(ch)}")`;
  await page.evaluate((s, r) => {
    const ctx = window.__nila_app_context__;
    ctx.resetProblemState();
    ctx.setTitle("Character Frequency Counter");
    ctx.setStatement(s);
    ctx.setSelectedLanguage("python");
    ctx.setReferenceLanguage("python");
    ctx.setReferenceCode(r);
  }, freqStmt, freqRef);
  await new Promise(r => setTimeout(r, 250));
  await page.evaluate(async (s) => {
    await window.__nila_app_context__.analyzeProblem({ statement: s, title: "Character Frequency Counter", language: "python" });
    window.__nila_app_context__.setTargetCount(5);
    await window.__nila_app_context__.generateTests({ statement: s, test_case_count: 5 });
  }, freqStmt);
  await page.waitForFunction(() => !window.__nila_app_context__.isGenerating && window.__nila_app_context__.testCases.length >= 5, { timeout: 20000 });
  await page.evaluate(async (r) => {
    const ctx = window.__nila_app_context__;
    await ctx.executeCustomReferenceSolution("python", r, ctx.testCases);
  }, freqRef);
  await page.evaluate(() => {
    const ctx = window.__nila_app_context__;
    const map = {};
    (ctx.referenceResults?.results || []).forEach(r => { if (r.status === 'SUCCESS') map[r.id] = r.proposed_output; });
    ctx.approveReferenceOutputs(map);
  });
  await new Promise(r => setTimeout(r, 400));
  await page.evaluate(() => window.__nila_app_context__.navigate('test-case-viewer'));
  await new Promise(r => setTimeout(r, 400));
  const debugState = await page.evaluate(() => ({
    cases: window.__nila_app_context__.testCases?.length || 0,
    pres: document.querySelectorAll('table pre').length,
    page: window.__nila_app_context__.activePage
  }));
  console.log("  Debug TestCaseViewer state:", JSON.stringify(debugState));
  await page.waitForFunction(() => document.querySelectorAll('table pre').length > 0, { timeout: 10000 });

  // Verify multiline <pre> rendering in TestCaseViewer DOM
  const preCheck = await page.evaluate(() => {
    const pres = Array.from(document.querySelectorAll('table pre'));
    return {
      count: pres.length,
      hasMultilineLevel: pres.some(p => p.textContent.includes('l 2\ne 2\nv 1')),
      whiteSpace: pres[0] ? getComputedStyle(pres[0]).whiteSpace : null
    };
  });
  if (!preCheck.hasMultilineLevel || preCheck.whiteSpace !== 'pre') {
    throw new Error(`Expected multiline <pre> with white-space: pre, got ${JSON.stringify(preCheck)}`);
  }
  console.log(`  ✓ TestCaseViewer DOM verified: ${preCheck.count} <pre> cells, whiteSpace=${preCheck.whiteSpace}, multiline "l 2\\ne 2\\nv 1" preserved`);
  await saveShot(page, 'after_test_cases.png');

  await page.evaluate(async (r) => {
    const ctx = window.__nila_app_context__;
    await ctx.runTestSuite(ctx.testCases, r);
    ctx.navigate('test-execution');
  }, freqRef);
  await new Promise(r => setTimeout(r, 500));
  await saveShot(page, 'after_test_execution.png');

  // 2. Test all 6 languages across single, multi, 22-line, 160-char, unicode, spaces, special, empty, wrong answer
  for (const lt of LANG_TESTS) {
    console.log(`\n>>> Testing [${lt.name}] across 8 output cases + wrong answer + empty output...`);
    await page.evaluate((t, cases) => {
      const ctx = window.__nila_app_context__;
      ctx.resetProblemState();
      ctx.setTitle(`Output Rendering Audit - ${t.name}`);
      ctx.setStatement("Output rendering audit across diverse stdout patterns.");
      ctx.setSelectedLanguage(t.lang);
      ctx.setReferenceLanguage(t.lang);
      ctx.setReferenceCode(t.code);
      ctx.setTestCases(cases.map(c => ({
        ...c,
        expected: c.expected_output,
        is_valid: true,
        validation_status: 'VALID',
        verification_status: 'VERIFIED',
        reference_verified: true
      })));
    }, lt, CASES_TEMPLATE);
    await new Promise(r => setTimeout(r, 200));

    // Reference execution on 7 non-empty cases
    const refRes = await page.evaluate(async (t) => {
      const ctx = window.__nila_app_context__;
      return await ctx.executeCustomReferenceSolution(t.lang, t.code, ctx.testCases);
    }, lt);
    if (refRes?.overall_status !== 'SUCCESS') {
      throw new Error(`${lt.name} reference execution failed: ${JSON.stringify(refRes)}`);
    }

    // Correct student execution
    const passEval = await page.evaluate(async (t) => {
      const ctx = window.__nila_app_context__;
      return await ctx.runTestSuite(ctx.testCases, t.code);
    }, lt);
    if (passEval?.overall_status !== 'PASSED' || passEval?.passed !== 7) {
      throw new Error(`${lt.name} correct student failed: ${JSON.stringify(passEval)}`);
    }

    // Navigate to TestExecution and verify 22-line + 160-char + unicode + special chars in DOM + Expand modal!
    await page.evaluate(() => window.__nila_app_context__.navigate('test-execution'));
    await new Promise(r => setTimeout(r, 400));
    const domCheck = await page.evaluate(() => {
      const text = document.body.innerText;
      const expandBtns = Array.from(document.querySelectorAll('button[title^="Expand full"]'));
      const copyBtns = Array.from(document.querySelectorAll('button[title^="Copy full"]'));
      return {
        hasLine22: text.includes('line_22 value=220'),
        has160A: text.includes('A'.repeat(160)),
        hasUnicode: text.includes('வணக்கம் αβγ'),
        expandBtnsCount: expandBtns.length,
        copyBtnsCount: copyBtns.length
      };
    });
    if (!domCheck.hasLine22 || !domCheck.has160A || !domCheck.hasUnicode || domCheck.expandBtnsCount < 2 || domCheck.copyBtnsCount < 7) {
      throw new Error(`${lt.name} DOM check failed: ${JSON.stringify(domCheck)}`);
    }

    // Test Expand modal on Python run and save screenshot
    if (lt.lang === 'python') {
      await page.evaluate(() => {
        const btn = document.querySelector('button[title^="Expand full"]');
        if (btn) btn.click();
      });
      await new Promise(r => setTimeout(r, 300));
      const modalVisible = await page.evaluate(() => document.body.innerText.includes('Copy Full Output') && document.body.innerText.includes('22 lines'));
      if (!modalVisible) throw new Error("Expand Full Output modal did not open!");
      await saveShot(page, 'after_expanded_modal.png');
      await page.evaluate(() => {
        const closeBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'close');
        if (closeBtn) closeBtn.click();
      });
      await new Promise(r => setTimeout(r, 200));
    }

    // Empty output check
    const emptyEval = await page.evaluate(async (t) => {
      const ctx = window.__nila_app_context__;
      return await ctx.runTestSuite([{ id: 'TC_EMPTY', input: 'empty', expected_output: '42' }], t.code);
    }, lt);
    if (emptyEval?.overall_status === 'PASSED') {
      throw new Error(`${lt.name} empty output falsely passed!`);
    }

    // Wrong answer check
    const wrongEval = await page.evaluate(async (t) => {
      const ctx = window.__nila_app_context__;
      return await ctx.runTestSuite(ctx.testCases, t.wrongCode);
    }, lt);
    if (wrongEval?.overall_status !== 'WRONG_ANSWER' || wrongEval?.passed !== 0) {
      throw new Error(`${lt.name} wrong answer not marked WRONG_ANSWER: ${JSON.stringify(wrongEval)}`);
    }

    console.log(`  ✓ [${lt.name}] PASSED: 7/7 outputs (single, multi, 22-line, 160-char, unicode, spaces, special), Expand(${domCheck.expandBtnsCount}), Copy(${domCheck.copyBtnsCount}), Empty rejected (${emptyEval.overall_status}), Wrong rejected (WRONG_ANSWER)`);
  }

  console.log(`\nConsole/Page errors: ${consoleErrors.length}`);
  console.log("================================================================================");
  console.log("ALL 6 LANGUAGES OUTPUT RENDERING & DISPLAY TESTS PASSED (6/6)");
  console.log("================================================================================");
  await browser.close();
})().catch(e => {
  console.error("AUDIT FAILED:", e);
  process.exit(1);
});
