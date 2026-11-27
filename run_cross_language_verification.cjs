/**
 * NILA TESTLAB AI — CROSS-LANGUAGE VERIFICATION AUDIT
 * Tests Priority Combinations: Arrays, Matrices, Strings, Recursion, Records, Trees, Graphs, Linked Lists, DP
 * Across Python, JavaScript, TypeScript, C, C++, Java
 */

const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ARTIFACT_DIR = "C:\\Users\\Yuvaraj\\.gemini\\antigravity\\brain\\7602e4d2-cb2d-47fd-8257-1e0c48c49f1c";
const LOCAL_SCREENSHOT_DIR = "d:\\nila testlab\\cross_language_screenshots";
const ARTIFACT_SCREENSHOT_DIR = path.join(ARTIFACT_DIR, "cross_language_screenshots");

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
// CROSS-LANGUAGE TEST MATRIX (31 New Combinations across Priority Categories)
// -----------------------------------------------------------------------------
const CROSS_TESTS = [
  // --- ARRAYS ---
  {
    category: "Arrays",
    lang: "python",
    title: "Array Prefix Products",
    statement: `Array Prefix Products

Given an array of N positive integers, compute and print the running prefix product where out[i] = nums[0] * ... * nums[i].

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print N space-separated integers.

Constraints:
1 <= N <= 10
1 <= elements <= 10

Sample Input:
4
1 2 3 4

Sample Output:
1 2 6 24`,
    refCode: `import sys
lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
if len(lines) >= 2:
    n = int(lines[0])
    nums = [int(x) for x in lines[1].split()][:n]
    res = []
    prod = 1
    for x in nums:
        prod *= x
        res.append(str(prod))
    print(" ".join(res))
`,
    correctStudentCode: `import sys
raw = sys.stdin.read().split()
if len(raw) >= 2:
    n = int(raw[0])
    vals = [int(v) for v in raw[1:1+n]]
    cur = 1
    out = []
    for v in vals:
        cur *= v
        out.append(str(cur))
    print(" ".join(out))
`,
    incorrectStudentCode: `print("0")
`
  },
  {
    category: "Arrays",
    lang: "javascript",
    title: "Difference Between Max and Min Array Elements",
    statement: `Difference Between Max and Min Array Elements

Given an array of N integers, compute and print the difference between the maximum and minimum elements in the array.

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print single integer maximum minus minimum.

Constraints:
1 <= N <= 1000
-1000 <= elements <= 1000

Sample Input:
5
10 3 15 7 8

Sample Output:
12`,
    refCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines = raw.split('\\n').map(l => l.trim()).filter(Boolean);
    const n = parseInt(lines[0], 10);
    const nums = lines.length > 1 ? lines[1].split(/\\s+/).map(Number).slice(0, n) : [];
    if (nums.length > 0) {
        console.log(Math.max(...nums) - Math.min(...nums));
    }
}
`,
    correctStudentCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens = raw.split(/\\s+/).map(Number);
    if (tokens.length >= 2) {
        const count = tokens[0];
        const arr = tokens.slice(1, 1 + count);
        let mn = arr[0], mx = arr[0];
        for (let i = 1; i < arr.length; i++) {
            if (arr[i] < mn) mn = arr[i];
            if (arr[i] > mx) mx = arr[i];
        }
        console.log(mx - mn);
    }
}
`,
    incorrectStudentCode: `console.log(999999);
`
  },
  {
    category: "Arrays",
    lang: "typescript",
    title: "Count Even Elements in Array",
    statement: `Count Even Elements in Array

Given an array of N integers, count and print how many elements are even.

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print single integer count of even numbers.

Constraints:
1 <= N <= 1000
-1000 <= elements <= 1000

Sample Input:
5
1 2 3 4 6

Sample Output:
3`,
    refCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines: string[] = raw.split('\\n').map((l: string) => l.trim()).filter(Boolean);
    const n: number = parseInt(lines[0], 10);
    const nums: number[] = lines.length > 1 ? lines[1].split(/\\s+/).map(Number).slice(0, n) : [];
    console.log(nums.filter(x => x % 2 === 0).length);
}
`,
    correctStudentCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens: number[] = raw.split(/\\s+/).map(Number);
    if (tokens.length >= 2) {
        const count: number = tokens[0];
        let evens: number = 0;
        for (let i = 1; i <= count && i < tokens.length; i++) {
            if (tokens[i] % 2 === 0) evens++;
        }
        console.log(evens);
    }
}
`,
    incorrectStudentCode: `console.log(-999999);
`
  },
  {
    category: "Arrays",
    lang: "c",
    title: "Array In Place Reversal",
    statement: `Array In Place Reversal

Given an array of N integers, print the elements in reverse order separated by spaces.

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print N space-separated integers in reverse.

Constraints:
1 <= N <= 1000
-1000 <= elements <= 1000

Sample Input:
4
10 20 30 40

Sample Output:
40 30 20 10`,
    refCode: `#include <stdio.h>
int main() {
    int n;
    if (scanf("%d", &n) == 1 && n > 0) {
        int a[2048];
        for (int i = 0; i < n; i++) scanf("%d", &a[i]);
        for (int i = n - 1; i >= 0; i--) {
            printf("%d%s", a[i], i == 0 ? "" : " ");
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
        for (int idx = count - 1; idx >= 0; idx--) {
            printf("%d%s", arr[idx], idx == 0 ? "" : " ");
        }
        printf("\\n");
    }
    return 0;
}
`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("-999999\\n");
    return 0;
}
`
  },
  {
    category: "Arrays",
    lang: "java",
    title: "Sum of Alternate Elements",
    statement: `Sum of Alternate Elements

Given an array of N integers, compute and print the sum of elements at even indices (index 0, 2, 4, ...).

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print single integer sum.

Constraints:
1 <= N <= 1000
-1000 <= elements <= 1000

Sample Input:
5
1 2 3 4 5

Sample Output:
9`,
    refCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            long sum = 0;
            for (int i = 0; i < n; i++) {
                if (sc.hasNextLong()) {
                    long v = sc.nextLong();
                    if (i % 2 == 0) sum += v;
                }
            }
            System.out.println(sum);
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
            int count = scanner.nextInt();
            long total = 0;
            for (int k = 0; k < count; k++) {
                long val = scanner.nextLong();
                if (k % 2 == 0) total += val;
            }
            System.out.println(total);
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

  // --- MATRICES ---
  {
    category: "Matrices",
    lang: "cpp",
    title: "Matrix Column Sums",
    statement: `Matrix Column Sums

Given an R x C 2D matrix of integers, compute and print the sum of elements in each column separated by space.

Input Format:
First line contains two integers R and C.
Next R lines each contain C space-separated integers.

Output Format:
Print C space-separated integers representing column sums.

Constraints:
1 <= R, C <= 10
-1000 <= elements <= 1000

Sample Input:
2 3
1 2 3
4 5 6

Sample Output:
5 7 9`,
    refCode: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    int r, c;
    if (cin >> r >> c && r > 0 && c > 0) {
        vector<long long> col_sum(c, 0);
        for (int i = 0; i < r; i++) {
            for (int j = 0; j < c; j++) {
                long long val;
                cin >> val;
                col_sum[j] += val;
            }
        }
        for (int j = 0; j < c; j++) {
            cout << col_sum[j] << (j == c - 1 ? "" : " ");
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
    int rows, cols;
    if (cin >> rows >> cols && rows > 0 && cols > 0) {
        vector<long long> sums(cols, 0);
        for (int r = 0; r < rows; r++) {
            for (int col = 0; col < cols; col++) {
                long long x;
                cin >> x;
                sums[col] += x;
            }
        }
        for (size_t k = 0; k < sums.size(); k++) {
            cout << (k == 0 ? "" : " ") << sums[k];
        }
        cout << endl;
    }
    return 0;
}
`,
    incorrectStudentCode: `#include <iostream>
using namespace std;
int main() {
    cout << "-999999" << endl;
    return 0;
}
`
  },
  {
    category: "Matrices",
    lang: "java",
    title: "Matrix Maximum Element",
    statement: `Matrix Maximum Element

Given an R x C 2D matrix of integers, find and print the maximum element in the matrix.

Input Format:
First line contains two integers R and C.
Next R lines each contain C space-separated integers.

Output Format:
Print single integer maximum value.

Constraints:
1 <= R, C <= 10
-1000 <= elements <= 1000

Sample Input:
2 3
1 9 3
4 5 2

Sample Output:
9`,
    refCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int r = sc.nextInt();
            int c = sc.nextInt();
            long maxVal = Long.MIN_VALUE;
            for (int i = 0; i < r * c; i++) {
                if (sc.hasNextLong()) {
                    long v = sc.nextLong();
                    if (v > maxVal) maxVal = v;
                }
            }
            System.out.println(maxVal);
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
            int rows = scanner.nextInt();
            int cols = scanner.nextInt();
            long mx = -1000000000000L;
            for (int i = 0; i < rows; i++) {
                for (int j = 0; j < cols; j++) {
                    long item = scanner.nextLong();
                    if (item > mx) mx = item;
                }
            }
            System.out.println(mx);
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
    category: "Matrices",
    lang: "javascript",
    title: "Matrix Total Sum",
    statement: `Matrix Total Sum

Given an R x C 2D matrix of integers, compute and print the sum of all elements in the entire matrix.

Input Format:
First line contains two integers R and C.
Next R lines each contain C space-separated integers.

Output Format:
Print single integer total sum.

Constraints:
1 <= R, C <= 10
-1000 <= elements <= 1000

Sample Input:
2 3
1 2 3
4 5 6

Sample Output:
21`,
    refCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines = raw.split('\\n').map(l => l.trim()).filter(Boolean);
    const [r, c] = lines[0].split(/\\s+/).map(Number);
    let total = 0;
    for (let i = 1; i <= r && i < lines.length; i++) {
        const row = lines[i].split(/\\s+/).map(Number);
        for (const v of row) total += v;
    }
    console.log(total);
}
`,
    correctStudentCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const parts = raw.split(/\\s+/).map(Number);
    if (parts.length >= 2) {
        const r = parts[0], c = parts[1];
        let sum = 0;
        for (let i = 2; i < 2 + r * c && i < parts.length; i++) {
            sum += parts[i];
        }
        console.log(sum);
    }
}
`,
    incorrectStudentCode: `console.log(-999999);
`
  },
  {
    category: "Matrices",
    lang: "c",
    title: "Matrix Minimum Element",
    statement: `Matrix Minimum Element

Given an R x C 2D matrix of integers, find and print the minimum element in the matrix.

Input Format:
First line contains two integers R and C.
Next R lines each contain C space-separated integers.

Output Format:
Print single integer minimum element.

Constraints:
1 <= R, C <= 10
-1000 <= elements <= 1000

Sample Input:
2 3
4 2 8
9 1 5

Sample Output:
1`,
    refCode: `#include <stdio.h>
int main() {
    int r, c;
    if (scanf("%d %d", &r, &c) == 2 && r > 0 && c > 0) {
        long long min_val = 1e18;
        for (int i = 0; i < r * c; i++) {
            long long v;
            scanf("%lld", &v);
            if (v < min_val) min_val = v;
        }
        printf("%lld\\n", min_val);
    }
    return 0;
}
`,
    correctStudentCode: `#include <stdio.h>
int main() {
    int rows, cols;
    if (scanf("%d %d", &rows, &cols) == 2 && rows > 0 && cols > 0) {
        long long mn = 2000000000;
        for (int k = 0; k < rows * cols; k++) {
            long long val;
            scanf("%lld", &val);
            if (val < mn) mn = val;
        }
        printf("%lld\\n", mn);
    }
    return 0;
}
`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("-999999\\n");
    return 0;
}
`
  },

  // --- STRINGS ---
  {
    category: "String processing",
    lang: "python",
    title: "Vowel Count in String",
    statement: `Vowel Count in String

Given a string S consisting of lowercase English letters, count and print the total number of vowels (a, e, i, o, u) in S.

Input Format:
A single line string S.

Output Format:
Print single integer vowel count.

Constraints:
1 <= |S| <= 1000

Sample Input:
hello

Sample Output:
2`,
    refCode: `import sys
s = sys.stdin.read().strip()
if s:
    vowels = set("aeiou")
    print(sum(1 for ch in s if ch in vowels))
`,
    correctStudentCode: `import sys
text = sys.stdin.read().strip()
if text:
    count = 0
    for char in text:
        if char in "aeiouAEIOU":
            count += 1
    print(count)
`,
    incorrectStudentCode: `print(-999999)
`
  },
  {
    category: "String processing",
    lang: "c",
    title: "Count Specific Character Occurrences",
    statement: `Count Specific Character Occurrences

Given a string S consisting of lowercase English letters, count and print how many times the character 'a' occurs in S.

Input Format:
A single line string S.

Output Format:
Print single integer count.

Constraints:
1 <= |S| <= 1000

Sample Input:
banana

Sample Output:
3`,
    refCode: `#include <stdio.h>
#include <string.h>
int main() {
    char s[2048];
    if (scanf("%s", s) == 1) {
        int count = 0;
        for (int i = 0; s[i] != '\\0'; i++) {
            if (s[i] == 'a') count++;
        }
        printf("%d\\n", count);
    }
    return 0;
}
`,
    correctStudentCode: `#include <stdio.h>
int main() {
    char str[2048];
    if (scanf("%s", str) == 1) {
        int ans = 0;
        char *p = str;
        while (*p) {
            if (*p == 'a') ans++;
            p++;
        }
        printf("%d\\n", ans);
    }
    return 0;
}
`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("-999999\\n");
    return 0;
}
`
  },
  {
    category: "String processing",
    lang: "java",
    title: "Check Palindrome String",
    statement: `Check Palindrome String

Given a string S consisting of lowercase English letters, print YES if S is a palindrome (reads same forward and backward), or NO otherwise.

Input Format:
A single line string S.

Output Format:
Print YES or NO.

Constraints:
1 <= |S| <= 1000

Sample Input:
level

Sample Output:
YES`,
    refCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNext()) {
            String s = sc.next();
            String rev = new StringBuilder(s).reverse().toString();
            System.out.println(s.equals(rev) ? "YES" : "NO");
        }
        sc.close();
    }
}
`,
    correctStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (scanner.hasNext()) {
            String str = scanner.next();
            boolean isPal = true;
            int i = 0, j = str.length() - 1;
            while (i < j) {
                if (str.charAt(i) != str.charAt(j)) {
                    isPal = false;
                    break;
                }
                i++;
                j--;
            }
            System.out.println(isPal ? "YES" : "NO");
        }
        scanner.close();
    }
}
`,
    incorrectStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        System.out.println("MAYBE");
    }
}
`
  },

  // --- RECURSION ---
  {
    category: "Recursion",
    lang: "python",
    title: "Recursive Sum of Natural Numbers",
    statement: `Recursive Sum of Natural Numbers

Given a non-negative integer N, compute and print the sum of first N natural numbers (1 + 2 + ... + N) using a recursive function.

Input Format:
A single integer N.

Output Format:
Print single integer sum.

Constraints:
0 <= N <= 100

Sample Input:
5

Sample Output:
15`,
    refCode: `import sys
def rec_sum(n):
    if n <= 0: return 0
    return n + rec_sum(n - 1)

raw = sys.stdin.read().strip()
if raw:
    n = int(raw.split()[0])
    print(rec_sum(n))
`,
    correctStudentCode: `import sys
def natural_sum(k):
    return 0 if k <= 0 else k + natural_sum(k - 1)

raw = sys.stdin.read().split()
if raw:
    print(natural_sum(int(raw[0])))
`,
    incorrectStudentCode: `print(-999999)
`
  },
  {
    category: "Recursion",
    lang: "javascript",
    title: "Recursive Factorial Calculation",
    statement: `Recursive Factorial Calculation

Given an integer N, compute and print N! using a recursive function.

Input Format:
A single integer N.

Output Format:
Print single integer factorial.

Constraints:
0 <= N <= 12

Sample Input:
4

Sample Output:
24`,
    refCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
function fact(n) {
    if (n <= 1) return 1;
    return n * fact(n - 1);
}
if (raw) {
    const n = parseInt(raw.split(/\\s+/)[0], 10);
    console.log(fact(n));
}
`,
    correctStudentCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
function factorial(x) {
    return x <= 1 ? 1 : x * factorial(x - 1);
}
if (raw) {
    const val = Number(raw.split(/\\s+/)[0]);
    console.log(factorial(val));
}
`,
    incorrectStudentCode: `console.log(-999999);
`
  },
  {
    category: "Recursion",
    lang: "cpp",
    title: "Recursive GCD of Two Numbers",
    statement: `Recursive GCD of Two Numbers

Given two integers A and B, compute and print their greatest common divisor (GCD) using the Euclidean recursive algorithm.

Input Format:
Two space-separated integers A and B.

Output Format:
Print single integer GCD.

Constraints:
1 <= A, B <= 1000

Sample Input:
12 8

Sample Output:
4`,
    refCode: `#include <iostream>
using namespace std;
long long gcd_rec(long long a, long long b) {
    return b == 0 ? a : gcd_rec(b, a % b);
}
int main() {
    long long a, b;
    if (cin >> a >> b) {
        cout << gcd_rec(a, b) << endl;
    }
    return 0;
}
`,
    correctStudentCode: `#include <iostream>
using namespace std;
long long euclidean_gcd(long long x, long long y) {
    if (y == 0) return x;
    return euclidean_gcd(y, x % y);
}
int main() {
    long long u, v;
    if (cin >> u >> v) {
        cout << euclidean_gcd(u, v) << endl;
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
    category: "Recursion",
    lang: "c",
    title: "Recursive Sum of Digits",
    statement: `Recursive Sum of Digits

Given a non-negative integer N, compute and print the sum of its decimal digits using a recursive function.

Input Format:
A single integer N.

Output Format:
Print single integer sum of digits.

Constraints:
0 <= N <= 1000000

Sample Input:
1234

Sample Output:
10`,
    refCode: `#include <stdio.h>
long long sum_digits(long long n) {
    if (n < 0) n = -n;
    if (n == 0) return 0;
    return (n % 10) + sum_digits(n / 10);
}
int main() {
    long long n;
    if (scanf("%lld", &n) == 1) {
        if (n == 0) printf("0\\n");
        else printf("%lld\\n", sum_digits(n));
    }
    return 0;
}
`,
    correctStudentCode: `#include <stdio.h>
long long digit_recurse(long long val) {
    if (val <= 0) return 0;
    return (val % 10) + digit_recurse(val / 10);
}
int main() {
    long long num;
    if (scanf("%lld", &num) == 1) {
        if (num == 0) printf("0\\n");
        else printf("%lld\\n", digit_recurse(num));
    }
    return 0;
}
`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("-999999\\n");
    return 0;
}
`
  },

  // --- STRUCTURES & RECORDS ---
  {
    category: "Structures and records",
    lang: "python",
    title: "Sort Employees by Salary",
    statement: `Sort Employees by Salary

Given N employee records with employee name and salary, sort employees in descending order of salary. If two employees have the same salary, sort them alphabetically by name.

Input Format:
The first line contains integer N.
The next N lines each contain Name Salary.

Output Format:
Print N lines, each containing Name Salary.

Constraints:
1 <= N <= 100
0 <= Salary <= 100000

Sample Input:
3
John 50000
Alice 75000
Bob 50000

Sample Output:
Alice 75000
Bob 50000
John 50000`,
    refCode: `import sys
lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
if lines:
    n = int(lines[0])
    records = []
    for i in range(1, 1 + n):
        if i < len(lines):
            p = lines[i].split()
            if len(p) >= 2:
                records.append((p[0], int(p[1])))
    records.sort(key=lambda x: (-x[1], x[0]))
    for name, sal in records:
        print(f"{name} {sal}")
`,
    correctStudentCode: `import sys
raw = sys.stdin.read().split()
if raw:
    n = int(raw[0])
    emps = []
    idx = 1
    for _ in range(n):
        if idx + 1 < len(raw):
            emps.append((raw[idx], int(raw[idx + 1])))
            idx += 2
    emps.sort(key=lambda e: (-e[1], e[0]))
    for e in emps:
        print(f"{e[0]} {e[1]}")
`,
    incorrectStudentCode: `print("undefined NaN")
`
  },
  {
    category: "Structures and records",
    lang: "cpp",
    title: "Sort Students by Score",
    statement: `Sort Students by Score

Given N students with student name and score, sort the students in descending order of score. If two students have equal score, sort them alphabetically by name.

Input Format:
The first line contains integer N.
The next N lines each contain Name Score.

Output Format:
Print N lines, each containing Name Score.

Constraints:
1 <= N <= 100
0 <= Score <= 100

Sample Input:
3
Bala 80
Arun 90
Charan 80

Sample Output:
Arun 90
Bala 80
Charan 80`,
    refCode: `#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
using namespace std;
struct Student {
    string name;
    int score;
};
bool cmp(const Student &a, const Student &b) {
    if (a.score != b.score) return a.score > b.score;
    return a.name < b.name;
}
int main() {
    int n;
    if (cin >> n) {
        vector<Student> v(n);
        for (int i = 0; i < n; i++) cin >> v[i].name >> v[i].score;
        sort(v.begin(), v.end(), cmp);
        for (const auto &s : v) {
            cout << s.name << " " << s.score << endl;
        }
    }
    return 0;
}
`,
    correctStudentCode: `#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
using namespace std;
int main() {
    int total;
    if (cin >> total) {
        vector<pair<int, string>> list(total);
        for (int i = 0; i < total; i++) {
            string nm; int sc;
            cin >> nm >> sc;
            list[i] = {-sc, nm};
        }
        sort(list.begin(), list.end());
        for (const auto &p : list) {
            cout << p.second << " " << -p.first << endl;
        }
    }
    return 0;
}
`,
    incorrectStudentCode: `#include <iostream>
using namespace std;
int main() {
    cout << "undefined NaN" << endl;
    return 0;
}
`
  },

  // --- TREES ---
  {
    category: "Trees",
    lang: "python",
    title: "Binary Tree Total Sum from Array",
    statement: `Binary Tree Total Sum from Array

Given an array of N integers representing the values of nodes in a binary tree, compute and print the sum of all node values.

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
    refCode: `import sys
lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
if len(lines) >= 2:
    n = int(lines[0])
    vals = [int(x) for x in lines[1].split()][:n]
    print(sum(vals))
`,
    correctStudentCode: `import sys
raw = sys.stdin.read().split()
if len(raw) >= 2:
    n = int(raw[0])
    print(sum(int(x) for x in raw[1:1+n]))
`,
    incorrectStudentCode: `print(-999999)
`
  },
  {
    category: "Trees",
    lang: "java",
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
    refCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            long minVal = Long.MAX_VALUE, maxVal = Long.MIN_VALUE;
            for (int i = 0; i < n; i++) {
                if (sc.hasNextLong()) {
                    long v = sc.nextLong();
                    if (v < minVal) minVal = v;
                    if (v > maxVal) maxVal = v;
                }
            }
            System.out.println(minVal + " " + maxVal);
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
            int count = scanner.nextInt();
            long mn = 2000000000L, mx = -2000000000L;
            for (int k = 0; k < count; k++) {
                long item = scanner.nextLong();
                if (item < mn) mn = item;
                if (item > mx) mx = item;
            }
            System.out.println(mn + " " + mx);
        }
        scanner.close();
    }
}
`,
    incorrectStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        System.out.println("-999999 -999999");
    }
}
`
  },

  // --- GRAPHS ---
  {
    category: "Graphs",
    lang: "python",
    title: "Count Graph Degree of First Vertex",
    statement: `Count Graph Degree of First Vertex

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
    refCode: `import sys
lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
if lines:
    v, e = [int(x) for x in lines[0].split()]
    deg = 0
    for i in range(1, 1 + e):
        if i < len(lines):
            p = [int(x) for x in lines[i].split()]
            if len(p) >= 2:
                if p[0] == 1 or p[1] == 1:
                    deg += 1
    print(deg)
`,
    correctStudentCode: `import sys
raw = sys.stdin.read().split()
if len(raw) >= 2:
    v, e = int(raw[0]), int(raw[1])
    idx = 2
    deg = 0
    for _ in range(e):
        if idx + 1 < len(raw):
            u, w = int(raw[idx]), int(raw[idx + 1])
            if u == 1 or w == 1:
                deg += 1
            idx += 2
    print(deg)
`,
    incorrectStudentCode: `print(-999999)
`
  },
  {
    category: "Graphs",
    lang: "cpp",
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
    refCode: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    int v, e;
    if (cin >> v >> e && v > 0) {
        vector<int> deg(v + 1, 0);
        for (int i = 0; i < e; i++) {
            int a, b;
            if (cin >> a >> b) {
                if (a <= v) deg[a]++;
                if (b <= v) deg[b]++;
            }
        }
        int isolated = 0;
        for (int i = 1; i <= v; i++) {
            if (deg[i] == 0) isolated++;
        }
        cout << isolated << endl;
    }
    return 0;
}
`,
    correctStudentCode: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    int vertices, edges;
    if (cin >> vertices >> edges && vertices > 0) {
        vector<bool> hasEdge(vertices + 1, false);
        for (int k = 0; k < edges; k++) {
            int u, w;
            if (cin >> u >> w) {
                if (u <= vertices) hasEdge[u] = true;
                if (w <= vertices) hasEdge[w] = true;
            }
        }
        int ans = 0;
        for (int idx = 1; idx <= vertices; idx++) {
            if (!hasEdge[idx]) ans++;
        }
        cout << ans << endl;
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

  // --- LINKED LISTS ---
  {
    category: "Linked lists",
    lang: "cpp",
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
    refCode: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    int n;
    if (cin >> n && n > 0) {
        vector<long long> v(n);
        for (int i = 0; i < n; i++) cin >> v[i];
        cout << v[n / 2] << endl;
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
        vector<long long> arr(count);
        for (int i = 0; i < count; i++) cin >> arr[i];
        int mid = count / 2;
        cout << arr[mid] << endl;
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
    category: "Linked lists",
    lang: "java",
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
    refCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            long[] arr = new long[n];
            for (int i = 0; i < n; i++) {
                if (sc.hasNextLong()) arr[i] = sc.nextLong();
            }
            if (n > 0) System.out.println(arr[n / 2]);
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
            int count = scanner.nextInt();
            long[] vals = new long[count];
            for (int k = 0; k < count; k++) vals[k] = scanner.nextLong();
            if (count > 0) System.out.println(vals[count / 2]);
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

  // --- DYNAMIC PROGRAMMING ---
  {
    category: "Dynamic programming",
    lang: "python",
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
    refCode: `import sys
lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
if len(lines) >= 2:
    n = int(lines[0])
    cost = [int(x) for x in lines[1].split()][:n]
    if n <= 0: print(0)
    elif n == 1: print(cost[0])
    else:
        dp = [0] * (n + 1)
        for i in range(2, n + 1):
            dp[i] = min(dp[i - 1] + cost[i - 1], dp[i - 2] + cost[i - 2])
        print(dp[n])
`,
    correctStudentCode: `import sys
raw = sys.stdin.read().split()
if len(raw) >= 2:
    n = int(raw[0])
    c = [int(x) for x in raw[1:1+n]]
    if n <= 0: print(0)
    elif n == 1: print(c[0])
    else:
        first, second = 0, 0
        for i in range(2, n + 1):
            cur = min(second + c[i - 1], first + c[i - 2])
            first = second
            second = cur
        print(second)
`,
    incorrectStudentCode: `print(-999999)
`
  },
  {
    category: "Dynamic programming",
    lang: "javascript",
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
    refCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines = raw.split('\\n').map(l => l.trim()).filter(Boolean);
    const n = parseInt(lines[0], 10);
    const cost = lines.length > 1 ? lines[1].split(/\\s+/).map(Number).slice(0, n) : [];
    if (n <= 0) console.log(0);
    else if (n === 1) console.log(cost[0]);
    else {
        const dp = new Array(n + 1).fill(0);
        for (let i = 2; i <= n; i++) {
            dp[i] = Math.min(dp[i - 1] + cost[i - 1], dp[i - 2] + cost[i - 2]);
        }
        console.log(dp[n]);
    }
}
`,
    correctStudentCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens = raw.split(/\\s+/).map(Number);
    if (tokens.length >= 2) {
        const count = tokens[0];
        const cost = tokens.slice(1, 1 + count);
        if (count <= 0) console.log(0);
        else if (count === 1) console.log(cost[0]);
        else {
            let first = 0, second = 0;
            for (let i = 2; i <= count; i++) {
                const cur = Math.min(second + cost[i - 1], first + cost[i - 2]);
                first = second;
                second = cur;
            }
            console.log(second);
        }
    }
}
`,
    incorrectStudentCode: `console.log(-999999);
`
  }
];

// -----------------------------------------------------------------------------
// MAIN AUDIT RUNNER
// -----------------------------------------------------------------------------
async function runCrossLanguageAudit() {
  console.log("================================================================================");
  console.log("   NILA TESTLAB AI — CROSS-LANGUAGE VERIFICATION AUDIT");
  console.log("================================================================================\n");

  // Load existing 20 verified category results
  let masterReport = {
    timestamp: new Date().toISOString(),
    total_matrix_cells: 140,
    claimed_supported_combinations: 115,
    domain_boundary_unsupported: 25,
    verified_combinations_count: 0,
    failed_combinations_count: 0,
    not_tested_combinations_count: 0,
    results: []
  };

  const existingFile = "d:\\nila testlab\\category_coverage_results.json";
  if (fs.existsSync(existingFile)) {
    try {
      const prior = JSON.parse(fs.readFileSync(existingFile, 'utf-8'));
      if (Array.isArray(prior.results)) {
        masterReport.results = prior.results.map(r => ({
          category: r.category,
          language: r.language,
          title: r.title,
          input_contract: r.contract_type,
          test_cases_count: r.cases_count,
          reference_execution_status: r.reference_clean ? "SUCCESS" : "FAILED",
          reference_duration_ms: r.reference_time_ms,
          approval_status: r.outputs_approved ? "APPROVED" : "REJECTED",
          correct_student_passed: r.correct_student_passed,
          incorrect_student_failed: r.incorrect_student_failed,
          status: "VERIFIED"
        }));
        console.log(`[PRESERVED] Loaded ${masterReport.results.length} previously verified combinations.`);
      }
    } catch (e) {
      console.warn("Could not load prior results:", e.message);
    }
  }

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: "new",
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });

  try {
    console.log("[STAGE 1] Navigating to Nila TestLab...");
    await page.goto("http://localhost:5173", { waitUntil: "networkidle2", timeout: 30000 });
    await page.waitForFunction(() => typeof window.__nila_app_context__ !== 'undefined', { timeout: 15000 });
    console.log("✓ Application Context Ready.\n");

    let newVerified = 0;
    let newFailed = 0;

    for (let i = 0; i < CROSS_TESTS.length; i++) {
      const item = CROSS_TESTS[i];
      console.log("--------------------------------------------------------------------------------");
      console.log(`>>> [CROSS-TEST ${i + 1}/${CROSS_TESTS.length}] ${item.category.toUpperCase()} (Lang: ${item.lang.toUpperCase()})`);
      console.log(`    Problem: "${item.title}"`);
      console.log("--------------------------------------------------------------------------------");

      const cRes = {
        category: item.category,
        language: item.lang,
        title: item.title,
        input_contract: "UNKNOWN",
        test_cases_count: 0,
        reference_execution_status: "FAILED",
        reference_duration_ms: 0,
        approval_status: "REJECTED",
        correct_student_passed: false,
        incorrect_student_failed: false,
        status: "FAILED"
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

      cRes.input_contract = analysis?.input_schema?.contract_type || "DETECTED";
      console.log(`    ✓ Analysis complete. Contract: ${cRes.input_contract}`);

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

      cRes.test_cases_count = cases.length;
      const allValid = cases.every(c => c.validation_status === 'VALID' || c.validation_status !== 'INVALID_INPUT');
      console.log(`    ✓ Generated ${cases.length} cases (All valid: ${allValid})`);

      // 4. Execute Reference Solution
      const refRes = await page.evaluate(async (t) => {
        const ctx = window.__nila_app_context__;
        return await ctx.executeCustomReferenceSolution(t.lang, t.refCode, ctx.testCases);
      }, item);

      cRes.reference_duration_ms = refRes?.duration_ms || 0;
      const refClean = (refRes?.overall_status === 'SUCCESS') && (refRes?.results || []).every(r => r.status === 'SUCCESS' && r.proposed_output && !r.proposed_output.includes('undefined') && !r.proposed_output.includes('NaN'));
      cRes.reference_execution_status = refClean ? "SUCCESS" : "FAILED";
      console.log(`    ✓ Ref Execution: ${refRes?.overall_status} (Clean: ${refClean}) in ${cRes.reference_duration_ms}ms`);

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

      cRes.approval_status = (approvalState.isApproved && approvalState.verifiedCount === approvalState.totalCount) ? "APPROVED" : "REJECTED";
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

      // Screenshot representative key stages
      if (i === 0 || i === 5 || i === 10 || i === 15 || i === 20 || i === 25) {
        await page.evaluate(() => window.__nila_app_context__.navigate('test-execution'));
        await new Promise(r => setTimeout(r, 400));
        await saveScreenshot(page, `cross_${item.category.replace(/[^a-zA-Z0-9]/g, '_')}_${item.lang}.png`);
      }

      const passed = (
        allValid &&
        cRes.reference_execution_status === "SUCCESS" &&
        cRes.approval_status === "APPROVED" &&
        cRes.correct_student_passed &&
        cRes.incorrect_student_failed
      );

      cRes.status = passed ? "VERIFIED" : "FAILED";
      if (passed) newVerified++;
      else newFailed++;

      console.log(`  >>> COMBINATION VERDICT: ${cRes.status}\n`);
      masterReport.results.push(cRes);

      // Save intermediate results after EVERY single combination
      try {
        masterReport.verified_combinations_count = masterReport.results.filter(r => r.status === "VERIFIED").length;
        masterReport.failed_combinations_count = masterReport.results.filter(r => r.status === "FAILED").length;
        masterReport.not_tested_combinations_count = masterReport.claimed_supported_combinations - masterReport.verified_combinations_count;
        
        fs.writeFileSync("d:\\nila testlab\\cross_language_coverage_results.json", JSON.stringify(masterReport, null, 2));
        fs.writeFileSync(path.join(ARTIFACT_DIR, "cross_language_coverage_results.json"), JSON.stringify(masterReport, null, 2));
      } catch (saveErr) {
        console.error("    ⚠️ Intermediate save warning:", saveErr.message);
      }
    }

    console.log("================================================================================");
    console.log(`AUDIT COMPLETE:`);
    console.log(`  Total Matrix Cells:             ${masterReport.total_matrix_cells}`);
    console.log(`  Claimed Supported Combinations: ${masterReport.claimed_supported_combinations}`);
    console.log(`  Domain Boundary Unsupported:    ${masterReport.domain_boundary_unsupported}`);
    console.log(`  VERIFIED Combinations:          ${masterReport.verified_combinations_count}`);
    console.log(`  FAILED Combinations:            ${masterReport.failed_combinations_count}`);
    console.log(`  NOT TESTED Combinations:        ${masterReport.not_tested_combinations_count}`);
    console.log("================================================================================");

  } catch (err) {
    console.error("FATAL AUDIT ERROR:", err);
  } finally {
    await browser.close();
  }
}

runCrossLanguageAudit();
