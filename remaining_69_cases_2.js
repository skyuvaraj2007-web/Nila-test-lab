module.exports = [
  // 31. Sorting x c
  {
    category: "Sorting",
    lang: "c",
    title: "Sort Array Ascending in C",
    statement: `Sort Array Ascending in C

Given an array of N integers, sort them in non-decreasing order and print them separated by spaces.

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print N space-separated integers in ascending order.

Constraints:
1 <= N <= 1000
-1000 <= elements <= 1000

Sample Input:
4
5 2 8 1

Sample Output:
1 2 5 8`,
    refCode: `#include <stdio.h>
int main() {
    int n;
    if (scanf("%d", &n) == 1 && n > 0) {
        long long a[2048];
        for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                if (a[j] < a[i]) { long long t = a[i]; a[i] = a[j]; a[j] = t; }
            }
        }
        for (int i = 0; i < n; i++) printf("%lld%s", a[i], i == n - 1 ? "" : " ");
        printf("\\n");
    }
    return 0;
}`,
    correctStudentCode: `#include <stdio.h>
#include <stdlib.h>
int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a;
    long long y = *(const long long *)b;
    return (x > y) - (x < y);
}
int main() {
    int count;
    if (scanf("%d", &count) == 1 && count > 0) {
        long long arr[2048];
        for (int i = 0; i < count; i++) scanf("%lld", &arr[i]);
        qsort(arr, count, sizeof(long long), cmp);
        for (int i = 0; i < count; i++) printf("%lld%s", arr[i], i == count - 1 ? "" : " ");
        printf("\\n");
    }
    return 0;
}`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("-999999\\n");
    return 0;
}`
  },
  // 32. Sorting x cpp
  {
    category: "Sorting",
    lang: "cpp",
    title: "Sort Array Descending in C++",
    statement: `Sort Array Descending in C++

Given an array of N integers, sort them in non-increasing (descending) order and print them separated by spaces.

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print N space-separated integers in descending order.

Constraints:
1 <= N <= 1000
-1000 <= elements <= 1000

Sample Input:
4
5 2 8 1

Sample Output:
8 5 2 1`,
    refCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    int n;
    if (cin >> n && n > 0) {
        vector<long long> a(n);
        for (int i = 0; i < n; i++) cin >> a[i];
        sort(a.rbegin(), a.rend());
        for (int i = 0; i < n; i++) cout << a[i] << (i == n - 1 ? "" : " ");
        cout << endl;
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
        sort(v.begin(), v.end(), greater<long long>());
        for (size_t i = 0; i < v.size(); i++) cout << (i == 0 ? "" : " ") << v[i];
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
  // 33. Sorting x java
  {
    category: "Sorting",
    lang: "java",
    title: "Sort Array Ascending in Java",
    statement: `Sort Array Ascending in Java

Given an array of N integers, sort the elements in ascending order and print them separated by spaces.

Input Format:
First line contains integer N.
Second line contains N space-separated integers.

Output Format:
Print N space-separated integers in ascending order.

Constraints:
1 <= N <= 1000
-1000 <= elements <= 1000

Sample Input:
4
5 2 8 1

Sample Output:
1 2 5 8`,
    refCode: `import java.util.Scanner;
import java.util.Arrays;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            long[] a = new long[n];
            for (int i = 0; i < n; i++) a[i] = sc.nextLong();
            Arrays.sort(a);
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < n; i++) {
                if (i > 0) sb.append(" ");
                sb.append(a[i]);
            }
            System.out.println(sb.toString());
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
            for (int i = 0; i < count; i++) {
                for (int j = i + 1; j < count; j++) {
                    if (arr[j] < arr[i]) { long t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
                }
            }
            for (int i = 0; i < count; i++) System.out.print((i == 0 ? "" : " ") + arr[i]);
            System.out.println();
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
  // 34. Recursion x typescript
  {
    category: "Recursion",
    lang: "typescript",
    title: "Recursive Sum of Squares",
    statement: `Recursive Sum of Squares

Given a positive integer N, compute and print 1^2 + 2^2 + ... + N^2 using a recursive function.

Input Format:
Single integer N.

Output Format:
Print single integer sum of squares.

Constraints:
1 <= N <= 30

Sample Input:
3

Sample Output:
14`,
    refCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
function sumSq(n: number): number {
    if (n <= 0) return 0;
    return n * n + sumSq(n - 1);
}
if (raw) {
    const n: number = parseInt(raw.split(/\\s+/)[0], 10);
    console.log(sumSq(n));
}`,
    correctStudentCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
function rec(k: number): number {
    return k <= 0 ? 0 : k * k + rec(k - 1);
}
if (raw) {
    const val: number = Number(raw.split(/\\s+/)[0]);
    console.log(rec(val));
}`,
    incorrectStudentCode: `console.log(-999999);`
  },
  // 35. Functions x python
  {
    category: "Functions",
    lang: "python",
    title: "Modular Addition and Multiplication Function",
    statement: `Modular Addition and Multiplication Function

Given three integers A, B, and M, write a function to compute and print ((A + B) % M) and ((A * B) % M) separated by a space.

Input Format:
Three space-separated integers A B M.

Output Format:
Print two space-separated integers.

Constraints:
1 <= A, B, M <= 10000

Sample Input:
10 20 7

Sample Output:
2 4`,
    refCode: `import sys
def mod_ops(a, b, m):
    return (a + b) % m, (a * b) % m

parts = sys.stdin.read().split()
if len(parts) >= 3:
    a, b, m = int(parts[0]), int(parts[1]), int(parts[2])
    s, p = mod_ops(a, b, m)
    print(f"{s} {p}")`,
    correctStudentCode: `import sys
def calc(x, y, mod):
    return ((x % mod + y % mod) % mod, ((x % mod) * (y % mod)) % mod)

tokens = sys.stdin.read().split()
if len(tokens) >= 3:
    r1, r2 = calc(int(tokens[0]), int(tokens[1]), int(tokens[2]))
    print(r1, r2)`,
    incorrectStudentCode: `print("-1 -1")`
  },
  // 36. Functions x javascript
  {
    category: "Functions",
    lang: "javascript",
    title: "Digital Root Helper Function",
    statement: `Digital Root Helper Function

Given a non-negative integer N, implement a helper function to repeatedly sum its decimal digits until a single digit remains, and print that single digit.

Input Format:
Single integer N.

Output Format:
Print single digit digital root.

Constraints:
0 <= N <= 1000000

Sample Input:
9875

Sample Output:
2`,
    refCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
function digitalRoot(n) {
    n = Math.abs(n);
    while (n >= 10) {
        let s = 0;
        while (n > 0) { s += n % 10; n = Math.floor(n / 10); }
        n = s;
    }
    return n;
}
if (raw) {
    console.log(digitalRoot(parseInt(raw.split(/\\s+/)[0], 10)));
}`,
    correctStudentCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
function root(x) {
    x = Math.abs(x);
    if (x === 0) return 0;
    return 1 + ((x - 1) % 9);
}
if (raw) {
    console.log(root(Number(raw.split(/\\s+/)[0])));
}`,
    incorrectStudentCode: `console.log(-1);`
  },
  // 37. Functions x typescript
  {
    category: "Functions",
    lang: "typescript",
    title: "Hypotenuse Squared Function",
    statement: `Hypotenuse Squared Function

Given two positive integers A and B, write a function to compute and print A^2 + B^2.

Input Format:
Two space-separated integers A and B.

Output Format:
Print single integer A^2 + B^2.

Constraints:
1 <= A, B <= 1000

Sample Input:
5 12

Sample Output:
169`,
    refCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
function hypSq(a: number, b: number): number {
    return a * a + b * b;
}
const parts: number[] = raw.split(/\\s+/).map(Number);
if (parts.length >= 2) {
    console.log(hypSq(parts[0], parts[1]));
}`,
    correctStudentCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
const compute = (x: number, y: number): number => x * x + y * y;
const nums: number[] = raw.split(/\\s+/).map(Number);
if (nums.length >= 2) console.log(compute(nums[0], nums[1]));`,
    incorrectStudentCode: `console.log(-999);`
  },
  // 38. Functions x cpp
  {
    category: "Functions",
    lang: "cpp",
    title: "Power Function Evaluation",
    statement: `Power Function Evaluation

Given three integers B, E, and M, implement a modular exponentiation function to compute (B^E) mod M.

Input Format:
Three space-separated integers B E M.

Output Format:
Print single integer result.

Constraints:
1 <= B, E <= 1000000
2 <= M <= 1000000

Sample Input:
2 10 1000

Sample Output:
24`,
    refCode: `#include <iostream>
using namespace std;
long long mod_pow(long long b, long long e, long long m) {
    long long res = 1;
    b %= m;
    while (e > 0) {
        if (e & 1) res = (res * b) % m;
        b = (b * b) % m;
        e >>= 1;
    }
    return res;
}
int main() {
    long long b, e, m;
    if (cin >> b >> e >> m) cout << mod_pow(b, e, m) << endl;
    return 0;
}`,
    correctStudentCode: `#include <iostream>
using namespace std;
long long fast_exp(long long base, long long exp, long long mod) {
    long long ans = 1 % mod;
    base %= mod;
    while (exp > 0) {
        if (exp % 2 == 1) ans = (ans * base) % mod;
        base = (base * base) % mod;
        exp /= 2;
    }
    return ans;
}
int main() {
    long long x, y, z;
    if (cin >> x >> y >> z) cout << fast_exp(x, y, z) << endl;
    return 0;
}`,
    incorrectStudentCode: `#include <iostream>
using namespace std;
int main() {
    cout << -1 << endl;
    return 0;
}`
  },
  // 39. Functions x java
  {
    category: "Functions",
    lang: "java",
    title: "LCM Helper Method",
    statement: `LCM Helper Method

Given two positive integers A and B, write helper methods for GCD and LCM to compute and print LCM(A, B).

Input Format:
Two space-separated integers A and B.

Output Format:
Print single integer LCM.

Constraints:
1 <= A, B <= 10000

Sample Input:
15 20

Sample Output:
60`,
    refCode: `import java.util.Scanner;
public class Main {
    static long gcd(long a, long b) {
        return b == 0 ? a : gcd(b, a % b);
    }
    static long lcm(long a, long b) {
        return (a / gcd(a, b)) * b;
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextLong()) {
            long a = sc.nextLong(), b = sc.nextLong();
            System.out.println(lcm(a, b));
        }
        sc.close();
    }
}`,
    correctStudentCode: `import java.util.Scanner;
public class Main {
    static long getGcd(long x, long y) {
        while (y != 0) { long t = y; y = x % y; x = t; }
        return x;
    }
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (scanner.hasNextLong()) {
            long u = scanner.nextLong(), v = scanner.nextLong();
            System.out.println((u * v) / getGcd(u, v));
        }
        scanner.close();
    }
}`,
    incorrectStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        System.out.println(-1);
    }
}`
  },
  // 40. Multiple test cases x python
  {
    category: "Multiple test cases",
    lang: "python",
    title: "Batch Absolute Difference",
    statement: `Batch Absolute Difference

Process T independent test cases. Each test case consists of two space-separated integers A and B. For each test case, output |A - B| on a separate line.

Input Format:
First line contains integer T.
Next T lines each contain two integers A B.

Output Format:
T lines each containing |A - B|.

Constraints:
1 <= T <= 100
-1000 <= A, B <= 1000

Sample Input:
2
10 25
30 12

Sample Output:
15
18`,
    refCode: `import sys
lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
if lines:
    t = int(lines[0])
    for i in range(1, 1 + t):
        if i < len(lines):
            a, b = [int(x) for x in lines[i].split()]
            print(abs(a - b))`,
    correctStudentCode: `import sys
raw = sys.stdin.read().split()
if raw:
    t = int(raw[0])
    idx = 1
    for _ in range(t):
        if idx + 1 < len(raw):
            x, y = int(raw[idx]), int(raw[idx + 1])
            print(x - y if x >= y else y - x)
            idx += 2`,
    incorrectStudentCode: `print(-999)`
  },
  // 41. Multiple test cases x javascript
  {
    category: "Multiple test cases",
    lang: "javascript",
    title: "Batch Product of Pairs",
    statement: `Batch Product of Pairs

Process T independent test cases. Each test case consists of two space-separated integers A and B. For each test case, output A * B on a separate line.

Input Format:
First line contains integer T.
Next T lines each contain two integers A B.

Output Format:
T lines each containing A * B.

Constraints:
1 <= T <= 100
-1000 <= A, B <= 1000

Sample Input:
2
3 4
-5 6

Sample Output:
12
-30`,
    refCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines = raw.split('\\n').map(l => l.trim()).filter(Boolean);
    const t = parseInt(lines[0], 10);
    for (let i = 1; i <= t && i < lines.length; i++) {
        const [a, b] = lines[i].split(/\\s+/).map(Number);
        console.log(a * b);
    }
}`,
    correctStudentCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const nums = raw.split(/\\s+/).map(Number);
    const t = nums[0];
    let idx = 1;
    for (let i = 0; i < t && idx + 1 < nums.length; i++) {
        console.log(nums[idx] * nums[idx + 1]);
        idx += 2;
    }
}`,
    incorrectStudentCode: `console.log(-999999);`
  },
  // 42. Multiple test cases x typescript
  {
    category: "Multiple test cases",
    lang: "typescript",
    title: "Batch Maximum of Pairs",
    statement: `Batch Maximum of Pairs

Process T independent test cases. Each test case consists of two space-separated integers A and B. For each test case, output max(A, B) on a separate line.

Input Format:
First line contains integer T.
Next T lines each contain two integers A B.

Output Format:
T lines each containing max(A, B).

Constraints:
1 <= T <= 100
-1000 <= A, B <= 1000

Sample Input:
2
10 20
50 15

Sample Output:
20
50`,
    refCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines: string[] = raw.split('\\n').map((l: string) => l.trim()).filter(Boolean);
    const t: number = parseInt(lines[0], 10);
    for (let i = 1; i <= t && i < lines.length; i++) {
        const [a, b] = lines[i].split(/\\s+/).map(Number);
        console.log(Math.max(a, b));
    }
}`,
    correctStudentCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const nums: number[] = raw.split(/\\s+/).map(Number);
    const count: number = nums[0];
    for (let i = 0; i < count; i++) {
        const x = nums[1 + 2 * i];
        const y = nums[2 + 2 * i];
        console.log(x > y ? x : y);
    }
}`,
    incorrectStudentCode: `console.log(-999999);`
  },
  // 43. Multiple test cases x c
  {
    category: "Multiple test cases",
    lang: "c",
    title: "Batch Minimum of Pairs",
    statement: `Batch Minimum of Pairs

Process T independent test cases. Each test case consists of two space-separated integers A and B. For each test case, output min(A, B) on a separate line.

Input Format:
First line contains integer T.
Next T lines each contain two integers A B.

Output Format:
T lines each containing min(A, B).

Constraints:
1 <= T <= 100
-1000 <= A, B <= 1000

Sample Input:
2
10 20
50 15

Sample Output:
10
15`,
    refCode: `#include <stdio.h>
int main() {
    int t;
    if (scanf("%d", &t) == 1) {
        while (t--) {
            long long a, b;
            if (scanf("%lld %lld", &a, &b) == 2) {
                printf("%lld\\n", a < b ? a : b);
            }
        }
    }
    return 0;
}`,
    correctStudentCode: `#include <stdio.h>
int main() {
    int cases;
    if (scanf("%d", &cases) == 1) {
        for (int i = 0; i < cases; i++) {
            long long x, y;
            scanf("%lld %lld", &x, &y);
            if (x <= y) printf("%lld\\n", x);
            else printf("%lld\\n", y);
        }
    }
    return 0;
}`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("-999999\\n");
    return 0;
}`
  },
  // 44. Multiple test cases x java
  {
    category: "Multiple test cases",
    lang: "java",
    title: "Batch Sum of Pairs in Java",
    statement: `Batch Sum of Pairs in Java

Process T independent test cases. Each test case consists of two space-separated integers A and B. For each test case, output A + B on a separate line.

Input Format:
First line contains integer T.
Next T lines each contain two integers A B.

Output Format:
T lines each containing A + B.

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
    refCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int t = sc.nextInt();
            for (int i = 0; i < t; i++) {
                long a = sc.nextLong();
                long b = sc.nextLong();
                System.out.println(a + b);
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
            int cases = scanner.nextInt();
            while (cases-- > 0) {
                long x = scanner.nextLong();
                long y = scanner.nextLong();
                System.out.println(x + y);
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
  },
  // 45. Structures and records x javascript
  {
    category: "Structures and records",
    lang: "javascript",
    title: "Sort Students by Marks Ascending",
    statement: `Sort Students by Marks Ascending

Given N student records with name and marks, sort students in ascending order of marks. If two students have equal marks, sort them alphabetically by name.

Input Format:
The first line contains integer N.
The next N lines each contain Name Marks.

Output Format:
Print N lines, each containing Name Marks.

Constraints:
1 <= N <= 100
0 <= Marks <= 100

Sample Input:
3
Bala 80
Arun 90
Charan 80

Sample Output:
Bala 80
Charan 80
Arun 90`,
    refCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines = raw.split('\\n').map(l => l.trim()).filter(Boolean);
    const n = parseInt(lines[0], 10);
    const arr = [];
    for (let i = 1; i <= n && i < lines.length; i++) {
        const p = lines[i].split(/\\s+/);
        if (p.length >= 2) arr.push({ name: p[0], marks: parseInt(p[1], 10) });
    }
    arr.sort((a, b) => (a.marks - b.marks) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const s of arr) console.log(s.name + " " + s.marks);
}`,
    correctStudentCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens = raw.split(/\\s+/);
    const count = Number(tokens[0]);
    const list = [];
    for (let i = 0; i < count; i++) {
        const nm = tokens[1 + 2 * i];
        const mk = Number(tokens[2 + 2 * i]);
        if (nm !== undefined && !isNaN(mk)) list.push([nm, mk]);
    }
    list.sort((x, y) => x[1] !== y[1] ? x[1] - y[1] : (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0));
    list.forEach(item => console.log(\`\${item[0]} \${item[1]}\`));
}`,
    incorrectStudentCode: `console.log("undefined NaN");`
  },
  // 46. Structures and records x c
  {
    category: "Structures and records",
    lang: "c",
    title: "Highest Scoring Student Record",
    statement: `Highest Scoring Student Record

Given N student records with name and score, find and print the name and score of the student with the highest score. If tied, pick the alphabetically smallest name.

Input Format:
The first line contains integer N.
The next N lines each contain Name Score.

Output Format:
Print Name Score of the top student.

Constraints:
1 <= N <= 100
0 <= Score <= 100

Sample Input:
3
Bala 80
Arun 95
Charan 95

Sample Output:
Arun 95`,
    refCode: `#include <stdio.h>
#include <string.h>
struct Student { char name[128]; int score; };
int main() {
    int n;
    if (scanf("%d", &n) == 1 && n > 0) {
        struct Student best, cur;
        scanf("%127s %d", best.name, &best.score);
        for (int i = 1; i < n; i++) {
            scanf("%127s %d", cur.name, &cur.score);
            if (cur.score > best.score || (cur.score == best.score && strcmp(cur.name, best.name) < 0)) {
                best = cur;
            }
        }
        printf("%s %d\\n", best.name, best.score);
    }
    return 0;
}`,
    correctStudentCode: `#include <stdio.h>
#include <string.h>
int main() {
    int count;
    if (scanf("%d", &count) == 1 && count > 0) {
        char best_name[128], cur_name[128];
        int best_sc = -1, cur_sc;
        for (int i = 0; i < count; i++) {
            scanf("%127s %d", cur_name, &cur_sc);
            if (cur_sc > best_sc || (cur_sc == best_sc && strcmp(cur_name, best_name) < 0)) {
                best_sc = cur_sc;
                strcpy(best_name, cur_name);
            }
        }
        printf("%s %d\\n", best_name, best_sc);
    }
    return 0;
}`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("undefined NaN\\n");
    return 0;
}`
  },
  // 47. Structures and records x java
  {
    category: "Structures and records",
    lang: "java",
    title: "Sort Players by Score Descending",
    statement: `Sort Players by Score Descending

Given N player records with name and score, sort players in descending order of score. If two players have equal score, sort them alphabetically by name.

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
Arun 95
Charan 80

Sample Output:
Arun 95
Bala 80
Charan 80`,
    refCode: `import java.util.*;
public class Main {
    static class Player {
        String name; int score;
        Player(String n, int s) { name = n; score = s; }
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            List<Player> list = new ArrayList<>();
            for (int i = 0; i < n; i++) {
                list.add(new Player(sc.next(), sc.nextInt()));
            }
            Collections.sort(list, (a, b) -> {
                if (b.score != a.score) return Integer.compare(b.score, a.score);
                return a.name.compareTo(b.name);
            });
            for (Player p : list) System.out.println(p.name + " " + p.score);
        }
        sc.close();
    }
}`,
    correctStudentCode: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (scanner.hasNextInt()) {
            int count = scanner.nextInt();
            String[] names = new String[count];
            int[] scores = new int[count];
            for (int i = 0; i < count; i++) {
                names[i] = scanner.next();
                scores[i] = scanner.nextInt();
            }
            for (int i = 0; i < count; i++) {
                for (int j = i + 1; j < count; j++) {
                    if (scores[j] > scores[i] || (scores[j] == scores[i] && names[j].compareTo(names[i]) < 0)) {
                        int ts = scores[i]; scores[i] = scores[j]; scores[j] = ts;
                        String tn = names[i]; names[i] = names[j]; names[j] = tn;
                    }
                }
            }
            for (int i = 0; i < count; i++) System.out.println(names[i] + " " + scores[i]);
        }
        scanner.close();
    }
}`,
    incorrectStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        System.out.println("undefined NaN");
    }
}`
  },
  // 48. Stack and queue x python
  {
    category: "Stack and queue",
    lang: "python",
    title: "Valid Balanced Parentheses",
    statement: `Valid Balanced Parentheses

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
    refCode: `import sys
s = sys.stdin.read().strip()
if s:
    stack = []
    pairs = {')': '(', '}': '{', ']': '['}
    ok = True
    for ch in s:
        if ch in '({[':
            stack.append(ch)
        elif ch in ')}]':
            if not stack or stack[-1] != pairs[ch]:
                ok = False
                break
            stack.pop()
    print("VALID" if ok and not stack else "INVALID")`,
    correctStudentCode: `import sys
text = sys.stdin.read().strip()
if text:
    st = []
    match = {'(': ')', '{': '}', '[': ']'}
    valid = True
    for c in text:
        if c in match:
            st.append(match[c])
        else:
            if not st or st.pop() != c:
                valid = False
                break
    print("VALID" if valid and len(st) == 0 else "INVALID")`,
    incorrectStudentCode: `print("UNKNOWN")`
  },
  // 49. Stack and queue x javascript
  {
    category: "Stack and queue",
    lang: "javascript",
    title: "Evaluate Postfix RPN Expression",
    statement: `Evaluate Postfix RPN Expression

Given a space-separated arithmetic expression in Reverse Polish Notation (postfix) with integers and operators (+, -, *, /), evaluate and print the integer result (integer division truncating toward zero).

Input Format:
A single line containing space-separated postfix tokens.

Output Format:
Print single integer result.

Sample Input:
2 3 1 * + 9 -

Sample Output:
-4`,
    refCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens = raw.split(/\\s+/);
    const st = [];
    for (const tok of tokens) {
        if (tok === '+' || tok === '-' || tok === '*' || tok === '/') {
            const b = st.pop();
            const a = st.pop();
            if (tok === '+') st.push(a + b);
            else if (tok === '-') st.push(a - b);
            else if (tok === '*') st.push(a * b);
            else st.push(Math.trunc(a / b));
        } else {
            st.push(parseInt(tok, 10));
        }
    }
    console.log(st[0]);
}`,
    correctStudentCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const stack = [];
    for (const item of raw.split(/\\s+/)) {
        if (['+', '-', '*', '/'].includes(item)) {
            const y = stack.pop();
            const x = stack.pop();
            if (item === '+') stack.push(x + y);
            else if (item === '-') stack.push(x - y);
            else if (item === '*') stack.push(x * y);
            else stack.push((x / y) | 0);
        } else {
            stack.push(Number(item));
        }
    }
    console.log(stack.pop());
}`,
    incorrectStudentCode: `console.log(-999999);`
  },
  // 50. Stack and queue x typescript
  {
    category: "Stack and queue",
    lang: "typescript",
    title: "Next Greater Element on Right in TS",
    statement: `Next Greater Element on Right in TS

Given an array of N integers, find the next greater element for each element to its right using a monotonic stack. If no greater element exists, output -1.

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
    refCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines: string[] = raw.split('\\n').map((l: string) => l.trim()).filter(Boolean);
    const n: number = parseInt(lines[0], 10);
    const arr: number[] = lines.length > 1 ? lines[1].split(/\\s+/).map(Number).slice(0, n) : [];
    const res: number[] = new Array(arr.length).fill(-1);
    const st: number[] = [];
    for (let i = 0; i < arr.length; i++) {
        while (st.length > 0 && arr[st[st.length - 1]] < arr[i]) {
            const idx = st.pop()!;
            res[idx] = arr[i];
        }
        st.push(i);
    }
    console.log(res.join(' '));
}`,
    correctStudentCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens: number[] = raw.split(/\\s+/).map(Number);
    const count: number = tokens[0];
    const nums: number[] = tokens.slice(1, 1 + count);
    const out: number[] = [];
    for (let i = 0; i < nums.length; i++) {
        let nxt = -1;
        for (let j = i + 1; j < nums.length; j++) {
            if (nums[j] > nums[i]) { nxt = nums[j]; break; }
        }
        out.push(nxt);
    }
    console.log(out.join(' '));
}`,
    incorrectStudentCode: `console.log(-999999);`
  }
];
