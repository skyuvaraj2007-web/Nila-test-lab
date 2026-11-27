/**
 * Reference Execution Engine Module.
 * Executes user-provided trusted reference solutions client-side in browser WebAssembly
 * or Sandboxed Web Workers to capture genuine candidate expected outputs.
 * Never fabricates or hallucinates expected outputs.
 */

import { normalizeOutput, classifyExecutionResult } from './outputCaptureEngine.js';

export async function executeReferenceSuite({
  language,
  sourceCode,
  testCases = [],
  executeSingleFn,
  timeoutPerCaseMs = 5000,
  problemStatement = ''
}) {
  const startTime = performance.now();
  const langKey = (language || '').toLowerCase().trim();

  if (!sourceCode || !sourceCode.trim()) {
    return {
      ok: false,
      language: language,
      overall_status: 'COMPILATION_ERROR',
      compilation_error: 'Reference solution code cannot be empty.',
      duration_ms: 0,
      results: []
    };
  }

  const results = [];

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    const tcInput = (tc.input !== undefined && tc.input !== null) ? String(tc.input) : '';

    if (tc.validation_status === 'INVALID_INPUT') {
      results.push({
        id: tc.id || `TC-${i + 1}`,
        category: tc.category || 'General',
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

    const runRes = await executeSingleFn({
      language: langKey,
      source_code: sourceCode,
      stdin: tcInput,
      timeout_ms: timeoutPerCaseMs
    });

    const isCompilation = runRes.status === 'COMPILATION_ERROR' || runRes.status === 'COMPILE_ERROR';
    if (isCompilation && i === 0) {
      return {
        ok: false,
        language: language,
        overall_status: 'COMPILATION_ERROR',
        compilation_error: runRes.stderr || runRes.error_message || 'Compilation failed.',
        duration_ms: Math.round(performance.now() - startTime),
        results: testCases.map((t) => ({
          id: t.id,
          category: t.category,
          input: t.input,
          proposed_output: '',
          status: 'COMPILATION_ERROR',
          error_message: runRes.stderr || 'Syntax / compilation error',
          duration_ms: 0
        }))
      };
    }

    const classified = classifyExecutionResult(runRes, problemStatement);

    results.push({
      id: tc.id || `TC-${i + 1}`,
      category: tc.category || 'General',
      input: tc.input,
      proposed_output: classified.normalizedStdout,
      status: classified.status,
      error_message: classified.errorMessage,
      duration_ms: classified.durationMs
    });
  }

  const allSuccess = results.length > 0 && results.every((r) => r.status === 'SUCCESS');

  return {
    ok: allSuccess,
    language: language,
    overall_status: allSuccess ? 'SUCCESS' : 'HAS_ERRORS',
    compilation_error: null,
    duration_ms: Math.round(performance.now() - startTime),
    results
  };
}

export default {
  executeReferenceSuite
};
