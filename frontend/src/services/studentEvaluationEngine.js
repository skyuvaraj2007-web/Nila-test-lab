/**
 * Student Evaluation Engine Module.
 * Compares student code execution outputs against approved verified test cases.
 * Computes Pass/Fail/Wrong Answer/Runtime Error/Compilation Error breakdowns.
 */

import { normalizeOutput } from './outputCaptureEngine.js';

export function isOutputMatch(actual, expected, options = {}) {
  const { caseInsensitive = false } = options;
  const normA = normalizeOutput(actual);
  const normE = normalizeOutput(expected);

  if (normA === normE) return true;
  if (!normA && !normE) return true;
  if (!normA || !normE) return false;

  // Strict numeric tolerance ONLY when both outputs are pure standalone numbers
  if (!/\s/.test(normA) && !/\s/.test(normE)) {
    const numA = Number(normA);
    const numE = Number(normE);
    if (Number.isFinite(numA) && Number.isFinite(numE)) {
      return Math.abs(numA - numE) < 1e-4;
    }
  }

  // Case-insensitive match ONLY when explicitly permitted by problem contract
  if (caseInsensitive && normA.toLowerCase() === normE.toLowerCase()) {
    return true;
  }

  return false;
}

export function evaluateSuite(results = [], totalDuration = 0) {
  let passed = 0;
  let failed = 0;
  let wrongAnswer = 0;
  let runtimeErrors = 0;
  let compilationErrors = 0;

  for (const r of results) {
    if (r.status === 'PASSED') {
      passed++;
    } else {
      failed++;
      if (r.status === 'RUNTIME_ERROR') {
        runtimeErrors++;
      } else if (r.status === 'COMPILATION_ERROR') {
        compilationErrors++;
      } else {
        wrongAnswer++;
      }
    }
  }

  const allPassed = passed > 0 && failed === 0;

  let overallStatus = 'PASSED';
  if (compilationErrors > 0) {
    overallStatus = 'COMPILATION_ERROR';
  } else if (runtimeErrors > 0) {
    overallStatus = 'RUNTIME_ERROR';
  } else if (wrongAnswer > 0) {
    overallStatus = 'WRONG_ANSWER';
  } else if (passed === 0) {
    overallStatus = 'FAILED';
  }

  return {
    total: results.length,
    passed,
    failed,
    wrong_answer: wrongAnswer,
    runtime_error: runtimeErrors,
    compilation_error: compilationErrors,
    execution_time_ms: totalDuration,
    overall_status: overallStatus,
    results
  };
}

export default {
  isOutputMatch,
  evaluateSuite
};
