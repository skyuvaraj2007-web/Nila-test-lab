# Nila TestLab — Programming Language Runtimes & Compiler Setup Guide

This document details the configuration, runtime architecture, and prerequisites for all 18 programming languages supported in Nila TestLab.

---

## 1. Architecture Overview

Nila TestLab executes code in an **isolated subprocess runner** with:
- **Zero in-process execution**: Student code is never evaluated or executed inside the FastAPI primary thread.
- **Temporary directory sandboxing**: Every execution runs inside a transient directory (`nila_runner_*` or `nila_testrun_*`) that is destroyed immediately after execution.
- **Wall-clock timeout bounding**: Strict timeouts (5.0s – 7.0s for interactive manual playground runs; 3.0s – 4.0s per test case in test harness).
- **Environment sanitization**: API keys, credentials, and parent environment variables are stripped from student processes.
- **Output truncation**: 64 KB limit to prevent memory exhaustion from infinite printing loops.

---

## 2. 18-Language Status Matrix

| # | Language | Status | Runtime / Compiler | Path / Detection Mode | Verification Method |
|---|---|---|---|---|---|
| 1 | **Python 3** | **AVAILABLE** | CPython 3.15.1 | System PATH (`python.exe`) | Subprocess `-I` isolated execution |
| 2 | **JavaScript** | **AVAILABLE** | Node.js v24.22.1 LTS | `C:\Program Files\nodejs\node.exe` | Isolated `node.exe` execution |
| 3 | **TypeScript** | **AVAILABLE** | TypeScript 5.3+ (TSX) | `frontend/node_modules/tsx` | JIT compilation via `tsx` runner |
| 4 | **Java** | **AVAILABLE** | Eclipse Adoptium OpenJDK 21.0.5 | `runtimes/java/jdk-21.0.5+11/bin` | Isolated `javac.exe` + `java.exe` |
| 5 | **PHP** | **AVAILABLE** | PHP 8.3.14 CLI | `runtimes/php/php.exe` | Subprocess `php.exe -f` |
| 6 | **Ruby** | **AVAILABLE** | Ruby 3.3.6 CLI | `runtimes/ruby/.../bin/ruby.exe` | Subprocess `ruby.exe` |
| 7 | **Kotlin** | **AVAILABLE** | Kotlin 2.1.0 JVM Compiler | `runtimes/kotlin/kotlinc/lib` | JVM bytecode compilation + JRE 21 run |
| 8 | **Scala** | **AVAILABLE** | Scala CLI 1.19.0 / Scala 3.10 | `runtimes/scala/scala-cli.exe` | Native Scala CLI sandbox runner |
| 9 | **SQL** | **AVAILABLE** | PostgreSQL 18.6 / SQLite 3 | `C:\Program Files\PostgreSQL\18\bin` | Query parsing & tabular execution |
| 10 | **C** | **NOT AVAILABLE** | MinGW GCC 16.2.0 | `D:\mingw64\bin\gcc.exe` | Restricted by Windows Smart App Control |
| 11 | **C++** | **NOT AVAILABLE** | MinGW G++ 16.2.0 | `D:\mingw64\bin\g++.exe` | Restricted by Windows Smart App Control |
| 12 | **Go** | **NOT AVAILABLE** | Go 1.22.6 SDK | `runtimes/go/go/bin/go.exe` | Restricted by Windows Smart App Control |
| 13 | **Rust** | **NOT AVAILABLE** | Rustc toolchain | Not installed | Install via rustup (https://rustup.rs) |
| 14 | **C#** | **NOT AVAILABLE** | .NET 8 SDK | Not installed | Install via https://dot.net |
| 15 | **Swift** | **NOT AVAILABLE** | Swift for Windows | Not installed | Install via https://swift.org/download |
| 16 | **Dart** | **NOT AVAILABLE** | Dart SDK | Not installed | Install via https://dart.dev/get-dart |
| 17 | **R** | **NOT AVAILABLE** | Rscript 4.3+ | Not installed | Install via https://cloud.r-project.org |
| 18 | **Perl** | **NOT AVAILABLE** | Strawberry Perl | Not installed | Install via https://strawberryperl.com |

---

## 3. Windows 11 Smart App Control (SAC) Advisory

On Windows 11, **Smart App Control (SAC)** is active by default. SAC allows digitally signed and reputable executables (`python.exe`, `node.exe`, `java.exe`, `php.exe`, `ruby.exe`, `scala-cli.exe`, `psql.exe`) to execute, but intercepts and blocks dynamically generated unsigned `.exe` binaries created on the local file system (such as `gcc.exe` producing `a.exe` or `go run` creating temporary `main.exe` files).

### Recommended Solutions for Production Hosting:
1. **Containerized Linux Deployment (Recommended)**:
   Deploy Nila TestLab inside a lightweight Docker container or WSL2 Debian/Ubuntu instance where all 18 compilers run natively without Windows PE binary restrictions.
2. **Dedicated Cloud VM Sandbox**:
   Host the execution runner on an isolated Linux worker (e.g., using `isolate` sandbox or gVisor) connected via a secure RPC queue.

---

## 4. How to Install Additional Languages

### C# (.NET 8 SDK)
```powershell
winget install Microsoft.DotNet.SDK.8
# Verify:
dotnet --version
```

### Rust
```powershell
winget install Rustlang.Rustup
rustup-init.exe -y
# Verify:
rustc --version
```

### Dart
```powershell
winget install Dart.DartSDK
# Verify:
dart --version
```

### Perl
```powershell
winget install StrawberryPerl.StrawberryPerl
# Verify:
perl -v
```

### R
```powershell
winget install RProject.R
# Verify:
Rscript --version
```

