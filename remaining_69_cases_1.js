module.exports = [
  // 1. Basic arithmetic x javascript
  {
    category: "Basic arithmetic",
    lang: "javascript",
    title: "Cube Volume and Surface Area",
    statement: `Cube Volume and Surface Area

Given two space-separated positive integers A and B representing the side lengths of two cubes, compute and print the sum of their volumes and the sum of their surface areas separated by a space.

Input Format:
A single line containing two space-separated integers A and B.

Output Format:
Print TotalVolume and TotalSurfaceArea separated by a space.

Constraints:
1 <= A, B <= 100

Sample Input:
2 3

Sample Output:
35 78`,
    refCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
const parts = raw.split(/\\s+/).map(Number);
if (parts.length >= 2) {
    const [a, b] = parts;
    const vol = a * a * a + b * b * b;
    const area = 6 * (a * a + b * b);
    console.log(vol + " " + area);
}`,
    correctStudentCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
const [x, y] = raw.split(/\\s+/).map(Number);
if (!isNaN(x) && !isNaN(y)) {
    console.log(\`\${Math.pow(x, 3) + Math.pow(y, 3)} \${6 * x * x + 6 * y * y}\`);
}`,
    incorrectStudentCode: `console.log("0 0");`
  },
  // 2. Basic arithmetic x typescript
  {
    category: "Basic arithmetic",
    lang: "typescript",
    title: "Weighted Average of Two Scores",
    statement: `Weighted Average of Two Scores

Given two space-separated integers X and Y, compute and print (2 * X + 3 * Y) and (X + Y) separated by a space.

Input Format:
A single line containing two space-separated integers X and Y.

Output Format:
Print two integers separated by a space.

Constraints:
1 <= X, Y <= 500

Sample Input:
10 20

Sample Output:
80 30`,
    refCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
const nums: number[] = raw.split(/\\s+/).map(Number);
if (nums.length >= 2) {
    const x: number = nums[0];
    const y: number = nums[1];
    console.log(\`\${2 * x + 3 * y} \${x + y}\`);
}`,
    correctStudentCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
const parts: string[] = raw.split(/\\s+/);
if (parts.length >= 2) {
    const a: number = parseInt(parts[0], 10);
    const b: number = parseInt(parts[1], 10);
    console.log((a * 2 + b * 3) + " " + (a + b));
}`,
    incorrectStudentCode: `console.log("-1 -1");`
  },
  // 3. Basic arithmetic x c
  {
    category: "Basic arithmetic",
    lang: "c",
    title: "Total Seconds Converter",
    statement: `Total Seconds Converter

Given two space-separated integers H and M representing hours and minutes, compute and print the total number of seconds.

Input Format:
A single line containing two space-separated integers H and M.

Output Format:
Print a single integer representing total seconds.

Constraints:
0 <= H, M <= 1000

Sample Input:
1 30

Sample Output:
5400`,
    refCode: `#include <stdio.h>
int main() {
    long long h, m;
    if (scanf("%lld %lld", &h, &m) == 2) {
        printf("%lld\\n", h * 3600 + m * 60);
    }
    return 0;
}`,
    correctStudentCode: `#include <stdio.h>
int main() {
    long long hrs, mins;
    if (scanf("%lld %lld", &hrs, &mins) == 2) {
        long long secs = (hrs * 60 + mins) * 60;
        printf("%lld\\n", secs);
    }
    return 0;
}`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("-999\\n");
    return 0;
}`
  },
  // 4. Basic arithmetic x cpp
  {
    category: "Basic arithmetic",
    lang: "cpp",
    title: "Distance Squared Between Origin and Point",
    statement: `Distance Squared Between Origin and Point

Given two space-separated integers X and Y representing a point (X, Y), compute and print X^2 + Y^2.

Input Format:
A single line containing two space-separated integers X and Y.

Output Format:
Print a single integer X^2 + Y^2.

Constraints:
-1000 <= X, Y <= 1000

Sample Input:
3 4

Sample Output:
25`,
    refCode: `#include <iostream>
using namespace std;
int main() {
    long long x, y;
    if (cin >> x >> y) {
        cout << (x * x + y * y) << endl;
    }
    return 0;
}`,
    correctStudentCode: `#include <iostream>
using namespace std;
int main() {
    long long a, b;
    if (cin >> a >> b) {
        long long res = a * a;
        res += b * b;
        cout << res << "\\n";
    }
    return 0;
}`,
    incorrectStudentCode: `#include <iostream>
using namespace std;
int main() {
    cout << -1 << endl;
    return 0;
}`
  },
  // 5. Basic arithmetic x java
  {
    category: "Basic arithmetic",
    lang: "java",
    title: "Remainder and Quotient Pair",
    statement: `Remainder and Quotient Pair

Given two space-separated positive integers A and B, compute and print integer quotient (A / B) and remainder (A % B) separated by a space.

Input Format:
A single line containing two space-separated positive integers A and B.

Output Format:
Print Quotient and Remainder separated by a space.

Constraints:
1 <= A, B <= 1000

Sample Input:
17 5

Sample Output:
3 2`,
    refCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextLong()) {
            long a = sc.nextLong();
            long b = sc.nextLong();
            System.out.println((a / b) + " " + (a % b));
        }
        sc.close();
    }
}`,
    correctStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (scanner.hasNextLong()) {
            long num = scanner.nextLong();
            long den = scanner.nextLong();
            long q = num / den;
            long r = num - q * den;
            System.out.println(q + " " + r);
        }
        scanner.close();
    }
}`,
    incorrectStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        System.out.println("-1 -1");
    }
}`
  },
  // 6. Conditional logic x python
  {
    category: "Conditional logic",
    lang: "python",
    title: "Leap Year Classifier",
    statement: `Leap Year Classifier

Given a positive integer Y representing a year, print LEAP if it is a leap year, or COMMON otherwise.

Input Format:
A single integer Y.

Output Format:
Print LEAP or COMMON.

Constraints:
1 <= Y <= 9999

Sample Input:
2024

Sample Output:
LEAP`,
    refCode: `import sys
raw = sys.stdin.read().strip()
if raw:
    y = int(raw.split()[0])
    if (y % 4 == 0 and y % 100 != 0) or (y % 400 == 0):
        print("LEAP")
    else:
        print("COMMON")`,
    correctStudentCode: `import sys
tokens = sys.stdin.read().split()
if tokens:
    yr = int(tokens[0])
    is_leap = (yr % 400 == 0) or (yr % 4 == 0 and yr % 100 != 0)
    print("LEAP" if is_leap else "COMMON")`,
    incorrectStudentCode: `print("INVALID")`
  },
  // 7. Conditional logic x typescript
  {
    category: "Conditional logic",
    lang: "typescript",
    title: "Triangle Validity by Angles",
    statement: `Triangle Validity by Angles

Given three space-separated integers A, B, and C representing angles in degrees, print VALID if they form a valid triangle (all > 0 and sum == 180), or INVALID otherwise.

Input Format:
Three space-separated integers A, B, and C.

Output Format:
Print VALID or INVALID.

Constraints:
1 <= A, B, C <= 180

Sample Input:
60 60 60

Sample Output:
VALID`,
    refCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
const p: number[] = raw.split(/\\s+/).map(Number);
if (p.length >= 3) {
    const [a, b, c] = p;
    console.log((a > 0 && b > 0 && c > 0 && a + b + c === 180) ? "VALID" : "INVALID");
}`,
    correctStudentCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
const angles: number[] = raw.split(/\\s+/).map(Number);
if (angles.length >= 3) {
    const sum: number = angles[0] + angles[1] + angles[2];
    if (angles[0] > 0 && angles[1] > 0 && angles[2] > 0 && sum === 180) console.log("VALID");
    else console.log("INVALID");
}`,
    incorrectStudentCode: `console.log("UNKNOWN");`
  },
  // 8. Conditional logic x c
  {
    category: "Conditional logic",
    lang: "c",
    title: "Speeding Fine Tier",
    statement: `Speeding Fine Tier

Given a non-negative integer S representing vehicle speed, print NO_FINE if S <= 60, MINOR if 61 <= S <= 80, or MAJOR if S > 80.

Input Format:
A single integer S.

Output Format:
Print NO_FINE, MINOR, or MAJOR.

Constraints:
0 <= S <= 200

Sample Input:
75

Sample Output:
MINOR`,
    refCode: `#include <stdio.h>
int main() {
    int s;
    if (scanf("%d", &s) == 1) {
        if (s <= 60) printf("NO_FINE\\n");
        else if (s <= 80) printf("MINOR\\n");
        else printf("MAJOR\\n");
    }
    return 0;
}`,
    correctStudentCode: `#include <stdio.h>
int main() {
    int speed;
    if (scanf("%d", &speed) == 1) {
        if (speed > 80) printf("MAJOR\\n");
        else if (speed > 60) printf("MINOR\\n");
        else printf("NO_FINE\\n");
    }
    return 0;
}`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("ERROR\\n");
    return 0;
}`
  },
  // 9. Conditional logic x cpp
  {
    category: "Conditional logic",
    lang: "cpp",
    title: "Compare Two Integers Relation",
    statement: `Compare Two Integers Relation

Given two space-separated integers A and B, print GREATER if A > B, SMALLER if A < B, or EQUAL if A == B.

Input Format:
Two space-separated integers A and B.

Output Format:
Print GREATER, SMALLER, or EQUAL.

Constraints:
-1000 <= A, B <= 1000

Sample Input:
15 20

Sample Output:
SMALLER`,
    refCode: `#include <iostream>
using namespace std;
int main() {
    long long a, b;
    if (cin >> a >> b) {
        if (a > b) cout << "GREATER" << endl;
        else if (a < b) cout << "SMALLER" << endl;
        else cout << "EQUAL" << endl;
    }
    return 0;
}`,
    correctStudentCode: `#include <iostream>
using namespace std;
int main() {
    long long x, y;
    if (cin >> x >> y) {
        if (x == y) cout << "EQUAL\\n";
        else cout << (x > y ? "GREATER\\n" : "SMALLER\\n");
    }
    return 0;
}`,
    incorrectStudentCode: `#include <iostream>
using namespace std;
int main() {
    cout << "NONE" << endl;
    return 0;
}`
  },
  // 10. Conditional logic x java
  {
    category: "Conditional logic",
    lang: "java",
    title: "Divisibility by 3 and 5",
    statement: `Divisibility by 3 and 5

Given an integer N, print FIZZBUZZ if N is divisible by both 3 and 5, FIZZ if divisible by 3 only, BUZZ if divisible by 5 only, or NONE otherwise.

Input Format:
A single integer N.

Output Format:
Print FIZZBUZZ, FIZZ, BUZZ, or NONE.

Constraints:
1 <= N <= 10000

Sample Input:
15

Sample Output:
FIZZBUZZ`,
    refCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextLong()) {
            long n = sc.nextLong();
            if (n % 15 == 0) System.out.println("FIZZBUZZ");
            else if (n % 3 == 0) System.out.println("FIZZ");
            else if (n % 5 == 0) System.out.println("BUZZ");
            else System.out.println("NONE");
        }
        sc.close();
    }
}`,
    correctStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (scanner.hasNextLong()) {
            long val = scanner.nextLong();
            boolean d3 = (val % 3 == 0);
            boolean d5 = (val % 5 == 0);
            if (d3 && d5) System.out.println("FIZZBUZZ");
            else if (d3) System.out.println("FIZZ");
            else if (d5) System.out.println("BUZZ");
            else System.out.println("NONE");
        }
        scanner.close();
    }
}`,
    incorrectStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        System.out.println("INVALID");
    }
}`
  },
  // 11. Loops x python
  {
    category: "Loops",
    lang: "python",
    title: "Sum of Multiples of 3 up to N",
    statement: `Sum of Multiples of 3 up to N

Given a positive integer N, use a loop to compute and print the sum of all integers from 1 to N that are divisible by 3.

Input Format:
A single integer N.

Output Format:
Print single integer sum.

Constraints:
1 <= N <= 1000

Sample Input:
10

Sample Output:
18`,
    refCode: `import sys
raw = sys.stdin.read().strip()
if raw:
    n = int(raw.split()[0])
    total = 0
    for i in range(1, n + 1):
        if i % 3 == 0:
            total += i
    print(total)`,
    correctStudentCode: `import sys
tokens = sys.stdin.read().split()
if tokens:
    limit = int(tokens[0])
    ans = 0
    cur = 3
    while cur <= limit:
        ans += cur
        cur += 3
    print(ans)`,
    incorrectStudentCode: `print(-1)`
  },
  // 12. Loops x javascript
  {
    category: "Loops",
    lang: "javascript",
    title: "Product of Non-Zero Digits",
    statement: `Product of Non-Zero Digits

Given a positive integer N, compute and print the product of all its non-zero decimal digits. (If N == 0, print 0).

Input Format:
A single integer N.

Output Format:
Print single integer product.

Constraints:
1 <= N <= 1000000

Sample Input:
2045

Sample Output:
40`,
    refCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    let n = Math.abs(parseInt(raw.split(/\\s+/)[0], 10));
    if (n === 0) console.log(0);
    else {
        let prod = 1;
        while (n > 0) {
            const d = n % 10;
            if (d !== 0) prod *= d;
            n = Math.floor(n / 10);
        }
        console.log(prod);
    }
}`,
    correctStudentCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const s = String(Math.abs(parseInt(raw.split(/\\s+/)[0], 10)));
    if (s === "0") console.log(0);
    else {
        let res = 1;
        for (const ch of s) {
            if (ch >= '1' && ch <= '9') res *= Number(ch);
        }
        console.log(res);
    }
}`,
    incorrectStudentCode: `console.log(-999);`
  },
  // 13. Loops x typescript
  {
    category: "Loops",
    lang: "typescript",
    title: "Count Divisors of Integer",
    statement: `Count Divisors of Integer

Given a positive integer N, count and print the total number of positive divisors of N.

Input Format:
A single integer N.

Output Format:
Print single integer divisor count.

Constraints:
1 <= N <= 10000

Sample Input:
12

Sample Output:
6`,
    refCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const n: number = parseInt(raw.split(/\\s+/)[0], 10);
    let cnt: number = 0;
    for (let i = 1; i <= n; i++) {
        if (n % i === 0) cnt++;
    }
    console.log(cnt);
}`,
    correctStudentCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const num: number = Number(raw.split(/\\s+/)[0]);
    let ans: number = 0;
    for (let d = 1; d * d <= num; d++) {
        if (num % d === 0) {
            ans += (d * d === num) ? 1 : 2;
        }
    }
    console.log(ans);
}`,
    incorrectStudentCode: `console.log(-1);`
  },
  // 14. Loops x cpp
  {
    category: "Loops",
    lang: "cpp",
    title: "Reverse Decimal Integer",
    statement: `Reverse Decimal Integer

Given a non-negative integer N, reverse its decimal digits and print the resulting integer.

Input Format:
A single integer N.

Output Format:
Print the reversed integer.

Constraints:
0 <= N <= 1000000

Sample Input:
1205

Sample Output:
5021`,
    refCode: `#include <iostream>
using namespace std;
int main() {
    long long n;
    if (cin >> n) {
        if (n < 0) n = -n;
        long long rev = 0;
        while (n > 0) {
            rev = rev * 10 + (n % 10);
            n /= 10;
        }
        cout << rev << endl;
    }
    return 0;
}`,
    correctStudentCode: `#include <iostream>
using namespace std;
int main() {
    long long val;
    if (cin >> val) {
        if (val < 0) val = -val;
        long long out = 0;
        do {
            out = out * 10 + val % 10;
            val /= 10;
        } while (val > 0);
        cout << out << endl;
    }
    return 0;
}`,
    incorrectStudentCode: `#include <iostream>
using namespace std;
int main() {
    cout << -999 << endl;
    return 0;
}`
  },
  // 15. Loops x java
  {
    category: "Loops",
    lang: "java",
    title: "Sum of Squares up to N",
    statement: `Sum of Squares up to N

Given a positive integer N, compute and print 1^2 + 2^2 + ... + N^2 using a loop.

Input Format:
A single integer N.

Output Format:
Print single integer sum of squares.

Constraints:
1 <= N <= 100

Sample Input:
4

Sample Output:
30`,
    refCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextLong()) {
            long n = sc.nextLong();
            long sum = 0;
            for (long i = 1; i <= n; i++) sum += i * i;
            System.out.println(sum);
        }
        sc.close();
    }
}`,
    correctStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (scanner.hasNextLong()) {
            long k = scanner.nextLong();
            long total = (k * (k + 1) * (2 * k + 1)) / 6;
            System.out.println(total);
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
  // 16. Number operations x python
  {
    category: "Number operations",
    lang: "python",
    title: "Prime Number Primality Check",
    statement: `Prime Number Primality Check

Given a positive integer N, print PRIME if N is a prime number, or COMPOSITE otherwise. (1 is COMPOSITE).

Input Format:
A single integer N.

Output Format:
Print PRIME or COMPOSITE.

Constraints:
1 <= N <= 100000

Sample Input:
17

Sample Output:
PRIME`,
    refCode: `import sys
raw = sys.stdin.read().strip()
if raw:
    n = int(raw.split()[0])
    if n < 2:
        print("COMPOSITE")
    else:
        is_p = True
        d = 2
        while d * d <= n:
            if n % d == 0:
                is_p = False
                break
            d += 1
        print("PRIME" if is_p else "COMPOSITE")`,
    correctStudentCode: `import sys
tokens = sys.stdin.read().split()
if tokens:
    num = int(tokens[0])
    if num <= 1:
        print("COMPOSITE")
    elif num <= 3:
        print("PRIME")
    elif num % 2 == 0 or num % 3 == 0:
        print("COMPOSITE")
    else:
        ok = True
        i = 5
        while i * i <= num:
            if num % i == 0 or num % (i + 2) == 0:
                ok = False
                break
            i += 6
        print("PRIME" if ok else "COMPOSITE")`,
    incorrectStudentCode: `print("UNKNOWN")`
  },
  // 17. Number operations x javascript
  {
    category: "Number operations",
    lang: "javascript",
    title: "Least Common Multiple of Two Integers",
    statement: `Least Common Multiple of Two Integers

Given two space-separated positive integers A and B, compute and print their Least Common Multiple (LCM).

Input Format:
Two space-separated positive integers A and B.

Output Format:
Print single integer LCM.

Constraints:
1 <= A, B <= 1000

Sample Input:
12 18

Sample Output:
36`,
    refCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
const p = raw.split(/\\s+/).map(Number);
if (p.length >= 2) {
    const [a, b] = p;
    console.log((a / gcd(a, b)) * b);
}`,
    correctStudentCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
const [x, y] = raw.split(/\\s+/).map(Number);
if (x > 0 && y > 0) {
    let a = x, b = y;
    while (b !== 0) { const t = b; b = a % b; a = t; }
    console.log((x * y) / a);
}`,
    incorrectStudentCode: `console.log(-1);`
  },
  // 18. Number operations x typescript
  {
    category: "Number operations",
    lang: "typescript",
    title: "Power of Two Check",
    statement: `Power of Two Check

Given a positive integer N, print YES if N is a power of 2 (1, 2, 4, 8, ...), or NO otherwise.

Input Format:
A single integer N.

Output Format:
Print YES or NO.

Constraints:
1 <= N <= 1000000

Sample Input:
16

Sample Output:
YES`,
    refCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const n: number = parseInt(raw.split(/\\s+/)[0], 10);
    console.log((n > 0 && (n & (n - 1)) === 0) ? "YES" : "NO");
}`,
    correctStudentCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    let v: number = Number(raw.split(/\\s+/)[0]);
    if (v <= 0) console.log("NO");
    else {
        while (v % 2 === 0) v /= 2;
        console.log(v === 1 ? "YES" : "NO");
    }
}`,
    incorrectStudentCode: `console.log("MAYBE");`
  },
  // 19. Number operations x c
  {
    category: "Number operations",
    lang: "c",
    title: "Sum of Proper Divisors",
    statement: `Sum of Proper Divisors

Given a positive integer N, compute and print the sum of all proper divisors of N (divisors strictly less than N).

Input Format:
A single integer N.

Output Format:
Print single integer sum of proper divisors.

Constraints:
1 <= N <= 10000

Sample Input:
12

Sample Output:
16`,
    refCode: `#include <stdio.h>
int main() {
    int n;
    if (scanf("%d", &n) == 1) {
        int sum = 0;
        for (int i = 1; i < n; i++) {
            if (n % i == 0) sum += i;
        }
        printf("%d\\n", sum);
    }
    return 0;
}`,
    correctStudentCode: `#include <stdio.h>
int main() {
    int num;
    if (scanf("%d", &num) == 1) {
        if (num <= 1) printf("0\\n");
        else {
            int total = 1;
            for (int d = 2; d * d <= num; d++) {
                if (num % d == 0) {
                    total += d;
                    if (d * d != num) total += num / d;
                }
            }
            printf("%d\\n", total);
        }
    }
    return 0;
}`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("-1\\n");
    return 0;
}`
  },
  // 20. Number operations x cpp
  {
    category: "Number operations",
    lang: "cpp",
    title: "Perfect Square Check",
    statement: `Perfect Square Check

Given a non-negative integer N, print YES if N is a perfect square, or NO otherwise.

Input Format:
A single integer N.

Output Format:
Print YES or NO.

Constraints:
0 <= N <= 1000000

Sample Input:
49

Sample Output:
YES`,
    refCode: `#include <iostream>
#include <cmath>
using namespace std;
int main() {
    long long n;
    if (cin >> n) {
        if (n < 0) cout << "NO" << endl;
        else {
            long long r = (long long)sqrt((double)n);
            while (r * r < n) r++;
            while (r * r > n) r--;
            cout << (r * r == n ? "YES" : "NO") << endl;
        }
    }
    return 0;
}`,
    correctStudentCode: `#include <iostream>
using namespace std;
int main() {
    long long val;
    if (cin >> val) {
        if (val < 0) { cout << "NO\\n"; return 0; }
        long long i = 0;
        while (i * i < val) i++;
        cout << (i * i == val ? "YES" : "NO") << endl;
    }
    return 0;
}`,
    incorrectStudentCode: `#include <iostream>
using namespace std;
int main() {
    cout << "MAYBE" << endl;
    return 0;
}`
  },
  // 21. String processing x javascript
  {
    category: "String processing",
    lang: "javascript",
    title: "Count Consonants in Lowercase String",
    statement: `Count Consonants in Lowercase String

Given a string S consisting of lowercase English letters, count and print the number of consonants (letters other than a, e, i, o, u).

Input Format:
A single line string S.

Output Format:
Print single integer consonant count.

Constraints:
1 <= |S| <= 1000

Sample Input:
hello

Sample Output:
3`,
    refCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    let count = 0;
    for (const ch of raw) {
        if (ch >= 'a' && ch <= 'z' && !"aeiou".includes(ch)) count++;
    }
    console.log(count);
}`,
    correctStudentCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const vowels = new Set(['a', 'e', 'i', 'o', 'u']);
    let ans = 0;
    for (let i = 0; i < raw.length; i++) {
        const c = raw[i];
        if (c >= 'a' && c <= 'z' && !vowels.has(c)) ans++;
    }
    console.log(ans);
}`,
    incorrectStudentCode: `console.log(-1);`
  },
  // 22. String processing x cpp
  {
    category: "String processing",
    lang: "cpp",
    title: "Reverse String Characters",
    statement: `Reverse String Characters

Given a string S consisting of lowercase English letters, reverse S and print the result.

Input Format:
A single line string S.

Output Format:
Print the reversed string.

Constraints:
1 <= |S| <= 1000

Sample Input:
coding

Sample Output:
gnidoc`,
    refCode: `#include <iostream>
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
}`,
    correctStudentCode: `#include <iostream>
#include <string>
using namespace std;
int main() {
    string str;
    if (cin >> str) {
        for (int i = (int)str.size() - 1; i >= 0; i--) {
            cout << str[i];
        }
        cout << endl;
    }
    return 0;
}`,
    incorrectStudentCode: `#include <iostream>
using namespace std;
int main() {
    cout << "INVALID_STRING" << endl;
    return 0;
}`
  },
  // 23. Matrices x typescript
  {
    category: "Matrices",
    lang: "typescript",
    title: "Matrix Row Maximums",
    statement: `Matrix Row Maximums

Given an R x C 2D matrix of integers, find and print the maximum element of each row on separate lines.

Input Format:
First line contains two integers R and C.
Next R lines each contain C space-separated integers.

Output Format:
Print R lines each containing the maximum element of that row.

Constraints:
1 <= R, C <= 10
-1000 <= elements <= 1000

Sample Input:
2 3
1 5 3
4 2 6

Sample Output:
5
6`,
    refCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines: string[] = raw.split('\\n').map((l: string) => l.trim()).filter(Boolean);
    const [r, c] = lines[0].split(/\\s+/).map(Number);
    for (let i = 1; i <= r && i < lines.length; i++) {
        const row: number[] = lines[i].split(/\\s+/).map(Number);
        console.log(Math.max(...row));
    }
}`,
    correctStudentCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const nums: number[] = raw.split(/\\s+/).map(Number);
    if (nums.length >= 2) {
        const r = nums[0], c = nums[1];
        let idx = 2;
        for (let i = 0; i < r; i++) {
            let mx = -1e9;
            for (let j = 0; j < c; j++) {
                if (idx < nums.length && nums[idx] > mx) mx = nums[idx];
                idx++;
            }
            console.log(mx);
        }
    }
}`,
    incorrectStudentCode: `console.log(-999999);`
  },
  // 24. Searching x python
  {
    category: "Searching",
    lang: "python",
    title: "Binary Search Element Index",
    statement: `Binary Search Element Index

Given a sorted array of N integers and a target value K, find and print the 0-based index of K using binary search. If K is not found, print -1.

Input Format:
Line 1: Two space-separated integers N and K.
Line 2: N space-separated integers in ascending order.

Output Format:
Print 0-based index or -1.

Constraints:
1 <= N <= 1000

Sample Input:
5 7
1 3 5 7 9

Sample Output:
3`,
    refCode: `import sys
lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
if len(lines) >= 2:
    n, k = [int(x) for x in lines[0].split()]
    arr = [int(x) for x in lines[1].split()][:n]
    lo, hi, ans = 0, len(arr) - 1, -1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == k:
            ans = mid
            break
        elif arr[mid] < k:
            lo = mid + 1
        else:
            hi = mid - 1
    print(ans)`,
    correctStudentCode: `import sys
raw = sys.stdin.read().split()
if len(raw) >= 2:
    n, target = int(raw[0]), int(raw[1])
    arr = [int(x) for x in raw[2:2+n]]
    found = -1
    for idx, val in enumerate(arr):
        if val == target:
            found = idx
            break
    print(found)`,
    incorrectStudentCode: `print(999999)`
  },
  // 25. Searching x typescript
  {
    category: "Searching",
    lang: "typescript",
    title: "Binary Search Upper Bound Count",
    statement: `Binary Search Upper Bound Count

Given a sorted array of N integers and a target value K, count and print how many elements in the array are strictly less than or equal to K using binary search.

Input Format:
Line 1: Two space-separated integers N and K.
Line 2: N space-separated integers in ascending order.

Output Format:
Print count of elements <= K.

Constraints:
1 <= N <= 1000

Sample Input:
5 7
1 3 5 7 9

Sample Output:
4`,
    refCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines: string[] = raw.split('\\n').map((l: string) => l.trim()).filter(Boolean);
    const [n, k] = lines[0].split(/\\s+/).map(Number);
    const arr: number[] = lines.length > 1 ? lines[1].split(/\\s+/).map(Number).slice(0, n) : [];
    let lo: number = 0, hi: number = arr.length;
    while (lo < hi) {
        const mid: number = (lo + hi) >> 1;
        if (arr[mid] <= k) lo = mid + 1;
        else hi = mid;
    }
    console.log(lo);
}`,
    correctStudentCode: `const raw: string = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens: number[] = raw.split(/\\s+/).map(Number);
    if (tokens.length >= 2) {
        const n = tokens[0], k = tokens[1];
        let count = 0;
        for (let i = 2; i < 2 + n && i < tokens.length; i++) {
            if (tokens[i] <= k) count++;
        }
        console.log(count);
    }
}`,
    incorrectStudentCode: `console.log(999999);`
  },
  // 26. Searching x c
  {
    category: "Searching",
    lang: "c",
    title: "Binary Search Target Presence",
    statement: `Binary Search Target Presence

Given a sorted array of N integers and a target value K, print YES if K exists in the array, or NO otherwise, using binary search.

Input Format:
Line 1: Two space-separated integers N and K.
Line 2: N space-separated integers in ascending order.

Output Format:
Print YES or NO.

Constraints:
1 <= N <= 1000

Sample Input:
5 7
1 3 5 7 9

Sample Output:
YES`,
    refCode: `#include <stdio.h>
int main() {
    int n; long long k;
    if (scanf("%d %lld", &n, &k) == 2 && n > 0) {
        long long a[2048];
        for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
        int lo = 0, hi = n - 1, found = 0;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] == k) { found = 1; break; }
            else if (a[mid] < k) lo = mid + 1;
            else hi = mid - 1;
        }
        printf("%s\\n", found ? "YES" : "NO");
    }
    return 0;
}`,
    correctStudentCode: `#include <stdio.h>
int main() {
    int count; long long target;
    if (scanf("%d %lld", &count, &target) == 2 && count > 0) {
        int ok = 0;
        for (int i = 0; i < count; i++) {
            long long v;
            scanf("%lld", &v);
            if (v == target) ok = 1;
        }
        printf("%s\\n", ok ? "YES" : "NO");
    }
    return 0;
}`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("MAYBE\\n");
    return 0;
}`
  },
  // 27. Searching x cpp
  {
    category: "Searching",
    lang: "cpp",
    title: "Binary Search Lower Bound Index",
    statement: `Binary Search Lower Bound Index

Given a sorted array of N integers and a target value K, find the 0-based index of the first element >= K using binary search. If all elements are < K, print N.

Input Format:
Line 1: Two space-separated integers N and K.
Line 2: N space-separated integers in ascending order.

Output Format:
Print single integer index.

Constraints:
1 <= N <= 1000

Sample Input:
5 6
1 3 5 7 9

Sample Output:
3`,
    refCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    int n; long long k;
    if (cin >> n >> k && n > 0) {
        vector<long long> a(n);
        for (int i = 0; i < n; i++) cin >> a[i];
        int idx = (int)(lower_bound(a.begin(), a.end(), k) - a.begin());
        cout << idx << endl;
    }
    return 0;
}`,
    correctStudentCode: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    int count; long long target;
    if (cin >> count >> target && count > 0) {
        vector<long long> v(count);
        for (int i = 0; i < count; i++) cin >> v[i];
        int lo = 0, hi = count;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (v[mid] >= target) hi = mid;
            else lo = mid + 1;
        }
        cout << lo << endl;
    }
    return 0;
}`,
    incorrectStudentCode: `#include <iostream>
using namespace std;
int main() {
    cout << 999999 << endl;
    return 0;
}`
  },
  // 28. Searching x java
  {
    category: "Searching",
    lang: "java",
    title: "Binary Search Exact Position",
    statement: `Binary Search Exact Position

Given a sorted array of N integers and a target value K, find and print the 0-based index of K using binary search, or -1 if absent.

Input Format:
Line 1: Two space-separated integers N and K.
Line 2: N space-separated integers in ascending order.

Output Format:
Print index or -1.

Constraints:
1 <= N <= 1000

Sample Input:
5 7
1 3 5 7 9

Sample Output:
3`,
    refCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            long k = sc.nextLong();
            long[] a = new long[n];
            for (int i = 0; i < n; i++) a[i] = sc.nextLong();
            int lo = 0, hi = n - 1, ans = -1;
            while (lo <= hi) {
                int mid = lo + (hi - lo) / 2;
                if (a[mid] == k) { ans = mid; break; }
                else if (a[mid] < k) lo = mid + 1;
                else hi = mid - 1;
            }
            System.out.println(ans);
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
            long target = scanner.nextLong();
            int found = -1;
            for (int i = 0; i < count; i++) {
                long v = scanner.nextLong();
                if (v == target && found == -1) found = i;
            }
            System.out.println(found);
        }
        scanner.close();
    }
}`,
    incorrectStudentCode: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        System.out.println(999999);
    }
}`
  },
  // 29. Sorting x python
  {
    category: "Sorting",
    lang: "python",
    title: "Sort Integers Descending",
    statement: `Sort Integers Descending

Given an array of N integers, sort the elements in descending order and print them separated by spaces.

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
3 1 4 2

Sample Output:
4 3 2 1`,
    refCode: `import sys
lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
if len(lines) >= 2:
    n = int(lines[0])
    nums = [int(x) for x in lines[1].split()][:n]
    nums.sort(reverse=True)
    print(" ".join(str(x) for x in nums))`,
    correctStudentCode: `import sys
raw = sys.stdin.read().split()
if len(raw) >= 2:
    n = int(raw[0])
    arr = sorted([int(x) for x in raw[1:1+n]], reverse=True)
    print(*arr)`,
    incorrectStudentCode: `print(-999999)`
  },
  // 30. Sorting x javascript
  {
    category: "Sorting",
    lang: "javascript",
    title: "Sort Integers Ascending",
    statement: `Sort Integers Ascending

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
3 1 4 2

Sample Output:
1 2 3 4`,
    refCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const lines = raw.split('\\n').map(l => l.trim()).filter(Boolean);
    const n = parseInt(lines[0], 10);
    const nums = lines.length > 1 ? lines[1].split(/\\s+/).map(Number).slice(0, n) : [];
    nums.sort((a, b) => a - b);
    console.log(nums.join(' '));
}`,
    correctStudentCode: `const raw = (typeof stdin !== 'undefined' && stdin) ? stdin.trim() : require('fs').readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens = raw.split(/\\s+/).map(Number);
    if (tokens.length >= 2) {
        const count = tokens[0];
        const arr = tokens.slice(1, 1 + count);
        for (let i = 0; i < arr.length; i++) {
            for (let j = i + 1; j < arr.length; j++) {
                if (arr[j] < arr[i]) { const t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
            }
        }
        console.log(arr.join(' '));
    }
}`,
    incorrectStudentCode: `console.log(-999999);`
  }
];
