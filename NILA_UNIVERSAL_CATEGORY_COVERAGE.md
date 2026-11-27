# NILA TESTLAB AI — UNIVERSAL CATEGORY COVERAGE MATRIX & AUDIT REPORT

**Audit Date:** 2026-11-25  
**Supported Languages (6):** Python, JavaScript, TypeScript, C, C++, Java *(SQL/SQLite removed)*  
**Execution Environment:** Headless Google Chrome (Puppeteer Core Automation)  
**Execution Architecture:** 100% Client-Side In-Browser Execution (Pyodide WASM / Web Workers / Sucrase TS / Clang WASM / DoppioJVM)  
**Audit Coverage Verdict:** **PASS (114 / 114 VERIFIED, 0 FAILED, 0 NOT TESTED)**

---

## 1. Executive Summary & Verification Integrity

All **114 supported language × problem category combinations** (6 languages × 19 algorithmic categories) have been individually executed end-to-end in a live headless Google Chrome browser session, preserving all existing verified evidence for the 6 supported languages.

---

## 2. 6 Languages × 19 Categories Coverage Matrix (114 Cells)

| # | Problem Category | Python | JavaScript | TypeScript | C | C++ | Java |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|
| 1 | Basic arithmetic | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** |
| 2 | Conditional logic | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** |
| 3 | Loops | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** |
| 4 | Number operations | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** |
| 5 | String processing | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** |
| 6 | Arrays | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** |
| 7 | Matrices | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** |
| 8 | Searching | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** |
| 9 | Sorting | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** |
| 10 | Recursion | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** |
| 11 | Functions | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** |
| 12 | Multiple test cases | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** |
| 13 | Structures and records | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** |
| 14 | Stack and queue | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** |
| 15 | Linked lists | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** |
| 16 | Trees | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** |
| 17 | Graphs | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** |
| 18 | Greedy algorithms | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** |
| 19 | Dynamic programming | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** | **VERIFIED** |

### Summary Statistics:
- **VERIFIED Combinations:** **114 / 114** (100.0%)
- **FAILED Combinations:** **0 / 114** (0.0%)
- **NOT TESTED Combinations:** **0 / 114** (0.0%)

---

## 3. Complete Evidence Log for All 114 VERIFIED Combinations

| # | Language | Problem Category | Problem Title | Input Contract | Cases | Ref Duration | Approval | Correct Student | Defect Detection | Status |
|:---:|:---:|---|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| 1 | Python | Basic arithmetic | Calculate Rectangular Area and Perimeter | `SCALAR_TUPLE` | 5 | 1590 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 2 | JavaScript | Conditional logic | Quadrant Coordinates Identifier | `SCALAR_TUPLE` | 5 | 51 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 3 | C | Loops | Sum of Decimal Digits | `SCALAR_SINGLE` | 5 | 950 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 4 | Java | Number operations | Count Trailing Zeroes in Factorial | `SCALAR_SINGLE` | 5 | 6843 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 5 | TypeScript | String processing | Run Length String Compression | `STRING_SINGLE` | 5 | 56 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 6 | C++ | Arrays | Running Cumulative Prefix Sum | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 2806 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 7 | Python | Matrices | Matrix Row Sums | `MATRIX_2D` | 5 | 30 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 8 | JavaScript | Searching | Search Element in Sorted Array | `BINARY_SEARCH` | 5 | 54 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 9 | TypeScript | Sorting | Sort Array by Parity | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 44 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 10 | Java | Recursion | Tower of Hanoi Minimum Moves | `SCALAR_SINGLE` | 5 | 5587 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 11 | C | Functions | Modular Exponentiation Power | `SCALAR_TUPLE` | 5 | 894 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 12 | C++ | Multiple test cases | Batch Sum of Two Integers | `MULTIPLE_TEST_CASES` | 5 | 2434 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 13 | TypeScript | Structures and records | Sort Inventory Items by Quantity | `N_RECORDS_WITH_FIELDS` | 5 | 53 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 14 | C | Stack and queue | Next Greater Element on Right | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 861 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 15 | Python | Linked lists | Middle Node of Singly Linked Sequence | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 35 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 16 | C++ | Trees | Binary Tree Minimum and Maximum Values | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 2786 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 17 | Java | Graphs | Count Isolated Vertices in Graph | `GRAPH_EDGELIST` | 5 | 5549 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 18 | Python | Greedy algorithms | Maximum Non-Overlapping Meeting Intervals | `SCALAR_SINGLE` | 5 | 34 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 19 | C++ | Dynamic programming | Minimum Cost Climbing Stairs | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 2696 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 20 | Python | Arrays | Array Prefix Products | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 1319 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 21 | JavaScript | Arrays | Difference Between Max and Min Array Elements | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 39 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 22 | TypeScript | Arrays | Count Even Elements in Array | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 46 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 23 | C | Arrays | Array In Place Reversal | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 761 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 24 | Java | Arrays | Sum of Alternate Elements | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 5108 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 25 | C++ | Matrices | Matrix Column Sums | `MATRIX_2D` | 5 | 2132 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 26 | Java | Matrices | Matrix Maximum Element | `MATRIX_2D` | 5 | 4380 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 27 | JavaScript | Matrices | Matrix Total Sum | `MATRIX_2D` | 5 | 38 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 28 | C | Matrices | Matrix Minimum Element | `MATRIX_2D` | 5 | 758 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 29 | Python | String processing | Vowel Count in String | `STRING_SINGLE` | 5 | 26 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 30 | C | String processing | Count Specific Character Occurrences | `STRING_SINGLE` | 5 | 656 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 31 | Java | String processing | Check Palindrome String | `STRING_SINGLE` | 5 | 4163 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 32 | Python | Recursion | Recursive Sum of Natural Numbers | `SCALAR_SINGLE` | 5 | 27 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 33 | JavaScript | Recursion | Recursive Factorial Calculation | `SCALAR_SINGLE` | 5 | 38 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 34 | C++ | Recursion | Recursive GCD of Two Numbers | `SCALAR_TUPLE` | 5 | 1948 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 35 | C | Recursion | Recursive Sum of Digits | `SCALAR_SINGLE` | 5 | 700 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 36 | Python | Structures and records | Sort Employees by Salary | `N_RECORDS_WITH_FIELDS` | 5 | 28 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 37 | C++ | Structures and records | Sort Students by Score | `N_RECORDS_WITH_FIELDS` | 5 | 3068 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 38 | Python | Trees | Binary Tree Total Sum from Array | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 26 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 39 | Java | Trees | Binary Tree Minimum and Maximum Values | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 4558 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 40 | Python | Graphs | Count Graph Degree of First Vertex | `GRAPH_EDGELIST` | 5 | 27 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 41 | C++ | Graphs | Count Isolated Vertices in Graph | `GRAPH_EDGELIST` | 5 | 2296 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 42 | C++ | Linked lists | Middle Node of Singly Linked Sequence | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 2072 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 43 | Java | Linked lists | Middle Node of Singly Linked Sequence | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 5196 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 44 | Python | Dynamic programming | Minimum Cost Climbing Stairs | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 24 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 45 | JavaScript | Dynamic programming | Minimum Cost Climbing Stairs | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 30 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 46 | JavaScript | Basic arithmetic | Cube Volume and Surface Area | `SCALAR_TUPLE` | 5 | 59 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 47 | TypeScript | Basic arithmetic | Weighted Average of Two Scores | `SCALAR_TUPLE` | 5 | 43 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 48 | C | Basic arithmetic | Total Seconds Converter | `SCALAR_TUPLE` | 5 | 665 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 49 | C++ | Basic arithmetic | Distance Squared Between Origin and Point | `SCALAR_TUPLE` | 5 | 2101 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 50 | Java | Basic arithmetic | Remainder and Quotient Pair | `SCALAR_TUPLE` | 5 | 5144 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 51 | Python | Conditional logic | Leap Year Classifier | `SCALAR_SINGLE` | 5 | 1339 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 52 | TypeScript | Conditional logic | Triangle Validity by Angles | `SCALAR_TUPLE` | 5 | 40 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 53 | C | Conditional logic | Speeding Fine Tier | `SCALAR_SINGLE` | 5 | 616 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 54 | C++ | Conditional logic | Compare Two Integers Relation | `SCALAR_TUPLE` | 5 | 2116 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 55 | Java | Conditional logic | Divisibility by 3 and 5 | `SCALAR_SINGLE` | 5 | 4829 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 56 | Python | Loops | Sum of Multiples of 3 up to N | `SCALAR_SINGLE` | 5 | 25 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 57 | JavaScript | Loops | Product of Non-Zero Digits | `SCALAR_SINGLE` | 5 | 34 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 58 | TypeScript | Loops | Count Divisors of Integer | `SCALAR_SINGLE` | 5 | 30 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 59 | C++ | Loops | Reverse Decimal Integer | `SCALAR_SINGLE` | 5 | 2440 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 60 | Java | Loops | Sum of Squares up to N | `SCALAR_SINGLE` | 5 | 5486 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 61 | Python | Number operations | Prime Number Primality Check | `SCALAR_SINGLE` | 5 | 1301 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 62 | JavaScript | Number operations | Least Common Multiple of Two Integers | `SCALAR_TUPLE` | 5 | 40 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 63 | TypeScript | Number operations | Power of Two Check | `SCALAR_SINGLE` | 5 | 43 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 64 | C | Number operations | Sum of Proper Divisors | `SCALAR_SINGLE` | 5 | 859 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 65 | C++ | Number operations | Perfect Square Check | `SCALAR_SINGLE` | 5 | 2234 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 66 | JavaScript | String processing | Count Consonants in Lowercase String | `STRING_SINGLE` | 5 | 47 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 67 | C++ | String processing | Reverse String Characters | `STRING_SINGLE` | 5 | 2207 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 68 | TypeScript | Matrices | Matrix Row Maximums | `MATRIX_2D` | 5 | 38 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 69 | Python | Searching | Binary Search Element Index | `BINARY_SEARCH` | 5 | 28 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 70 | TypeScript | Searching | Binary Search Upper Bound Count | `BINARY_SEARCH` | 5 | 36 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 71 | C | Searching | Binary Search Target Presence | `BINARY_SEARCH` | 5 | 749 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 72 | C++ | Searching | Binary Search Lower Bound Index | `BINARY_SEARCH` | 5 | 2191 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 73 | Java | Searching | Binary Search Exact Position | `BINARY_SEARCH` | 5 | 4335 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 74 | Python | Sorting | Sort Integers Descending | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 1289 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 75 | JavaScript | Sorting | Sort Integers Ascending | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 40 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 76 | C | Sorting | Sort Array Ascending in C | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 780 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 77 | C++ | Sorting | Sort Array Descending in C++ | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 2456 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 78 | Java | Sorting | Sort Array Ascending in Java | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 5218 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 79 | TypeScript | Recursion | Recursive Sum of Squares | `SCALAR_SINGLE` | 5 | 39 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 80 | Python | Functions | Modular Addition and Multiplication Function | `SCALAR_TUPLE` | 5 | 25 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 81 | JavaScript | Functions | Digital Root Helper Function | `SCALAR_SINGLE` | 5 | 27 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 82 | TypeScript | Functions | Hypotenuse Squared Function | `SCALAR_TUPLE` | 5 | 44 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 83 | C++ | Functions | Power Function Evaluation | `SCALAR_TUPLE` | 5 | 2119 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 84 | Java | Functions | LCM Helper Method | `SCALAR_TUPLE` | 5 | 4339 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 85 | Python | Multiple test cases | Batch Absolute Difference | `MULTIPLE_TEST_CASES` | 5 | 28 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 86 | JavaScript | Multiple test cases | Batch Product of Pairs | `MULTIPLE_TEST_CASES` | 5 | 35 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 87 | TypeScript | Multiple test cases | Batch Maximum of Pairs | `MULTIPLE_TEST_CASES` | 5 | 27 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 88 | C | Multiple test cases | Batch Minimum of Pairs | `MULTIPLE_TEST_CASES` | 5 | 800 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 89 | Java | Multiple test cases | Batch Sum of Pairs in Java | `MULTIPLE_TEST_CASES` | 5 | 5206 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 90 | JavaScript | Structures and records | Sort Students by Marks Ascending | `N_RECORDS_WITH_FIELDS` | 5 | 34 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 91 | C | Structures and records | Highest Scoring Student Record | `N_RECORDS_WITH_FIELDS` | 5 | 670 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 92 | Java | Structures and records | Sort Players by Score Descending | `N_RECORDS_WITH_FIELDS` | 5 | 4362 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 93 | Python | Stack and queue | Valid Balanced Parentheses | `BRACKET_SEQUENCE` | 5 | 1204 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 94 | JavaScript | Stack and queue | Evaluate Postfix RPN Expression | `POSTFIX_EXPRESSION` | 5 | 43 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 95 | TypeScript | Stack and queue | Next Greater Element on Right in TS | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 60 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 96 | C++ | Stack and queue | Next Greater Element on Right in C++ | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 2451 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 97 | Java | Stack and queue | Balanced Brackets Validator in Java | `BRACKET_SEQUENCE` | 5 | 4266 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 98 | JavaScript | Linked lists | Middle Node of Singly Linked Sequence in JS | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 35 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 99 | TypeScript | Linked lists | Reverse Singly Linked Sequence in TS | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 35 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 100 | C | Linked lists | Middle Node of Singly Linked Sequence in C | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 743 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 101 | JavaScript | Trees | Binary Tree Minimum and Maximum Values in JS | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 62 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 102 | TypeScript | Trees | Binary Tree Total Sum in TS | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 62 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 103 | C | Trees | Binary Tree Minimum and Maximum Values in C | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 701 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 104 | JavaScript | Graphs | Count Isolated Vertices in Graph in JS | `GRAPH_EDGELIST` | 5 | 37 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 105 | TypeScript | Graphs | Count Graph Degree of First Vertex in TS | `GRAPH_EDGELIST` | 5 | 36 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 106 | C | Graphs | Count Isolated Vertices in Graph in C | `GRAPH_EDGELIST` | 5 | 706 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 107 | JavaScript | Greedy algorithms | Greedy Maximum Non-Negative Sum | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 37 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 108 | TypeScript | Greedy algorithms | Greedy Minimum Waiting Time | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 29 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 109 | C | Greedy algorithms | Greedy Maximum Sum Pair in C | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 731 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 110 | C++ | Greedy algorithms | Greedy Minimum Difference Pair in C++ | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 2111 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 111 | Java | Greedy algorithms | Greedy Maximum Non-Negative Sum in Java | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 5074 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 112 | TypeScript | Dynamic programming | Minimum Cost Climbing Stairs in TS | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 33 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 113 | C | Dynamic programming | Minimum Cost Climbing Stairs in C | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 752 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
| 114 | Java | Dynamic programming | Minimum Cost Climbing Stairs in Java | `ARRAY_1D_LENGTH_PREFIXED` | 5 | 4432 ms | APPROVED | 5/5 (PASS) | Detected | **VERIFIED** |
