import json

with open('live_acceptance_results.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

print("="*60)
print(" LIVE BROWSER ACCEPTANCE AUDIT — PROBLEM BREAKDOWN")
print("="*60)

for p in data['problems']:
    status = p.get('status', 'UNKNOWN')
    title = p.get('title')
    letter = p.get('letter')
    lang = p.get('language')
    ref_results = p.get('referenceExecution', {}).get('results', [])
    ref_clean = sum(1 for r in ref_results if r.get('status') == 'SUCCESS')
    total_cases = len(p.get('generatedCases', []))
    
    corr = p.get('correctStudentEval')
    corr_str = f"{corr.get('passed')}/{corr.get('total')}" if corr else "N/A"
    
    wrong = p.get('incorrectStudentEval')
    wrong_str = f"{wrong.get('failed')}/{wrong.get('total')} caught" if wrong else "N/A"
    
    print(f"Problem {letter}: {title} ({lang.upper()}) -> {status}")
    print(f"  Ref Exec: {ref_clean}/{total_cases} clean | Correct: {corr_str} | Buggy: {wrong_str}")
    if status != 'PASSED':
        for idx, r in enumerate(ref_results, 1):
            if r.get('status') != 'SUCCESS':
                print(f"    Case #{idx} Ref Error: status={r.get('status')}, error={r.get('error')}, out={r.get('proposed_output')}")
    print()

print("="*60)
print("SPECIAL AUDITS:")
print("="*60)
print("1. BST Special Cases:")
for r in data.get('bstSpecial', []):
    print(f"  [{'PASS' if r.get('pass') else 'FAIL'}] {r.get('name')}: expected={r.get('expected')}, actual={r.get('actual')}")

print("\n2. Balanced Parentheses Special Cases:")
for r in data.get('parenthesesSpecial', []):
    print(f"  [{'PASS' if r.get('pass') else 'FAIL'}] {r.get('name')}: expected={r.get('expected')}, actual={r.get('actual')}")

print("\n3. Safety & Integrity:")
print(json.dumps(data.get('safety', {}), indent=2))

print("\n" + "="*60)
print("DEEP DIVE: PROBLEMS D, E, I")
print("="*60)
for letter in ['D', 'E', 'I']:
    p = next(x for x in data['problems'] if x['letter'] == letter)
    print(f"\n--- PROBLEM {letter}: {p['title']} ({p['language']}) ---")
    print(f"Analysis: key={p['analysis']['problem_key']}, pattern={p['analysis']['identified_pattern']}")
    for idx, c in enumerate(p['generatedCases'], 1):
        clean_in = c['input'].replace('\n', '\\n')
        print(f"  Case #{idx} ({c['category']}): in='{clean_in}' -> status={c['validation_status']}, msg={c.get('validation_message')}")
    ref_res = p.get('referenceExecution', {}).get('results', [])
    for idx, r in enumerate(ref_res, 1):
        clean_out = (r.get('proposed_output') or '').replace('\n', '\\n')
        print(f"  Ref #{idx}: status={r.get('status')}, error={r.get('error')}, out='{clean_out}'")
