import json

with open('stress_audit_results.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

print(f"Total Problems Tested: {len(data)}")
passed = sum(1 for t in data if t['status'] == 'PASSED')
partial = sum(1 for t in data if t['status'] == 'PARTIAL')
errors = sum(1 for t in data if t['status'] == 'ERROR')

print(f"Verdict Counts: {passed} PASSED, {partial} PARTIAL, {errors} ERROR\n")

for t in data:
    clean = len([r for r in t['referenceExecution']['results'] if r['status'] == 'SUCCESS'])
    corr_pass = t['correctStudentEval']['passed'] if t['correctStudentEval'] else 0
    corr_tot = t['correctStudentEval']['total'] if t['correctStudentEval'] else 0
    bug_pass = t['incorrectStudentEval']['passed'] if t['incorrectStudentEval'] else 0
    bug_fail = t['incorrectStudentEval']['failed'] if t['incorrectStudentEval'] else 0
    bug_tot = t['incorrectStudentEval']['total'] if t['incorrectStudentEval'] else 0
    print(f"#{t['num']:2d} [{t['language'].upper():10s}] {t['title']:35s} | Status: {t['status']:7s} | Ref Clean: {clean}/5 | Correct: {corr_pass}/{corr_tot} | Buggy Fail: {bug_fail}/{bug_tot}")
