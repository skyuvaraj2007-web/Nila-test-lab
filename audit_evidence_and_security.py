import json, os, re

print("=== 1. EVIDENCE INTEGRITY AUDIT ===")
with open('d:/nila testlab/cross_language_coverage_results.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

res = data['results']
print("Total records:", len(res))
seen = {}
issues = []
for i, r in enumerate(res):
    key = (r['category'].lower(), r['language'].lower())
    if key in seen:
        issues.append(f"Duplicate key {key} at {i}")
    seen[key] = i
    if r.get('status') != 'VERIFIED':
        issues.append(f"Non-VERIFIED status at {i}: {r.get('status')}")
    if not r.get('title') or r.get('input_contract') in (None, '', 'UNKNOWN'):
        issues.append(f"Missing title/contract at {i}")
    if r.get('test_cases_count', 0) < 5:
        issues.append(f"Less than 5 test cases at {i}: {r.get('test_cases_count')}")
    if r.get('reference_execution_status') != 'SUCCESS':
        issues.append(f"Ref not SUCCESS at {i}")
    if r.get('approval_status') != 'APPROVED':
        issues.append(f"Not APPROVED at {i}")
    if not r.get('correct_student_passed') or not r.get('incorrect_student_failed'):
        issues.append(f"Missing student pass/fail evidence at {i}")
    if r.get('reference_duration_ms', 0) <= 0:
        issues.append(f"Zero/negative duration at {i}: {r.get('reference_duration_ms')}")

print("Unique (category, language) pairs:", len(seen))
print("Issues found:", len(issues))
for iss in issues[:20]:
    print(" -", iss)

print("\n=== 2. BACKEND SECURITY & ARCHITECTURE SCAN ===")
for root, _, files in os.walk('d:/nila testlab/backend'):
    if '__pycache__' in root:
        continue
    for fn in files:
        if fn.endswith('.py'):
            p = os.path.join(root, fn)
            txt = open(p, encoding='utf-8', errors='ignore').read()
            if 'subprocess' in txt:
                print(f"[SUBPROCESS REF] {p}")
            if 'CORSMiddleware' in txt or 'allow_origins' in txt:
                print(f"[CORS] {p}")
            if 'Depends' in txt or 'HTTPBearer' in txt or 'api_key' in txt.lower():
                print(f"[AUTH] {p}")

print("\n=== 3. FRONTEND FEATURES SCAN ===")
keywords = ['darkMode', 'theme', 'tamil', 'i18n', 'terminate(', 'exportTest', 'download', 'localStorage', 'isSupported', 'UNSUPPORTED']
for root, _, files in os.walk('d:/nila testlab/frontend/src'):
    for fn in files:
        if fn.endswith(('.js', '.jsx', '.ts', '.tsx')):
            p = os.path.join(root, fn)
            txt = open(p, encoding='utf-8', errors='ignore').read()
            hits = [kw for kw in keywords if kw.lower() in txt.lower()]
            if hits:
                print(f"{os.path.relpath(p, 'd:/nila testlab/frontend/src')}: {hits}")
