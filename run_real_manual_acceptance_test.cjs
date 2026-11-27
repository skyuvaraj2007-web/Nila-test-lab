const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ARTIFACT_DIR = "C:\\Users\\Yuvaraj\\.gemini\\antigravity\\brain\\7602e4d2-cb2d-47fd-8257-1e0c48c49f1c";
const LOCAL_DIR = "d:\\nila testlab";

const TESTS = [
  // 1. Longest Substring Without Repeating Characters (Python)
  {
    num: 1,
    id: "longest_substring",
    title: "Longest Substring Without Repeating Characters",
    language: "python",
    statement: `Given a string s, find the length of the longest substring without duplicate characters.

Input Format:
Single line containing a string s.

Output Format:
Single integer representing the length of the longest substring without duplicate characters.

Constraints:
0 <= s.length <= 10^5, s consists of English letters, digits, symbols and spaces.

Input: abcabcbb
Output: 3`,
    constraints: "0 <= s.length <= 10^5, s consists of English letters, digits, symbols and spaces.",
    inputFormat: "Single line containing a string s.",
    outputFormat: "Single integer representing the length of the longest substring without duplicate characters.",
    refCode: `import sys

def solve():
    s = sys.stdin.read().rstrip('\\r\\n')
    char_map = {}
    left = 0
    max_len = 0
    for right, ch in enumerate(s):
        if ch in char_map and char_map[ch] >= left:
            left = char_map[ch] + 1
        char_map[ch] = right
        max_len = max(max_len, right - left + 1)
    print(max_len)

if __name__ == '__main__':
    solve()`,
    correctStudentCode: `import sys

def solve():
    s = sys.stdin.read().rstrip('\\r\\n')
    char_map = {}
    left = 0
    max_len = 0
    for right, ch in enumerate(s):
        if ch in char_map and char_map[ch] >= left:
            left = char_map[ch] + 1
        char_map[ch] = right
        max_len = max(max_len, right - left + 1)
    print(max_len)

if __name__ == '__main__':
    solve()`,
    incorrectStudentCode: `import sys
s = sys.stdin.read().rstrip('\\r\\n')
print(len(set(s))) # Intentionally buggy: counts total unique characters`
  },

  // 2. Shortest Path in an Unweighted Graph (C++)
  {
    num: 2,
    id: "shortest_path_unweighted",
    title: "Shortest Path in an Unweighted Graph",
    language: "cpp",
    statement: `Given an unweighted undirected graph with V vertices (numbered 1 to V) and E edges, followed by source vertex S and destination vertex D, find the length of the shortest path (minimum number of edges) from S to D. If unreachable, output -1.

Input Format:
First line contains V and E.
Next E lines contain edges u and v.
Last line contains source S and destination D.

Output Format:
Single integer representing the minimum number of edges from S to D, or -1 if unreachable.

Constraints:
1 <= V <= 1000, 0 <= E <= 2000, 1 <= S, D <= V.

Input: 5 5
1 2
2 3
3 4
1 4
4 5
1 5
Output: 2`,
    constraints: "1 <= V <= 1000, 0 <= E <= 2000, 1 <= S, D <= V.",
    inputFormat: "First line contains V and E. Next E lines contain edges u and v. Last line contains source S and destination D.",
    outputFormat: "Single integer representing the minimum number of edges from S to D, or -1 if unreachable.",
    refCode: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

int main() {
    int v, e;
    if (!(cin >> v >> e)) {
        cout << -1 << endl;
        return 0;
    }
    vector<vector<int>> adj(v + 1);
    for (int i = 0; i < e; i++) {
        int u, w;
        if (cin >> u >> w) {
            if (u >= 1 && u <= v && w >= 1 && w <= v) {
                adj[u].push_back(w);
                adj[w].push_back(u);
            }
        }
    }
    int s, d;
    if (!(cin >> s >> d)) {
        cout << -1 << endl;
        return 0;
    }
    if (s == d) {
        cout << 0 << endl;
        return 0;
    }
    vector<int> dist(v + 1, -1);
    queue<int> q;
    dist[s] = 0;
    q.push(s);
    while (!q.empty()) {
        int curr = q.front();
        q.pop();
        if (curr == d) break;
        for (int nxt : adj[curr]) {
            if (dist[nxt] == -1) {
                dist[nxt] = dist[curr] + 1;
                q.push(nxt);
            }
        }
    }
    cout << dist[d] << endl;
    return 0;
}`,
    correctStudentCode: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

int main() {
    int v, e;
    if (!(cin >> v >> e)) { cout << -1 << endl; return 0; }
    vector<vector<int>> adj(v + 1);
    for (int i = 0; i < e; i++) {
        int u, w;
        if (cin >> u >> w && u >= 1 && u <= v && w >= 1 && w <= v) {
            adj[u].push_back(w);
            adj[w].push_back(u);
        }
    }
    int s, d;
    if (!(cin >> s >> d)) { cout << -1 << endl; return 0; }
    if (s == d) { cout << 0 << endl; return 0; }
    vector<int> dist(v + 1, -1);
    queue<int> q;
    dist[s] = 0;
    q.push(s);
    while (!q.empty()) {
        int curr = q.front();
        q.pop();
        if (curr == d) break;
        for (int nxt : adj[curr]) {
            if (dist[nxt] == -1) {
                dist[nxt] = dist[curr] + 1;
                q.push(nxt);
            }
        }
    }
    cout << dist[d] << endl;
    return 0;
}`,
    incorrectStudentCode: `#include <iostream>
using namespace std;
int main() {
    cout << 1 << endl; // Intentionally buggy: always prints 1
    return 0;
}`
  },

  // 3. Height-Balanced Binary Tree (Java)
  {
    num: 3,
    id: "balanced_binary_tree",
    title: "Height-Balanced Binary Tree",
    language: "java",
    statement: `Given the level-order traversal of a binary tree as space-separated integers where -1 represents a null node, determine if the tree is height-balanced. A height-balanced binary tree is one where the depth of the two subtrees of every node never differs by more than 1. Output 'true' or 'false'.

Input Format:
Single line of space-separated integers representing level-order traversal (-1 for null).

Output Format:
'true' if balanced, 'false' otherwise.

Constraints:
0 <= number of nodes <= 1000, node values are positive integers, -1 denotes null.

Input: 3 9 20 -1 -1 15 7
Output: true`,
    constraints: "0 <= number of nodes <= 1000, node values are positive integers, -1 denotes null.",
    inputFormat: "Single line of space-separated integers representing level-order traversal (-1 for null).",
    outputFormat: "'true' if balanced, 'false' otherwise.",
    refCode: `import java.util.*;

public class Main {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int val) { this.val = val; }
    }

    static int checkHeight(TreeNode root) {
        if (root == null) return 0;
        int lh = checkHeight(root.left);
        if (lh == -1) return -1;
        int rh = checkHeight(root.right);
        if (rh == -1) return -1;
        if (Math.abs(lh - rh) > 1) return -1;
        return Math.max(lh, rh) + 1;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNext()) {
            System.out.println("true");
            return;
        }
        List<Integer> vals = new ArrayList<>();
        while (sc.hasNextInt()) {
            vals.add(sc.nextInt());
        }
        if (vals.isEmpty() || vals.get(0) == -1) {
            System.out.println("true");
            return;
        }
        TreeNode root = new TreeNode(vals.get(0));
        Queue<TreeNode> q = new LinkedList<>();
        q.add(root);
        int i = 1;
        while (!q.isEmpty() && i < vals.size()) {
            TreeNode curr = q.poll();
            if (i < vals.size() && vals.get(i) != -1) {
                curr.left = new TreeNode(vals.get(i));
                q.add(curr.left);
            }
            i++;
            if (i < vals.size() && vals.get(i) != -1) {
                curr.right = new TreeNode(vals.get(i));
                q.add(curr.right);
            }
            i++;
        }
        boolean balanced = checkHeight(root) != -1;
        System.out.println(balanced ? "true" : "false");
    }
}`,
    correctStudentCode: `import java.util.*;

public class Main {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int val) { this.val = val; }
    }
    static int checkHeight(TreeNode root) {
        if (root == null) return 0;
        int lh = checkHeight(root.left);
        if (lh == -1) return -1;
        int rh = checkHeight(root.right);
        if (rh == -1) return -1;
        if (Math.abs(lh - rh) > 1) return -1;
        return Math.max(lh, rh) + 1;
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNext()) {
            System.out.println("true");
            return;
        }
        List<Integer> vals = new ArrayList<>();
        while (sc.hasNextInt()) {
            vals.add(sc.nextInt());
        }
        if (vals.isEmpty() || vals.get(0) == -1) {
            System.out.println("true");
            return;
        }
        TreeNode root = new TreeNode(vals.get(0));
        Queue<TreeNode> q = new LinkedList<>();
        q.add(root);
        int i = 1;
        while (!q.isEmpty() && i < vals.size()) {
            TreeNode curr = q.poll();
            if (i < vals.size() && vals.get(i) != -1) {
                curr.left = new TreeNode(vals.get(i));
                q.add(curr.left);
            }
            i++;
            if (i < vals.size() && vals.get(i) != -1) {
                curr.right = new TreeNode(vals.get(i));
                q.add(curr.right);
            }
            i++;
        }
        System.out.println(checkHeight(root) != -1 ? "true" : "false");
    }
}`,
    incorrectStudentCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("false"); // Intentionally buggy: always prints false
    }
}`
  },

  // 4. Postfix Expression Evaluation (C)
  {
    num: 4,
    id: "postfix_evaluation",
    title: "Postfix Expression Evaluation",
    language: "c",
    statement: `Evaluate the value of an arithmetic expression in Reverse Polish Notation (Postfix notation). Valid operators are '+', '-', '*', and '/'. Each operand may be an integer or another expression. Division between two integers truncates toward zero.

Input Format:
Single line containing space-separated tokens of operands and operators.

Output Format:
Single integer representing the evaluated expression result.

Constraints:
1 <= tokens.length <= 100, each token is either an operator ('+', '-', '*', '/') or an integer in range [-200, 200].

Input: 2 1 + 3 *
Output: 9`,
    constraints: "1 <= tokens.length <= 100, each token is either an operator ('+', '-', '*', '/') or an integer in range [-200, 200].",
    inputFormat: "Single line containing space-separated tokens of operands and operators.",
    outputFormat: "Single integer representing the evaluated expression result.",
    refCode: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main() {
    char token[64];
    int stack[1024];
    int top = -1;
    while (scanf("%s", token) == 1) {
        if (strlen(token) == 1 && (token[0] == '+' || token[0] == '-' || token[0] == '*' || token[0] == '/')) {
            if (top >= 1) {
                int b = stack[top--];
                int a = stack[top--];
                int res = 0;
                if (token[0] == '+') res = a + b;
                else if (token[0] == '-') res = a - b;
                else if (token[0] == '*') res = a * b;
                else if (token[0] == '/') res = (b != 0) ? (a / b) : 0;
                stack[++top] = res;
            }
        } else {
            stack[++top] = atoi(token);
        }
    }
    if (top >= 0) {
        printf("%d\\n", stack[top]);
    } else {
        printf("0\\n");
    }
    return 0;
}`,
    correctStudentCode: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main() {
    char token[64];
    int stack[1024];
    int top = -1;
    while (scanf("%s", token) == 1) {
        if (strlen(token) == 1 && (token[0] == '+' || token[0] == '-' || token[0] == '*' || token[0] == '/')) {
            if (top >= 1) {
                int b = stack[top--];
                int a = stack[top--];
                int res = 0;
                if (token[0] == '+') res = a + b;
                else if (token[0] == '-') res = a - b;
                else if (token[0] == '*') res = a * b;
                else if (token[0] == '/') res = (b != 0) ? (a / b) : 0;
                stack[++top] = res;
            }
        } else {
            stack[++top] = atoi(token);
        }
    }
    if (top >= 0) {
        printf("%d\\n", stack[top]);
    } else {
        printf("0\\n");
    }
    return 0;
}`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("-1\\n"); // Intentionally buggy: always prints -1
    return 0;
}`
  },

  // 5. Minimum Coin Change (JavaScript)
  {
    num: 5,
    id: "minimum_coin_change",
    title: "Minimum Coin Change",
    language: "javascript",
    statement: `You are given an integer array coins representing coins of different denominations and an integer amount representing a total amount of money. Return the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return -1.

Input Format:
First line contains space-separated integers representing coin denominations.
Second line contains an integer representing the target amount.

Output Format:
Single integer representing the minimum number of coins, or -1 if impossible.

Constraints:
1 <= coins.length <= 12, 1 <= coins[i] <= 1000, 0 <= amount <= 10^4.

Input: 1 2 5
11
Output: 3`,
    constraints: "1 <= coins.length <= 12, 1 <= coins[i] <= 1000, 0 <= amount <= 10^4.",
    inputFormat: "First line contains space-separated integers representing coin denominations. Second line contains an integer representing the target amount.",
    outputFormat: "Single integer representing the minimum number of coins, or -1 if impossible.",
    refCode: `const raw = typeof stdin !== 'undefined' ? stdin : '';
const lines = raw.trim().split('\\n').map(l => l.trim()).filter(Boolean);
if (lines.length >= 2) {
    const coins = lines[0].split(/\\s+/).map(Number).filter(n => !isNaN(n));
    const amount = parseInt(lines[1], 10);
    if (amount === 0) {
        console.log(0);
    } else {
        const dp = new Array(amount + 1).fill(Infinity);
        dp[0] = 0;
        for (const coin of coins) {
            for (let x = coin; x <= amount; x++) {
                dp[x] = Math.min(dp[x], dp[x - coin] + 1);
            }
        }
        console.log(dp[amount] === Infinity ? -1 : dp[amount]);
    }
} else {
    console.log(-1);
}`,
    correctStudentCode: `const raw = typeof stdin !== 'undefined' ? stdin : '';
const lines = raw.trim().split('\\n').map(l => l.trim()).filter(Boolean);
if (lines.length >= 2) {
    const coins = lines[0].split(/\\s+/).map(Number).filter(n => !isNaN(n));
    const amount = parseInt(lines[1], 10);
    if (amount === 0) {
        console.log(0);
    } else {
        const dp = new Array(amount + 1).fill(Infinity);
        dp[0] = 0;
        for (const coin of coins) {
            for (let x = coin; x <= amount; x++) {
                dp[x] = Math.min(dp[x], dp[x - coin] + 1);
            }
        }
        console.log(dp[amount] === Infinity ? -1 : dp[amount]);
    }
} else {
    console.log(-1);
}`,
    incorrectStudentCode: `console.log(0); // Intentionally buggy: always prints 0`
  }
];

function saveScreenshot(page, filename) {
  const artPath = path.join(ARTIFACT_DIR, filename);
  const localPath = path.join(LOCAL_DIR, filename);
  return Promise.all([
    page.screenshot({ path: artPath, fullPage: true }),
    page.screenshot({ path: localPath, fullPage: true })
  ]);
}

(async () => {
  console.log('================================================================');
  console.log('   NILA TESTLAB AI — 5 UNSEEN QUESTIONS ACCEPTANCE AUDIT        ');
  console.log('================================================================\n');

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  page.setDefaultTimeout(60000);

  const reportResults = [];

  for (const test of TESTS) {
    console.log(`\n==============================================================`);
    console.log(`[TEST ${test.num}/5] ${test.title} (${test.language.toUpperCase()})`);
    console.log(`==============================================================`);

    // 1. Navigate to LabExercise Question Entry
    await page.goto('http://127.0.0.1:5173/#lab-exercise', { waitUntil: 'networkidle0' });
    await page.evaluate(() => new Promise(r => setTimeout(r, 600)));

    // Set form fields via React state & DOM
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

    await page.evaluate(() => new Promise(r => setTimeout(r, 500)));
    await saveScreenshot(page, `test${test.num}_${test.id}_01_entry.png`);
    console.log(`✓ Step 1: Question Entered & Saved Screenshot.`);

    // 2. Click Analyze Problem
    console.log(`- Running Question Analysis...`);
    await page.evaluate((t) => {
      const ctx = window.__nila_app_context__;
      const fullStatement = [
        t.statement.trim(),
        t.inputFormat ? `\nInput Format:\n${t.inputFormat.trim()}` : '',
        t.outputFormat ? `\nOutput Format:\n${t.outputFormat.trim()}` : '',
        t.constraints ? `\nConstraints:\n${t.constraints.trim()}` : ''
      ].filter(Boolean).join('\n');

      return ctx.analyzeProblem({
        statement: fullStatement,
        title: t.title,
        constraints: t.constraints,
        language: t.language
      });
    }, test);

    // Wait for analysis to complete and navigate to question-analysis
    await page.waitForFunction(() => {
      const ctx = window.__nila_app_context__;
      return ctx && !ctx.isAnalyzing && ctx.analysis !== null;
    }, { timeout: 15000 });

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
    console.log(`✓ Step 2: Analysis Completed:`, analysisData);

    await page.evaluate(() => new Promise(r => setTimeout(r, 500)));
    await saveScreenshot(page, `test${test.num}_${test.id}_02_analysis.png`);

    // 3. Generate 5 Test Cases
    console.log(`- Generating 5 Test Cases...`);
    const genResult = await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      ctx.setTargetCount(5);
      return await ctx.generateTests({ test_case_count: 5 });
    });

    await page.waitForFunction(() => {
      const ctx = window.__nila_app_context__;
      return ctx && !ctx.isGenerating && ctx.testCases && ctx.testCases.length === 5;
    }, { timeout: 20000 });

    const generatedCases = await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      return ctx.testCases.map(tc => ({
        id: tc.id,
        category: tc.category,
        input: tc.input,
        expected_output: tc.expected_output,
        is_valid: tc.is_valid,
        reference_verified: tc.reference_verified
      }));
    });
    console.log(`✓ Step 3: Generated 5 Test Cases (All Unverified: ${generatedCases.every(c => c.expected_output.includes('UNVERIFIED'))}):`);
    generatedCases.forEach((c, idx) => {
      console.log(`    [#${idx+1}] ${c.id} (${c.category}): input="${c.input.replace(/\n/g, '\\n')}" -> ${c.expected_output}`);
    });

    // Navigate to TestCaseViewer
    await page.evaluate(() => {
      window.__nila_app_context__.navigate('test-case-viewer');
    });
    await page.evaluate(() => new Promise(r => setTimeout(r, 600)));
    await saveScreenshot(page, `test${test.num}_${test.id}_03_viewer_unverified.png`);

    // 4. Open Reference Solution Modal & Execute Reference Code
    console.log(`- Executing Reference Solution in Browser WASM/Worker Sandbox...`);
    await page.evaluate((t) => {
      const ctx = window.__nila_app_context__;
      ctx.setIsReferenceModalOpen(true);
      ctx.setReferenceLanguage(t.language);
      ctx.setReferenceCode(t.refCode);
    }, test);

    await page.evaluate(() => new Promise(r => setTimeout(r, 500)));

    // Execute reference solution
    const refResults = await page.evaluate((t) => {
      const ctx = window.__nila_app_context__;
      return ctx.executeCustomReferenceSolution(t.language, t.refCode, ctx.testCases);
    }, test);

    console.log(`✓ Step 4: Reference Execution Finished: ${refResults.results.filter(r => r.status === 'SUCCESS').length} / ${refResults.results.length} Clean (${refResults.overall_status})`);
    refResults.results.forEach((r, idx) => {
      console.log(`    [#${idx+1}] ${r.id}: output="${r.proposed_output.replace(/\n/g, '\\n')}" (${r.status}, ${r.duration_ms}ms)`);
    });

    await page.evaluate(() => new Promise(r => setTimeout(r, 600)));
    await saveScreenshot(page, `test${test.num}_${test.id}_04_reference_modal.png`);

    // 5. Approve Captured Outputs
    console.log(`- Approving Reference Outputs & Marking Verified...`);
    await page.evaluate(() => {
      const ctx = window.__nila_app_context__;
      // Approve all clean results
      const approvedMap = {};
      ctx.referenceResults.results.forEach(r => {
        if (r.status === 'SUCCESS' && r.proposed_output) {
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
        reference_verified: tc.reference_verified
      }));
    });
    console.log(`✓ Step 5: Test Cases Marked Verified: ${verifiedCases.filter(c => c.reference_verified).length} / 5 Verified.`);
    await saveScreenshot(page, `test${test.num}_${test.id}_05_viewer_verified.png`);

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

    console.log(`✓ Step 6: Correct Solution Evaluation: ${correctEval.passed} / ${correctEval.total} PASSED (All Passed: ${correctEval.all_passed})`);
    await page.evaluate(() => new Promise(r => setTimeout(r, 800)));
    await saveScreenshot(page, `test${test.num}_${test.id}_06_student_pass.png`);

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

    console.log(`✓ Step 7: Incorrect Solution Evaluation: ${wrongEval.passed} / ${wrongEval.total} PASSED (Overall: ${wrongEval.overall_status})`);
    await page.evaluate(() => new Promise(r => setTimeout(r, 800)));
    await saveScreenshot(page, `test${test.num}_${test.id}_07_student_wrong.png`);

    reportResults.push({
      testNum: test.num,
      title: test.title,
      language: test.language,
      analysis: analysisData,
      generatedCases: generatedCases,
      referenceResults: refResults.results,
      verifiedCases: verifiedCases,
      correctEval: {
        total: correctEval.total,
        passed: correctEval.passed,
        failed: correctEval.failed,
        all_passed: correctEval.all_passed,
        status: correctEval.overall_status
      },
      wrongEval: {
        total: wrongEval.total,
        passed: wrongEval.passed,
        failed: wrongEval.failed,
        all_passed: wrongEval.all_passed,
        status: wrongEval.overall_status
      },
      status: (correctEval.all_passed && !wrongEval.all_passed) ? "PASSED" : "FAILED"
    });
  }

  await browser.close();

  console.log('\n================================================================');
  console.log('   ACCEPTANCE AUDIT COMPLETE — SAVING DATA & GENERATING REPORT  ');
  console.log('================================================================');

  fs.writeFileSync(
    path.join(LOCAL_DIR, 'manual_acceptance_results.json'),
    JSON.stringify(reportResults, null, 2)
  );

  console.log(`Report JSON written to manual_acceptance_results.json`);
})();
