import urllib.request
import json
import os

BASE_URL = "http://127.0.0.1:8000/api/execute"

def test_code(code_str):
    req = urllib.request.Request(
        BASE_URL,
        data=json.dumps({"language": "python", "source_code": code_str, "stdin": ""}).encode("utf-8"),
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req, timeout=10) as r:
        return json.loads(r.read().decode("utf-8"))

print("=== TESTING SECURITY VECTORS ON CURRENT SUBPROCESS EXECUTION ===")

# Test 1: Environment Variables
res1 = test_code("import os; print('SECRET_TEST_KEY' in os.environ, len(os.environ))")
print("1. Environment variables accessible:", res1["stdout"].strip())

# Test 2: Absolute file reading outside tempdir
res2 = test_code("import os; exists = os.path.exists(r'd:\\nila testlab\\backend\\main.py'); print('Can access workspace files via absolute path:', exists)")
print("2. Filesystem access via absolute path:", res2["stdout"].strip())

# Test 3: Process spawning
res3 = test_code("import subprocess; p = subprocess.run(['cmd.exe', '/c', 'echo spawned_child'], capture_output=True, text=True); print(p.stdout.strip())")
print("3. Process spawning:", res3["stdout"].strip())

# Test 4: Network access
res4 = test_code("import socket; s = socket.socket(); print('Socket created successfully')")
print("4. Network capability:", res4["stdout"].strip())

# Test 5: Output bomb
res5 = test_code("print('A' * 1000000)")
print("5. Output bomb size bounded:", len(res5["stdout"]), "bytes (limit 64KB)")
