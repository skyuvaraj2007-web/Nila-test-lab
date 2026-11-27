/**
 * NILA TESTLAB AI — UNIVERSAL CATEGORY COVERAGE AUDIT
 * Stage 2: 20 Problem Categories × 7 Languages Matrix Audit
 */

const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ARTIFACT_DIR = "C:\\Users\\Yuvaraj\\.gemini\\antigravity\\brain\\7602e4d2-cb2d-47fd-8257-1e0c48c49f1c";
const LOCAL_SCREENSHOT_DIR = "d:\\nila testlab\\category_coverage_screenshots";
const ARTIFACT_SCREENSHOT_DIR = path.join(ARTIFACT_DIR, "category_coverage_screenshots");

if (!fs.existsSync(LOCAL_SCREENSHOT_DIR)) fs.mkdirSync(LOCAL_SCREENSHOT_DIR, { recursive: true });
if (!fs.existsSync(ARTIFACT_SCREENSHOT_DIR)) fs.mkdirSync(ARTIFACT_SCREENSHOT_DIR, { recursive: true });

async function saveScreenshot(page, filename) {
  try {
    const localPath = path.join(LOCAL_SCREENSHOT_DIR, filename);
    const artPath = path.join(ARTIFACT_SCREENSHOT_DIR, filename);
    await page.screenshot({ path: localPath, fullPage: true });
    fs.copyFileSync(localPath, artPath);
    console.log(`    📸 Saved screenshot: ${filename}`);
    return true;
  } catch (e) {
    console.error(`    ⚠️ Failed saving screenshot ${filename}:`, e.message);
    return false;
  }
}

// -----------------------------------------------------------------------------
// 20 UNSEEN CATEGORY QUESTIONS
// -----------------------------------------------------------------------------
const CATEGORY_MATRIX = [
  {
    num: 1,
    category: "Basic arithmetic",
    lang: "python",
    title: "Calculate Rectangular Area and Perimeter",
    statement: `Calculate Rectangular Area and Perimeter

Given two space-separated integers L and W representing the length and width of a rectangle, compute and print its area and perimeter on a single line separated by a space.

Input Format:
A single line containing two space-separated integers L and W.

Output Format:
Print Area and Perimeter separated by a space.

Constraints:
1 <= L, W <= 1000

Sample Input:
5 3

Sample Output:
15 16`,
    refCode: `import sys
parts = sys.stdin.read().split()
if len(parts) >= 2:
    l, w = int(parts[0]), int(parts[1])
    print(f"{l * w} {2 * (l + w)}")
`,
    correctStudentCode: `import sys
tokens = sys.stdin.read().split()
if len(tokens) >= 2:
    length = int(tokens[0])
    width = int(tokens[1])
    area = length * width
    perimeter = 2 * (length + width)
    print(f"{area} {perimeter}")
`,
    incorrectStudentCode: `import sys
tokens = sys.stdin.read().split()
if len(tokens) >= 2:
    print(f"{int(tokens[0]) * int(tokens[1])}") # Fails to print perimeter
`
  },
  {
    num: 2,
    category: "Conditional logic",
    lang: "javascript",
    title: "Quadrant Coordinates Identifier",
    statement: `Quadrant Coordinates Identifier

Given two non-zero integers X and Y representing a 2D Cartesian point, print the quadrant it lies in: Q1 (X>0, Y>0), Q2 (X<0, Y>0), Q3 (X<0, Y<0), or Q4 (X>0, Y<0).

Input Format:
A single line containing two space-separated integers X and Y.

Output Format:
Print Q1, Q2, Q3, or Q4.

Constraints:
-1000 <= X, Y <= 1000, X != 0, Y != 0

Sample Input:
12 -5

Sample Output:
Q4`,
    refCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
const tokens = raw.split(/\\s+/).map(Number);
if (tokens.length >= 2) {
    const [x, y] = tokens;
    if (x > 0 && y > 0) console.log("Q1");
    else if (x < 0 && y > 0) console.log("Q2");
    else if (x < 0 && y < 0) console.log("Q3");
    else console.log("Q4");
}
`,
    correctStudentCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
const parts = raw.split(/\\s+/).map(Number);
if (parts.length >= 2) {
    const x = parts[0];
    const y = parts[1];
    if (x > 0 && y > 0) console.log("Q1");
    else if (x < 0 && y > 0) console.log("Q2");
    else if (x < 0 && y < 0) console.log("Q3");
    else if (x > 0 && y < 0) console.log("Q4");
}
`,
    incorrectStudentCode: `console.log("Q1"); // Always prints Q1
`
  },
  {
    num: 3,
    category: "Loops",
    lang: "c",
    title: "Sum of Decimal Digits",
    statement: `Sum of Decimal Digits

Given a non-negative integer N, compute and print the sum of its decimal digits.

Input Format:
A single integer N.

Output Format:
Print single integer sum of digits.

Constraints:
0 <= N <= 10^9

Sample Input:
12345

Sample Output:
15`,
    refCode: `#include <stdio.h>
int main() {
    long long n;
    if (scanf("%lld", &n) == 1) {
        if (n < 0) n = -n;
        long long sum = 0;
        if (n == 0) sum = 0;
        while (n > 0) {
            sum += n % 10;
            n /= 10;
        }
        printf("%lld\\n", sum);
    }
    return 0;
}
`,
    correctStudentCode: `#include <stdio.h>
int main() {
    long long val;
    if (scanf("%lld", &val) == 1) {
        if (val < 0) val = -val;
        long long total = 0;
        do {
            total += val % 10;
            val /= 10;
        } while (val > 0);
        printf("%lld\\n", total);
    }
    return 0;
}
`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("0\\n"); // Always prints 0
    return 0;
}
`
  },
  {
    num: 4,
    category: "Number operations",
    lang: "java",
    title: "Count Trailing Zeroes in Factorial",
    statement: `Count Trailing Zeroes in Factorial

Given an integer N, compute the number of trailing zeroes in the decimal representation of N!.

Input Format:
A single integer N.

Output Format:
Print the count of trailing zeroes.

Constraints:
0 <= N <= 1000000

Sample Input:
25

Sample Output:
6`,
    refCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextLong()) {
            long n = sc.nextLong();
            long count = 0;
            while (n >= 5) {
                count += n / 5;
                n /= 5;
            }
            System.out.println(count);
        }
        sc.close();
    }
}
`,
    correctStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (scanner.hasNextLong()) {
            long num = scanner.nextLong();
            long zeroes = 0;
            for (long p = 5; p <= num && p > 0; p *= 5) {
                zeroes += num / p;
            }
            System.out.println(zeroes);
        }
        scanner.close();
    }
}
`,
    incorrectStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        System.out.println(0); // Fails on non-zero factorials
    }
}
`
  },
  {
    num: 5,
    category: "String processing",
    lang: "typescript",
    title: "Run Length String Compression",
    statement: `Run Length String Compression

Given a string S consisting of lowercase English letters, compress consecutive repeating characters into the character followed by its frequency count.

Input Format:
A single line string S.

Output Format:
Print the compressed string.

Constraints:
1 <= |S| <= 1000

Sample Input:
aaabbc

Sample Output:
a3b2c1`,
    refCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    let res: string = "";
    let i: number = 0;
    while (i < raw.length) {
        let count: number = 1;
        while (i + 1 < raw.length && raw[i] === raw[i + 1]) {
            count++;
            i++;
        }
        res += raw[i] + count.toString();
        i++;
    }
    console.log(res);
}
`,
    correctStudentCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    let ans: string = "";
    let len: number = raw.length;
    for (let idx = 0; idx < len; idx++) {
        let repeat: number = 1;
        while (idx + 1 < len && raw[idx] === raw[idx + 1]) {
            repeat++;
            idx++;
        }
        ans += raw[idx] + repeat;
    }
    console.log(ans);
}
`,
    incorrectStudentCode: `console.log("a1");
`
  },
  {
    num: 6,
    category: "Arrays",
    lang: "cpp",
    title: "Running Cumulative Prefix Sum",
    statement: `Running Cumulative Prefix Sum

Given an array of N integers, compute and print the running prefix sum array where output[i] = sum(nums[0] ... nums[i]).

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print N space-separated integers representing the running sum.

Constraints:
1 <= N <= 1000
-1000 <= elements <= 1000

Sample Input:
4
1 2 3 4

Sample Output:
1 3 6 10`,
    refCode: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    int n;
    if (cin >> n && n > 0) {
        long long run = 0;
        for (int i = 0; i < n; i++) {
            long long v;
            cin >> v;
            run += v;
            cout << (i == 0 ? "" : " ") << run;
        }
        cout << endl;
    }
    return 0;
}
`,
    correctStudentCode: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    int count;
    if (cin >> count && count > 0) {
        vector<long long> a(count);
        for (int i = 0; i < count; i++) cin >> a[i];
        long long cur = 0;
        for (size_t i = 0; i < a.size(); i++) {
            cur += a[i];
            cout << (i == 0 ? "" : " ") << cur;
        }
        cout << endl;
    }
    return 0;
}
`,
    incorrectStudentCode: `#include <iostream>
using namespace std;
int main() {
    int n;
    if (cin >> n) {
        for (int i = 0; i < n; i++) cout << (i == 0 ? "" : " ") << 0;
        cout << endl;
    }
    return 0;
}
`
  },
  {
    num: 7,
    category: "Matrices",
    lang: "python",
    title: "Matrix Row Sums",
    statement: `Matrix Row Sums

Given an R x C 2D matrix of integers, compute and print the sum of elements in each row on separate lines.

Input Format:
First line contains two integers R and C.
Next R lines each contain C space-separated integers.

Output Format:
Print R lines each containing the sum of the corresponding row.

Constraints:
1 <= R, C <= 10
-1000 <= elements <= 1000

Sample Input:
2 3
1 2 3
4 5 6

Sample Output:
6
15`,
    refCode: `import sys
lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
if lines:
    parts = lines[0].split()
    r, c = int(parts[0]), int(parts[1])
    for i in range(1, 1 + r):
        if i < len(lines):
            row = [int(x) for x in lines[i].split()]
            print(sum(row))
`,
    correctStudentCode: `import sys
raw = sys.stdin.read().split()
if raw:
    r, c = int(raw[0]), int(raw[1])
    idx = 2
    for _ in range(r):
        row_sum = 0
        for _ in range(c):
            if idx < len(raw):
                row_sum += int(raw[idx])
                idx += 1
        print(row_sum)
`,
    incorrectStudentCode: `print(0)
`
  },
  {
    num: 8,
    category: "Searching",
    lang: "javascript",
    title: "Search Element in Sorted Array",
    statement: `Search Element in Sorted Array

Given a sorted array of N integers and a target value K, find and print the 0-based index of K. If K is not present in the array, print -1.

Input Format:
Line 1: Two space-separated integers N and K.
Line 2: N space-separated integers in ascending order.

Output Format:
Print the 0-based index or -1.

Constraints:
1 <= N <= 1000

Sample Input:
5 7
1 3 5 7 9

Sample Output:
3`,
    refCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines = raw.split('\\n').map(l => l.trim()).filter(Boolean);
    const [n, k] = lines[0].split(/\\s+/).map(Number);
    const arr = lines.length > 1 ? lines[1].split(/\\s+/).map(Number) : [];
    let low = 0, high = arr.length - 1, ans = -1;
    while (low <= high) {
        const mid = (low + high) >> 1;
        if (arr[mid] === k) { ans = mid; break; }
        else if (arr[mid] < k) low = mid + 1;
        else high = mid - 1;
    }
    console.log(ans);
}
`,
    correctStudentCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines = raw.split('\\n').map(l => l.trim()).filter(Boolean);
    const [n, target] = lines[0].split(/\\s+/).map(Number);
    const items = lines.length > 1 ? lines[1].split(/\\s+/).map(Number) : [];
    let found = -1;
    for (let i = 0; i < items.length; i++) {
        if (items[i] === target) {
            found = i;
            break;
        }
    }
    console.log(found);
}
`,
    incorrectStudentCode: `console.log(999999);
`
  },
  {
    num: 9,
    category: "Sorting",
    lang: "typescript",
    title: "Sort Array by Parity",
    statement: `Sort Array by Parity

Given an array of N non-negative integers, sort the array so that all even integers appear before all odd integers, preserving original relative order among evens and odds.

Input Format:
Line 1: integer N
Line 2: N space-separated integers

Output Format:
Print space-separated integers with evens first.

Constraints:
1 <= N <= 1000

Sample Input:
4
3 1 2 4

Sample Output:
2 4 3 1`,
    refCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines: string[] = raw.split('\\n').map((l: string) => l.trim()).filter(Boolean);
    const n: number = parseInt(lines[0], 10);
    const nums: number[] = lines.length > 1 ? lines[1].split(/\\s+/).map(Number) : [];
    const evens: number[] = nums.filter(x => x % 2 === 0);
    const odds: number[] = nums.filter(x => x % 2 !== 0);
    console.log([...evens, ...odds].join(' '));
}
`,
    correctStudentCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const rows: string[] = raw.split('\\n').map((l: string) => l.trim()).filter(Boolean);
    const size: number = Number(rows[0]);
    const values: number[] = rows.length > 1 ? rows[1].split(/\\s+/).map(Number) : [];
    const e: number[] = [];
    const o: number[] = [];
    for (const v of values) {
        if (v % 2 === 0) e.push(v);
        else o.push(v);
    }
    console.log([...e, ...o].join(' '));
}
`,
    incorrectStudentCode: `// Intentionally incorrect: outputs in reverse order
const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
console.log(raw.split(/\\s+/).reverse().join(' '));
`
  },
  {
    num: 10,
    category: "Recursion",
    lang: "java",
    title: "Tower of Hanoi Minimum Moves",
    statement: `Tower of Hanoi Minimum Moves

Given an integer N representing the number of disks in the classic Tower of Hanoi puzzle, compute the minimum number of moves required to transfer all disks from peg A to peg C using recursive formula 2^N - 1.

Input Format:
Single integer N.

Output Format:
Single integer total moves.

Constraints:
1 <= N <= 30

Sample Input:
3

Sample Output:
7`,
    refCode: `import java.util.Scanner;
public class Main {
    static long hanoi(int n) {
        if (n <= 0) return 0;
        if (n == 1) return 1;
        return 2 * hanoi(n - 1) + 1;
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            System.out.println(hanoi(n));
        }
        sc.close();
    }
}
`,
    correctStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (scanner.hasNextInt()) {
            int disks = scanner.nextInt();
            if (disks <= 0) {
                System.out.println(0);
            } else {
                long ans = (1L << disks) - 1;
                System.out.println(ans);
            }
        }
        scanner.close();
    }
}
`,
    incorrectStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        System.out.println(-1);
    }
}
`
  },
  {
    num: 11,
    category: "Functions",
    lang: "c",
    title: "Modular Exponentiation Power",
    statement: `Modular Exponentiation Power

Given three integers B, E, and M, compute (B^E) mod M using an efficient logarithmic exponentiation function.

Input Format:
Three space-separated integers B E M.

Output Format:
Single integer result.

Constraints:
1 <= B, E <= 10^9, 2 <= M <= 10^9

Sample Input:
2 10 1000

Sample Output:
24`,
    refCode: `#include <stdio.h>
long long mod_exp(long long b, long long e, long long m) {
    long long res = 1;
    b %= m;
    while (e > 0) {
        if (e % 2 == 1) res = (res * b) % m;
        b = (b * b) % m;
        e /= 2;
    }
    return res;
}
int main() {
    long long b, e, m;
    if (scanf("%lld %lld %lld", &b, &e, &m) == 3) {
        printf("%lld\\n", mod_exp(b, e, m));
    }
    return 0;
}
`,
    correctStudentCode: `#include <stdio.h>
long long power_mod(long long base, long long exp, long long mod) {
    long long ans = 1;
    base = base % mod;
    while (exp > 0) {
        if (exp & 1) ans = (ans * base) % mod;
        base = (base * base) % mod;
        exp >>= 1;
    }
    return ans;
}
int main() {
    long long x, y, z;
    if (scanf("%lld %lld %lld", &x, &y, &z) == 3) {
        printf("%lld\\n", power_mod(x, y, z));
    }
    return 0;
}
`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("0\\n");
    return 0;
}
`
  },
  {
    num: 12,
    category: "Multiple test cases",
    lang: "cpp",
    title: "Batch Sum of Two Integers",
    statement: `Batch Sum of Two Integers

Process T independent test cases. Each test case consists of two space-separated integers A and B. For each test case, output their sum on a separate line.

Input Format:
First line contains integer T.
Next T lines each contain two integers A B.

Output Format:
T lines each containing the sum of A and B.

Constraints:
1 <= T <= 100
-1000 <= A, B <= 1000

Sample Input:
2
10 20
30 40

Sample Output:
30
70`,
    refCode: `#include <iostream>
using namespace std;
int main() {
    int t;
    if (cin >> t) {
        while (t--) {
            long long a, b;
            if (cin >> a >> b) {
                cout << (a + b) << endl;
            }
        }
    }
    return 0;
}
`,
    correctStudentCode: `#include <iostream>
using namespace std;
int main() {
    int cases;
    if (cin >> cases) {
        for (int i = 0; i < cases; i++) {
            long long x, y;
            cin >> x >> y;
            cout << (x + y) << endl;
        }
    }
    return 0;
}
`,
    incorrectStudentCode: `#include <iostream>
using namespace std;
int main() {
    int t;
    if (cin >> t) {
        while (t--) cout << 0 << endl;
    }
    return 0;
}
`
  },
  {
    num: 13,
    category: "Structures and records",
    lang: "typescript",
    title: "Sort Inventory Items by Quantity",
    statement: `Sort Inventory Items by Quantity

Given N inventory items with name and stock quantity, sort items in descending order of quantity. If two items have equal quantity, sort them alphabetically by item name in ascending order.

Input Format:
The first line contains integer N.
The next N lines each contain ItemName Quantity.

Output Format:
Print N lines, each containing ItemName Quantity.

Constraints:
1 <= N <= 100
0 <= Quantity <= 1000

Sample Input:
3
Pen 100
Notebook 250
Eraser 100

Sample Output:
Notebook 250
Eraser 100
Pen 100`,
    refCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines: string[] = raw.split('\\n').map((l: string) => l.trim()).filter(Boolean);
    const n: number = parseInt(lines[0], 10);
    const items: { name: string; qty: number }[] = [];
    for (let i = 1; i <= n && i < lines.length; i++) {
        const parts: string[] = lines[i].split(/\\s+/);
        if (parts.length >= 2) {
            items.push({ name: parts[0], qty: parseInt(parts[1], 10) });
        }
    }
    items.sort((a, b) => (b.qty - a.qty) || a.name.localeCompare(b.name));
    for (const item of items) {
        console.log(\`\${item.name} \${item.qty}\`);
    }
}
`,
    correctStudentCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines: string[] = raw.split('\\n').map((l: string) => l.trim()).filter(Boolean);
    const count: number = Number(lines[0]);
    const inventory: { name: string; qty: number }[] = [];
    for (let i = 1; i <= count && i < lines.length; i++) {
        const tokens: string[] = lines[i].split(/\\s+/);
        if (tokens.length >= 2) {
            inventory.push({ name: tokens[0], qty: Number(tokens[1]) });
        }
    }
    inventory.sort((x, y) => (y.qty - x.qty) || x.name.localeCompare(y.name));
    for (const e of inventory) {
        console.log(\`\${e.name} \${e.qty}\`);
    }
}
`,
    incorrectStudentCode: `console.log("undefined NaN");
`
  },
  {
    num: 14,
    category: "Stack and queue",
    lang: "c",
    title: "Next Greater Element on Right",
    statement: `Next Greater Element on Right

Given an array of N integers, find the next greater element for each element to its right. If no greater element exists to the right, output -1 for that element.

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
    refCode: `#include <stdio.h>
int main() {
    int n;
    if (scanf("%d", &n) == 1 && n > 0) {
        int a[2048];
        for (int i = 0; i < n; i++) scanf("%d", &a[i]);
        for (int i = 0; i < n; i++) {
            int next = -1;
            for (int j = i + 1; j < n; j++) {
                if (a[j] > a[i]) {
                    next = a[j];
                    break;
                }
            }
            printf("%d%s", next, i == n - 1 ? "" : " ");
        }
        printf("\\n");
    }
    return 0;
}
`,
    correctStudentCode: `#include <stdio.h>
int main() {
    int count;
    if (scanf("%d", &count) == 1 && count > 0) {
        int arr[2048];
        for (int k = 0; k < count; k++) scanf("%d", &arr[k]);
        for (int i = 0; i < count; i++) {
            int found = -1;
            for (int j = i + 1; j < count; j++) {
                if (arr[j] > arr[i]) {
                    found = arr[j];
                    break;
                }
            }
            printf("%d%s", found, i == count - 1 ? "" : " ");
        }
        printf("\\n");
    }
    return 0;
}
`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("-1\\n");
    return 0;
}
`
  },
  {
    num: 15,
    category: "Linked lists",
    lang: "python",
    title: "Middle Node of Singly Linked Sequence",
    statement: `Middle Node of Singly Linked Sequence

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
    refCode: `import sys
lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
if lines:
    parts = lines[0].split()
    n = int(parts[0])
    elements = lines[1].split() if len(lines) > 1 else []
    if elements:
        mid = len(elements) // 2
        print(elements[mid])
`,
    correctStudentCode: `import sys
raw = sys.stdin.read().split()
if raw:
    n = int(raw[0])
    vals = raw[1:]
    if vals:
        print(vals[len(vals) // 2])
`,
    incorrectStudentCode: `import sys
print(0)
`
  },
  {
    num: 16,
    category: "Trees",
    lang: "cpp",
    title: "Binary Tree Minimum and Maximum Values",
    statement: `Binary Tree Minimum and Maximum Values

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
    refCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    int n;
    if (cin >> n && n > 0) {
        vector<long long> v(n);
        for (int i = 0; i < n; i++) cin >> v[i];
        long long mn = *min_element(v.begin(), v.end());
        long long mx = *max_element(v.begin(), v.end());
        cout << mn << " " << mx << endl;
    }
    return 0;
}
`,
    correctStudentCode: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    int count;
    if (cin >> count && count > 0) {
        long long mn = 1e18, mx = -1e18;
        for (int i = 0; i < count; i++) {
            long long val;
            cin >> val;
            if (val < mn) mn = val;
            if (val > mx) mx = val;
        }
        cout << mn << " " << mx << endl;
    }
    return 0;
}
`,
    incorrectStudentCode: `#include <iostream>
using namespace std;
int main() {
    cout << "-999999 -999999" << endl;
    return 0;
}
`
  },
  {
    num: 17,
    category: "Graphs",
    lang: "java",
    title: "Count Isolated Vertices in Graph",
    statement: `Count Isolated Vertices in Graph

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
    refCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int v = sc.nextInt();
            int e = sc.nextInt();
            int[] deg = new int[v + 1];
            for (int i = 0; i < e; i++) {
                if (sc.hasNextInt()) {
                    int a = sc.nextInt();
                    int b = sc.nextInt();
                    if (a <= v) deg[a]++;
                    if (b <= v) deg[b]++;
                }
            }
            int isolated = 0;
            for (int i = 1; i <= v; i++) {
                if (deg[i] == 0) isolated++;
            }
            System.out.println(isolated);
        }
        sc.close();
    }
}
`,
    correctStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (scanner.hasNextInt()) {
            int totalV = scanner.nextInt();
            int totalE = scanner.nextInt();
            boolean[] hasEdge = new boolean[totalV + 1];
            for (int i = 0; i < totalE; i++) {
                if (scanner.hasNextInt()) {
                    int u = scanner.nextInt();
                    int v = scanner.nextInt();
                    if (u <= totalV) hasEdge[u] = true;
                    if (v <= totalV) hasEdge[v] = true;
                }
            }
            int ans = 0;
            for (int i = 1; i <= totalV; i++) {
                if (!hasEdge[i]) ans++;
            }
            System.out.println(ans);
        }
        scanner.close();
    }
}
`,
    incorrectStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        System.out.println(-999999);
    }
}
`
  },
  {
    num: 18,
    category: "Greedy algorithms",
    lang: "python",
    title: "Maximum Non-Overlapping Meeting Intervals",
    statement: `Maximum Non-Overlapping Meeting Intervals

Given N meetings with their start and end times, find the maximum number of mutually non-overlapping meetings that can be scheduled in a single room.

Input Format:
The first line contains integer N.
The next N lines each contain start and end times separated by a space.

Output Format:
Print the maximum count of non-overlapping meetings.

Constraints:
1 <= N <= 100

Sample Input:
3
1 3
2 5
4 7

Sample Output:
2`,
    refCode: `import sys
lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
if lines:
    n = int(lines[0].split()[0])
    intervals = []
    for i in range(1, 1 + n):
        if i < len(lines):
            p = lines[i].split()
            if len(p) >= 2:
                intervals.append((int(p[0]), int(p[1])))
    intervals.sort(key=lambda x: x[1])
    count = 0
    last_end = -float('inf')
    for s, e in intervals:
        if s >= last_end:
            count += 1
            last_end = e
    print(count)
`,
    correctStudentCode: `import sys
raw = sys.stdin.read().split()
if raw:
    n = int(raw[0])
    meets = []
    idx = 1
    for _ in range(n):
        if idx + 1 < len(raw):
            meets.append((int(raw[idx]), int(raw[idx + 1])))
            idx += 2
    meets.sort(key=lambda item: item[1])
    scheduled = 0
    cur_end = -1
    for st, en in meets:
        if st >= cur_end:
            scheduled += 1
            cur_end = en
    print(scheduled)
`,
    incorrectStudentCode: `print(-999999)
`
  },
  {
    num: 19,
    category: "Dynamic programming",
    lang: "cpp",
    title: "Minimum Cost Climbing Stairs",
    statement: `Minimum Cost Climbing Stairs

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
    refCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    int n;
    if (cin >> n) {
        vector<long long> c(n);
        for (int i = 0; i < n; i++) cin >> c[i];
        if (n <= 0) { cout << 0 << endl; return 0; }
        if (n == 1) { cout << c[0] << endl; return 0; }
        vector<long long> dp(n + 1, 0);
        for (int i = 2; i <= n; i++) {
            dp[i] = min(dp[i - 1] + c[i - 1], dp[i - 2] + c[i - 2]);
        }
        cout << dp[n] << endl;
    }
    return 0;
}
`,
    correctStudentCode: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    int count;
    if (cin >> count) {
        vector<long long> cost(count);
        for (int i = 0; i < count; i++) cin >> cost[i];
        if (count <= 0) { cout << 0 << endl; return 0; }
        if (count == 1) { cout << cost[0] << endl; return 0; }
        long long first = 0, second = 0;
        for (int i = 2; i <= count; i++) {
            long long cur = (first + cost[i - 2] < second + cost[i - 1]) ? (first + cost[i - 2]) : (second + cost[i - 1]);
            first = second;
            second = cur;
        }
        cout << second << endl;
    }
    return 0;
}
`,
    incorrectStudentCode: `#include <iostream>
using namespace std;
int main() {
    cout << -999999 << endl;
    return 0;
}
`
  },
  {
    num: 20,
    category: "SQL joins, grouping and subqueries",
    lang: "sql",
    title: "Customer Total Orders Inner Join",
    statement: `Customer Total Orders Inner Join

Given two SQLite tables customers and orders, join them on customer_id, compute the total order amount per customer, and print customer name and total sum for customers whose total exceeds 100.

Input Format:
SQLite query

Output Format:
Pipe-separated name and total

Sample Output:
Alice|250`,
    refCode: `CREATE TABLE IF NOT EXISTS customers (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, customer_id INTEGER, amount INTEGER);
DELETE FROM customers;
DELETE FROM orders;

INSERT INTO customers VALUES (1, 'Alice'), (2, 'Bob');
INSERT INTO orders VALUES (101, 1, 150), (102, 1, 100), (103, 2, 50);

SELECT c.name || '|' || SUM(o.amount)
FROM customers c
INNER JOIN orders o ON c.id = o.customer_id
GROUP BY c.id
HAVING SUM(o.amount) > 100;
`,
    correctStudentCode: `CREATE TABLE IF NOT EXISTS customers (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, customer_id INTEGER, amount INTEGER);
DELETE FROM customers;
DELETE FROM orders;

INSERT INTO customers VALUES (1, 'Alice'), (2, 'Bob');
INSERT INTO orders VALUES (101, 1, 150), (102, 1, 100), (103, 2, 50);

SELECT c.name || '|' || SUM(o.amount)
FROM customers c
INNER JOIN orders o ON c.id = o.customer_id
GROUP BY c.id
HAVING SUM(o.amount) > 100;
`,
    incorrectStudentCode: `CREATE TABLE IF NOT EXISTS customers (id INTEGER PRIMARY KEY, name TEXT);
SELECT 'Nobody|0';
`
  }
];

// -----------------------------------------------------------------------------
// MAIN AUDIT EXECUTION
// -----------------------------------------------------------------------------
async function runCategoryAudit() {
  console.log("================================================================================");
  console.log("    NILA TESTLAB AI — 20 CATEGORIES × 7 LANGUAGES ACCEPTANCE AUDIT");
  console.log("================================================================================");

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: "new",
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--window-size=1440,900'
    ]
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  page.setDefaultTimeout(60000);

  const report = {
    timestamp: new Date().toISOString(),
    total_categories_tested: CATEGORY_MATRIX.length,
    passed_categories: 0,
    failed_categories: 0,
    results: []
  };

  try {
    console.log("\n[STAGE 1] Navigating to Nila TestLab...");
    await page.goto("http://127.0.0.1:5173/#lab-exercise", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => window.__nila_app_context__ !== undefined, { timeout: 15000 });
    console.log("✓ Application Context Ready.\n");

    for (const item of CATEGORY_MATRIX) {
      console.log(`--------------------------------------------------------------------------------`);
      console.log(`>>> [CATEGORY ${item.num}/20] ${item.category.toUpperCase()} (Lang: ${item.lang.toUpperCase()})`);
      console.log(`    Problem: "${item.title}"`);
      console.log(`--------------------------------------------------------------------------------`);

      const cRes = {
        num: item.num,
        category: item.category,
        language: item.lang,
        title: item.title,
        analysis_ok: false,
        contract_type: null,
        cases_count: 0,
        inputs_valid: false,
        reference_clean: false,
        reference_time_ms: 0,
        outputs_approved: false,
        correct_student_passed: false,
        incorrect_student_failed: false,
        status: "PENDING"
      };

      // 1. Setup problem
      await page.evaluate((t) => {
        const ctx = window.__nila_app_context__;
        ctx.resetProblemState();
        ctx.setTitle(t.title);
        ctx.setStatement(t.statement);
        ctx.setSelectedLanguage(t.lang);
        ctx.setReferenceLanguage(t.lang);
        ctx.setReferenceCode(t.refCode);
      }, item);
      await new Promise(r => setTimeout(r, 400));

      // 2. Analyze
      const analysis = await page.evaluate(async (t) => {
        const ctx = window.__nila_app_context__;
        return await ctx.analyzeProblem({
          statement: t.statement,
          title: t.title,
          language: t.lang
        });
      }, item);

      await page.waitForFunction(() => {
        const ctx = window.__nila_app_context__;
        return ctx && !ctx.isAnalyzing && ctx.analysis !== null;
      }, { timeout: 15000 });

      cRes.analysis_ok = true;
      cRes.contract_type = analysis?.input_schema?.contract_type || "DETECTED";
      console.log(`    ✓ Analysis complete. Contract: ${cRes.contract_type}`);

      // 3. Generate 5 test cases
      await page.evaluate(async () => {
        const ctx = window.__nila_app_context__;
        ctx.setTargetCount(5);
        return await ctx.generateTests({ test_case_count: 5 });
      });

      await page.waitForFunction(() => {
        const ctx = window.__nila_app_context__;
        return ctx && !ctx.isGenerating && ctx.testCases && ctx.testCases.length >= 5;
      }, { timeout: 25000 });

      const cases = await page.evaluate(() => {
        const ctx = window.__nila_app_context__;
        return ctx.testCases.map(tc => ({
          id: tc.id,
          input: tc.input,
          validation_status: tc.validation_status
        }));
      });

      cRes.cases_count = cases.length;
      cRes.inputs_valid = cases.every(c => c.validation_status === 'VALID' || c.validation_status !== 'INVALID_INPUT');
      console.log(`    ✓ Generated ${cases.length} cases (All valid: ${cRes.inputs_valid})`);

      // 4. Execute Reference Solution
      const refRes = await page.evaluate(async (t) => {
        const ctx = window.__nila_app_context__;
        return await ctx.executeCustomReferenceSolution(t.lang, t.refCode, ctx.testCases);
      }, item);

      cRes.reference_time_ms = refRes?.duration_ms || 0;
      cRes.reference_clean = (refRes?.overall_status === 'SUCCESS') && (refRes?.results || []).every(r => r.status === 'SUCCESS' && r.proposed_output && !r.proposed_output.includes('undefined') && !r.proposed_output.includes('NaN'));
      console.log(`    ✓ Ref Execution: ${refRes?.overall_status} (Clean: ${cRes.reference_clean}) in ${cRes.reference_time_ms}ms`);

      // 5. Approve Reference Outputs
      await page.evaluate(() => {
        const ctx = window.__nila_app_context__;
        const approvedMap = {};
        (ctx.referenceResults?.results || []).forEach(r => {
          if (r.status === 'SUCCESS' && r.proposed_output) {
            approvedMap[r.id] = r.proposed_output;
          }
        });
        ctx.approveReferenceOutputs(approvedMap);
      });
      await new Promise(r => setTimeout(r, 400));

      const approvalState = await page.evaluate((t) => {
        const ctx = window.__nila_app_context__;
        const approved = ctx.getApprovedReferenceSolution(ctx.currentQuestionKey, t.lang);
        const verifiedCases = ctx.testCases.filter(tc => tc.expected_output && !tc.expected_output.startsWith('UNVERIFIED'));
        return {
          isApproved: approved?.status === 'APPROVED',
          verifiedCount: verifiedCases.length,
          totalCount: ctx.testCases.length
        };
      }, item);

      cRes.outputs_approved = (approvalState.isApproved && approvalState.verifiedCount === approvalState.totalCount);
      console.log(`    ✓ Outputs Approved: ${approvalState.verifiedCount}/${approvalState.totalCount} Verified`);

      // 6. Run Correct Student Code
      const correctEval = await page.evaluate(async (t) => {
        const ctx = window.__nila_app_context__;
        ctx.setSelectedLanguage(t.lang);
        return await ctx.runTestSuite(ctx.testCases, t.correctStudentCode);
      }, item);

      cRes.correct_student_passed = (correctEval?.overall_status === 'PASSED' || correctEval?.overall_status === 'PASS') && correctEval?.passed === correctEval?.total;
      console.log(`    ✓ Correct Student: ${correctEval?.passed}/${correctEval?.total} (${correctEval?.overall_status}) -> ${cRes.correct_student_passed ? 'PASS' : 'FAIL'}`);

      // 7. Run Incorrect Student Code
      const wrongEval = await page.evaluate(async (t) => {
        const ctx = window.__nila_app_context__;
        ctx.setSelectedLanguage(t.lang);
        return await ctx.runTestSuite(ctx.testCases, t.incorrectStudentCode);
      }, item);

      const wrongFailed = (wrongEval?.overall_status !== 'PASSED' && wrongEval?.overall_status !== 'PASS') || wrongEval?.passed < wrongEval?.total;
      cRes.incorrect_student_failed = wrongFailed;
      console.log(`    ✓ Failure Detection: Detected=${wrongFailed} (${wrongEval?.passed}/${wrongEval?.total} passed, status=${wrongEval?.overall_status})`);

      // Screenshot every 5th category or key stages
      if (item.num === 1 || item.num === 5 || item.num === 10 || item.num === 13 || item.num === 17 || item.num === 20) {
        await page.evaluate(() => window.__nila_app_context__.navigate('test-execution'));
        await new Promise(r => setTimeout(r, 400));
        await saveScreenshot(page, `cat_${item.num}_${item.category.replace(/[^a-zA-Z0-9]/g, '_')}.png`);
      }

      const passed = (
        cRes.analysis_ok &&
        cRes.inputs_valid &&
        cRes.reference_clean &&
        cRes.outputs_approved &&
        cRes.correct_student_passed &&
        cRes.incorrect_student_failed
      );

      cRes.status = passed ? "PASSED" : "FAILED";
      if (passed) report.passed_categories++;
      else report.failed_categories++;

      console.log(`  >>> CATEGORY VERDICT: ${cRes.status}\n`);
      report.results.push(cRes);

      // Save intermediate results after every completed category
      try {
        fs.writeFileSync("d:\\nila testlab\\category_coverage_results.json", JSON.stringify(report, null, 2));
        fs.writeFileSync(path.join(ARTIFACT_DIR, "category_coverage_results.json"), JSON.stringify(report, null, 2));
      } catch (saveErr) {
        console.error("    ⚠️ Intermediate save warning:", saveErr.message);
      }
    }

    report.overall_verdict = (report.passed_categories === report.total_categories_tested) ? "PASS" : "PARTIAL PASS";

    console.log("================================================================================");
    console.log(`FINAL CATEGORY AUDIT VERDICT: ${report.overall_verdict} (${report.passed_categories}/${report.total_categories_tested} CATEGORIES PASSED)`);
    console.log("================================================================================");

    fs.writeFileSync("d:\\nila testlab\\category_coverage_results.json", JSON.stringify(report, null, 2));
    fs.writeFileSync(path.join(ARTIFACT_DIR, "category_coverage_results.json"), JSON.stringify(report, null, 2));

  } catch (err) {
    console.error("FATAL AUDIT ERROR:", err);
    report.overall_verdict = "FAIL";
    report.error = err.message;
  } finally {
    await browser.close();
  }

  return report;
}

runCategoryAudit().then(r => {
  console.log("Category audit completed with exit code:", r.overall_verdict === "PASS" ? 0 : 1);
  process.exit(r.overall_verdict === "PASS" ? 0 : 1);
}).catch(e => {
  console.error("Runner failed:", e);
  process.exit(1);
});
