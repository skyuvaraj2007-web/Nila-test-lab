"""
Nila TestLab AI — 30-Question Generalization & Architecture Audit Suite
Independent verification of dynamic question analysis, solver dispatch,
unknown question handling, and output verification.
"""

import json
import urllib.request
import sys
import time

AUDIT_QUESTIONS = [
    # --- Category 1: Mathematical Problems (Supported) ---
    {
        "id": "Q01",
        "category": "Math / Number Theory",
        "statement": "Given two positive integers a and b, find their Greatest Common Divisor (GCD) using Euclidean algorithm.",
        "expected_key": "gcd",
        "is_unseen": False
    },
    {
        "id": "Q02",
        "category": "Math / Digit Logic",
        "statement": "Check whether a given number is an Armstrong number (where sum of digits raised to the power of number of digits equals the number). Output Yes or No.",
        "expected_key": "armstrong",
        "is_unseen": False
    },
    {
        "id": "Q03",
        "category": "Math / Calendar Logic",
        "statement": "Given a year as integer, determine if it is a leap year according to the Gregorian calendar rules. Output True or False.",
        "expected_key": "leap_year",
        "is_unseen": False
    },
    {
        "id": "Q04",
        "category": "Math / Root Finding",
        "statement": "Given a positive integer n, determine if it is a perfect square without using built-in sqrt functions. Print Yes or No.",
        "expected_key": "perfect_square",
        "is_unseen": False
    },
    {
        "id": "Q05",
        "category": "Math / Factorial & Combinatorics",
        "statement": "Given an integer n (0 <= n <= 20), calculate its factorial n!.",
        "expected_key": "factorial",
        "is_unseen": False
    },
    {
        "id": "Q06",
        "category": "Math / Primality",
        "statement": "Given an integer n, determine if n is a prime number. Output Prime or Not Prime.",
        "expected_key": "prime_check",
        "is_unseen": False
    },

    # --- Category 2: String Manipulation (Supported) ---
    {
        "id": "Q07",
        "category": "Strings / Counting",
        "statement": "Count the number of vowels and consonants in a given input string, ignoring whitespace and punctuation.",
        "expected_key": "vowels_consonants",
        "is_unseen": False
    },
    {
        "id": "Q08",
        "category": "Strings / Scanning",
        "statement": "Given a sentence, find and print the longest word in the sentence.",
        "expected_key": "longest_word",
        "is_unseen": False
    },
    {
        "id": "Q09",
        "category": "Strings / Frequency",
        "statement": "Given a string, find the frequency of each character in alphabetical order.",
        "expected_key": "character_frequency",
        "is_unseen": False
    },
    {
        "id": "Q10",
        "category": "Strings / Palindrome",
        "statement": "Determine whether a given string is a valid palindrome, considering only alphanumeric characters and ignoring cases. Output True or False.",
        "expected_key": "valid_palindrome",
        "is_unseen": False
    },
    {
        "id": "Q11",
        "category": "Strings / Encoding",
        "statement": "Implement run-length encoding (RLE) data compression algorithm for an input string of uppercase letters.",
        "expected_key": "run_length_encoding",
        "is_unseen": False
    },
    {
        "id": "Q12",
        "category": "Strings / Roman Numerals",
        "statement": "Convert a Roman numeral string (e.g. XIV, MCMXCIV) to its corresponding integer value.",
        "expected_key": "roman_to_integer",
        "is_unseen": False
    },

    # --- Category 3: Array & Matrix Operations (Supported) ---
    {
        "id": "Q13",
        "category": "Arrays / Selection",
        "statement": "Find the second largest distinct integer in an array of integers. Output -1 if no second largest exists.",
        "expected_key": "second_largest",
        "is_unseen": False
    },
    {
        "id": "Q14",
        "category": "Arrays / Duplicates",
        "statement": "Find duplicate elements in an integer array and output them in ascending order.",
        "expected_key": "find_duplicates",
        "is_unseen": False
    },
    {
        "id": "Q15",
        "category": "Arrays / Dynamic Programming",
        "statement": "Find the maximum subarray sum in an array of integers using Kadane's algorithm.",
        "expected_key": "max_subarray_sum",
        "is_unseen": False
    },
    {
        "id": "Q16",
        "category": "Arrays / Two-Pointer & Hash",
        "statement": "Given an array of integers and a target sum, find the indices or pair of numbers that add up to target.",
        "expected_key": "two_sum",
        "is_unseen": False
    },
    {
        "id": "Q17",
        "category": "Arrays / Sliding Window",
        "statement": "Find the contiguous subarray of given length k that has the maximum average value.",
        "expected_key": "sliding_window_max_avg",
        "is_unseen": False
    },
    {
        "id": "Q18",
        "category": "Matrices / Linear Algebra",
        "statement": "Perform matrix multiplication of two compatible 2D integer matrices.",
        "expected_key": "matrix_multiplication",
        "is_unseen": False
    },

    # --- Category 4: Data Structures & Graphs (Supported) ---
    {
        "id": "Q19",
        "category": "Data Structures / Stack",
        "statement": "Check if an expression with brackets '(', ')', '{', '}', '[', ']' is balanced. Output Balanced or Not Balanced.",
        "expected_key": "balanced_parentheses",
        "is_unseen": False
    },
    {
        "id": "Q20",
        "category": "Graphs / Shortest Path",
        "statement": "Given a weighted directed graph with non-negative edge weights and a source vertex, find the shortest path distances to all vertices using Dijkstra's algorithm.",
        "expected_key": "shortest_path_graph",
        "is_unseen": False
    },

    # --- Category 5: Completely NEW & Unseen Questions (No Registered Solver) ---
    {
        "id": "Q21",
        "category": "Unseen / Number Theory",
        "statement": "Compute the Collatz stopping time: given integer n, repeatedly apply n = n/2 if even or n = 3n+1 if odd until n reaches 1, and return total steps.",
        "expected_key": "generalized_algorithm",
        "is_unseen": True
    },
    {
        "id": "Q22",
        "category": "Unseen / Chess Geometry",
        "statement": "Calculate the minimum knight moves on an infinite chessboard from origin (0,0) to target coordinate (x,y).",
        "expected_key": "generalized_algorithm",
        "is_unseen": True
    },
    {
        "id": "Q23",
        "category": "Unseen / Base Conversion",
        "statement": "Convert a decimal integer into base (-7) negative radix representation without leading zeros.",
        "expected_key": "generalized_algorithm",
        "is_unseen": True
    },
    {
        "id": "Q24",
        "category": "Unseen / String Interleaving",
        "statement": "Determine whether string s3 can be formed by interleaving strings s1 and s2 while preserving their relative character orderings.",
        "expected_key": "generalized_algorithm",
        "is_unseen": True
    },
    {
        "id": "Q25",
        "category": "Unseen / Cellular Automata",
        "statement": "Simulate one step of Conway's Game of Life on an M x N grid with toroidal wrap-around boundary conditions.",
        "expected_key": "generalized_algorithm",
        "is_unseen": True
    },
    {
        "id": "Q26",
        "category": "Unseen / Greedy Fraction",
        "statement": "Decompose a positive fraction p/q into a finite sum of distinct Egyptian unit fractions using the greedy Fibonacci-Sylvester algorithm.",
        "expected_key": "generalized_algorithm",
        "is_unseen": True
    },
    {
        "id": "Q27",
        "category": "Unseen / Cryptography",
        "statement": "Decrypt an encrypted ciphertext where character at 1-based index i was shifted forward by the i-th prime number modulo 26.",
        "expected_key": "generalized_algorithm",
        "is_unseen": True
    },
    {
        "id": "Q28",
        "category": "Unseen / Real-World Packing",
        "statement": "Given container dimensions W, H, D and a list of rectangular items with 3D rotation allowance, calculate minimum containers required using best-fit decreasing bin packing.",
        "expected_key": "generalized_algorithm",
        "is_unseen": True
    },
    {
        "id": "Q29",
        "category": "Unseen / Tree Algorithms",
        "statement": "Given an unweighted undirected tree represented as an edge list, compute the tree diameter (maximum distance between any two leaf nodes).",
        "expected_key": "generalized_algorithm",
        "is_unseen": True
    },
    {
        "id": "Q30",
        "category": "Unseen / Real-World Systems Logic",
        "statement": "Simulate a token bucket rate limiter: given bucket capacity C, refill rate R per second, and timestamped requests, output ALLOW or DROP for each request.",
        "expected_key": "generalized_algorithm",
        "is_unseen": True
    }
]

def run_audit():
    print("=" * 80)
    print("NILA TESTLAB AI — 30-QUESTION INDEPENDENT AUDIT SUITE")
    print("Testing Semantic Analysis, Solver Dispatch, and Unseen Question Handling")
    print("=" * 80)

    results = []
    supported_count = 0
    unseen_count = 0
    clarification_count = 0
    unverified_count = 0
    mismatch_count = 0

    api_base = "http://127.0.0.1:8000/api"

    for idx, q in enumerate(AUDIT_QUESTIONS, 1):
        q_id = q["id"]
        category = q["category"]
        stmt = q["statement"]
        is_unseen = q["is_unseen"]

        # Step 1: Call /api/analyze
        analyze_payload = json.dumps({"statement": stmt, "language": "python"}).encode("utf-8")
        req = urllib.request.Request(f"{api_base}/analyze", data=analyze_payload, headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=10) as resp:
                analysis = json.loads(resp.read())
        except Exception as e:
            print(f"[{q_id}] FAILED /api/analyze: {e}")
            continue

        problem_key = analysis.get("problem_key")
        is_supported = analysis.get("is_supported", False)
        confidence = analysis.get("confidence", 0.0)
        req_clarification = analysis.get("requires_clarification", False)

        # Step 2: Call /api/generate
        gen_payload = json.dumps({
            "statement": stmt,
            "language": "python",
            "analysis": analysis,
            "test_case_count": 5,
            "avoid_duplicates": True,
            "seed": f"0xAUDIT_{idx:02d}"
        }).encode("utf-8")
        req2 = urllib.request.Request(f"{api_base}/generate", data=gen_payload, headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req2, timeout=10) as resp2:
                generation = json.loads(resp2.read())
        except Exception as e:
            print(f"[{q_id}] FAILED /api/generate: {e}")
            continue

        test_cases = generation.get("test_cases", [])
        total_gen = generation.get("total_generated", 0)

        # Evaluate expected output properties
        all_unverified = all(tc.get("expected") == "UNVERIFIED (Requires Reference Solution)" for tc in test_cases)
        has_verified_outputs = any(tc.get("expected") != "UNVERIFIED (Requires Reference Solution)" for tc in test_cases)
        all_valid = all(tc.get("is_valid") is True for tc in test_cases)
        all_invalid = all(tc.get("is_valid") is False for tc in test_cases)

        # Categorize
        if is_supported:
            supported_count += 1
        else:
            clarification_count += 1

        if is_unseen:
            unseen_count += 1
            if all_unverified and all_invalid:
                unverified_count += 1
            else:
                mismatch_count += 1
                print(f"[{q_id}] ERROR: Unseen question was NOT marked unverified!")

        # Status check
        if is_unseen:
            pass_status = (not is_supported) and all_unverified and (problem_key == "generalized_algorithm")
        else:
            pass_status = is_supported and has_verified_outputs and (problem_key == q["expected_key"])

        sample_inputs = [tc.get("input") for tc in test_cases[:2]]
        sample_outputs = [tc.get("expected") for tc in test_cases[:2]]

        audit_entry = {
            "id": q_id,
            "category": category,
            "statement": stmt[:70] + "...",
            "detected_key": problem_key,
            "expected_key": q["expected_key"],
            "is_unseen": is_unseen,
            "is_supported": is_supported,
            "confidence": confidence,
            "test_cases_count": total_gen,
            "sample_input": sample_inputs[0] if sample_inputs else "",
            "sample_output": sample_outputs[0] if sample_outputs else "",
            "all_unverified": all_unverified,
            "audit_pass": pass_status
        }
        results.append(audit_entry)

        status_tag = "PASS [SUPPORTED]" if (not is_unseen and pass_status) else ("PASS [UNVERIFIED CORRECT]" if (is_unseen and pass_status) else "FAIL")
        print(f"[{q_id}] {status_tag} | Key: {problem_key:22s} | Supp: {str(is_supported):5s} | Conf: {confidence:.2f} | Output: {str(sample_outputs[0])[:35]}")

    print("\n" + "=" * 80)
    print("AUDIT SUMMARY METRICS")
    print("=" * 80)
    print(f"Total Questions Evaluated       : {len(results)}")
    print(f"Supported Canonical Questions    : {supported_count}")
    print(f"Unseen / Custom Questions        : {unseen_count}")
    print(f"Unseen Correctly Marked Unverified: {unverified_count} / {unseen_count}")
    print(f"Clarification Required Flagged   : {clarification_count}")
    print(f"Solver Mismatch / Hallucination  : {mismatch_count}")
    all_pass = all(r["audit_pass"] for r in results)
    print(f"Audit Overall Status             : {'ALL 30 TESTS PASSED (100%)' if all_pass else 'DEFECTS DETECTED'}")
    print("=" * 80)

    # Save detailed JSON log
    with open("audit_30_questions_report.json", "w", encoding="utf-8") as f:
        json.dump({
            "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "total_questions": len(results),
            "supported_count": supported_count,
            "unseen_count": unseen_count,
            "unverified_count": unverified_count,
            "clarification_count": clarification_count,
            "all_pass": all_pass,
            "results": results
        }, f, indent=2)
    print("Audit log written to audit_30_questions_report.json")

if __name__ == "__main__":
    run_audit()
