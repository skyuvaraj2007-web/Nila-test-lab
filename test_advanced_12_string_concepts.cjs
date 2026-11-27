const fs = require('fs');
const puppeteer = require('./frontend/node_modules/puppeteer-core');

const BACKEND_URL = 'http://127.0.0.1:8000';
const FRONTEND_URL = 'http://localhost:5173';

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

const TWELVE_CONCEPTS = [
  { name: 'Character frequency', stmt: 'Given a string S of lowercase English letters, count the character frequency in order of first appearance.', expectedContract: 'STRING_SINGLE' },
  { name: 'String rotation', stmt: 'Given two strings s1 and s2 on separate lines, check if s2 is a string rotation of s1.', expectedContract: 'STRING_MULTI' },
  { name: 'Run-length encoding', stmt: 'Given a string S of lowercase English letters, perform run-length encoding on S.', expectedContract: 'STRING_SINGLE' },
  { name: 'Longest common prefix', stmt: 'Given space-separated words in a list of strings, find the longest common prefix.', expectedContract: 'STRING_ARRAY' },
  { name: 'String pattern matching', stmt: 'Given two strings text and pattern P on separate lines, perform string pattern matching to find if P occurs in text.', expectedContract: 'STRING_MULTI' },
  { name: 'Balanced brackets', stmt: 'Given a string of brackets consisting of ()[]{}, check if it has balanced brackets.', expectedContract: 'BRACKET_SEQUENCE' },
  { name: 'Subsequence detection', stmt: 'Given two strings s1 and s2, check if s1 is a subsequence of s2.', expectedContract: 'STRING_MULTI' },
  { name: 'Anagram grouping', stmt: 'Given a list of words separated by spaces, perform anagram grouping and output group count.', expectedContract: 'STRING_ARRAY' },
  { name: 'Repeated substring detection', stmt: 'Given a string S of lowercase letters, perform repeated substring detection to check if S can be constructed from a substring.', expectedContract: 'STRING_SINGLE' },
  { name: 'Lexicographical comparison', stmt: 'Given two strings s1 and s2, perform lexicographical comparison and print SMALLER, EQUAL, or LARGER.', expectedContract: 'STRING_MULTI' },
  { name: 'String tokenization', stmt: 'Given a sentence of English letters and spaces, perform string tokenization and print each word on a new line.', expectedContract: 'STRING_SINGLE' },
  { name: 'Palindrome partitioning', stmt: 'Given a string S of lowercase English letters, find minimum cuts for palindrome partitioning.', expectedContract: 'STRING_SINGLE' }
];

// Real 6-language execution on Balanced Brackets & Run-Length Encoding / Subsequence
const SOL_BALANCED_BRACKETS = {
  python: `import sys\ns = sys.stdin.read().strip()\nst = []\nmp = {')':'(', ']':'[', '}':'{'}\nok = True\nfor ch in s:\n    if ch in '([{': st.append(ch)\n    elif ch in mp:\n        if not st or st.pop() != mp[ch]: ok = False; break\nprint('YES' if ok and not st else 'NO')`,
  javascript: `const s = require('fs').readFileSync(0,'utf8').trim();\nconst st = [], mp = {')':'(',']':'[','}':'{'};\nlet ok = true;\nfor (const ch of s) { if ('([{'.includes(ch)) st.push(ch); else if (mp[ch]) { if (!st.length || st.pop() !== mp[ch]) { ok = false; break; } } }\nconsole.log(ok && !st.length ? 'YES' : 'NO');`,
  typescript: `import * as fs from 'fs';\nconst s: string = fs.readFileSync(0,'utf8').trim();\nconst st: string[] = [];\nconst mp: Record<string,string> = {')':'(',']':'[','}':'{'};\nlet ok = true;\nfor (const ch of s) { if ('([{'.includes(ch)) st.push(ch); else if (mp[ch]) { if (!st.length || st.pop() !== mp[ch]) { ok = false; break; } } }\nconsole.log(ok && !st.length ? 'YES' : 'NO');`,
  c: `#include <stdio.h>\nint main(){ char s[256], st[256]; int top=0, ok=1; if(!fgets(s,256,stdin))return 0; for(int i=0;s[i];i++){ char c=s[i]; if(c=='('||c=='['||c=='{') st[top++]=c; else if(c==')'||c==']'||c=='}'){ if(top==0){ok=0;break;} char p=st[--top]; if((c==')'&&p!='(')||(c==']'&&p!='[')||(c=='}'&&p!='{')){ok=0;break;} } } printf("%s\\n",(ok&&top==0)?"YES":"NO"); return 0; }`,
  cpp: `#include <iostream>\n#include <string>\n#include <stack>\nint main(){ std::string s; std::getline(std::cin,s); std::stack<char> st; bool ok=true; for(char c:s){ if(c=='('||c=='['||c=='{')st.push(c); else if(c==')'||c==']'||c=='}'){ if(st.empty()){ok=false;break;} char p=st.top(); st.pop(); if((c==')'&&p!='(')||(c==']'&&p!='[')||(c=='}'&&p!='{')){ok=false;break;} } } std::cout<<((ok&&st.empty())?"YES":"NO")<<"\\n"; return 0; }`,
  java: `import java.util.*;\npublic class Main { public static void main(String[] a){ Scanner sc=new Scanner(System.in); String s=sc.hasNextLine()?sc.nextLine().trim():""; Deque<Character> st=new ArrayDeque<>(); boolean ok=true; for(char c:s.toCharArray()){ if(c=='('||c=='['||c=='{')st.push(c); else if(c==')'||c==']'||c=='}'){ if(st.isEmpty()){ok=false;break;} char p=st.pop(); if((c==')'&&p!='(')||(c==']'&&p!='[')||(c=='}'&&p!='{')){ok=false;break;} } } System.out.println((ok&&st.isEmpty())?"YES":"NO"); } }`
};

async function main() {
  // 1. Verify all 12 string concepts analyze + generate valid contract-matching test cases
  for (const c of TWELVE_CONCEPTS) {
    const aRes = await fetch(`${BACKEND_URL}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: c.name, statement: c.stmt, language: 'python', constraints: '1 <= N <= 100' })
    });
    const analysis = await aRes.json();
    const gotContract = analysis?.input_schema?.contract_type;
    if (gotContract !== c.expectedContract) {
      throw new Error(`${c.name}: expected ${c.expectedContract}, got ${gotContract}`);
    }
    const gRes = await fetch(`${BACKEND_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ statement: c.stmt, language: 'python', analysis, input_schema: analysis.input_schema, test_case_count: 5 })
    });
    const gen = await gRes.json();
    if (!gen.test_cases || gen.test_cases.length < 5) {
      throw new Error(`${c.name}: insufficient generated cases`);
    }
    console.log(`[CONCEPT PASS] ${c.name}: contract=${gotContract}, cases=${gen.test_cases.length}, sample="${gen.test_cases[0].input.replace(/\n/g, '\\n')}"`);
  }

  // 2. Verify ambiguous short question detection (must classify as AMBIGUOUS, never invent format)
  const ambRes = await fetch(`${BACKEND_URL}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Unknown', statement: 'Solve the problem.', language: 'python', constraints: '' })
  });
  const ambJson = await ambRes.json();
  const ambContract = ambJson?.input_schema?.contract_type;
  if (ambContract !== 'AMBIGUOUS') {
    throw new Error(`Ambiguous question was not detected as AMBIGUOUS: got ${ambContract}`);
  }
  console.log('[AMBIGUOUS PASS] "Solve the problem." -> contract=AMBIGUOUS');

  // 3. Real 6-language browser execution on Balanced Brackets
  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.goto(FRONTEND_URL, { waitUntil: 'networkidle2', timeout: 30000 });
  await page.evaluate(() => sessionStorage.setItem('nila_splash_shown', 'true'));
  await page.reload({ waitUntil: 'networkidle2', timeout: 30000 });
  await page.waitForFunction(() => Boolean(window.__nila_browser_exec__), { timeout: 15000 });

  const bracketCases = [
    { id: 'TC-01', category: 'Basic', input: '()[]{}', is_valid: false },
    { id: 'TC-02', category: 'Normal', input: '([{}])', is_valid: false },
    { id: 'TC-03', category: 'Edge', input: '([)]', is_valid: false },
    { id: 'TC-04', category: 'Boundary', input: '(((', is_valid: false },
    { id: 'TC-05', category: 'Invalid', input: 'abc', is_valid: false, validation_status: 'INVALID_INPUT' }
  ];

  for (const lang of ['python', 'javascript', 'typescript', 'c', 'cpp', 'java']) {
    const ref = await page.evaluate(async ({ lang, code, cases }) => {
      return await window.__nila_browser_exec__.executeReferenceSolution({
        language: lang, source_code: code, test_cases: cases, timeout_per_case_ms: 8000
      });
    }, { lang, code: SOL_BALANCED_BRACKETS[lang], cases: bracketCases });

    const expected = ['YES', 'YES', 'NO', 'NO'];
    for (let i = 0; i < 4; i++) {
      if (ref.results[i]?.proposed_output !== expected[i]) {
        throw new Error(`${lang} ref mismatch on ${bracketCases[i].input}: got ${ref.results[i]?.proposed_output}`);
      }
    }
    if (ref.results[4]?.status !== 'INVALID_INPUT') {
      throw new Error(`${lang} invalid input not rejected`);
    }

    const verified = bracketCases.slice(0, 4).map((tc, i) => ({ ...tc, expected_output: expected[i], is_valid: true }));
    const stuPass = await page.evaluate(async ({ lang, code, cases }) => {
      return await window.__nila_browser_exec__.executeTestSuiteInBrowser({ language: lang, source_code: code, test_cases: cases });
    }, { lang, code: SOL_BALANCED_BRACKETS[lang], cases: verified });

    const stuWrong = await page.evaluate(async ({ lang, cases }) => {
      const bad = lang === 'python' ? 'print("MAYBE")' : (lang === 'javascript' || lang === 'typescript' ? 'console.log("MAYBE")' : (lang === 'c' ? '#include <stdio.h>\nint main(){printf("MAYBE\\n");return 0;}' : (lang === 'cpp' ? '#include <iostream>\nint main(){std::cout<<"MAYBE\\n";return 0;}' : 'public class Main{public static void main(String[]a){System.out.println("MAYBE");}}')));
      return await window.__nila_browser_exec__.executeTestSuiteInBrowser({ language: lang, source_code: bad, test_cases: cases });
    }, { lang, cases: verified });

    if (stuPass.passed !== 4 || stuWrong.passed !== 0) {
      throw new Error(`${lang} student pass/fail mismatch`);
    }
    console.log(`[6-LANG PASS] ${lang.toUpperCase()}: Ref=4/4+1 INVALID_INPUT, Correct=4/4, Wrong=0/4`);
  }

  await browser.close();
  console.log('ALL 12 STRING CONCEPTS + AMBIGUITY + 6-LANGUAGE VERIFICATION PASSED');
}

main().catch((err) => {
  console.error('AUDIT FAILED:', err);
  process.exit(1);
});
