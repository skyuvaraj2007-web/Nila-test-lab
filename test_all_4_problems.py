from backend.services.analyzer_service import analyzer_service
from backend.services.input_format_parser import input_format_parser
from backend.services.input_validator import input_validator
from backend.generators.test_case_generator import test_case_generator
from backend.generators.reference_solvers import ReferenceSolvers
from backend.models.schemas import GenerateRequest

def test_matrix_transpose():
    print("=== 1. MATRIX TRANSPOSE (JS) ===")
    statement = """Given an R by C 2D matrix of integers, compute and print its transpose matrix.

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
3 6"""
    resp = test_case_generator.generate(GenerateRequest(statement=statement, language="javascript", test_case_count=5))
    print(f"Generated {len(resp.test_cases)} cases:")
    for idx, tc in enumerate(resp.test_cases, 1):
        print(f"  TC #{idx}: input=\n{tc.input}\n  validation={tc.validation_status}")
        assert tc.validation_status == "VALID", f"Validation failed: {tc.validation_message}"
        solved = ReferenceSolvers.solve_matrix_transpose(tc.input)
        assert solved != "", "Solver returned empty string"
    print("Matrix Transpose PASSED!\n")

def test_graph_cycle():
    print("=== 2. GRAPH CYCLE DETECTION (C++) ===")
    statement = """Given an undirected graph with V vertices and E edges, determine if the graph contains any cycle. Output 'YES' if a cycle exists, 'NO' otherwise.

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
YES"""
    resp = test_case_generator.generate(GenerateRequest(statement=statement, language="cpp", test_case_count=5))
    print(f"Generated {len(resp.test_cases)} cases:")
    yes_count = 0
    no_count = 0
    from collections import defaultdict
    for idx, tc in enumerate(resp.test_cases, 1):
        lines = tc.input.strip().split('\n')
        v, e = map(int, lines[0].split())
        edges = [tuple(map(int, l.split())) for l in lines[1:1+e]]
        adj = defaultdict(list)
        for a, b in edges:
            adj[a].append(b)
            adj[b].append(a)
        vis = set()
        def dfs(u, p):
            vis.add(u)
            for nxt in adj[u]:
                if nxt == p: continue
                if nxt in vis: return True
                if dfs(nxt, u): return True
            return False
        has_cycle = False
        for i in range(1, v + 1):
            if i not in vis:
                if dfs(i, 0):
                    has_cycle = True
                    break
        ans = "YES" if has_cycle else "NO"
        if ans == "YES": yes_count += 1
        else: no_count += 1
        print(f"  TC #{idx} (V={v}, E={e}): cycle={ans}, validation={tc.validation_status}")
        assert tc.validation_status == "VALID"
    print(f"Diversity: {yes_count} YES, {no_count} NO")
    assert yes_count >= 1, "Must contain at least 1 YES cycle case"
    assert no_count >= 1, "Must contain at least 1 NO cycle case"
    print("Graph Cycle Detection PASSED!\n")

def test_knapsack():
    print("=== 3. 0/1 KNAPSACK (JAVA) ===")
    statement = """Given N items, each with a weight and a value, determine the maximum value that can be put in a knapsack of capacity W.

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
3"""
    resp = test_case_generator.generate(GenerateRequest(statement=statement, language="java", test_case_count=5))
    print(f"Generated {len(resp.test_cases)} cases:")
    for idx, tc in enumerate(resp.test_cases, 1):
        lines = tc.input.strip().split('\n')
        assert len(lines) == 3, f"Knapsack input must have exactly 3 lines, got {len(lines)}"
        n, w = map(int, lines[0].split())
        vals = list(map(int, lines[1].split()))
        wts = list(map(int, lines[2].split()))
        assert len(vals) == n, f"Values count {len(vals)} != n {n}"
        assert len(wts) == n, f"Weights count {len(wts)} != n {n}"
        
        # DP solve
        dp = [0] * (w + 1)
        for i in range(n):
            for j in range(w, wts[i] - 1, -1):
                dp[j] = max(dp[j], dp[j - wts[i]] + vals[i])
        max_val = dp[w]
        print(f"  TC #{idx} (N={n}, W={w}): MaxVal={max_val}, validation={tc.validation_status}")
        assert tc.validation_status == "VALID"
    print("0/1 Knapsack PASSED!\n")

def test_multiple_test_cases():
    print("=== 4. MULTIPLE TEST CASES (JS) ===")
    statement = """Process multiple test cases. First line contains integer T denoting number of test cases. Each subsequent test case consists of two integers A and B on a single line. For each test case, print the sum A + B on a new line.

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
30"""
    resp = test_case_generator.generate(GenerateRequest(statement=statement, language="javascript", test_case_count=5))
    print(f"Generated {len(resp.test_cases)} cases:")
    for idx, tc in enumerate(resp.test_cases, 1):
        lines = tc.input.strip().split('\n')
        t = int(lines[0].split()[0])
        assert len(lines) == t + 1, f"Expected {t+1} lines, got {len(lines)}"
        solved = ReferenceSolvers.solve_multiple_test_cases(tc.input)
        out_lines = solved.strip().split('\n')
        assert len(out_lines) == t, f"Expected {t} output lines, got {len(out_lines)}"
        print(f"  TC #{idx} (T={t}): {out_lines}, validation={tc.validation_status}")
        assert tc.validation_status == "VALID"
    print("Multiple Test Cases PASSED!\n")

if __name__ == '__main__':
    test_matrix_transpose()
    test_graph_cycle()
    test_knapsack()
    test_multiple_test_cases()
    print("ALL 4 PROBLEMS VERIFIED SUCCESSFULLY!")
