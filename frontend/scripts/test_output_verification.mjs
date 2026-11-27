import { hasUnintendedUndefinedOrNaN, classifyExecutionResult } from '../src/services/outputCaptureEngine.js';
import { canApproveResult, markTestCasesVerified, reEvaluateTestCases } from '../src/services/verificationManager.js';
import assert from 'assert';

console.log('--- Testing Output Capture & Verification Safety ---');

// 1. Detection of unintended undefined / NaN
assert.strictEqual(hasUnintendedUndefinedOrNaN('undefined NaN', 'Sort Students by Marks'), true);
assert.strictEqual(hasUnintendedUndefinedOrNaN('Bala 92\nundefined NaN', 'Sort Students by Marks'), true);
assert.strictEqual(hasUnintendedUndefinedOrNaN('Alice undefined', 'Sort Students by Marks'), true);
assert.strictEqual(hasUnintendedUndefinedOrNaN('Bob NaN', 'Sort Students by Marks'), true);
assert.strictEqual(hasUnintendedUndefinedOrNaN('null', 'Sort Students by Marks'), true);
assert.strictEqual(hasUnintendedUndefinedOrNaN('[object Object]', 'Sort Students by Marks'), true);

// Clean output should NOT trigger
assert.strictEqual(hasUnintendedUndefinedOrNaN('Bala 92\nEzhil 92\nArun 85', 'Sort Students by Marks'), false);
assert.strictEqual(hasUnintendedUndefinedOrNaN('Alice 100', 'Sort Students by Marks'), false);

// Legitimate expected "undefined" (e.g. JavaScript keyword problem)
const legitStmt = 'Print "undefined" if the variable is not set';
assert.strictEqual(hasUnintendedUndefinedOrNaN('undefined', legitStmt), false);

console.log('[PASS] hasUnintendedUndefinedOrNaN correctly discriminates bad vs legitimate outputs');

// 2. classifyExecutionResult classifies unintended undefined / NaN as EXECUTION_FAILED
const badRunRes = {
  status: 'SUCCESS',
  exit_code: 0,
  stdout: 'undefined NaN\nundefined NaN',
  stderr: '',
  execution_time_ms: 12
};
const badClassification = classifyExecutionResult(badRunRes, 'Sort Students by Marks');
assert.strictEqual(badClassification.status, 'EXECUTION_FAILED');
assert.ok(badClassification.error_message.includes('unintended undefined or NaN'));

const goodRunRes = {
  status: 'SUCCESS',
  exit_code: 0,
  stdout: 'Bala 92\nEzhil 92',
  stderr: '',
  execution_time_ms: 15
};
const goodClassification = classifyExecutionResult(goodRunRes, 'Sort Students by Marks');
assert.strictEqual(goodClassification.status, 'SUCCESS');
assert.strictEqual(goodClassification.proposed_output, 'Bala 92\nEzhil 92');

console.log('[PASS] classifyExecutionResult correctly intercepts exit 0 outputs containing undefined/NaN');

// 3. canApproveResult rejects invalid inputs, execution failures, and bad NaNs
assert.strictEqual(canApproveResult({ status: 'INVALID_INPUT' }, 'Sort Students'), false);
assert.strictEqual(canApproveResult({ status: 'EXECUTION_FAILED' }, 'Sort Students'), false);
assert.strictEqual(canApproveResult({ status: 'SUCCESS', proposed_output: 'undefined NaN' }, 'Sort Students'), false);
assert.strictEqual(canApproveResult({ status: 'SUCCESS', proposed_output: '' }, 'Sort Students'), false);
assert.strictEqual(canApproveResult({ status: 'SUCCESS', proposed_output: 'Bala 92' }, 'Sort Students'), true);

console.log('[PASS] canApproveResult prevents approving invalid/failed outputs');

// 4. reEvaluateTestCases sanitizes stale records
const staleCases = [
  { id: 'TC-1', validation_status: 'INVALID_INPUT', verification_status: 'VERIFIED', reference_verified: true, expected_output: '95' },
  { id: 'TC-2', validation_status: 'VALID', verification_status: 'VERIFIED', reference_verified: true, expected_output: 'undefined NaN' },
  { id: 'TC-3', validation_status: 'VALID', verification_status: 'VERIFIED', reference_verified: true, expected_output: 'Bala 92' }
];
const cleaned = reEvaluateTestCases(staleCases, 'Sort Students by Marks');
assert.strictEqual(cleaned[0].verification_status, 'INVALID_INPUT');
assert.strictEqual(cleaned[0].reference_verified, false);
assert.strictEqual(cleaned[1].verification_status, 'EXECUTION_FAILED');
assert.strictEqual(cleaned[1].reference_verified, false);
assert.strictEqual(cleaned[2].verification_status, 'VERIFIED');
assert.strictEqual(cleaned[2].reference_verified, true);

console.log('[PASS] reEvaluateTestCases correctly neutralizes stale invalid/corrupted test cases');

console.log('\nALL FRONTEND VERIFICATION TESTS PASSED CLEANLY! (100% SUCCESS)');
