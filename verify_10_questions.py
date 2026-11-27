"""
Nila TestLab AI — 10 Question Generator & Solver Verification
Verifies independent question classification, solver dispatch, input formats,
and expected outputs (never generic 0.00000 fallbacks).
"""

import sys
import json
from backend.models.schemas import GenerateRequest
from backend.generators.test_case_generator import test_case_generator
from backend.services.analyzer_service import analyzer_service

QUESTIONS = [
    {
        "id": 1,
        "name": "Add two numbers",
        "statement": "Write a program to add two numbers a and b and print their sum.",
        "expected_supported": False, # Custom / General question (not in the 24 canonical complex solvers)
        "expected_key": "generalized_algorithm"
    },
    {
        "id": 2,
        "name": "Find the maximum of an array",
        "statement": "Given an array of integers, find and return the maximum element.",
        "expected_supported": False, # Custom question unless second largest
        "expected_key": "generalized_algorithm"
    },
    {
        "id": 3,
        "name": "Find the maximum subarray sum",
        "statement": "Given an integer array nums, find the contiguous subarray with the largest sum (Kadane's algorithm).",
        "expected_supported": True,
        "expected_key": "max_subarray_sum"
    },
    {
        "id": 4,
        "name": "Two Sum",
        "statement": "Given an array of integers and an integer target, return indices of the two numbers such that they add up to target.",
        "expected_supported": True,
        "expected_key": "two_sum"
    },
    {
        "id": 5,
        "name": "Sliding Window Maximum Average",
        "statement": "Find a contiguous subarray whose length is equal to k that has the maximum average value (sliding window).",
        "expected_supported": True,
        "expected_key": "sliding_window_max_avg"
    },
    {
        "id": 6,
        "name": "Reverse a string",
        "statement": "Write a function that reverses a string input in-place or returns the reversed string.",
        "expected_supported": False, # Custom problem
        "expected_key": "generalized_algorithm"
    },
    {
        "id": 7,
        "name": "Count vowels",
        "statement": "Given a string, count the number of vowels and consonants in it.",
        "expected_supported": True,
        "expected_key": "vowels_consonants"
    },
    {
        "id": 8,
        "name": "Calculate factorial",
        "statement": "Write a program to calculate the factorial of a given non-negative integer n (n!).",
        "expected_supported": True,
        "expected_key": "factorial"
    },
    {
        "id": 9,
        "name": "Check prime number",
        "statement": "Given a positive integer n, determine whether it is a prime number.",
        "expected_supported": True,
        "expected_key": "prime_check"
    },
    {
        "id": 10,
        "name": "An entirely unsupported question",
        "statement": "Compute the quantum entanglement entropy of a 4-qubit graph state under bipartite partition.",
        "expected_supported": False,
        "expected_key": "generalized_algorithm"
    }
]

def run_verification():
    print("=" * 80)
    print("NILA TESTLAB AI — STEP 2: 10 INDEPENDENT QUESTIONS VERIFICATION")
    print("=" * 80)

    all_passed = True
    results = []

    for q in QUESTIONS:
        req = GenerateRequest(statement=q["statement"], target_count=5, language="python")
        resp = test_case_generator.generate(req)

        analysis = analyzer_service.analyze(type("Req", (), {
            "statement": q["statement"],
            "constraints": "",
            "language": "python",
            "title": q["name"]
        })())

        detected_key = analysis.problem_key
        test_cases = resp.test_cases
        is_supported = analysis.is_supported
        solver_fn = test_case_generator._get_solver_for_problem(detected_key)

        print(f"\n[{q['id']:02d}] Question: {q['name']}")
        print(f"     Statement   : {q['statement'][:65]}...")
        print(f"     Detected Key: {detected_key} (Expected: {q['expected_key']})")
        print(f"     Supported   : {is_supported} (Expected: {q['expected_supported']})")
        print(f"     Solver Fn   : {solver_fn.__name__ if solver_fn else 'None'}")
        print(f"     Test Cases Generated: {len(test_cases)}")

        has_generic_zero = False
        all_unverified_if_unsupported = True
        correct_outputs = True

        for i, tc in enumerate(test_cases[:4]):
            print(f"       TC #{i+1} [{tc.category}] Input: {repr(tc.input):<25} | Expected: {repr(tc.expected):<30} | Valid: {tc.is_valid}")
            if tc.expected == "0.00000" and detected_key != "sliding_window_max_avg":
                has_generic_zero = True
            if not is_supported and (tc.is_valid or "UNVERIFIED" not in str(tc.expected)):
                all_unverified_if_unsupported = False
            if is_supported and (not tc.is_valid or "UNVERIFIED" in str(tc.expected)):
                correct_outputs = False

        pass_status = True
        reasons = []

        if detected_key != q["expected_key"]:
            pass_status = False
            reasons.append(f"Key mismatch: got '{detected_key}' vs expected '{q['expected_key']}'")

        if is_supported != q["expected_supported"]:
            pass_status = False
            reasons.append(f"Supported mismatch: got {is_supported} vs expected {q['expected_supported']}")

        if has_generic_zero:
            pass_status = False
            reasons.append("Contains generic '0.00000' fallback output!")

        if not all_unverified_if_unsupported:
            pass_status = False
            reasons.append("Unsupported question was NOT marked UNVERIFIED / is_valid=False!")

        if not correct_outputs:
            pass_status = False
            reasons.append("Supported question failed to calculate verified expected outputs!")

        if pass_status:
            print(f"     >>> STATUS: PASS")
        else:
            print(f"     >>> STATUS: FAIL — {', '.join(reasons)}")
            all_passed = False

        results.append({
            "id": q["id"],
            "name": q["name"],
            "detected_key": detected_key,
            "is_supported": is_supported,
            "pass_status": pass_status,
            "reasons": reasons,
            "sample_cases": [
                {"input": tc.input, "expected": tc.expected, "is_valid": tc.is_valid}
                for tc in test_cases[:3]
            ]
        })

    print("\n" + "=" * 80)
    print(f"FINAL RESULT: {'ALL 10 QUESTIONS PASSED' if all_passed else 'SOME QUESTIONS FAILED'}")
    print("=" * 80)

    with open("verify_10_questions_report.json", "w") as f:
        json.dump(results, f, indent=2)

    return all_passed

if __name__ == "__main__":
    success = run_verification()
    sys.exit(0 if success else 1)
