import re

with open('run_live_browser_acceptance_audit.cjs', 'r', encoding='utf-8') as f:
    content = f.read()

# Extract test blocks D, E, I
print("--- PROBLEM D CODES ---")
d_match = re.search(r'id:\s*"binary_search_cpp".*?refCode:\s*`([^`]+)`.*?correctStudentCode:\s*`([^`]+)`.*?incorrectStudentCode:\s*`([^`]+)`', content, re.DOTALL)
if d_match:
    print("REF CODE:")
    print(d_match.group(1))
    print("CORRECT CODE:")
    print(d_match.group(2))
    print("INCORRECT CODE:")
    print(d_match.group(3))

print("--- PROBLEM E CODES ---")
e_match = re.search(r'id:\s*"matrix_transpose_js".*?refCode:\s*`([^`]+)`.*?correctStudentCode:\s*`([^`]+)`.*?incorrectStudentCode:\s*`([^`]+)`', content, re.DOTALL)
if e_match:
    print("REF CODE:")
    print(e_match.group(1))
    print("CORRECT CODE:")
    print(e_match.group(2))
    print("INCORRECT CODE:")
    print(e_match.group(3))

print("--- PROBLEM I CODES ---")
i_match = re.search(r'id:\s*"multiple_test_cases_js".*?refCode:\s*`([^`]+)`.*?correctStudentCode:\s*`([^`]+)`.*?incorrectStudentCode:\s*`([^`]+)`', content, re.DOTALL)
if i_match:
    print("REF CODE:")
    print(i_match.group(1))
    print("CORRECT CODE:")
    print(i_match.group(2))
    print("INCORRECT CODE:")
    print(i_match.group(3))
