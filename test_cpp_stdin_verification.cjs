const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  console.log('=== C++ WASM STDIN & REFERENCE EXECUTION VERIFICATION ===');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });
  const page = await browser.newPage();
  page.on('console', msg => {
    const text = msg.text();
    if (!text.includes('[vite]')) {
      console.log('  [Browser]', msg.type(), text);
    }
  });

  await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });

  const results = await page.evaluate(async () => {
    const mod = await import('/src/services/browserExecutionService.js');
    const service = mod.default || mod;

    const testInputs = ['madam', 'level', 'hello', 'a', 'racecar'];

    const cinCode = `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string s;
    if (cin >> s) {
        string r = s;
        reverse(r.begin(), r.end());
        if (s == r) cout << "Palindrome" << endl;
        else cout << "Not Palindrome" << endl;
    }
    return 0;
}`;

    const getlineCode = `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string s;
    if (getline(cin, s)) {
        string r = s;
        reverse(r.begin(), r.end());
        if (s == r) cout << "Palindrome" << endl;
        else cout << "Not Palindrome" << endl;
    }
    return 0;
}`;

    const cinRuns = [];
    for (const inp of testInputs) {
      const res = await service.executeInBrowser({
        language: 'cpp',
        source_code: cinCode,
        stdin: inp,
        timeout_ms: 15000
      });
      cinRuns.push({ input: inp, stdout: (res.stdout || '').trim(), status: res.status, stderr: res.stderr || '' });
    }

    const getlineRuns = [];
    for (const inp of testInputs) {
      const res = await service.executeInBrowser({
        language: 'cpp',
        source_code: getlineCode,
        stdin: inp,
        timeout_ms: 15000
      });
      getlineRuns.push({ input: inp, stdout: (res.stdout || '').trim(), status: res.status, stderr: res.stderr || '' });
    }

    const refSuiteCases = testInputs.map((inp, idx) => ({
      id: 'TC-' + (idx + 1),
      input: inp,
      category: 'General',
      expected_output: ''
    }));

    const suiteRes = await service.executeReferenceSolution({
      language: 'cpp',
      source_code: cinCode,
      test_cases: refSuiteCases,
      timeout_per_case_ms: 10000
    });

    return {
      cinRuns,
      getlineRuns,
      suiteRes
    };
  });

  console.log('\n--- 1. CIN >> S TEST RESULTS ---');
  results.cinRuns.forEach(r => {
    console.log(`  Input: "${r.input}" -> Output: "${r.stdout}" [Status: ${r.status}] ${r.stderr ? '(stderr: ' + r.stderr + ')' : ''}`);
  });

  console.log('\n--- 2. GETLINE(CIN, S) TEST RESULTS ---');
  results.getlineRuns.forEach(r => {
    console.log(`  Input: "${r.input}" -> Output: "${r.stdout}" [Status: ${r.status}] ${r.stderr ? '(stderr: ' + r.stderr + ')' : ''}`);
  });

  console.log('\n--- 3. EXECUTE REFERENCE SOLUTION SUITE RESULTS ---');
  console.log('  Overall Status:', results.suiteRes.overall_status);
  console.log('  OK:', results.suiteRes.ok);
  results.suiteRes.results.forEach(r => {
    console.log(`  ${r.id}: input="${r.input}" proposed_output="${r.proposed_output}" status=${r.status} duration=${r.duration_ms}ms`);
  });

  await browser.close();

  // Save results to file
  fs.writeFileSync('cpp_stdin_verification_results.json', JSON.stringify(results, null, 2));
  console.log('\n✓ Saved results to cpp_stdin_verification_results.json');
})().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
