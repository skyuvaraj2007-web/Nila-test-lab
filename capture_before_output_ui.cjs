const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ARTIFACT_DIR = "C:\\Users\\Yuvaraj\\.gemini\\antigravity\\brain\\7602e4d2-cb2d-47fd-8257-1e0c48c49f1c\\output_audit_screenshots";
const LOCAL_DIR = "d:\\nila testlab\\output_audit_screenshots";
if (!fs.existsSync(ARTIFACT_DIR)) fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
if (!fs.existsSync(LOCAL_DIR)) fs.mkdirSync(LOCAL_DIR, { recursive: true });

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: "new",
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto("http://localhost:5173", { waitUntil: "networkidle2", timeout: 30000 });
  await page.waitForFunction(() => typeof window.__nila_app_context__ !== 'undefined', { timeout: 15000 });

  const stmt = `Character Frequency Counter\n\nGiven a string S, print each distinct character and its frequency in order of first appearance, one per line.\n\nSample Input:\nlevel\n\nSample Output:\nl 2\ne 2\nv 1`;
  const refCode = `import sys\ns = sys.stdin.read().strip()\nseen = []\nfor ch in s:\n    if ch not in seen: seen.append(ch)\nfor ch in seen:\n    print(f"{ch} {s.count(ch)}")`;

  await page.evaluate((s, r) => {
    const ctx = window.__nila_app_context__;
    ctx.resetProblemState();
    ctx.setTitle("Character Frequency Counter");
    ctx.setStatement(s);
    ctx.setSelectedLanguage("python");
    ctx.setReferenceLanguage("python");
    ctx.setReferenceCode(r);
  }, stmt, refCode);

  await page.evaluate(async (s) => {
    await window.__nila_app_context__.analyzeProblem({ statement: s, title: "Character Frequency Counter", language: "python" });
    window.__nila_app_context__.setTargetCount(5);
    await window.__nila_app_context__.generateTests({ test_case_count: 5 });
  }, stmt);
  await page.waitForFunction(() => !window.__nila_app_context__.isGenerating && window.__nila_app_context__.testCases.length >= 5, { timeout: 20000 });

  await page.evaluate(async (r) => {
    const ctx = window.__nila_app_context__;
    await ctx.executeCustomReferenceSolution("python", r, ctx.testCases);
  }, refCode);
  await page.evaluate(() => {
    const ctx = window.__nila_app_context__;
    const map = {};
    (ctx.referenceResults?.results || []).forEach(r => { if (r.status === 'SUCCESS') map[r.id] = r.proposed_output; });
    ctx.approveReferenceOutputs(map);
  });
  await new Promise(r => setTimeout(r, 400));

  await page.evaluate(() => window.__nila_app_context__.navigate('test-case-viewer'));
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(LOCAL_DIR, 'before_test_cases.png'), fullPage: true });
  fs.copyFileSync(path.join(LOCAL_DIR, 'before_test_cases.png'), path.join(ARTIFACT_DIR, 'before_test_cases.png'));

  await page.evaluate(async (r) => {
    const ctx = window.__nila_app_context__;
    await ctx.runTestSuite(ctx.testCases, r);
    ctx.navigate('test-execution');
  }, refCode);
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(LOCAL_DIR, 'before_test_execution.png'), fullPage: true });
  fs.copyFileSync(path.join(LOCAL_DIR, 'before_test_execution.png'), path.join(ARTIFACT_DIR, 'before_test_execution.png'));

  console.log("Saved BEFORE screenshots.");
  await browser.close();
})();
