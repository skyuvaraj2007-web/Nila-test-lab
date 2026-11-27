import urllib.request
import json
import sys

BASE_URL = "http://127.0.0.1:8000/api"

questions = [
    ("Find the second-largest element in an array.", "Array / Sequence Order Statistics"),
    ("Check whether a number is an Armstrong number.", "Number Theory / Digit Transformation"),
    ("Count vowels and consonants in a string.", "String Processing / Character Classification"),
    ("Find the GCD of two numbers.", "Number Theory / Euclidean Algorithm"),
    ("Reverse a linked list.", "Linked List / Pointer Manipulation"),
    ("Check balanced parentheses.", "Stack / Grammatical Syntax Evaluation"),
    ("Find the longest word in a sentence.", "String Processing / Token Analysis"),
    ("Calculate student grades based on marks.", "Decision Logic / Interval Binning"),
    ("Find duplicate elements in an array.", "Hash Set / Frequency Counting"),
    ("Implement binary search.", "Divide and Conquer / Interval Halving"),
    ("Find the frequency of each character.", "Hash Map / String Aggregation"),
    ("Perform matrix multiplication.", "2D Linear Algebra / Dot Product"),
    ("Find the shortest path in a graph.", "Graph Theory / Priority Queue Dijkstra"),
    ("Check whether a year is a leap year.", "Gregorian Calendar / Modular Arithmetic"),
    ("Find the maximum subarray sum.", "Dynamic Programming / Kadane's Algorithm"),
    ("Convert a Roman numeral to an integer.", "Symbolic Translation / Subtractive Notation"),
    ("Check if a string is a valid palindrome ignoring non-alphanumeric characters.", "Two-Pointer / String Symmetrical Evaluation"),
    ("Perform run-length encoding compression on a string.", "String Compaction / Run Counter"),
    ("Find the minimum number of coins needed for coin change.", "Dynamic Programming / Unbounded Knapsack"),
    ("Check if a number is a perfect square without using sqrt.", "Binary Search / Integer Root Finding")
]

print("==========================================================================")
print("TESTING FULL FASTAPI REST API: /api/analyze & /api/generate (20 QUESTIONS)")
print("==========================================================================\n")

all_ok = True
seen_inputs_across_questions = []

for idx, (q, expected_pattern) in enumerate(questions, 1):
    # 1. POST /api/analyze
    req_data = json.dumps({"statement": q, "language": "python"}).encode('utf-8')
    req = urllib.request.Request(f"{BASE_URL}/analyze", data=req_data, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=10) as resp:
        assert resp.status == 200
        analysis_data = json.loads(resp.read().decode('utf-8'))
    
    # 2. POST /api/generate
    gen_data = json.dumps({
        "statement": q,
        "language": "python",
        "analysis": analysis_data,
        "test_case_count": 10
    }).encode('utf-8')
    req2 = urllib.request.Request(f"{BASE_URL}/generate", data=gen_data, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req2, timeout=10) as resp2:
        assert resp2.status == 200
        gen_res = json.loads(resp2.read().decode('utf-8'))
    
    test_cases = gen_res["test_cases"]
    inputs = [tc["input"] for tc in test_cases]
    expecteds = [tc["expected"] for tc in test_cases]
    
    # Verifications
    is_unique_set = inputs not in seen_inputs_across_questions
    seen_inputs_across_questions.append(inputs)
    has_duplicates = len(set(inputs)) != len(inputs)
    
    tc1 = test_cases[0]
    
    print(f"[{idx:02d}] {analysis_data['problem_title']}")
    print(f"     Type: {analysis_data['problem_type']}")
    print(f"     Input Format: {analysis_data['input_format_description']}")
    print(f"     Generated count: {len(test_cases)} / No internal duplicates: {not has_duplicates}")
    print(f"     TC 1: \"{tc1['input']}\" -> Expected: \"{tc1['expected']}\" ({tc1['category']})")
    print(f"     TC 2: \"{test_cases[1]['input']}\" -> Expected: \"{test_cases[1]['expected']}\" ({test_cases[1]['category']})")
    print()
    
    if len(test_cases) != 10 or has_duplicates or not is_unique_set or not tc1['expected']:
        all_ok = False

if all_ok:
    print("✅ REST API VERIFICATION PASSED: All 20 questions generated unique, question-specific test suites!")
    sys.exit(0)
else:
    print("❌ REST API VERIFICATION FAILED")
    sys.exit(1)
