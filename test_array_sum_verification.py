import sys
from backend.models.schemas import AnalyzeRequest, GenerateRequest
from backend.services.analyzer_service import analyzer_service
from backend.generators.test_case_generator import test_case_generator
from backend.generators.reference_solvers import ReferenceSolvers

statement = "Given an array of integers, calculate the sum of all elements."
analysis = analyzer_service.analyze(AnalyzeRequest(statement=statement))
print(f"Classification: {analysis.problem_key} | Supported: {analysis.is_supported} | Title: {analysis.problem_title}")

test_inputs = ["1", "1 2 3", "-1 2 -3", "0 0 0", "10 20 30 40"]
expected_outputs = ["1", "6", "-2", "0", "100"]

all_passed = True
print("\n--- Verifying Test Inputs ---")
for inp, exp in zip(test_inputs, expected_outputs):
    act = ReferenceSolvers.solve_array_sum(inp)
    match = (act == exp)
    if not match:
        all_passed = False
    print(f"Input: '{inp}' -> Expected: '{exp}', Actual: '{act}' [Match: {match}]")

if analysis.problem_key != "array_sum" or not analysis.is_supported:
    print(f"ERROR: Expected key 'array_sum' and is_supported True, got {analysis.problem_key}, {analysis.is_supported}")
    all_passed = False

print("\n--- Verifying Generator for 5 Cases ---")
gen5 = test_case_generator.generate(GenerateRequest(statement=statement, problem_key=analysis.problem_key, total_count=5))
for i, tc in enumerate(gen5.test_cases):
    inp_val = tc.input
    exp_val = tc.expected_output or tc.expected
    solv = ReferenceSolvers.solve_array_sum(inp_val)
    match = (solv == exp_val)
    if not match:
        all_passed = False
    print(f"Case {i+1} [{tc.category}]: Input: '{inp_val}' -> Expected: '{exp_val}', Verified: {tc.is_valid} [Solver Match: {match}]")

print("\n--- Verifying Generator for 10 Cases ---")
gen10 = test_case_generator.generate(GenerateRequest(statement=statement, problem_key=analysis.problem_key, total_count=10))
for i, tc in enumerate(gen10.test_cases):
    solv = ReferenceSolvers.solve_array_sum(tc.input)
    exp = tc.expected_output or tc.expected
    if solv != exp:
        all_passed = False
print(f"10 cases generated, all matching solver: {all(ReferenceSolvers.solve_array_sum(tc.input) == (tc.expected_output or tc.expected) for tc in gen10.test_cases)}")

print(f"\nArray Sum Complete Verification Passed: {all_passed}")
sys.exit(0 if all_passed else 1)
