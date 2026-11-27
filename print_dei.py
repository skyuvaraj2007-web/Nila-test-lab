import json

with open('live_acceptance_results.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

# Also load tests from run_live_browser_acceptance_audit.cjs or inspect them
target_letters = ['D', 'E', 'I']

for p in data['problems']:
    if p['letter'] in target_letters:
        print(f"################################################################################")
        print(f"PROBLEM {p['letter']}: {p['title']} [{p['language'].upper()}]")
        print(f"################################################################################")
        print("1. ACTUAL QUESTION STATEMENT:")
        print(p['statement'])
        print("\nDETECTED PROBLEM TYPE:")
        print("  Key:", (p.get('analysis') or {}).get('problem_key'))
        print("  Pattern:", (p.get('analysis') or {}).get('identified_pattern'))
        print("  Signature:", (p.get('analysis') or {}).get('input_signature'))
        
        print("\n2. GENERATED 5 TEST INPUTS & VALIDATOR RESULTS:")
        for idx, tc in enumerate(p.get('generatedCases', []), 1):
            print(f"  --- Test Case {idx} ({tc.get('id')}, Category: {tc.get('category')}) ---")
            print(f"  Input:\n{tc.get('input')}")
            print(f"  Validator Status: {tc.get('validation_status')}")
            print(f"  Validator Message: {tc.get('validation_message')}")
        
        ref = p.get('referenceExecution') or {}
        print("\n3. REFERENCE EXECUTION & CAPTURED BROWSER STDOUT:")
        print("  Overall Status:", ref.get('overall_status'))
        for idx, r in enumerate(ref.get('results', []), 1):
            print(f"  --- Ref Result {idx} ({r.get('id')}) ---")
            print(f"  Status: {r.get('status')}")
            print(f"  Proposed Output: {repr(r.get('proposed_output'))}")
            print(f"  Error Message: {repr(r.get('error_message'))}")
            print(f"  Duration: {r.get('duration_ms')}ms")
        
        ver_cases = p.get('verifiedCases', [])
        ver_count = len([c for c in ver_cases if c.get('reference_verified')])
        print(f"\n4. VERIFICATION STATUS:")
        print(f"  Verified Count: {ver_count}/{len(ver_cases)}")
        for idx, vc in enumerate(ver_cases, 1):
            print(f"  Case {idx}: reference_verified={vc.get('reference_verified')}, expected_output={repr(vc.get('expected_output'))}")
        
        corr = p.get('correctStudentEval') or {}
        print(f"\n5. CORRECT STUDENT SOLUTION RESULT:")
        print(f"  Passed: {corr.get('passed')}/{corr.get('total')}")
        print(f"  Overall Status: {corr.get('overall_status')}")
        
        wrong = p.get('incorrectStudentEval') or {}
        print(f"\n6. INTENTIONALLY INCORRECT STUDENT SOLUTION RESULT:")
        print(f"  Passed: {wrong.get('passed')}/{wrong.get('total')}")
        print(f"  Failed/Caught: {wrong.get('failed')}/{wrong.get('total')}")
        print(f"  Overall Status: {wrong.get('overall_status')}")
        
        print(f"\n7. PROBLEM VERDICT: {p.get('status')}\n")
