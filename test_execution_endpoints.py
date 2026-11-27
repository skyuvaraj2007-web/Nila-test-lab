import urllib.request
import json

BASE_URL = "http://127.0.0.1:8000/api"

def make_request(endpoint, data=None):
    url = f"{BASE_URL}{endpoint}"
    if data is not None:
        body = json.dumps(data).encode("utf-8")
        req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"})
    else:
        req = urllib.request.Request(url)
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read().decode("utf-8"))

def run_tests():
    print("Testing backend execution endpoints...")

    # 1. Health
    health_data = make_request("/health")
    print("1. Health OK:", health_data["status"], "| sandbox:", health_data["execution_sandbox_available"])
    assert health_data["status"] == "healthy"
    assert health_data["execution_sandbox_available"] is True

    # 2. POST /api/execute with valid Python code and custom stdin
    py_code = """import sys
lines = sys.stdin.read().split()
if lines:
    print(f"Read: {lines}")
else:
    print("No input")
"""
    exec_res = make_request("/execute", {
        "language": "python",
        "source_code": py_code,
        "stdin": "hello world 123"
    })
    print("2. Execute with stdin:", exec_res["status"], "| stdout:", exec_res["stdout"].strip())
    assert exec_res["status"] == "SUCCESS"
    assert "hello" in exec_res["stdout"]

    # 3. Language Validation: Java selected + Python code submitted
    res = make_request("/execute", {
        "language": "java",
        "source_code": "def solve():\n    print('Hello from Python')\n",
        "stdin": ""
    })
    print("3. Java selected + Python code:", res["status"], "| stderr:", res["stderr"])
    assert res["status"] == "COMPILATION_ERROR"
    assert "Java" in res["stderr"]

    # 4. Language Validation: Python selected + Java code submitted
    res = make_request("/execute", {
        "language": "python",
        "source_code": "public class Solution { public static void main(String[] args) {} }",
        "stdin": ""
    })
    print("4. Python selected + Java code:", res["status"], "| stderr:", res["stderr"])
    assert res["status"] == "COMPILATION_ERROR"

    # 5. POST /api/execute-tests with Java selected + Python code submitted
    # MUST NOT MARK TEST CASES PASSED!
    test_suite = [
        {
            "id": "TC_001_BAS",
            "category": "Basic",
            "input": "nums = [1, 12, -5, -6, 50, 3], k = 4",
            "expected_output": "12.75000"
        },
        {
            "id": "TC_002_BAS",
            "category": "Basic",
            "input": "nums = [5, 5, 5, 5], k = 2",
            "expected_output": "5.00000"
        }
    ]
    suite_res = make_request("/execute-tests", {
        "language": "java",
        "source_code": "def find_max_average(nums, k):\n    return 12.75\n",
        "test_cases": test_suite
    })
    print("5. Java + Python in /api/execute-tests: overall_status:", suite_res["overall_status"], "| passed:", suite_res["passed"], "| failed:", suite_res["failed"])
    assert suite_res["overall_status"] == "COMPILATION_ERROR"
    assert suite_res["passed"] == 0
    assert suite_res["failed"] == 2
    assert suite_res["results"][0]["status"] == "COMPILATION_ERROR"

    # 6. POST /api/execute-tests with valid Python solution
    valid_py = """def find_max_average(nums: list, k: int) -> float:
    curr_sum = sum(nums[:k])
    max_sum = curr_sum
    for i in range(k, len(nums)):
        curr_sum += nums[i] - nums[i - k]
        if curr_sum > max_sum:
            max_sum = curr_sum
    return max_sum / k
"""
    suite_res = make_request("/execute-tests", {
        "language": "python",
        "source_code": valid_py,
        "test_cases": test_suite
    })
    print("6. Valid Python in /api/execute-tests: passed:", suite_res["passed"], "/", suite_res["total"], "| status:", suite_res["overall_status"])
    assert suite_res["overall_status"] == "PASS"
    assert suite_res["passed"] == 2
    assert suite_res["failed"] == 0
    assert suite_res["results"][0]["status"] == "PASS"
    assert suite_res["results"][0]["actual_output"] == "12.75000"

    # 7. POST /api/execute-tests with intentional logic error (returns wrong answer)
    buggy_py = """def find_max_average(nums: list, k: int) -> float:
    return 0.0
"""
    suite_res = make_request("/execute-tests", {
        "language": "python",
        "source_code": buggy_py,
        "test_cases": test_suite
    })
    print("7. Buggy Python in /api/execute-tests: passed:", suite_res["passed"], "/", suite_res["total"], "| status:", suite_res["overall_status"])
    assert suite_res["overall_status"] == "FAIL"
    assert suite_res["passed"] == 0
    assert suite_res["failed"] == 2
    assert suite_res["results"][0]["status"] == "FAIL"
    assert "0.00000" in suite_res["results"][0]["actual_output"]

    # 8. POST /api/execute-tests with runtime error
    runtime_err_py = """def find_max_average(nums: list, k: int) -> float:
    raise ValueError("Intentional crash")
"""
    suite_res = make_request("/execute-tests", {
        "language": "python",
        "source_code": runtime_err_py,
        "test_cases": test_suite
    })
    print("8. Runtime Error in /api/execute-tests: status:", suite_res["results"][0]["status"])
    assert suite_res["results"][0]["status"] == "RUNTIME_ERROR"

    # 9. POST /api/execute with timeout loop
    timeout_py = """while True:
    pass
"""
    res = make_request("/execute", {
        "language": "python",
        "source_code": timeout_py,
        "stdin": ""
    })
    print("9. Timeout in /api/execute: status:", res["status"])
    assert res["status"] == "TIME_LIMIT_EXCEEDED"

    print("\nALL BACKEND EXECUTION & LANGUAGE VALIDATION TESTS PASSED PERFECTLY!")

if __name__ == "__main__":
    run_tests()
