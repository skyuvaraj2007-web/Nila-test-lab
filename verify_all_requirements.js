const http = require('http');

const BASE_URL = 'http://127.0.0.1:8000/api';

function postJson(path, payload) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(payload);
    const options = {
      hostname: '127.0.0.1',
      port: 8000,
      path: '/api' + path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    };

    const req = http.request(options, (res) => {
      res.setEncoding('utf8');
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          console.log('JSON Parse failed. Raw body was:', JSON.stringify(body));
          resolve({ status: res.statusCode, data: null, body, parseError: e.message });
        }
      });
    });

    req.on('error', (e) => reject(e));
    req.write(data);
    req.end();
  });
}

function getJson(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: '127.0.0.1',
      port: 8000,
      path: '/api' + path,
      method: 'GET'
    };

    const req = http.request(options, (res) => {
      res.setEncoding('utf8');
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          console.log('JSON Parse failed. Raw body was:', JSON.stringify(body));
          resolve({ status: res.statusCode, data: null, body, parseError: e.message });
        }
      });
    });

    req.on('error', (e) => reject(e));
    req.end();
  });
}

async function runAudit() {
  console.log('====================================================');
  console.log('NILA TESTLAB — FINAL EXECUTION & VALIDATION AUDIT');
  console.log('====================================================\n');

  let passedTests = 0;
  let totalTests = 0;

  function assertTest(condition, testName, details) {
    totalTests++;
    if (condition) {
      passedTests++;
      console.log(`[PASS] ${testName}`);
      if (details) console.log(`       -> ${details}`);
    } else {
      console.error(`[FAIL] ${testName}`);
      if (details) console.error(`       -> ${details}`);
    }
  }

  // 1. Health
  const health = await getJson('/health');
  assertTest(
    health.status === 200 && health.data.execution_sandbox_available === true,
    'GET /api/health reports healthy and sandbox active',
    `Status: ${health.data.status}, Sandbox: ${health.data.execution_sandbox_available}`
  );

  // 2. Python: print output correctly
  const pyPrint = await postJson('/execute', {
    language: 'python',
    source_code: 'print("Hello from Nila TestLab Execution Engine!")',
    stdin: ''
  });
  assertTest(
    pyPrint.status === 200 && pyPrint.data.status === 'SUCCESS' && pyPrint.data.stdout.trim() === 'Hello from Nila TestLab Execution Engine!',
    'Python: print output correctly in isolated sandbox',
    `stdout: "${pyPrint.data.stdout.trim()}", time: ${pyPrint.data.execution_time_ms}ms`
  );

  // 3. Python: read input from stdin and calculate a result
  const pyStdin = await postJson('/execute', {
    language: 'python',
    source_code: `import sys
nums = [int(x) for x in sys.stdin.read().split()]
print(sum(nums))
`,
    stdin: '10 20 30 40 50'
  });
  assertTest(
    pyStdin.status === 200 && pyStdin.data.status === 'SUCCESS' && pyStdin.data.stdout.trim() === '150',
    'Python: read input from stdin and calculate a result',
    `Input: "10 20 30 40 50" -> Calculated Output: "${pyStdin.data.stdout.trim()}"`
  );

  // 4. Java selected with Python source: must reject / language compilation error, NEVER PASS
  const javaWithPy = await postJson('/execute', {
    language: 'java',
    source_code: `def find_max_average(nums, k):
    return sum(nums[:k]) / k
`,
    stdin: ''
  });
  assertTest(
    javaWithPy.status === 200 && javaWithPy.data.status === 'COMPILATION_ERROR' && javaWithPy.data.stderr.includes('Java'),
    'Java selected + Python source code: rejected with compilation error, never executed as Python',
    `Status: ${javaWithPy.data.status}, Message: "${javaWithPy.data.stderr}"`
  );

  // 5. Java selected with Python source in /api/execute-tests: NEVER PASS
  const javaWithPySuite = await postJson('/execute-tests', {
    language: 'java',
    source_code: `def find_max_average(nums, k):
    return 12.75
`,
    test_cases: [
      { id: 'TC_001_BAS', category: 'Basic', input: 'nums = [1, 12, -5, -6, 50, 3], k = 4', expected_output: '12.75000' },
      { id: 'TC_002_BAS', category: 'Basic', input: 'nums = [5, 5, 5, 5], k = 2', expected_output: '5.00000' }
    ]
  });
  assertTest(
    javaWithPySuite.status === 200 &&
    javaWithPySuite.data.overall_status === 'COMPILATION_ERROR' &&
    javaWithPySuite.data.passed === 0 &&
    javaWithPySuite.data.failed === 2,
    'Java selected + Python source in /api/execute-tests: 0/2 passed, overall COMPILATION_ERROR',
    `Passed: ${javaWithPySuite.data.passed}/${javaWithPySuite.data.total}, Overall: ${javaWithPySuite.data.overall_status}`
  );

  // 6. Invalid Java source: show compilation error
  const invalidJava = await postJson('/execute', {
    language: 'java',
    source_code: `public class Solution { invalid_syntax_here !!! }`,
    stdin: ''
  });
  assertTest(
    invalidJava.status === 200 && (invalidJava.data.status === 'COMPILATION_ERROR' || invalidJava.data.status === 'NOT_EXECUTED'),
    'Invalid Java source code: shows compilation / compiler notice',
    `Status: ${invalidJava.data.status}, Notice: ${invalidJava.data.stderr || invalidJava.data.message}`
  );

  // 7. Python selected with Java source: must reject with compilation error
  const pyWithJava = await postJson('/execute', {
    language: 'python',
    source_code: `public class Solution { public static void main(String[] args) { System.out.println("Hello"); } }`,
    stdin: ''
  });
  assertTest(
    pyWithJava.status === 200 && pyWithJava.data.status === 'COMPILATION_ERROR',
    'Python selected + Java source code: rejected with language mismatch compilation error',
    `Status: ${pyWithJava.data.status}, Message: "${pyWithJava.data.stderr}"`
  );

  // 8. Python: correct program passes all test cases based on actual output
  const validPy = `def find_max_average(nums: list, k: int) -> float:
    curr_sum = sum(nums[:k])
    max_sum = curr_sum
    for i in range(k, len(nums)):
        curr_sum += nums[i] - nums[i - k]
        if curr_sum > max_sum:
            max_sum = curr_sum
    return max_sum / k
`;
  const validSuite = await postJson('/execute-tests', {
    language: 'python',
    source_code: validPy,
    test_cases: [
      { id: 'TC_001_BAS', category: 'Basic', input: 'nums = [1, 12, -5, -6, 50, 3], k = 4', expected_output: '12.75000' },
      { id: 'TC_002_BAS', category: 'Basic', input: 'nums = [5, 5, 5, 5], k = 2', expected_output: '5.00000' },
      { id: 'TC_003_BND', category: 'Boundary', input: 'nums = [10000], k = 1', expected_output: '10000.00000' },
      { id: 'TC_004_BND', category: 'Boundary', input: 'nums = [-10000], k = 1', expected_output: '-10000.00000' }
    ]
  });
  assertTest(
    validSuite.status === 200 &&
    validSuite.data.overall_status === 'PASS' &&
    validSuite.data.passed === 4 &&
    validSuite.data.results[0].actual_output === '12.75000',
    'Python: valid solution executed against test suite (4/4 PASS with real outputs)',
    `Passed: ${validSuite.data.passed}/${validSuite.data.total}, TC_001 Actual: "${validSuite.data.results[0].actual_output}"`
  );

  // 9. Wrong program logic: test cases must FAIL
  const buggyPy = `def find_max_average(nums: list, k: int) -> float:
    return -999.0  # Intentional algorithmic bug
`;
  const buggySuite = await postJson('/execute-tests', {
    language: 'python',
    source_code: buggyPy,
    test_cases: [
      { id: 'TC_001_BAS', category: 'Basic', input: 'nums = [1, 12, -5, -6, 50, 3], k = 4', expected_output: '12.75000' },
      { id: 'TC_002_BAS', category: 'Basic', input: 'nums = [5, 5, 5, 5], k = 2', expected_output: '5.00000' }
    ]
  });
  assertTest(
    buggySuite.status === 200 &&
    buggySuite.data.overall_status === 'FAIL' &&
    buggySuite.data.passed === 0 &&
    buggySuite.data.failed === 2 &&
    buggySuite.data.results[0].status === 'FAIL',
    'Wrong program logic: test cases correctly marked FAIL with actual output diff',
    `Expected: 12.75000, Actual: ${buggySuite.data.results[0].actual_output}, Error: "${buggySuite.data.results[0].error_message}"`
  );

  // 10. Runtime exception: shows runtime error
  const crashPy = `def find_max_average(nums: list, k: int) -> float:
    raise ZeroDivisionError("division by zero simulation")
`;
  const crashSuite = await postJson('/execute-tests', {
    language: 'python',
    source_code: crashPy,
    test_cases: [
      { id: 'TC_001_BAS', category: 'Basic', input: 'nums = [1, 12, -5, -6, 50, 3], k = 4', expected_output: '12.75000' }
    ]
  });
  assertTest(
    crashSuite.status === 200 &&
    crashSuite.data.results[0].status === 'RUNTIME_ERROR' &&
    crashSuite.data.results[0].error_message.includes('ZeroDivisionError'),
    'Runtime exception: accurately captured and marked as RUNTIME_ERROR with traceback',
    `Status: ${crashSuite.data.results[0].status}, Stderr excerpt: ${crashSuite.data.results[0].error_message.split('\n').pop()}`
  );

  // 11. Timeout: terminates execution safely within bound
  const timeoutRun = await postJson('/execute', {
    language: 'python',
    source_code: `while True:
    pass
`,
    stdin: ''
  });
  const timeoutData = timeoutRun.data || {};
  assertTest(
    timeoutRun.status === 200 && timeoutData.status === 'TIME_LIMIT_EXCEEDED',
    'Timeout: process killed after 5.0s, status marked TIME_LIMIT_EXCEEDED safely',
    `Status: ${timeoutData.status}, Message: "${timeoutData.message}"`
  );

  // 12. JavaScript: execution works via Node.js
  const jsRun = await postJson('/execute', {
    language: 'javascript',
    source_code: 'const nums = [1, 2, 3, 4]; console.log("Sum:", nums.reduce((a, b) => a + b, 0));',
    stdin: ''
  });
  assertTest(
    jsRun.status === 200 && jsRun.data.status === 'SUCCESS' && jsRun.data.stdout.trim() === 'Sum: 10',
    'JavaScript: code executed via Node.js runtime',
    `stdout: "${jsRun.data.stdout.trim()}"`
  );

  // 13. Compiler not installed: clearly reports NOT_EXECUTED / COMPILATION_ERROR, never fakes PASS
  const cRun = await postJson('/execute', {
    language: 'c',
    source_code: '#include <stdio.h>\nint main() { printf("Hello"); return 0; }',
    stdin: ''
  });
  assertTest(
    cRun.status === 200 && (cRun.data.status === 'NOT_EXECUTED' || cRun.data.status === 'COMPILATION_ERROR') && !cRun.data.success,
    'Uninstalled compiler (C/GCC): returns NOT_EXECUTED / COMPILATION_ERROR without faking PASS',
    `Status: ${cRun.data.status}, Message: "${cRun.data.message}"`
  );

  console.log('\n====================================================');
  console.log(`AUDIT RESULTS: ${passedTests} / ${totalTests} TESTS PASSED (${Math.round((passedTests/totalTests)*100)}%)`);
  console.log('====================================================\n');
}

runAudit().catch(err => {
  console.error('Fatal audit failure:', err);
  process.exit(1);
});
