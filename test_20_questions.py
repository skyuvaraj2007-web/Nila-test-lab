"""
Audit script for Section 4: 20 Programming Questions
Verifies question-specific generation, reference solver matching, and UNVERIFIED guardrails.
"""

import sys
import json
from backend.services.analyzer_service import QuestionUnderstandingEngine, AnalyzeRequest
from backend.generators.test_case_generator import DynamicTestCaseGenerator, GenerateRequest

def run_20_questions_audit():
    print("================================================================================")
    print("NILA TESTLAB AI — 20 QUESTIONS GENERATION & SOLVER INTEGRITY AUDIT")
    print("================================================================================\n")

    analyzer = QuestionUnderstandingEngine()
    generator = DynamicTestCaseGenerator()

    questions = [
        # Registered Solvers (1-15)
        {
            "id": "Q01",
            "title": "Second Largest",
            "statement": "Given an array of integers, find the second largest distinct element. If not found, return -1.\nInput: 5\n10 20 4 45 99\nOutput: 45",
            "expected_key": "second_largest",
            "should_be_supported": True
        },
        {
            "id": "Q02",
            "title": "Armstrong Number",
            "statement": "Check whether a given non-negative integer is an Armstrong number.\nInput: 153\nOutput: Yes",
            "expected_key": "armstrong",
            "should_be_supported": True
        },
        {
            "id": "Q03",
            "title": "Count Vowels and Consonants",
            "statement": "Given a string S, count the total number of vowels and consonants.\nInput: Hello World\nOutput: 3 7",
            "expected_key": "vowels_consonants",
            "should_be_supported": True
        },
        {
            "id": "Q04",
            "title": "Greatest Common Divisor",
            "statement": "Given two positive integers a and b, compute their greatest common divisor (GCD).\nInput: 12 18\nOutput: 6",
            "expected_key": "gcd",
            "should_be_supported": True
        },
        {
            "id": "Q05",
            "title": "Reverse Linked List",
            "statement": "Given the head of a linked list, reverse the linked list and return its values.\nInput: 1 2 3 4 5\nOutput: 5 4 3 2 1",
            "expected_key": "reverse_list",
            "should_be_supported": True
        },
        {
            "id": "Q06",
            "title": "Balanced Parentheses",
            "statement": "Given a string containing parentheses, brackets and braces, determine if it is balanced.\nInput: {[()]}\nOutput: Balanced",
            "expected_key": "balanced_parentheses",
            "should_be_supported": True
        },
        {
            "id": "Q07",
            "title": "Longest Word",
            "statement": "Given a sentence string, find the longest word in it.\nInput: The quick brown fox jumped over the lazy dog\nOutput: jumped",
            "expected_key": "longest_word",
            "should_be_supported": True
        },
        {
            "id": "Q08",
            "title": "Student Grades",
            "statement": "Given student marks out of 100, calculate the letter grade (A for >= 90, B for >= 80, C for >= 70, D for >= 60, F for < 60).\nInput: 85\nOutput: B",
            "expected_key": "student_grades",
            "should_be_supported": True
        },
        {
            "id": "Q09",
            "title": "Find Duplicate Elements",
            "statement": "Given an array of integers, find all duplicate elements in sorted order.\nInput: 1 2 3 2 4 5 1\nOutput: 1 2",
            "expected_key": "find_duplicates",
            "should_be_supported": True
        },
        {
            "id": "Q10",
            "title": "Binary Search",
            "statement": "Implement binary search to find target element in sorted array.\nInput: 5 7\n1 3 5 7 9\nOutput: 3",
            "expected_key": "binary_search",
            "should_be_supported": True
        },
        {
            "id": "Q11",
            "title": "Character Frequency",
            "statement": "Count the frequency of each character in a given string.\nInput: banana\nOutput: a:3, b:1, n:2",
            "expected_key": "character_frequency",
            "should_be_supported": True
        },
        {
            "id": "Q12",
            "title": "Matrix Multiplication",
            "statement": "Multiply two 2D matrices A and B and output the resulting matrix.\nInput: 2 2\n1 2\n3 4\n2 2\n5 6\n7 8\nOutput: 19 22\n43 50",
            "expected_key": "matrix_multiplication",
            "should_be_supported": True
        },
        {
            "id": "Q13",
            "title": "Shortest Path Graph",
            "statement": "Find shortest path from source to target vertex in weighted graph using Dijkstra algorithm.\nInput: 4 4 0 3\n0 1 1\n1 2 2\n2 3 3\n0 3 10\nOutput: 6",
            "expected_key": "shortest_path_graph",
            "should_be_supported": True
        },
        {
            "id": "Q14",
            "title": "Leap Year",
            "statement": "Given a year Y, determine if it is a leap year in the Gregorian calendar.\nInput: 2024\nOutput: Leap Year",
            "expected_key": "leap_year",
            "should_be_supported": True
        },
        {
            "id": "Q15",
            "title": "Maximum Subarray Sum",
            "statement": "Given an array of integers, find the maximum subarray sum using Kadane algorithm.\nInput: -2 1 -3 4 -1 2 1 -5 4\nOutput: 6",
            "expected_key": "max_subarray_sum",
            "should_be_supported": True
        },

        # Completely Unregistered / Custom Problems (16-20)
        {
            "id": "Q16",
            "title": "Progressive Income Tax Bracket",
            "statement": "Compute income tax on earnings: 0% up to 10000, 10% on next 20000, 20% on next 30000, 30% above 60000.\nInput: 45000\nOutput: 5000",
            "expected_key": "generalized_algorithm",
            "should_be_supported": False
        },
        {
            "id": "Q17",
            "title": "String Alternating Case",
            "statement": "Transform string S so that even index characters are capitalized and odd index characters are lowercase.\nInput: programming\nOutput: PrOgRaMmInG",
            "expected_key": "generalized_algorithm",
            "should_be_supported": False
        },
        {
            "id": "Q18",
            "title": "Collatz Sequence Steps",
            "statement": "Compute the total count of hailstone steps required for integer N to converge to 1 under the Collatz rules.\nInput: 6\nOutput: 8",
            "expected_key": "generalized_algorithm",
            "should_be_supported": False
        },
        {
            "id": "Q19",
            "title": "Device Electrical Energy Consumption",
            "statement": "Given an appliance wattage rating W and operating hours H, calculate total energy consumed in kilowatt-hours (kWh).\nInput: 1500 4\nOutput: 6.0",
            "expected_key": "generalized_algorithm",
            "should_be_supported": False
        },
        {
            "id": "Q20",
            "title": "Prefix Suffix Palindrome Bridge",
            "statement": "Given string S, find the longest common boundary substring where prefix matches the reversed suffix.\nInput: abacaba\nOutput: aba",
            "expected_key": "generalized_algorithm",
            "should_be_supported": False
        }
    ]

    results = []
    all_passed = True

    for q in questions:
        print(f"[{q['id']}] Auditing '{q['title']}'...")
        analysis = analyzer.analyze(AnalyzeRequest(statement=q["statement"], title=q["title"]))
        problem_key = analysis.problem_key
        is_supp = analysis.is_supported

        # Check classification
        key_matches = (problem_key == q["expected_key"])
        supp_matches = (is_supp == q["should_be_supported"])

        # Generate 5 test cases
        req = GenerateRequest(
            statement=q["statement"],
            problem_type=analysis.problem_type,
            variables=analysis.variables,
            constraints=analysis.constraints,
            test_case_count=5,
            categories={"basic": 2, "boundary": 1, "edge": 1, "random": 1},
            categories_enabled={"basic": True, "boundary": True, "edge": True, "random": True, "invalid": False},
            avoid_duplicates=True,
            seed="0x12345"
        )
        gen_res = generator.generate(req)
        tc_count = len(gen_res.test_cases)
        has_5 = (tc_count == 5)

        # Inspect outputs
        outputs = [tc.expected_output for tc in gen_res.test_cases]
        inputs = [tc.input for tc in gen_res.test_cases]

        # Check for 0.00000 fallback bug
        has_fallback_0 = any("0.00000" in str(out) for out in outputs)
        
        # Check unverified compliance
        if not q["should_be_supported"]:
            all_unverified = all("UNVERIFIED" in str(out) for out in outputs)
        else:
            all_unverified = False  # Supported questions should have concrete solver outputs

        valid_behavior = (
            key_matches and
            supp_matches and
            has_5 and
            not has_fallback_0 and
            (all_unverified if not q["should_be_supported"] else not all_unverified)
        )

        if not valid_behavior:
            all_passed = False
            status = "FAIL"
        else:
            status = "PASS"

        detail = f"Key: {problem_key} (Supp: {is_supp}), Cases: {tc_count}, Fallback 0.00000: {has_fallback_0}"
        print(f"      -> [{status}] {detail}")
        if not q["should_be_supported"]:
            print(f"         All marked UNVERIFIED: {all_unverified} (Sample: '{outputs[0]}')")
        else:
            print(f"         Sample outputs: {outputs[:2]}")

        results.append({
            "id": q["id"],
            "title": q["title"],
            "expected_key": q["expected_key"],
            "actual_key": problem_key,
            "is_supported": is_supp,
            "expected_supported": q["should_be_supported"],
            "test_case_count": tc_count,
            "sample_inputs": inputs[:3],
            "sample_outputs": outputs[:3],
            "has_fallback_0": has_fallback_0,
            "unverified_correct": (all_unverified if not q["should_be_supported"] else True),
            "passed": valid_behavior
        })

    summary = {
        "total_questions": len(questions),
        "passed": sum(1 for r in results if r["passed"]),
        "failed": sum(1 for r in results if not r["passed"]),
        "all_passed": all_passed,
        "results": results
    }

    with open("audit_20_questions.json", "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)

    print("\n================================================================================")
    print(f"AUDIT SUMMARY: {summary['passed']}/{summary['total_questions']} Questions PASSED (All Passed: {all_passed})")
    print("Report written to audit_20_questions.json")
    print("================================================================================\n")
    return all_passed

if __name__ == "__main__":
    ok = run_20_questions_audit()
    sys.exit(0 if ok else 1)
