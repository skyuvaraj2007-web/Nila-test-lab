/**
 * Output Capture Engine Module.
 * Normalizes standard output, standard error, exit codes, and execution diagnostics.
 * Never silently converts errors or empty output into valid results.
 */

export function normalizeOutput(str) {
  if (str === null || str === undefined) return '';
  // Normalize CRLF/CR -> LF, strip trailing whitespace per line, strip only leading/trailing empty newlines
  // Preserves meaningful leading spaces on output lines (e.g., Reverse String with trailing spaces)
  return String(str)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .replace(/^\n+|\n+$/g, '');
}

export function hasUnintendedUndefinedOrNaN(output, problemStatement = '') {
  if (!output || typeof output !== 'string') return false;
  const lowerStmt = (problemStatement || '').toLowerCase();

  // Problem legitimately expects 'undefined' or 'nan' only if explicitly stated in statement/objective
  const expectsUndefined = lowerStmt.includes('undefined');
  const expectsNaN = lowerStmt.includes('nan') || lowerStmt.includes('not a number');

  const lines = output.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  for (const line of lines) {
    const tokens = line.split(/\s+/);
    for (const tok of tokens) {
      if (!expectsUndefined) {
        if (tok === 'undefined' || tok === 'null' || tok === '[object' || tok.includes('undefined')) {
          return true;
        }
      }
      if (!expectsNaN) {
        if (tok === 'NaN' || tok === 'nan') {
          return true;
        }
      }
    }
  }
  return false;
}

export function classifyExecutionResult(runRes, problemStatement = '') {
  const actual = normalizeOutput(runRes.stdout || '');
  let status = runRes.status || 'SUCCESS';
  let errorMessage = runRes.error_message || runRes.stderr || null;

  if (runRes.status === 'SUCCESS') {
    if (actual.length === 0) {
      status = 'EMPTY_OUTPUT';
      errorMessage = 'Program executed cleanly but produced no standard output.';
    } else if (hasUnintendedUndefinedOrNaN(actual, problemStatement)) {
      status = 'EXECUTION_FAILED';
      errorMessage = 'Invalid output: reference execution produced unintended undefined or NaN values (index out-of-bounds or parsing error).';
    } else {
      status = 'SUCCESS';
      errorMessage = null;
    }
  } else if (runRes.status === 'COMPILATION_ERROR' || runRes.status === 'COMPILE_ERROR') {
    status = 'COMPILATION_ERROR';
    errorMessage = runRes.stderr || runRes.error_message || 'Compilation or syntax error.';
  } else if (runRes.status === 'TIME_LIMIT_EXCEEDED') {
    status = 'TIME_LIMIT_EXCEEDED';
    errorMessage = 'Time Limit Exceeded (execution exceeded safe threshold).';
  } else {
    status = 'RUNTIME_ERROR';
    errorMessage = runRes.stderr || runRes.error_message || 'Runtime execution exception.';
  }

  return {
    status,
    rawStdout: runRes.stdout !== undefined && runRes.stdout !== null ? String(runRes.stdout) : '',
    normalizedStdout: actual,
    proposed_output: actual,
    errorMessage,
    error_message: errorMessage,
    durationMs: runRes.execution_time_ms || 0,
    exitCode: runRes.exit_code !== undefined ? runRes.exit_code : (status === 'SUCCESS' ? 0 : 1)
  };
}

export default {
  normalizeOutput,
  hasUnintendedUndefinedOrNaN,
  classifyExecutionResult
};
