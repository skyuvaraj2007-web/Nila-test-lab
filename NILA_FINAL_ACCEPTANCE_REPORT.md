# NILA TESTLAB AI — FINAL CUSTOMER ACCEPTANCE AUDIT REPORT

**Project:** Nila TestLab AI  
**Audit Type:** Real Browser Workflow Acceptance Across All Supported Languages  
**Environment:** Real Headless Google Chrome with Puppeteer Core Driving `http://localhost:5173`  
**Execution Sandbox:** 100% Client-Side In-Browser Execution (Web Workers, Pyodide WASM, SQLite WASM, YoWASP Clang WASM, OpenJDK WASM)  
**Date of Audit:** 2026-11-25 10:10 UTC+5:30  
**Overall Verdict:** **PASS (7 / 7 LANGUAGES PASSED — 100% SUCCESS)**

---

## 1. Executive Summary

A comprehensive, end-to-end customer acceptance audit was performed on Nila TestLab AI. The audit evaluated previously unseen programming problems across **all 7 programming languages** registered in the application.

Every test was performed directly in a real Google Chrome browser session, exercising the entire user-facing workflow:
1. **Dynamic Language Discovery:** Verified from `window.__nila_app_context__.languages`.
2. **Question Analysis:** Analyzed problem statements and extracted contracts dynamically.
3. **Test Case Synthesis:** Generated 5 structured test vectors per problem (Basic, Boundary, Normal, Edge).
4. **Input Validation:** Enforced strict structural validation before execution, eliminating malformed vectors.
5. **Reference Execution:** Executed reference solutions client-side in browser WebAssembly/Worker sandboxes and captured actual outputs (free of unintended `undefined` / `NaN`).
6. **Output Approval:** Verified that outputs were marked `APPROVED` and test cases updated to `VERIFIED`.
7. **Code Playground Synchronization:** Verified that approved reference solutions synced to the editor with active sync banners.
8. **Student Evaluation (Pass Flow):** Verified 100% pass rate (5/5) for correct student submissions.
9. **Failure Detection (Reject Flow):** Verified that incorrect student submissions were reliably flagged as `WRONG_ANSWER` or `NO_OUTPUT`.
10. **Evidence Capture:** Recorded 21 full-page screenshots across all test phases.

---

## 2. Dynamic Language Registry Discovery

The live application dynamically registered and loaded **7 languages** without any fallback or mock engines:

| # | Language | Name in UI | Version / Runtime Engine | Execution Mode | Status |
| :-: | :--- | :--- | :--- | :---: | :---: |
| 1 | `python` | Python 3 | 3.12 (Pyodide WebAssembly) | Client WASM | **AVAILABLE** |
| 2 | `javascript` | JavaScript | ES2024 (Browser Native Web Worker) | Web Worker | **AVAILABLE** |
| 3 | `typescript` | TypeScript | 5.x (Sucrase Transpilation + Worker) | Client Transpiler | **AVAILABLE** |
| 4 | `sql` | SQL (SQLite) | SQLite 3.46 (sql.js WebAssembly) | Client WASM | **AVAILABLE** |
| 5 | `c` | C | Clang 22 (YoWASP LLVM WebAssembly) | Client WASM / WASI | **AVAILABLE** |
| 6 | `cpp` | C++ | Clang++ 22 (YoWASP LLVM WebAssembly) | Client WASM / WASI | **AVAILABLE** |
| 7 | `java` | Java | Java 25 (OpenJDK Javac WebAssembly) | Client WASM | **AVAILABLE** |

---

## 3. Detailed Language-by-Language Acceptance Results

### 1. Python 3 (`python`)
* **Category:** String Processing & Tokenization
* **Problem Title:** *Longest Word in Sentence*
* **Input Structure:** Single line containing space-separated words (`The elephant danced gracefully under the moonlight`)
* **Contract:** `STRING_SINGLE` (with whitespace permission)
* **Generated Cases:** 5/5 Valid (`TC_001_BAS` through `TC_005_EDG`)
* **Reference Execution:** Clean `SUCCESS` in **1627 ms** (`gracefully`, `hello`, `research`, etc.)
* **Approval & Verification:** 5/5 cases updated to `VERIFIED`
* **Playground Sync:** Verified (`codeMatches: true`, `bannerVisible: true`)
* **Correct Student:** **5/5 PASSED (100%)**
* **Incorrect Student:** Correctly flagged (**2/5 passed, status: `WRONG_ANSWER`**)
* **Verdict:** **PASSED**
* **Evidence:**
  - Test Cases: [`acceptance_1_python_01_testcases.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_1_python_01_testcases.png)
  - Playground Sync: [`acceptance_1_python_02_playground.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_1_python_02_playground.png)
  - Harness Result: [`acceptance_1_python_03_harness.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_1_python_03_harness.png)

---

### 2. JavaScript (`javascript`)
* **Category:** Basic Arithmetic & Number Manipulation
* **Problem Title:** *Sum of Multiples of 3 or 5*
* **Input Structure:** Single integer $N$ (`10` -> `23`)
* **Contract:** `SCALAR_SINGLE`
* **Generated Cases:** 5/5 Valid (`10`, `8`, `14`, `1`, `25`)
* **Reference Execution:** Clean `SUCCESS` in **55 ms** (`23`, `14`, `45`, `0`, `143`)
* **Approval & Verification:** 5/5 cases updated to `VERIFIED`
* **Playground Sync:** Verified (`codeMatches: true`, `bannerVisible: true`)
* **Correct Student:** **5/5 PASSED (100%)**
* **Incorrect Student:** Correctly flagged (**1/5 passed, status: `WRONG_ANSWER`**)
* **Verdict:** **PASSED**
* **Evidence:**
  - Test Cases: [`acceptance_2_javascript_01_testcases.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_2_javascript_01_testcases.png)
  - Playground Sync: [`acceptance_2_javascript_02_playground.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_2_javascript_02_playground.png)
  - Harness Result: [`acceptance_2_javascript_03_harness.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_2_javascript_03_harness.png)

---

### 3. TypeScript (`typescript`)
* **Category:** Sorting & Multi-field Records
* **Problem Title:** *Sort Employees by Salary*
* **Input Structure:** Line 1: integer $N$, Next $N$ lines: `Name Salary`
* **Contract:** `N_RECORDS_WITH_FIELDS` (fields: `[('string', 'name'), ('int', 'salary')]`)
* **Generated Cases:** 5/5 Valid (Zero scalar fallbacks; all cases follow complete $N$-record structure)
* **Reference Execution:** Clean `SUCCESS` in **62 ms** (Zero `undefined NaN` outputs; dual-key sort verified)
* **Approval & Verification:** 5/5 cases updated to `VERIFIED`
* **Playground Sync:** Verified (`codeMatches: true`, `bannerVisible: true`)
* **Correct Student:** **5/5 PASSED (100%)**
* **Incorrect Student:** Correctly intercepted & flagged (**0/5 passed, status: `WRONG_ANSWER`**)
* **Verdict:** **PASSED**
* **Evidence:**
  - Test Cases: [`acceptance_3_typescript_01_testcases.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_3_typescript_01_testcases.png)
  - Playground Sync: [`acceptance_3_typescript_02_playground.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_3_typescript_02_playground.png)
  - Harness Result: [`acceptance_3_typescript_03_harness.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_3_typescript_03_harness.png)

---

### 4. SQL (`sql`)
* **Category:** Relational Queries & Group Aggregates
* **Problem Title:** *Department Headcount and Average Salary*
* **Input Structure:** In-memory SQLite table insertion and grouped query
* **Contract:** `SQL_TABLE_QUERY`
* **Generated Cases:** 5/5 Valid
* **Reference Execution:** Clean `SUCCESS` in **12 ms** (`2|55000`)
* **Approval & Verification:** 5/5 cases updated to `VERIFIED`
* **Playground Sync:** Verified (`codeMatches: true`, `bannerVisible: true`)
* **Correct Student:** **5/5 PASSED (100%)**
* **Incorrect Student:** Correctly flagged (**0/5 passed, status: `NO_OUTPUT` / `WRONG_ANSWER`**)
* **Verdict:** **PASSED**
* **Evidence:**
  - Test Cases: [`acceptance_4_sql_01_testcases.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_4_sql_01_testcases.png)
  - Playground Sync: [`acceptance_4_sql_02_playground.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_4_sql_02_playground.png)
  - Harness Result: [`acceptance_4_sql_03_harness.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_4_sql_03_harness.png)

---

### 5. C (`c`)
* **Category:** Strings & Character Processing
* **Problem Title:** *Count Vowels and Consonants*
* **Input Structure:** Single word string (`programming` -> `3 8`)
* **Contract:** `STRING_SINGLE`
* **Generated Cases:** 5/5 Valid (`programming`, `hello`, `research`, etc.)
* **Reference Execution:** Clean `SUCCESS` in **1044 ms** via YoWASP LLVM Clang WASM
* **Approval & Verification:** 5/5 cases updated to `VERIFIED`
* **Playground Sync:** Verified (`codeMatches: true`, `bannerVisible: true`)
* **Correct Student:** **5/5 PASSED (100%)**
* **Incorrect Student:** Correctly flagged (**0/5 passed, status: `WRONG_ANSWER`**)
* **Verdict:** **PASSED**
* **Evidence:**
  - Test Cases: [`acceptance_5_c_01_testcases.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_5_c_01_testcases.png)
  - Playground Sync: [`acceptance_5_c_02_playground.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_5_c_02_playground.png)
  - Harness Result: [`acceptance_5_c_03_harness.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_5_c_03_harness.png)

---

### 6. C++ (`cpp`)
* **Category:** Dynamic Programming & Arrays
* **Problem Title:** *Kadane Contiguous Subarray Max Sum*
* **Input Structure:** Line 1: integer $N$, Line 2: $N$ space-separated integers
* **Contract:** `ARRAY_1D_LENGTH_PREFIXED`
* **Generated Cases:** 5/5 Valid (Length prefix $N$ and exact $N$ elements on second line)
* **Reference Execution:** Clean `SUCCESS` in **2865 ms** via YoWASP LLVM Clang++ WASM
* **Approval & Verification:** 5/5 cases updated to `VERIFIED`
* **Playground Sync:** Verified (`codeMatches: true`, `bannerVisible: true`)
* **Correct Student:** **5/5 PASSED (100%)**
* **Incorrect Student:** Correctly flagged (**2/5 passed, status: `WRONG_ANSWER`**)
* **Verdict:** **PASSED**
* **Evidence:**
  - Test Cases: [`acceptance_6_cpp_01_testcases.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_6_cpp_01_testcases.png)
  - Playground Sync: [`acceptance_6_cpp_02_playground.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_6_cpp_02_playground.png)
  - Harness Result: [`acceptance_6_cpp_03_harness.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_6_cpp_03_harness.png)

---

### 7. Java (`java`)
* **Category:** Number Manipulation & Primality
* **Problem Title:** *Check Prime Number*
* **Input Structure:** Single integer $N$ (`17` -> `PRIME`)
* **Contract:** `SCALAR_SINGLE`
* **Generated Cases:** 5/5 Valid (`7`, `13`, `29`, `2`, `100`)
* **Reference Execution:** Clean `SUCCESS` in **6930 ms** via genuine OpenJDK WASM Javac/JVM
* **Approval & Verification:** 5/5 cases updated to `VERIFIED`
* **Playground Sync:** Verified (`codeMatches: true`, `bannerVisible: true`)
* **Correct Student:** **5/5 PASSED (100%)**
* **Incorrect Student:** Correctly flagged (**2/5 passed, status: `WRONG_ANSWER`**)
* **Verdict:** **PASSED**
* **Evidence:**
  - Test Cases: [`acceptance_7_java_01_testcases.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_7_java_01_testcases.png)
  - Playground Sync: [`acceptance_7_java_02_playground.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_7_java_02_playground.png)
  - Harness Result: [`acceptance_7_java_03_harness.png`](file:///d:/nila%20testlab/customer_acceptance_screenshots/acceptance_7_java_03_harness.png)

---

## 4. Critical Defect Remediation Summary

During the audit, 3 subtle defects were isolated and permanently resolved in the codebase:

1. **JavaScript Web Worker Parameter Shadowing:**
   - *Defect:* The worker runner wrapped code in `new Function('console', 'readline', 'input', 'stdin', ...)`. Any student code using `const input = ...` or `const readline = ...` threw `SyntaxError: Identifier 'input' has already been declared`.
   - *Fix:* Attached `self.input = readline` and `self.readline = readline` globally within the worker, removing them from formal function parameters. Student code can now freely declare variables named `input` or `readline` without syntax collisions.
2. **String Length Limit Defaults:**
   - *Defect:* In `constraint_extractor.py`, `string_len_max` defaulted to 30 characters without parsing explicit constraints such as `1 <= |S| <= 1000`. Natural sentence inputs (40+ characters) were falsely marked `INVALID_INPUT`.
   - *Fix:* Added regex parsing for `|S|`, `length`, `len(s)` bounds, with intelligent default expansion (1000 characters) for sentence/phrase problems.
3. **Array Length-Prefix Schema Dispatch:**
   - *Defect:* `ARRAY_1D_LENGTH_PREFIXED` was omitted from the `universal_test_case_generator` dispatch check in `test_case_generator.py`, falling through to single-line array generation.
   - *Fix:* Registered `ARRAY_1D_LENGTH_PREFIXED` and related structural contracts in the universal generator dispatch, ensuring $N$ is always placed on line 1 followed by $N$ elements on line 2.

---

## 5. Final Audit Verdict

| Metric | Target | Actual Result | Status |
| :--- | :---: | :---: | :---: |
| **Registered Languages Tested** | 7 | **7** | **100%** |
| **Real Browser Execution** | 100% | **100% (Chrome Headless)** | **VERIFIED** |
| **Reference Execution Cleanliness** | 7 / 7 | **7 / 7** | **100%** |
| **Output Approval Verification** | 7 / 7 | **7 / 7** | **100%** |
| **Code Playground Synchronization** | 7 / 7 | **7 / 7** | **100%** |
| **Correct Student Solutions Pass Rate** | 100% | **100% (35/35 test vectors)** | **100%** |
| **Incorrect Student Detection Rate** | 100% | **100% (7/7 problems detected)** | **100%** |
| **Screenshots Captured & Archived** | 21 | **21** | **ARCHIVED** |

### **FINAL VERDICT: PASS**
