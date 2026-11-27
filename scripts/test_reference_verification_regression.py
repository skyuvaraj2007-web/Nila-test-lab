import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from backend.services.input_format_parser import InputFormatParser, InputContract
from backend.services.question_analyzer import QuestionAnalyzer
from backend.services.input_validator import input_validator
from backend.generators.universal_generator import universal_test_case_generator
from backend.generators.reference_solvers import ReferenceSolvers

solve_sort_students = ReferenceSolvers.solve_sort_students

def validate_input_against_contract(input_str, contract=None, problem_key=None):
    return input_validator.validate_case(input_str=input_str, contract=contract, problem_key=problem_key)

def test_sort_students_contract():
    statement = """
Sort Students by Marks

Given N students with their names and marks, sort them in descending order of marks.
If two students have the same marks, sort them alphabetically by their name.

Input Format:
First line contains integer N.
Next N lines each contain a student's name and marks separated by space.

Sample Input:
5
Arun 85
Bala 92
Charan 85
David 70
Ezhil 92

Constraints:
1 <= N <= 1000
0 <= marks <= 100
    """
    contract = InputFormatParser().parse_contract(statement)
    assert contract.contract_type == "N_RECORDS_WITH_FIELDS", f"Expected N_RECORDS_WITH_FIELDS, got {contract.contract_type}"
    assert contract.record_count_var == "N"
    print("[PASS] test_sort_students_contract parsed successfully as N_RECORDS_WITH_FIELDS")

def test_sort_students_sample():
    sample_in = "5\nArun 85\nBala 92\nCharan 85\nDavid 70\nEzhil 92"
    expected_out = "Bala 92\nEzhil 92\nArun 85\nCharan 85\nDavid 70"
    actual = solve_sort_students(sample_in)
    assert actual == expected_out, f"Expected:\n{expected_out}\nGot:\n{actual}"
    print("[PASS] test_sort_students_sample matches expected output exactly")

def test_boundary_n_1():
    inp = "1\nAlice 100"
    expected = "Alice 100"
    actual = solve_sort_students(inp)
    assert actual == expected, f"Expected: {expected}, Got: {actual}"
    
    val = validate_input_against_contract(inp, InputContract(contract_type="N_RECORDS_WITH_FIELDS"), "sort_students_by_marks")
    assert val.is_valid, f"Validation failed: {val.message}"
    print("[PASS] test_boundary_n_1 passed")

def test_equal_marks_tie_breaking():
    inp = "3\nZack 90\nAdam 90\nBrian 90"
    expected = "Adam 90\nBrian 90\nZack 90"
    actual = solve_sort_students(inp)
    assert actual == expected, f"Expected:\n{expected}\nGot:\n{actual}"
    print("[PASS] test_equal_marks_tie_breaking passed (alphabetical order maintained)")

def test_distinct_and_extremes():
    inp = "4\nMid 50\nZero 0\nMax 100\nTop 99"
    expected = "Max 100\nTop 99\nMid 50\nZero 0"
    actual = solve_sort_students(inp)
    assert actual == expected, f"Expected:\n{expected}\nGot:\n{actual}"
    print("[PASS] test_distinct_and_extremes passed (0 and 100 handled properly)")

def test_generator_produces_valid_cases():
    statement = """
Sort Students by Marks

Given N students with their names and marks, sort them in descending order of marks.
If two students have the same marks, sort them alphabetically by their name.

Input Format:
First line contains integer N.
Next N lines each contain a student's name and marks separated by space.

Sample Input:
5
Arun 85
Bala 92
Charan 85
David 70
Ezhil 92

Constraints:
1 <= N <= 1000
0 <= marks <= 100
    """
    raw_tuples = universal_test_case_generator.generate_suite(statement, target_count=7, seed="0x123456")
    assert len(raw_tuples) == 7, f"Expected 7 cases, got {len(raw_tuples)}"
    contract = InputContract(contract_type="N_RECORDS_WITH_FIELDS")
    for i, (cat, inp_str, expl) in enumerate(raw_tuples):
        val = validate_input_against_contract(inp_str, contract, "sort_students_by_marks")
        assert val.is_valid, f"Generated case {i} ({cat}) is invalid: {val.message}\nInput:\n{inp_str}"
        # Solve should also produce valid output
        ans = solve_sort_students(inp_str)
        assert ans and "undefined" not in ans and "NaN" not in ans, f"Bad answer: {ans}"
    print(f"[PASS] test_generator_produces_valid_cases generated {len(raw_tuples)} valid cases")

def test_structural_input_rejections():
    contract = InputContract(contract_type="N_RECORDS_WITH_FIELDS")
    
    # 1. Old buggy generated input (constraint numbers only)
    old_bug = "95\n85\n75\n65\n45"
    v = validate_input_against_contract(old_bug, contract, "sort_students_by_marks")
    assert not v.is_valid, "Old bug input (only numbers) must be rejected!"
    
    # 2. Missing student name
    missing_name = "1\n90"
    v = validate_input_against_contract(missing_name, contract, "sort_students_by_marks")
    assert not v.is_valid and "name" in v.message.lower(), f"Expected missing name error, got: {v.message}"
    
    # 3. Missing marks
    missing_marks = "1\nAlice"
    v = validate_input_against_contract(missing_marks, contract, "sort_students_by_marks")
    assert not v.is_valid and "marks" in v.message.lower(), f"Expected missing marks error, got: {v.message}"
    
    # 4. Incomplete records (N=3 but only 2 records provided)
    incomplete = "3\nArun 85\nBala 92"
    v = validate_input_against_contract(incomplete, contract, "sort_students_by_marks")
    assert not v.is_valid and "3" in v.message and "2" in v.message, f"Expected count mismatch error, got: {v.message}"
    
    # 5. Invalid N <= 0
    zero_n = "0"
    v = validate_input_against_contract(zero_n, contract, "sort_students_by_marks")
    assert not v.is_valid, "N=0 must be rejected"
    
    # 6. Invalid non-integer N
    non_int_n = "three\nArun 85"
    v = validate_input_against_contract(non_int_n, contract, "sort_students_by_marks")
    assert not v.is_valid, "Non-integer N must be rejected"

    print("[PASS] test_structural_input_rejections: All 6 malformed input variations correctly rejected")

def test_unrelated_problems():
    # 1. Integer Array Sum
    contract_arr = InputContract(contract_type="ARRAY_1D_LENGTH_PREFIXED")
    v_arr = validate_input_against_contract("5\n1 2 3 4 5", contract_arr)
    assert v_arr.is_valid, f"Array validation failed: {v_arr.message}"
    
    # Missing elements in array
    v_arr_bad = validate_input_against_contract("5\n1 2 3", contract_arr)
    assert not v_arr_bad.is_valid, "Incomplete array must be rejected"
    
    # 2. Matrix Diagonal Sum
    contract_mat = InputContract(contract_type="MATRIX_2D")
    v_mat = validate_input_against_contract("3 3\n1 2 3\n4 5 6\n7 8 9", contract_mat)
    assert v_mat.is_valid, f"Matrix validation failed: {v_mat.message}"
    
    # Incomplete matrix
    v_mat_bad = validate_input_against_contract("3 3\n1 2 3\n4 5 6", contract_mat)
    assert not v_mat_bad.is_valid, "Incomplete matrix must be rejected"
    
    # 3. String Frequency
    contract_str = InputContract(contract_type="STRING_SINGLE")
    v_str = validate_input_against_contract("banana", contract_str)
    assert v_str.is_valid, f"String validation failed: {v_str.message}"

    print("[PASS] test_unrelated_problems: Integer array, Matrix, and String validation verified")

if __name__ == '__main__':
    test_sort_students_contract()
    test_sort_students_sample()
    test_boundary_n_1()
    test_equal_marks_tie_breaking()
    test_distinct_and_extremes()
    test_generator_produces_valid_cases()
    test_structural_input_rejections()
    test_unrelated_problems()
    print("\nALL BACKEND REGRESSION TESTS PASSED CLEANLY! (100% SUCCESS)")
