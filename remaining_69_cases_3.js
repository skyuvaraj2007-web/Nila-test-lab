module.exports = [
  // 51. Stack and queue x cpp
  {
    category: "Stack and queue",
    lang: "cpp",
    title: "Next Greater Element on Right in C++",
    statement: `Next Greater Element on Right in C++

Given an array of N integers, find the next greater element for each element to its right using a stack. If no greater element exists, output -1.

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print N space-separated integers.

Constraints:
1 <= N <= 1000

Sample Input:
4
4 5 2 25

Sample Output:
5 25 25 -1`,
    refCode: `#include <iostream>
#include <vector>
#include <stack>
using namespace std;
int main() {
    int n;
    if (cin >> n && n > 0) {
        vector<long long> a(n), res(n, -1);
        for (int i = 0; i < n; i++) cin >> a[i];
        stack<int> st;
        for (int i = 0; i < n; i++) {
            while (!st.empty() && a[st.top()] < a[i]) {
                res[st.top()] = a[i];
                st.pop();
            }
            st.push(i);
        }
        for (int i = 0; i < n; i++) cout << res[i] << (i == n - 1 ? "" : " ");
        cout << endl;
    }
    return 0;
}`,
    correctStudentCode: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    int count;
    if (cin >> count && count > 0) {
        vector<long long> v(count);
        for (int i = 0; i < count; i++) cin >> v[i];
        for (int i = 0; i < count; i++) {
            long long nxt = -1;
            for (int j = i + 1; j < count; j++) {
                if (v[j] > v[i]) { nxt = v[j]; break; }
            }
            cout << nxt << (i == count - 1 ? "" : " ");
        }
        cout << endl;
    }
    return 0;
}`,
    incorrectStudentCode: `#include <iostream>
using namespace std;
int main() {
    cout << -999999 << endl;
    return 0;
}`
  },
  // 52. Stack and queue x java
  {
    category: "Stack and queue",
    lang: "java",
    title: "Balanced Brackets Validator in Java",
    statement: `Balanced Brackets Validator in Java

Given a bracket sequence string consisting of '(', ')', '{', '}', '[', ']', determine if the brackets are validly balanced using a stack. Print VALID or INVALID.

Input Format:
A single line bracket string.

Output Format:
Print VALID or INVALID.

Constraints:
1 <= |S| <= 1000

Sample Input:
{[()]}

Sample Output:
VALID`,
    refCode: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNext()) {
            String s = sc.next();
            Deque<Character> st = new ArrayDeque<>();
            boolean ok = true;
            for (char c : s.toCharArray()) {
                if (c == '(' || c == '{' || c == '[') st.push(c);
                else if (c == ')' || c == '}' || c == ']') {
                    if (st.isEmpty()) { ok = false; break; }
                    char top = st.pop();
                    if ((c == ')' && top != '(') || (c == '}' && top != '{') || (c == ']' && top != '[')) {
                        ok = false; break;
                    }
                }
            }
            System.out.println(ok && st.isEmpty() ? "VALID" : "INVALID");
        }
        sc.close();
    }
}`,
    correctStudentCode: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (scanner.hasNext()) {
            String str = scanner.next();
            Stack<Character> stack = new Stack<>();
            boolean valid = true;
            for (int i = 0; i < str.length(); i++) {
                char ch = str.charAt(i);
                if (ch == '(') stack.push(')');
                else if (ch == '{') stack.push('}');
                else if (ch == '[') stack.push(']');
                else if (ch == ')' || ch == '}' || ch == ']') {
                    if (stack.isEmpty() || stack.pop() != ch) { valid = false; break; }
                }
            }
            System.out.println(valid && stack.isEmpty() ? "VALID" : "INVALID");
        }
        scanner.close();
    }
}`,
    incorrectStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        System.out.println("UNKNOWN");
    }
}`
  },
  // 53. Linked lists x javascript
  {
    category: "Linked lists",
    lang: "javascript",
    title: "Middle Node of Singly Linked Sequence in JS",
    statement: `Middle Node of Singly Linked Sequence in JS

Given a singly linked sequence of N nodes, find and print the value stored in the middle node (using 0-based index floor(N/2)).

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print single integer middle element.

Constraints:
1 <= N <= 1000

Sample Input:
5
10 20 30 40 50

Sample Output:
30`,
    refCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines = raw.split('\\n').map(l => l.trim()).filter(Boolean);
    const n = parseInt(lines[0], 10);
    const arr = lines.length > 1 ? lines[1].split(/\\s+/).map(Number).slice(0, n) : [];
    if (arr.length > 0) console.log(arr[Math.floor(arr.length / 2)]);
}`,
    correctStudentCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens = raw.split(/\\s+/).map(Number);
    const count = tokens[0];
    if (count > 0) console.log(tokens[1 + Math.floor(count / 2)]);
}`,
    incorrectStudentCode: `console.log(-999999);`
  },
  // 54. Linked lists x typescript
  {
    category: "Linked lists",
    lang: "typescript",
    title: "Reverse Singly Linked Sequence in TS",
    statement: `Reverse Singly Linked Sequence in TS

Given a singly linked sequence of N node values, reverse the sequence and print all values separated by space.

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print N space-separated integers in reversed order.

Constraints:
1 <= N <= 1000

Sample Input:
4
10 20 30 40

Sample Output:
40 30 20 10`,
    refCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines: string[] = raw.split('\\n').map((l: string) => l.trim()).filter(Boolean);
    const n: number = parseInt(lines[0], 10);
    const vals: number[] = lines.length > 1 ? lines[1].split(/\\s+/).map(Number).slice(0, n) : [];
    console.log(vals.reverse().join(' '));
}`,
    correctStudentCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens: number[] = raw.split(/\\s+/).map(Number);
    const count: number = tokens[0];
    const out: number[] = [];
    for (let i = count; i >= 1; i--) out.push(tokens[i]);
    console.log(out.join(' '));
}`,
    incorrectStudentCode: `console.log(-999999);`
  },
  // 55. Linked lists x c
  {
    category: "Linked lists",
    lang: "c",
    title: "Middle Node of Singly Linked Sequence in C",
    statement: `Middle Node of Singly Linked Sequence in C

Given a singly linked sequence of N nodes, find and print the value stored in the middle node (using 0-based index floor(N/2)).

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print single integer middle element.

Constraints:
1 <= N <= 1000

Sample Input:
5
10 20 30 40 50

Sample Output:
30`,
    refCode: `#include <stdio.h>
int main() {
    int n;
    if (scanf("%d", &n) == 1 && n > 0) {
        long long a[2048];
        for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
        printf("%lld\\n", a[n / 2]);
    }
    return 0;
}`,
    correctStudentCode: `#include <stdio.h>
int main() {
    int count;
    if (scanf("%d", &count) == 1 && count > 0) {
        long long vals[2048];
        for (int k = 0; k < count; k++) scanf("%lld", &vals[k]);
        int mid = count >> 1;
        printf("%lld\\n", vals[mid]);
    }
    return 0;
}`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("-999999\\n");
    return 0;
}`
  },
  // 56. Trees x javascript
  {
    category: "Trees",
    lang: "javascript",
    title: "Binary Tree Minimum and Maximum Values in JS",
    statement: `Binary Tree Minimum and Maximum Values in JS

Given an array of N integers representing the values of a binary tree, compute and print the minimum and maximum values separated by a space.

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print Minimum and Maximum separated by space.

Constraints:
1 <= N <= 1000
-1000 <= elements <= 1000

Sample Input:
5
15 10 20 8 12

Sample Output:
8 20`,
    refCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines = raw.split('\\n').map(l => l.trim()).filter(Boolean);
    const n = parseInt(lines[0], 10);
    const arr = lines.length > 1 ? lines[1].split(/\\s+/).map(Number).slice(0, n) : [];
    if (arr.length > 0) console.log(Math.min(...arr) + " " + Math.max(...arr));
}`,
    correctStudentCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens = raw.split(/\\s+/).map(Number);
    const count = tokens[0];
    let mn = tokens[1], mx = tokens[1];
    for (let i = 2; i <= count; i++) {
        if (tokens[i] < mn) mn = tokens[i];
        if (tokens[i] > mx) mx = tokens[i];
    }
    console.log(\`\${mn} \${mx}\`);
}`,
    incorrectStudentCode: `console.log("-999999 -999999");`
  },
  // 57. Trees x typescript
  {
    category: "Trees",
    lang: "typescript",
    title: "Binary Tree Total Sum in TS",
    statement: `Binary Tree Total Sum in TS

Given an array of N integers representing the values of a binary tree, compute and print the sum of all node values.

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print single integer sum.

Constraints:
1 <= N <= 1000
-1000 <= elements <= 1000

Sample Input:
4
5 10 15 20

Sample Output:
50`,
    refCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines: string[] = raw.split('\\n').map((l: string) => l.trim()).filter(Boolean);
    const n: number = parseInt(lines[0], 10);
    const arr: number[] = lines.length > 1 ? lines[1].split(/\\s+/).map(Number).slice(0, n) : [];
    console.log(arr.reduce((a, b) => a + b, 0));
}`,
    correctStudentCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens: number[] = raw.split(/\\s+/).map(Number);
    const count: number = tokens[0];
    let sum: number = 0;
    for (let i = 1; i <= count && i < tokens.length; i++) sum += tokens[i];
    console.log(sum);
}`,
    incorrectStudentCode: `console.log(-999999);`
  },
  // 58. Trees x c
  {
    category: "Trees",
    lang: "c",
    title: "Binary Tree Minimum and Maximum Values in C",
    statement: `Binary Tree Minimum and Maximum Values in C

Given an array of N integers representing the values of a binary tree, compute and print the minimum and maximum values separated by a space.

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print Minimum and Maximum separated by space.

Constraints:
1 <= N <= 1000
-1000 <= elements <= 1000

Sample Input:
5
15 10 20 8 12

Sample Output:
8 20`,
    refCode: `#include <stdio.h>
int main() {
    int n;
    if (scanf("%d", &n) == 1 && n > 0) {
        long long v, mn, mx;
        scanf("%lld", &v);
        mn = mx = v;
        for (int i = 1; i < n; i++) {
            scanf("%lld", &v);
            if (v < mn) mn = v;
            if (v > mx) mx = v;
        }
        printf("%lld %lld\\n", mn, mx);
    }
    return 0;
}`,
    correctStudentCode: `#include <stdio.h>
int main() {
    int count;
    if (scanf("%d", &count) == 1 && count > 0) {
        long long a[2048];
        for (int i = 0; i < count; i++) scanf("%lld", &a[i]);
        long long lo = a[0], hi = a[0];
        for (int i = 1; i < count; i++) {
            if (a[i] < lo) lo = a[i];
            if (a[i] > hi) hi = a[i];
        }
        printf("%lld %lld\\n", lo, hi);
    }
    return 0;
}`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("-999999 -999999\\n");
    return 0;
}`
  },
  // 59. Graphs x javascript
  {
    category: "Graphs",
    lang: "javascript",
    title: "Count Isolated Vertices in Graph in JS",
    statement: `Count Isolated Vertices in Graph in JS

Given an undirected graph with V vertices (numbered 1 to V) and E edges, count the number of isolated vertices (vertices with degree 0).

Input Format:
First line contains two integers V and E.
Next E lines each contain two integers u and v representing an edge.

Output Format:
Print count of isolated vertices.

Constraints:
1 <= V <= 1000
0 <= E <= 1000

Sample Input:
4 2
1 2
2 3

Sample Output:
1`,
    refCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines = raw.split('\\n').map(l => l.trim()).filter(Boolean);
    const [v, e] = lines[0].split(/\\s+/).map(Number);
    const deg = new Array(v + 1).fill(0);
    for (let i = 1; i <= e && i < lines.length; i++) {
        const [a, b] = lines[i].split(/\\s+/).map(Number);
        if (a <= v) deg[a]++;
        if (b <= v) deg[b]++;
    }
    let iso = 0;
    for (let i = 1; i <= v; i++) if (deg[i] === 0) iso++;
    console.log(iso);
}`,
    correctStudentCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens = raw.split(/\\s+/).map(Number);
    const totalV = tokens[0], totalE = tokens[1];
    const seen = new Set();
    let idx = 2;
    for (let i = 0; i < totalE && idx + 1 < tokens.length; i++) {
        seen.add(tokens[idx]);
        seen.add(tokens[idx + 1]);
        idx += 2;
    }
    let ans = 0;
    for (let u = 1; u <= totalV; u++) if (!seen.has(u)) ans++;
    console.log(ans);
}`,
    incorrectStudentCode: `console.log(-999999);`
  },
  // 60. Graphs x typescript
  {
    category: "Graphs",
    lang: "typescript",
    title: "Count Graph Degree of First Vertex in TS",
    statement: `Count Graph Degree of First Vertex in TS

Given an undirected graph with V vertices and E edges, compute and print the degree of vertex 1 (the number of edges connected to vertex 1).

Input Format:
First line contains two integers V and E.
Next E lines each contain two integers u and v representing an edge.

Output Format:
Print count of edges connected to vertex 1.

Constraints:
1 <= V <= 1000
0 <= E <= 1000

Sample Input:
4 3
1 2
1 3
2 4

Sample Output:
2`,
    refCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines: string[] = raw.split('\\n').map((l: string) => l.trim()).filter(Boolean);
    const [v, e] = lines[0].split(/\\s+/).map(Number);
    let deg: number = 0;
    for (let i = 1; i <= e && i < lines.length; i++) {
        const [a, b] = lines[i].split(/\\s+/).map(Number);
        if (a === 1 || b === 1) deg++;
    }
    console.log(deg);
}`,
    correctStudentCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const nums: number[] = raw.split(/\\s+/).map(Number);
    const e: number = nums[1];
    let ans: number = 0;
    for (let i = 0; i < e; i++) {
        const u = nums[2 + 2 * i];
        const w = nums[3 + 2 * i];
        if (u === 1 || w === 1) ans++;
    }
    console.log(ans);
}`,
    incorrectStudentCode: `console.log(-999999);`
  },
  // 61. Graphs x c
  {
    category: "Graphs",
    lang: "c",
    title: "Count Isolated Vertices in Graph in C",
    statement: `Count Isolated Vertices in Graph in C

Given an undirected graph with V vertices (numbered 1 to V) and E edges, count the number of isolated vertices (vertices with degree 0).

Input Format:
First line contains two integers V and E.
Next E lines each contain two integers u and v representing an edge.

Output Format:
Print count of isolated vertices.

Constraints:
1 <= V <= 1000
0 <= E <= 1000

Sample Input:
4 2
1 2
2 3

Sample Output:
1`,
    refCode: `#include <stdio.h>
int main() {
    int v, e;
    if (scanf("%d %d", &v, &e) == 2 && v > 0) {
        int deg[2048] = {0};
        for (int i = 0; i < e; i++) {
            int a, b;
            if (scanf("%d %d", &a, &b) == 2) {
                if (a <= v) deg[a]++;
                if (b <= v) deg[b]++;
            }
        }
        int iso = 0;
        for (int i = 1; i <= v; i++) if (deg[i] == 0) iso++;
        printf("%d\\n", iso);
    }
    return 0;
}`,
    correctStudentCode: `#include <stdio.h>
int main() {
    int n, m;
    if (scanf("%d %d", &n, &m) == 2 && n > 0) {
        int seen[2048] = {0};
        for (int k = 0; k < m; k++) {
            int u, w;
            scanf("%d %d", &u, &w);
            if (u <= n) seen[u] = 1;
            if (w <= n) seen[w] = 1;
        }
        int ans = 0;
        for (int i = 1; i <= n; i++) if (!seen[i]) ans++;
        printf("%d\\n", ans);
    }
    return 0;
}`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("-999999\\n");
    return 0;
}`
  },
  // 62. Greedy algorithms x javascript
  {
    category: "Greedy algorithms",
    lang: "javascript",
    title: "Greedy Maximum Non-Negative Sum",
    statement: `Greedy Maximum Non-Negative Sum

Given an array of N integers, select a non-empty subset to maximize the sum (greedily include positive values, or pick the maximum element if all are non-positive).

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print single integer maximum subset sum.

Constraints:
1 <= N <= 1000
-1000 <= elements <= 1000

Sample Input:
4
-2 5 -1 3

Sample Output:
8`,
    refCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines = raw.split('\\n').map(l => l.trim()).filter(Boolean);
    const n = parseInt(lines[0], 10);
    const arr = lines.length > 1 ? lines[1].split(/\\s+/).map(Number).slice(0, n) : [];
    const pos = arr.filter(x => x > 0);
    if (pos.length > 0) console.log(pos.reduce((a, b) => a + b, 0));
    else if (arr.length > 0) console.log(Math.max(...arr));
}`,
    correctStudentCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const nums = raw.split(/\\s+/).map(Number);
    const count = nums[0];
    let posSum = 0, anyPos = false, best = -1e9;
    for (let i = 1; i <= count; i++) {
        if (nums[i] > best) best = nums[i];
        if (nums[i] > 0) { posSum += nums[i]; anyPos = true; }
    }
    console.log(anyPos ? posSum : best);
}`,
    incorrectStudentCode: `console.log(-999999);`
  },
  // 63. Greedy algorithms x typescript
  {
    category: "Greedy algorithms",
    lang: "typescript",
    title: "Greedy Minimum Waiting Time",
    statement: `Greedy Minimum Waiting Time

Given N tasks with processing times, find the minimum total waiting time by scheduling shortest jobs first (sort ascending and sum cumulative waiting times).

Input Format:
First line contains integer N.
Second line contains N space-separated positive integers.

Output Format:
Print single integer minimum total waiting time.

Constraints:
1 <= N <= 1000
1 <= elements <= 1000

Sample Input:
3
3 2 1

Sample Output:
4`,
    refCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines: string[] = raw.split('\\n').map((l: string) => l.trim()).filter(Boolean);
    const n: number = parseInt(lines[0], 10);
    const arr: number[] = lines.length > 1 ? lines[1].split(/\\s+/).map(Number).slice(0, n) : [];
    arr.sort((a, b) => a - b);
    let wait: number = 0, cur: number = 0;
    for (let i = 0; i < arr.length - 1; i++) {
        cur += arr[i];
        wait += cur;
    }
    console.log(wait);
}`,
    correctStudentCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens: number[] = raw.split(/\\s+/).map(Number);
    const count: number = tokens[0];
    const jobs: number[] = tokens.slice(1, 1 + count).sort((x, y) => x - y);
    let totalWait: number = 0;
    for (let i = 0; i < jobs.length; i++) {
        totalWait += jobs[i] * (jobs.length - 1 - i);
    }
    console.log(totalWait);
}`,
    incorrectStudentCode: `console.log(-999999);`
  },
  // 64. Greedy algorithms x c
  {
    category: "Greedy algorithms",
    lang: "c",
    title: "Greedy Maximum Sum Pair in C",
    statement: `Greedy Maximum Sum Pair in C

Given an array of N integers (N >= 1), if N == 1 print the single element; otherwise greedily pick the two largest elements and print their sum.

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print single integer maximum sum.

Constraints:
1 <= N <= 1000
-1000 <= elements <= 1000

Sample Input:
4
1 9 3 7

Sample Output:
16`,
    refCode: `#include <stdio.h>
int main() {
    int n;
    if (scanf("%d", &n) == 1 && n > 0) {
        long long a[2048];
        for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
        if (n == 1) { printf("%lld\\n", a[0]); return 0; }
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                if (a[j] > a[i]) { long long t = a[i]; a[i] = a[j]; a[j] = t; }
            }
        }
        printf("%lld\\n", a[0] + a[1]);
    }
    return 0;
}`,
    correctStudentCode: `#include <stdio.h>
int main() {
    int count;
    if (scanf("%d", &count) == 1 && count > 0) {
        long long m1 = -1e18, m2 = -1e18;
        for (int i = 0; i < count; i++) {
            long long v; scanf("%lld", &v);
            if (v >= m1) { m2 = m1; m1 = v; }
            else if (v > m2) { m2 = v; }
        }
        if (count == 1) printf("%lld\\n", m1);
        else printf("%lld\\n", m1 + m2);
    }
    return 0;
}`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("-999999\\n");
    return 0;
}`
  },
  // 65. Greedy algorithms x cpp
  {
    category: "Greedy algorithms",
    lang: "cpp",
    title: "Greedy Minimum Difference Pair in C++",
    statement: `Greedy Minimum Difference Pair in C++

Given an array of N integers, if N == 1 print 0; otherwise sort the array greedily and find the minimum absolute difference between any two adjacent elements.

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print single integer minimum difference.

Constraints:
1 <= N <= 1000
-1000 <= elements <= 1000

Sample Input:
4
4 9 1 32

Sample Output:
3`,
    refCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    int n;
    if (cin >> n && n > 0) {
        vector<long long> a(n);
        for (int i = 0; i < n; i++) cin >> a[i];
        if (n == 1) { cout << 0 << endl; return 0; }
        sort(a.begin(), a.end());
        long long ans = a[1] - a[0];
        for (int i = 2; i < n; i++) ans = min(ans, a[i] - a[i - 1]);
        cout << ans << endl;
    }
    return 0;
}`,
    correctStudentCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    int count;
    if (cin >> count && count > 0) {
        vector<long long> v(count);
        for (int i = 0; i < count; i++) cin >> v[i];
        if (count == 1) { cout << 0 << endl; return 0; }
        sort(v.begin(), v.end());
        long long best = 1e18;
        for (int i = 1; i < count; i++) {
            long long d = v[i] - v[i - 1];
            if (d < best) best = d;
        }
        cout << best << endl;
    }
    return 0;
}`,
    incorrectStudentCode: `#include <iostream>
using namespace std;
int main() {
    cout << -999999 << endl;
    return 0;
}`
  },
  // 66. Greedy algorithms x java
  {
    category: "Greedy algorithms",
    lang: "java",
    title: "Greedy Maximum Non-Negative Sum in Java",
    statement: `Greedy Maximum Non-Negative Sum in Java

Given an array of N integers, select a non-empty subset to maximize the sum (greedily sum all positive integers, or pick the largest element if none are positive).

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print single integer maximum subset sum.

Constraints:
1 <= N <= 1000
-1000 <= elements <= 1000

Sample Input:
4
-2 5 -1 3

Sample Output:
8`,
    refCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            long posSum = 0, mx = Long.MIN_VALUE;
            boolean hasPos = false;
            for (int i = 0; i < n; i++) {
                long v = sc.nextLong();
                if (v > mx) mx = v;
                if (v > 0) { posSum += v; hasPos = true; }
            }
            System.out.println(hasPos ? posSum : mx);
        }
        sc.close();
    }
}`,
    correctStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (scanner.hasNextInt()) {
            int count = scanner.nextInt();
            long[] arr = new long[count];
            for (int i = 0; i < count; i++) arr[i] = scanner.nextLong();
            long sum = 0, best = arr[0];
            boolean foundPos = false;
            for (long x : arr) {
                if (x > best) best = x;
                if (x > 0) { sum += x; foundPos = true; }
            }
            System.out.println(foundPos ? sum : best);
        }
        scanner.close();
    }
}`,
    incorrectStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        System.out.println(-999999);
    }
}`
  },
  // 67. Dynamic programming x typescript
  {
    category: "Dynamic programming",
    lang: "typescript",
    title: "Minimum Cost Climbing Stairs in TS",
    statement: `Minimum Cost Climbing Stairs in TS

Given an integer array cost where cost[i] is the cost of i-th step, find minimum cost to reach the top. You can climb 1 or 2 steps.

Input Format:
First line contains integer N.
Second line contains N space-separated integer costs.

Output Format:
Print single integer minimum cost.

Constraints:
1 <= N <= 1000
-1000 <= elements <= 1000

Sample Input:
3
10 15 20

Sample Output:
15`,
    refCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines: string[] = raw.split('\\n').map((l: string) => l.trim()).filter(Boolean);
    const n: number = parseInt(lines[0], 10);
    const cost: number[] = lines.length > 1 ? lines[1].split(/\\s+/).map(Number).slice(0, n) : [];
    if (n <= 0) console.log(0);
    else if (n === 1) console.log(cost[0]);
    else {
        const dp: number[] = new Array(n + 1).fill(0);
        for (let i = 2; i <= n; i++) dp[i] = Math.min(dp[i - 1] + cost[i - 1], dp[i - 2] + cost[i - 2]);
        console.log(dp[n]);
    }
}`,
    correctStudentCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const nums: number[] = raw.split(/\\s+/).map(Number);
    const count: number = nums[0];
    const c: number[] = nums.slice(1, 1 + count);
    if (count <= 0) console.log(0);
    else if (count === 1) console.log(c[0]);
    else {
        let a = 0, b = 0;
        for (let i = 2; i <= count; i++) {
            const nxt = Math.min(b + c[i - 1], a + c[i - 2]);
            a = b; b = nxt;
        }
        console.log(b);
    }
}`,
    incorrectStudentCode: `console.log(-999999);`
  },
  // 68. Dynamic programming x c
  {
    category: "Dynamic programming",
    lang: "c",
    title: "Minimum Cost Climbing Stairs in C",
    statement: `Minimum Cost Climbing Stairs in C

Given an integer array cost where cost[i] is the cost of i-th step, find minimum cost to reach the top. You can climb 1 or 2 steps.

Input Format:
First line contains integer N.
Second line contains N space-separated integer costs.

Output Format:
Print single integer minimum cost.

Constraints:
1 <= N <= 1000
-1000 <= elements <= 1000

Sample Input:
3
10 15 20

Sample Output:
15`,
    refCode: `#include <stdio.h>
int main() {
    int n;
    if (scanf("%d", &n) == 1) {
        long long c[2048];
        for (int i = 0; i < n; i++) scanf("%lld", &c[i]);
        if (n <= 0) { printf("0\\n"); return 0; }
        if (n == 1) { printf("%lld\\n", c[0]); return 0; }
        long long dp[2048];
        dp[0] = 0; dp[1] = 0;
        for (int i = 2; i <= n; i++) {
            long long op1 = dp[i - 1] + c[i - 1];
            long long op2 = dp[i - 2] + c[i - 2];
            dp[i] = op1 < op2 ? op1 : op2;
        }
        printf("%lld\\n", dp[n]);
    }
    return 0;
}`,
    correctStudentCode: `#include <stdio.h>
int main() {
    int count;
    if (scanf("%d", &count) == 1) {
        long long cost[2048];
        for (int i = 0; i < count; i++) scanf("%lld", &cost[i]);
        if (count <= 0) { printf("0\\n"); return 0; }
        if (count == 1) { printf("%lld\\n", cost[0]); return 0; }
        long long first = 0, second = 0;
        for (int i = 2; i <= count; i++) {
            long long a = second + cost[i - 1];
            long long b = first + cost[i - 2];
            long long cur = a < b ? a : b;
            first = second; second = cur;
        }
        printf("%lld\\n", second);
    }
    return 0;
}`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("-999999\\n");
    return 0;
}`
  },
  // 69. Dynamic programming x java
  {
    category: "Dynamic programming",
    lang: "java",
    title: "Minimum Cost Climbing Stairs in Java",
    statement: `Minimum Cost Climbing Stairs in Java

Given an integer array cost where cost[i] is the cost of i-th step, find minimum cost to reach the top. You can climb 1 or 2 steps.

Input Format:
First line contains integer N.
Second line contains N space-separated integer costs.

Output Format:
Print single integer minimum cost.

Constraints:
1 <= N <= 1000
-1000 <= elements <= 1000

Sample Input:
3
10 15 20

Sample Output:
15`,
    refCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            long[] c = new long[n];
            for (int i = 0; i < n; i++) c[i] = sc.nextLong();
            if (n <= 0) { System.out.println(0); }
            else if (n == 1) { System.out.println(c[0]); }
            else {
                long[] dp = new long[n + 1];
                for (int i = 2; i <= n; i++) {
                    dp[i] = Math.min(dp[i - 1] + c[i - 1], dp[i - 2] + c[i - 2]);
                }
                System.out.println(dp[n]);
            }
        }
        sc.close();
    }
}`,
    correctStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (scanner.hasNextInt()) {
            int count = scanner.nextInt();
            long[] cost = new long[count];
            for (int i = 0; i < count; i++) cost[i] = scanner.nextLong();
            if (count <= 0) { System.out.println(0); }
            else if (count == 1) { System.out.println(cost[0]); }
            else {
                long first = 0, second = 0;
                for (int i = 2; i <= count; i++) {
                    long cur = Math.min(second + cost[i - 1], first + cost[i - 2]);
                    first = second; second = cur;
                }
                System.out.println(second);
            }
        }
        scanner.close();
    }
}`,
    incorrectStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        System.out.println(-999999);
    }
}`
  }
];
