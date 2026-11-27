# Running Nila TestLab — Operational & Execution Guide

This document describes how to launch, verify, and operate Nila TestLab on Windows.

---

## 1. Quick Start

### Start Backend (FastAPI on Port 8000)
```powershell
# In project root: D:\nila testlab
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```
Verify:
```powershell
curl.exe http://127.0.0.1:8000/api/health
```

### Start Frontend (Vite React on Port 5173)
```powershell
cd frontend
npm.cmd run dev
```
Open in browser: `http://localhost:5173`

---

## 2. Automated Test Suites

### Complete 18-Language Verification Suite
Runs 14 comprehensive tests covering API health, language discovery, compilation, execution, error rejection, timeout handling, and test harness evaluation:
```powershell
python test_all_18_languages_full.py
```

### End-to-End API Integration Suite
```powershell
python test_integration.py
```

### Security Vector Tests (Path traversal, command injection, resource leaks)
```powershell
python test_security_vectors.py
```

---

## 3. UI Navigation & Workflow

1. **Dashboard** (`/`):
   View system health, active language runtime, and quick stats.
2. **Lab Exercise Input** (`/lab-exercise`):
   Enter problem statement, configure parameters, or upload problem PDF/TXT files.
3. **Question Analysis** (`/question-analysis`):
   Deterministic AST rule-based pattern extraction (Sliding Window, Two Pointer, Dynamic Programming, etc.).
4. **Test Suite Generator** (`/test-case-generator`):
   Generate comprehensive test cases categorized into Basic, Edge, and Stress vectors.
5. **Test Case Viewer** (`/test-case-viewer`):
   Inspect, edit, copy, and export test cases (JSON, CSV, Plain Text).
6. **Code Playground** (`/code-playground`):
   Multi-language editor with syntax check, line numbers, template reset, and manual **Run Code** button with real subprocess output.
7. **Test Execution** (`/test-execution`):
   Runs submitted student code against each test case separately, comparing actual vs expected stdout.
8. **History** (`/history`):
   IndexedDB persistence for saving, restoring, and deleting past problem sessions.

