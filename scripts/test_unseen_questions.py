import urllib.request
import json

questions = [
    {
        'lang': 'python',
        'title': 'Longest Common Prefix',
        'statement': '''Longest Common Prefix
Given an array of strings, find the longest common prefix string amongst them.
Input Format:
First line contains integer N.
Next N lines each contain a string.
Output Format:
Longest common prefix or NONE.
Sample Input:
3
flower
flow
flight
Sample Output:
fl'''
    },
    {
        'lang': 'javascript',
        'title': 'Valid Anagram Pair',
        'statement': '''Valid Anagram Pair
Given two space-separated strings S1 and S2, determine whether S2 is an anagram of S1.
Input Format:
A single line containing two space-separated strings S1 and S2.
Output Format:
YES if anagram, NO otherwise.
Sample Input:
listen silent
Sample Output:
YES'''
    },
    {
        'lang': 'typescript',
        'title': 'Merge Two Sorted Lists',
        'statement': '''Merge Two Sorted Lists
Given two sorted arrays of sizes N and M, merge them into one sorted sequence.
Input Format:
First line contains two integers N and M.
Second line contains N space-separated sorted integers.
Third line contains M space-separated sorted integers.
Output Format:
Space-separated merged sorted integers.
Sample Input:
3 3
1 3 5
2 4 6
Sample Output:
1 2 3 4 5 6'''
    },
    {
        'lang': 'sql',
        'title': 'Department Salary Summary',
        'statement': '''Department Salary Summary
Query table employees to find the maximum salary in Engineering.
Output Format:
Department and maximum salary.
Sample Output:
Engineering|95000'''
    },
    {
        'lang': 'c',
        'title': 'Reverse Words in Sentence',
        'statement': '''Reverse Words in Sentence
Given a line containing space-separated words, reverse each word.
Input Format:
A single line containing space-separated words.
Output Format:
Space-separated reversed words.
Sample Input:
hello world
Sample Output:
olleh dlrow'''
    },
    {
        'lang': 'cpp',
        'title': 'Maximum Subarray Sum',
        'statement': '''Maximum Subarray Sum
Given an array of N integers, find the contiguous subarray with largest sum.
Input Format:
First line contains integer N.
Second line contains N space-separated integers.
Output Format:
Maximum subarray sum integer.
Sample Input:
5
-2 1 -3 4 -1
Sample Output:
4'''
    },
    {
        'lang': 'java',
        'title': 'Fibonacci Number Iteration',
        'statement': '''Fibonacci Number Iteration
Compute the N-th Fibonacci number.
Input Format:
A single integer N.
Output Format:
Single integer Fibonacci number.
Sample Input:
7
Sample Output:
13'''
    }
]

print("=== Testing Unseen Questions Analysis & Generation ===")
for q in questions:
    req = urllib.request.Request(
        'http://127.0.0.1:8000/api/analyze',
        data=json.dumps({'title': q['title'], 'statement': q['statement'], 'language': q['lang']}).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))
    contract = res.get('contract_type')
    structure = res.get('input_structure')
    print(f"[{q['lang']}] {q['title']}: contract={contract}, structure={structure}")
    
    # Test generation
    gen_req = urllib.request.Request(
        'http://127.0.0.1:8000/api/generate',
        data=json.dumps({
            'title': q['title'],
            'statement': q['statement'],
            'language': q['lang'],
            'test_case_count': 5,
            'input_schema': res.get('input_schema')
        }).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    gen_res = json.loads(urllib.request.urlopen(gen_req).read().decode('utf-8'))
    cases = gen_res.get('test_cases', [])
    print(f"       Generated {len(cases)} cases. Case 1 input preview: {repr(cases[0]['input'][:35] if cases else 'NONE')}")
