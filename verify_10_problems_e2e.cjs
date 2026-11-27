const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Yuvaraj\\.gemini\\antigravity\\brain\\7602e4d2-cb2d-47fd-8257-1e0c48c49f1c';

const PROBLEMS = [
  {
    id: 1,
    name: 'Factorial of a number',
    statement: 'Given a non-negative integer n, calculate its factorial n!.\nInput format:\nA single integer n',
    counts: 5,
    refCode: `import sys, math
n = int(sys.stdin.read().strip())
print(math.factorial(n))`,
    studentPassCode: `import sys, math
n = int(sys.stdin.read().strip())
print(math.factorial(n))`,
    studentFailCode: `import sys
n = int(sys.stdin.read().strip())
print(n * 2) # Deliberately wrong`
  },
  {
    id: 2,
    name: 'Count even numbers in an array',
    statement: 'Given an array of integers, count the number of even integers in the array.\nInput format:\nFirst line contains N\nSecond line contains N space-separated integers',
    counts: 5,
    refCode: `n = int(input())
arr = [int(x) for x in input().split()]
print(sum(1 for x in arr if x % 2 == 0))`,
    studentPassCode: `n = int(input())
arr = [int(x) for x in input().split()]
print(sum(1 for x in arr if x % 2 == 0))`,
    studentFailCode: `n = int(input())
arr = [int(x) for x in input().split()]
print(sum(1 for x in arr if x % 2 != 0)) # Counts odd instead of even`
  },
  {
    id: 3,
    name: 'Reverse a string',
    statement: 'Given a string s, reverse the characters of the string.\nInput format:\nA single line string',
    counts: 5,
    refCode: `s = input().strip()
print(s[::-1])`,
    studentPassCode: `s = input().strip()
print(s[::-1])`,
    studentFailCode: `s = input().strip()
print(s) # Deliberately no reverse`
  },
  {
    id: 4,
    name: 'Find largest element in an array',
    statement: 'Given an array of integers, find the largest element in the array.\nInput format:\nFirst line contains N\nSecond line contains N space-separated integers',
    counts: 10,
    refCode: `n = int(input())
arr = [int(x) for x in input().split()]
print(max(arr))`,
    studentPassCode: `n = int(input())
arr = [int(x) for x in input().split()]
print(max(arr))`,
    studentFailCode: `n = int(input())
arr = [int(x) for x in input().split()]
print(min(arr)) # Returns min instead of max`
  },
  {
    id: 5,
    name: 'Palindrome checking',
    statement: 'Given a string s, determine if the string is a valid palindrome.\nInput format:\nA single line string\nOutput format:\nPrint Yes if palindrome, otherwise No',
    counts: 5,
    refCode: `s = input().strip()
cleaned = "".join(c.lower() for c in s if c.isalnum())
print("Yes" if cleaned == cleaned[::-1] else "No")`,
    studentPassCode: `s = input().strip()
cleaned = "".join(c.lower() for c in s if c.isalnum())
print("Yes" if cleaned == cleaned[::-1] else "No")`,
    studentFailCode: `print("always_wrong_not_palindrome")`
  },
  {
    id: 6,
    name: 'Two Sum',
    statement: 'Given an array of integers nums and an integer target, find indices of the two numbers such that they add up to target.\nInput format:\nFirst line contains array elements\nSecond line contains target',
    counts: 5,
    refCode: `import sys
lines = sys.stdin.read().strip().split('\\n')
nums = [int(x) for x in lines[0].split()]
target = int(lines[1])
seen = {}
found = False
for i, val in enumerate(nums):
    diff = target - val
    if diff in seen:
        print(f"{seen[diff]} {i}")
        found = True
        break
    seen[val] = i
if not found:
    print("-1")`,
    studentPassCode: `import sys
lines = sys.stdin.read().strip().split('\\n')
nums = [int(x) for x in lines[0].split()]
target = int(lines[1])
seen = {}
found = False
for i, val in enumerate(nums):
    diff = target - val
    if diff in seen:
        print(f"{seen[diff]} {i}")
        found = True
        break
    seen[val] = i
if not found:
    print("-1")`,
    studentFailCode: `print("-1")`
  },
  {
    id: 7,
    name: 'Matrix addition',
    statement: 'Given two matrices of dimensions R x C, calculate their matrix sum.\nInput format:\nFirst line contains R and C\nFollowed by R lines for matrix 1\nFollowed by R lines for matrix 2',
    counts: 5,
    refCode: `import sys
lines = [l.strip() for l in sys.stdin.read().strip().split('\\n') if l.strip()]
r, c = map(int, lines[0].split())
idx = 1
A = [list(map(int, lines[idx + i].split())) for i in range(r)]
idx += r
if idx < len(lines) and len(lines[idx].split()) == 2 and lines[idx].split() == lines[0].split():
    idx += 1
B = [list(map(int, lines[idx + i].split())) for i in range(r)]
C = [[A[i][j] + B[i][j] for j in range(c)] for i in range(r)]
for row in C:
    print(*(row))`,
    studentPassCode: `import sys
lines = [l.strip() for l in sys.stdin.read().strip().split('\\n') if l.strip()]
r, c = map(int, lines[0].split())
idx = 1
A = [list(map(int, lines[idx + i].split())) for i in range(r)]
idx += r
if idx < len(lines) and len(lines[idx].split()) == 2 and lines[idx].split() == lines[0].split():
    idx += 1
B = [list(map(int, lines[idx + i].split())) for i in range(r)]
C = [[A[i][j] + B[i][j] for j in range(c)] for i in range(r)]
for row in C:
    print(*(row))`,
    studentFailCode: `print("0")`
  },
  {
    id: 8,
    name: 'Prime number checking',
    statement: 'Given a positive integer n, determine whether n is a prime number.\nInput format:\nA single integer n\nOutput format:\nPrint Yes if prime, otherwise No',
    counts: 15,
    refCode: `n = int(input())
def is_prime(x):
    if x <= 1: return False
    if x <= 3: return True
    if x % 2 == 0 or x % 3 == 0: return False
    i = 5
    while i * i <= x:
        if x % i == 0 or x % (i + 2) == 0: return False
        i += 6
    return True
print("Yes" if is_prime(n) else "No")`,
    studentPassCode: `n = int(input())
def is_prime(x):
    if x <= 1: return False
    if x <= 3: return True
    if x % 2 == 0 or x % 3 == 0: return False
    i = 5
    while i * i <= x:
        if x % i == 0 or x % (i + 2) == 0: return False
        i += 6
    return True
print("Yes" if is_prime(n) else "No")`,
    studentFailCode: `print("No")`
  },
  {
    id: 9,
    name: 'Sliding Window Maximum Average',
    statement: 'Given an array of integers and an integer k, find the maximum average contiguous subarray of length k.\nInput format:\nFirst line contains array elements\nSecond line contains window size k',
    counts: 20,
    refCode: `import sys
lines = [l.strip() for l in sys.stdin.read().strip().split('\\n') if l.strip()]
nums = list(map(int, lines[0].split()))
k = int(lines[1])
curr = sum(nums[:k])
m = curr
for i in range(k, len(nums)):
    curr += nums[i] - nums[i - k]
    if curr > m: m = curr
print(f"{(m / float(k)):.5f}")`,
    studentPassCode: `import sys
lines = [l.strip() for l in sys.stdin.read().strip().split('\\n') if l.strip()]
nums = list(map(int, lines[0].split()))
k = int(lines[1])
curr = sum(nums[:k])
m = curr
for i in range(k, len(nums)):
    curr += nums[i] - nums[i - k]
    if curr > m: m = curr
print(f"{(m / float(k)):.5f}")`,
    studentFailCode: `print("0.00000")`
  },
  {
    id: 10,
    name: 'GCD of two numbers',
    statement: 'Given two positive integers a and b, calculate their greatest common divisor (GCD).\nInput format:\nTwo space-separated integers a and b',
    counts: 5,
    refCode: `import math
tokens = input().split()
a, b = int(tokens[0]), int(tokens[1])
print(math.gcd(a, b))`,
    studentPassCode: `import math
tokens = input().split()
a, b = int(tokens[0]), int(tokens[1])
print(math.gcd(a, b))`,
    studentFailCode: `print("1")`
  }
];

(async () => {
  console.log('================================================================');
  console.log('   NILA TESTLAB AI — 10 PROBLEMS END-TO-END VERIFICATION SUITE   ');
  console.log('================================================================\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1400,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 900 });

  await page.goto('http://127.0.0.1:5173/#dashboard', { waitUntil: 'networkidle2' });
  await page.waitForFunction(() => !!window.__nila_app_context__, { timeout: 15000 });

  let allPassed = true;
  const results = [];

  for (const prob of PROBLEMS) {
    console.log(`\n--------------------------------------------------------------`);
    console.log(`[Problem ${prob.id}/10] ${prob.name} (Count: ${prob.counts})`);
    console.log(`--------------------------------------------------------------`);

    // 1. Analyze and generate inputs via API/AppContext
    const execResult = await page.evaluate(async (p) => {
      const api = (await import('/src/services/api.js')).default;
      const browserService = (await import('/src/services/browserExecutionService.js')).default;

      // Step A: Question Analysis
      const analysisRes = await api.analyzeQuestion({
        statement: p.statement,
        constraints: '',
        language: 'python',
        title: p.name
      });

      // Step B: Generate Test Cases in Normal Mode (mode='manual')
      const genRes = await api.generateTestCases({
        statement: p.statement,
        language: 'python',
        test_case_count: p.counts,
        analysis: analysisRes.data || analysisRes,
        mode: 'manual'
      });

      const testCases = genRes.data?.test_cases || genRes.test_cases || [];

      // Step C: Execute Reference Solution against generated test inputs
      const refRunRes = await browserService.executeReferenceSolution({
        language: 'python',
        source_code: p.refCode,
        test_cases: testCases,
        timeout_per_case_ms: 4000
      });

      // Step D: Evaluate Passing Student Code
      const verifiedCases = (refRunRes.results || []).map((r, i) => ({
        id: r.id,
        category: r.category,
        input: r.input,
        expected_output: r.proposed_output,
        is_valid: true
      }));

      const studentPassRes = await browserService.executeTestSuiteInBrowser({
        language: 'python',
        source_code: p.studentPassCode,
        test_cases: verifiedCases,
        timeout_per_case_ms: 3000
      });

      // Step E: Evaluate Failing Student Code
      const studentFailRes = await browserService.executeTestSuiteInBrowser({
        language: 'python',
        source_code: p.studentFailCode,
        test_cases: verifiedCases,
        timeout_per_case_ms: 3000
      });

      return {
        detected_key: analysisRes.data?.problem_key || analysisRes.problem_key,
        total_generated: testCases.length,
        inputs: testCases.map(tc => tc.input),
        initial_expected: testCases.map(tc => tc.expected_output),
        ref_status: refRunRes.overall_status,
        ref_clean_count: (refRunRes.results || []).filter(r => r.status === 'SUCCESS').length,
        captured_outputs: (refRunRes.results || []).map(r => r.proposed_output),
        ref_errors: (refRunRes.results || []).filter(r => r.status !== 'SUCCESS').map(r => ({ id: r.id, error: r.error_message })),
        student_pass_status: studentPassRes.overall_status,
        student_pass_count: studentPassRes.passed,
        student_fail_status: studentFailRes.overall_status,
        student_fail_count: studentFailRes.passed
      };
    }, prob);

    const isRefClean = execResult.ref_status === 'SUCCESS' && execResult.ref_clean_count === prob.counts;
    const isPassOk = execResult.student_pass_status === 'PASSED' && execResult.student_pass_count === prob.counts;
    const isFailHonest = execResult.student_fail_status !== 'PASSED';
    const probPassed = isRefClean && isPassOk && isFailHonest;

    if (!probPassed) allPassed = false;

    results.push({
      id: prob.id,
      name: prob.name,
      count: prob.counts,
      detected_key: execResult.detected_key,
      isRefClean,
      ref_clean_count: execResult.ref_clean_count,
      captured_sample: execResult.captured_outputs.slice(0, 3),
      isPassOk,
      isFailHonest,
      probPassed
    });

    console.log(`- Problem Key: ${execResult.detected_key}`);
    console.log(`- Generated inputs (${execResult.total_generated}):`);
    execResult.inputs.slice(0, 3).forEach((inp, idx) => {
      const displayInp = inp.includes('\n') ? inp.replace('\n', ' \\n ') : inp;
      console.log(`    [#${idx + 1}] Input: "${displayInp}" -> Captured: "${execResult.captured_outputs[idx]}"`);
    });
    console.log(`- Reference execution: ${execResult.ref_clean_count}/${prob.counts} CLEAN (${execResult.ref_status})`);
    if (execResult.ref_errors.length > 0) {
      console.log(`  ERRORS:`, JSON.stringify(execResult.ref_errors));
    }
    console.log(`- Student Pass Solution: ${execResult.student_pass_count}/${prob.counts} (${execResult.student_pass_status})`);
    console.log(`- Student Fail Solution: ${execResult.student_fail_count}/${prob.counts} (${execResult.student_fail_status})`);
    console.log(`- Result: ${probPassed ? 'PASSED ✓' : 'FAILED ✗'}`);
  }

  // 2. Test Faulty Reference Execution & Blocked Approval Guarantee
  console.log(`\n--------------------------------------------------------------`);
  console.log(`[Special Security Test] Faulty Reference Code & Approval Block`);
  console.log(`--------------------------------------------------------------`);

  const faultRes = await page.evaluate(async () => {
    const browserService = (await import('/src/services/browserExecutionService.js')).default;
    const brokenCode = `import sys
n = int(input())
# Deliberately crash
raise ValueError("Intentional crash in reference solution")`;

    const res = await browserService.executeReferenceSolution({
      language: 'python',
      source_code: brokenCode,
      test_cases: [
        { id: 'TC_001', category: 'Basic', input: '10' },
        { id: 'TC_002', category: 'Basic', input: '20' }
      ]
    });

    return {
      status: res.overall_status,
      errors: res.results.map(r => ({ status: r.status, output: r.proposed_output, err: r.error_message }))
    };
  });

  console.log(`Faulty ref status: ${faultRes.status}`);
  console.log(`Outputs:`, JSON.stringify(faultRes.errors));
  const faultSafe = faultRes.status === 'HAS_ERRORS' && faultRes.errors.every(e => e.status === 'RUNTIME_ERROR' && e.output === '');
  console.log(`Fault safety guaranteed (no fake outputs): ${faultSafe ? 'PASSED ✓' : 'FAILED ✗'}`);
  if (!faultSafe) allPassed = false;

  // 3. Complete Interactive UI Workflow Screenshot Verification (Count even numbers)
  console.log(`\n--------------------------------------------------------------`);
  console.log(`[Interactive UI Walkthrough] Lab Exercise -> Generator -> Viewer -> Modal -> Verification`);
  console.log(`--------------------------------------------------------------`);

  // Navigate to Lab Exercise
  await page.evaluate(() => window.__nila_app_context__.navigate('lab-exercise'));
  await new Promise(r => setTimeout(r, 600));

  // Fill in Problem 2: Count even numbers in an array
  await page.evaluate(() => {
    window.__nila_app_context__.setTitle('Count Even Numbers in Array');
    window.__nila_app_context__.setStatement('Given an array of integers, count the number of even integers in the array.\\nInput format:\\nFirst line contains N\\nSecond line contains N space-separated integers');
    window.__nila_app_context__.setInputFormat('First line: N\\nSecond line: N space-separated integers');
    window.__nila_app_context__.setOutputFormat('Count of even numbers');
    window.__nila_app_context__.setSelectedLanguage('python');
  });

  // Navigate to Question Analysis and trigger analyze
  await page.evaluate(async () => {
    window.__nila_app_context__.navigate('question-analysis');
    await window.__nila_app_context__.analyzeProblem();
  });
  await new Promise(r => setTimeout(r, 1200));

  const uiAnalysis = await page.evaluate(() => ({
    title: window.__nila_app_context__.title,
    key: window.__nila_app_context__.analysis?.problem_key,
    pattern: window.__nila_app_context__.analysis?.identified_pattern
  }));
  console.log(`UI Analysis: Key = ${uiAnalysis.key}, Pattern = ${uiAnalysis.pattern}`);

  // Navigate to Test Case Generator
  await page.evaluate(() => window.__nila_app_context__.navigate('test-case-generator'));
  await new Promise(r => setTimeout(r, 600));

  // Synthesize 5 test cases
  await page.evaluate(async () => {
    await window.__nila_app_context__.generateTests(5);
  });
  await new Promise(r => setTimeout(r, 1500));

  const generatedCount = await page.evaluate(() => window.__nila_app_context__.testCases.length);
  const unverifiedInitial = await page.evaluate(() => window.__nila_app_context__.testCases.every(tc => !tc.is_valid));
  console.log(`UI Generated: ${generatedCount} test cases. All initially UNVERIFIED: ${unverifiedInitial}`);

  // Capture Screenshot of Test Case Viewer before verification
  await page.evaluate(() => window.__nila_app_context__.navigate('test-case-viewer'));
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '01_normal_mode_unverified_viewer.png') });
  console.log(`Saved screenshot: 01_normal_mode_unverified_viewer.png`);

  // Open Reference Solution Modal
  await page.evaluate(() => {
    window.__nila_app_context__.setIsReferenceModalOpen(true);
    window.__nila_app_context__.setReferenceLanguage('python');
    window.__nila_app_context__.setReferenceCode(
`n = int(input())
arr = [int(x) for x in input().split()]
print(sum(1 for x in arr if x % 2 == 0))`
    );
  });
  await new Promise(r => setTimeout(r, 800));

  // Execute Reference Solution inside Modal
  await page.evaluate(async () => {
    await window.__nila_app_context__.executeCustomReferenceSolution();
  });
  await new Promise(r => setTimeout(r, 2000));

  const modalResults = await page.evaluate(() => window.__nila_app_context__.referenceResults);
  console.log(`Modal Executed: ${modalResults.results.filter(r => r.status === 'SUCCESS').length} / ${modalResults.results.length} Clean`);
  modalResults.results.forEach(r => {
    console.log(`   ${r.id} | Input: "${r.input.replace('\n', ' \\n ')}" | Captured: "${r.proposed_output}" (${r.status})`);
  });

  await page.screenshot({ path: path.join(ARTIFACT_DIR, '02_reference_modal_clean_execution.png') });
  console.log(`Saved screenshot: 02_reference_modal_clean_execution.png`);

  // Approve & Mark Verified
  await page.evaluate(() => {
    const map = {};
    window.__nila_app_context__.referenceResults.results.forEach(r => {
      map[r.id] = r.proposed_output;
    });
    window.__nila_app_context__.approveReferenceOutputs(map);
  });
  await new Promise(r => setTimeout(r, 800));

  const verifiedAfter = await page.evaluate(() => ({
    count: window.__nila_app_context__.testCases.length,
    allValid: window.__nila_app_context__.testCases.every(tc => tc.is_valid && tc.reference_verified)
  }));
  console.log(`After Approval: ${verifiedAfter.count} test cases, All Verified: ${verifiedAfter.allValid}`);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, '03_test_cases_verified_in_viewer.png') });
  console.log(`Saved screenshot: 03_test_cases_verified_in_viewer.png`);

  // Test Execution: run student code
  const studentCode = `n = int(input())
arr = [int(x) for x in input().split()]
print(sum(1 for x in arr if x % 2 == 0))`;

  await page.evaluate(async (sc) => {
    window.__nila_app_context__.navigate('test-execution');
    window.__nila_app_context__.setCode(sc);
    await window.__nila_app_context__.runTestSuite(null, sc);
  }, studentCode);
  await new Promise(r => setTimeout(r, 2000));

  const testExecResults = await page.evaluate(() => window.__nila_app_context__.executionResults);
  console.log(`Student Execution Results: ${testExecResults.passed} / ${testExecResults.total} PASSED (${testExecResults.overall_status})`);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, '04_student_execution_passed.png') });
  console.log(`Saved screenshot: 04_student_execution_passed.png`);

  await browser.close();

  const allVerified = allPassed && verifiedAfter.allValid && testExecResults.passed === 10;
  console.log('\n================================================================');
  console.log(`OVERALL VERIFICATION SUITE STATUS: ${allVerified ? 'PASSED ✓ ALL 10 PROBLEMS VERIFIED & STUDENT 10/10 PASS' : 'FAILED ✗'}`);
  console.log('================================================================\n');

  process.exit(allVerified ? 0 : 1);
})();
