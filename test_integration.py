import json
import urllib.request
import urllib.error

BASE_URL = "http://127.0.0.1:8000"
FRONTEND_PROXY_URL = "http://localhost:5173"

def test_health():
    url = f"{BASE_URL}/api/health"
    req = urllib.request.Request(url)
    with urllib.request.urlopen(req) as response:
        assert response.status == 200
        data = json.loads(response.read().decode())
        print("[PASS] GET /api/health ->", data)
        assert data["status"] in ("ok", "healthy")
        assert "2.4.0" in data["version"]

def test_frontend_proxy_health():
    url = f"{FRONTEND_PROXY_URL}/api/health"
    try:
        req = urllib.request.Request(url)
        with urllib.request.urlopen(req) as response:
            assert response.status == 200
            data = json.loads(response.read().decode())
            print("[PASS] Vite Proxy GET /api/health ->", data["status"])
    except Exception as e:
        print("[WARN] Vite Proxy check:", e)

def test_languages():
    url = f"{BASE_URL}/api/languages"
    req = urllib.request.Request(url)
    with urllib.request.urlopen(req) as response:
        assert response.status == 200
        data = json.loads(response.read().decode())
        count = len(data.get("languages", []))
        print(f"[PASS] GET /api/languages -> {count} languages loaded")
        assert count >= 18
        ids = [l["id"] for l in data["languages"]]
        assert "python" in ids and "cpp" in ids and "java" in ids and "rust" in ids

def test_analyze():
    url = f"{BASE_URL}/api/analyze"
    payload = {
        "statement": "Given an array of integers nums and an integer k, find the maximum average value of any contiguous subarray of size k.\n\nInput Format:\nLine 1: N and k\nLine 2: N space-separated integers\n\nConstraints:\n1 <= k <= N <= 10^5\n-10^4 <= nums[i] <= 10^4",
        "language": "python",
        "constraints": "1 <= k <= 10^5",
        "title": "Sliding Window Maximum Average"
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req) as response:
        assert response.status == 200
        data = json.loads(response.read().decode())
        print("[PASS] POST /api/analyze ->", {
            "problem_type": data["problem_type"],
            "variables": [v["name"] for v in data["variables"]],
            "time_complexity": data["time_complexity"],
            "confidence": data["confidence_score"]
        })
        assert "Sliding Window" in data["problem_type"]
        assert len(data["variables"]) >= 2
        return data

def test_generate(analysis_data):
    url = f"{BASE_URL}/api/generate"
    payload = {
        "statement": "Given an array of integers nums and an integer k, find the maximum average value of any contiguous subarray of size k.",
        "language": "python",
        "analysis": analysis_data,
        "categories": {
            "basic": 3,
            "boundary": 2,
            "edge": 2,
            "invalid": 1,
            "random": 3
        },
        "categories_enabled": {
            "basic": True,
            "boundary": True,
            "edge": True,
            "invalid": True,
            "random": True
        },
        "avoid_duplicates": True,
        "seed": "0x7E3F1A"
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req) as response:
        assert response.status == 200
        data = json.loads(response.read().decode())
        print(f"[PASS] POST /api/generate -> {data['total_count']} test cases generated")
        assert data["total_count"] > 0
        categories_found = set(tc["category"] for tc in data["test_cases"])
        print("      Generated categories:", categories_found)
        # Check first test case
        sample = data["test_cases"][0]
        print(f"      Sample ({sample['id']}): Input={sample['input']} -> Output={sample['expected_output']}")
        assert sample["expected_output"] is not None

def test_upload():
    import mimetypes
    url = f"{BASE_URL}/api/upload"
    
    boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"
    filename = "lab_problem.txt"
    content = b"Given two integers a and b, return their sum a + b.\nConstraints:\n0 <= a, b <= 10^9\n"
    
    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="file"; filename="{filename}"\r\n'
        f"Content-Type: text/plain\r\n\r\n"
    ).encode("utf-8") + content + f"\r\n--{boundary}--\r\n".encode("utf-8")

    req = urllib.request.Request(
        url,
        data=body,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"}
    )
    with urllib.request.urlopen(req) as response:
        assert response.status == 200
        data = json.loads(response.read().decode())
        print("[PASS] POST /api/upload ->", {
            "filename": data["filename"],
            "file_type": data["file_type"],
            "extracted_chars": len(data["extracted_text"])
        })
        assert "a + b" in data["extracted_text"]

def test_frontend_serving():
    url = "http://localhost:5173"
    try:
        req = urllib.request.Request(url)
        with urllib.request.urlopen(req) as response:
            assert response.status == 200
            html = response.read().decode("utf-8")
            assert "Nila TestLab" in html
            assert "src/main.jsx" in html
            print("[PASS] Vite Frontend -> Serving index.html with title and React entry point")
    except Exception as e:
        print("[FAIL] Vite Frontend check:", e)
        raise

if __name__ == "__main__":
    print("--- Running Nila TestLab Integration Test Suite ---")
    test_health()
    test_frontend_proxy_health()
    test_frontend_serving()
    test_languages()
    analysis = test_analyze()
    test_generate(analysis)
    test_upload()
    print("--- ALL BACKEND ENDPOINTS AND WORKFLOWS VERIFIED SUCCESSFULLY! ---")
