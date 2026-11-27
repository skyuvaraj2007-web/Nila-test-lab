# NILA TESTLAB AI — INPUT VALIDATION & REAL-WORLD ACCEPTANCE REPORT

**Audit Date**: November 20, 2026  
**Auditor**: Senior QA & Full-Stack Systems Engineer  
**System Under Test**: Nila TestLab AI (Deterministic Engine v2.4.0)  
**Workflow Mode**: **Normal Mode Only** (Client-Side WASM / Web Worker Isolation)  
**Overall Acceptance Verdict**: **ACCEPTED — 100% PASS (7 / 7 Test Suites)**

---

## 1. Executive Summary & Verdict

During previous acceptance testing, two defects were identified:
1. **Bug 1 — Graph Input Contract Violation**: Unweighted graph questions were mistakenly categorized as weighted shortest path, synthesizing 3-token edges (`u v w`) instead of strictly 2-token edges (`u v`), leading to runtime parsing failure in student and reference BFS implementations.
2. **Bug 2 — Postfix Expression Semantic Violation**: Postfix questions generated dictionary words (`hello`, `development`, `a`). Reference solution `atoi()` converted words to `0` without error, causing false outputs to be captured, approved, and verified.
3. **Architectural Gap**: The system lacked an explicit **Input Validation Stage** prior to Reference Solution execution, allowing structurally invalid inputs to enter the sandbox and be marked as `VERIFIED`.

### System Upgrades Implemented:
- **Universal Input Validator**: Added `backend/services/input_validator.py` and client-side `frontend/src/services/inputValidationEngine.js` enforcing mathematical, grammatical, and structural invariants.
- **Dedicated Contract Parsers**: Upgraded `InputFormatParser` and `QuestionAnalyzer` to differentiate `GRAPH_UNWEIGHTED_SHORTEST_PATH` (`u v`) from `GRAPH_WEIGHTED_SHORTEST_PATH` (`u v w`), and detect `POSTFIX_EXPRESSION`.
- **Pre-Execution Input Validation Stage**: Test cases now follow the lifecycle:
  $$\text{Analysis} \longrightarrow \text{Contract} \longrightarrow \text{Synthesis} \longrightarrow \mathbf{Input\ Validation} \longrightarrow \text{Ref Execution} \longrightarrow \text{Review} \longrightarrow \text{Verification}$$
- **Strict Approval Blocking**: Any test case flagged as `INVALID_INPUT` is skipped from execution, has its output fixed to `(Invalid input rejected by validator)`, and its approval checkbox is **permanently disabled in the DOM**, strictly prohibiting it from becoming `VERIFIED`.

---

## 2. Comprehensive Acceptance Matrix (6 Problems + Security Audit)

| # | Problem Title | Language | Contract / Pattern | Generated Input Sample | Validation Status | Ref Sandbox Clean | Student Pass | Student Buggy | Status |
|---|---|---|---|---|---|:---:|:---:|:---:|:---:|
| **1** | Longest Substring Without Repeating | Python | String Processing | `abcabcbb`, `development` | **VALID** | 5 / 5 | 5 / 5 | 3 / 5 (2 fail) | **PASSED** |
| **2** | Shortest Path in Unweighted Graph | C++ | `GRAPH_UNWEIGHTED` (2 tokens) | `4 4\n1 2\n2 3\n3 4\n1 4\n1 4` | **VALID** | 5 / 5 | 5 / 5 | 3 / 5 (2 fail) | **PASSED** |
| **3** | Shortest Path in Weighted Graph | C++ | `GRAPH_WEIGHTED` (3 tokens) | `4 4\n1 2 1\n2 3 2...\n1 4` | **VALID** | 5 / 5 | 5 / 5 | 0 / 5 (5 fail) | **PASSED** |
| **4** | Height-Balanced Binary Tree | Java | Binary Tree Level-Order | `3 9 20 -1 -1 15 7` | **VALID** | 5 / 5 | 5 / 5 | 0 / 5 (5 fail) | **PASSED** |
| **5** | Postfix Expression Evaluation | C | `POSTFIX_EXPRESSION` (RPN) | `2 3 1 * + 9 -` | **VALID** | 5 / 5 | 5 / 5 | 0 / 5 (5 fail) | **PASSED** |
| **6** | Minimum Coin Change | JavaScript | `ARRAY_WITH_TARGET` | `1 2 5\n11` | **VALID** | 5 / 5 | 5 / 5 | 1 / 5 (4 fail) | **PASSED** |
| **7** | **Security & Approval Audit** | C | **Invalid Input Rejection** | `hello development a`, `2 +` | **INVALID_INPUT** | Blocked | N/A | N/A | **PASSED** |

---

## 3. Bug 1 Fix: Unweighted vs. Weighted Graph Resolution

### Root Cause
In `question_analyzer.py` and `test_case_generator.py`, the presence of `"shortest path"` unconditionally triggered `"shortest_path_graph"`, generating 3-token weighted edges (`u v w`). The question statement's explicit `"unweighted"` constraint and the 2-token edges in the problem specification were ignored.

### Implemented Fix
1. **Contract Classification**: `InputFormatParser` detects edge token counts:
   - If edge lines have 2 tokens (`u v`) or `"unweighted"` is specified, maps to `GRAPH_UNWEIGHTED_SHORTEST_PATH`.
   - If edge lines have 3 tokens (`u v w`) or `"dijkstra"` / `"weight"` is specified, maps to `GRAPH_WEIGHTED_SHORTEST_PATH`.
2. **Generative Separation**:
   - `_generate_unweighted_shortest_path_suite` synthesizes strictly 2 tokens per edge line (`u v`) and `S D` query.
   - `_generate_weighted_shortest_path_suite` synthesizes strictly 3 tokens per edge line (`u v w`) and `S D` query.
3. **Validation Rule**: `_validate_unweighted_shortest_path` checks:
   - First line: exactly 2 integers $V, E$.
   - Next $E$ lines: strictly 2 integers $u, v$ with $1 \le u, v \le V$.
   - Last line: strictly 2 integers $S, D$ with $1 \le S, D \le V$.
   - If an edge line has 3 tokens, immediately rejected with `INVALID_INPUT`.

### Verification Evidence
```
Generated Inputs for Test 2 (Unweighted Graph):
[#1] TC_001_BAS: "4 4\n1 2\n2 3\n3 4\n1 4\n1 4"  -> VALID (V=4, E=4, Q=1->4)
[#2] TC_002_BAS: "3 3\n1 2\n2 3\n1 3\n1 3"        -> VALID (V=3, E=3, Q=1->3)
[#3] TC_003_NOR: "5 5\n1 2\n2 3\n3 4\n4 5\n1 5\n1 3" -> VALID (V=5, E=5, Q=1->3)
[#4] TC_004_NOR: "6 6\n1 2\n2 3\n3 4\n4 5\n5 6\n1 6\n1 5" -> VALID (V=6, E=6, Q=1->5)
[#5] TC_005_BOU: "2 1\n1 2\n1 2"                  -> VALID (V=2, E=1, Q=1->2)

Reference Solution Execution in C++ WebAssembly:
Clean Executions: 5 / 5 (100%)
Outputs Captured: [1, 1, 2, 2, 1]
```

---

## 4. Bug 2 Fix: Postfix Expression Validation & Synthesis Resolution

### Root Cause
Postfix expressions had no dedicated classifier in `analyzer_service.py` and were falling back to `STRING_SINGLE`, producing random dictionary words (`hello`, `development`, `a`). When passed to the C reference solution, `atoi("hello")` returned `0`, which exited cleanly and was erroneously approved as a verified expected output.

### Implemented Fix
1. **Contract Classification**: Added pattern `POSTFIX_EXPRESSION` in `InputFormatParser` and `postfix_evaluation` in `QuestionAnalyzer`.
2. **Generative Synthesis**: Added `_generate_postfix_suite` in `UniversalTestCaseGenerator` and `DynamicTestCaseGenerator`, producing mathematically valid Reverse Polish Notation expressions:
   - `2 3 1 * + 9 -` (evaluates to $-4$)
   - `5 1 2 + 4 * + 3 -` (evaluates to $14$)
   - `4 13 5 / +` (evaluates to $6$)
   - `10 6 9 3 + -11 * / * 17 + 5 +` (evaluates to $22$)
   - `42` (evaluates to $42$)
3. **Syntax & Stack Validator**: `_validate_postfix` validates:
   - Tokens must be integers or binary operators (`+`, `-`, `*`, `/`). Non-integer words like `hello` are instantly rejected.
   - Stack depth must be $\ge 2$ prior to any binary operator.
   - Exactly $1$ operand must remain on the stack at termination.

### Verification Evidence
```
Generated Inputs for Test 5 (Postfix Evaluation):
[#1] TC_001_BAS: "2 3 1 * + 9 -"              -> VALID (7 tokens, output: -4)
[#2] TC_002_BAS: "5 1 2 + 4 * + 3 -"          -> VALID (9 tokens, output: 14)
[#3] TC_003_NOR: "4 13 5 / +"                 -> VALID (5 tokens, output: 6)
[#4] TC_004_NOR: "10 6 9 3 + -11 * / * 17 + 5 +" -> VALID (13 tokens, output: 22)
[#5] TC_005_BOU: "42"                         -> VALID (1 token, output: 42)

Reference Solution Execution in C WebAssembly:
Clean Executions: 5 / 5 (100%)
Outputs Captured: [-4, 14, 6, 22, 42]
```

---

## 5. Security & Approval Invalidation Audit (Test 7)

To ensure invalid inputs can never be approved or verified, an intentional adversarial test was executed:
1. Injected `TC_002_INV` with dictionary words: `"hello development a"`.
2. Injected `TC_003_INV` with stack underflow: `"2 +"`.

### Audit Results:
- **Validator Decision**:
  - `TC_002_INV`: `INVALID_INPUT` (`Invalid token 'hello' at position 1: Postfix expressions only accept integer operands and operators (+, -, *, /).`)
  - `TC_003_INV`: `INVALID_INPUT` (`Syntax Error at token #2 ('+'): Operator requires 2 operands, but stack had 1.`)
- **Execution Bypass**: The reference runner skipped execution for both invalid inputs and assigned output `(Invalid input rejected by validator)`.
- **DOM Checkbox Disabled State**:
  ```json
  [
    { "index": 0, "disabled": false },
    { "index": 1, "disabled": true },
    { "index": 2, "disabled": true },
    { "index": 3, "disabled": false },
    { "index": 4, "disabled": false }
  ]
  ```
- **Forced Approval Immunity**: When calling `approveReferenceOutputs` attempting to force-approve `0` for `TC_002_INV` and `TC_003_INV`, both were strictly blocked:
  ```json
  {
    "tc001_verified": false,
    "tc002_approved": false,
    "tc003_approved": false,
    "tc002_status": "INVALID_INPUT",
    "tc003_status": "INVALID_INPUT"
  }
  ```
  Neither invalid test case could be marked `VERIFIED`.

---

## 6. Full Verification Log & Commands Executed

### 1. Python Syntax & Import Verification
```bash
& 'C:\Users\Yuvaraj\AppData\Local\Python\pythoncore-3.15-64\python.exe' -c "..."
```
- **Exit Code**: `0`
- **Result**: All 9 modified files compiled and imported with zero errors.

### 2. Frontend Production Build
```bash
powershell -Command "cd 'd:\nila testlab\frontend' ; cmd.exe /c 'npm run build'"
```
- **Exit Code**: `0`
- **Duration**: `500ms`
- **Result**: 369 modules transformed, production assets generated cleanly.

### 3. Backend Regression Suite
```bash
& 'C:\Users\Yuvaraj\AppData\Local\Python\pythoncore-3.15-64\python.exe' test_all_solvers_regression.py
```
- **Exit Code**: `0`
- **Result**: `20 / 20 Tests PASSED`. Zero regressions across all standard problem types.

### 4. Input Validation API Scenarios
```bash
& 'C:\Users\Yuvaraj\AppData\Local\Python\pythoncore-3.15-64\python.exe' test_api_scenarios.py
```
- **Exit Code**: `0`
- **Result**: All 5 contract scenarios (valid unweighted, invalid weighted edge, valid weighted, valid postfix, invalid postfix) passed assertions.

### 5. Real Browser Puppeteer Acceptance Audit (Task 9319)
```bash
node run_validation_and_acceptance_audit.cjs
```
- **Exit Code**: `0`
- **Result**: All 6 problems and the Security Audit (Test 7) completed successfully.

---

## 7. Screenshot Artifacts

All screenshots were recorded during live browser execution:

### Problem 1: Longest Substring Without Repeating Characters (Python)
- [01 Entry](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test1_longest_substring_01_entry.png)
- [02 Analysis](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test1_longest_substring_02_analysis.png)
- [03 Viewer Unverified](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test1_longest_substring_03_viewer_unverified.png)
- [04 Reference Modal (5/5 Clean)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test1_longest_substring_04_reference_modal.png)
- [05 Viewer Verified](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test1_longest_substring_05_viewer_verified.png)
- [06 Student Pass (5/5)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test1_longest_substring_06_student_pass.png)
- [07 Student Buggy (3/5 Pass, 2 Fail)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test1_longest_substring_07_student_wrong.png)

### Problem 2: Shortest Path in an Unweighted Graph (C++)
- [01 Entry](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test2_shortest_path_unweighted_01_entry.png)
- [02 Analysis](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test2_shortest_path_unweighted_02_analysis.png)
- [03 Viewer Unverified (Strict 2-Token Edges)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test2_shortest_path_unweighted_03_viewer_unverified.png)
- [04 Reference Modal (5/5 Clean)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test2_shortest_path_unweighted_04_reference_modal.png)
- [05 Viewer Verified](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test2_shortest_path_unweighted_05_viewer_verified.png)
- [06 Student Pass (5/5)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test2_shortest_path_unweighted_06_student_pass.png)
- [07 Student Buggy (3/5 Pass, 2 Fail)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test2_shortest_path_unweighted_07_student_wrong.png)

### Problem 3: Shortest Path in a Weighted Graph (C++)
- [01 Entry](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test3_shortest_path_weighted_01_entry.png)
- [02 Analysis](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test3_shortest_path_weighted_02_analysis.png)
- [03 Viewer Unverified (Strict 3-Token Edges)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test3_shortest_path_weighted_03_viewer_unverified.png)
- [04 Reference Modal (5/5 Clean)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test3_shortest_path_weighted_04_reference_modal.png)
- [05 Viewer Verified](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test3_shortest_path_weighted_05_viewer_verified.png)
- [06 Student Pass (5/5)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test3_shortest_path_weighted_06_student_pass.png)
- [07 Student Buggy (0/5 Pass, 5 Fail)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test3_shortest_path_weighted_07_student_wrong.png)

### Problem 4: Height-Balanced Binary Tree (Java)
- [01 Entry](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test4_balanced_binary_tree_01_entry.png)
- [02 Analysis](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test4_balanced_binary_tree_02_analysis.png)
- [03 Viewer Unverified](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test4_balanced_binary_tree_03_viewer_unverified.png)
- [04 Reference Modal (5/5 Clean TeaVM)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test4_balanced_binary_tree_04_reference_modal.png)
- [05 Viewer Verified](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test4_balanced_binary_tree_05_viewer_verified.png)
- [06 Student Pass (5/5)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test4_balanced_binary_tree_06_student_pass.png)
- [07 Student Buggy (0/5 Pass, 5 Fail)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test4_balanced_binary_tree_07_student_wrong.png)

### Problem 5: Postfix Expression Evaluation (C)
- [01 Entry](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test5_postfix_evaluation_01_entry.png)
- [02 Analysis](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test5_postfix_evaluation_02_analysis.png)
- [03 Viewer Unverified (Valid RPN Expressions)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test5_postfix_evaluation_03_viewer_unverified.png)
- [04 Reference Modal (5/5 Clean Clang)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test5_postfix_evaluation_04_reference_modal.png)
- [05 Viewer Verified](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test5_postfix_evaluation_05_viewer_verified.png)
- [06 Student Pass (5/5)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test5_postfix_evaluation_06_student_pass.png)
- [07 Student Buggy (0/5 Pass, 5 Fail)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test5_postfix_evaluation_07_student_wrong.png)

### Problem 6: Minimum Coin Change (JavaScript)
- [01 Entry](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test6_minimum_coin_change_01_entry.png)
- [02 Analysis](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test6_minimum_coin_change_02_analysis.png)
- [03 Viewer Unverified](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test6_minimum_coin_change_03_viewer_unverified.png)
- [04 Reference Modal (5/5 Clean)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test6_minimum_coin_change_04_reference_modal.png)
- [05 Viewer Verified](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test6_minimum_coin_change_05_viewer_verified.png)
- [06 Student Pass (5/5)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test6_minimum_coin_change_06_student_pass.png)
- [07 Student Buggy (1/5 Pass, 4 Fail)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test6_minimum_coin_change_07_student_wrong.png)

### Test 7: Explicit Invalid Input Rejection & Approval Security Audit
- [01 Viewer Rejection (Rose Badges)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test7_invalid_rejection_01_viewer.png)
- [02 Reference Modal (Checkboxes Disabled, Execution Blocked)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test7_invalid_rejection_02_modal.png)
- [03 Verified State (Invalid Inputs Immunized)](file:///C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/v2_test7_invalid_rejection_03_verified_state.png)
