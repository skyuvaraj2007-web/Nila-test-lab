const fs = require('fs');
const path = require('path');
const puppeteer = require('./frontend/node_modules/puppeteer-core');
const ExcelJS = require('./frontend/node_modules/exceljs');
const { execFileSync } = require('child_process');

const FRONTEND_URL = 'http://localhost:5173';
const BACKEND_URL = 'http://127.0.0.1:8000';
const OUT_DIR = path.resolve(__dirname, 'string_date_audit_samples');
const ARTIFACT_DIR = 'C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/string_date_audit_samples';

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

function findChrome() {
  for (const p of [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ]) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Chrome/Edge executable not found');
}

async function waitForNewFile(dir, beforeSet, ext, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const files = fs.readdirSync(dir).filter((f) => f.endsWith(`.${ext}`) && !f.endsWith('.crdownload') && !beforeSet.has(f));
    if (files.length > 0) {
      const fullPath = path.join(dir, files[0]);
      if (fs.statSync(fullPath).size > 0) return fullPath;
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for .${ext} download`);
}

// Independent JS Oracle for Character Frequency Counter
function charFreqOracle(s) {
  const counts = new Map();
  for (const ch of s) counts.set(ch, (counts.get(ch) || 0) + 1);
  return Array.from(counts.entries()).map(([k, v]) => `${k} ${v}`).join('\n');
}

const STRING_PROBLEMS_A_TO_J = [
  { id: 'A', title: 'Character Frequency Counter', stmt: 'Given a string S consisting of lowercase English letters, count the frequency of each character in order of first appearance.' },
  { id: 'B', title: 'Reverse a String', stmt: 'Given a string S of lowercase letters, reverse the string and print the result.' },
  { id: 'C', title: 'Palindrome Checker', stmt: 'Given a string S of lowercase English letters, check whether it is a palindrome. Print YES or NO.' },
  { id: 'D', title: 'Count Vowels and Consonants', stmt: 'Given a string S containing English letters and spaces, count the number of vowels and consonants.' },
  { id: 'E', title: 'First Non-Repeating Character', stmt: 'Given a string S of lowercase letters, find the first non-repeating character.' },
  { id: 'F', title: 'Remove Duplicate Characters', stmt: 'Given a string S of lowercase letters, remove duplicate characters preserving first appearance.' },
  { id: 'G', title: 'Find the Longest Word', stmt: 'Given a sentence of English letters and spaces, find the longest word in the sentence.' },
  { id: 'H', title: 'Check Anagram', stmt: 'Given two strings s1 and s2 of lowercase English letters on separate lines, check if they are anagrams.' },
  { id: 'I', title: 'Count Words in a Sentence', stmt: 'Given a sentence containing English letters and spaces, count the number of words in the sentence.' },
  { id: 'J', title: 'String Compression', stmt: 'Given a string S of lowercase letters, perform basic string compression using counts of repeated characters.' }
];

const CHAR_FREQ_SOLUTIONS = {
  python: {
    correct: `import sys\ns = sys.stdin.read().strip()\ncounts = {}\nfor c in s:\n    counts[c] = counts.get(c, 0) + 1\nfor c, v in counts.items():\n    print(f"{c} {v}")`,
    wrong: `import sys\ns = sys.stdin.read().strip()\nprint(s.upper())`
  },
  javascript: {
    correct: `const fs = require('fs');\nconst s = fs.readFileSync(0, 'utf8').trim();\nconst m = new Map();\nfor (const c of s) m.set(c, (m.get(c) || 0) + 1);\nconsole.log(Array.from(m.entries()).map(([k, v]) => k + ' ' + v).join('\\n'));`,
    wrong: `const fs = require('fs');\nconst s = fs.readFileSync(0, 'utf8').trim();\nconsole.log('WRONG');`
  },
  typescript: {
    correct: `import * as fs from 'fs';\nconst s: string = fs.readFileSync(0, 'utf8').trim();\nconst m: Map<string, number> = new Map();\nfor (const c of s) m.set(c, (m.get(c) || 0) + 1);\nconsole.log(Array.from(m.entries()).map(([k, v]: [string, number]) => k + ' ' + v).join('\\n'));`,
    wrong: `import * as fs from 'fs';\nconst s: string = fs.readFileSync(0, 'utf8').trim();\nconsole.log(s.toUpperCase());`
  },
  c: {
    correct: `#include <stdio.h>\n#include <string.h>\nint main(void) {\n  char s[256];\n  if (!fgets(s, sizeof(s), stdin)) return 0;\n  int n = (int)strlen(s);\n  while (n > 0 && (s[n-1] == '\\n' || s[n-1] == '\\r')) s[--n] = '\\0';\n  int seen[256] = {0}, cnt[256] = {0};\n  for (int i = 0; i < n; i++) cnt[(unsigned char)s[i]]++;\n  for (int i = 0; i < n; i++) {\n    unsigned char ch = (unsigned char)s[i];\n    if (!seen[ch]) { seen[ch] = 1; printf("%c %d\\n", ch, cnt[ch]); }\n  }\n  return 0;\n}`,
    wrong: `#include <stdio.h>\nint main(void) { printf("WRONG\\n"); return 0; }`
  },
  cpp: {
    correct: `#include <iostream>\n#include <string>\n#include <vector>\nint main() {\n  std::string s;\n  std::getline(std::cin, s);\n  int cnt[256] = {0}, seen[256] = {0};\n  for (unsigned char c : s) cnt[c]++;\n  for (unsigned char c : s) {\n    if (!seen[c]) { seen[c] = 1; std::cout << (char)c << " " << cnt[c] << "\\n"; }\n  }\n  return 0;\n}`,
    wrong: `#include <iostream>\nint main() { std::cout << "WRONG\\n"; return 0; }`
  },
  java: {
    correct: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    if (!sc.hasNextLine()) return;\n    String s = sc.nextLine();\n    Map<Character, Integer> map = new LinkedHashMap<>();\n    for (char c : s.toCharArray()) map.put(c, map.getOrDefault(c, 0) + 1);\n    for (Map.Entry<Character, Integer> e : map.entrySet()) {\n      System.out.println(e.getKey() + " " + e.getValue());\n    }\n  }\n}`,
    wrong: `public class Main { public static void main(String[] args) { System.out.println("WRONG"); } }`
  }
};

async function main() {
  for (const f of fs.readdirSync(OUT_DIR)) fs.unlinkSync(path.join(OUT_DIR, f));

  // -------------------------------------------------------------------------
  // 1. BACKEND STRING CONTRACT & GENERATION AUDIT (Problems A - J)
  // -------------------------------------------------------------------------
  for (const prob of STRING_PROBLEMS_A_TO_J) {
    const aRes = await fetch(`${BACKEND_URL}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: prob.title, statement: prob.stmt, language: 'python', constraints: '1 <= |S| <= 100' })
    });
    if (!aRes.ok) throw new Error(`Analyze failed for ${prob.id}: ${aRes.status}`);
    const analysis = await aRes.json();
    const ctype = analysis?.input_schema?.contract_type || analysis?.input_contract?.contract_type || 'UNKNOWN';
    if (!String(ctype).startsWith('STRING')) {
      throw new Error(`Problem ${prob.id} (${prob.title}) misclassified as ${ctype}`);
    }

    const gRes = await fetch(`${BACKEND_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ statement: prob.stmt, language: 'python', analysis, input_schema: analysis.input_schema, test_case_count: 6 })
    });
    if (!gRes.ok) throw new Error(`Generate failed for ${prob.id}: ${gRes.status}`);
    const gen = await gRes.json();
    if (!gen.test_cases || gen.test_cases.length < 5) {
      throw new Error(`Problem ${prob.id} generated insufficient test cases: ${gen.test_cases?.length}`);
    }
    console.log(`[BACKEND PASS] ${prob.id}. ${prob.title}: contract=${ctype}, cases=${gen.test_cases.length}`);
  }

  // -------------------------------------------------------------------------
  // 2. BROWSER 6-LANGUAGE EXECUTION + STRICT COMPARISON + DATE TRACKING
  // -------------------------------------------------------------------------
  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const consoleErrors = [];
  page.on('pageerror', (e) => consoleErrors.push(e.message));

  const client = await page.target().createCDPSession();
  await client.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: OUT_DIR, eventsEnabled: true });

  await page.goto(FRONTEND_URL, { waitUntil: 'networkidle2', timeout: 30000 });
  await page.evaluate(() => sessionStorage.setItem('nila_splash_shown', 'true'));
  await page.reload({ waitUntil: 'networkidle2', timeout: 30000 });
  await page.waitForFunction(() => Boolean(window.__nila_app_context__ && window.__nila_browser_exec__), { timeout: 15000 });

  // Verify strict whitespace & case-sensitivity in outputCaptureEngine / studentEvaluationEngine
  const strictCheck = await page.evaluate(async () => {
    const { normalizeOutput } = await import('/src/services/outputCaptureEngine.js');
    const { isOutputMatch } = await import('/src/services/studentEvaluationEngine.js');
    return {
      preservesLeadingSpace: normalizeOutput('  abc\n') === '  abc',
      rejectsCaseMismatch: isOutputMatch('hello', 'HELLO') === false,
      rejectsExtraLine: isOutputMatch('garbage\nl 2\ne 2\nv 1', 'l 2\ne 2\nv 1') === false,
      acceptsExactMatch: isOutputMatch('l 2\ne 2\nv 1\n', 'l 2\ne 2\nv 1') === true
    };
  });
  if (!strictCheck.preservesLeadingSpace || !strictCheck.rejectsCaseMismatch || !strictCheck.rejectsExtraLine || !strictCheck.acceptsExactMatch) {
    throw new Error(`Strict output comparison check failed: ${JSON.stringify(strictCheck)}`);
  }
  console.log('[PASS] Strict Whitespace & Case-Sensitive Comparison Checks:', JSON.stringify(strictCheck));

  // Execute all 6 languages in real browser WASM/Worker runtimes
  const baseCases = [
    { id: 'TC-01', category: 'Basic', explanation: 'Odd palindrome word', input: 'level', is_valid: false },
    { id: 'TC-02', category: 'Normal', explanation: 'Standard word', input: 'hello', is_valid: false },
    { id: 'TC-03', category: 'Boundary', explanation: 'Minimum 1-char string', input: 'a', is_valid: false },
    { id: 'TC-04', category: 'Edge', explanation: 'Repeated chars', input: 'aabbb', is_valid: false },
    { id: 'TC-05', category: 'Invalid', explanation: 'Empty invalid input', input: '', is_valid: false, validation_status: 'INVALID_INPUT' }
  ];

  for (const lang of ['python', 'javascript', 'typescript', 'c', 'cpp', 'java']) {
    const refRes = await page.evaluate(async ({ lang, code, cases }) => {
      return await window.__nila_browser_exec__.executeReferenceSolution({
        language: lang,
        source_code: code,
        test_cases: cases,
        timeout_per_case_ms: 8000,
        problemStatement: 'Character Frequency Counter'
      });
    }, { lang, code: CHAR_FREQ_SOLUTIONS[lang].correct, cases: baseCases });

    // Validate against independent JS oracle
    for (let i = 0; i < 4; i++) {
      const expected = charFreqOracle(baseCases[i].input);
      const got = (refRes.results[i]?.proposed_output || '').trim();
      if (got !== expected) {
        throw new Error(`${lang} oracle mismatch on "${baseCases[i].input}": expected "${expected}", got "${got}"`);
      }
    }
    if (refRes.results[4]?.status !== 'INVALID_INPUT') {
      throw new Error(`${lang} failed to reject INVALID_INPUT`);
    }

    // Run correct & wrong student code
    const verifiedCases = baseCases.slice(0, 4).map((tc, i) => ({
      ...tc,
      expected_output: refRes.results[i].proposed_output,
      is_valid: true
    }));

    const passRun = await page.evaluate(async ({ lang, code, cases }) => {
      return await window.__nila_browser_exec__.executeTestSuiteInBrowser({
        language: lang,
        source_code: code,
        test_cases: cases,
        timeout_per_case_ms: 8000
      });
    }, { lang, code: CHAR_FREQ_SOLUTIONS[lang].correct, cases: verifiedCases });

    if (passRun.passed !== 4 || passRun.failed !== 0) {
      throw new Error(`${lang} correct student solution failed: ${JSON.stringify(passRun)}`);
    }

    const failRun = await page.evaluate(async ({ lang, code, cases }) => {
      return await window.__nila_browser_exec__.executeTestSuiteInBrowser({
        language: lang,
        source_code: code,
        test_cases: cases,
        timeout_per_case_ms: 8000
      });
    }, { lang, code: CHAR_FREQ_SOLUTIONS[lang].wrong, cases: verifiedCases });

    if (failRun.passed !== 0 || failRun.failed !== 4) {
      throw new Error(`${lang} incorrect student solution was NOT rejected: ${JSON.stringify(failRun)}`);
    }

    console.log(`[RUNTIME PASS] ${lang.toUpperCase()}: oracle 4/4 matched, invalid rejected, student pass 4/4, wrong rejected 0/4`);
  }

  // -------------------------------------------------------------------------
  // 3. PERSISTENT DATE TRACKING & PDF/DOCX/XLSX EXPORT VERIFICATION
  // -------------------------------------------------------------------------
  await page.evaluate(async ({ cases, code }) => {
    const ctx = window.__nila_app_context__;
    ctx.resetProblemState();
    ctx.setTitle('Character Frequency');
    ctx.setStatement('Count frequency of each character in order of appearance.');
    ctx.setSelectedLanguage('java');
    ctx.setReferenceLanguage('java');
    ctx.setReferenceCode(code);
    ctx.setTestCases(cases.map((tc) => ({ ...tc, expected_output: tc.expected_output || 'UNVERIFIED' })));
  }, { cases: baseCases, code: CHAR_FREQ_SOLUTIONS.java.correct });

  // First verification -> records created_at & first_verified_at, leaves last_modified_at null
  await page.evaluate(() => {
    const ctx = window.__nila_app_context__;
    ctx.approveReferenceOutputs({
      'TC-01': 'l 2\ne 2\nv 1',
      'TC-02': 'h 1\ne 1\nl 2\no 1',
      'TC-03': 'a 1',
      'TC-04': 'a 2\nb 3'
    });
  });
  await new Promise((r) => setTimeout(r, 150));

  const afterFirstVerify = await page.evaluate(() => {
    const c = window.__nila_app_context__;
    return {
      created: c.exerciseCreatedAt,
      firstVerified: c.exerciseFirstVerifiedAt,
      lastModified: c.exerciseLastModifiedAt,
      lastExecuted: c.exerciseLastExecutedAt,
      version: c.exerciseVersion
    };
  });
  if (!afterFirstVerify.created || !afterFirstVerify.firstVerified || afterFirstVerify.lastModified !== null) {
    throw new Error(`First verification date invariant failed: ${JSON.stringify(afterFirstVerify)}`);
  }

  // Execution without modification -> updates ONLY last_executed_at (never created_at or last_modified_at)
  await new Promise((r) => setTimeout(r, 50));
  await page.evaluate(async ({ code }) => {
    await window.__nila_app_context__.runTestSuite(null, code);
  }, { code: CHAR_FREQ_SOLUTIONS.java.correct });

  const afterExecOnly = await page.evaluate(() => {
    const c = window.__nila_app_context__;
    return {
      created: c.exerciseCreatedAt,
      firstVerified: c.exerciseFirstVerifiedAt,
      lastModified: c.exerciseLastModifiedAt,
      lastExecuted: c.exerciseLastExecutedAt
    };
  });
  if (afterExecOnly.created !== afterFirstVerify.created || afterExecOnly.lastModified !== null || afterExecOnly.lastExecuted === afterFirstVerify.lastExecuted) {
    throw new Error(`Execution-only date invariant failed: ${JSON.stringify({ afterFirstVerify, afterExecOnly })}`);
  }

  // Meaningful edit -> preserves created_at & first_verified_at, updates last_modified_at & version
  await new Promise((r) => setTimeout(r, 50));
  await page.evaluate(() => {
    window.__nila_app_context__.updateTestCase('TC-01', { explanation: 'Updated invariant description' });
  });
  await new Promise((r) => setTimeout(r, 100));
  await page.evaluate(async () => {
    await window.__nila_app_context__.saveCurrentToHistory();
    window.__nila_app_context__.navigate('test-case-viewer');
  });
  await new Promise((r) => setTimeout(r, 200));

  const afterEdit = await page.evaluate(() => {
    const c = window.__nila_app_context__;
    return {
      id: c.exerciseId,
      created: c.exerciseCreatedAt,
      firstVerified: c.exerciseFirstVerifiedAt,
      lastModified: c.exerciseLastModifiedAt,
      version: c.exerciseVersion
    };
  });
  if (afterEdit.created !== afterFirstVerify.created || afterEdit.firstVerified !== afterFirstVerify.firstVerified || !afterEdit.lastModified || afterEdit.version < 2) {
    throw new Error(`Edit date invariant failed: ${JSON.stringify({ afterFirstVerify, afterEdit })}`);
  }

  // Export PDF, DOCX, XLSX and verify metadata persists in actual files
  const beforePdf = new Set(fs.readdirSync(OUT_DIR));
  await page.evaluate(() => document.getElementById('export-pdf-btn').click());
  const pdfPath = await waitForNewFile(OUT_DIR, beforePdf, 'pdf');

  const beforeDocx = new Set(fs.readdirSync(OUT_DIR));
  await page.evaluate(() => document.getElementById('export-docx-btn').click());
  const docxPath = await waitForNewFile(OUT_DIR, beforeDocx, 'docx');

  const beforeXlsx = new Set(fs.readdirSync(OUT_DIR));
  await page.evaluate(() => document.getElementById('export-xlsx-btn').click());
  const xlsxPath = await waitForNewFile(OUT_DIR, beforeXlsx, 'xlsx');

  // Verify DOCX contains all 5 date labels & Question ID
  const docxCheck = execFileSync('python', ['-c', `
import zipfile
z = zipfile.ZipFile(${JSON.stringify(docxPath)})
doc = z.read('word/document.xml').decode('utf-8', errors='replace')
for field in ['Question ID', 'Exercise Creation Date', 'First Verified Date', 'Last Modified Date', 'Last Executed Date']:
    assert field in doc, f"Missing {field} in DOCX"
print('DOCX_DATES_OK')
`], { encoding: 'utf8' });
  if (!docxCheck.includes('DOCX_DATES_OK')) throw new Error(docxCheck);

  // Verify XLSX contains all 5 date labels
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(xlsxPath);
  const sumStr = JSON.stringify(wb.getWorksheet('Report Summary').getSheetValues());
  for (const f of ['Question ID', 'Exercise Creation Date', 'First Verified Date', 'Last Modified Date', 'Last Executed Date']) {
    if (!sumStr.includes(f)) throw new Error(`Missing ${f} in Excel Report Summary`);
  }

  // Copy sample PDF, DOCX, XLSX + capture browser & PDF screenshots
  fs.copyFileSync(pdfPath, path.join(ARTIFACT_DIR, path.basename(pdfPath)));
  fs.copyFileSync(docxPath, path.join(ARTIFACT_DIR, path.basename(docxPath)));
  fs.copyFileSync(xlsxPath, path.join(ARTIFACT_DIR, path.basename(xlsxPath)));

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'browser_verified_output.png') });
  const pdfPage = await browser.newPage();
  await pdfPage.setViewport({ width: 1200, height: 950 });
  await pdfPage.goto(`file:///${pdfPath.replace(/\\/g, '/')}#page=2`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 800));
  await pdfPage.screenshot({ path: path.join(ARTIFACT_DIR, 'reopened_pdf_metadata.png') });
  await pdfPage.close();

  await browser.close();
  if (consoleErrors.length > 0) throw new Error(`Console errors: ${consoleErrors.join('; ')}`);
  console.log('ALL STRING ACCURACY, 6-LANGUAGE ORACLE, DATE TRACKING & EXPORT TESTS PASSED (0 errors)');
}

main().catch((err) => {
  console.error('AUDIT TEST FAILED:', err);
  process.exit(1);
});
