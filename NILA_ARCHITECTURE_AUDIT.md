# NILA TESTLAB AI — COMPREHENSIVE ARCHITECTURE & DEFECT AUDIT REPORT
**Document ID:** `NILA_ARCHITECTURE_AUDIT.md`  
**Date:** 2026-11-25  
**Auditor:** Principal Software Architecture & Engineering Review Team  
**Scope:** Full-Stack Architecture, Data Contracts, Execution Engines, Runtimes, and Safety Guards  

---

## 1. Executive Summary

A comprehensive architectural and code-level audit was conducted across the existing **Nila TestLab AI** codebase.
The application is structured as a full-stack platform consisting of:
- **FastAPI Deterministic Backend** (`backend/`): Question parsing, constraint extraction, structural input validation, seeded PRNG generation, and schema contracts.
- **React + Vite Frontend** (`frontend/`): Interactive UI, question submission, Monaco editor playground, test-case management, and 100% client-side execution runtimes.
- **Client-Side Execution Subsystem** (`frontend/src/services/browserExecutionService.js`): Pyodide WASM (Python), sandboxed Web Workers (JavaScript, TypeScript), sql.js SQLite WASM (SQL), YoWASP Clang WASM (C and C++), and TeaVM OpenJDK WASM (Java).

While the core execution architecture (client-side browser WASM isolation) is sound and compliant with zero-host-subprocess execution, critical defects were identified in **question understanding**, **schema propagation**, **input generation fallback**, and **output verification integrity**.

---

## 2. Component-by-Component Architectural Audit

### 2.1 Backend Architecture & API Layer
- **Entry Points:** `app.py` manages coordinated startup of FastAPI (port 8000) and Vite (port 5173).
- **Routes:**
  - `POST /api/analyze` (`backend/routes/analyze.py`): Calls `analyzer_service.analyze(req)`.
  - `POST /api/generate` (`backend/routes/generate.py`): Calls `test_case_generator.generate(req)`.
  - `POST /api/validate-inputs` (`backend/routes/generate.py`): Validates generated test case vectors against inferred structural contracts.
  - `POST /api/execute` & `POST /api/execute-tests` (`backend/routes/execute.py`): Backend host subprocess runner (`execution_service.py`).
  - `GET /api/languages` (`backend/routes/languages.py`): Returns available language registry.
  - `GET /api/health` (`backend/routes/health.py`): System health diagnostics.

### 2.2 Question Understanding & Schema Parsing
- **Active Analyzer:** `backend/services/analyzer_service.py` (`QuestionUnderstandingEngine`).
  - Analyzes problem statements across 12 dimensions: Title, Objective, Behavior, Input Format, Output Format, Data Types, Constraints, Special Conditions, Boundary Conditions, Invalid Inputs, Output Rules, and Edge Cases.
  - **Issue:** Contains another file `backend/services/question_analyzer.py` (`QuestionAnalyzer`). Having two analyzer implementations creates potential drift.
- **Contract Parser:** `backend/services/input_format_parser.py` (`InputFormatParser`).
  - Classifies input layout into contract types: `SCALAR_SINGLE`, `SCALAR_TUPLE`, `ARRAY_1D_LENGTH_PREFIXED`, `ARRAY_1D_RAW`, `ARRAY_WITH_TARGET`, `MATRIX_2D`, `GRAPH_EDGELIST`, `POSTFIX_EXPRESSION`, `BRACKET_SEQUENCE`, `MULTIPLE_TEST_CASES`, `N_RECORDS_WITH_FIELDS`, `AMBIGUOUS`.
  - **Strength:** Has rule-based detection for structured multi-line records and length-prefixed arrays.
  - **Weakness:** Relies heavily on sample inputs. If a user provides a problem without an explicit sample block, some structured contracts fall back to `SCALAR_SINGLE`.

### 2.3 Test Case Generation Pipeline
- **Generator Router:** `backend/generators/test_case_generator.py` (`TestCaseGenerator`).
  - Contains ~1000 lines of hardcoded `elif key == "...":` handlers for ~40 specific problems (e.g. `array_sum`, `armstrong`, `leap_year`, `binary_search`).
  - **Defect:** For any unseen problem, it calls `universal_test_case_generator.generate_suite(...)`. But if `universal_generator` fails to match a known contract type, it falls back to `_generate_scalar_suite(...)`.
  - **Regression Root Cause:** For "Sort Students by Marks", when the contract wasn't properly detected as `N_RECORDS_WITH_FIELDS`, `_generate_scalar_suite` generated single integer numbers derived from the marks constraint (`95`, `85`, `75`...).

### 2.4 Structural Input Validation
- **Validator:** `backend/services/input_validator.py` (`InputValidator`).
  - Validates test inputs before execution: line count, integer parsing, array length match, matrix dimensions, record field presence.
  - Returns `InputValidationResult(is_valid: bool, status: "VALID" | "INVALID_INPUT", message: str)`.
  - **Strength:** Prevents malformed or incomplete records from reaching reference execution.

### 2.5 Execution & Output Capture Pipeline
- **Client Execution Engine:** `frontend/src/services/browserExecutionService.js`.
  - Normal Mode executes 100% client-side inside the customer's browser.
  - Python: Pyodide WASM 3.12.
  - JS: Dedicated Web Worker with global `stdin` binding.
  - TypeScript: AST transpilation via Sucrase (in-worker) + Web Worker.
  - SQL: `sql.js` SQLite WASM in-memory database.
  - C/C++: YoWASP Clang Web Worker.
  - Java: TeaVM OpenJDK WASM Web Worker.
- **Output Capture & Classification:** `frontend/src/services/outputCaptureEngine.js`.
  - Normalizes stdout, stderr, and exit codes.
  - **Defect Previously Observed:** Node and browser workers don't crash when printing `undefined` or `NaN`. With exit code 0 and non-empty stdout, outputs like `undefined NaN` were previously marked `SUCCESS`.
  - **Fix Applied:** `hasUnintendedUndefinedOrNaN(...)` inspects stdout and classifies such runs as `EXECUTION_FAILED`.

### 2.6 Verification Manager & Reference Synchronization
- **Verification Manager:** `frontend/src/services/verificationManager.js`.
  - States: `GENERATED` → `VALID` / `INVALID_INPUT` → `EXECUTED` → `VERIFIED` / `UNVERIFIED` / `EXECUTION_FAILED`.
  - `canApproveResult`: Blocks approval of `INVALID_INPUT`, `EXECUTION_FAILED`, and unintended `undefined`/`NaN`.
  - `reEvaluateTestCases`: Sanitizes stale records in cache.
- **Reference Synchronization:** `frontend/src/context/AppContext.jsx`.
  - Preserves approved reference solutions in `approvedReferenceSolutions` mapped by `${questionKey}::${language}`.
  - Preserves student code separately in `studentSubmissions`.

---

## 3. Analysis of the 10 Critical Defect Areas

| # | Defect Area | Current State & Root Cause | Architectural Remedy |
| :--- | :--- | :--- | :--- |
| **1** | **Hardcoded question-specific logic** | `test_case_generator.py` contains 40+ `elif key == ...` clauses; `analyzer_service.py` contains `known_mappings`. | Universal contract-based routing where test cases are synthesized directly from `InputContract` schemas. Hardcoded lists become regression benchmarks rather than execution paths. |
| **2** | **Scalar fallback generation** | In `universal_generator.py`, unknown contracts fall back to `_generate_scalar_suite(...)`. | When contract is ambiguous or complex, prompt customer for clarification or extract explicit token rules. NEVER substitute a scalar for a structured record. |
| **3** | **Incorrect input schema propagation** | `InputContract` did not retain arbitrary field signatures (types, names, delimiters). | Expand `InputContract` to include generic `record_fields: List[Tuple[str, str]]` (e.g. `[("string", "name"), ("int", "marks")]`), delimiter, and prefix variable. |
| **4** | **Incomplete language support** | TypeScript uses Sucrase (strips types without type checking); Java TeaVM requires specific stdlib support; C++ Clang WASM requires newline stdin termination. | Ensure all 7 languages compile and execute real constructs cleanly with verified stdin delivery and EOF signaling. |
| **5** | **Duplicate execution pipelines** | Backend `execution_service.py` uses host subprocesses; frontend `browserExecutionService.js` uses WASM/Workers. | Keep backend execution strictly isolated or disabled in Normal Mode. Customer code MUST execute 100% client-side via WASM/Workers. |
| **6** | **Incorrect output verification** | Exit code 0 with stdout was blindly accepted as `SUCCESS`, even when containing `undefined NaN`. | `outputCaptureEngine.js` must universally reject unintended `undefined`, `NaN`, `null`, `[object Object]` unless problem explicitly requires it. |
| **7** | **Stale test case reuse** | Old test cases persisted in `sessionStorage` and retained `VERIFIED` status when question changed. | Isolate test cases and reference approvals strictly by `questionKey = computeQuestionKey(...)`. Invalidate or sanitize on question change. |
| **8** | **Reference synchronization defects** | Reference code could overwrite student playground code or vice versa when toggling views. | Maintain strict state separation: `studentSubmissions` vs `approvedReferenceSolutions`. |
| **9** | **Runtime compatibility problems** | Worker scripts loading across different browser environments; Chrome remote debugging port conflicts (e.g. Lenovo Vantage on 9222). | Dynamic port selection for Chrome debugging (e.g. 9224/9225) and resilient Web Worker instantiation. |
| **10** | **Security weaknesses** | Potential for host execution leaks if backend `/api/execute` is invoked with untrusted code. | Enforce sandbox isolation, prevent host subprocesses for customer submissions, and enforce execution timeouts. |

---

## 4. Phase 1 Sign-Off & Action Plan for Phase 2

**Phase 1 Gate Status:** **PASSED**  
The repository audit is complete. Dependencies, failure points, and data flow from Question → Analyzer → Generator → Validator → Runtime → Output Verification → Playground have been mapped.

**Next Immediate Step:** Execute **Phase 2 — Universal Question Understanding Engine**.
- Upgrade `input_format_parser.py` and `analyzer_service.py` to extract universal multi-record, matrix, and graph contracts without depending on hardcoded problem keywords.
- Support ambiguity detection to flag missing problem constraints explicitly.
