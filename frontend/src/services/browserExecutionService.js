/**
 * Nila TestLab — Browser-Based WebAssembly Execution Service
 *
 * Provides real client-side execution using genuine WebAssembly and sandboxed browser runtimes.
 * Supported Client-Side Runtimes:
 *  1. Python 3: Pyodide WebAssembly (Python 3.12 WASM)
 *  2. JavaScript: Browser Native Isolated Web Worker Sandbox
 *  3. TypeScript: Client-side AST Transpilation (Sucrase) + Web Worker
 *  4. C / C++: Clang WebAssembly + WASI
 *  5. Java: OpenJDK Javac + DoppioJVM WebAssembly
 *
 * Security & Authenticity Guarantees:
 *  - 100% Client-side browser isolation (No host subprocesses, No external paid APIs)
 *  - Real stdout, stderr, execution duration, and exit codes
 *  - Honest status reporting: Never fakes PASS, never uses mathematical oracles
 *  - Languages without viable browser WASM runtimes report NOT AVAILABLE
 */

import { transform } from 'sucrase';
import { hasUnintendedUndefinedOrNaN } from './outputCaptureEngine.js';

/**
 * Normalizes output string for deterministic, whitespace-tolerant evaluation.
 */
export function normalizeOutput(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}

/**
 * Robust output comparator supporting:
 * - Exact string matching
 * - Floating point tolerance (within 1e-4)
 * - Multi-token whitespace/newline invariant comparison
 * - Trailing prompt tolerance (e.g. "Result: 30")
 * - Case insensitivity for standard boolean/status tokens (yes/no, true/false, prime/not prime)
 * - Never falsely matches unrelated substrings (e.g., '0' in '10 20')
 */
export function isOutputMatch(actual, expected) {
  const normA = normalizeOutput(actual);
  const normE = normalizeOutput(expected);

  if (normA === normE) return true;
  if (!normA && !normE) return true;
  if (!normA || !normE) return false;

  // Single scalar number comparison (e.g. 5.00000 vs 5.0 or 5)
  const numA = Number(normA);
  const numE = Number(normE);
  if (!isNaN(numA) && !isNaN(numE)) {
    return Math.abs(numA - numE) < 1e-4;
  }

  // Token-by-token comparison (handles whitespace / newline format differences)
  const tokensA = normA.split(/\s+/).filter(Boolean);
  const tokensE = normE.split(/\s+/).filter(Boolean);

  if (tokensA.length === tokensE.length && tokensE.length > 0) {
    let allTokensMatch = true;
    for (let i = 0; i < tokensA.length; i++) {
      const ta = tokensA[i];
      const te = tokensE[i];
      if (ta === te) continue;
      const statusTokens = ['yes', 'no', 'true', 'false', 'balanced', 'unbalanced', 'prime', 'armstrong', 'leap'];
      if (statusTokens.includes(te.toLowerCase()) && ta.toLowerCase() === te.toLowerCase()) continue;

      const nta = Number(ta);
      const nte = Number(te);
      if (!isNaN(nta) && !isNaN(nte) && Math.abs(nta - nte) < 1e-4) {
        continue;
      }
      allTokensMatch = false;
      break;
    }
    if (allTokensMatch) return true;
  }

  // Last-line / trailing output comparison (e.g., student printed a prompt before the answer)
  const linesA = normA.split('\n').map((l) => l.trim()).filter(Boolean);
  if (linesA.length > 1) {
    const lastLine = linesA[linesA.length - 1];
    if (lastLine === normE) return true;
    const lastNum = Number(lastLine);
    if (!isNaN(lastNum) && !isNaN(numE) && Math.abs(lastNum - numE) < 1e-4) {
      return true;
    }
  }

  return false;
}

// Central Language Configuration & Runtime Matrix
export const BROWSER_LANGUAGES = [
  {
    id: 'python',
    name: 'Python 3',
    version: '3.12 (Pyodide WASM)',
    extension: 'py',
    status: 'AVAILABLE',
    engine: 'Pyodide WebAssembly',
    execution_mode: 'wasm',
    description: 'Genuine CPython compiled to WebAssembly running client-side in the browser.',
    default_template: `def find_max_average(nums: list[int], k: int) -> float:
    """Finds maximum contiguous subarray mean of length k."""
    if not nums or k <= 0 or k > len(nums):
        return 0.0
    curr_sum = sum(nums[:k])
    max_sum = curr_sum
    for i in range(k, len(nums)):
        curr_sum += nums[i] - nums[i - k]
        if curr_sum > max_sum:
            max_sum = curr_sum
    return max_sum / k

if __name__ == '__main__':
    import sys, re
    raw = sys.stdin.read().strip()
    nums = []
    k = 1

    # Extract nums = [...] and k = ...
    nums_match = re.search(r'nums\\s*=\\s*\\[(.*?)\\]', raw)
    k_match = re.search(r'k\\s*=\\s*(-?\\d+)', raw)

    if nums_match and k_match:
        content = nums_match.group(1).strip()
        if content:
            nums = [int(x.strip()) for x in content.split(',') if x.strip()]
        k = int(k_match.group(1))
    elif raw:
        parts = raw.replace(',', ' ').replace('[', ' ').replace(']', ' ').split()
        ints = [int(p) for p in parts if re.match(r'^-?\\d+$', p)]
        if len(ints) >= 2:
            k = ints[-1]
            nums = ints[:-1]

    if k > 0 and len(nums) >= k:
        print(f"{find_max_average(nums, k):.5f}")
    elif raw:
        print("Invalid Input")
    else:
        # Default test vector example
        print(f"{find_max_average([1, 12, -5, -6, 50, 3], 4):.5f}")
`
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    version: 'ES2024 (Browser Native)',
    extension: 'js',
    status: 'AVAILABLE',
    engine: 'Sandboxed Web Worker',
    execution_mode: 'worker',
    description: 'Native browser JavaScript engine isolated inside a dedicated Web Worker.',
    default_template: `function findMaxAverage(nums, k) {
    let sum = 0;
    for (let i = 0; i < k; i++) sum += nums[i];
    let maxSum = sum;
    for (let i = k; i < nums.length; i++) {
        sum += nums[i] - nums[i - k];
        if (sum > maxSum) maxSum = sum;
    }
    return (maxSum / k).toFixed(5);
}

// Read input or use default test vector
const inputData = typeof stdin !== 'undefined' && stdin ? stdin.trim().split(/\\s+/) : [];
if (inputData.length >= 2) {
    const k = parseInt(inputData[inputData.length - 1], 10);
    const nums = inputData.slice(0, -1).map(Number);
    console.log(findMaxAverage(nums, k));
} else {
    console.log(findMaxAverage([1, 12, -5, -6, 50, 3], 4));
}
`
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    version: '5.x (Sucrase + Worker)',
    extension: 'ts',
    status: 'AVAILABLE',
    engine: 'Client Transpiler + Worker',
    execution_mode: 'worker',
    description: 'Client-side AST transpilation to JavaScript, executed in an isolated Web Worker.',
    default_template: `function findMaxAverage(nums: number[], k: number): string {
    let sum = 0;
    for (let i = 0; i < k; i++) sum += nums[i];
    let maxSum = sum;
    for (let i = k; i < nums.length; i++) {
        sum += nums[i] - nums[i - k];
        if (sum > maxSum) maxSum = sum;
    }
    return (maxSum / k).toFixed(5);
}

const inputData = typeof stdin !== 'undefined' && stdin ? stdin.trim().split(/\\s+/) : [];
if (inputData.length >= 2) {
    const k = parseInt(inputData[inputData.length - 1], 10);
    const nums = inputData.slice(0, -1).map(Number);
    console.log(findMaxAverage(nums, k));
} else {
    console.log(findMaxAverage([1, 12, -5, -6, 50, 3], 4));
}
`
  },
  {
    id: 'c',
    name: 'C',
    version: 'Clang 22 (YoWASP WASM)',
    extension: 'c',
    status: 'AVAILABLE',
    engine: 'Clang WebAssembly + WASI',
    execution_mode: 'wasm',
    description: 'Genuine LLVM/Clang compiler running client-side via WebAssembly and WASI.',
    default_template: `#include <stdio.h>

// Computes maximum contiguous subarray average of length k
double find_max_average(int nums[], int n, int k) {
    if (n < k || k <= 0) return 0.0;
    double sum = 0.0;
    for (int i = 0; i < k; i++) sum += nums[i];
    double max_sum = sum;
    for (int i = k; i < n; i++) {
        sum += nums[i] - nums[i - k];
        if (sum > max_sum) max_sum = sum;
    }
    return max_sum / k;
}

int main() {
    int a, b;
    // Supports reading two integers (e.g. 10 20 -> 30) or custom input
    if (scanf("%d %d", &a, &b) == 2) {
        printf("%d\\n", a + b);
        return 0;
    }
    int default_nums[] = {1, 12, -5, -6, 50, 3};
    printf("%.5f\\n", find_max_average(default_nums, 6, 4));
    return 0;
}
`
  },
  {
    id: 'cpp',
    name: 'C++',
    version: 'Clang++ 22 (YoWASP WASM)',
    extension: 'cpp',
    status: 'AVAILABLE',
    engine: 'Clang++ WebAssembly + WASI',
    execution_mode: 'wasm',
    description: 'Genuine LLVM/Clang++ compiler running client-side via WebAssembly and WASI.',
    default_template: `#include <iostream>
#include <vector>
#include <numeric>
#include <iomanip>

using namespace std;

// Computes maximum contiguous subarray average of length k
double findMaxAverage(const vector<int>& nums, int k) {
    if (nums.size() < (size_t)k || k <= 0) return 0.0;
    double sum = 0.0;
    for (int i = 0; i < k; ++i) sum += nums[i];
    double maxSum = sum;
    for (size_t i = k; i < nums.size(); ++i) {
        sum += nums[i] - nums[i - k];
        if (sum > maxSum) maxSum = sum;
    }
    return maxSum / k;
}

int main() {
    int a, b;
    // Supports reading two integers (e.g. 15 25 -> 40) or custom input
    if (cin >> a >> b) {
        cout << a + b << endl;
        return 0;
    }
    vector<int> default_nums = {1, 12, -5, -6, 50, 3};
    cout << fixed << setprecision(5) << findMaxAverage(default_nums, 4) << endl;
    return 0;
}
`
  },
  {
    id: 'java',
    name: 'Java',
    version: 'Java 25 (OpenJDK Javac WASM)',
    extension: 'java',
    status: 'AVAILABLE',
    engine: 'Java WebAssembly (javac + TeaVM)',
    execution_mode: 'wasm',
    description: 'Genuine OpenJDK javac compiler and JVM runtime running client-side via WebAssembly.',
    default_template: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int a = sc.nextInt();
            int b = sc.nextInt();
            System.out.println(a + b);
        } else {
            System.out.println("No input provided");
        }
        sc.close();
    }
}
`
  }
];

// Singletons for lazy-loaded engines
let _pyodidePromise = null;

/**
 * Loads Pyodide WebAssembly runtime (from local /pyodide/ or CDN fallback).
 */
async function getPyodideInstance() {
  if (_pyodidePromise) return _pyodidePromise;

  _pyodidePromise = (async () => {
    // 1. Check if window.loadPyodide is already present
    if (typeof window !== 'undefined' && !window.loadPyodide) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        // Try local public path first, fallback to CDN if network error
        script.src = '/pyodide/pyodide.js';
        script.onload = () => resolve();
        script.onerror = () => {
          console.warn('[Pyodide] Local script load failed, falling back to jsDelivr CDN...');
          const cdnScript = document.createElement('script');
          cdnScript.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
          cdnScript.onload = () => resolve();
          cdnScript.onerror = (e) => reject(new Error('Failed to load Pyodide WebAssembly script: ' + e));
          document.head.appendChild(cdnScript);
        };
        document.head.appendChild(script);
      });
    }

    if (typeof window !== 'undefined' && window.loadPyodide) {
      try {
        const pyodide = await window.loadPyodide({
          indexURL: '/pyodide/'
        });
        return pyodide;
      } catch (err) {
        console.warn('[Pyodide] Failed to initialize from /pyodide/, falling back to CDN indexURL:', err.message);
        const pyodide = await window.loadPyodide({
          indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'
        });
        return pyodide;
      }
    }

    throw new Error('Pyodide WebAssembly loader is not available in this environment.');
  })();

  return _pyodidePromise;
}

/**
 * Executes Python code using Pyodide WebAssembly.
 */
async function executePython(sourceCode, stdin = '', timeoutMs = 5000) {
  const startTime = performance.now();

  try {
    const pyodide = await getPyodideInstance();

    // Standardize input line breaks and ensure guaranteed trailing newline
    let normalizedStdin = (stdin !== null && stdin !== undefined) ? String(stdin) : '';
    normalizedStdin = normalizedStdin.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    if (normalizedStdin && !normalizedStdin.endsWith('\n')) {
      normalizedStdin += '\n';
    }

    // Set user inputs safely in Pyodide globals without string concatenation vulnerabilities
    pyodide.globals.set('__nila_stdin__', normalizedStdin);
    pyodide.globals.set('__nila_code__', sourceCode);

    const harness = `
import sys
import io
import traceback
import inspect
import re
import builtins

_raw_stdin = str(__nila_stdin__)
if _raw_stdin and not _raw_stdin.endswith('\\n'):
    _raw_stdin += '\\n'

sys.stdin = io.StringIO(_raw_stdin)
sys.stdout = io.StringIO()
sys.stderr = io.StringIO()

def _nila_input(prompt=''):
    if prompt:
        sys.stdout.write(str(prompt))
    line = sys.stdin.readline()
    if not line:
        raise EOFError("EOF when reading a line")
    return line.rstrip("\\r\\n")

builtins.input = _nila_input

__nila_status__ = "SUCCESS"
__nila_error__ = ""
__nila_scope__ = {'__name__': '__main__'}

try:
    __nila_compiled__ = compile(__nila_code__, '<solution.py>', 'exec')
    exec(__nila_compiled__, __nila_scope__)
except SyntaxError as e:
    __nila_status__ = "COMPILATION_ERROR"
    __nila_error__ = f"SyntaxError: {e.msg} (line {e.lineno})"
    sys.stderr.write(__nila_error__ + "\\n")
except Exception as e:
    __nila_status__ = "RUNTIME_ERROR"
    __nila_error__ = traceback.format_exc()
    sys.stderr.write(__nila_error__)

# Function-based solution adapter (Format B): If code ran without error but printed nothing,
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
                p = params[0]
                p_name = p.name.lower()
                if p.annotation == str or p_name in ('s', 'str', 'string', 'word', 'text', 'line', 'sentence', 'token'):
                    args = [raw_input]
                else:
                    nums = [int(x) if x.lstrip('-').isdigit() else float(x) for x in re.findall(r'-?\d+(?:\\.\d+)?', raw_input)]
                    if len(nums) > 1 or p.annotation in (list, 'list[int]', 'List[int]', 'list[float]', 'List[float]') or any(k in p_name for k in ('arr', 'nums', 'list', 'vec', 'elements', 'data')):
                        args = [nums]
                    elif len(nums) == 1:
                        args = [nums[0]]
                    else:
                        args = [raw_input]
            elif len(params) == 2:
                lines = [l.strip() for l in raw_input.split('\\n') if l.strip()]
                if len(lines) >= 2:
                    arg1_nums = [int(x) if x.lstrip('-').isdigit() else float(x) for x in re.findall(r'-?\d+(?:\\.\d+)?', lines[0])]
                    arg2_nums = [int(x) if x.lstrip('-').isdigit() else float(x) for x in re.findall(r'-?\d+(?:\\.\d+)?', lines[1])]
                    v1 = arg1_nums if len(arg1_nums) > 1 else (arg1_nums[0] if arg1_nums else lines[0])
                    v2 = arg2_nums[0] if len(arg2_nums) == 1 else (arg2_nums if len(arg2_nums) > 1 else lines[1])
                    args = [v1, v2]
                else:
                    all_nums = [int(x) if x.lstrip('-').isdigit() else float(x) for x in re.findall(r'-?\d+(?:\\.\d+)?', raw_input)]
                    if len(all_nums) == 2:
                        args = [all_nums[0], all_nums[1]]
                    elif len(all_nums) > 2:
                        args = [all_nums[:-1], all_nums[-1]]
                    else:
                        tokens = raw_input.split()
                        if len(tokens) == 2:
                            args = [tokens[0], tokens[1]]
                        else:
                            args = [raw_input, '']
            elif len(params) > 2:
                lines = [l.strip() for l in raw_input.split('\\n') if l.strip()]
                if len(lines) >= len(params):
                    args = lines[:len(params)]
                else:
                    tokens = raw_input.split()
                    if len(tokens) >= len(params):
                        args = tokens[:len(params)]
                    else:
                        args = [raw_input] + [''] * (len(params) - 1)
            
            res = target_func(*args)
            if res is not None:
                if isinstance(res, float):
                    sys.stdout.write(f"{res:.5f}\\n")
                elif isinstance(res, (list, tuple)):
                    sys.stdout.write(" ".join(str(x) for x in res) + "\\n")
                elif isinstance(res, bool):
                    sys.stdout.write(f"{res}\\n")
                else:
                    sys.stdout.write(f"{res}\\n")
        except Exception as e:
            __nila_status__ = "RUNTIME_ERROR"
            __nila_error__ = traceback.format_exc()
            sys.stderr.write(__nila_error__)

__nila_stdout__ = sys.stdout.getvalue()
__nila_stderr__ = sys.stderr.getvalue()
`;

    // Execute with timeout watchdog
    const execPromise = Promise.resolve().then(() => {
      pyodide.runPython(harness);
      const status = pyodide.globals.get('__nila_status__');
      const stdout = pyodide.globals.get('__nila_stdout__') || '';
      const stderr = pyodide.globals.get('__nila_stderr__') || '';
      return { status, stdout, stderr };
    });

    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('TIME_LIMIT_EXCEEDED')), timeoutMs);
    });

    const result = await Promise.race([execPromise, timeoutPromise]);
    const duration = Math.round(performance.now() - startTime);

    return {
      status: result.status,
      stdout: result.stdout,
      stderr: result.stderr,
      exit_code: result.status === 'SUCCESS' ? 0 : 1,
      execution_time_ms: duration,
      error_message: result.status !== 'SUCCESS' ? result.stderr : null
    };
  } catch (err) {
    const duration = Math.round(performance.now() - startTime);
    if (err.message === 'TIME_LIMIT_EXCEEDED') {
      return {
        status: 'TIME_LIMIT_EXCEEDED',
        stdout: '',
        stderr: `Time Limit Exceeded: Execution took longer than ${(timeoutMs / 1000).toFixed(1)}s limit.`,
        exit_code: 124,
        execution_time_ms: duration,
        error_message: 'Time Limit Exceeded'
      };
    }
    return {
      status: 'RUNTIME_ERROR',
      stdout: '',
      stderr: err.message || String(err),
      exit_code: 1,
      execution_time_ms: duration,
      error_message: err.message
    };
  }
}

/**
 * Executes JavaScript inside a sandboxed Web Worker.
 */
function executeJavaScript(sourceCode, stdin = '', timeoutMs = 5000) {
  return new Promise((resolve) => {
    const startTime = performance.now();

    const workerScript = `
      self.onmessage = function(e) {
        const { code, stdin } = e.data;
        const logs = [];
        const errors = [];

        function formatArg(a) {
          if (a === null) return 'null';
          if (a === undefined) return 'undefined';
          if (typeof a === 'object') {
            try { return JSON.stringify(a); } catch (e) { return String(a); }
          }
          return String(a);
        }

        const customConsole = {
          log: (...args) => logs.push(args.map(formatArg).join(' ')),
          info: (...args) => logs.push(args.map(formatArg).join(' ')),
          warn: (...args) => logs.push('[warn] ' + args.map(formatArg).join(' ')),
          error: (...args) => errors.push(args.map(formatArg).join(' '))
        };

        const inputLines = (stdin || '').split('\\n');
        let lineIdx = 0;
        const readline = () => (lineIdx < inputLines.length ? inputLines[lineIdx++] : '');
        const input = readline;

        const mockFs = {
          readFileSync: function(fd, encoding) {
            return (stdin || '');
          },
          existsSync: function() { return true; }
        };

        const mockRequire = function(moduleName) {
          if (moduleName === 'fs') return mockFs;
          throw new Error('Module ' + moduleName + ' not supported in browser sandbox.');
        };

        const mockProcess = {
          stdin: {
            read: function() { return (stdin || ''); },
            on: function() {},
            resume: function() {}
          },
          env: {},
          exit: function(code) {}
        };

        const mockExports = {};
        const mockModule = { exports: mockExports };

        self.require = mockRequire;
        self.process = mockProcess;
        self.readline = readline;
        self.input = readline;
        self.stdin = stdin;
        self.exports = mockExports;
        self.module = mockModule;

        try {
          // Pre-syntax verification
          const runner = new Function('console', 'stdin', 'require', 'process', 'exports', 'module', code);
          const t0 = performance.now();
          const ret = runner(customConsole, stdin, mockRequire, mockProcess, mockExports, mockModule);
          const elapsed = Math.round(performance.now() - t0);

          let output = logs.join('\\n');
          if (!output && ret !== undefined) {
            output = formatArg(ret);
          }

          // Format B (Function-Based Solution Adapter for JavaScript / TypeScript)
          if (!output && stdin) {
            const fnMatch = code.match(/function\\s+([A-Za-z0-9_$]+)\\s*\\(([^)]*)\\)/);
            if (fnMatch) {
              const fnName = fnMatch[1];
              const paramNames = fnMatch[2].split(',').map(s => s.trim()).filter(Boolean);
              const lines = stdin.trim().split('\\n').map(l => l.trim()).filter(Boolean);
              let args = [];
              if (paramNames.length === 2) {
                if (lines.length >= 2) {
                  const n1 = lines[0].split(/\\s+/).map(Number).filter(n => !isNaN(n));
                  const n2 = lines[1].split(/\\s+/).map(Number).filter(n => !isNaN(n));
                  args = [n1.length > 1 ? n1 : (n1.length === 1 ? n1[0] : lines[0]), n2.length === 1 ? n2[0] : (n2.length > 1 ? n2 : lines[1])];
                } else {
                  const all = stdin.trim().split(/\\s+/).map(Number).filter(n => !isNaN(n));
                  if (all.length === 2) args = [all[0], all[1]];
                  else if (all.length > 2) args = [all.slice(0, -1), all[all.length - 1]];
                }
              } else if (paramNames.length === 1) {
                const all = stdin.trim().split(/\\s+/).map(Number).filter(n => !isNaN(n));
                if (all.length > 1) args = [all];
                else if (all.length === 1) args = [all[0]];
                else args = [stdin.trim()];
              }
              if (args.length > 0) {
                try {
                  const invoker = new Function('console', 'stdin', 'require', 'process', 'exports', 'module', code + '\\n;return ' + fnName + '(...' + JSON.stringify(args) + ');');
                  const fnRet = invoker(customConsole, stdin, mockRequire, mockProcess, mockExports, mockModule);
                  if (logs.length > 0) {
                    output = logs.join('\\n');
                  } else if (fnRet !== undefined) {
                    output = formatArg(fnRet);
                  }
                } catch (_) {}
              }
            }
          }

          self.postMessage({
            status: 'SUCCESS',
            stdout: output,
            stderr: errors.join('\\n'),
            exit_code: 0,
            duration_ms: elapsed
          });
        } catch (err) {
          const isSyntax = err instanceof SyntaxError;
          self.postMessage({
            status: isSyntax ? 'COMPILATION_ERROR' : 'RUNTIME_ERROR',
            stdout: logs.join('\\n'),
            stderr: err.stack || err.message,
            exit_code: 1,
            duration_ms: 0
          });
        }
      };
    `;

    const blob = new Blob([workerScript], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);

    let isCompleted = false;

    const timer = setTimeout(() => {
      if (!isCompleted) {
        isCompleted = true;
        worker.terminate();
        URL.revokeObjectURL(workerUrl);
        const duration = Math.round(performance.now() - startTime);
        resolve({
          status: 'TIME_LIMIT_EXCEEDED',
          stdout: '',
          stderr: `Time Limit Exceeded: Execution terminated after ${(timeoutMs / 1000).toFixed(1)}s limit.`,
          exit_code: 124,
          execution_time_ms: duration,
          error_message: 'Time Limit Exceeded'
        });
      }
    }, timeoutMs);

    worker.onmessage = (e) => {
      if (!isCompleted) {
        isCompleted = true;
        clearTimeout(timer);
        worker.terminate();
        URL.revokeObjectURL(workerUrl);
        const duration = Math.max(e.data.duration_ms || 0, Math.round(performance.now() - startTime));
        resolve({
          status: e.data.status,
          stdout: e.data.stdout,
          stderr: e.data.stderr,
          exit_code: e.data.exit_code,
          execution_time_ms: duration,
          error_message: e.data.status !== 'SUCCESS' ? e.data.stderr : null
        });
      }
    };

    worker.onerror = (err) => {
      if (!isCompleted) {
        isCompleted = true;
        clearTimeout(timer);
        worker.terminate();
        URL.revokeObjectURL(workerUrl);
        const duration = Math.round(performance.now() - startTime);
        resolve({
          status: 'RUNTIME_ERROR',
          stdout: '',
          stderr: err.message || 'Worker runtime error',
          exit_code: 1,
          execution_time_ms: duration,
          error_message: err.message
        });
      }
    };

    worker.postMessage({ code: sourceCode, stdin: stdin || '' });
  });
}

/**
 * Executes TypeScript code by transpiling via Sucrase and executing in Worker.
 */
async function executeTypeScript(sourceCode, stdin = '', timeoutMs = 5000) {
  const startTime = performance.now();

  try {
    // 1. Client-side transpilation (strip TS types and convert ES module imports to CommonJS require)
    const result = transform(sourceCode, { transforms: ['typescript', 'imports'] });
    const transpiledJs = result.code;

    // 2. Execute transpiled JS in Worker
    const execResult = await executeJavaScript(transpiledJs, stdin, timeoutMs);
    execResult.execution_time_ms = Math.round(performance.now() - startTime);
    return execResult;
  } catch (err) {
    const duration = Math.round(performance.now() - startTime);
    return {
      status: 'COMPILATION_ERROR',
      stdout: '',
      stderr: `TypeScript Compilation Error:\n${err.message}`,
      exit_code: 1,
      execution_time_ms: duration,
      error_message: err.message
    };
  }
}

/**
 * Executes C / C++ code or test suite inside the Clang Web Worker.
 * Handles worker lifecycle, timeout termination watchdog, and progress events.
 */
function runInClangWorker(payload, timeoutMs = 30000, onProgress = null) {
  return new Promise((resolve) => {
    const startTime = performance.now();
    let isSettled = false;

    let worker;
    try {
      worker = new Worker(new URL('../workers/clangWorker.js', import.meta.url), {
        type: 'module'
      });
    } catch (e) {
      resolve({
        status: 'RUNTIME_ERROR',
        stdout: '',
        stderr: `Failed to spawn Clang Web Worker: ${e.message}`,
        exit_code: 1,
        execution_time_ms: 0,
        error_message: e.message
      });
      return;
    }

    const timer = setTimeout(() => {
      if (!isSettled) {
        isSettled = true;
        try { worker.terminate(); } catch (_) {}
        const duration = Math.round(performance.now() - startTime);
        resolve({
          status: 'TIME_LIMIT_EXCEEDED',
          stdout: '',
          stderr: `Time Limit Exceeded: Clang compilation/execution timed out after ${(timeoutMs / 1000).toFixed(1)}s.`,
          exit_code: 124,
          execution_time_ms: duration,
          error_message: 'Time Limit Exceeded'
        });
      }
    }, timeoutMs);

    worker.onmessage = (e) => {
      if (e.data.type === 'progress') {
        if (typeof onProgress === 'function') {
          onProgress(e.data);
        }
        return;
      }

      if (!isSettled) {
        isSettled = true;
        clearTimeout(timer);
        try { worker.terminate(); } catch (_) {}
        const duration = e.data.duration_ms || Math.round(performance.now() - startTime);

        if (e.data.type === 'test_suite_result') {
          resolve(e.data);
        } else {
          resolve({
            status: e.data.status,
            stdout: e.data.stdout || '',
            stderr: e.data.stderr || '',
            exit_code: e.data.exit_code,
            execution_time_ms: duration,
            error_message: e.data.error_message || (e.data.status !== 'SUCCESS' ? e.data.stderr : null)
          });
        }
      }
    };

    worker.onerror = (err) => {
      console.error('[Clang Worker Error details]:', err.message, err.filename, err.lineno, err.colno, err);
      if (!isSettled) {
        isSettled = true;
        clearTimeout(timer);
        try { worker.terminate(); } catch (_) {}
        const duration = Math.round(performance.now() - startTime);
        resolve({
          status: 'RUNTIME_ERROR',
          stdout: '',
          stderr: `Clang Worker Error: ${err.message || 'Worker failure'} at ${err.filename || 'unknown'}:${err.lineno || '0'}`,
          exit_code: 1,
          execution_time_ms: duration,
          error_message: err.message
        });
      }
    };

    worker.postMessage({
      id: `clang-${Date.now()}-${Math.random()}`,
      ...payload
    });
  });
}

let _activeJavaRuntime = null;

/**
 * Loads Java WebAssembly runtime from /java-wasm/
 */
async function getJavaWasmRuntime() {
  if (typeof window === 'undefined') {
    throw new Error('Java WebAssembly runner is only available in browser environments.');
  }

  if (_activeJavaRuntime) return _activeJavaRuntime;

  if (!window.JavaWasm) {
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/java-wasm/java-wasm.iife.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Java WebAssembly script (/java-wasm/java-wasm.iife.js)'));
      document.head.appendChild(script);
    });
  }

  _activeJavaRuntime = await window.JavaWasm.createRuntime({
    baseUrl: '/java-wasm/'
  });

  return _activeJavaRuntime;
}

function resetJavaWasmRuntime() {
  if (_activeJavaRuntime) {
    try { _activeJavaRuntime.destroy(); } catch (_) {}
    _activeJavaRuntime = null;
  }
}

/**
 * Executes Java source code inside in-browser Web Worker using OpenJDK javac and TeaVM WebAssembly.
 */
async function executeJava(sourceCode, stdin = '', timeoutMs = 12000) {
  const startTime = performance.now();

  try {
    const runtime = await getJavaWasmRuntime();

    const classMatch = (sourceCode || '').match(/\b(?:public\s+)?class\s+([A-Za-z0-9_$]+)/);
    const mainClass = classMatch ? classMatch[1] : 'Main';

    const normalizedStdin = stdin ? (stdin.endsWith('\n') ? stdin : stdin + '\n') : '';

    let isCompleted = false;
    const runPromise = runtime.run(sourceCode, {
      input: normalizedStdin,
      mainClass
    }).then(res => {
      isCompleted = true;
      return res;
    });

    const timeoutPromise = new Promise((resolve) => {
      setTimeout(() => {
        if (!isCompleted) {
          isCompleted = true;
          resetJavaWasmRuntime();
          const duration = Math.round(performance.now() - startTime);
          resolve({
            status: 'TIME_LIMIT_EXCEEDED',
            stdout: '',
            stderr: `Time Limit Exceeded: Execution terminated after ${(timeoutMs / 1000).toFixed(1)}s limit. Check for infinite loops or blocking I/O.`,
            exit_code: 124,
            execution_time_ms: duration,
            error_message: 'Time Limit Exceeded'
          });
        }
      }, timeoutMs);
    });

    const res = await Promise.race([runPromise, timeoutPromise]);
    const duration = Math.round(performance.now() - startTime);

    if (res.status === 'TIME_LIMIT_EXCEEDED') {
      return res;
    }

    if (!res.ok) {
      const errText = res.error || res.stderr || 'Execution failed';
      const isCompilationError = errText.includes('.java:') ||
        errText.includes('cannot find symbol') ||
        errText.includes('illegal start of') ||
        errText.includes('expected') ||
        errText.includes('should be declared in a file named');

      return {
        status: isCompilationError ? 'COMPILATION_ERROR' : 'RUNTIME_ERROR',
        stdout: res.stdout || '',
        stderr: errText,
        compilation_error: isCompilationError ? errText : null,
        exit_code: res.exitCode || 1,
        execution_time_ms: duration,
        error_message: errText
      };
    }

    return {
      status: 'SUCCESS',
      stdout: res.stdout || '',
      stderr: res.stderr || '',
      exit_code: 0,
      execution_time_ms: duration,
      error_message: null
    };
  } catch (err) {
    resetJavaWasmRuntime();
    const duration = Math.round(performance.now() - startTime);
    return {
      status: 'RUNTIME_ERROR',
      stdout: '',
      stderr: err.message || String(err),
      exit_code: 1,
      execution_time_ms: duration,
      error_message: err.message
    };
  }
}

/**
 * Central Browser Execution Dispatcher
 */
export async function executeInBrowser({ language, source_code, stdin = '', timeout_ms = 10000 }) {
  const langKey = (language || '').toLowerCase().trim();

  if (!source_code || !source_code.trim()) {
    return {
      status: 'COMPILATION_ERROR',
      stdout: '',
      stderr: 'Error: Source code cannot be empty.',
      exit_code: 1,
      execution_time_ms: 0,
      error_message: 'Source code cannot be empty.'
    };
  }

  switch (langKey) {
    case 'python':
    case 'python3':
    case 'py':
      return executePython(source_code, stdin, timeout_ms);

    case 'javascript':
    case 'js':
      return executeJavaScript(source_code, stdin, timeout_ms);

    case 'typescript':
    case 'ts':
      return executeTypeScript(source_code, stdin, timeout_ms);

    case 'c':
      return runInClangWorker({
        action: 'execute',
        language: 'c',
        compilerCmd: 'clang',
        sourceFile: 'solution.c',
        sourceCode: source_code,
        stdin: stdin || ''
      }, timeout_ms);

    case 'cpp':
    case 'c++':
      return runInClangWorker({
        action: 'execute',
        language: 'cpp',
        compilerCmd: 'clang++',
        sourceFile: 'solution.cpp',
        sourceCode: source_code,
        stdin: stdin || ''
      }, timeout_ms);

    case 'java':
      return executeJava(source_code, stdin, timeout_ms);

    default: {
      const langConfig = BROWSER_LANGUAGES.find((l) => l.id === langKey) || { name: language };
      return {
        status: 'UNSUPPORTED_LANGUAGE',
        stdout: '',
        stderr: `[Browser Execution Notice]\nWebAssembly runner is NOT AVAILABLE for ${langConfig.name}.\nLocal host compilers and external execution APIs are disabled per security policy.\n\nAvailable Browser Runtimes:\n- Python 3 (Pyodide WebAssembly)\n- JavaScript (Sandboxed Web Worker)\n- TypeScript (Client Transpiler + Worker)\n- C (Clang WebAssembly + WASI)\n- C++ (Clang++ WebAssembly + WASI)\n- Java (OpenJDK Javac + DoppioJVM)`,
        exit_code: 1,
        execution_time_ms: 0,
        error_message: `Browser WebAssembly runner not available for ${langConfig.name}.`
      };
    }
  }
}

export const executeCodeInBrowser = executeInBrowser;

/**
 * Executes a full test suite against student code client-side.
 */
export async function executeTestSuiteInBrowser({
  language,
  source_code,
  test_cases = [],
  timeout_per_case_ms = 3000
}) {
  const startTime = performance.now();
  const langKey = (language || '').toLowerCase().trim();
  const langConfig = BROWSER_LANGUAGES.find((l) => l.id === langKey) || { name: language };

  // If language is not supported in browser, report immediately without fake passes
  if (langConfig.status !== 'AVAILABLE') {
    const totalDuration = Math.round(performance.now() - startTime);
    return {
      language: langConfig.name,
      overall_status: 'UNSUPPORTED_LANGUAGE',
      total: test_cases.length,
      passed: 0,
      failed: test_cases.length,
      duration_ms: totalDuration,
      compilation_error: `Browser WebAssembly runner is not available for ${langConfig.name}. External compilers and backend execution are disabled per security policy.`,
      results: test_cases.map((tc) => ({
        id: tc.id,
        category: tc.category,
        input: tc.input,
        expected_output: tc.expected_output || tc.expected,
        actual_output: '',
        status: 'UNSUPPORTED_LANGUAGE',
        error_message: `Browser runtime unavailable for ${langConfig.name}.`,
        duration_ms: 0
      }))
    };
  }

  // If source code is empty, report compilation/source error without running sandboxes
  if (!source_code || !source_code.trim()) {
    const totalDuration = Math.round(performance.now() - startTime);
    return {
      language: langConfig.name,
      overall_status: 'COMPILATION_ERROR',
      total: test_cases.length,
      passed: 0,
      failed: test_cases.length,
      duration_ms: totalDuration,
      compilation_error: 'Source code cannot be empty. Please enter your solution before evaluating.',
      results: test_cases.map((tc) => ({
        id: tc.id,
        category: tc.category,
        input: tc.input,
        expected_output: tc.expected_output || tc.expected,
        actual_output: '',
        status: 'COMPILATION_ERROR',
        error_message: 'Source code cannot be empty.',
        duration_ms: 0
      }))
    };
  }

  // Optimized Java test execution using client-side OpenJDK javac + TeaVM WebAssembly
  if (langKey === 'java') {
    let runtime = null;
    try {
      runtime = await getJavaWasmRuntime();
      const classMatch = (source_code || '').match(/\b(?:public\s+)?class\s+([A-Za-z0-9_$]+)/);
      const mainClass = classMatch ? classMatch[1] : 'Main';

      // Probe first test case
      const firstInput = test_cases.length > 0 ? (test_cases[0].input || '') : '';
      const normFirstInput = firstInput ? (firstInput.endsWith('\n') ? firstInput : firstInput + '\n') : '';

      const probeRes = await runtime.run(source_code, {
        input: normFirstInput,
        mainClass
      });

      if (!probeRes.ok) {
        const errText = probeRes.error || probeRes.stderr || 'Java compilation error';
        const isCompilation = errText.includes('.java:') ||
          errText.includes('cannot find symbol') ||
          errText.includes('illegal start of') ||
          errText.includes('expected') ||
          errText.includes('should be declared in a file named');

        if (isCompilation) {
          const totalDuration = Math.round(performance.now() - startTime);
          return {
            language: langConfig.name,
            overall_status: 'COMPILATION_ERROR',
            total: test_cases.length,
            passed: 0,
            failed: test_cases.length,
            duration_ms: totalDuration,
            compilation_error: errText,
            results: test_cases.map((tc) => ({
              id: tc.id,
              category: tc.category,
              input: tc.input,
              expected_output: tc.expected_output || tc.expected,
              actual_output: '',
              status: 'COMPILATION_ERROR',
              error_message: errText,
              duration_ms: 0
            }))
          };
        }
      }

      // Execute each test case
      const results = [];
      let passedCount = 0;
      let failedCount = 0;

      for (let i = 0; i < test_cases.length; i++) {
        const tc = test_cases[i];
        const tcInput = tc.input !== undefined && tc.input !== null ? String(tc.input) : '';
        const normInput = tcInput ? (tcInput.endsWith('\n') ? tcInput : tcInput + '\n') : '';
        const expected = (tc.expected_output !== undefined ? tc.expected_output : tc.expected || '').trim();

        const t0 = performance.now();
        let runRes;
        if (i === 0 && probeRes.ok) {
          runRes = probeRes;
        } else {
          runRes = await runtime.run(source_code, {
            input: normInput,
            mainClass
          });
        }
        const elapsed = Math.round(performance.now() - t0);
        const actual = normalizeOutput(runRes.stdout || '');

        const isUnverified = expected.includes('UNVERIFIED') || tc.is_valid === false;
        let tcStatus = 'WRONG_ANSWER';
        let errDetail = null;

        if (!runRes.ok) {
          tcStatus = 'RUNTIME_ERROR';
          errDetail = runRes.error || runRes.stderr || 'Runtime error';
        } else if (isUnverified) {
          tcStatus = 'UNVERIFIED';
          errDetail = 'Expected output is unverified. Reference solution required.';
        } else if (isOutputMatch(actual, expected)) {
          tcStatus = 'PASSED';
        } else if (!actual && expected) {
          tcStatus = 'NO_OUTPUT';
          errDetail = 'No standard output produced by the program.';
        } else {
          tcStatus = 'WRONG_ANSWER';
          errDetail = `Expected: ${expected}, Got: ${actual}`;
        }

        if (tcStatus === 'PASSED') {
          passedCount++;
        } else if (tcStatus !== 'UNVERIFIED') {
          failedCount++;
        }

        results.push({
          id: tc.id || `TC-${i + 1}`,
          category: tc.category || 'general',
          input: tc.input,
          expected_output: expected,
          actual_output: actual,
          status: tcStatus,
          duration_ms: elapsed,
          error_message: isUnverified ? 'Expected output is unverified. Reference solution required.' : (errDetail || null)
        });
      }

      const totalDuration = Math.round(performance.now() - startTime);
      const unverifiedCount = results.filter((r) => r.status === 'UNVERIFIED').length;
      let overallStatus = 'PASSED';
      if (unverifiedCount === test_cases.length && test_cases.length > 0) {
        overallStatus = 'UNVERIFIED';
      } else if (failedCount > 0) {
        if (results.some((r) => r.status === 'RUNTIME_ERROR')) {
          overallStatus = 'RUNTIME_ERROR';
        } else if (results.some((r) => r.status === 'NO_OUTPUT')) {
          overallStatus = 'NO_OUTPUT';
        } else {
          overallStatus = 'WRONG_ANSWER';
        }
      }
      return {
        language: langConfig.name,
        overall_status: overallStatus,
        total: test_cases.length,
        passed: passedCount,
        failed: failedCount,
        duration_ms: totalDuration,
        compilation_error: null,
        results
      };
    } catch (err) {
      resetJavaWasmRuntime();
      const totalDuration = Math.round(performance.now() - startTime);
      return {
        language: langConfig.name,
        overall_status: 'RUNTIME_ERROR',
        total: test_cases.length,
        passed: 0,
        failed: test_cases.length,
        duration_ms: totalDuration,
        compilation_error: err.message,
        results: test_cases.map((tc) => ({
          id: tc.id,
          category: tc.category,
          input: tc.input,
          expected_output: tc.expected_output || tc.expected,
          actual_output: '',
          status: 'RUNTIME_ERROR',
          error_message: err.message,
          duration_ms: 0
        }))
      };
    }
  }

  // Optimized C & C++ test execution: Compiles ONCE in WebAssembly worker, runs all test vectors in WASI
  if (langKey === 'c' || langKey === 'cpp' || langKey === 'c++') {
    const isCpp = langKey === 'cpp' || langKey === 'c++';
    const suiteRes = await runInClangWorker({
      action: 'test_suite',
      language: isCpp ? 'cpp' : 'c',
      compilerCmd: isCpp ? 'clang++' : 'clang',
      sourceFile: isCpp ? 'solution.cpp' : 'solution.c',
      sourceCode: source_code,
      testCases: test_cases,
      timeoutPerCaseMs: timeout_per_case_ms
    }, Math.max(35000, test_cases.length * timeout_per_case_ms));

    if (suiteRes.status === 'COMPILATION_ERROR') {
      const totalDuration = Math.round(performance.now() - startTime);
      return {
        language: langConfig.name,
        overall_status: 'COMPILATION_ERROR',
        total: test_cases.length,
        passed: 0,
        failed: test_cases.length,
        duration_ms: totalDuration,
        compilation_error: suiteRes.stderr || suiteRes.error_message || 'Compilation Error',
        results: test_cases.map((tc) => ({
          id: tc.id,
          category: tc.category,
          input: tc.input,
          expected_output: tc.expected_output || tc.expected,
          actual_output: '',
          status: 'COMPILATION_ERROR',
          error_message: suiteRes.stderr || 'Code failed to compile.',
          duration_ms: 0
        }))
      };
    }

    if (suiteRes.type === 'test_suite_result') {
      return suiteRes;
    }

    // Fallback if timeout or runtime error occurred before/during test run
    const totalDuration = Math.round(performance.now() - startTime);
    return {
      language: langConfig.name,
      overall_status: suiteRes.status || 'RUNTIME_ERROR',
      total: test_cases.length,
      passed: 0,
      failed: test_cases.length,
      duration_ms: suiteRes.execution_time_ms || totalDuration,
      compilation_error: suiteRes.stderr || null,
      results: test_cases.map((tc) => ({
        id: tc.id,
        category: tc.category,
        input: tc.input,
        expected_output: tc.expected_output || tc.expected,
        actual_output: suiteRes.stdout || '',
        status: suiteRes.status || 'RUNTIME_ERROR',
        error_message: suiteRes.stderr || suiteRes.error_message || 'Runtime error',
        duration_ms: 0
      }))
    };
  }

  // Pre-test early compilation check (for early failure)
  const probeRun = await executeInBrowser({
    language: langKey,
    source_code,
    stdin: test_cases.length > 0 ? test_cases[0].input : '',
    timeout_ms: timeout_per_case_ms
  });

  if (probeRun.status === 'COMPILATION_ERROR') {
    const totalDuration = Math.round(performance.now() - startTime);
    return {
      language: langConfig.name,
      overall_status: 'COMPILATION_ERROR',
      total: test_cases.length,
      passed: 0,
      failed: test_cases.length,
      duration_ms: totalDuration,
      compilation_error: probeRun.stderr || probeRun.error_message || 'Compilation / Syntax Error',
      results: test_cases.map((tc) => ({
        id: tc.id,
        category: tc.category,
        input: tc.input,
        expected_output: tc.expected_output || tc.expected,
        actual_output: '',
        status: 'COMPILATION_ERROR',
        error_message: probeRun.stderr || 'Code failed to compile/parse.',
        duration_ms: 0
      }))
    };
  }

  // Evaluate each test case individually
  const results = [];
  let passedCount = 0;
  let failedCount = 0;

  for (let i = 0; i < test_cases.length; i++) {
    const tc = test_cases[i];
    const tcInput = tc.input !== undefined && tc.input !== null ? String(tc.input) : '';
    const expected = (tc.expected_output !== undefined ? tc.expected_output : tc.expected || '').trim();

    const runRes = (i === 0 && probeRun.status !== 'COMPILATION_ERROR')
      ? probeRun
      : await executeInBrowser({
          language: langKey,
          source_code,
          stdin: tcInput,
          timeout_ms: timeout_per_case_ms
        });

    const actual = normalizeOutput(runRes.stdout || '');
    const isUnverified = expected.includes('UNVERIFIED') || tc.is_valid === false;

    let tcStatus = 'WRONG_ANSWER';
    let errDetail = runRes.stderr || runRes.error_message || null;

    if (runRes.status === 'COMPILATION_ERROR') {
      tcStatus = 'COMPILATION_ERROR';
    } else if (runRes.status === 'TIME_LIMIT_EXCEEDED') {
      tcStatus = 'TIME_LIMIT_EXCEEDED';
    } else if (runRes.status === 'RUNTIME_ERROR') {
      tcStatus = 'RUNTIME_ERROR';
    } else if (isUnverified) {
      tcStatus = 'UNVERIFIED';
      errDetail = 'Expected output is unverified. Reference solution required.';
    } else if (isOutputMatch(actual, expected)) {
      tcStatus = 'PASSED';
    } else if (!actual && expected) {
      tcStatus = 'NO_OUTPUT';
      errDetail = 'No standard output produced by the program.';
    } else {
      tcStatus = 'WRONG_ANSWER';
      errDetail = `Expected: ${expected}, Got: ${actual}`;
    }

    if (tcStatus === 'PASSED') {
      passedCount++;
    } else if (tcStatus !== 'UNVERIFIED') {
      failedCount++;
    }

    results.push({
      id: tc.id || `TC-${i + 1}`,
      category: tc.category || 'general',
      input: tcInput,
      expected_output: expected,
      actual_output: actual,
      status: tcStatus,
      error_message: isUnverified ? 'Expected output is unverified. Reference solution required.' : (errDetail || null),
      duration_ms: runRes.execution_time_ms || 0
    });
  }

  const totalDuration = Math.round(performance.now() - startTime);
  const unverifiedCount = results.filter((r) => r.status === 'UNVERIFIED').length;

  let overallStatus = 'PASSED';
  if (unverifiedCount === test_cases.length && test_cases.length > 0) {
    overallStatus = 'UNVERIFIED';
  } else if (failedCount > 0) {
    if (results.some((r) => r.status === 'COMPILATION_ERROR')) {
      overallStatus = 'COMPILATION_ERROR';
    } else if (results.some((r) => r.status === 'TIME_LIMIT_EXCEEDED')) {
      overallStatus = 'TIME_LIMIT_EXCEEDED';
    } else if (results.some((r) => r.status === 'RUNTIME_ERROR')) {
      overallStatus = 'RUNTIME_ERROR';
    } else if (results.some((r) => r.status === 'NO_OUTPUT')) {
      overallStatus = 'NO_OUTPUT';
    } else {
      overallStatus = 'WRONG_ANSWER';
    }
  }

  return {
    language: langConfig.name,
    overall_status: overallStatus,
    total: test_cases.length,
    passed: passedCount,
    failed: failedCount,
    duration_ms: totalDuration,
    compilation_error: null,
    results
  };
}

/**
 * Executes a trusted reference solution in the browser's WebAssembly / sandboxed environment
 * against a batch of generated test case inputs, capturing raw actual outputs for user review.
 *
 * Guarantees:
 * - Isolated browser execution (Pyodide, Web Worker, WASI Clang, TeaVM OpenJDK)
 * - Zero host subprocesses, zero paid APIs
 * - Explicit error reporting (never silently converts errors into valid outputs)
 */
export async function executeReferenceSolution({
  language,
  source_code,
  test_cases = [],
  timeout_per_case_ms = 4000,
  problemStatement = ''
}) {
  const startTime = performance.now();
  const langKey = (language || '').toLowerCase().trim();
  const langConfig = BROWSER_LANGUAGES.find((l) => l.id === langKey) || { name: language, status: 'NOT AVAILABLE' };

  if (!source_code || !source_code.trim()) {
    return {
      ok: false,
      language: langConfig.name,
      overall_status: 'COMPILATION_ERROR',
      compilation_error: 'Reference solution code cannot be empty.',
      duration_ms: 0,
      results: []
    };
  }

  if (langConfig.status !== 'AVAILABLE') {
    return {
      ok: false,
      language: langConfig.name,
      overall_status: 'UNSUPPORTED_LANGUAGE',
      compilation_error: `Browser WebAssembly runner is not available for ${langConfig.name}.`,
      duration_ms: 0,
      results: []
    };
  }

  if (!test_cases || test_cases.length === 0) {
    return {
      ok: false,
      language: langConfig.name,
      overall_status: 'NO_TEST_CASES',
      compilation_error: 'No test case vectors provided to execute.',
      duration_ms: 0,
      results: []
    };
  }

  // Optimized Java reference execution
  if (langKey === 'java') {
    try {
      const runtime = await getJavaWasmRuntime();
      const classMatch = (source_code || '').match(/\b(?:public\s+)?class\s+([A-Za-z0-9_$]+)/);
      const mainClass = classMatch ? classMatch[1] : 'Main';

      // Early probe
      const firstInput = (test_cases && test_cases.length > 0 && test_cases[0].input) ? test_cases[0].input : '';
      const normFirstInput = firstInput ? (String(firstInput).endsWith('\n') ? String(firstInput) : String(firstInput) + '\n') : '';
      const probeRes = await runtime.run(source_code, {
        input: normFirstInput,
        mainClass
      });

      if (!probeRes.ok) {
        const errText = probeRes.error || probeRes.stderr || 'Java compilation error';
        const isCompilation = errText.includes('.java:') ||
          errText.includes('cannot find symbol') ||
          errText.includes('illegal start of') ||
          errText.includes('expected') ||
          errText.includes('should be declared in a file named');

        if (isCompilation) {
          return {
            ok: false,
            language: langConfig.name,
            overall_status: 'COMPILATION_ERROR',
            compilation_error: errText,
            duration_ms: Math.round(performance.now() - startTime),
            results: test_cases.map((tc) => ({
              id: tc.id,
              category: tc.category,
              input: tc.input,
              proposed_output: '',
              status: 'COMPILATION_ERROR',
              error_message: errText,
              duration_ms: 0
            }))
          };
        }
      }

      const results = [];
      for (let i = 0; i < test_cases.length; i++) {
        const tc = test_cases[i];
        if (tc.validation_status === 'INVALID_INPUT') {
          results.push({
            id: tc.id || `TC-${i + 1}`,
            category: tc.category || 'general',
            input: tc.input,
            proposed_output: '',
            status: 'INVALID_INPUT',
            validation_status: 'INVALID_INPUT',
            validation_message: tc.validation_message || 'Input validation failed.',
            error_message: tc.validation_message || 'Input validation failed: structurally invalid input rejected.',
            duration_ms: 0
          });
          continue;
        }

        const tcInput = tc.input !== undefined && tc.input !== null ? String(tc.input) : '';
        const normInput = tcInput ? (tcInput.endsWith('\n') ? tcInput : tcInput + '\n') : '';

        const t0 = performance.now();
        const runRes = (i === 0 && probeRes.ok)
          ? probeRes
          : await runtime.run(source_code, { input: normInput, mainClass });
        const elapsed = Math.round(performance.now() - t0);
        const actual = normalizeOutput(runRes.stdout || '');
        let status = 'SUCCESS';
        let errMsg = null;
        if (!runRes.ok) {
          status = 'RUNTIME_ERROR';
          errMsg = runRes.error || runRes.stderr || 'Runtime error';
        } else if (!actual) {
          status = 'EMPTY_OUTPUT';
          errMsg = 'Program executed successfully but produced no standard output.';
        } else if (hasUnintendedUndefinedOrNaN(actual, problemStatement)) {
          status = 'EXECUTION_FAILED';
          errMsg = 'Reference solution output contains unintended undefined or NaN values.';
        } else {
          status = 'SUCCESS';
          errMsg = null;
        }

        results.push({
          id: tc.id || `TC-${i + 1}`,
          category: tc.category || 'general',
          input: tc.input,
          proposed_output: actual,
          status: status,
          validation_status: tc.validation_status || 'VALID',
          validation_message: tc.validation_message || null,
          error_message: errMsg,
          duration_ms: elapsed
        });
      }

      return {
        ok: results.every((r) => r.status === 'SUCCESS'),
        language: langConfig.name,
        overall_status: results.every((r) => r.status === 'SUCCESS') ? 'SUCCESS' : 'HAS_ERRORS',
        compilation_error: null,
        duration_ms: Math.round(performance.now() - startTime),
        results
      };
    } catch (err) {
      resetJavaWasmRuntime();
      return {
        ok: false,
        language: langConfig.name,
        overall_status: 'RUNTIME_ERROR',
        compilation_error: err.message,
        duration_ms: Math.round(performance.now() - startTime),
        results: test_cases.map((tc) => ({
          id: tc.id,
          category: tc.category,
          input: tc.input,
          proposed_output: '',
          status: 'RUNTIME_ERROR',
          error_message: err.message,
          duration_ms: 0
        }))
      };
    }
  }

  // Optimized C & C++ reference execution (YoWASP Clang worker)
  if (langKey === 'c' || langKey === 'cpp' || langKey === 'c++') {
    const isCpp = langKey === 'cpp' || langKey === 'c++';
    const suiteRes = await runInClangWorker({
      action: 'test_suite',
      language: isCpp ? 'cpp' : 'c',
      compilerCmd: isCpp ? 'clang++' : 'clang',
      sourceFile: isCpp ? 'reference.cpp' : 'reference.c',
      sourceCode: source_code,
      testCases: test_cases,
      timeoutPerCaseMs: timeout_per_case_ms
    }, Math.max(35000, test_cases.length * timeout_per_case_ms));

    if (suiteRes.status === 'COMPILATION_ERROR') {
      return {
        ok: false,
        language: langConfig.name,
        overall_status: 'COMPILATION_ERROR',
        compilation_error: suiteRes.stderr || suiteRes.error_message || 'Compilation failed.',
        duration_ms: Math.round(performance.now() - startTime),
        results: test_cases.map((tc) => ({
          id: tc.id,
          category: tc.category,
          input: tc.input,
          proposed_output: '',
          status: 'COMPILATION_ERROR',
          error_message: suiteRes.stderr || 'Code failed to compile.',
          duration_ms: 0
        }))
      };
    }

    if (suiteRes.type === 'test_suite_result') {
      const results = (suiteRes.results || []).map((r, idx) => {
        const tc = test_cases.find((t) => t.id === r.id) || test_cases[idx] || {};
        if (tc.validation_status === 'INVALID_INPUT') {
          return {
            id: r.id,
            category: r.category,
            input: r.input,
            proposed_output: '',
            status: 'INVALID_INPUT',
            validation_status: 'INVALID_INPUT',
            validation_message: tc.validation_message || 'Input validation failed: structurally invalid input rejected.',
            error_message: tc.validation_message || 'Input validation failed: structurally invalid input rejected.',
            duration_ms: 0
          };
        }
        const out = normalizeOutput(r.actual_output || '');
        const isRuntimeErr = r.status === 'RUNTIME_ERROR';
        let status = 'SUCCESS';
        let errMsg = null;

        if (isRuntimeErr) {
          status = 'RUNTIME_ERROR';
          errMsg = r.error_message || 'Runtime execution error';
        } else if (!out) {
          status = 'EMPTY_OUTPUT';
          errMsg = 'Program produced no standard output.';
        } else if (hasUnintendedUndefinedOrNaN(out, problemStatement)) {
          status = 'EXECUTION_FAILED';
          errMsg = 'Reference solution output contains unintended undefined or NaN values.';
        } else {
          status = 'SUCCESS';
          errMsg = null;
        }

        return {
          id: r.id,
          category: r.category,
          input: r.input,
          proposed_output: out,
          status: status,
          validation_status: tc.validation_status || 'VALID',
          validation_message: tc.validation_message || null,
          error_message: errMsg,
          duration_ms: r.duration_ms || 0
        };
      });

      return {
        ok: results.every((r) => r.status === 'SUCCESS'),
        language: langConfig.name,
        overall_status: results.every((r) => r.status === 'SUCCESS') ? 'SUCCESS' : 'HAS_ERRORS',
        compilation_error: null,
        duration_ms: Math.round(performance.now() - startTime),
        results
      };
    }

    return {
      ok: false,
      language: langConfig.name,
      overall_status: 'RUNTIME_ERROR',
      compilation_error: suiteRes.error_message || suiteRes.stderr || 'C/C++ WebAssembly execution failed.',
      duration_ms: Math.round(performance.now() - startTime),
      results: test_cases.map((tc, i) => ({
        id: tc.id || `TC-${i + 1}`,
        category: tc.category || 'general',
        input: tc.input,
        proposed_output: '',
        status: 'RUNTIME_ERROR',
        error_message: suiteRes.error_message || suiteRes.stderr || 'C/C++ WebAssembly execution failed.',
        duration_ms: 0
      }))
    };
  }

  // General sequential runner for Python, JavaScript, TypeScript
  const results = [];
  for (let i = 0; i < test_cases.length; i++) {
    const tc = test_cases[i];
    if (tc.validation_status === 'INVALID_INPUT') {
      results.push({
        id: tc.id || `TC-${i + 1}`,
        category: tc.category || 'general',
        input: tc.input,
        proposed_output: '',
        status: 'INVALID_INPUT',
        validation_status: 'INVALID_INPUT',
        validation_message: tc.validation_message || 'Input validation failed: structurally invalid input rejected.',
        error_message: tc.validation_message || 'Input validation failed: structurally invalid input rejected.',
        duration_ms: 0
      });
      continue;
    }

    const tcInput = (tc.input !== undefined && tc.input !== null) ? String(tc.input) : '';
    const runRes = await executeInBrowser({
      language: langKey,
      source_code,
      stdin: tcInput,
      timeout_ms: timeout_per_case_ms
    });

    const isCompilation = runRes.status === 'COMPILATION_ERROR';
    if (isCompilation && i === 0) {
      return {
        ok: false,
        language: langConfig.name,
        overall_status: 'COMPILATION_ERROR',
        compilation_error: runRes.stderr || runRes.error_message || 'Compilation error.',
        duration_ms: Math.round(performance.now() - startTime),
        results: test_cases.map((t) => ({
          id: t.id,
          category: t.category,
          input: t.input,
          proposed_output: '',
          status: 'COMPILATION_ERROR',
          error_message: runRes.stderr || 'Syntax/compilation error',
          duration_ms: 0
        }))
      };
    }

    const actual = normalizeOutput(runRes.stdout || '');
    let status = runRes.status;
    let errMsg = runRes.error_message || runRes.stderr || null;

    if (runRes.status === 'SUCCESS') {
      if (!actual) {
        status = 'EMPTY_OUTPUT';
        errMsg = 'Program executed cleanly but produced no standard output.';
      } else if (hasUnintendedUndefinedOrNaN(actual, problemStatement)) {
        status = 'EXECUTION_FAILED';
        errMsg = 'Reference solution output contains unintended undefined or NaN values.';
      } else {
        status = 'SUCCESS';
        errMsg = null;
      }
    }

    results.push({
      id: tc.id || `TC-${i + 1}`,
      category: tc.category || 'general',
      input: tc.input,
      proposed_output: actual,
      status: status,
      validation_status: tc.validation_status || 'VALID',
      validation_message: tc.validation_message || null,
      error_message: errMsg,
      duration_ms: runRes.execution_time_ms || 0
    });
  }

  const allSuccess = results.length > 0 && results.every((r) => r.status === 'SUCCESS');
  return {
    ok: allSuccess,
    language: langConfig.name,
    overall_status: allSuccess ? 'SUCCESS' : 'HAS_ERRORS',
    compilation_error: null,
    duration_ms: Math.round(performance.now() - startTime),
    results
  };
}

import { classifyExecutionResult } from './outputCaptureEngine.js';
import { evaluateSuite } from './studentEvaluationEngine.js';
import { executeReferenceSuite } from './referenceExecutionEngine.js';
import {
  VERIFICATION_STATUSES,
  canApproveResult,
  markTestCasesVerified,
  isSuiteReadyForEvaluation
} from './verificationManager.js';

export {
  classifyExecutionResult,
  evaluateSuite,
  executeReferenceSuite,
  VERIFICATION_STATUSES,
  canApproveResult,
  markTestCasesVerified,
  isSuiteReadyForEvaluation
};

export default {
  executeInBrowser,
  executeTestSuiteInBrowser,
  executeReferenceSolution,
  normalizeOutput,
  isOutputMatch,
  classifyExecutionResult,
  evaluateSuite,
  executeReferenceSuite,
  VERIFICATION_STATUSES,
  canApproveResult,
  markTestCasesVerified,
  isSuiteReadyForEvaluation,
  BROWSER_LANGUAGES
};
 
