import json

with open('live_acceptance_results.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

print("Total problems in live_acceptance_results.json:", len(data['problems']))

for p in data['problems']:
    print(f"================================================================================")
    print(f"Problem {p['letter']} (num {p['num']}): {p['title']} [{p['language'].upper()}]")
    print(f"================================================================================")
    print("Verdict Status:", p['status'])
    print("Statement (first 100 chars):", repr(p['statement'][:100]))
    analysis = p.get('analysis') or {}
    print("Analysis:")
    print("  Problem Key:", analysis.get('problem_key'))
    print("  Identified Pattern:", analysis.get('identified_pattern'))
    print("  Algorithm Category:", analysis.get('algorithm_category'))
    print("  Input Signature:", analysis.get('input_signature'))
    
    gen_cases = p.get('generatedCases', [])
    print(f"Generated Cases ({len(gen_cases)}):")
    for i, c in enumerate(gen_cases, 1):
        print(f"  [{i}] ID: {c.get('id')}, Cat: {c.get('category')}")
        print(f"      Input: {repr(c.get('input'))}")
        print(f"      Validation: {c.get('validation_status')} - {c.get('validation_message')}")
    
    ref = p.get('referenceExecution') or {}
    print("Reference Execution:")
    print("  Overall Status:", ref.get('overall_status'))
    results = ref.get('results', [])
    for i, r in enumerate(results, 1):
        print(f"  [{i}] Status: {r.get('status')}, Proposed Out: {repr(r.get('proposed_output'))}, Err: {repr(r.get('error_message'))}, Duration: {r.get('duration_ms')}ms")
    
    ver_cases = p.get('verifiedCases', [])
    ver_count = len([c for c in ver_cases if c.get('reference_verified')])
    print(f"Verified Cases: {ver_count}/{len(ver_cases)} verified")
    
    corr = p.get('correctStudentEval') or {}
    print(f"Correct Student Solution: {corr.get('passed')}/{corr.get('total')} Passed | Overall: {corr.get('overall_status')}")
    
    wrong = p.get('incorrectStudentEval') or {}
    print(f"Buggy Student Solution: {wrong.get('passed')}/{wrong.get('total')} Passed, {wrong.get('failed')} Caught/Failed | Overall: {wrong.get('overall_status')}")
    print()

print("================================================================================")
print("SPECIAL AUDITS:")
print("================================================================================")
print("BST Special Cases:", json.dumps(data.get('bstSpecial'), indent=2))
print("Parentheses Special Cases:", json.dumps(data.get('parenthesesSpecial'), indent=2))
print("Safety Guarantees:", json.dumps(data.get('safety'), indent=2))
