/**
 * Verification Manager Module.
 * Manages test-case lifecycle transitions across:
 * GENERATED -> EXECUTED -> VERIFIED / UNVERIFIED / EXECUTION_FAILED
 */

import { hasUnintendedUndefinedOrNaN } from './outputCaptureEngine.js';

export const VERIFICATION_STATUSES = {
  GENERATED: 'GENERATED',
  VALID: 'VALID',
  INVALID_INPUT: 'INVALID_INPUT',
  EXECUTED: 'EXECUTED',
  VERIFIED: 'VERIFIED',
  UNVERIFIED: 'UNVERIFIED',
  EXECUTION_FAILED: 'EXECUTION_FAILED'
};

/**
 * Validates if an individual executed candidate output can be marked as verified.
 * Strictly prevents approving invalid inputs, failed executions, empty outputs,
 * and unintended 'undefined' or 'NaN' outputs.
 */
export function canApproveResult(result, problemStatement = '') {
  if (!result) return false;
  if (result.status === 'INVALID_INPUT' || result.validation_status === 'INVALID_INPUT') return false;
  if (result.status === 'EXECUTION_FAILED' || result.status !== 'SUCCESS') return false;
  if (!result.proposed_output || !result.proposed_output.trim()) return false;
  if (result.proposed_output.trim().startsWith('UNVERIFIED')) return false;
  if (hasUnintendedUndefinedOrNaN(result.proposed_output, problemStatement)) return false;
  return true;
}

/**
 * Applies approved reference outputs to test case list, marking them VERIFIED.
 * Strictly rejects any test case with validation_status === 'INVALID_INPUT' or unintended NaN/undefined.
 */
export function markTestCasesVerified(testCases = [], approvedMap = {}, problemStatement = '') {
  return testCases.map((tc) => {
    // 1. Rejects approval for structurally invalid inputs
    if (tc.validation_status === 'INVALID_INPUT' || tc.is_valid === false) {
      return {
        ...tc,
        is_valid: false,
        reference_verified: false,
        verification_status: VERIFICATION_STATUSES.INVALID_INPUT
      };
    }
    const proposed = approvedMap[tc.id];
    if (proposed !== undefined && proposed !== null && proposed.trim() !== '') {
      const trimmed = proposed.trim();
      // Check for unintended undefined or NaN
      if (hasUnintendedUndefinedOrNaN(trimmed, problemStatement)) {
        return {
          ...tc,
          expected_output: trimmed,
          is_valid: false,
          reference_verified: false,
          verification_status: VERIFICATION_STATUSES.EXECUTION_FAILED,
          rule: 'rule: execution_failed_unintended_nan'
        };
      }
      return {
        ...tc,
        expected: trimmed,
        expected_output: trimmed,
        is_valid: true,
        reference_verified: true,
        verification_status: VERIFICATION_STATUSES.VERIFIED,
        rule: 'rule: reference_verified'
      };
    }
    return tc;
  });
}

/**
 * Re-evaluates existing test cases to ensure invalid or failed records
 * are not silently preserved as VERIFIED.
 */
export function reEvaluateTestCases(testCases = [], problemStatement = '') {
  if (!testCases || !Array.isArray(testCases)) return [];
  return testCases.map((tc) => {
    if (tc.validation_status === 'INVALID_INPUT') {
      return {
        ...tc,
        is_valid: false,
        reference_verified: false,
        verification_status: VERIFICATION_STATUSES.INVALID_INPUT
      };
    }
    if (tc.expected_output && hasUnintendedUndefinedOrNaN(tc.expected_output, problemStatement)) {
      return {
        ...tc,
        is_valid: false,
        reference_verified: false,
        verification_status: VERIFICATION_STATUSES.EXECUTION_FAILED,
        rule: 'rule: execution_failed_unintended_nan'
      };
    }
    return tc;
  });
}

/**
 * Validates if an entire suite is ready for student code evaluation.
 */
export function isSuiteReadyForEvaluation(testCases = []) {
  if (!testCases || testCases.length === 0) return false;
  return testCases.some((tc) => tc.is_valid && tc.reference_verified);
}

export default {
  VERIFICATION_STATUSES,
  canApproveResult,
  markTestCasesVerified,
  reEvaluateTestCases,
  isSuiteReadyForEvaluation
};
