from backend.services.analyzer_service import analyzer_service
from backend.services.input_format_parser import input_format_parser
from backend.generators.test_case_generator import test_case_generator
from backend.models.schemas import AnalyzeRequest, GenerateRequest

statement = """Given N items, each with a weight and a value, determine the maximum value that can be put in a knapsack of capacity W.

Input Format:
First line contains two integers N (number of items) and W (knapsack capacity).
Second line contains N integers representing the values of items.
Third line contains N integers representing the weights of items.

Output Format:
Single integer representing the maximum value.

Constraints:
1 <= N <= 100, 1 <= W <= 1000

Input:
3 4
1 2 3
4 5 1
Output:
3"""

contract = input_format_parser.parse_contract(statement)
print("Contract type:", contract.contract_type)

resp = test_case_generator.generate(GenerateRequest(statement=statement, language="java", test_case_count=5))
print(f"Generated {len(resp.test_cases)} cases:")
for i, tc in enumerate(resp.test_cases, 1):
    print(f"--- Case #{i} ({tc.category}) ---")
    print(tc.input)
    print("Validation:", tc.validation_status)
