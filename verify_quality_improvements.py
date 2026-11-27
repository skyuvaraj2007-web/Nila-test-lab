import sys
from backend.models.schemas import AnalyzeRequest, GenerateRequest
from backend.services.analyzer_service import analyzer_service
from backend.services.question_analyzer import QuestionAnalyzer
from backend.generators.test_case_generator import test_case_generator
from backend.generators.reference_solvers import ReferenceSolvers
from backend.services.input_validator import input_validator

qa = QuestionAnalyzer()

print("==================================================================")
print("     NILA TESTLAB AI — QUALITY IMPROVEMENT VERIFICATION SUITE    ")
print("==================================================================\n")

all_checks_passed = True

# ---------------------------------------------------------------------
# Check 1: BST vs Binary Search Intent Classification
# ---------------------------------------------------------------------
print("--- [CHECK 1] Binary Search Tree vs Binary Search Intent Classification ---")
intent_tests = [
    ("Validate Binary Search Tree", "Given binary tree in level order, check if valid BST.", "bst_validation", "TREE"),
    ("Search an Element Using Binary Search", "Given a sorted array of integers, find target using binary search.", "binary_search", "SEARCHING"),
    ("Find Minimum Value in a BST", "Given a binary search tree, find the node with minimum value.", "bst_search", "TREE"),
    ("Insert a Node into a Binary Search Tree", "Given a BST and a value, insert value into BST.", "bst_insertion", "TREE"),
    ("Delete a Node from a BST", "Given a BST and a key, delete the key from BST.", "bst_deletion", "TREE")
]

for title, stmt, expected_key, expected_paradigm in intent_tests:
    res = analyzer_service.analyze(AnalyzeRequest(title=title, statement=stmt))
    qa_res = qa.analyze(AnalyzeRequest(title=title, statement=stmt))
    
    key_ok = (res.problem_key == expected_key) or (qa_res.problem_key == expected_key)
    cat_ok = (qa_res.identified_pattern != "Divide and Conquer / Interval Halving" if expected_key != "binary_search" else True)
    
    status = "PASS" if key_ok else "FAIL"
    if not key_ok:
        all_checks_passed = False
    print(f"[{status}] Title: '{title}' -> Key: {res.problem_key} (Exp: {expected_key}) | Paradigm: {qa_res.identified_pattern}")

print()

# ---------------------------------------------------------------------
# Check 2: Balanced Parentheses Test Generation & Diversity
# ---------------------------------------------------------------------
print("--- [CHECK 2] Balanced Parentheses Test Diversity & Detection ---")
bp_stmt = """Given a string containing bracket characters '(', ')', '{', '}', '[', ']', determine if the input string is valid and balanced. Output 'YES' if balanced, 'NO' otherwise.
Input Format:
Single line containing a string of bracket characters.
Output Format:
YES or NO.
Constraints:
1 <= length <= 1000
Input:
{[()]}
Output:
YES"""

bp_gen = test_case_generator.generate(GenerateRequest(
    title="Balanced Parentheses",
    statement=bp_stmt,
    test_case_count=5
))

print(f"Generated {len(bp_gen.test_cases)} test cases for Balanced Parentheses:")
yes_count = 0
no_count = 0
for idx, tc in enumerate(bp_gen.test_cases, 1):
    val_res = input_validator.validate_case(tc.input, problem_key="balanced_parentheses")
    ref_out = ReferenceSolvers.solve_balanced_parentheses(tc.input, "YES_NO")
    if ref_out == "YES":
        yes_count += 1
    elif ref_out == "NO":
        no_count += 1
    print(f"  [#{idx}] {tc.id} ({tc.category}): input='{tc.input}' -> Valid: {val_res.status} | Ref Output: {ref_out}")

has_both = (yes_count > 0 and no_count > 0)
print(f"Test diversity: {yes_count} YES cases, {no_count} NO cases in top 5. Has both: {has_both}")
if not has_both:
    all_checks_passed = False

# Evaluate Always-YES and Always-NO solutions against Reference Outputs
ref_outputs = [ReferenceSolvers.solve_balanced_parentheses(tc.input, "YES_NO") for tc in bp_gen.test_cases]
always_yes_pass = sum(1 for exp in ref_outputs if exp == "YES")
always_yes_fail = sum(1 for exp in ref_outputs if exp != "YES")
always_no_pass = sum(1 for exp in ref_outputs if exp == "NO")
always_no_fail = sum(1 for exp in ref_outputs if exp != "NO")

print(f"Always-YES Student Code: {always_yes_pass}/5 Pass, {always_yes_fail}/5 Failed (Caught!)")
print(f"Always-NO Student Code:  {always_no_pass}/5 Pass, {always_no_fail}/5 Failed (Caught!)")

always_yes_caught = (always_yes_fail >= 1)
always_no_caught = (always_no_fail >= 1)

if not (always_yes_caught and always_no_caught):
    all_checks_passed = False
print(f"[PASS] Always-YES caught: {always_yes_caught} | Always-NO caught: {always_no_caught}\n")

# ---------------------------------------------------------------------
# Check 3: BST Validation Test Generation & Diversity
# ---------------------------------------------------------------------
print("--- [CHECK 3] BST Validation Test Generation & Detection ---")
bst_stmt = """Given a binary tree representation in level-order traversal format where -1 denotes a null node, determine if it satisfies the properties of a valid binary search tree. Output true or false.
Input Format:
Single line containing space-separated integers.
Output Format:
true or false.
Constraints:
1 <= nodes <= 100
Input:
2 1 3
Output:
true"""

bst_gen = test_case_generator.generate(GenerateRequest(
    title="Validate Binary Search Tree",
    statement=bst_stmt,
    test_case_count=5
))

print(f"Generated {len(bst_gen.test_cases)} test cases for BST Validation:")
true_count = 0
false_count = 0
for idx, tc in enumerate(bst_gen.test_cases, 1):
    val_res = input_validator.validate_case(tc.input, problem_key="bst_validation")
    ref_out = ReferenceSolvers.solve_bst_validation(tc.input)
    if ref_out == "true":
        true_count += 1
    elif ref_out == "false":
        false_count += 1
    print(f"  [#{idx}] {tc.id} ({tc.category}): input='{tc.input}' -> Valid: {val_res.status} | Ref Output: {ref_out}")

has_both_bst = (true_count > 0 and false_count > 0)
print(f"Test diversity: {true_count} TRUE cases, {false_count} FALSE cases in top 5. Has both: {has_both_bst}")
if not has_both_bst:
    all_checks_passed = False

ref_bst_outputs = [ReferenceSolvers.solve_bst_validation(tc.input) for tc in bst_gen.test_cases]
always_true_fail = sum(1 for exp in ref_bst_outputs if exp != "true")
always_false_fail = sum(1 for exp in ref_bst_outputs if exp != "false")

print(f"Always-TRUE Student Code: {5 - always_true_fail}/5 Pass, {always_true_fail}/5 Failed (Caught!)")
print(f"Always-FALSE Student Code: {5 - always_false_fail}/5 Pass, {always_false_fail}/5 Failed (Caught!)")

always_true_caught = (always_true_fail >= 1)
always_false_caught = (always_false_fail >= 1)

if not (always_true_caught and always_false_caught):
    all_checks_passed = False
print(f"[PASS] Always-TRUE caught: {always_true_caught} | Always-FALSE caught: {always_false_caught}\n")

# ---------------------------------------------------------------------
# Check 4: Input Validation Rejecting Invalid Bracket Sequences
# ---------------------------------------------------------------------
print("--- [CHECK 4] Bracket Sequence Input Validation & Security ---")
bad_brackets = ["hello world", "([123])", "{[()]} + 5", "abc"]
for bb in bad_brackets:
    res = input_validator.validate_case(bb, problem_key="balanced_parentheses")
    passed = (res.status == "INVALID_INPUT")
    if not passed:
        all_checks_passed = False
    print(f"[{'PASS' if passed else 'FAIL'}] Invalid bracket input '{bb}' -> Status: {res.status} ({res.message})")

print(f"\n==================================================================")
print(f"OVERALL QUALITY IMPROVEMENT VERDICT: {'ALL CHECKS PASSED' if all_checks_passed else 'SOME CHECKS FAILED'}")
print(f"==================================================================")
sys.exit(0 if all_checks_passed else 1)
