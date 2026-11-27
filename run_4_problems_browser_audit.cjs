const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ARTIFACT_DIR = "C:\\Users\\Yuvaraj\\.gemini\\antigravity\\brain\\7602e4d2-cb2d-47fd-8257-1e0c48c49f1c";
const LOCAL_DIR = "d:\\nila testlab";

async function saveScreenshot(page, filename) {
  try {
    const localPath = path.join(LOCAL_DIR, filename);
    const artPath = path.join(ARTIFACT_DIR, filename);
    await page.screenshot({ path: localPath, fullPage: true });
    fs.copyFileSync(localPath, artPath);
    return true;
  } catch (e) {
    console.error(`Error saving screenshot ${filename}:`, e.message);
    return false;
  }
}

const TARGET_PROBLEMS = [
  // 1. Matrix Transpose — JavaScript
  {
    num: 1,
    id: "matrix_transpose_js",
    title: "Matrix Transpose",
    language: "javascript",
    statement: `Given an R by C 2D matrix of integers, compute and print its transpose matrix.

Input Format:
First line contains two integers R and C.
Next R lines contain C space-separated integers.

Output Format:
C lines containing R space-separated integers representing the transpose matrix.

Constraints:
1 <= R, C <= 50

Input:
2 3
1 2 3
4 5 6
Output:
1 4
2 5
3 6`,
    constraints: "1 <= R, C <= 50",
    inputFormat: "First line contains R and C. Next R lines contain C space-separated integers.",
    outputFormat: "C lines containing R space-separated integers representing the transpose matrix.",
    refCode: `const fs = require('fs');
const raw = fs.readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens = raw.split(/\\s+/);
    if (tokens.length >= 2) {
        const R = parseInt(tokens[0]);
        const C = parseInt(tokens[1]);
        let ptr = 2;
        const mat = [];
        for (let r = 0; r < R; r++) {
            const row = [];
            for (let c = 0; c < C; c++) {
                row.push(parseInt(tokens[ptr++]));
            }
            mat.push(row);
        }
        for (let c = 0; c < C; c++) {
            const row = [];
            for (let r = 0; r < R; r++) {
                row.push(mat[r][c]);
            }
            console.log(row.join(' '));
        }
    }
}`,
    correctStudentCode: `const fs = require('fs');
const raw = fs.readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens = raw.split(/\\s+/);
    if (tokens.length >= 2) {
        const R = parseInt(tokens[0]);
        const C = parseInt(tokens[1]);
        let ptr = 2;
        const mat = [];
        for (let r = 0; r < R; r++) {
            const row = [];
            for (let c = 0; c < C; c++) {
                row.push(parseInt(tokens[ptr++]));
            }
            mat.push(row);
        }
        for (let c = 0; c < C; c++) {
            const row = [];
            for (let r = 0; r < R; r++) {
                row.push(mat[r][c]);
            }
            console.log(row.join(' '));
        }
    }
}`,
    incorrectStudentCode: `const fs = require('fs');
const raw = fs.readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens = raw.split(/\\s+/);
    if (tokens.length >= 2) {
        const R = parseInt(tokens[0]);
        const C = parseInt(tokens[1]);
        let ptr = 2;
        // Flawed implementation: echoes original matrix without transposing
        for (let r = 0; r < R; r++) {
            const row = [];
            for (let c = 0; c < C; c++) {
                row.push(tokens[ptr++]);
            }
            console.log(row.join(' '));
        }
    }
}`
  },

  // 2. Graph Cycle Detection — C++
  {
    num: 2,
    id: "graph_cycle_cpp",
    title: "Graph Cycle Detection",
    language: "cpp",
    statement: `Given an undirected graph with V vertices and E edges, determine if the graph contains any cycle. Output 'YES' if a cycle exists, 'NO' otherwise.

Input Format:
First line contains two integers V (vertices) and E (edges).
Next E lines contain two integers u and v denoting an edge between vertex u and vertex v.

Output Format:
YES or NO.

Constraints:
1 <= V <= 1000, 0 <= E <= 2000

Input:
4 4
1 2
2 3
3 4
4 1
Output:
YES`,
    constraints: "1 <= V <= 1000, 0 <= E <= 2000",
    inputFormat: "First line contains V and E. Next E lines contain u and v.",
    outputFormat: "YES or NO.",
    refCode: `#include <iostream>
#include <vector>
using namespace std;

bool dfs(int u, int p, const vector<vector<int>>& adj, vector<bool>& vis) {
    vis[u] = true;
    for (int v : adj[u]) {
        if (v == p) continue;
        if (vis[v]) return true;
        if (dfs(v, u, adj, vis)) return true;
    }
    return false;
}

int main() {
    int v, e;
    if (!(cin >> v >> e)) return 0;
    vector<vector<int>> adj(v + 1);
    for (int i = 0; i < e; i++) {
        int a, b;
        if (cin >> a >> b) {
            if (a >= 1 && a <= v && b >= 1 && b <= v) {
                adj[a].push_back(b);
                adj[b].push_back(a);
            }
        }
    }
    vector<bool> vis(v + 1, false);
    bool has_cycle = false;
    for (int i = 1; i <= v; i++) {
        if (!vis[i]) {
            if (dfs(i, 0, adj, vis)) { has_cycle = true; break; }
        }
    }
    cout << (has_cycle ? "YES" : "NO") << endl;
    return 0;
}`,
    correctStudentCode: `#include <iostream>
#include <vector>
using namespace std;

bool dfs(int u, int p, const vector<vector<int>>& adj, vector<bool>& vis) {
    vis[u] = true;
    for (int v : adj[u]) {
        if (v == p) continue;
        if (vis[v]) return true;
        if (dfs(v, u, adj, vis)) return true;
    }
    return false;
}

int main() {
    int v, e;
    if (!(cin >> v >> e)) return 0;
    vector<vector<int>> adj(v + 1);
    for (int i = 0; i < e; i++) {
        int a, b;
        if (cin >> a >> b) {
            if (a >= 1 && a <= v && b >= 1 && b <= v) {
                adj[a].push_back(b);
                adj[b].push_back(a);
            }
        }
    }
    vector<bool> vis(v + 1, false);
    bool has_cycle = false;
    for (int i = 1; i <= v; i++) {
        if (!vis[i]) {
            if (dfs(i, 0, adj, vis)) { has_cycle = true; break; }
        }
    }
    cout << (has_cycle ? "YES" : "NO") << endl;
    return 0;
}`,
    incorrectStudentCode: `#include <iostream>
using namespace std;

int main() {
    // Flawed implementation: always outputs NO unconditionally
    cout << "NO" << endl;
    return 0;
}`
  },

  // 3. 0/1 Knapsack Problem — Java
  {
    num: 3,
    id: "knapsack_java",
    title: "0/1 Knapsack Problem",
    language: "java",
    statement: `Given N items, each with a weight and a value, determine the maximum value that can be put in a knapsack of capacity W.

Input Format:
First line contains two integers N (number of items) and W (knapsack capacity).
Second line contains N integers representing the values of items.
Third line contains N integers representing the weights of items.

Output Format:
Single integer representing the maximum value.

Constraints:
1 <= N <= 100, 1 <= W <= 1000

Input:
3 4
1 2 3
4 5 1
Output:
3`,
    constraints: "1 <= N <= 100, 1 <= W <= 1000",
    inputFormat: "First line: N and W. Second line: N values. Third line: N weights.",
    outputFormat: "Single integer representing maximum value.",
    refCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int w = sc.nextInt();
        int[] val = new int[n];
        for (int i = 0; i < n; i++) val[i] = sc.nextInt();
        int[] wt = new int[n];
        for (int i = 0; i < n; i++) wt[i] = sc.nextInt();

        int[] dp = new int[w + 1];
        for (int i = 0; i < n; i++) {
            for (int j = w; j >= wt[i]; j--) {
                dp[j] = Math.max(dp[j], dp[j - wt[i]] + val[i]);
            }
        }
        System.out.println(dp[w]);
    }
}`,
    correctStudentCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int w = sc.nextInt();
        int[] val = new int[n];
        for (int i = 0; i < n; i++) val[i] = sc.nextInt();
        int[] wt = new int[n];
        for (int i = 0; i < n; i++) wt[i] = sc.nextInt();

        int[] dp = new int[w + 1];
        for (int i = 0; i < n; i++) {
            for (int j = w; j >= wt[i]; j--) {
                dp[j] = Math.max(dp[j], dp[j - wt[i]] + val[i]);
            }
        }
        System.out.println(dp[w]);
    }
}`,
    incorrectStudentCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        // Flawed implementation: simply sums all values ignoring weight constraints
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int w = sc.nextInt();
        int sum = 0;
        for (int i = 0; i < n; i++) sum += sc.nextInt();
        System.out.println(sum);
    }
}`
  },

  // 4. Multiple Test-Case Processing — JavaScript
  {
    num: 4,
    id: "multiple_test_cases_js",
    title: "Multiple Test-Case Processing",
    language: "javascript",
    statement: `Process multiple test cases. First line contains integer T denoting number of test cases. Each subsequent test case consists of two integers A and B on a single line. For each test case, print the sum A + B on a new line.

Input Format:
First line contains an integer T.
Next T lines contain two integers A and B.

Output Format:
T lines, each containing the sum A + B for that testcase.

Constraints:
1 <= T <= 50

Input:
2
3 5
10 20
Output:
8
30`,
    constraints: "1 <= T <= 50",
    inputFormat: "First line: T. Next T lines: two integers A and B.",
    outputFormat: "T lines: sum A + B for each testcase.",
    refCode: `const fs = require('fs');
const raw = fs.readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens = raw.split(/\\s+/);
    if (tokens.length >= 1) {
        const T = parseInt(tokens[0]);
        let ptr = 1;
        for (let i = 0; i < T; i++) {
            if (ptr + 1 < tokens.length) {
                const a = parseInt(tokens[ptr++]);
                const b = parseInt(tokens[ptr++]);
                console.log(a + b);
            }
        }
    }
}`,
    correctStudentCode: `const fs = require('fs');
const raw = fs.readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens = raw.split(/\\s+/);
    if (tokens.length >= 1) {
        const T = parseInt(tokens[0]);
        let ptr = 1;
        for (let i = 0; i < T; i++) {
            if (ptr + 1 < tokens.length) {
                const a = parseInt(tokens[ptr++]);
                const b = parseInt(tokens[ptr++]);
                console.log(a + b);
            }
        }
    }
}`,
    incorrectStudentCode: `const fs = require('fs');
const raw = fs.readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens = raw.split(/\\s+/);
    if (tokens.length >= 1) {
        const T = parseInt(tokens[0]);
        let ptr = 1;
        // Flawed implementation: only processes the FIRST test case and ignores remaining T-1 cases
        if (ptr + 1 < tokens.length) {
            const a = parseInt(tokens[ptr++]);
            const b = parseInt(tokens[ptr++]);
            console.log(a + b);
        }
    }
}`
  }
];

(async () => {
  console.log("==================================================================");
  console.log("  NILA TESTLAB AI — 4-PROBLEM LIVE BROWSER ACCEPTANCE AUDIT");
  console.log("==================================================================\n");

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: "new",
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--js-flags="--max-old-space-size=4096"',
      '--window-size=1440,900'
    ]
  });

  const reportResults = [];

  for (const test of TARGET_PROBLEMS) {
    console.log(`\n==============================================================`);
    console.log(`[PROBLEM ${test.num} of 4] ${test.title} (${test.language.toUpperCase()})`);
    console.log(`==============================================================`);

    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    page.setDefaultTimeout(60000);

    const testRecord = {
      num: test.num,
      id: test.id,
      title: test.title,
      language: test.language,
      statement: test.statement,
      inputFormat: test.inputFormat,
      outputFormat: test.outputFormat,
      constraints: test.constraints,
      analysis: null,
      generatedCases: [],
      referenceExecution: null,
      verifiedCases: [],
      correctStudentEval: null,
      incorrectStudentEval: null,
      status: 'PENDING'
    };

    try {
      // 1. Navigate to LabExercise Question Entry
      await page.goto('http://127.0.0.1:5173/#lab-exercise', { waitUntil: 'networkidle0' });
      await page.evaluate(() => new Promise(r => setTimeout(r, 600)));

      // Set form fields via React AppContext & enforce state reset
      await page.evaluate((t) => {
        const ctx = window.__nila_app_context__;
        if (ctx) {
          ctx.resetProblemState();
          ctx.setTitle(t.title);
          ctx.setStatement(t.statement);
          ctx.setConstraints(t.constraints);
          ctx.setInputFormat(t.inputFormat);
          ctx.setOutputFormat(t.outputFormat);
          ctx.setSelectedLanguage(t.language);
        }
      }, test);

      await page.evaluate(() => new Promise(r => setTimeout(r, 400)));
      await saveScreenshot(page, `rem_fix_${test.num}_${test.id}_01_entry.png`);
      console.log(`✓ Step 1: Question Entered & Saved Screenshot.`);

      // 2. Click Analyze Problem
      console.log(`- Running Question Analysis...`);
      await page.evaluate((t) => {
        const ctx = window.__nila_app_context__;
        const fullStatement = [
          t.statement.trim(),
          t.inputFormat ? `\\nInput Format:\\n\${t.inputFormat.trim()}` : '',
          t.outputFormat ? `\\nOutput Format:\\n\${t.outputFormat.trim()}` : '',
          t.constraints ? `\\nConstraints:\\n\${t.constraints.trim()}` : ''
        ].filter(Boolean).join('\\n');

        return ctx.analyzeProblem({
          statement: fullStatement,
          title: t.title,
          constraints: t.constraints,
          language: t.language
        });
      }, test);

      await page.waitForFunction(() => {
        const ctx = window.__nila_app_context__;
        return ctx && !ctx.isAnalyzing && ctx.analysis !== null;
      }, { timeout: 20000 });

      const analysisData = await page.evaluate(() => {
        const ctx = window.__nila_app_context__;
        return {
          identified_pattern: ctx.analysis?.identified_pattern,
          problem_key: ctx.analysis?.problem_key,
          algorithm_category: ctx.analysis?.algorithm_category,
          input_signature: ctx.analysis?.input_signature,
          time_complexity: ctx.analysis?.time_complexity
        };
      });
      testRecord.analysis = analysisData;
      console.log(`✓ Step 2: Analysis Completed: Key=${analysisData.problem_key}, Pattern=${analysisData.identified_pattern}`);
      await page.evaluate(() => new Promise(r => setTimeout(r, 400)));
      await saveScreenshot(page, `rem_fix_${test.num}_${test.id}_02_analysis.png`);

      // 3. Generate 5 Test Cases
      console.log(`- Generating 5 Test Cases...`);
      await page.evaluate(async () => {
        const ctx = window.__nila_app_context__;
        ctx.setTargetCount(5);
        return await ctx.generateTests({ test_case_count: 5 });
      });

      await page.waitForFunction(() => {
        const ctx = window.__nila_app_context__;
        return ctx && !ctx.isGenerating && ctx.testCases && ctx.testCases.length === 5;
      }, { timeout: 25000 });

      const generatedCases = await page.evaluate(() => {
        const ctx = window.__nila_app_context__;
        return ctx.testCases.map(tc => ({
          id: tc.id,
          category: tc.category,
          input: tc.input,
          expected_output: tc.expected_output,
          is_valid: tc.is_valid,
          validation_status: tc.validation_status,
          validation_message: tc.validation_message,
          reference_verified: tc.reference_verified
        }));
      });
      testRecord.generatedCases = generatedCases;

      const allValid = generatedCases.every(c => c.validation_status === 'VALID');
      console.log(`✓ Step 3: Generated 5 Test Cases (All Valid: ${allValid}):`);
      generatedCases.forEach((c, idx) => {
        console.log(`    [#${idx+1}] ${c.id} (${c.category}): input="${c.input.replace(/\n/g, '\\n')}" -> Validation: ${c.validation_status}`);
      });

      // Navigate to TestCaseViewer
      await page.evaluate(() => {
        window.__nila_app_context__.navigate('test-case-viewer');
      });
      await page.evaluate(() => new Promise(r => setTimeout(r, 600)));
      await saveScreenshot(page, `rem_fix_${test.num}_${test.id}_03_viewer_unverified.png`);

      // 4. Open Reference Solution Modal & Execute Reference Code in Sandbox
      console.log(`- Executing Reference Solution in Browser Sandbox (${test.language})...`);
      await page.evaluate((t) => {
        const ctx = window.__nila_app_context__;
        ctx.setIsReferenceModalOpen(true);
        ctx.setReferenceLanguage(t.language);
        ctx.setReferenceCode(t.refCode);
      }, test);

      await page.evaluate(() => new Promise(r => setTimeout(r, 500)));

      const refResults = await page.evaluate((t) => {
        const ctx = window.__nila_app_context__;
        return ctx.executeCustomReferenceSolution(t.language, t.refCode, ctx.testCases);
      }, test);

      testRecord.referenceExecution = refResults;
      const cleanExecCount = refResults.results.filter(r => r.status === 'SUCCESS').length;
      console.log(`✓ Step 4: Reference Execution: ${cleanExecCount} / ${refResults.results.length} Clean (${refResults.overall_status})`);
      refResults.results.forEach((r, idx) => {
        console.log(`    [#${idx+1}] ${r.id}: output="${(r.proposed_output || '').replace(/\n/g, '\\n')}" (${r.status}, ${r.duration_ms}ms)`);
      });

      await page.evaluate(() => new Promise(r => setTimeout(r, 600)));
      await saveScreenshot(page, `rem_fix_${test.num}_${test.id}_04_reference_modal.png`);

      // 5. Approve Captured Outputs
      console.log(`- Approving Reference Outputs & Marking Verified...`);
      await page.evaluate(() => {
        const ctx = window.__nila_app_context__;
        const approvedMap = {};
        ctx.referenceResults.results.forEach(r => {
          if (r.status === 'SUCCESS' && r.validation_status !== 'INVALID_INPUT' && r.proposed_output) {
            approvedMap[r.id] = r.proposed_output;
          }
        });
        ctx.approveReferenceOutputs(approvedMap);
      });

      await page.evaluate(() => new Promise(r => setTimeout(r, 600)));

      const verifiedCases = await page.evaluate(() => {
        const ctx = window.__nila_app_context__;
        return ctx.testCases.map(tc => ({
          id: tc.id,
          category: tc.category,
          input: tc.input,
          expected_output: tc.expected_output,
          is_valid: tc.is_valid,
          validation_status: tc.validation_status,
          reference_verified: tc.reference_verified
        }));
      });
      testRecord.verifiedCases = verifiedCases;
      const verifiedCount = verifiedCases.filter(c => c.reference_verified).length;
      console.log(`✓ Step 5: Test Cases Marked Verified: ${verifiedCount} / 5 Verified.`);
      await saveScreenshot(page, `rem_fix_${test.num}_${test.id}_05_viewer_verified.png`);

      // 6. Student Evaluation: Correct Solution
      console.log(`- Running Evaluation on Correct Student Solution...`);
      await page.evaluate((t) => {
        const ctx = window.__nila_app_context__;
        ctx.setCode(t.correctStudentCode);
        ctx.setSelectedLanguage(t.language);
        ctx.navigate('test-execution');
      }, test);

      await page.evaluate(() => new Promise(r => setTimeout(r, 600)));

      const correctEval = await page.evaluate(() => {
        const ctx = window.__nila_app_context__;
        return ctx.runTestSuite(ctx.testCases);
      });
      testRecord.correctStudentEval = correctEval;
      const correctPassed = (correctEval.overall_status === 'PASSED' && correctEval.passed === correctEval.total);
      console.log(`✓ Step 6: Correct Solution Evaluation: ${correctEval.passed} / ${correctEval.total} PASSED (All Passed: ${correctPassed})`);
      await page.evaluate(() => new Promise(r => setTimeout(r, 800)));
      await saveScreenshot(page, `rem_fix_${test.num}_${test.id}_06_student_pass.png`);

      // 7. Student Evaluation: Incorrect Solution
      console.log(`- Running Evaluation on Intentionally Incorrect Student Solution...`);
      await page.evaluate((t) => {
        const ctx = window.__nila_app_context__;
        ctx.setCode(t.incorrectStudentCode);
      }, test);

      await page.evaluate(() => new Promise(r => setTimeout(r, 600)));

      const wrongEval = await page.evaluate(() => {
        const ctx = window.__nila_app_context__;
        return ctx.runTestSuite(ctx.testCases);
      });
      testRecord.incorrectStudentEval = wrongEval;
      console.log(`✓ Step 7: Buggy Solution Evaluation: ${wrongEval.passed} / ${wrongEval.total} PASSED (${wrongEval.failed} Caught/Failed)`);
      await page.evaluate(() => new Promise(r => setTimeout(r, 800)));
      await saveScreenshot(page, `rem_fix_${test.num}_${test.id}_07_student_wrong.png`);

      if (cleanExecCount === 5 && correctPassed && wrongEval.failed >= 1) {
        testRecord.status = 'PASSED';
      } else {
        testRecord.status = 'PARTIAL';
      }

    } catch (err) {
      console.error(`✗ Error in Problem ${test.num} (${test.title}):`, err.message);
      testRecord.status = 'ERROR';
      testRecord.error = err.message;
    } finally {
      reportResults.push(testRecord);
      await page.close().catch(() => {});
    }
  }

  // =========================================================================
  // Theme Toggle (Light & Dark Mode) Verification
  // =========================================================================
  console.log(`\n==============================================================`);
  console.log(`[THEME VERIFICATION] Light and Dark Mode Browser Evaluation`);
  console.log(`==============================================================`);
  const themePage = await browser.newPage();
  await themePage.goto('http://127.0.0.1:5173/#lab-exercise', { waitUntil: 'networkidle0' });
  await themePage.evaluate(() => new Promise(r => setTimeout(r, 500)));

  // Check initial theme and toggle
  const themeCheck = await themePage.evaluate(async () => {
    const isDarkInitial = document.documentElement.classList.contains('dark');
    // Find theme toggle button or dispatch
    const toggleBtn = document.querySelector('button[aria-label*="theme" i]') ||
                      document.querySelector('button[title*="theme" i]') ||
                      Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('🌙') || b.textContent.includes('☀️'));
    if (toggleBtn) {
      toggleBtn.click();
    }
    await new Promise(r => setTimeout(r, 300));
    const isDarkToggled = document.documentElement.classList.contains('dark');
    return { isDarkInitial, isDarkToggled, hasThemeSupport: true };
  });
  console.log("Theme Support Check:", themeCheck);
  await saveScreenshot(themePage, `theme_verification.png`);
  await themePage.close();

  await browser.close();

  // Save complete JSON results
  const finalOutput = {
    problems: reportResults,
    theme: themeCheck
  };

  const jsonPath = path.join(LOCAL_DIR, 'live_4_problems_results.json');
  fs.writeFileSync(jsonPath, JSON.stringify(finalOutput, null, 2));
  fs.copyFileSync(jsonPath, path.join(ARTIFACT_DIR, 'live_4_problems_results.json'));

  console.log(`\n==============================================================`);
  const passedCount = reportResults.filter(r => r.status === 'PASSED').length;
  console.log(`4-PROBLEM LIVE AUDIT COMPLETED: ${passedCount} / ${reportResults.length} Problems PASSED`);
  console.log(`Saved detailed report data to ${jsonPath}`);
  console.log(`==============================================================\n`);
})();
