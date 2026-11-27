import urllib.request
import json

base_url = 'http://127.0.0.1:8000/api/validate-inputs'

def test_api(name, statement, test_cases):
    req_body = {
        'statement': statement,
        'test_cases': test_cases
    }
    req = urllib.request.Request(
        base_url,
        data=json.dumps(req_body).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    resp = urllib.request.urlopen(req)
    data = json.loads(resp.read().decode('utf-8'))
    print(f"\n=== {name} ===")
    print(f"Total: {data['total_count']}, Valid: {data['valid_count']}, Invalid: {data['invalid_count']}")
    for tc in data['test_cases']:
        print(f"  [{tc['id']}] status={tc['validation_status']} | msg={tc['validation_message']}")
    return data

# Scenario 1: Valid Unweighted Graph Input
r1 = test_api(
    'Scenario 1: Valid Unweighted Graph Input',
    'Shortest Path in an Unweighted Graph\nInput:\nV E\nu v\nS D\nSample Input:\n4 4\n1 2\n2 3\n3 4\n1 4\n1 4',
    [{'id': 'TC_001_VALID', 'category': 'Basic', 'rule': '', 'input': '4 4\n1 2\n2 3\n3 4\n1 4\n1 4', 'expected': '1', 'explanation': ''}]
)
assert r1['valid_count'] == 1 and r1['test_cases'][0]['validation_status'] == 'VALID'

# Scenario 2: Invalid Weighted-Format Input for Unweighted Problem
r2 = test_api(
    'Scenario 2: Invalid Weighted-Format Input for Unweighted Problem',
    'Shortest Path in an Unweighted Graph\nInput:\nV E\nu v\nS D\nSample Input:\n4 4\n1 2\n2 3\n3 4\n1 4\n1 4',
    [{'id': 'TC_002_INVALID_WEIGHTED', 'category': 'Invalid', 'rule': '', 'input': '4 4\n1 2 10\n2 3 5\n3 4 2\n1 4 1\n1 4', 'expected': '', 'explanation': ''}]
)
assert r2['invalid_count'] == 1 and r2['test_cases'][0]['validation_status'] == 'INVALID_INPUT'

# Scenario 3: Valid Weighted Graph Input
r3 = test_api(
    'Scenario 3: Valid Weighted Graph Input',
    'Find Shortest Path in a Weighted Graph using Dijkstra.\nInput:\nV E\nu v w\nS D\nSample Input:\n4 4\n1 2 1\n2 3 2\n3 4 3\n1 4 10\n1 4',
    [{'id': 'TC_003_VALID_WEIGHTED', 'category': 'Basic', 'rule': '', 'input': '4 4\n1 2 1\n2 3 2\n3 4 3\n1 4 10\n1 4', 'expected': '6', 'explanation': ''}]
)
assert r3['valid_count'] == 1 and r3['test_cases'][0]['validation_status'] == 'VALID'

# Scenario 4: Valid Postfix Expressions
r4 = test_api(
    'Scenario 4: Valid Postfix Expressions',
    'Postfix Expression Evaluation in Reverse Polish Notation.\nSample Input:\n2 3 1 * + 9 -',
    [
        {'id': 'TC_004_RPN_1', 'category': 'Basic', 'rule': '', 'input': '2 3 1 * + 9 -', 'expected': '-4', 'explanation': ''},
        {'id': 'TC_004_RPN_2', 'category': 'Normal', 'rule': '', 'input': '4 13 5 / +', 'expected': '6', 'explanation': ''},
        {'id': 'TC_004_RPN_3', 'category': 'Boundary', 'rule': '', 'input': '42', 'expected': '42', 'explanation': ''}
    ]
)
assert r4['valid_count'] == 3 and all(tc['validation_status'] == 'VALID' for tc in r4['test_cases'])

# Scenario 5: Invalid Postfix Expressions (Dictionary words & malformed sequences)
r5 = test_api(
    'Scenario 5: Invalid Postfix Expressions',
    'Postfix Expression Evaluation in Reverse Polish Notation.\nSample Input:\n2 3 1 * + 9 -',
    [
        {'id': 'TC_005_WORDS', 'category': 'Invalid', 'rule': '', 'input': 'hello development a', 'expected': '', 'explanation': ''},
        {'id': 'TC_005_UNDERFLOW', 'category': 'Invalid', 'rule': '', 'input': '2 +', 'expected': '', 'explanation': ''},
        {'id': 'TC_005_LEFTOVER', 'category': 'Invalid', 'rule': '', 'input': '2 3 4 +', 'expected': '', 'explanation': ''}
    ]
)
assert r5['invalid_count'] == 3 and all(tc['validation_status'] == 'INVALID_INPUT' for tc in r5['test_cases'])

print('\nALL 5 API VALIDATION SCENARIOS CONFIRMED AND ASSERTED WITH ZERO REGRESSIONS!')
