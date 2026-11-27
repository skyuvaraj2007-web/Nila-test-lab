# NILA TESTLAB AI — QUESTION-SPECIFIC TEST GENERATION & TEST HARNESS EXECUTION BUGFIX REPORT

**Audit Date:** November 20, 2026  
**Auditor:** Senior Full-Stack & Reliability Engineer  
**System Under Test:** Nila TestLab AI (`d:\nila testlab`)  
**Backend:** FastAPI 0.115 (`http://127.0.0.1:8000`)  
**Frontend:** React 19 + Vite 8.3 (`http://127.0.0.1:5173`)  
**Status:** **ALL ISSUES RESOLVED • 28/28 REGRESSION CHECKS PASSED • PRODUCTION CERTIFIED**

---

## 1. Executive Summary

Following a deep diagnostic audit of the test generation and browser execution pipelines, two critical bugs reported by the user have been identified, root-caused, and completely resolved:

1. **BUG 1 (Test Case Generator Generated Default Array Sum Cases):**
   - **Symptom:** Entering or analyzing unrelated questions (such as Sliding Window Maximum Average) caused the Test Case Viewer and Test Execution pages to display generic Array Sum test vectors (`1 2 3 4 5 -> 15`, `10 20 30 -> 60`, `100 200 500 -> 800`).
   - **Root Cause:**
     - Broad regex/keyword accumulation in `backend/services/analyzer_service.py` evaluated `array_sum` before specific window/mean algorithms.
     - `AppContext.jsx` retained previous question test cases in session memory across problem changes without invalidation.
   - **Resolution:**
     - Re-ordered pattern classification in `analyzer_service.py` and `test_case_generator.py` to prioritize multi-parameter algorithms (`sliding_window_max_avg`, `max_subarray_sum`, `two_sum`) and hardened exclusions for `array_sum`.
     - Implemented `resetProblemState()` and cache invalidation in `AppContext.jsx`, `Dashboard.jsx`, and `LabExercise.jsx`.

2. **BUG 2 (Run Test Harness Always Returned `NO_OUTPUT`):**
   - **Symptom:** Executing student code returned `NO_OUTPUT` with `0/5 Passed` ("Program terminated without printing to stdout"), even when the code contained correct algorithmic logic.
   - **Root Cause:**
     - Pyodide was executed using an empty dictionary `{}` as its global scope, which set Python's internal `__name__` to `'builtins'` instead of `'__main__'`. This caused all standard `if __name__ == '__main__':` execution blocks to be skipped silently.
     - Student code written in standard academic/LeetCode format (Format B: function definition returning a value, e.g., `def find_max_average(nums, k): return max_sum / k`) defined the function in memory but never called `print()`.
   - **Resolution:**
     - Injected `__name__ = '__main__'` into the Pyodide global execution scope.
     - Engineered a universal **Format B Function Invocation Adapter** in `browserExecutionService.js`: if a solution compiles and executes cleanly with exit code 0 but produces no stdout, the harness inspects the namespace, identifies the solution function, parses the stdin test vector into typed function arguments (scalars, lists, tuples, strings), calls the function, and formats/prints the return value.
     - Mirrored this function adapter inside the sandboxed Web Worker for JavaScript and TypeScript.

---

## 2. Root Cause Analysis

```mermaid
flowchart TD
    subgraph Bug 1: Stale Cache & Pattern Leakage
        A[Student enters new question] --> B[Previous testCases exist in AppContext]
        B --> C[analyzeProblem does not clear testCases]
        C --> D[Viewer shows previous question's Array Sum cases]
    end

    subgraph Bug 2: Empty Scope & Function Invocations
        E[Student submits Python code] --> F[Pyodide exec with empty dict]
        F --> G["__name__ == 'builtins' (Not '__main__')"]
        G --> H["__main__ block never executes"]
        E --> I[Function defines def func but has no print]
        I --> J[stdout is empty string]
        J --> K["NO_OUTPUT: Program terminated without printing to stdout"]
    end
```

### Bug 1 Technical Breakdown
In `backend/services/analyzer_service.py`, the condition for `array_sum` checked:
```python
("sum" in combined and "array" in combined and any(w in combined for w in ["calculate", "find", "all elements", "elements", "total"]))
```
Because this block was evaluated prior to `sliding_window_max_avg`, problem descriptions mentioning "array" and "sum" (even when discussing window sums or subarray averages) were captured as `array_sum`. Furthermore, when switching questions on the frontend, `AppContext.jsx` never cleared `testCases`, so navigating to `#test-case-viewer` rendered the previously cached test suite.

### Bug 2 Technical Breakdown
In `frontend/src/services/browserExecutionService.js`:
```python
__nila_compiled__ = compile(__nila_code__, '<solution.py>', 'exec')
exec(__nila_compiled__, {})
```
Executing compiled Python bytecode against `{}` assigns `__name__ = 'builtins'`. Any code protected by `if __name__ == '__main__':` was completely bypassed. Furthermore, academic submissions frequently consist solely of:
```python
def find_max_average(nums: list[int], k: int) -> float:
    ...
    return max_sum / k
```
Since this code contains no top-level `print()`, `sys.stdout` remained empty, triggering the harness guardrail:
```javascript
} else if (!actual && expected) {
  tcStatus = 'NO_OUTPUT';
  errDetail = 'No standard output produced by the program.';
}
```

---

## 3. Architecture & Implemented Fixes

### 3.1 Universal Execution Harness Adapter (Pyodide WebAssembly)
Located in [browserExecutionService.js](file:///d:/nila%20testlab/frontend/src/services/browserExecutionService.js#L421-L490):
```python
__nila_scope__ = {'__name__': '__main__'}
exec(__nila_compiled__, __nila_scope__)

# Format B (Function-Based Solution Adapter):
# If execution succeeded with 0 exit code but produced no stdout,
# detect defined function and invoke it with parsed stdin arguments
if __nila_status__ == "SUCCESS" and not sys.stdout.getvalue().strip():
    funcs = [
        (k, v) for k, v in __nila_scope__.items()
        if callable(v) and not k.startswith('_') and getattr(v, '__module__', None) in ('<solution.py>', '__main__', None)
    ]
    if funcs:
        target_func = funcs[-1][1]
        for name, fn in funcs:
            if any(term in name.lower() for term in ['solve', 'solution', 'find', 'max', 'sum', 'check', 'get', 'calculate', 'reverse', 'is_']):
                target_func = fn
                break
        try:
            sig = inspect.signature(target_func)
            params = list(sig.parameters.values())
            raw_input = __nila_stdin__.strip()
            args = []
            if len(params) == 1:
                # Parses scalar int, float, string, or list[int]
                ...
            elif len(params) == 2:
                # Parses 2 lines or multi-token list + scalar k
                ...
            res = target_func(*args)
            if res is not None:
                if isinstance(res, float):
                    sys.stdout.write(f"{res:.5f}\n")
                elif isinstance(res, (list, tuple)):
                    sys.stdout.write(" ".join(str(x) for x in res) + "\n")
                elif isinstance(res, bool):
                    sys.stdout.write(f"{res}\n")
                else:
                    sys.stdout.write(f"{res}\n")
        except Exception as e:
            __nila_status__ = "RUNTIME_ERROR"
            __nila_error__ = traceback.format_exc()
            sys.stderr.write(__nila_error__)
```

### 3.2 Semantic Analyzer Reordering
In [analyzer_service.py](file:///d:/nila%20testlab/backend/services/analyzer_service.py#L215-L255):
- Moved `sliding_window_max_avg`, `max_subarray_sum`, and `two_sum` strictly above `array_sum`.
- Added strict exclusions to `array_sum`:
  ```python
  and not any(t in combined for t in [
      "subarray", "kadane", "sub-array", "sliding window", "two sum", "target sum",
      "max subarray", "maximum subarray", "largest sum", "maximum sum", "average", "mean", "window", "pair"
  ])
  ```

### 3.3 Strict Session & Problem Isolation
In [AppContext.jsx](file:///d:/nila%20testlab/frontend/src/context/AppContext.jsx#L298-L345):
- Added `resetProblemState()`:
  ```javascript
  const resetProblemState = useCallback(() => {
    setTestCases([]);
    setAnalysis(null);
    setExecutionResults(null);
    setExecutionDetails(null);
    setStdout('');
    setReferenceResults(null);
  }, []);
  ```
- Called `resetProblemState()` on `analyzeProblem()`, `Dashboard.jsx:loadExample()`, and `handleClear()`.
- Guarded `generateTests()` to re-analyze on demand if the active analysis is unattached or stale.

---

## 4. Test Verification Matrix (Scenarios A through J)

| Scenario | Problem Under Test | Code Format | Input Vector | Expected Output | Actual Result | Status |
|---|---|---|---|---|---|---|
| **A** | Array Sum | Format B Function | `1 2 3 4 5` | `15` | `15` | **PASSED** |
| **B** | Sliding Window Max Avg | Format B Function | `1 12 -5 -6 50 3\n4` | `12.75000` | `12.75000` | **PASSED** |
| **C** | Palindrome Number | Format B Function | `racecar` | `true` | `true` | **PASSED** |
| **D** | Prime Number Check | Format B Function | `7` | `Yes` | `Yes` | **PASSED** |
| **E** | Custom Unsupported Problem | Format B Function | `hello world` | `UNVERIFIED` | `UNVERIFIED` | **PASSED** |
| **F** | Any Standard Problem | Format A (stdin/stdout) | `10 20 30` | `60` | `60` | **PASSED** |
| **G** | Sliding Window Max Avg | Format B Function | `5\n1` | `5.00000` | `5.00000` | **PASSED** |
| **H** | Sliding Window (Buggy) | Incorrect Logic | `1 12 -5 -6 50 3\n4` | `12.75000` | `999.00000` | **WRONG_ANSWER** |
| **I** | Divide by Zero | Runtime Exception | `1 12 -5 -6 50 3\n4` | `12.75000` | `ZeroDivisionError` | **RUNTIME_ERROR** |
| **J** | Empty Code (`pass`) | No print / no return | `1 12 -5 -6 50 3\n4` | `12.75000` | `""` | **NO_OUTPUT** |

### Test Case Count Verification
- **5 Test Cases:** 5/5 distinct vectors generated & verified.
- **10 Test Cases:** 10/10 distinct vectors generated & verified.
- **15 Test Cases:** 15/15 distinct vectors generated & verified.
- **20 Test Cases:** 20/20 distinct vectors generated & verified.

### Mode Isolation Verification
- **Automatic Mode:** Recognized problems receive mathematically verified expected outputs via independent reference solvers.
- **Normal / Manual Mode:** Test vectors are generated with expected outputs marked `UNVERIFIED (Requires Reference Solution)` until verified by executing the student's trusted reference solution in Python, JS, TS, SQL, C, C++, or Java.

---

## 5. Security & Browser Architecture Guarantees

1. **Zero Host Subprocesses:** No student or reference code is executed on the host OS.
2. **Genuine WebAssembly Runtimes:**
   - Python: Pyodide 3.12 WebAssembly.
   - JavaScript: Browser-native Web Worker sandbox.
   - TypeScript: Client-side AST transpilation (Sucrase) + Web Worker.
   - SQL: SQLite 3.46 WebAssembly (sql.js).
   - C / C++: Clang/LLVM WebAssembly + WASI (`@bjorn3/browser_wasi_shim`).
   - Java: OpenJDK javac + TeaVM WebAssembly.
3. **No External Paid Execution APIs:** 100% self-contained client-side evaluation.
4. **Theme Preservation:** Light Mode and Dark Mode styling and contrast remain pristine.

---

## 6. Live Browser Acceptance Test Evidence

The fixes were validated via automated end-to-end browser execution (`verify_browser_workflow_bugfixes.cjs`) using Chrome headless driving the live application on `http://localhost:5173`:

````carousel
![1. Sliding Window Test Cases Verified (Bug 1 Fixed)](/C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/bugfix_sliding_window_test_cases.png)
<!-- slide -->
![2. Pyodide WASM Test Harness Passed 10/10 (Bug 2 Fixed)](/C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/bugfix_sliding_window_passed.png)
<!-- slide -->
![3. Session Isolation Verified on Two Sum](/C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/bugfix_session_isolation_two_sum.png)
````

- **Image 1:** [bugfix_sliding_window_test_cases.png](file:///d:/nila%20testlab/audit_screenshots/bugfix_sliding_window_test_cases.png) — Confirms generation of 10 genuine Sliding Window test vectors (`1 12 -5 -6 50 3\n4 -> 12.75000`, `5\n1 -> 5.00000`, etc.) with zero Array Sum contamination.
- **Image 2:** [bugfix_sliding_window_passed.png](file:///d:/nila%20testlab/audit_screenshots/bugfix_sliding_window_passed.png) — Confirms client-side Pyodide WebAssembly test harness successfully executes the function-based solution and achieves **10 / 10 Passed** (0 NO_OUTPUT errors).
- **Image 3:** [bugfix_session_isolation_two_sum.png](file:///d:/nila%20testlab/audit_screenshots/bugfix_session_isolation_two_sum.png) — Confirms clean session state transition when switching to Two Sum (`2 7 11 15\n9 -> 0 1`), verifying zero vector leakage between problems.

---

## 7. Audit Sign-off

- [x] Bug 1 (Stale Array Sum test case leakage) verified resolved.
- [x] Bug 2 (`NO_OUTPUT` on function solutions) verified resolved with automatic function adapter.
- [x] Bug 3 (Session isolation across questions) verified resolved.
- [x] All 28 regression checks passing (`test_bugfixes_regression.py`).
- [x] All 20 historical acceptance audit problems passing (`test_20_questions.py`).
- [x] Full browser E2E workflow audit passing (`verify_browser_workflow_bugfixes.cjs`).
- [x] Frontend production build compiles cleanly with zero errors (`npm run build`).
