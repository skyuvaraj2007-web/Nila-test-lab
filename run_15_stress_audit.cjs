const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ARTIFACT_DIR = "C:\\Users\\Yuvaraj\\.gemini\\antigravity\\brain\\7602e4d2-cb2d-47fd-8257-1e0c48c49f1c";
const LOCAL_DIR = "d:\\nila testlab";

const TESTS = [
  // 1. Array rotation (Python)
  {
    num: 1,
    id: "array_rotation",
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
    inputFormat: "First line contains space-separated integers representing the array. Second line contains an integer k.",
    outputFormat: "Space-separated integers representing the rotated array.",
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
raw = sys.stdin.read().strip()
lines = [l.strip() for l in raw.split('\\n') if l.strip()]
arr = list(map(int, lines[0].split()))
k = int(lines[1].split()[0]) if len(lines) > 1 else 0
k = k % len(arr)
print(' '.join(map(str, arr[k:] + arr[:k])))`
  },

  // 2. Longest consecutive sequence (Python)
  {
    num: 2,
    id: "longest_consecutive_sequence",
    title: "Longest Consecutive Sequence",
    language: "python",
    statement: `Given an unsorted array of integers, find the length of the longest consecutive elements sequence.

Input Format:
First line contains an integer n.
Second line contains n space-separated integers.

Output Format:
Single integer representing the maximum length of consecutive elements.

Constraints:
0 <= n <= 1000, -10000 <= arr[i] <= 10000

Input:
6
100 4 200 1 3 2
Output:
4`,
    constraints: "0 <= n <= 1000, -10000 <= arr[i] <= 10000",
    inputFormat: "First line contains an integer n. Second line contains n space-separated integers.",
    outputFormat: "Single integer representing the maximum length of consecutive elements.",
    refCode: `import sys

def solve():
    raw = sys.stdin.read().strip()
    if not raw:
        print(0)
        return
    lines = [l.strip() for l in raw.split('\\n') if l.strip()]
    if not lines:
        print(0)
        return
    if len(lines) == 1:
        tokens = list(map(int, lines[0].split()))
        arr = tokens[1:] if len(tokens) > 1 else tokens
    else:
        arr = list(map(int, lines[1].split()))
    if not arr:
        print(0)
        return
    num_set = set(arr)
    longest = 0
    for num in num_set:
        if num - 1 not in num_set:
            curr = num
            streak = 1
            while curr + 1 in num_set:
                curr += 1
                streak += 1
            longest = max(longest, streak)
    print(longest)

if __name__ == '__main__':
    solve()`,
    correctStudentCode: `import sys

def solve():
    raw = sys.stdin.read().strip()
    if not raw:
        print(0)
        return
    lines = [l.strip() for l in raw.split('\\n') if l.strip()]
    if not lines:
        print(0)
        return
    if len(lines) == 1:
        tokens = list(map(int, lines[0].split()))
        arr = tokens[1:] if len(tokens) > 1 else tokens
    else:
        arr = list(map(int, lines[1].split()))
    if not arr:
        print(0)
        return
    num_set = set(arr)
    longest = 0
    for num in num_set:
        if num - 1 not in num_set:
            curr = num
            streak = 1
            while curr + 1 in num_set:
                curr += 1
                streak += 1
            longest = max(longest, streak)
    print(longest)

if __name__ == '__main__':
    solve()`,
    incorrectStudentCode: `import sys
raw = sys.stdin.read().strip()
tokens = list(map(int, raw.split()))
print(len(set(tokens[1:] if len(tokens) > 1 else tokens)))`
  },

  // 3. Matrix Transpose (JavaScript)
  {
    num: 3,
    id: "matrix_transpose",
    title: "Matrix Transpose",
    language: "javascript",
    statement: `Given an R by C 2D matrix of integers, compute and print its transpose matrix.

Input Format:
First line contains two integers R and C.
Next R lines contain C space-separated integers each.

Output Format:
C lines containing R space-separated integers each.

Constraints:
1 <= R, C <= 100

Input:
3 3
1 2 3
4 5 6
7 8 9
Output:
1 4 7
2 5 8
3 6 9`,
    constraints: "1 <= R, C <= 100",
    inputFormat: "First line contains two integers R and C. Next R lines contain C integers each.",
    outputFormat: "C lines containing R space-separated integers each.",
    refCode: `const raw = typeof stdin !== 'undefined' ? stdin : '';
const lines = raw.trim().split('\\n').map(l => l.trim()).filter(Boolean);
if (lines.length > 0) {
    const [r, c] = lines[0].split(/\\s+/).map(Number);
    const matrix = [];
    for (let i = 1; i <= r && i < lines.length; i++) {
        matrix.push(lines[i].split(/\\s+/).map(Number));
    }
    for (let j = 0; j < c; j++) {
        const row = [];
        for (let i = 0; i < r; i++) {
            row.push(matrix[i] && matrix[i][j] !== undefined ? matrix[i][j] : 0);
        }
        console.log(row.join(' '));
    }
}`,
    correctStudentCode: `const raw = typeof stdin !== 'undefined' ? stdin : '';
const lines = raw.trim().split('\\n').map(l => l.trim()).filter(Boolean);
if (lines.length > 0) {
    const [r, c] = lines[0].split(/\\s+/).map(Number);
    const matrix = [];
    for (let i = 1; i <= r && i < lines.length; i++) {
        matrix.push(lines[i].split(/\\s+/).map(Number));
    }
    for (let j = 0; j < c; j++) {
        const row = [];
        for (let i = 0; i < r; i++) {
            row.push(matrix[i] && matrix[i][j] !== undefined ? matrix[i][j] : 0);
        }
        console.log(row.join(' '));
    }
}`,
    incorrectStudentCode: `const raw = typeof stdin !== 'undefined' ? stdin : '';
const lines = raw.trim().split('\\n').map(l => l.trim()).filter(Boolean);
for (let i = 1; i < lines.length; i++) {
    console.log(lines[i]);
}`
  },

  // 4. Matrix Multiplication (C++)
  {
    num: 4,
    id: "matrix_multiplication",
    title: "Matrix Multiplication",
    language: "cpp",
    statement: `Given two matrices A (R1 x C1) and B (R2 x C2), compute their product A * B. If C1 != R2, output "Cannot multiply".

Input Format:
First line contains R1 and C1.
Next R1 lines contain matrix A.
Next line contains R2 and C2.
Next R2 lines contain matrix B.

Output Format:
Resulting matrix rows with space-separated integers, or "Cannot multiply".

Constraints:
1 <= R1, C1, R2, C2 <= 10

Input:
2 2
1 2
3 4
2 2
5 6
7 8
Output:
19 22
43 50`,
    constraints: "1 <= R1, C1, R2, C2 <= 10",
    inputFormat: "First line contains R1 and C1. Next R1 lines contain matrix A. Next line contains R2 and C2. Next R2 lines contain matrix B.",
    outputFormat: "Resulting matrix rows or Cannot multiply.",
    refCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int r1, c1;
    if (!(cin >> r1 >> c1)) return 0;
    vector<vector<int>> A(r1, vector<int>(c1));
    for (int i = 0; i < r1; i++) {
        for (int j = 0; j < c1; j++) {
            cin >> A[i][j];
        }
    }
    int r2, c2;
    if (!(cin >> r2 >> c2)) return 0;
    vector<vector<int>> B(r2, vector<int>(c2));
    for (int i = 0; i < r2; i++) {
        for (int j = 0; j < c2; j++) {
            cin >> B[i][j];
        }
    }
    if (c1 != r2) {
        cout << "Cannot multiply" << endl;
        return 0;
    }
    for (int i = 0; i < r1; i++) {
        for (int j = 0; j < c2; j++) {
            int sum = 0;
            for (int k = 0; k < c1; k++) {
                sum += A[i][k] * B[k][j];
            }
            cout << sum << (j + 1 == c2 ? "" : " ");
        }
        cout << endl;
    }
    return 0;
}`,
    correctStudentCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int r1, c1;
    if (!(cin >> r1 >> c1)) return 0;
    vector<vector<int>> A(r1, vector<int>(c1));
    for (int i = 0; i < r1; i++) {
        for (int j = 0; j < c1; j++) {
            cin >> A[i][j];
        }
    }
    int r2, c2;
    if (!(cin >> r2 >> c2)) return 0;
    vector<vector<int>> B(r2, vector<int>(c2));
    for (int i = 0; i < r2; i++) {
        for (int j = 0; j < c2; j++) {
            cin >> B[i][j];
        }
    }
    if (c1 != r2) {
        cout << "Cannot multiply" << endl;
        return 0;
    }
    for (int i = 0; i < r1; i++) {
        for (int j = 0; j < c2; j++) {
            int sum = 0;
            for (int k = 0; k < c1; k++) {
                sum += A[i][k] * B[k][j];
            }
            cout << sum << (j + 1 == c2 ? "" : " ");
        }
        cout << endl;
    }
    return 0;
}`,
    incorrectStudentCode: `#include <iostream>
using namespace std;
int main() {
    cout << "Cannot multiply" << endl;
    return 0;
}`
  },

  // 5. Balanced Parentheses (C)
  {
    num: 5,
    id: "balanced_parentheses",
    title: "Balanced Parentheses",
    language: "c",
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
    refCode: `#include <stdio.h>
#include <string.h>

int main() {
    char s[2048];
    if (scanf("%s", s) != 1) return 0;
    char stack[2048];
    int top = -1;
    int len = strlen(s);
    for (int i = 0; i < len; i++) {
        char ch = s[i];
        if (ch == '(' || ch == '{' || ch == '[') {
            stack[++top] = ch;
        } else if (ch == ')' || ch == '}' || ch == ']') {
            if (top < 0) {
                printf("NO\\n");
                return 0;
            }
            char open = stack[top--];
            if ((ch == ')' && open != '(') ||
                (ch == '}' && open != '{') ||
                (ch == ']' && open != '[')) {
                printf("NO\\n");
                return 0;
            }
        }
    }
    if (top == -1) {
        printf("YES\\n");
    } else {
        printf("NO\\n");
    }
    return 0;
}`,
    correctStudentCode: `#include <stdio.h>
#include <string.h>

int main() {
    char s[2048];
    if (scanf("%s", s) != 1) return 0;
    char stack[2048];
    int top = -1;
    int len = strlen(s);
    for (int i = 0; i < len; i++) {
        char ch = s[i];
        if (ch == '(' || ch == '{' || ch == '[') {
            stack[++top] = ch;
        } else if (ch == ')' || ch == '}' || ch == ']') {
            if (top < 0) {
                printf("NO\\n");
                return 0;
            }
            char open = stack[top--];
            if ((ch == ')' && open != '(') ||
                (ch == '}' && open != '{') ||
                (ch == ']' && open != '[')) {
                printf("NO\\n");
                return 0;
            }
        }
    }
    if (top == -1) {
        printf("YES\\n");
    } else {
        printf("NO\\n");
    }
    return 0;
}`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    printf("YES\\n");
    return 0;
}`
  },

  // 6. Queue Implementation (C)
  {
    num: 6,
    id: "queue_implementation",
    title: "Queue Operations",
    language: "c",
    statement: `Given a sequence of integers, simulate a FIFO (First-In, First-Out) queue by enqueuing all elements in arrival order and then dequeuing and printing them separated by spaces.

Input Format:
Single line containing space-separated integers to enqueue.

Output Format:
Space-separated integers dequeued in FIFO order.

Constraints:
1 <= n <= 1000

Input:
10 20 30 40
Output:
10 20 30 40`,
    constraints: "1 <= n <= 1000",
    inputFormat: "Single line containing space-separated integers to enqueue.",
    outputFormat: "Space-separated integers dequeued in FIFO order.",
    refCode: `#include <stdio.h>

int main() {
    int queue[2048];
    int head = 0, tail = 0;
    int val;
    while (scanf("%d", &val) == 1) {
        queue[tail++] = val;
    }
    for (int i = head; i < tail; i++) {
        printf("%d%s", queue[i], (i + 1 == tail ? "" : " "));
    }
    printf("\\n");
    return 0;
}`,
    correctStudentCode: `#include <stdio.h>

int main() {
    int queue[2048];
    int head = 0, tail = 0;
    int val;
    while (scanf("%d", &val) == 1) {
        queue[tail++] = val;
    }
    for (int i = head; i < tail; i++) {
        printf("%d%s", queue[i], (i + 1 == tail ? "" : " "));
    }
    printf("\\n");
    return 0;
}`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    int queue[2048];
    int tail = 0, val;
    while (scanf("%d", &val) == 1) {
        queue[tail++] = val;
    }
    for (int i = tail - 1; i >= 0; i--) {
        printf("%d%s", queue[i], (i == 0 ? "" : " "));
    }
    printf("\\n");
    return 0;
}`
  },

  // 7. Linked List Reversal (C)
  {
    num: 7,
    id: "linked_list_reversal",
    title: "Reverse a Linked List",
    language: "c",
    statement: `Given the elements of a singly linked list in sequence, reverse the list and print the node values in reversed order.

Input Format:
Single line containing space-separated integers representing node values.

Output Format:
Space-separated integers representing the reversed linked list.

Constraints:
1 <= n <= 1000

Input:
1 2 3 4 5
Output:
5 4 3 2 1`,
    constraints: "1 <= n <= 1000",
    inputFormat: "Single line containing space-separated integers representing node values.",
    outputFormat: "Space-separated integers representing the reversed linked list.",
    refCode: `#include <stdio.h>
#include <stdlib.h>

struct Node {
    int val;
    struct Node* next;
};

int main() {
    int v;
    struct Node* head = NULL;
    struct Node* tail = NULL;
    while (scanf("%d", &v) == 1) {
        struct Node* n = (struct Node*)malloc(sizeof(struct Node));
        n->val = v;
        n->next = NULL;
        if (!head) {
            head = n;
            tail = n;
        } else {
            tail->next = n;
            tail = n;
        }
    }
    struct Node* prev = NULL;
    struct Node* curr = head;
    while (curr) {
        struct Node* next = curr->next;
        curr->next = prev;
        prev = curr;
        curr = next;
    }
    head = prev;
    curr = head;
    while (curr) {
        printf("%d%s", curr->val, (curr->next ? " " : ""));
        curr = curr->next;
    }
    printf("\\n");
    return 0;
}`,
    correctStudentCode: `#include <stdio.h>
#include <stdlib.h>

struct Node {
    int val;
    struct Node* next;
};

int main() {
    int v;
    struct Node* head = NULL;
    struct Node* tail = NULL;
    while (scanf("%d", &v) == 1) {
        struct Node* n = (struct Node*)malloc(sizeof(struct Node));
        n->val = v;
        n->next = NULL;
        if (!head) {
            head = n;
            tail = n;
        } else {
            tail->next = n;
            tail = n;
        }
    }
    struct Node* prev = NULL;
    struct Node* curr = head;
    while (curr) {
        struct Node* next = curr->next;
        curr->next = prev;
        prev = curr;
        curr = next;
    }
    head = prev;
    curr = head;
    while (curr) {
        printf("%d%s", curr->val, (curr->next ? " " : ""));
        curr = curr->next;
    }
    printf("\\n");
    return 0;
}`,
    incorrectStudentCode: `#include <stdio.h>
int main() {
    int v;
    int first = 1;
    while (scanf("%d", &v) == 1) {
        if (!first) printf(" ");
        printf("%d", v);
        first = 0;
    }
    printf("\\n");
    return 0;
}`
  },

  // 8. Binary Search Tree Validation (Java)
  {
    num: 8,
    id: "bst_validation",
    title: "Validate BST Property",
    language: "java",
    statement: `Given a binary tree representation in level-order traversal format where -1 denotes a null node, determine if it satisfies the properties of a valid binary search tree. Output true or false.

Input Format:
Single line containing space-separated integers.

Output Format:
true or false.

Constraints:
1 <= nodes <= 100

Input:
2 1 3
Output:
true`,
    constraints: "1 <= nodes <= 100",
    inputFormat: "Single line containing space-separated integers.",
    outputFormat: "true or false.",
    refCode: `import java.util.*;

public class Solution {
    static class TreeNode {
        long val;
        TreeNode left, right;
        TreeNode(long v) { val = v; }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        List<Integer> nums = new ArrayList<>();
        while (sc.hasNextInt()) {
            nums.add(sc.nextInt());
        }
        if (nums.isEmpty()) {
            System.out.println("true");
            return;
        }
        if (nums.get(0) == -1) {
            System.out.println("true");
            return;
        }
        TreeNode root = new TreeNode(nums.get(0));
        Queue<TreeNode> q = new LinkedList<>();
        q.add(root);
        int idx = 1;
        while (!q.isEmpty() && idx < nums.size()) {
            TreeNode curr = q.poll();
            if (idx < nums.size()) {
                int leftVal = nums.get(idx++);
                if (leftVal != -1) {
                    curr.left = new TreeNode(leftVal);
                    q.add(curr.left);
                }
            }
            if (idx < nums.size()) {
                int rightVal = nums.get(idx++);
                if (rightVal != -1) {
                    curr.right = new TreeNode(rightVal);
                    q.add(curr.right);
                }
            }
        }
        boolean isValid = checkBST(root, Long.MIN_VALUE, Long.MAX_VALUE);
        System.out.println(isValid ? "true" : "false");
    }

    static boolean checkBST(TreeNode node, long minVal, long maxVal) {
        if (node == null) return true;
        if (node.val <= minVal || node.val >= maxVal) return false;
        return checkBST(node.left, minVal, node.val) && checkBST(node.right, node.val, maxVal);
    }
}`,
    correctStudentCode: `import java.util.*;

public class Solution {
    static class TreeNode {
        long val;
        TreeNode left, right;
        TreeNode(long v) { val = v; }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        List<Integer> nums = new ArrayList<>();
        while (sc.hasNextInt()) {
            nums.add(sc.nextInt());
        }
        if (nums.isEmpty()) {
            System.out.println("true");
            return;
        }
        if (nums.get(0) == -1) {
            System.out.println("true");
            return;
        }
        TreeNode root = new TreeNode(nums.get(0));
        Queue<TreeNode> q = new LinkedList<>();
        q.add(root);
        int idx = 1;
        while (!q.isEmpty() && idx < nums.size()) {
            TreeNode curr = q.poll();
            if (idx < nums.size()) {
                int leftVal = nums.get(idx++);
                if (leftVal != -1) {
                    curr.left = new TreeNode(leftVal);
                    q.add(curr.left);
                }
            }
            if (idx < nums.size()) {
                int rightVal = nums.get(idx++);
                if (rightVal != -1) {
                    curr.right = new TreeNode(rightVal);
                    q.add(curr.right);
                }
            }
        }
        boolean isValid = checkBST(root, Long.MIN_VALUE, Long.MAX_VALUE);
        System.out.println(isValid ? "true" : "false");
    }

    static boolean checkBST(TreeNode node, long minVal, long maxVal) {
        if (node == null) return true;
        if (node.val <= minVal || node.val >= maxVal) return false;
        return checkBST(node.left, minVal, node.val) && checkBST(node.right, node.val, maxVal);
    }
}`,
    incorrectStudentCode: `import java.util.Scanner;
public class Solution {
    public static void main(String[] args) {
        System.out.println("true");
    }
}`
  },

  // 9. Binary Tree Level-Order Traversal (Java)
  {
    num: 9,
    id: "level_order_traversal",
    title: "Binary Tree Level Order Traversal",
    language: "java",
    statement: `Given the level-order traversal array of a binary tree where -1 represents null, output the non-null elements in level order.

Input Format:
Single line containing space-separated integers representing the binary tree.

Output Format:
Space-separated integers representing the visited nodes.

Constraints:
1 <= nodes <= 1000

Input:
3 9 20 -1 -1 15 7
Output:
3 9 20 15 7`,
    constraints: "1 <= nodes <= 1000",
    inputFormat: "Single line containing space-separated integers representing the binary tree.",
    outputFormat: "Space-separated integers representing the visited nodes.",
    refCode: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        List<String> res = new ArrayList<>();
        while (sc.hasNextInt()) {
            int val = sc.nextInt();
            if (val != -1) {
                res.add(String.valueOf(val));
            }
        }
        System.out.println(String.join(" ", res));
    }
}`,
    correctStudentCode: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        List<String> res = new ArrayList<>();
        while (sc.hasNextInt()) {
            int val = sc.nextInt();
            if (val != -1) {
                res.add(String.valueOf(val));
            }
        }
        System.out.println(String.join(" ", res));
    }
}`,
    incorrectStudentCode: `import java.util.Scanner;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int c = 0;
        while (sc.hasNextInt()) { sc.nextInt(); c++; }
        System.out.println(c);
    }
}`
  },

  // 10. Graph Cycle Detection (C++)
  {
    num: 10,
    id: "graph_cycle_detection",
    title: "Graph Cycle Detection",
    language: "cpp",
    statement: `Given an undirected graph with V vertices and E edges, determine if the graph contains any cycle. Output 'YES' or 'NO'.

Input Format:
First line contains V and E.
Next E lines contain edge pairs u and v.

Output Format:
YES if graph contains cycle, NO otherwise.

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
    inputFormat: "First line contains V and E. Next E lines contain edge pairs u and v.",
    outputFormat: "YES if graph contains cycle, NO otherwise.",
    refCode: `#include <iostream>
#include <vector>
using namespace std;

bool dfs(int u, int p, const vector<vector<int>>& adj, vector<bool>& vis) {
    vis[u] = true;
    for (int v : adj[u]) {
        if (!vis[v]) {
            if (dfs(v, u, adj, vis)) return true;
        } else if (v != p) {
            return true;
        }
    }
    return false;
}

int main() {
    int v, e;
    if (!(cin >> v >> e)) return 0;
    vector<vector<int>> adj(v + 1);
    for (int i = 0; i < e; i++) {
        int u, w;
        if (cin >> u >> w && u >= 1 && u <= v && w >= 1 && w <= v) {
            adj[u].push_back(w);
            adj[w].push_back(u);
        }
    }
    vector<bool> vis(v + 1, false);
    bool hasCycle = false;
    for (int i = 1; i <= v; i++) {
        if (!vis[i]) {
            if (dfs(i, 0, adj, vis)) {
                hasCycle = true;
                break;
            }
        }
    }
    cout << (hasCycle ? "YES" : "NO") << endl;
    return 0;
}`,
    correctStudentCode: `#include <iostream>
#include <vector>
using namespace std;

bool dfs(int u, int p, const vector<vector<int>>& adj, vector<bool>& vis) {
    vis[u] = true;
    for (int v : adj[u]) {
        if (!vis[v]) {
            if (dfs(v, u, adj, vis)) return true;
        } else if (v != p) {
            return true;
        }
    }
    return false;
}

int main() {
    int v, e;
    if (!(cin >> v >> e)) return 0;
    vector<vector<int>> adj(v + 1);
    for (int i = 0; i < e; i++) {
        int u, w;
        if (cin >> u >> w && u >= 1 && u <= v && w >= 1 && w <= v) {
            adj[u].push_back(w);
            adj[w].push_back(u);
        }
    }
    vector<bool> vis(v + 1, false);
    bool hasCycle = false;
    for (int i = 1; i <= v; i++) {
        if (!vis[i]) {
            if (dfs(i, 0, adj, vis)) {
                hasCycle = true;
                break;
            }
        }
    }
    cout << (hasCycle ? "YES" : "NO") << endl;
    return 0;
}`,
    incorrectStudentCode: `#include <iostream>
using namespace std;
int main() {
    cout << "NO" << endl;
    return 0;
}`
  },

  // 11. Topological Sorting (C++)
  {
    num: 11,
    id: "topological_sorting",
    title: "Topological Sort in Directed Graph",
    language: "cpp",
    statement: `Given a directed acyclic graph (DAG) with V vertices and E edges, output a valid topological ordering of vertices separated by spaces. If a cycle exists, output -1.

Input Format:
First line contains V and E.
Next E lines contain directed edges u and v from u to v.

Output Format:
Space-separated integers representing a valid topological sort, or -1 if cycle detected.

Constraints:
1 <= V <= 1000, 0 <= E <= 2000

Input:
4 3
1 2
2 3
3 4
Output:
1 2 3 4`,
    constraints: "1 <= V <= 1000, 0 <= E <= 2000",
    inputFormat: "First line contains V and E. Next E lines contain directed edges u and v from u to v.",
    outputFormat: "Space-separated integers representing a valid topological sort, or -1.",
    refCode: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

int main() {
    int v, e;
    if (!(cin >> v >> e)) return 0;
    vector<vector<int>> adj(v + 1);
    vector<int> inDegree(v + 1, 0);
    for (int i = 0; i < e; i++) {
        int u, w;
        if (cin >> u >> w && u >= 1 && u <= v && w >= 1 && w <= v) {
            adj[u].push_back(w);
            inDegree[w]++;
        }
    }
    queue<int> q;
    for (int i = 1; i <= v; i++) {
        if (inDegree[i] == 0) q.push(i);
    }
    vector<int> topo;
    while (!q.empty()) {
        int curr = q.front();
        q.pop();
        topo.push_back(curr);
        for (int nxt : adj[curr]) {
            if (--inDegree[nxt] == 0) {
                q.push(nxt);
            }
        }
    }
    if ((int)topo.size() != v) {
        cout << -1 << endl;
    } else {
        for (size_t i = 0; i < topo.size(); i++) {
            cout << topo[i] << (i + 1 == topo.size() ? "" : " ");
        }
        cout << endl;
    }
    return 0;
}`,
    correctStudentCode: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

int main() {
    int v, e;
    if (!(cin >> v >> e)) return 0;
    vector<vector<int>> adj(v + 1);
    vector<int> inDegree(v + 1, 0);
    for (int i = 0; i < e; i++) {
        int u, w;
        if (cin >> u >> w && u >= 1 && u <= v && w >= 1 && w <= v) {
            adj[u].push_back(w);
            inDegree[w]++;
        }
    }
    queue<int> q;
    for (int i = 1; i <= v; i++) {
        if (inDegree[i] == 0) q.push(i);
    }
    vector<int> topo;
    while (!q.empty()) {
        int curr = q.front();
        q.pop();
        topo.push_back(curr);
        for (int nxt : adj[curr]) {
            if (--inDegree[nxt] == 0) {
                q.push(nxt);
            }
        }
    }
    if ((int)topo.size() != v) {
        cout << -1 << endl;
    } else {
        for (size_t i = 0; i < topo.size(); i++) {
            cout << topo[i] << (i + 1 == topo.size() ? "" : " ");
        }
        cout << endl;
    }
    return 0;
}`,
    incorrectStudentCode: `#include <iostream>
using namespace std;
int main() {
    int v, e;
    if (cin >> v >> e) {
        for (int i = 1; i <= v; i++) cout << i << (i == v ? "" : " ");
        cout << endl;
    }
    return 0;
}`
  },

  // 12. Recursive Power Calculation (Python)
  {
    num: 12,
    id: "recursive_power",
    title: "Recursive Power Calculation",
    language: "python",
    statement: `Given two integers base x and exponent n, compute x raised to the power n (x^n).

Input Format:
Single line containing two integers x and n.

Output Format:
Single integer representing x^n.

Constraints:
-10 <= x <= 10, 0 <= n <= 10

Input:
2 10
Output:
1024`,
    constraints: "-10 <= x <= 10, 0 <= n <= 10",
    inputFormat: "Single line containing two integers x and n.",
    outputFormat: "Single integer representing x^n.",
    refCode: `import sys

def power(x, n):
    if n == 0:
        return 1
    if n < 0:
        return 0
    half = power(x, n // 2)
    if n % 2 == 0:
        return half * half
    else:
        return x * half * half

def solve():
    raw = sys.stdin.read().strip()
    if not raw:
        return
    tokens = raw.split()
    if len(tokens) >= 2:
        x, n = int(tokens[0]), int(tokens[1])
        print(power(x, n))

if __name__ == '__main__':
    solve()`,
    correctStudentCode: `import sys

def power(x, n):
    if n == 0:
        return 1
    if n < 0:
        return 0
    half = power(x, n // 2)
    if n % 2 == 0:
        return half * half
    else:
        return x * half * half

def solve():
    raw = sys.stdin.read().strip()
    if not raw:
        return
    tokens = raw.split()
    if len(tokens) >= 2:
        x, n = int(tokens[0]), int(tokens[1])
        print(power(x, n))

if __name__ == '__main__':
    solve()`,
    incorrectStudentCode: `import sys
tokens = sys.stdin.read().strip().split()
if len(tokens) >= 2:
    print(int(tokens[0]) * int(tokens[1]))`
  },

  // 13. N-Queens (JavaScript)
  {
    num: 13,
    id: "n_queens",
    title: "N-Queens Puzzle Solutions",
    language: "javascript",
    statement: `Given an integer N representing the size of an N x N chessboard, return the total number of distinct solutions to the N-Queens puzzle.

Input Format:
Single line containing an integer N.

Output Format:
Single integer representing the number of distinct solutions.

Constraints:
1 <= N <= 12

Input:
4
Output:
2`,
    constraints: "1 <= N <= 12",
    inputFormat: "Single line containing an integer N.",
    outputFormat: "Single integer representing the number of distinct solutions.",
    refCode: `const raw = typeof stdin !== 'undefined' ? stdin : '';
const token = raw.trim().split(/\\s+/)[0];
const n = parseInt(token, 10);

if (isNaN(n) || n <= 0) {
    console.log(0);
} else if (n > 12) {
    console.log(0);
} else {
    let count = 0;
    function solve(row, cols, diag1, diag2) {
        if (row === n) {
            count++;
            return;
        }
        for (let col = 0; col < n; col++) {
            const d1 = row - col + n;
            const d2 = row + col;
            if (!cols[col] && !diag1[d1] && !diag2[d2]) {
                cols[col] = true;
                diag1[d1] = true;
                diag2[d2] = true;
                solve(row + 1, cols, diag1, diag2);
                cols[col] = false;
                diag1[d1] = false;
                diag2[d2] = false;
            }
        }
    }
    solve(0, {}, {}, {});
    console.log(count);
}`,
    correctStudentCode: `const raw = typeof stdin !== 'undefined' ? stdin : '';
const token = raw.trim().split(/\\s+/)[0];
const n = parseInt(token, 10);

if (isNaN(n) || n <= 0) {
    console.log(0);
} else if (n > 12) {
    console.log(0);
} else {
    let count = 0;
    function solve(row, cols, diag1, diag2) {
        if (row === n) {
            count++;
            return;
        }
        for (let col = 0; col < n; col++) {
            const d1 = row - col + n;
            const d2 = row + col;
            if (!cols[col] && !diag1[d1] && !diag2[d2]) {
                cols[col] = true;
                diag1[d1] = true;
                diag2[d2] = true;
                solve(row + 1, cols, diag1, diag2);
                cols[col] = false;
                diag1[d1] = false;
                diag2[d2] = false;
            }
        }
    }
    solve(0, {}, {}, {});
    console.log(count);
}`,
    incorrectStudentCode: `console.log(1);`
  },

  // 14. 0/1 Knapsack (Java)
  {
    num: 14,
    id: "01_knapsack",
    title: "0/1 Knapsack Problem",
    language: "java",
    statement: `Given N items with values and weights, and a knapsack of capacity W, find the maximum value that can be put in the knapsack.

Input Format:
First line contains two integers N and W.
Second line contains N integers representing values.
Third line contains N integers representing weights.

Output Format:
Single integer representing maximum achievable value.

Constraints:
1 <= N <= 100, 1 <= W <= 1000

Input:
3 50
60 100 120
10 20 30
Output:
220`,
    constraints: "1 <= N <= 100, 1 <= W <= 1000",
    inputFormat: "First line contains two integers N and W. Second line contains values. Third line contains weights.",
    outputFormat: "Single integer representing maximum achievable value.",
    refCode: `import java.util.Scanner;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        if (!sc.hasNextInt()) return;
        int w = sc.nextInt();
        int[] val = new int[n];
        for (int i = 0; i < n && sc.hasNextInt(); i++) {
            val[i] = sc.nextInt();
        }
        int[] wt = new int[n];
        for (int i = 0; i < n && sc.hasNextInt(); i++) {
            wt[i] = sc.nextInt();
        }
        int[] dp = new int[w + 1];
        for (int i = 0; i < n; i++) {
            for (int cap = w; cap >= wt[i]; cap--) {
                dp[cap] = Math.max(dp[cap], dp[cap - wt[i]] + val[i]);
            }
        }
        System.out.println(dp[w]);
    }
}`,
    correctStudentCode: `import java.util.Scanner;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        if (!sc.hasNextInt()) return;
        int w = sc.nextInt();
        int[] val = new int[n];
        for (int i = 0; i < n && sc.hasNextInt(); i++) {
            val[i] = sc.nextInt();
        }
        int[] wt = new int[n];
        for (int i = 0; i < n && sc.hasNextInt(); i++) {
            wt[i] = sc.nextInt();
        }
        int[] dp = new int[w + 1];
        for (int i = 0; i < n; i++) {
            for (int cap = w; cap >= wt[i]; cap--) {
                dp[cap] = Math.max(dp[cap], dp[cap - wt[i]] + val[i]);
            }
        }
        System.out.println(dp[w]);
    }
}`,
    incorrectStudentCode: `import java.util.Scanner;
public class Solution {
    public static void main(String[] args) {
        System.out.println(0);
    }
}`
  },

  // 15. Multiple Test Case Processing (JavaScript)
  {
    num: 15,
    id: "multiple_test_cases",
    title: "Multiple Test Case Processing",
    language: "javascript",
    statement: `Given T test cases, each consisting of an integer N, compute the sum of integers from 1 to N.

Input Format:
First line contains T, number of test cases.
Next T lines each contain an integer N.

Output Format:
For each test case, output the sum from 1 to N on a new line.

Constraints:
1 <= T <= 100, 1 <= N <= 1000

Input:
3
5
10
1
Output:
15
55
1`,
    constraints: "1 <= T <= 100, 1 <= N <= 1000",
    inputFormat: "First line contains T. Next T lines contain integer N.",
    outputFormat: "Sum from 1 to N for each test case.",
    refCode: `const raw = typeof stdin !== 'undefined' ? stdin : '';
const tokens = raw.trim().split(/\\s+/).map(Number).filter(n => !isNaN(n));
if (tokens.length > 0) {
    if (tokens.length === 1) {
        const n = tokens[0];
        console.log(n > 0 ? (n * (n + 1)) / 2 : 0);
    } else {
        const t = tokens[0];
        for (let i = 1; i <= t && i < tokens.length; i++) {
            const n = tokens[i];
            console.log(n > 0 ? (n * (n + 1)) / 2 : 0);
        }
    }
}`,
    correctStudentCode: `const raw = typeof stdin !== 'undefined' ? stdin : '';
const tokens = raw.trim().split(/\\s+/).map(Number).filter(n => !isNaN(n));
if (tokens.length > 0) {
    if (tokens.length === 1) {
        const n = tokens[0];
        console.log(n > 0 ? (n * (n + 1)) / 2 : 0);
    } else {
        const t = tokens[0];
        for (let i = 1; i <= t && i < tokens.length; i++) {
            const n = tokens[i];
            console.log(n > 0 ? (n * (n + 1)) / 2 : 0);
        }
    }
}`,
    incorrectStudentCode: `const raw = typeof stdin !== 'undefined' ? stdin : '';
const tokens = raw.trim().split(/\\s+/).map(Number).filter(n => !isNaN(n));
if (tokens.length > 0) {
    console.log(tokens[0]);
}`
  }
];

function saveScreenshot(page, filename) {
  const artPath = path.join(ARTIFACT_DIR, filename);
  const localPath = path.join(LOCAL_DIR, filename);
  return Promise.all([
    page.screenshot({ path: artPath, fullPage: true }).catch(() => {}),
    page.screenshot({ path: localPath, fullPage: true }).catch(() => {})
  ]);
}

(async () => {
  console.log('================================================================');
  console.log('   NILA TESTLAB AI — 15-PROBLEM UNIVERSAL ENGINE STRESS TEST    ');
  console.log('================================================================\n');

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME_PATH,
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
    console.log(`[TEST ${test.num}/15] ${test.title} (${test.language.toUpperCase()})`);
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

      // Set form fields via React AppContext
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
      await saveScreenshot(page, `stress_test${test.num}_${test.id}_01_entry.png`);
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
      console.log(`✓ Step 2: Analysis Completed:`, analysisData);
      await page.evaluate(() => new Promise(r => setTimeout(r, 400)));
      await saveScreenshot(page, `stress_test${test.num}_${test.id}_02_analysis.png`);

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
        console.log(`    [#\${idx+1}] \${c.id} (\${c.category}): input="\${c.input.replace(/\\n/g, '\\\\n')}" -> Validation: \${c.validation_status}`);
      });

      // Navigate to TestCaseViewer
      await page.evaluate(() => {
        window.__nila_app_context__.navigate('test-case-viewer');
      });
      await page.evaluate(() => new Promise(r => setTimeout(r, 600)));
      await saveScreenshot(page, `stress_test${test.num}_${test.id}_03_viewer_unverified.png`);

      // 4. Open Reference Solution Modal & Execute Reference Code in Sandbox
      console.log(`- Executing Reference Solution in Browser Sandbox (\${test.language})...`);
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
      console.log(`✓ Step 4: Reference Execution: \${cleanExecCount} / \${refResults.results.length} Clean (\${refResults.overall_status})`);
      refResults.results.forEach((r, idx) => {
        console.log(`    [#\${idx+1}] \${r.id}: output="\${(r.proposed_output || '').replace(/\\n/g, '\\\\n')}" (\${r.status}, \${r.duration_ms}ms)`);
      });

      await page.evaluate(() => new Promise(r => setTimeout(r, 600)));
      await saveScreenshot(page, `stress_test${test.num}_${test.id}_04_reference_modal.png`);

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
      console.log(`✓ Step 5: Test Cases Marked Verified: \${verifiedCount} / 5 Verified.`);
      await saveScreenshot(page, `stress_test${test.num}_${test.id}_05_viewer_verified.png`);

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
      console.log(`✓ Step 6: Correct Solution Evaluation: \${correctEval.passed} / \${correctEval.total} PASSED (All Passed: \${correctEval.all_passed})`);
      await page.evaluate(() => new Promise(r => setTimeout(r, 800)));
      await saveScreenshot(page, `stress_test${test.num}_${test.id}_06_student_pass.png`);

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
      console.log(`✓ Step 7: Buggy Solution Evaluation: \${wrongEval.passed} / \${wrongEval.total} PASSED (\${wrongEval.failed} Caught/Failed)`);
      await page.evaluate(() => new Promise(r => setTimeout(r, 800)));
      await saveScreenshot(page, `stress_test${test.num}_${test.id}_07_student_wrong.png`);

      if (cleanExecCount === 5 && correctEval.all_passed) {
        testRecord.status = 'PASSED';
      } else {
        testRecord.status = 'PARTIAL';
      }

    } catch (err) {
      console.error(`✗ Error in Test ${test.num} (${test.title}):`, err.message);
      testRecord.status = 'ERROR';
      testRecord.error = err.message;
    } finally {
      reportResults.push(testRecord);
      await page.close().catch(() => {});
    }
  }

  await browser.close();

  // Save JSON report
  const jsonPath = path.join(LOCAL_DIR, 'stress_audit_results.json');
  fs.writeFileSync(jsonPath, JSON.stringify(reportResults, null, 2));
  console.log(`\n==============================================================`);
  console.log(`STRESS TEST COMPLETED: \${reportResults.filter(r => r.status === 'PASSED').length} / \${reportResults.length} PASSED`);
  console.log(`Saved detailed report data to \${jsonPath}`);
  console.log(`==============================================================\n`);
})();
