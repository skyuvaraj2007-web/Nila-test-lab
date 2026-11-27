import sys
from backend.services.analyzer_service import analyzer_service
from backend.services.input_format_parser import input_format_parser
from backend.services.input_validator import input_validator
from backend.generators.test_case_generator import test_case_generator
from backend.generators.reference_solvers import ReferenceSolvers
from backend.models.schemas import GenerateRequest

def test_binary_search():
    print("--- Testing Binary Search ---")
    statement = """Given a sorted array of integers and a target value, use binary search to determine if the target exists in the array. Output 1 if found, 0 otherwise.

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
1"""
    
    # 1. Contract
    contract = input_format_parser.parse_contract(statement)
    print(f"Contract type: {contract.contract_type}, variant: {contract.format_variant}")
    assert contract.contract_type == "BINARY_SEARCH"
    assert contract.format_variant == "NK_ARRAY"

    # 2. Generation
    req = GenerateRequest(
        statement=statement,
        constraints="1 <= N <= 10000",
        language="cpp",
        test_case_count=5,
        avoid_duplicates=True,
        mode="automatic"
    )
    resp = test_case_generator.generate(req)
    print(f"Generated {len(resp.test_cases)} cases:")
    for idx, tc in enumerate(resp.test_cases, 1):
        print(f"  TC #{idx}: input=\n{tc.input}\n  expected={tc.expected}, validation={tc.validation_status}")
        assert tc.validation_status == "VALID", f"TC #{idx} validation failed: {tc.validation_message}"
        lines = tc.input.strip().split('\n')
        assert len(lines) == 2, f"TC #{idx} should have 2 lines"
        N, K = map(int, lines[0].split())
        arr = list(map(int, lines[1].split()))
        assert len(arr) == N, f"Array length {len(arr)} != N {N}"
        assert all(arr[i] <= arr[i+1] for i in range(len(arr)-1)), "Array not sorted"
        expected = "1" if K in arr else "0"
        assert tc.expected == expected, f"Expected {expected} but got {tc.expected}"
    print("Binary Search PASSED!\n")

def test_matrix_transpose():
    print("--- Testing Matrix Transpose ---")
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

    # 1. Contract
    contract = input_format_parser.parse_contract(statement)
    print(f"Contract type: {contract.contract_type}")
    assert contract.contract_type == "MATRIX_TRANSPOSE"

    # 2. Generation
    req = GenerateRequest(
        statement=statement,
        constraints="1 <= R, C <= 50",
        language="javascript",
        test_case_count=5,
        avoid_duplicates=True,
        mode="automatic"
    )
    resp = test_case_generator.generate(req)
    print(f"Generated {len(resp.test_cases)} cases:")
    for idx, tc in enumerate(resp.test_cases, 1):
        print(f"  TC #{idx}: input=\n{tc.input}\n  expected=\n{tc.expected}\n  validation={tc.validation_status}")
        assert tc.validation_status == "VALID", f"TC #{idx} validation failed: {tc.validation_message}"
        lines = tc.input.strip().split('\n')
        R, C = map(int, lines[0].split())
        assert len(lines) == R + 1
        for row_str in lines[1:]:
            assert len(row_str.split()) == C
        exp_lines = tc.expected.strip().split('\n')
        assert len(exp_lines) == C
        for exp_row in exp_lines:
            assert len(exp_row.split()) == R
    print("Matrix Transpose PASSED!\n")

def test_multiple_test_cases():
    print("--- Testing Multiple Test Cases ---")
    statement = """Process multiple test cases. First line contains integer T denoting number of test cases. Each subsequent test case consists of two integers A and B on a single line. For each test case, print the sum A + B on a new line.

Input Format:
First line contains an integer T.
Next T lines contain two integers A and B.

Output Format:
T lines, each containing the sum A + B for that testcase.

Constraints:
1 <= T <= 100, -1000 <= A, B <= 1000

Input:
2
10 20
30 40
Output:
30
70"""

    # 1. Contract
    contract = input_format_parser.parse_contract(statement)
    print(f"Contract type: {contract.contract_type}")
    assert contract.contract_type == "MULTIPLE_TEST_CASES"

    # 2. Generation
    req = GenerateRequest(
        statement=statement,
        constraints="1 <= T <= 100",
        language="javascript",
        test_case_count=5,
        avoid_duplicates=True,
        mode="automatic"
    )
    resp = test_case_generator.generate(req)
    print(f"Generated {len(resp.test_cases)} cases:")
    for idx, tc in enumerate(resp.test_cases, 1):
        print(f"  TC #{idx}: input=\n{tc.input}\n  expected=\n{tc.expected}\n  validation={tc.validation_status}")
        assert tc.validation_status == "VALID", f"TC #{idx} validation failed: {tc.validation_message}"
        lines = tc.input.strip().split('\n')
        T = int(lines[0].strip())
        assert len(lines) == T + 1
        for row_str in lines[1:]:
            assert len(row_str.split()) == 2
        exp_lines = tc.expected.strip().split('\n')
        assert len(exp_lines) == T
    print("Multiple Test Cases PASSED!\n")

if __name__ == '__main__':
    test_binary_search()
    test_matrix_transpose()
    test_multiple_test_cases()
    print("ALL 3 BUG FIX TESTS PASSED WITH 100% SUCCESS!")
