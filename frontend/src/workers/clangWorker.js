import { WASI, File, OpenFile, ConsoleStdout } from '@bjorn3/browser_wasi_shim';

let _clangBundlePromise = null;

function normalizeOutput(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .replace(/^\n+|\n+$/g, '');
}

function isOutputMatch(actual, expected) {
  const normA = normalizeOutput(actual);
  const normE = normalizeOutput(expected);

  if (normA === normE) return true;
  if (!normA && !normE) return true;
  if (!normA || !normE) return false;

  if (!/\s/.test(normA) && !/\s/.test(normE)) {
    const numA = Number(normA);
    const numE = Number(normE);
    if (Number.isFinite(numA) && Number.isFinite(numE)) {
      return Math.abs(numA - numE) < 1e-4;
    }
  }

  return false;
}

async function getClangBundle() {
  if (!_clangBundlePromise) {
    const dynamicImport = new Function('url', 'return import(url)');
    _clangBundlePromise = dynamicImport('/clang/bundle.js');
  }
  return _clangBundlePromise;
}

self.onmessage = async (e) => {
  const {
    id,
    action, // 'execute' or 'test_suite'
    language,
    compilerCmd, // 'clang' or 'clang++'
    sourceFile, // 'solution.c' or 'solution.cpp'
    sourceCode,
    stdin = '',
    testCases = [],
    timeoutPerCaseMs = 3000
  } = e.data;

  try {
    // 1. Dynamic lazy-load of Clang bundle
    const { runClang } = await getClangBundle();

    let compilerStderr = '';
    const decoder = new TextDecoder();

    const virtualFiles = {};
    virtualFiles[sourceFile] = sourceCode;

    // 2. Compile C/C++ source to WebAssembly
    let files;
    try {
      const compileArgs = compilerCmd === 'clang++'
        ? ['clang++', '-O2', '-fno-exceptions', sourceFile, '-o', 'main.wasm']
        : ['clang', '-O2', sourceFile, '-o', 'main.wasm'];
      files = await runClang(compileArgs, virtualFiles, {
        stderr: (bytes) => {
          if (bytes) compilerStderr += decoder.decode(bytes);
        },
        fetchProgress: ({ doneLength, totalLength }) => {
          self.postMessage({
            type: 'progress',
            id,
            percent: Math.round((doneLength / totalLength) * 100),
            message: `Fetching Clang WebAssembly runtime: ${Math.round((doneLength / totalLength) * 100)}%`
          });
        }
      });
    } catch (compileErr) {
      // Clang exited with non-zero status
      self.postMessage({
        type: 'result',
        id,
        status: 'COMPILATION_ERROR',
        stdout: '',
        stderr: compilerStderr.trim() || compileErr.message || 'Compilation error.',
        exit_code: 1,
        duration_ms: 0,
        error_message: compilerStderr.trim() || 'Compilation failed.'
      });
      return;
    }

    const wasmBinary = files ? files['main.wasm'] : null;
    if (!wasmBinary) {
      self.postMessage({
        type: 'result',
        id,
        status: 'COMPILATION_ERROR',
        stdout: '',
        stderr: compilerStderr.trim() || 'Compilation failed to generate executable binary.',
        exit_code: 1,
        duration_ms: 0
      });
      return;
    }

    // Compile WebAssembly Module
    const wasmModule = await WebAssembly.compile(wasmBinary);

    // ----------------------------------------------------
    // Action A: Single Run (Code Playground)
    // ----------------------------------------------------
    if (action === 'execute') {
      const stdinNormalized = stdin && !stdin.endsWith('\n') ? stdin + '\n' : stdin;
      const stdinBytes = new TextEncoder().encode(stdinNormalized || '');
      const stdinFile = new OpenFile(new File(stdinBytes));
      let stdoutLines = [];
      let stderrLines = [];

      const stdoutFile = ConsoleStdout.lineBuffered((line) => stdoutLines.push(line));
      const stderrFile = ConsoleStdout.lineBuffered((line) => stderrLines.push(line));

      const wasi = new WASI(['main.wasm'], [], [stdinFile, stdoutFile, stderrFile]);
      const instance = await WebAssembly.instantiate(wasmModule, {
        wasi_snapshot_preview1: wasi.wasiImport
      });

      const startTime = performance.now();
      let exitCode = 0;
      let runtimeError = null;

      try {
        exitCode = wasi.start(instance);
      } catch (runErr) {
        runtimeError = runErr.message || String(runErr);
        exitCode = 1;
      }
      const duration = Math.round(performance.now() - startTime);

      self.postMessage({
        type: 'result',
        id,
        status: runtimeError ? 'RUNTIME_ERROR' : 'SUCCESS',
        stdout: stdoutLines.join('\n'),
        stderr: runtimeError ? (stderrLines.join('\n') ? `${stderrLines.join('\n')}\n${runtimeError}` : runtimeError) : stderrLines.join('\n'),
        exit_code: exitCode,
        duration_ms: duration,
        wasm_size: wasmBinary.length,
        error_message: runtimeError
      });
      return;
    }

    // ----------------------------------------------------
    // Action B: Test Suite Execution (Test Execution Harness)
    // ----------------------------------------------------
    if (action === 'test_suite') {
      const suiteStartTime = performance.now();
      const results = [];
      let passedCount = 0;
      let failedCount = 0;

      for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i];
        const tcInput = tc.input !== undefined && tc.input !== null ? String(tc.input) : '';
        const expected = (tc.expected_output !== undefined ? tc.expected_output : tc.expected || '').trim();

        // Ensure stdin is newline-terminated so C/C++ cin/scanf reads flush correctly
        const tcInputNormalized = tcInput && !tcInput.endsWith('\n') ? tcInput + '\n' : tcInput;
        const stdinBytes = new TextEncoder().encode(tcInputNormalized);
        const stdinFile = new OpenFile(new File(stdinBytes));
        let stdoutLines = [];
        let stderrLines = [];

        const stdoutFile = ConsoleStdout.lineBuffered((line) => stdoutLines.push(line));
        const stderrFile = ConsoleStdout.lineBuffered((line) => stderrLines.push(line));

        const wasi = new WASI(['main.wasm'], [], [stdinFile, stdoutFile, stderrFile]);
        const instance = await WebAssembly.instantiate(wasmModule, {
          wasi_snapshot_preview1: wasi.wasiImport
        });

        const tcStart = performance.now();
        let tcExitCode = 0;
        let tcRuntimeErr = null;

        try {
          tcExitCode = wasi.start(instance);
        } catch (trapErr) {
          tcRuntimeErr = trapErr.message || String(trapErr);
          tcExitCode = 1;
        }

        const tcDuration = Math.round(performance.now() - tcStart);
        const actual = normalizeOutput(stdoutLines.join('\n'));

        const isUnverified = expected.includes('UNVERIFIED') || tc.is_valid === false;
        let tcStatus = 'WRONG_ANSWER';
        let errDetail = null;

        if (tcRuntimeErr || tcExitCode !== 0) {
          tcStatus = 'RUNTIME_ERROR';
          errDetail = tcRuntimeErr || stderrLines.join('\n') || `Process exited with error code ${tcExitCode}`;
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
          error_message: tcStatus === 'UNVERIFIED' ? 'Expected output is unverified. Reference solution required.' : (errDetail || stderrLines.join('\n') || null),
          duration_ms: tcDuration
        });
      }

      const totalDuration = Math.round(performance.now() - suiteStartTime);
      const unverifiedCount = results.filter((r) => r.status === 'UNVERIFIED').length;

      let overallStatus = 'PASSED';
      if (unverifiedCount === testCases.length && testCases.length > 0) {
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

      self.postMessage({
        type: 'test_suite_result',
        id,
        language: compilerCmd === 'clang' ? 'C' : 'C++',
        overall_status: overallStatus,
        total: testCases.length,
        passed: passedCount,
        failed: failedCount,
        duration_ms: totalDuration,
        compilation_error: null,
        results
      });
      return;
    }
  } catch (err) {
    if (action === 'test_suite') {
      self.postMessage({
        type: 'test_suite_result',
        id,
        language: compilerCmd === 'clang' ? 'C' : 'C++',
        overall_status: 'RUNTIME_ERROR',
        total: testCases.length,
        passed: 0,
        failed: testCases.length,
        duration_ms: 0,
        compilation_error: err.message || String(err),
        results: testCases.map((tc, i) => ({
          id: tc.id || `TC-${i + 1}`,
          category: tc.category || 'general',
          input: tc.input,
          expected_output: tc.expected_output || tc.expected || '',
          actual_output: '',
          status: 'RUNTIME_ERROR',
          error_message: err.message || String(err),
          duration_ms: 0
        }))
      });
      return;
    }
    self.postMessage({
      type: 'result',
      id,
      status: 'RUNTIME_ERROR',
      stdout: '',
      stderr: err.message || String(err),
      exit_code: 1,
      duration_ms: 0,
      error_message: err.message
    });
  }
};
