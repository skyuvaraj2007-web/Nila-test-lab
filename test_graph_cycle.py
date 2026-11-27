from backend.services.analyzer_service import analyzer_service
from backend.services.input_format_parser import input_format_parser
from backend.generators.test_case_generator import test_case_generator
from backend.models.schemas import AnalyzeRequest, GenerateRequest

statement = """Given an undirected graph with V vertices and E edges, determine if the graph contains any cycle. Output 'YES' if a cycle exists, 'NO' otherwise.

Input Format:
First line contains two integers V (vertices) and E (edges).
Next E lines contain two integers u and v denoting an edge between vertex u and vertex v.

Output Format:
YES or NO.

Constraints:
1 <= V <= 1000, 0 <= E <= 2000

Input:
4 4
1 2
2 3
3 4
4 1
Output:
YES"""

analysis = analyzer_service.analyze(AnalyzeRequest(statement=statement, language="cpp"))
print("Analyzer problem_key:", analysis.problem_key)
print("Analyzer title:", analysis.problem_title)

contract = input_format_parser.parse_contract(statement)
print("Contract type:", contract.contract_type)

gen_resp = test_case_generator.generate(GenerateRequest(statement=statement, language="cpp", test_case_count=5))
print("Generated cases count:", len(gen_resp.test_cases))
for i, tc in enumerate(gen_resp.test_cases, 1):
    print(f"Case #{i} ({tc.category}):\n{tc.input}\nValidation: {tc.validation_status}")
