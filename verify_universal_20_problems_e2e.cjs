const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Yuvaraj\\.gemini\\antigravity\\brain\\7602e4d2-cb2d-47fd-8257-1e0c48c49f1c';

const PROBLEMS = [
  // 1. Math - Python 3
  {
    id: 1,
    title: "Factorial of a number",
    statement: "Given a non-negative integer n, compute its factorial n!.\nInput: 5\nOutput: 120",
    language: "python",
    count: 5,
    refCode: `
import math
n = int(input().strip())
print(math.factorial(n))
    `
  },
  // 2. String - C++
  {
    id: 2,
    title: "Reverse a string",
    statement: "Given a string S, reverse the string and return the reversed result.\nInput: hello\nOutput: olleh",
    language: "cpp",
    count: 5,
    refCode: `
#include <iostream>
#include <string>
#include <algorithm>
using namespace std;
int main() {
    string s;
    if (cin >> s) {
        reverse(s.begin(), s.end());
        cout << s << endl;
    }
    return 0;
}
    `
  },
  // 3. Array 1D Length-Prefixed - Python 3
  {
    id: 3,
    title: "Count even numbers in array",
    statement: "First line contains N. Second line contains N integers. Count how many numbers are even.\nInput: 5\n1 2 3 4 5\nOutput: 2",
    language: "python",
    count: 5,
    refCode: `
n = int(input().strip())
arr = [int(x) for x in input().strip().split()]
print(sum(1 for x in arr if x % 2 == 0))
    `
  },
  // 4. Array 1D Raw - C
  {
    id: 4,
    title: "Sum of array elements",
    statement: "Given an array of integers, calculate and print the sum of all elements.\nInput: 1 2 3 4 5\nOutput: 15",
    language: "c",
    count: 5,
    refCode: `
#include <stdio.h>
int main() {
    int val, sum = 0;
    while (scanf("%d", &val) == 1) sum += val;
    printf("%d\\n", sum);
    return 0;
}
    `
  },
  // 5. Two Parameters - Python 3
  {
    id: 5,
    title: "Greatest Common Divisor",
    statement: "Given two positive integers a and b on a single line, compute their GCD.\nInput: 48 18\nOutput: 6",
    language: "python",
    count: 5,
    refCode: `
import math
a, b = map(int, input().split())
print(math.gcd(a, b))
    `
  },
  // 6. Searching / Max - C++
  {
    id: 6,
    title: "Find largest element in array",
    statement: "First line contains N. Second line contains N integers. Find the maximum element.\nInput: 5\n10 50 30 20 40\nOutput: 50",
    language: "cpp",
    count: 10,
    refCode: `
#include <iostream>
using namespace std;
int main() {
    int n;
    if (cin >> n) {
        int mx = -2000000000;
        for (int i = 0; i < n; i++) {
            int x; cin >> x;
            if (x > mx) mx = x;
        }
        cout << mx << endl;
    }
    return 0;
}
    `
  },
  // 7. Palindrome - JavaScript
  {
    id: 7,
    title: "Valid Palindrome",
    statement: "Given a string S, determine if it reads the same backwards as forwards.\nInput: racecar\nOutput: Yes",
    language: "javascript",
    count: 5,
    refCode: `
const raw = typeof stdin !== 'undefined' ? stdin.trim() : '';
const rev = raw.split('').reverse().join('');
console.log(raw === rev ? 'Yes' : 'No');
    `
  },
  // 8. 2D Matrix - Python 3
  {
    id: 8,
    title: "Matrix addition",
    statement: "Given two 2x2 matrices, compute their element-wise sum.\nInput: 2 2\n1 2\n3 4\n2 2\n5 6\n7 8\nOutput: 6 8\n10 12",
    language: "python",
    count: 5,
    refCode: `
import sys
tokens = sys.stdin.read().split()
if len(tokens) >= 12:
    r1, c1 = int(tokens[0]), int(tokens[1])
    m1 = [int(x) for x in tokens[2:6]]
    r2, c2 = int(tokens[6]), int(tokens[7])
    m2 = [int(x) for x in tokens[8:12]]
    res = [m1[i] + m2[i] for i in range(4)]
    print(f"{res[0]} {res[1]}\\n{res[2]} {res[3]}")
else:
    print("0 0\\n0 0")
    `
  },
  // 9. Two Sum Target - Python 3
  {
    id: 9,
    title: "Two Sum",
    statement: "Given an array of integers and target T on line 2, output the 0-based indices of two numbers that add up to T.\nInput: 2 7 11 15\n9\nOutput: 0 1",
    language: "python",
    count: 5,
    refCode: `
import sys
lines = [l.strip() for l in sys.stdin.read().split('\\n') if l.strip()]
nums = [int(x) for x in lines[0].split()]
target = int(lines[1])
seen = {}
found = False
for i, x in enumerate(nums):
    diff = target - x
    if diff in seen:
        print(f"{seen[diff]} {i}")
        found = True
        break
    seen[x] = i
if not found:
    print("-1 -1")
    `
  },
  // 10. Sliding Window - Python 3
  {
    id: 10,
    title: "Sliding window maximum average",
    statement: "Given an array of integers and integer k on line 2, find maximum contiguous subarray mean.\nInput: 1 12 -5 -6 50 3\n4\nOutput: 12.75000",
    language: "python",
    count: 5,
    refCode: `
import sys
lines = [l.strip() for l in sys.stdin.read().split('\\n') if l.strip()]
nums = [int(x) for x in lines[0].split()]
k = int(lines[1])
if k <= 0 or len(nums) < k:
    print("0.00000")
else:
    curr = sum(nums[:k])
    mx = curr
    for i in range(k, len(nums)):
        curr += nums[i] - nums[i - k]
        if curr > mx: mx = curr
    print(f"{mx / k:.5f}")
    `
  },
  // 11. Fibonacci - Java
  {
    id: 11,
    title: "Fibonacci Number",
    statement: "Given positive integer N, compute the N-th Fibonacci number (where F(1)=1, F(2)=1).\nInput: 6\nOutput: 8",
    language: "java",
    count: 5,
    refCode: `
import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            if (n <= 0) System.out.println(0);
            else if (n <= 2) System.out.println(1);
            else {
                long a = 1, b = 1;
                for (int i = 3; i <= n; i++) {
                    long c = a + b;
                    a = b;
                    b = c;
                }
                System.out.println(b);
            }
        }
        sc.close();
    }
}
    `
  },
  // 12. Second Largest - JavaScript
  {
    id: 12,
    title: "Second Largest Element",
    statement: "Given an array of integers, output the second largest distinct element, or -1 if none.\nInput: 10 20 4 45 99\nOutput: 45",
    language: "javascript",
    count: 5,
    refCode: `
const raw = typeof stdin !== 'undefined' ? stdin : '';
const nums = raw.trim().split(/\\s+/).map(Number).filter(n => !isNaN(n));
const u = Array.from(new Set(nums)).sort((a, b) => b - a);
console.log(u.length >= 2 ? u[1] : -1);
    `
  },
  // 13. Minimum Element - C
  {
    id: 13,
    title: "Find minimum element in array",
    statement: "First line contains N. Second line contains N integers. Find the minimum element.\nInput: 5\n10 50 5 20 40\nOutput: 5",
    language: "c",
    count: 5,
    refCode: `
#include <stdio.h>
int main() {
    int n;
    if (scanf("%d", &n) == 1 && n > 0) {
        int mn = 2000000000;
        for (int i = 0; i < n; i++) {
            int val; scanf("%d", &val);
            if (val < mn) mn = val;
        }
        printf("%d\\n", mn);
    }
    return 0;
}
    `
  },
  // 14. Sort Array - C++
  {
    id: 14,
    title: "Sort an array of integers",
    statement: "Given an array of integers, sort the elements in non-decreasing order.\nInput: 5 2 9 1 5 6\nOutput: 1 2 5 5 6 9",
    language: "cpp",
    count: 5,
    refCode: `
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    vector<int> a;
    int x;
    while (cin >> x) a.push_back(x);
    sort(a.begin(), a.end());
    for (size_t i = 0; i < a.size(); i++) {
        if (i > 0) cout << " ";
        cout << a[i];
    }
    cout << endl;
    return 0;
}
    `
  },
  // 15. Count Odd Numbers - Java
  {
    id: 15,
    title: "Count odd numbers in an array",
    statement: "First line contains N. Second line contains N integers. Count total odd integers.\nInput: 5\n1 2 3 4 5\nOutput: 3",
    language: "java",
    count: 5,
    refCode: `
import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            int count = 0;
            for (int i = 0; i < n; i++) {
                if (sc.hasNextInt()) {
                    int val = sc.nextInt();
                    if (val % 2 != 0) count++;
                }
            }
            System.out.println(count);
        }
        sc.close();
    }
}
    `
  },
  // 16. [Unseen Custom 1] Electrical Appliance Energy Consumption - Python 3
  {
    id: 16,
    title: "Device Electrical Energy Consumption",
    statement: "Given an appliance wattage rating W and operating hours H on a single line, calculate total energy consumed in kilowatt-hours (kWh) formatted to 1 decimal place.\nInput: 1500 4\nOutput: 6.0",
    language: "python",
    count: 5,
    refCode: `
w, h = map(float, input().split())
print(f"{(w * h) / 1000.0:.1f}")
    `
  },
  // 17. [Unseen Custom 2] Progressive Income Tax - Python 3
  {
    id: 17,
    title: "Progressive Income Tax Bracket",
    statement: "Given an annual income N, calculate total tax: 0% under 50000, 10% on portion between 50000 and 100000, 20% on portion above 100000. Output formatted to 1 decimal place.\nInput: 75000\nOutput: 2500.0",
    language: "python",
    count: 5,
    refCode: `
n = float(input().strip())
if n <= 50000:
    tax = 0.0
elif n <= 100000:
    tax = (n - 50000) * 0.10
else:
    tax = 5000.0 + (n - 100000) * 0.20
print(f"{tax:.1f}")
    `
  },
  // 18. [Unseen Custom 3] String Alternating Case - JavaScript
  {
    id: 18,
    title: "String Alternating Case",
    statement: "Given string S, convert letters to alternating uppercase and lowercase starting with uppercase.\nInput: hello world\nOutput: HeLlO wOrLd",
    language: "javascript",
    count: 5,
    refCode: `
const raw = typeof stdin !== 'undefined' ? stdin : '';
let res = '';
let up = true;
for (const ch of raw.trim()) {
    if (/[a-zA-Z]/.test(ch)) {
        res += up ? ch.toUpperCase() : ch.toLowerCase();
        up = !up;
    } else {
        res += ch;
    }
}
console.log(res);
    `
  },
  // 19. [Unseen Custom 4] 0/1 Knapsack Decision - Python 3
  {
    id: 19,
    title: "0/1 Knapsack Decision",
    statement: "First line contains N and W. Second line contains N values. Third line contains N weights. Output maximum possible value.\nInput: 3 50\n60 100 120\n10 20 30\nOutput: 220",
    language: "python",
    count: 5,
    refCode: `
import sys
lines = [l.strip() for l in sys.stdin.read().split('\\n') if l.strip()]
if len(lines) >= 3:
    n, w = map(int, lines[0].split())
    vals = list(map(int, lines[1].split()))
    weights = list(map(int, lines[2].split()))
    dp = [0] * (w + 1)
    for i in range(min(n, len(vals), len(weights))):
        wt, val = weights[i], vals[i]
        for cap in range(w, wt - 1, -1):
            dp[cap] = max(dp[cap], dp[cap - wt] + val)
    print(dp[w])
else:
    print(0)
    `
  },
  // 20. [Unseen Custom 5] Connected Components in Graph - Python 3
  {
    id: 20,
    title: "Connected Components in Graph",
    statement: "First line contains V and E. Next E lines contain edges u and v. Count total connected components.\nInput: 5 3\n1 2\n2 3\n4 5\nOutput: 2",
    language: "python",
    count: 5,
    refCode: `
import sys
lines = [l.strip() for l in sys.stdin.read().split('\\n') if l.strip()]
if not lines:
    print(0)
else:
    v, e = map(int, lines[0].split())
    parent = list(range(v + 1))
    def find(i):
        if parent[i] == i: return i
        parent[i] = find(parent[i])
        return parent[i]
    def union(i, j):
        root_i, root_j = find(i), find(j)
        if root_i != root_j: parent[root_i] = root_j
    for k in range(1, min(e + 1, len(lines))):
        parts = list(map(int, lines[k].split()))
        if len(parts) >= 2 and 1 <= parts[0] <= v and 1 <= parts[1] <= v:
            union(parts[0], parts[1])
    comps = len(set(find(i) for i in range(1, v + 1)))
    print(comps)
    `
  }
];

(async () => {
  console.log('================================================================');
  console.log('   NILA TESTLAB AI — 20-PROBLEM UNIVERSAL ENGINE AUDIT SUITE    ');
  console.log('================================================================\n');

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  page.setDefaultTimeout(60000);

  await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle0', timeout: 35000 });

  let allPassed = true;
  let totalCasesGenerated = 0;
  let totalCasesExecuted = 0;
  let totalCasesVerified = 0;

  const resultsSummary = [];

  for (const prob of PROBLEMS) {
    console.log(`--------------------------------------------------------------`);
    console.log(`[Problem ${prob.id}/20] ${prob.title} (${prob.language.toUpperCase()}, Count: ${prob.count})`);
    console.log(`--------------------------------------------------------------`);

    // 1. Backend Analysis
    const analysisRes = await fetch('http://127.0.0.1:8000/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ statement: prob.statement, title: prob.title, language: prob.language })
    });
    const analysis = await analysisRes.json();
    console.log(`- Pattern: ${analysis.identified_pattern || analysis.problem_type} (Key: ${analysis.problem_key})`);

    // 2. Universal Generation
    const genRes = await fetch('http://127.0.0.1:8000/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        statement: prob.statement,
        language: prob.language,
        analysis: analysis,
        test_case_count: prob.count,
        mode: 'manual'
      })
    });
    const genData = await genRes.json();
    const testCases = genData.test_cases || [];
    totalCasesGenerated += testCases.length;
    console.log(`- Generated: ${testCases.length} test vectors (All unverified: ${testCases.every(t => t.expected.includes('UNVERIFIED'))})`);

    // Sample inputs log
    if (testCases.length > 0) {
      console.log(`  Case #1 Input: "${testCases[0].input.replace(/\n/g, ' \\n ')}"`);
    }

    // 3. Client-Side Browser Reference Execution
    const refResults = await page.evaluate(async (lang, code, cases) => {
      return await window.__nila_browser_exec__.executeReferenceSolution({
        language: lang,
        source_code: code,
        test_cases: cases,
        timeout_per_case_ms: 6000
      });
    }, prob.language, prob.refCode, testCases);

    totalCasesExecuted += refResults.results.length;
    const cleanCount = refResults.results.filter(r => r.status === 'SUCCESS').length;
    console.log(`- Reference Execution: ${cleanCount} / ${refResults.results.length} CLEAN (${refResults.overall_status})`);

    if (refResults.results.length > 0) {
      console.log(`  Case #1 Captured Output: "${refResults.results[0].proposed_output}" (${refResults.results[0].status})`);
    }

    const probClean = refResults.ok && cleanCount === testCases.length;
    if (probClean) {
      totalCasesVerified += cleanCount;
    } else {
      allPassed = false;
      console.error(`  Execution Failure Details:`, refResults.results.filter(r => r.status !== 'SUCCESS'));
    }

    // 4. Student Evaluation Verification (using the reference solution as student solution)
    const studentEval = await page.evaluate(async (lang, code, cases, outputs) => {
      const verifiedCases = cases.map(c => ({
        ...c,
        expected: outputs[c.id] || '',
        expected_output: outputs[c.id] || '',
        is_valid: true
      }));
      return await window.__nila_browser_exec__.executeTestSuiteInBrowser({
        language: lang,
        source_code: code,
        test_cases: verifiedCases,
        timeout_per_case_ms: 4000
      });
    }, prob.language, prob.refCode, testCases, Object.fromEntries(refResults.results.map(r => [r.id, r.proposed_output])));

    const studentPass = studentEval.passed === testCases.length;
    console.log(`- Student Evaluation: ${studentEval.passed} / ${studentEval.total} PASSED (${studentEval.overall_status})`);

    const passedAll = probClean && studentPass;
    console.log(`- Result: ${passedAll ? 'PASSED ✓' : 'FAILED ✗'}\n`);

    resultsSummary.push({
      id: prob.id,
      title: prob.title,
      language: prob.language,
      count: prob.count,
      cleanCount,
      studentPassed: studentEval.passed,
      status: passedAll ? 'PASSED' : 'FAILED'
    });
  }

  await browser.close();

  console.log('================================================================');
  console.log(`20-PROBLEM AUDIT SUMMARY: ${resultsSummary.filter(r => r.status === 'PASSED').length} / 20 PASSED`);
  console.log(`Total Cases Generated: ${totalCasesGenerated}`);
  console.log(`Total Cases Executed: ${totalCasesExecuted}`);
  console.log(`Total Cases Verified: ${totalCasesVerified}`);
  console.log(`OVERALL SUITE STATUS: ${allPassed ? 'ALL 20 PROBLEMS 100% PASSED ✓' : 'SOME PROBLEMS FAILED ✗'}`);
  console.log('================================================================\n');

  fs.writeFileSync(path.join(__dirname, 'universal_20_problems_results.json'), JSON.stringify({
    allPassed,
    totalCasesGenerated,
    totalCasesExecuted,
    totalCasesVerified,
    resultsSummary
  }, null, 2));

  process.exit(allPassed ? 0 : 1);
})();
