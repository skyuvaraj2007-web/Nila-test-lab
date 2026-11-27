import urllib.request
import json
import sys

BASE_URL = "http://localhost:8000"

def test_sort_students_api():
    print("\n=== 1. Testing Live API: Sort Students by Marks ===")
    statement = """Sort Students by Marks

Given N students with their names and marks, sort them in descending order of marks.
If two students have the same marks, sort them alphabetically by their name.

Input Format:
First line contains integer N.
Next N lines each contain a student's name and marks separated by space.

Sample Input:
5
Arun 85
Bala 92
Charan 85
David 70
Ezhil 92

Sample Output:
Bala 92
Ezhil 92
Arun 85
Charan 85
David 70

Constraints:
1 <= N <= 1000
0 <= marks <= 100
"""
    # 1. Analyze
    req_data = json.dumps({
        "statement": statement,
        "language": "typescript",
        "title": "Sort Students by Marks"
    }).encode('utf-8')

    req = urllib.request.Request(f"{BASE_URL}/api/analyze", data=req_data, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req) as resp:
        analysis = json.loads(resp.read().decode('utf-8'))
    
    assert analysis["success"] == True
    schema = analysis.get("input_schema")
    assert schema is not None, "input_schema must be present in analysis response"
    assert schema["contract_type"] == "N_RECORDS_WITH_FIELDS", f"Expected N_RECORDS_WITH_FIELDS, got {schema['contract_type']}"
    print(f"[PASS] /api/analyze extracted contract: {schema['contract_type']}")
    print(f"       Record fields: {schema.get('record_fields')}")

    # 2. Generate
    gen_data = json.dumps({
        "statement": statement,
        "language": "typescript",
        "analysis": analysis,
        "input_schema": schema,
        "test_case_count": 5,
        "avoid_duplicates": True,
        "mode": "manual"
    }).encode('utf-8')

    gen_req = urllib.request.Request(f"{BASE_URL}/api/generate", data=gen_data, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(gen_req) as resp:
        gen_res = json.loads(resp.read().decode('utf-8'))

    cases = gen_res["test_cases"]
    assert len(cases) == 5, f"Expected 5 cases, got {len(cases)}"
    print(f"[PASS] /api/generate generated {len(cases)} test cases:")

    for i, c in enumerate(cases):
        lines = c["input"].strip().split('\n')
        # Line 0 must be integer N
        N = int(lines[0].strip())
        # There must be exactly N record lines
        records = lines[1:]
        assert len(records) == N, f"Case {i} count mismatch: declared N={N}, got {len(records)} records!"
        # Check that no scalar-only inputs were generated
        for r in records:
            toks = r.split()
            assert len(toks) == 2, f"Expected 2 tokens (name marks), got '{r}'"
            assert not toks[0].isdigit(), f"Student name must not be purely numeric: '{toks[0]}'"
            assert toks[1].isdigit(), f"Marks must be integer: '{toks[1]}'"
        print(f"       Case {i+1} [{c['category']}]: N={N}, first record='{records[0]}', validation_status={c.get('validation_status')}")

    # 3. Validate Inputs endpoint
    val_data = json.dumps({
        "statement": statement,
        "language": "typescript",
        "test_cases": [
            {"id": "TC_VALID", "category": "Basic", "rule": "r1", "input": "2\nArun 85\nBala 92", "expected": "", "explanation": "ok"},
            {"id": "TC_BAD_SCALAR", "category": "Edge", "rule": "r2", "input": "95\n85\n75\n65\n45", "expected": "", "explanation": "old bug input"},
            {"id": "TC_INCOMPLETE", "category": "Edge", "rule": "r3", "input": "3\nArun 85\nBala 92", "expected": "", "explanation": "missing 1 record"}
        ]
    }).encode('utf-8')

    val_req = urllib.request.Request(f"{BASE_URL}/api/validate-inputs", data=val_data, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(val_req) as resp:
        val_res = json.loads(resp.read().decode('utf-8'))

    checked_cases = {c["id"]: c for c in val_res["test_cases"]}
    assert checked_cases["TC_VALID"]["validation_status"] == "VALID"
    assert checked_cases["TC_BAD_SCALAR"]["validation_status"] == "INVALID_INPUT"
    assert checked_cases["TC_INCOMPLETE"]["validation_status"] == "INVALID_INPUT"
    print(f"[PASS] /api/validate-inputs correctly passed valid input and rejected bad scalar / incomplete records!")

def test_unseen_problem_api():
    print("\n=== 2. Testing Live API: Completely Unseen Problem (Sort Employees by Salary) ===")
    statement = """Sort Employees by Salary

Given N employees with their names and salaries, sort them in descending order of salary.
If two employees have the same salary, sort them alphabetically by their name.

Input Format:
First line contains integer N.
Next N lines each contain employee name and salary separated by space.

Constraints:
1 <= N <= 1000
1000 <= salary <= 200000
"""
    req_data = json.dumps({
        "statement": statement,
        "language": "python",
        "title": "Sort Employees by Salary"
    }).encode('utf-8')

    req = urllib.request.Request(f"{BASE_URL}/api/analyze", data=req_data, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req) as resp:
        analysis = json.loads(resp.read().decode('utf-8'))

    schema = analysis.get("input_schema")
    assert schema["contract_type"] == "N_RECORDS_WITH_FIELDS", f"Unseen problem contract expected N_RECORDS_WITH_FIELDS, got {schema['contract_type']}"
    print(f"[PASS] /api/analyze dynamically extracted contract: {schema['contract_type']}")

    gen_data = json.dumps({
        "statement": statement,
        "language": "python",
        "analysis": analysis,
        "input_schema": schema,
        "test_case_count": 5
    }).encode('utf-8')

    gen_req = urllib.request.Request(f"{BASE_URL}/api/generate", data=gen_data, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(gen_req) as resp:
        gen_res = json.loads(resp.read().decode('utf-8'))

    cases = gen_res["test_cases"]
    assert len(cases) == 5
    for i, c in enumerate(cases):
        lines = c["input"].strip().split('\n')
        N = int(lines[0].strip())
        assert len(lines) == N + 1, f"Unseen case {i} count mismatch!"
        print(f"       Unseen Case {i+1} [{c['category']}]: N={N}, sample record='{lines[1]}'")
    print("[PASS] Unseen problem generated complete structured records without any hardcoding!")

if __name__ == '__main__':
    test_sort_students_api()
    test_unseen_problem_api()
    print("\n>>> ALL LIVE API END-TO-END VERIFICATIONS PASSED 100% <<<")
