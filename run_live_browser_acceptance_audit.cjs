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

const TESTS = [
  // A. Balanced Parentheses — Python
  {
    letter: "A",
    num: 1,
    id: "balanced_parentheses_python",
    title: "Balanced Parentheses",
    language: "python",
    statement: `Given a string containing bracket characters '(', ')', '{', '}', '[', ']', determine if the input string is valid and balanced. Output 'YES' if balanced, 'NO' otherwise.

Input Format:
Single line containing a string of bracket characters.

Output Format:
YES or NO.

Constraints:
1 <= length <= 1000

Input:
{[()]}
Output:
YES`,
    constraints: "1 <= length <= 1000",
    inputFormat: "Single line containing a string of bracket characters.",
    outputFormat: "YES or NO.",
    refCode: `import sys

def solve():
    raw = sys.stdin.read().strip()
    if not raw:
        return
    stack = []
    pairs = {')': '(', '}': '{', ']': '['}
    for ch in raw:
        if ch in '({[':
            stack.append(ch)
        elif ch in ')}]':
            if not stack or stack[-1] != pairs[ch]:
                print("NO")
                return
            stack.pop()
    print("YES" if not stack else "NO")

if __name__ == '__main__':
    solve()`,
    correctStudentCode: `import sys

def solve():
    raw = sys.stdin.read().strip()
    if not raw:
        return
    stack = []
    pairs = {')': '(', '}': '{', ']': '['}
    for ch in raw:
        if ch in '({[':
            stack.append(ch)
        elif ch in ')}]':
            if not stack or stack[-1] != pairs[ch]:
                print("NO")
                return
            stack.pop()
    print("YES" if not stack else "NO")

if __name__ == '__main__':
    solve()`,
    incorrectStudentCode: `import sys
# Flawed student implementation: always returns YES unconditionally
print("YES")`
  },

  // B. Balanced Parentheses — C
  {
    letter: "B",
    num: 2,
    id: "balanced_parentheses_c",
    title: "Balanced Parentheses",
    language: "c",
    statement: `Given a string of bracket characters '(', ')', '{', '}', '[', ']', check if brackets are balanced and correctly matched. Print 'YES' if valid, 'NO' otherwise.

Input Format:
A single line containing the bracket sequence.

Output Format:
YES or NO.

Constraints:
1 <= length <= 1000

Input:
{[()]}
Output:
YES`,
    constraints: "1 <= length <= 1000",
    inputFormat: "A single line containing the bracket sequence.",
    outputFormat: "YES or NO.",
    refCode: `#include <stdio.h>
#include <string.h>

int main() {
    char s[1005];
    if (scanf("%1000s", s) != 1) return 0;
    char stack[1005];
    int top = 0;
    int ok = 1;
    for (int i = 0; s[i] != '\\0'; i++) {
        char c = s[i];
        if (c == '(' || c == '{' || c == '[') {
            stack[top++] = c;
        } else if (c == ')') {
            if (top == 0 || stack[--top] != '(') { ok = 0; break; }
        } else if (c == '}') {
            if (top == 0 || stack[--top] != '{') { ok = 0; break; }
        } else if (c == ']') {
            if (top == 0 || stack[--top] != '[') { ok = 0; break; }
        }
    }
    if (top != 0) ok = 0;
    if (ok) printf("YES\\n");
    else printf("NO\\n");
    return 0;
}`,
    correctStudentCode: `#include <stdio.h>
#include <string.h>

int main() {
    char s[1005];
    if (scanf("%1000s", s) != 1) return 0;
    char stack[1005];
    int top = 0;
    int ok = 1;
    for (int i = 0; s[i] != '\\0'; i++) {
        char c = s[i];
        if (c == '(' || c == '{' || c == '[') {
            stack[top++] = c;
        } else if (c == ')') {
            if (top == 0 || stack[--top] != '(') { ok = 0; break; }
        } else if (c == '}') {
            if (top == 0 || stack[--top] != '{') { ok = 0; break; }
        } else if (c == ']') {
            if (top == 0 || stack[--top] != '[') { ok = 0; break; }
        }
    }
    if (top != 0) ok = 0;
    if (ok) printf("YES\\n");
    else printf("NO\\n");
    return 0;
}`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    // Flawed student implementation: always returns YES unconditionally
    printf("YES\\n");
    return 0;
}`
  },

  // C. Validate Binary Search Tree — Java
  {
    letter: "C",
    num: 3,
    id: "validate_bst_java",
    title: "Validate Binary Search Tree",
    language: "java",
    statement: `Given a binary tree representation in level-order traversal format where -1 denotes a null node, determine if it satisfies the properties of a valid binary search tree. Output true or false.

Input Format:
Single line containing space-separated integers representing level-order traversal. A value of -1 denotes a null node.

Output Format:
true or false.

Constraints:
1 <= number of nodes <= 1000

Input:
2 1 3
Output:
true`,
    constraints: "1 <= number of nodes <= 1000",
    inputFormat: "Single line containing space-separated integers representing level-order traversal. -1 denotes null node.",
    outputFormat: "true or false.",
    refCode: `import java.util.*;

public class Main {
    static class Node {
        long val;
        int leftIdx = -1, rightIdx = -1;
        Node(long val) { this.val = val; }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNext()) return;
        List<Long> values = new ArrayList<>();
        while (sc.hasNextLong()) {
            values.add(sc.nextLong());
        }
        if (values.isEmpty() || values.get(0) == -1) {
            System.out.println("true");
            return;
        }
        List<Node> nodes = new ArrayList<>();
        for (long v : values) {
            nodes.add(v == -1 ? null : new Node(v));
        }
        int childIdx = 1;
        for (int i = 0; i < nodes.size() && childIdx < nodes.size(); i++) {
            if (nodes.get(i) != null) {
                if (childIdx < nodes.size()) nodes.get(i).leftIdx = childIdx++;
                if (childIdx < nodes.size()) nodes.get(i).rightIdx = childIdx++;
            }
        }
        boolean ok = validate(nodes, 0, Long.MIN_VALUE, Long.MAX_VALUE);
        System.out.println(ok ? "true" : "false");
    }

    static boolean validate(List<Node> nodes, int idx, long min, long max) {
        if (idx < 0 || idx >= nodes.size() || nodes.get(idx) == null) return true;
        Node cur = nodes.get(idx);
        if (cur.val <= min || cur.val >= max) return false;
        boolean leftOk = (cur.leftIdx == -1) || validate(nodes, cur.leftIdx, min, cur.val);
        boolean rightOk = (cur.rightIdx == -1) || validate(nodes, cur.rightIdx, cur.val, max);
        return leftOk && rightOk;
    }
}`,
    correctStudentCode: `import java.util.*;

public class Main {
    static class Node {
        long val;
        int leftIdx = -1, rightIdx = -1;
        Node(long val) { this.val = val; }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNext()) return;
        List<Long> values = new ArrayList<>();
        while (sc.hasNextLong()) {
            values.add(sc.nextLong());
        }
        if (values.isEmpty() || values.get(0) == -1) {
            System.out.println("true");
            return;
        }
        List<Node> nodes = new ArrayList<>();
        for (long v : values) {
            nodes.add(v == -1 ? null : new Node(v));
        }
        int childIdx = 1;
        for (int i = 0; i < nodes.size() && childIdx < nodes.size(); i++) {
            if (nodes.get(i) != null) {
                if (childIdx < nodes.size()) nodes.get(i).leftIdx = childIdx++;
                if (childIdx < nodes.size()) nodes.get(i).rightIdx = childIdx++;
            }
        }
        boolean ok = validate(nodes, 0, Long.MIN_VALUE, Long.MAX_VALUE);
        System.out.println(ok ? "true" : "false");
    }

    static boolean validate(List<Node> nodes, int idx, long min, long max) {
        if (idx < 0 || idx >= nodes.size() || nodes.get(idx) == null) return true;
        Node cur = nodes.get(idx);
        if (cur.val <= min || cur.val >= max) return false;
        boolean leftOk = (cur.leftIdx == -1) || validate(nodes, cur.leftIdx, min, cur.val);
        boolean rightOk = (cur.rightIdx == -1) || validate(nodes, cur.rightIdx, cur.val, max);
        return leftOk && rightOk;
    }
}`,
    incorrectStudentCode: `public class Main {
    public static void main(String[] args) {
        // Flawed student implementation: always returns true unconditionally
        System.out.println("true");
    }
}`
  },

  // D. Search an Element Using Binary Search — C++
  {
    letter: "D",
    num: 4,
    id: "binary_search_cpp",
    title: "Search an Element Using Binary Search",
    language: "cpp",
    statement: `Given a sorted array of integers and a target value, use binary search to determine if the target exists in the array. Output 1 if found, 0 otherwise.

Input Format:
First line contains two integers N (array size) and K (target element).
Second line contains N sorted integers.

Output Format:
1 if found, 0 if not found.

Constraints:
1 <= N <= 10000

Input:
5 7
1 3 5 7 9
Output:
1`,
    constraints: "1 <= N <= 10000",
    inputFormat: "First line contains N and K. Second line contains N sorted integers.",
    outputFormat: "1 if found, 0 if not found.",
    refCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    long long target;
    if (!(cin >> n >> target)) return 0;
    vector<long long> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    int l = 0, r = n - 1;
    bool found = false;
    while (l <= r) {
        int m = l + (r - l) / 2;
        if (a[m] == target) { found = true; break; }
        else if (a[m] < target) l = m + 1;
        else r = m - 1;
    }
    cout << (found ? 1 : 0) << endl;
    return 0;
}`,
    correctStudentCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    long long target;
    if (!(cin >> n >> target)) return 0;
    vector<long long> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    int l = 0, r = n - 1;
    bool found = false;
    while (l <= r) {
        int m = l + (r - l) / 2;
        if (a[m] == target) { found = true; break; }
        else if (a[m] < target) l = m + 1;
        else r = m - 1;
    }
    cout << (found ? 1 : 0) << endl;
    return 0;
}`,
    incorrectStudentCode: `#include <iostream>
using namespace std;

int main() {
    // Flawed implementation: always outputs 1 unconditionally
    cout << 1 << endl;
    return 0;
}`
  },

  // E. Matrix Transpose — JavaScript
  {
    letter: "E",
    num: 5,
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
    inputFormat: "First line contains R and C. Next R lines contain C integers each.",
    outputFormat: "C lines containing R integers each.",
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
        // Flawed implementation: echoes original rows without transposing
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

  // F. Graph Cycle Detection — C++
  {
    letter: "F",
    num: 6,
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

  // G. 0/1 Knapsack — Java
  {
    letter: "G",
    num: 7,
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

  // H. Array Rotation — Python
  {
    letter: "H",
    num: 8,
    id: "array_rotation_python",
    title: "Array Rotation",
    language: "python",
    statement: `Given an array of integers and an integer k, rotate the array to the right by k steps.

Input Format:
First line contains space-separated integers representing the array.
Second line contains an integer k representing rotation steps.

Output Format:
Space-separated integers representing the rotated array.

Constraints:
1 <= array.length <= 1000, 0 <= k <= 1000

Input:
1 2 3 4 5
2
Output:
4 5 1 2 3`,
    constraints: "1 <= array.length <= 1000, 0 <= k <= 1000",
    inputFormat: "First line: space-separated integers. Second line: integer k.",
    outputFormat: "Space-separated integers representing rotated array.",
    refCode: `import sys

def solve():
    raw = sys.stdin.read().strip()
    if not raw:
        return
    lines = [l.strip() for l in raw.split('\\n') if l.strip()]
    if not lines:
        return
    arr = list(map(int, lines[0].split()))
    if not arr:
        return
    k = 0
    if len(lines) > 1:
        try:
            k = int(lines[1].split()[0])
        except:
            k = 0
    k = k % len(arr)
    rotated = arr[-k:] + arr[:-k] if k > 0 else arr
    print(' '.join(map(str, rotated)))

if __name__ == '__main__':
    solve()`,
    correctStudentCode: `import sys

def solve():
    raw = sys.stdin.read().strip()
    if not raw:
        return
    lines = [l.strip() for l in raw.split('\\n') if l.strip()]
    if not lines:
        return
    arr = list(map(int, lines[0].split()))
    if not arr:
        return
    k = 0
    if len(lines) > 1:
        try:
            k = int(lines[1].split()[0])
        except:
            k = 0
    k = k % len(arr)
    rotated = arr[-k:] + arr[:-k] if k > 0 else arr
    print(' '.join(map(str, rotated)))

if __name__ == '__main__':
    solve()`,
    incorrectStudentCode: `import sys
# Flawed student implementation: rotates LEFT instead of RIGHT
raw = sys.stdin.read().strip()
lines = [l.strip() for l in raw.split('\\n') if l.strip()]
arr = list(map(int, lines[0].split()))
k = int(lines[1].split()[0]) if len(lines) > 1 else 0
k = k % len(arr)
print(' '.join(map(str, arr[k:] + arr[:k])))`
  },

  // I. Multiple Test-Case Processing — JavaScript
  {
    letter: "I",
    num: 9,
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
        // Flawed implementation: multiplies A * B instead of A + B
        for (let i = 0; i < T; i++) {
            if (ptr + 1 < tokens.length) {
                const a = parseInt(tokens[ptr++]);
                const b = parseInt(tokens[ptr++]);
                console.log(a * b);
            }
        }
    }
}`
  },

  // J. Postfix Expression Evaluation — C
  {
    letter: "J",
    num: 10,
    id: "postfix_eval_c",
    title: "Postfix Expression Evaluation",
    language: "c",
    statement: `Given a postfix expression as a single space-separated string of integer operands and operators (+, -, *, /), evaluate the expression using a stack and print the resulting integer.

Input Format:
A single line containing space-separated integer operands and arithmetic operators.

Output Format:
Single integer representing the evaluated result.

Constraints:
1 <= operands <= 100

Input:
2 3 1 * + 9 -
Output:
-4`,
    constraints: "1 <= operands <= 100",
    inputFormat: "A single line containing space-separated tokens.",
    outputFormat: "Single integer representing the evaluated result.",
    refCode: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

int main() {
    char token[100];
    long long stack[1005];
    int top = 0;
    while (scanf("%s", token) == 1) {
        if (strlen(token) == 1 && (token[0] == '+' || token[0] == '-' || token[0] == '*' || token[0] == '/')) {
            if (top < 2) continue;
            long long b = stack[--top];
            long long a = stack[--top];
            if (token[0] == '+') stack[top++] = a + b;
            else if (token[0] == '-') stack[top++] = a - b;
            else if (token[0] == '*') stack[top++] = a * b;
            else if (token[0] == '/') stack[top++] = (b != 0 ? a / b : 0);
        } else {
            stack[top++] = atoll(token);
        }
    }
    if (top > 0) printf("%lld\\n", stack[top - 1]);
    return 0;
}`,
    correctStudentCode: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

int main() {
    char token[100];
    long long stack[1005];
    int top = 0;
    while (scanf("%s", token) == 1) {
        if (strlen(token) == 1 && (token[0] == '+' || token[0] == '-' || token[0] == '*' || token[0] == '/')) {
            if (top < 2) continue;
            long long b = stack[--top];
            long long a = stack[--top];
            if (token[0] == '+') stack[top++] = a + b;
            else if (token[0] == '-') stack[top++] = a - b;
            else if (token[0] == '*') stack[top++] = a * b;
            else if (token[0] == '/') stack[top++] = (b != 0 ? a / b : 0);
        } else {
            stack[top++] = atoll(token);
        }
    }
    if (top > 0) printf("%lld\\n", stack[top - 1]);
    return 0;
}`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    // Flawed implementation: always outputs 0
    printf("0\\n");
    return 0;
}`
  }
];

(async () => {
  console.log("==================================================================");
  console.log("  NILA TESTLAB AI — POST-FIX LIVE BROWSER ACCEPTANCE AUDIT");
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

  for (const test of TESTS) {
    console.log(`\n==============================================================`);
    console.log(`[PROBLEM ${test.letter} / ${test.num} of 10] ${test.title} (${test.language.toUpperCase()})`);
    console.log(`==============================================================`);

    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    page.setDefaultTimeout(60000);

    const testRecord = {
      letter: test.letter,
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
      await saveScreenshot(page, `post_fix_test_${test.letter}_${test.id}_01_entry.png`);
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
      await saveScreenshot(page, `post_fix_test_${test.letter}_${test.id}_02_analysis.png`);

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

      console.log(`✓ Step 3: Generated 5 Test Cases (All Valid: ${generatedCases.every(c => c.validation_status === 'VALID')}):`);
      generatedCases.forEach((c, idx) => {
        console.log(`    [#${idx+1}] ${c.id} (${c.category}): input="${c.input.replace(/\n/g, '\\n')}" -> Validation: ${c.validation_status}`);
      });

      // Navigate to TestCaseViewer
      await page.evaluate(() => {
        window.__nila_app_context__.navigate('test-case-viewer');
      });
      await page.evaluate(() => new Promise(r => setTimeout(r, 600)));
      await saveScreenshot(page, `post_fix_test_${test.letter}_${test.id}_03_viewer_unverified.png`);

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
      await saveScreenshot(page, `post_fix_test_${test.letter}_${test.id}_04_reference_modal.png`);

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
      await saveScreenshot(page, `post_fix_test_${test.letter}_${test.id}_05_viewer_verified.png`);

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
      await saveScreenshot(page, `post_fix_test_${test.letter}_${test.id}_06_student_pass.png`);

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
      await saveScreenshot(page, `post_fix_test_${test.letter}_${test.id}_07_student_wrong.png`);

      if (cleanExecCount === 5 && correctPassed && wrongEval.failed >= 1) {
        testRecord.status = 'PASSED';
      } else {
        testRecord.status = 'PARTIAL';
      }

    } catch (err) {
      console.error(`✗ Error in Test ${test.letter} (${test.title}):`, err.message);
      testRecord.status = 'ERROR';
      testRecord.error = err.message;
    } finally {
      reportResults.push(testRecord);
      await page.close().catch(() => {});
    }
  }

  // =========================================================================
  // SPECIAL AUDIT 1: BST Special Cases Evaluation in Browser
  // =========================================================================
  console.log(`\n==============================================================`);
  console.log(`[SPECIAL AUDIT 1] Live BST Special Cases In-Browser Evaluation`);
  console.log(`==============================================================`);
  const bstSpecialPage = await browser.newPage();
  await bstSpecialPage.goto('http://127.0.0.1:5173/#lab-exercise', { waitUntil: 'networkidle0' });
  
  const bstSpecialCases = [
    { name: "Valid BST", input: "2 1 3", expected: "true" },
    { name: "Invalid BST (wrong subtree val)", input: "5 1 4 -1 -1 3 6", expected: "false" },
    { name: "Duplicate values", input: "2 2 2", expected: "false" },
    { name: "Negative node values", input: "0 -5 5", expected: "true" },
    { name: "Null nodes", input: "1 -1 2", expected: "true" },
    { name: "Single-node tree", input: "42", expected: "true" }
  ];

  const bstSpecialResults = await bstSpecialPage.evaluate(async (cases) => {
    const javaCode = `import java.util.*;

public class Main {
    static class Node {
        long val;
        int leftIdx = -1, rightIdx = -1;
        Node(long val) { this.val = val; }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNext()) return;
        List<Long> values = new ArrayList<>();
        while (sc.hasNextLong()) {
            values.add(sc.nextLong());
        }
        if (values.isEmpty() || values.get(0) == -1) {
            System.out.println("true");
            return;
        }
        List<Node> nodes = new ArrayList<>();
        for (long v : values) {
            nodes.add(v == -1 ? null : new Node(v));
        }
        int childIdx = 1;
        for (int i = 0; i < nodes.size() && childIdx < nodes.size(); i++) {
            if (nodes.get(i) != null) {
                if (childIdx < nodes.size()) nodes.get(i).leftIdx = childIdx++;
                if (childIdx < nodes.size()) nodes.get(i).rightIdx = childIdx++;
            }
        }
        boolean ok = validate(nodes, 0, Long.MIN_VALUE, Long.MAX_VALUE);
        System.out.println(ok ? "true" : "false");
    }

    static boolean validate(List<Node> nodes, int idx, long min, long max) {
        if (idx < 0 || idx >= nodes.size() || nodes.get(idx) == null) return true;
        Node cur = nodes.get(idx);
        if (cur.val <= min || cur.val >= max) return false;
        boolean leftOk = (cur.leftIdx == -1) || validate(nodes, cur.leftIdx, min, cur.val);
        boolean rightOk = (cur.rightIdx == -1) || validate(nodes, cur.rightIdx, cur.val, max);
        return leftOk && rightOk;
    }
}`;

    const testCases = cases.map((c, idx) => ({
      id: `BST-SPEC-${idx+1}`,
      category: 'SPECIAL',
      input: c.input,
      expected_output: c.expected
    }));

    const ctx = window.__nila_app_context__;
    const res = await ctx.executeCustomReferenceSolution('java', javaCode, testCases);
    return res.results.map((r, i) => ({
      name: cases[i].name,
      input: cases[i].input,
      expected: cases[i].expected,
      actual: (r.proposed_output || '').trim(),
      status: r.status,
      pass: (r.proposed_output || '').trim().toLowerCase() === cases[i].expected.toLowerCase()
    }));
  }, bstSpecialCases);

  console.log("BST Special Cases Browser Results:");
  bstSpecialResults.forEach(r => {
    console.log(`  [${r.pass ? 'PASS' : 'FAIL'}] ${r.name} (in="${r.input}") -> Expected: ${r.expected}, Actual: ${r.actual}`);
  });
  await saveScreenshot(bstSpecialPage, `special_audit_01_bst_cases.png`);
  await bstSpecialPage.close();

  // =========================================================================
  // SPECIAL AUDIT 2: Balanced Parentheses Special Cases in Browser
  // =========================================================================
  console.log(`\n==============================================================`);
  console.log(`[SPECIAL AUDIT 2] Live Balanced Parentheses Special Cases In-Browser Evaluation`);
  console.log(`==============================================================`);
  const bpSpecialPage = await browser.newPage();
  await bpSpecialPage.goto('http://127.0.0.1:5173/#lab-exercise', { waitUntil: 'networkidle0' });

  const bpSpecialCases = [
    { name: "Balanced nested sequence", input: "{[()]}", expected: "YES" },
    { name: "Unbalanced closing bracket", input: "())", expected: "NO" },
    { name: "Mismatched bracket types", input: "(]", expected: "NO" },
    { name: "Unclosed opening bracket", input: "((()", expected: "NO" },
    { name: "Multiple balanced groups", input: "()[]{}", expected: "YES" }
  ];

  const bpSpecialResults = await bpSpecialPage.evaluate(async (cases) => {
    const pyCode = `import sys

def solve():
    raw = sys.stdin.read().strip()
    if not raw:
        return
    stack = []
    pairs = {')': '(', '}': '{', ']': '['}
    for ch in raw:
        if ch in '({[':
            stack.append(ch)
        elif ch in ')}]':
            if not stack or stack[-1] != pairs[ch]:
                print("NO")
                return
            stack.pop()
    print("YES" if not stack else "NO")

if __name__ == '__main__':
    solve()`;

    const testCases = cases.map((c, idx) => ({
      id: `BP-SPEC-${idx+1}`,
      category: 'SPECIAL',
      input: c.input,
      expected_output: c.expected
    }));

    const ctx = window.__nila_app_context__;
    const res = await ctx.executeCustomReferenceSolution('python', pyCode, testCases);
    return res.results.map((r, i) => ({
      name: cases[i].name,
      input: cases[i].input,
      expected: cases[i].expected,
      actual: (r.proposed_output || '').trim(),
      status: r.status,
      pass: (r.proposed_output || '').trim().toUpperCase() === cases[i].expected.toUpperCase()
    }));
  }, bpSpecialCases);

  console.log("Balanced Parentheses Special Cases Browser Results:");
  bpSpecialResults.forEach(r => {
    console.log(`  [${r.pass ? 'PASS' : 'FAIL'}] ${r.name} (in="${r.input}") -> Expected: ${r.expected}, Actual: ${r.actual}`);
  });
  await saveScreenshot(bpSpecialPage, `special_audit_02_parentheses_cases.png`);
  await bpSpecialPage.close();

  // =========================================================================
  // SPECIAL AUDIT 3: Verification Integrity & Safety Guarantees
  // =========================================================================
  console.log(`\n==============================================================`);
  console.log(`[SPECIAL AUDIT 3] Verification Integrity & Safety Guarantees`);
  console.log(`==============================================================`);
  const safetyPage = await browser.newPage();
  await safetyPage.goto('http://127.0.0.1:5173/#lab-exercise', { waitUntil: 'networkidle0' });

  const safetyResults = await safetyPage.evaluate(async () => {
    const ctx = window.__nila_app_context__;

    // 1. INVALID_INPUT cases never executed
    const invalidTestCases = [
      { id: "TC-INV-1", input: "hello world", validation_status: "INVALID_INPUT", expected_output: "YES" }
    ];
    const invalidExec = await ctx.executeCustomReferenceSolution('c', '#include <stdio.h>\nint main(){printf("YES\\n");return 0;}', invalidTestCases);
    const invalidWasBlocked = invalidExec.results[0].status === 'SKIPPED' || invalidExec.results[0].status === 'INVALID_INPUT';

    // 2. Compilation errors never become VERIFIED
    const compileErrorCases = [
      { id: "TC-CE-1", input: "5", validation_status: "VALID", expected_output: "5" }
    ];
    const ceExec = await ctx.executeCustomReferenceSolution('c', 'int main( { syntax error', compileErrorCases);
    const ceNotVerified = ceExec.results[0].status !== 'SUCCESS';

    // 3. Runtime errors never become VERIFIED
    const reCases = [
      { id: "TC-RE-1", input: "5", validation_status: "VALID", expected_output: "5" }
    ];
    const reExec = await ctx.executeCustomReferenceSolution('python', 'import sys\nsys.exit(1)', reCases);
    const reNotVerified = reExec.results[0].status !== 'SUCCESS';

    return {
      invalidWasBlocked,
      invalidStatus: invalidExec.results[0].status,
      ceNotVerified,
      ceStatus: ceExec.results[0].status,
      reNotVerified,
      reStatus: reExec.results[0].status
    };
  });

  console.log("Safety & Integrity Results:", safetyResults);
  await saveScreenshot(safetyPage, `special_audit_03_safety_guarantees.png`);
  await safetyPage.close();

  await browser.close();

  // Save complete JSON results
  const finalOutput = {
    problems: reportResults,
    bstSpecial: bstSpecialResults,
    parenthesesSpecial: bpSpecialResults,
    safety: safetyResults
  };

  const jsonPath = path.join(LOCAL_DIR, 'live_acceptance_results.json');
  fs.writeFileSync(jsonPath, JSON.stringify(finalOutput, null, 2));
  fs.copyFileSync(jsonPath, path.join(ARTIFACT_DIR, 'live_acceptance_results.json'));

  console.log(`\n==============================================================`);
  const passedCount = reportResults.filter(r => r.status === 'PASSED').length;
  console.log(`POST-FIX LIVE AUDIT COMPLETED: ${passedCount} / ${reportResults.length} Problems PASSED`);
  console.log(`Saved detailed report data to ${jsonPath}`);
  console.log(`==============================================================\n`);
})();
