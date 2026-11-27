import sys
from backend.services.question_analyzer import QuestionAnalyzer
from backend.generators.test_case_generator import test_case_generator
from backend.models.schemas import AnalyzeRequest, GenerateRequest
from backend.services.input_validator import input_validator

qa = QuestionAnalyzer()

problems = [
    # 1. Array Rotation
    ("Array Rotation", """Given an array of integers and an integer k, rotate the array to the right by k steps.
Input Format:
First line contains space-separated integers representing the array.
Second line contains an integer k representing rotation steps.
Output:
4 5 1 2 3
Input:
1 2 3 4 5
2"""),

    # 3. Matrix Transpose
    ("Matrix Transpose", """Given an R by C 2D matrix of integers, compute and print its transpose matrix.
Input Format:
First line contains two integers R and C.
Next R lines contain C integers each.
Input:
3 3
1 2 3
4 5 6
7 8 9
Output:
1 4 7
2 5 8
3 6 9"""),

    # 5. Balanced Parentheses
    ("Balanced Parentheses", """Given a string containing bracket characters '(', ')', '{', '}', '[', ']', determine if the input string is valid and balanced. Output 'YES' if balanced, 'NO' otherwise.
Input:
{[()]}
Output:
YES"""),

    # 8. Validate Binary Search Tree
    ("Validate Binary Search Tree", """Given a binary tree representation in level-order traversal format where -1 denotes a null node, determine if it satisfies the properties of a valid binary search tree. Output true or false.
Input:
2 1 3
Output:
true"""),

    # 10. Graph Cycle Detection
    ("Graph Cycle Detection", """Given an undirected graph with V vertices and E edges, determine if the graph contains any cycle. Output 'YES' or 'NO'.
Input:
4 4
1 2
2 3
3 4
4 1
Output:
YES""")
]

print("=== CHECKING GENERATED TEST CASES & DEFECT DISCRIMINATION ===")
for title, stmt in problems:
    gen = test_case_generator.generate(GenerateRequest(title=title, statement=stmt, test_case_count=5))
    print(f"\n[{title}] (Total: {len(gen.test_cases)})")
    for idx, tc in enumerate(gen.test_cases[:5], 1):
        clean_in = tc.input.replace('\n', '\\n')
        print(f"  #{idx} [{tc.category}] in='{clean_in}' (Valid: {tc.validation_status})")
