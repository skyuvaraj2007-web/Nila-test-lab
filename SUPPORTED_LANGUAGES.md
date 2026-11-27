# Nila TestLab — Supported Programming Languages & Specifications

This document defines the language specifications, canonical file extensions, execution runtimes, and sample templates for all 18 languages supported in Nila TestLab.

---

## 1. Supported Languages Matrix

| ID | Display Name | Version | Extension | Status | Compiler / Execution Method |
|---|---|---|---|---|---|
| `python` | Python 3 (CPython) | 3.15.1 | `.py` | **AVAILABLE** | Subprocess `-I` isolated CPython |
| `javascript` | JavaScript (Node.js LTS) | Node 24.22.1 | `.js` | **AVAILABLE** | Node.js V8 execution |
| `typescript` | TypeScript (5.3 Node) | 5.3+ (TSX) | `.ts` | **AVAILABLE** | JIT execution via TSX / Node.js |
| `java` | Java (OpenJDK 21) | 21.0.5 | `.java` | **AVAILABLE** | Adoptium OpenJDK `javac` + `java` |
| `php` | PHP (8.3) | 8.3.14 CLI | `.php` | **AVAILABLE** | PHP CLI subprocess runner |
| `ruby` | Ruby (3.3) | 3.3.6 CLI | `.rb` | **AVAILABLE** | Ruby CLI subprocess runner |
| `kotlin` | Kotlin (2.1 JVM) | 2.1.0 (JVM 21) | `.kt` | **AVAILABLE** | Kotlin JVM Compiler + OpenJDK 21 |
| `scala` | Scala (3.10 JVM) | 3.10.1 | `.scala` | **AVAILABLE** | Scala CLI sandbox runner |
| `sql` | SQL (PostgreSQL / SQLite) | PostgreSQL 18.6 / SQLite 3 | `.sql` | **AVAILABLE** | PostgreSQL `psql` / in-memory SQLite |
| `cpp` | C++ (GCC C++20) | 16.2 (MinGW) | `.cpp` | **NOT AVAILABLE** | MinGW G++ 16.2 (SAC restricted) |
| `c` | C (GCC 16.2) | C17 (MinGW GCC) | `.c` | **NOT AVAILABLE** | MinGW GCC 16.2 (SAC restricted) |
| `go` | Go (1.22) | 1.22.6 | `.go` | **NOT AVAILABLE** | Go 1.22 SDK (SAC restricted) |
| `rust` | Rust (Stable) | 1.83 | `.rs` | **NOT AVAILABLE** | rustc compiler |
| `csharp` | C# (.NET 8) | .NET 8 | `.cs` | **NOT AVAILABLE** | .NET 8 SDK |
| `swift` | Swift (5.9) | 5.9 | `.swift` | **NOT AVAILABLE** | Swift for Windows |
| `dart` | Dart (3.2) | 3.2 | `.dart` | **NOT AVAILABLE** | Dart SDK |
| `r` | R (4.3) | 4.3 | `.r` | **NOT AVAILABLE** | Rscript |
| `perl` | Perl (5.38) | 5.38 | `.pl` | **NOT AVAILABLE** | Strawberry Perl |

---

## 2. API Contract & Response Models

### `GET /api/languages`
Returns the complete list of all 18 languages with dynamic status indicators:
```json
{
  "languages": [
    {
      "id": "python",
      "name": "Python 3 (CPython)",
      "version": "3.15.1",
      "extension": "py",
      "status": "AVAILABLE",
      "compiler_path": "C:\\...\\python.exe",
      "compiler_version": "Python 3.15.1",
      "execution_mode": "native",
      "install_guide": null,
      "default_template": "def find_max_average(nums: list[int], k: int) -> float:\n..."
    },
    {
      "id": "csharp",
      "name": "C# (.NET 8)",
      "version": ".NET 8",
      "extension": "cs",
      "status": "NOT AVAILABLE",
      "compiler_path": null,
      "compiler_version": null,
      "execution_mode": "native",
      "install_guide": "Install .NET 8 SDK from https://dot.net",
      "default_template": "public class Solution {\n..."
    }
  ]
}
```

### `POST /api/execute`
Executes single code snippet in Code Playground:
```json
{
  "language": "java",
  "source_code": "public class Solution { public static void main(String[] args) { System.out.println(42); } }",
  "stdin": ""
}
```

Response:
```json
{
  "success": true,
  "status": "SUCCESS",
  "stdout": "42\n",
  "stderr": "",
  "compilation_output": null,
  "execution_time_ms": 186.56,
  "exit_code": 0,
  "message": "Execution completed successfully."
}
```

### `POST /api/execute-tests`
Runs student's submitted code against each test case vector:
```json
{
  "language": "python",
  "source_code": "def find_max_average(nums, k): ...",
  "test_cases": [
    { "id": "tc-1", "category": "Basic", "input": "nums = [1, 12, -5, -6, 50, 3], k = 4", "expected_output": "12.75000" }
  ],
  "timeout_per_case": 3.0
}
```

