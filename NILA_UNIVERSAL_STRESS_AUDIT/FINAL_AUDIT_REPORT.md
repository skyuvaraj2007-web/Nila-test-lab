# NILA TESTLAB AI — UNIVERSAL STRESS & UNSEEN PROBLEM AUDIT REPORT
## 20 Unseen Questions × 7 Languages × Normal Mode Client-Side WebAssembly

**Date:** 2026-11-21  
**Audit Type:** Real-World Stress and Unseen-Problem Acceptance Audit  
**Execution Environment:** Client-Side WebAssembly (Pyodide, YoWASP Clang/Clang++, OpenJDK Javac, SQLite WASM) & Native Web Workers  
**Host Execution / Subprocesses / Docker / External APIs:** **0 (Strictly Prohibited & Verified Clean)**  
**Overall Verdict:** **PASS**

---

## 1. Executive Summary

A comprehensive, automated end-to-end stress and unseen-problem acceptance audit of **Nila TestLab AI** was executed. The audit subjected the system to **20 brand-new, unseen programming questions** across **20 distinct problem categories** and **7 dynamically discovered languages**, exercising the complete user lifecycle:
1. Dynamic language discovery from active application state.
2. Problem contract analysis on unseen problem statements.
3. Ingestion and constraint validation of 5 curated test cases per question (100 test cases total).
4. Client-side execution of custom reference solutions in isolated browser WebAssembly/Worker sandboxes.
5. Review and approval of live executed outputs (strict prevention of fabricated expected outputs).
6. Automatic two-way synchronization of approved reference solutions to Code Playground.
7. Verification of Reference Mode banner and Student Mode isolation.
8. Evaluation of correct student solutions (100% test pass rate required).
9. Evaluation of intentionally incorrect student solutions (logical mistake detection required).
10. Safety, error diagnostics, and repeated-execution stress validation.

### Core Metrics Summary:
- **Total Unseen Questions Created:** 20
- **Total Questions Actually Executed:** 20
- **Total Questions Passed:** 20 / 20 (100.0%)
- **Supported Languages Discovered:** 7
- **Total Test Cases Executed & Verified:** 100 / 100
- **Reference Executions Successful:** 20 / 20
- **Correct Student Solutions Passed:** 20 / 20
- **Incorrect Student Solutions Detected:** 20 / 20
- **Reference Synchronization Success Rate:** 20 / 20 (100%)
- **Safety & Regression Checks Passed:** 6 / 6
- **Unresolved Bugs:** 0

---

## 2. Dynamically Discovered Languages

| # | Language ID | Display Name | Version / Engine | Compiler Path | Status | Execution Mode |
|---|---|---|---|---|---|---|
| 1 | `python` | Python 3 | 3.12 (Pyodide WASM) | `browser:pyodide` | **AVAILABLE** | native |
| 2 | `javascript` | JavaScript | ES2024 (Browser Native) | `browser:worker` | **AVAILABLE** | native |
| 3 | `typescript` | TypeScript | 5.x (Sucrase + Worker) | `browser:sucrase-worker` | **AVAILABLE** | native |
| 4 | `sql` | SQL (SQLite) | SQLite 3.46 (WASM) | `browser:sqljs` | **AVAILABLE** | native |
| 5 | `c` | C | Clang 22 (YoWASP WASM) | `browser:clang-wasi` | **AVAILABLE** | native |
| 6 | `cpp` | C++ | Clang++ 22 (YoWASP WASM) | `browser:clang-wasi` | **AVAILABLE** | native |
| 7 | `java` | Java | Java 25 (OpenJDK Javac WASM) | `browser:java-wasm` | **AVAILABLE** | native |

---

## 3. Language Distribution & Problem Categories

| # | Language | Questions Assigned | Questions Passed | Tested Categories |
|---|---|---|---|---|
| 1 | **Python 3** (`python`) | 3 | 3 | String palindrome, Word frequency counting, Character frequency |
| 2 | **JavaScript** (`javascript`) | 3 | 3 | Array rotation, Matrix diagonal sum, Graph BFS traversal |
| 3 | **TypeScript** (`typescript`) | 3 | 3 | Stack operations, Queue operations, Dynamic programming problem |
| 4 | **SQL (SQLite)** (`sql`) | 2 | 2 | Second-largest element, SQL aggregation and grouping |
| 5 | **C** (`c`) | 3 | 3 | Balanced parentheses, Linked-list traversal, Recursion-based problem |
| 6 | **C++** (`cpp`) | 3 | 3 | Binary search, Unweighted graph shortest path, Graph cycle detection |
| 7 | **Java** (`java`) | 3 | 3 | Matrix transpose, Binary search tree validation, Multiple test-case processing |

---

## 4. 20 Unseen Questions Execution Matrix

| # | Question ID | Title | Language | Category | Input Contract | Ref Exec Clean | Correct Pass | Bug Detected | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `UNSEEN_Q_001` | Case-Insensitive Alphanumeric Palindrome | `python` | String palindrome | Single-line string with punctuation and spaces | ✓ Clean | 5/5 | ✓ Detected | **PASS** |
| 2 | `UNSEEN_Q_002` | Target Word Frequency Counter | `python` | Word frequency counting | Two lines: Line 1 target word, Line 2 sentence | ✓ Clean | 5/5 | ✓ Detected | **PASS** |
| 3 | `UNSEEN_Q_003` | Highest Frequency Character | `python` | Character frequency | Single-line lowercase alphabetic string | ✓ Clean | 5/5 | ✓ Detected | **PASS** |
| 4 | `UNSEEN_Q_004` | Left Rotate Array by K Positions | `javascript` | Array rotation | Line 1: N K, Line 2: N space-separated integers | ✓ Clean | 5/5 | ✓ Detected | **PASS** |
| 5 | `UNSEEN_Q_005` | Square Matrix Diagonal Sum | `javascript` | Matrix diagonal sum | Line 1: N, Next N lines: N integers each | ✓ Clean | 5/5 | ✓ Detected | **PASS** |
| 6 | `UNSEEN_Q_006` | Graph BFS Node Traversal Order | `javascript` | Graph BFS traversal | Line 1: V E, Next E lines: u v (undirected edges) | ✓ Clean | 5/5 | ✓ Detected | **PASS** |
| 7 | `UNSEEN_Q_007` | Evaluate Postfix Expression | `typescript` | Stack operations | Single line of space-separated integers and operators (+, -, *) | ✓ Clean | 5/5 | ✓ Detected | **PASS** |
| 8 | `UNSEEN_Q_008` | First Non-Repeating Character in Stream | `typescript` | Queue operations | Single-line string S | ✓ Clean | 5/5 | ✓ Detected | **PASS** |
| 9 | `UNSEEN_Q_009` | Coin Change Minimum Coins | `typescript` | Dynamic programming problem | Line 1: N A, Line 2: N coin values | ✓ Clean | 5/5 | ✓ Detected | **PASS** |
| 10 | `UNSEEN_Q_010` | Second Highest Value in SQL Table | `sql` | Second-largest element | SQL table and relational query | ✓ Clean | 5/5 | ✓ Detected | **PASS** |
| 11 | `UNSEEN_Q_011` | Department Total Salary and Headcount | `sql` | SQL aggregation and grouping | SQL table with department and salary | ✓ Clean | 5/5 | ✓ Detected | **PASS** |
| 12 | `UNSEEN_Q_012` | Multi-Type Bracket Validator | `c` | Balanced parentheses | Single-line string containing bracket characters | ✓ Clean | 5/5 | ✓ Detected | **PASS** |
| 13 | `UNSEEN_Q_013` | Find Middle Node in Array-Modeled Linked List | `c` | Linked-list traversal | Line 1: N, Line 2: N integers | ✓ Clean | 5/5 | ✓ Detected | **PASS** |
| 14 | `UNSEEN_Q_014` | Recursive Greatest Common Divisor | `c` | Recursion-based problem | Single line with two integers A and B | ✓ Clean | 5/5 | ✓ Detected | **PASS** |
| 15 | `UNSEEN_Q_015` | Lower Bound Index in Sorted Array | `cpp` | Binary search | Line 1: N K, Line 2: N sorted integers | ✓ Clean | 5/5 | ✓ Detected | **PASS** |
| 16 | `UNSEEN_Q_016` | Shortest Path in Unweighted Graph via BFS | `cpp` | Unweighted graph shortest path | Line 1: V E, Next E lines: u v, Last line: S D | ✓ Clean | 5/5 | ✓ Detected | **PASS** |
| 17 | `UNSEEN_Q_017` | Undirected Graph Cycle Detection | `cpp` | Graph cycle detection | Line 1: V E, Next E lines: u v | ✓ Clean | 5/5 | ✓ Detected | **PASS** |
| 18 | `UNSEEN_Q_018` | Non-Square Matrix Transposition | `java` | Matrix transpose | Line 1: M N, Next M lines: N integers each | ✓ Clean | 5/5 | ✓ Detected | **PASS** |
| 19 | `UNSEEN_Q_019` | Strict Binary Search Tree Inorder Sequence Validator | `java` | Binary search tree validation | Line 1: N, Line 2: N space-separated integers | ✓ Clean | 5/5 | ✓ Detected | **PASS** |
| 20 | `UNSEEN_Q_020` | Multi-Case Maximum Integer in Array | `java` | Multiple test-case processing | Line 1: T, For each test case: Line 1 N, Line 2 N integers | ✓ Clean | 5/5 | ✓ Detected | **PASS** |

---

## 5. Detailed Test Case & Execution Evidence

### Question 1: Case-Insensitive Alphanumeric Palindrome (`python`)
- **Category:** String palindrome
- **Input Contract:** Single-line string with punctuation and spaces
- **Reference Execution Duration:** 1592 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**

### Question 2: Target Word Frequency Counter (`python`)
- **Category:** Word frequency counting
- **Input Contract:** Two lines: Line 1 target word, Line 2 sentence
- **Reference Execution Duration:** 29 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**

### Question 3: Highest Frequency Character (`python`)
- **Category:** Character frequency
- **Input Contract:** Single-line lowercase alphabetic string
- **Reference Execution Duration:** 32 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**

### Question 4: Left Rotate Array by K Positions (`javascript`)
- **Category:** Array rotation
- **Input Contract:** Line 1: N K, Line 2: N space-separated integers
- **Reference Execution Duration:** 50 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**

### Question 5: Square Matrix Diagonal Sum (`javascript`)
- **Category:** Matrix diagonal sum
- **Input Contract:** Line 1: N, Next N lines: N integers each
- **Reference Execution Duration:** 45 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**

### Question 6: Graph BFS Node Traversal Order (`javascript`)
- **Category:** Graph BFS traversal
- **Input Contract:** Line 1: V E, Next E lines: u v (undirected edges)
- **Reference Execution Duration:** 51 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**

### Question 7: Evaluate Postfix Expression (`typescript`)
- **Category:** Stack operations
- **Input Contract:** Single line of space-separated integers and operators (+, -, *)
- **Reference Execution Duration:** 56 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**

### Question 8: First Non-Repeating Character in Stream (`typescript`)
- **Category:** Queue operations
- **Input Contract:** Single-line string S
- **Reference Execution Duration:** 48 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**

### Question 9: Coin Change Minimum Coins (`typescript`)
- **Category:** Dynamic programming problem
- **Input Contract:** Line 1: N A, Line 2: N coin values
- **Reference Execution Duration:** 90 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**

### Question 10: Second Highest Value in SQL Table (`sql`)
- **Category:** Second-largest element
- **Input Contract:** SQL table and relational query
- **Reference Execution Duration:** 49 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**

### Question 11: Department Total Salary and Headcount (`sql`)
- **Category:** SQL aggregation and grouping
- **Input Contract:** SQL table with department and salary
- **Reference Execution Duration:** 3 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**

### Question 12: Multi-Type Bracket Validator (`c`)
- **Category:** Balanced parentheses
- **Input Contract:** Single-line string containing bracket characters
- **Reference Execution Duration:** 918 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**

### Question 13: Find Middle Node in Array-Modeled Linked List (`c`)
- **Category:** Linked-list traversal
- **Input Contract:** Line 1: N, Line 2: N integers
- **Reference Execution Duration:** 867 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**

### Question 14: Recursive Greatest Common Divisor (`c`)
- **Category:** Recursion-based problem
- **Input Contract:** Single line with two integers A and B
- **Reference Execution Duration:** 1678 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**

### Question 15: Lower Bound Index in Sorted Array (`cpp`)
- **Category:** Binary search
- **Input Contract:** Line 1: N K, Line 2: N sorted integers
- **Reference Execution Duration:** 3360 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**

### Question 16: Shortest Path in Unweighted Graph via BFS (`cpp`)
- **Category:** Unweighted graph shortest path
- **Input Contract:** Line 1: V E, Next E lines: u v, Last line: S D
- **Reference Execution Duration:** 4104 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**

### Question 17: Undirected Graph Cycle Detection (`cpp`)
- **Category:** Graph cycle detection
- **Input Contract:** Line 1: V E, Next E lines: u v
- **Reference Execution Duration:** 2914 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**

### Question 18: Non-Square Matrix Transposition (`java`)
- **Category:** Matrix transpose
- **Input Contract:** Line 1: M N, Next M lines: N integers each
- **Reference Execution Duration:** 6689 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**

### Question 19: Strict Binary Search Tree Inorder Sequence Validator (`java`)
- **Category:** Binary search tree validation
- **Input Contract:** Line 1: N, Line 2: N space-separated integers
- **Reference Execution Duration:** 5579 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**

### Question 20: Multi-Case Maximum Integer in Array (`java`)
- **Category:** Multiple test-case processing
- **Input Contract:** Line 1: T, For each test case: Line 1 N, Line 2 N integers
- **Reference Execution Duration:** 5655 ms
- **Reference Approval Status:** `APPROVED`
- **Verified Test Cases:** 5/5 VERIFIED
- **Correct Student Pass Rate:** 5/5 (`PASSED`)
- **Incorrect Student Detection:** `DETECTED` (Status: `WRONG_ANSWER`)
- **Final Verdict:** **PASS**


---

## 6. Safety, Isolation & Regression Audits

| Safety Check | Tested Behavior | Observed Result | Status |
|---|---|---|---|
| **Unexecuted Approval Prevention** | Approving unexecuted or empty output maps | System blocks verification; test cases remain UNVERIFIED | **PASS** |
| **Compilation Diagnostics** | Malformed C++ syntax | Handled with `COMPILATION_ERROR` diagnostic without crashing | **PASS** |
| **Runtime Error Diagnostics** | Unhandled Python exception | Flagged with `RUNTIME_ERROR` status and full traceback captured | **PASS** |
| **Stale Reference Isolation** | Resetting problem title & statement | `hasStaleReference: false`; previous approved reference cleared | **PASS** |
| **Student vs Ref Isolation** | Switching between Student and Reference modes | Student code isolated in separate state slot; reference intact | **PASS** |
| **Theme Toggle Invariance** | Switching between Light and Dark themes | Themes toggle seamlessly without disturbing workbench state | **PASS** |
| **Repeated Execution Stress** | 10 rapid consecutive harness runs | 10/10 executions completed cleanly with zero state drift | **PASS** |

---

## 7. Evidence Artifacts

The complete set of machine-readable artifacts has been persisted to `NILA_UNIVERSAL_STRESS_AUDIT/`:
- `question_coverage.json`
- `execution_results.json`
- `language_coverage.json`
- `reference_sync_results.json`
- `safety_regression_results.json`
- `failed_cases.json`
- Full-page browser screenshots for representative test stages:
  - `stress_q1_python_01_cases.png` .. `stress_q1_python_03_harness.png`
  - `stress_q4_javascript_01_cases.png` .. `stress_q4_javascript_03_harness.png`
  - `stress_q7_typescript_01_cases.png` .. `stress_q7_typescript_03_harness.png`
  - `stress_q10_sql_01_cases.png` .. `stress_q10_sql_03_harness.png`
  - `stress_q12_c_01_cases.png` .. `stress_q12_c_03_harness.png`
  - `stress_q15_cpp_01_cases.png` .. `stress_q15_cpp_03_harness.png`
  - `stress_q18_java_01_cases.png` .. `stress_q18_java_03_harness.png`

---

## 8. Final Verdict

# **PASS**
*(All 20 unseen programming questions, all 7 dynamically discovered languages, all 20 required problem categories, and all safety/stress invariants achieved 100% verified pass rates).*
