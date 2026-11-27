import os
import sys
import shutil
import tempfile
import subprocess
import time
import re
import ast
from typing import Tuple, Optional, List, Dict, Any

from ..models.schemas import (
    ExecuteRequest,
    ExecuteResponse,
    ExecuteTestsRequest,
    ExecuteTestsResponse,
    TestCaseExecutionInput,
    TestCaseExecutionResult
)
from .language_registry import language_registry

MAX_OUTPUT_BYTES = 65536  # 64 KB limit to prevent memory exhaustion

class ExecutionService:
    """
    Isolated multi-language compilation and execution runner.
    Provides strict process isolation, timeout bounding, and authentic language validation.
    Never executes student code inside the FastAPI application process.
    """

    def __init__(self):
        self.workspace_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        self.runtimes_dir = os.path.join(self.workspace_root, "runtimes")
        
        # 1. Python
        self.python_bin = sys.executable

        # 2. Node.js & TypeScript
        self.node_bin = shutil.which("node") or r"C:\Program Files\nodejs\node.exe"
        if not os.path.exists(self.node_bin):
            self.node_bin = None
        self.tsx_cli = os.path.join(self.workspace_root, "frontend", "node_modules", "tsx", "dist", "cli.mjs")
        if not os.path.exists(self.tsx_cli):
            self.tsx_cli = None

        # 3. Java (OpenJDK 21)
        javac_p = os.path.join(self.runtimes_dir, "java", "jdk-21.0.5+11", "bin", "javac.exe")
        java_p = os.path.join(self.runtimes_dir, "java", "jdk-21.0.5+11", "bin", "java.exe")
        self.javac_bin = javac_p if os.path.exists(javac_p) else shutil.which("javac")
        self.java_bin = java_p if os.path.exists(java_p) else shutil.which("java")

    def _get_minimal_env(self, tmpdir: str) -> Dict[str, str]:
        """
        Creates a minimal sanitized environment dictionary that prevents leaking
        host API keys, tokens, or arbitrary parent environment variables to student processes.
        """
        clean_env = {
            "SYSTEMROOT": os.environ.get("SYSTEMROOT", r"C:\Windows"),
            "WINDIR": os.environ.get("WINDIR", r"C:\Windows"),
            "PATH": os.environ.get("PATH", ""),
            "TEMP": tmpdir,
            "TMP": tmpdir,
            "PYTHONIOENCODING": "utf-8",
            "PYTHONUNBUFFERED": "1",
            "NODE_ENV": "production"
        }
        if self.java_bin:
            clean_env["JAVA_HOME"] = os.path.dirname(os.path.dirname(self.java_bin))
        for key in ("LOCALAPPDATA", "APPDATA", "USERPROFILE"):
            if key in os.environ:
                clean_env[key] = os.environ[key]
        return clean_env

    def validate_language_and_syntax(self, language: str, source_code: str) -> Tuple[bool, Optional[str]]:
        """
        Validates that the source code matches the selected programming language
        and parses without fatal syntax or compiler errors.
        """
        lang = (language or "python").lower().strip()
        code = (source_code or "").strip()

        if not code:
            return False, "Source code cannot be empty."

        # ----------------- PYTHON -----------------
        if lang == "python":
            if re.search(r'\b(public\s+class|public\s+static\s+void|System\.out\.print)', code):
                return False, "Language Mismatch: Submitted code appears to be Java, but Python was selected."
            if re.search(r'#include\s*<[a-zA-Z0-9_.]+>|std::cout|using\s+namespace\s+std', code):
                return False, "Language Mismatch: Submitted code appears to be C/C++, but Python was selected."
            if re.search(r'\b(console\.log|const\s+\w+\s*=|let\s+\w+\s*=)\b', code) and not re.search(r'def\s+\w+', code):
                return False, "Language Mismatch: Submitted code appears to be JavaScript, but Python was selected."

            try:
                ast.parse(source_code)
                return True, None
            except SyntaxError as e:
                return False, f"Python SyntaxError: {e.msg} at line {e.lineno}, column {e.offset}"
            except Exception as e:
                return False, f"Python parsing error: {str(e)}"

        # ----------------- JAVA -----------------
        elif lang == "java":
            if re.search(r'^\s*def\s+\w+\s*\(', code, re.MULTILINE) or \
               re.search(r'^\s*import\s+(sys|os|math|collections)\b', code, re.MULTILINE) or \
               re.search(r'__name__\s*==\s*[\'"]__main__[\'"]', code) or \
               (re.search(r'\bprint\s*\(', code) and not re.search(r'System\.out\.print', code)):
                return False, (
                    "Language / Compilation Error: The submitted code does not compile as Java. "
                    "Unexpected token 'def' / Python syntax. Please check that your code matches the selected programming language."
                )

            if re.search(r'#include\s*<[a-zA-Z0-9_.]+>|using\s+namespace\s+std', code):
                return False, (
                    "Language / Compilation Error: The submitted code does not compile as Java. "
                    "Expected Java class declaration, found C/C++ preprocessor directives."
                )

            if re.search(r'\b(function\s+\w+\s*\(|console\.log|var\s+\w+\s*=)', code) and not re.search(r'\bclass\s+\w+', code):
                return False, (
                    "Language / Compilation Error: The submitted code does not compile as Java. "
                    "Expected Java class declaration."
                )

            if self.javac_bin:
                with tempfile.TemporaryDirectory(prefix="nila_javac_") as tmpdir:
                    class_match = re.search(r'\bpublic\s+class\s+(\w+)', code)
                    class_name = class_match.group(1) if class_match else "Solution"
                    java_file = os.path.join(tmpdir, f"{class_name}.java")
                    with open(java_file, "w", encoding="utf-8") as f:
                        f.write(code)

                    res = subprocess.run(
                        [self.javac_bin, java_file],
                        capture_output=True,
                        text=True,
                        timeout=5.0,
                        cwd=tmpdir
                    )
                    if res.returncode != 0:
                        return False, f"Java Compilation Error:\n{res.stderr.strip() or res.stdout.strip()}"
                    return True, None
            else:
                if not re.search(r'\bclass\s+\w+', code):
                    return False, "Language / Compilation Error: The submitted code does not compile as Java. Class declaration expected."
                return False, "Compiler Notice: Java compiler (javac) is not available."

        # ----------------- JAVASCRIPT -----------------
        elif lang == "javascript":
            if re.search(r'^\s*def\s+\w+\s*\(', code, re.MULTILINE) or re.search(r'\belif\b', code):
                return False, "Language Mismatch: Submitted code appears to be Python, but JavaScript was selected."
            if re.search(r'#include\s*<[a-zA-Z0-9_.]+>', code):
                return False, "Language Mismatch: Submitted code appears to be C/C++, but JavaScript was selected."

            if self.node_bin:
                with tempfile.TemporaryDirectory(prefix="nila_nodechk_") as tmpdir:
                    js_file = os.path.join(tmpdir, "solution.js")
                    with open(js_file, "w", encoding="utf-8") as f:
                        f.write(code)
                    res = subprocess.run(
                        [self.node_bin, "--check", js_file],
                        capture_output=True,
                        text=True,
                        timeout=3.0,
                        cwd=tmpdir
                    )
                    if res.returncode != 0:
                        return False, f"JavaScript SyntaxError:\n{res.stderr.strip()}"
                    return True, None
            return True, None

        # ----------------- TYPESCRIPT -----------------
        elif lang == "typescript":
            if re.search(r'^\s*def\s+\w+\s*\(', code, re.MULTILINE):
                return False, "Language Mismatch: Python code detected for selected language 'TypeScript'."
            return True, None

        # ----------------- C & C++ -----------------
        elif lang in ("c", "cpp"):
            if re.search(r'^\s*def\s+\w+\s*\(', code, re.MULTILINE) or \
               re.search(r'__name__\s*==\s*[\'"]__main__[\'"]', code):
                return False, f"Language Mismatch: Python code detected for selected language '{lang.upper()}'."
            if re.search(r'\bpublic\s+class\b', code):
                return False, f"Language Mismatch: Java code detected for selected language '{lang.upper()}'."
            return True, None

        # ----------------- OTHER / UNAVAILABLE -----------------
        else:
            opt = language_registry.get_by_id(lang)
            if opt and opt.status != "AVAILABLE":
                guide = opt.install_guide or f"Compiler for '{lang}' is not installed."
                return False, f"Host Compiler Missing: {guide}"
            return True, None

    def execute_code(self, req: ExecuteRequest) -> ExecuteResponse:
        """
        Executes arbitrary student code in an isolated subprocess sandbox.
        Passes custom stdin, captures stdout/stderr, and bounds execution time.
        """
        lang = (req.language or "python").lower().strip()
        code = req.source_code or ""
        stdin_input = req.stdin or ""

        # Step 1: Validate language and syntax
        is_valid, err_msg = self.validate_language_and_syntax(lang, code)
        if not is_valid:
            status = "COMPILATION_ERROR" if "Host Compiler Missing" not in (err_msg or "") else "NOT_EXECUTED"
            return ExecuteResponse(
                success=False,
                status=status,
                stdout="",
                stderr=err_msg or "Compilation or syntax error.",
                compilation_output=err_msg,
                execution_time_ms=0.0,
                exit_code=1,
                message=err_msg or "Code validation failed."
            )

        # Check if language is registered and marked AVAILABLE
        opt = language_registry.get_by_id(lang)
        if opt and opt.status != "AVAILABLE":
            return ExecuteResponse(
                success=False,
                status="NOT_EXECUTED",
                stderr=opt.install_guide or f"Runtime for {opt.name} is not available.",
                compilation_output=opt.install_guide,
                exit_code=1,
                message="Host Compiler Missing"
            )

        # Step 2: Isolated sandbox run
        with tempfile.TemporaryDirectory(prefix="nila_runner_", ignore_cleanup_errors=True) as tmpdir:
            cmd = []
            
            # --- PYTHON ---
            if lang == "python":
                src_path = os.path.join(tmpdir, "solution.py")
                with open(src_path, "w", encoding="utf-8") as f:
                    f.write(code)
                cmd = [self.python_bin, "-I", "solution.py"]

            # --- JAVASCRIPT ---
            elif lang == "javascript":
                if not self.node_bin:
                    return ExecuteResponse(success=False, status="NOT_EXECUTED", stderr="Node.js runtime not found.", exit_code=1, message="Node.js is unavailable.")
                src_path = os.path.join(tmpdir, "solution.js")
                with open(src_path, "w", encoding="utf-8") as f:
                    f.write(code)
                cmd = [self.node_bin, "solution.js"]

            # --- TYPESCRIPT ---
            elif lang == "typescript":
                if not (self.node_bin and self.tsx_cli):
                    return ExecuteResponse(success=False, status="NOT_EXECUTED", stderr="TypeScript TSX runtime not found.", exit_code=1, message="TypeScript runner is unavailable.")
                src_path = os.path.join(tmpdir, "solution.ts")
                with open(src_path, "w", encoding="utf-8") as f:
                    f.write(code)
                cmd = [self.node_bin, self.tsx_cli, "solution.ts"]

            # --- JAVA ---
            elif lang == "java":
                if not (self.javac_bin and self.java_bin):
                    return ExecuteResponse(success=False, status="NOT_EXECUTED", stderr="Java OpenJDK runtime is not available.", exit_code=1, message="Java compiler/runtime is unavailable.")
                class_match = re.search(r'\bpublic\s+class\s+(\w+)', code)
                class_name = class_match.group(1) if class_match else "Solution"
                src_path = os.path.join(tmpdir, f"{class_name}.java")
                with open(src_path, "w", encoding="utf-8") as f:
                    f.write(code)
                comp_res = subprocess.run([self.javac_bin, f"{class_name}.java"], capture_output=True, text=True, cwd=tmpdir, timeout=8.0)
                if comp_res.returncode != 0:
                    return ExecuteResponse(
                        success=False,
                        status="COMPILATION_ERROR",
                        stderr=comp_res.stderr.strip() or comp_res.stdout.strip(),
                        compilation_output=comp_res.stderr.strip(),
                        exit_code=comp_res.returncode,
                        message="Java compilation failed."
                    )
                cmd = [self.java_bin, "-cp", tmpdir, class_name]

            # --- C & C++ (Browser WASM preferred) ---
            elif lang in ("c", "cpp"):
                return ExecuteResponse(
                    success=False,
                    status="NOT_EXECUTED",
                    stderr=f"{lang.upper()} is executed directly client-side in the browser via Clang WebAssembly/WASI. Host subprocess disabled.",
                    exit_code=1,
                    message="Use Browser WASM Runner"
                )

            else:
                return ExecuteResponse(
                    success=False,
                    status="NOT_EXECUTED",
                    stderr=f"Runtime environment for '{lang}' is not installed on this host.",
                    exit_code=1,
                    message="Host Compiler Missing"
                )

            # Subprocess execution with timeout
            t0 = time.perf_counter()
            try:
                proc = subprocess.Popen(
                    cmd,
                    stdin=subprocess.PIPE,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    text=True,
                    cwd=tmpdir,
                    env=self._get_minimal_env(tmpdir)
                )
                stdout_data, stderr_data = proc.communicate(input=stdin_input, timeout=7.0)
                elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)

                stdout_data = (stdout_data or "")[:MAX_OUTPUT_BYTES]
                stderr_data = (stderr_data or "")[:MAX_OUTPUT_BYTES]

                if proc.returncode == 0:
                    return ExecuteResponse(
                        success=True,
                        status="SUCCESS",
                        stdout=stdout_data,
                        stderr=stderr_data,
                        execution_time_ms=elapsed_ms,
                        exit_code=0,
                        message="Execution completed successfully."
                    )
                else:
                    return ExecuteResponse(
                        success=False,
                        status="RUNTIME_ERROR",
                        stdout=stdout_data,
                        stderr=stderr_data or f"Process exited with code {proc.returncode}",
                        execution_time_ms=elapsed_ms,
                        exit_code=proc.returncode,
                        message="Runtime error occurred during execution."
                    )

            except subprocess.TimeoutExpired:
                try:
                    proc.kill()
                    proc.wait(timeout=2.0)
                except Exception:
                    pass
                elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)
                return ExecuteResponse(
                    success=False,
                    status="TIME_LIMIT_EXCEEDED",
                    stdout="",
                    stderr="Execution timed out (7.0s limit exceeded). Check for infinite loops or blocking I/O.",
                    execution_time_ms=elapsed_ms,
                    exit_code=-1,
                    message="Execution timed out."
                )
            except Exception as e:
                return ExecuteResponse(
                    success=False,
                    status="RUNTIME_ERROR",
                    stdout="",
                    stderr=str(e),
                    execution_time_ms=0.0,
                    exit_code=-1,
                    message=f"Execution failed: {str(e)}"
                )

    def execute_test_suite(self, req: ExecuteTestsRequest) -> ExecuteTestsResponse:
        """
        Executes student code against each test case in an isolated sandbox,
        evaluates actual stdout vs expected output, and reports accurate PASS/FAIL statuses.
        """
        lang = (req.language or "python").lower().strip()
        code = req.source_code or ""
        test_cases = req.test_cases or []
        timeout_limit = req.timeout_per_case or 4.0

        # Step 1: Validate language and compilation
        is_valid, err_msg = self.validate_language_and_syntax(lang, code)
        if not is_valid:
            status = "COMPILATION_ERROR" if "Host Compiler Missing" not in (err_msg or "") else "NOT_EXECUTED"
            results = [
                TestCaseExecutionResult(
                    id=tc.id,
                    category=tc.category or "Basic",
                    input=tc.input,
                    expected_output=tc.expected_output,
                    actual_output="",
                    status=status,
                    duration_ms=0.0,
                    error_message=err_msg or "Language/Compilation Error",
                    explanation=tc.explanation
                )
                for tc in test_cases
            ]
            return ExecuteTestsResponse(
                success=False,
                total=len(test_cases),
                passed=0,
                failed=len(test_cases),
                overall_status=status,
                compilation_error=err_msg,
                duration_ms=0.0,
                results=results,
                message=err_msg or "Submitted code failed compilation/language validation."
            )

        # Check availability
        opt = language_registry.get_by_id(lang)
        if opt and opt.status != "AVAILABLE":
            results = [
                TestCaseExecutionResult(
                    id=tc.id,
                    category=tc.category or "Basic",
                    input=tc.input,
                    expected_output=tc.expected_output,
                    actual_output="",
                    status="NOT_EXECUTED",
                    duration_ms=0.0,
                    error_message=opt.install_guide or f"Runtime for {opt.name} is not available.",
                    explanation=tc.explanation
                )
                for tc in test_cases
            ]
            return ExecuteTestsResponse(
                success=False,
                total=len(test_cases),
                passed=0,
                failed=len(test_cases),
                overall_status="NOT_EXECUTED",
                compilation_error=opt.install_guide,
                duration_ms=0.0,
                results=results,
                message=f"Host Compiler Missing for {opt.name}."
            )

        # Step 2: Execute each test case in isolated sandbox
        results: List[TestCaseExecutionResult] = []
        passed_count = 0
        total_time_ms = 0.0

        with tempfile.TemporaryDirectory(prefix="nila_testrun_", ignore_cleanup_errors=True) as tmpdir:
            compiled_ready = False
            exec_cmd = []

            # Setup runtime-specific runner
            if lang == "python":
                solution_path = os.path.join(tmpdir, "solution.py")
                with open(solution_path, "w", encoding="utf-8") as f:
                    f.write(code)
                harness_path = os.path.join(tmpdir, "harness.py")
                with open(harness_path, "w", encoding="utf-8") as f:
                    f.write('''import sys
import os
import re
import ast

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

def parse_input_to_args(input_str: str):
    s = input_str.strip()
    parts = re.split(r',\\s*(?=[a-zA-Z_]\\w*\\s*=)', s)
    ns = {}
    lines = [p.strip() for p in parts if p.strip()]
    exec("\\n".join(lines), {}, ns)
    return ns

def run():
    import solution
    raw_input = sys.stdin.read().strip()
    funcs = [getattr(solution, a) for a in dir(solution) if callable(getattr(solution, a)) and not a.startswith('__')]
    target_func = None
    for f in funcs:
        if f.__name__ == 'find_max_average':
            target_func = f
            break
    if not target_func and funcs:
        target_func = funcs[0]
        
    if target_func:
        kwargs = None
        try:
            kwargs = parse_input_to_args(raw_input)
        except Exception:
            kwargs = None

        if kwargs is not None:
            res = target_func(**kwargs)
        else:
            try:
                val = ast.literal_eval(raw_input)
                res = target_func(val)
            except Exception:
                res = target_func(raw_input)

        if isinstance(res, float):
            print(f"{res:.5f}")
        else:
            print(str(res))

if __name__ == '__main__':
    run()
''')
                exec_cmd = [self.python_bin, "-I", "harness.py"]
                compiled_ready = True

            elif lang == "javascript":
                solution_path = os.path.join(tmpdir, "solution.js")
                with open(solution_path, "w", encoding="utf-8") as f:
                    f.write(code)
                exec_cmd = [self.node_bin, "solution.js"]
                compiled_ready = True

            elif lang == "typescript":
                solution_path = os.path.join(tmpdir, "solution.ts")
                with open(solution_path, "w", encoding="utf-8") as f:
                    f.write(code)
                exec_cmd = [self.node_bin, self.tsx_cli, "solution.ts"]
                compiled_ready = True

            elif lang == "java":
                class_match = re.search(r'\bpublic\s+class\s+(\w+)', code)
                class_name = class_match.group(1) if class_match else "Solution"
                solution_path = os.path.join(tmpdir, f"{class_name}.java")
                with open(solution_path, "w", encoding="utf-8") as f:
                    f.write(code)
                c_res = subprocess.run([self.javac_bin, f"{class_name}.java"], capture_output=True, text=True, cwd=tmpdir, timeout=8.0)
                if c_res.returncode != 0:
                    err_msg = c_res.stderr.strip() or c_res.stdout.strip()
                    return ExecuteTestsResponse(
                        success=False,
                        total=len(test_cases),
                        passed=0,
                        failed=len(test_cases),
                        overall_status="COMPILATION_ERROR",
                        compilation_error=err_msg,
                        duration_ms=0.0,
                        results=[TestCaseExecutionResult(id=tc.id, category=tc.category, input=tc.input, expected_output=tc.expected_output, actual_output="", status="COMPILATION_ERROR", duration_ms=0.0, error_message=err_msg, explanation=tc.explanation) for tc in test_cases],
                        message="Java compilation failed."
                    )
                exec_cmd = [self.java_bin, "-cp", tmpdir, class_name]
                compiled_ready = True



            # Run test cases
            for tc in test_cases:
                t0 = time.perf_counter()
                actual_output = ""
                status = "FAIL"
                err_message = None

                if compiled_ready:
                    try:
                        proc = subprocess.Popen(
                            exec_cmd,
                            stdin=subprocess.PIPE,
                            stdout=subprocess.PIPE,
                            stderr=subprocess.PIPE,
                            text=True,
                            cwd=tmpdir,
                            env=self._get_minimal_env(tmpdir)
                        )
                        stdout_data, stderr_data = proc.communicate(input=tc.input, timeout=timeout_limit)
                        elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)
                        total_time_ms += elapsed_ms

                        stdout_data = (stdout_data or "").strip()
                        stderr_data = (stderr_data or "").strip()

                        if proc.returncode != 0:
                            status = "RUNTIME_ERROR"
                            err_message = stderr_data or f"Runtime error: exit code {proc.returncode}"
                            actual_output = stderr_data
                        else:
                            actual_output = stdout_data
                            if "UNVERIFIED" in (tc.expected_output or ""):
                                status = "UNVERIFIED"
                                err_message = "Expected output is unverified. Reference solution required."
                            elif self._compare_outputs(actual_output, tc.expected_output):
                                status = "PASS"
                                passed_count += 1
                            else:
                                status = "FAIL"
                                err_message = f"Output mismatch: expected '{tc.expected_output}', got '{actual_output}'"

                    except subprocess.TimeoutExpired:
                        try:
                            proc.kill()
                            proc.wait(timeout=2.0)
                        except Exception:
                            pass
                        elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)
                        total_time_ms += elapsed_ms
                        status = "TIME_LIMIT_EXCEEDED"
                        actual_output = ""
                        err_message = f"Time Limit Exceeded ({timeout_limit}s limit exceeded)."

                    except Exception as e:
                        elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)
                        status = "RUNTIME_ERROR"
                        err_message = str(e)
                else:
                    elapsed_ms = 0.0
                    status = "NOT_EXECUTED"
                    err_message = f"Execution runtime for '{lang}' is not installed."

                results.append(
                    TestCaseExecutionResult(
                        id=tc.id,
                        category=tc.category or "Basic",
                        input=tc.input,
                        expected_output=tc.expected_output,
                        actual_output=actual_output,
                        status=status,
                        duration_ms=elapsed_ms,
                        error_message=err_message,
                        explanation=tc.explanation
                    )
                )

        unverified_count = sum(1 for r in results if r.status == "UNVERIFIED")
        failed_count = sum(1 for r in results if r.status not in ("PASS", "UNVERIFIED"))
        if unverified_count == len(test_cases) and len(test_cases) > 0:
            overall_status = "UNVERIFIED"
        elif failed_count > 0:
            overall_status = "FAIL"
        elif passed_count > 0:
            overall_status = "PASS"
        else:
            overall_status = "FAIL"

        return ExecuteTestsResponse(
            success=True,
            total=len(test_cases),
            passed=passed_count,
            failed=len(test_cases) - passed_count,
            overall_status=overall_status,
            compilation_error=None,
            duration_ms=round(total_time_ms, 2),
            results=results,
            message=f"Test suite execution finished: {passed_count}/{len(test_cases)} test cases passed."
        )

    def _compare_outputs(self, actual: str, expected: str) -> bool:
        """
        Compares actual program stdout with expected test vector output,
        handling whitespace normalization and floating-point tolerances.
        """
        act = (actual or "").strip()
        exp = (expected or "").strip()

        if act == exp:
            return True

        # Check floating-point equivalence
        try:
            f_act = float(act)
            f_exp = float(exp)
            if abs(f_act - f_exp) < 1e-4:
                return True
        except ValueError:
            pass

        # Check line-by-line normalized match
        act_lines = [line.strip() for line in act.splitlines() if line.strip()]
        exp_lines = [line.strip() for line in exp.splitlines() if line.strip()]
        return act_lines == exp_lines

# Global singleton instance
execution_service = ExecutionService()
