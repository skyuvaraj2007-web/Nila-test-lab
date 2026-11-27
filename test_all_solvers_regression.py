import sys
from backend.models.schemas import AnalyzeRequest, GenerateRequest
from backend.services.analyzer_service import analyzer_service
from backend.generators.test_case_generator import test_case_generator

regression_questions = [
    {
        "name": "Factorial",
        "statement": "Given a non-negative integer n, calculate its factorial n!.",
        "expected_key": "factorial",
        "expected_supported": True
    },
    {
        "name": "Prime check",
        "statement": "Given a positive integer n, determine whether n is a prime number.",
        "expected_key": "prime_check",
        "expected_supported": True
    },
    {
        "name": "GCD",
        "statement": "Given two positive integers a and b, find their greatest common divisor (GCD).",
        "expected_key": "gcd",
        "expected_supported": True
    },
    {
        "name": "Reverse string",
        "statement": "Given a string, reverse the string characters.",
        "expected_key": "reverse_string",
        "expected_supported": True
    },
    {
        "name": "Maximum element",
        "statement": "Given an array of integers, find the largest element in the array.",
        "expected_key": "max_element",
        "expected_supported": True
    },
    {
        "name": "Second-largest element",
        "statement": "Given an array of integers, find the second largest element.",
        "expected_key": "second_largest",
        "expected_supported": True
    },
    {
        "name": "Maximum subarray sum",
        "statement": "Given an array of integers, find the maximum subarray sum using Kadane's algorithm.",
        "expected_key": "max_subarray_sum",
        "expected_supported": True
    },
    {
        "name": "Two Sum",
        "statement": "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
        "expected_key": "two_sum",
        "expected_supported": True
    },
    {
        "name": "Sliding window",
        "statement": "Given an array and an integer k, find the maximum average subarray of length k.",
        "expected_key": "sliding_window_max_avg",
        "expected_supported": True
    },
    {
        "name": "Array Sum",
        "statement": "Given an array of integers, calculate the sum of all elements.",
        "expected_key": "array_sum",
        "expected_supported": True
    },
    {
        "name": "Valid Palindrome",
        "statement": "Check if a given string is a valid palindrome.",
        "expected_key": "valid_palindrome",
        "expected_supported": True
    },
    {
        "name": "Armstrong Number",
        "statement": "Check whether a given integer is an Armstrong number.",
        "expected_key": "armstrong",
        "expected_supported": True
    },
    {
        "name": "Coin Change",
        "statement": "Find minimum coins needed to make change for a given amount.",
        "expected_key": "coin_change",
        "expected_supported": True
    },
    {
        "name": "Count even numbers",
        "statement": "Given an array of integers, count the number of even integers in the array.\nInput format:\nFirst line contains N\nSecond line contains N space-separated integers",
        "expected_key": "count_even_numbers",
        "expected_supported": True
    },
    {
        "name": "Matrix addition",
        "statement": "Given two matrices of dimensions R x C, calculate their matrix sum.",
        "expected_key": "matrix_addition",
        "expected_supported": True
    },
    {
        "name": "Fibonacci",
        "statement": "Given n, find the nth Fibonacci number.",
        "expected_key": "fibonacci",
        "expected_supported": True
    },
    {
        "name": "Minimum element",
        "statement": "Given an array of integers, find the minimum element in the array.",
        "expected_key": "min_element",
        "expected_supported": True
    },
    {
        "name": "Count odd numbers",
        "statement": "Given an array of integers, count the number of odd numbers.",
        "expected_key": "count_odd_numbers",
        "expected_supported": True
    },
    {
        "name": "Sort array",
        "statement": "Given an array of integers, sort the array in ascending order.",
        "expected_key": "sort_array",
        "expected_supported": True
    },
    {
        "name": "Unsupported Custom Question",
        "statement": "Given appliance wattage rating W and operating hours H, calculate total electrical energy consumed in kilowatt-hours (kWh).",
        "expected_key": "generalized_algorithm",
        "expected_supported": False
    }
]

all_passed = True
print("=== RUNNING REGRESSION SUITE ON ALL QUESTION TYPES ===")
for q in regression_questions:
    res = analyzer_service.analyze(AnalyzeRequest(statement=q["statement"]))
    key_match = (res.problem_key == q["expected_key"])
    sup_match = (res.is_supported == q["expected_supported"])
    
    gen = test_case_generator.generate(GenerateRequest(
        statement=q["statement"],
        problem_key=res.problem_key,
        total_count=5,
        mode="auto"
    ))
    
    # Check verification status
    if q["expected_supported"]:
        cases_valid = all(tc.is_valid is True for tc in gen.test_cases)
        # Check no generic fallback
        no_fallback = all(tc.expected_output != "0.00000" for tc in gen.test_cases) if q["expected_key"] != "sliding_window_max_avg" else True
    else:
        # Unsupported must be UNVERIFIED
        cases_valid = all(tc.is_valid is False for tc in gen.test_cases)
        no_fallback = all(tc.expected_output != "0.00000" for tc in gen.test_cases)
    
    passed = key_match and sup_match and cases_valid and no_fallback
    if not passed:
        all_passed = False
        
    status = "PASS" if passed else "FAIL"
    print(f"[{status}] {q['name']:<25} | Key: {res.problem_key:<20} (Exp: {q['expected_key']:<20}) | Sup: {res.is_supported} | Cases: {len(gen.test_cases)} | Valid: {cases_valid}")

print(f"\nTotal Tests: {len(regression_questions)} | Overall Regression Status: {'PASSED' if all_passed else 'FAILED'}")
sys.exit(0 if all_passed else 1)
