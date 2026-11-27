import { hasUnintendedUndefinedOrNaN, classifyExecutionResult } from '../src/services/outputCaptureEngine.js';
import { canApproveResult, markTestCasesVerified, reEvaluateTestCases } from '../src/services/verificationManager.js';
import { isOutputMatch, evaluateSuite } from '../src/services/studentEvaluationEngine.js';
import assert from 'assert';

console.log('=== Universal Runtime & Student Evaluation E2E Verification ===');

// 1. Valid Reference Execution
const rawInput = `5
Arun 85
Bala 92
Charan 85
David 70
Ezhil 92`;

const expectedOutput = `Bala 92
Ezhil 92
Arun 85
Charan 85
David 70`;

const validRunRes = {
  status: 'SUCCESS',
  exit_code: 0,
  stdout: expectedOutput,
  stderr: '',
  execution_time_ms: 18
};

const classifiedValid = classifyExecutionResult(validRunRes, 'Sort Students by Marks');
assert.strictEqual(classifiedValid.status, 'SUCCESS');
assert.strictEqual(classifiedValid.normalizedStdout, expectedOutput);
assert.strictEqual(canApproveResult(classifiedValid, 'Sort Students by Marks'), true);
console.log('[PASS] Valid TypeScript Reference Execution correctly classified and approvable.');

// 2. Invalid Reference Execution (The production bug: produces 'undefined NaN')
const buggyRunRes = {
  status: 'SUCCESS',
  exit_code: 0,
  stdout: 'undefined NaN\nundefined NaN\nundefined NaN\nundefined NaN\nundefined NaN',
  stderr: '',
  execution_time_ms: 12
};

const classifiedBuggy = classifyExecutionResult(buggyRunRes, 'Sort Students by Marks');
assert.strictEqual(classifiedBuggy.status, 'EXECUTION_FAILED');
assert.strictEqual(canApproveResult(classifiedBuggy, 'Sort Students by Marks'), false);
console.log('[PASS] Buggy Reference Output (undefined NaN) correctly intercepted as EXECUTION_FAILED and blocked from approval!');

// 3. Mark Test Cases Verified
const testCases = [
  { id: 'TC_001', input: rawInput, expected: '', validation_status: 'VALID' }
];
const approvedMap = { 'TC_001': expectedOutput };
const verifiedCases = markTestCasesVerified(testCases, approvedMap, 'Sort Students by Marks');
assert.strictEqual(verifiedCases[0].verification_status, 'VERIFIED');
assert.strictEqual(verifiedCases[0].expected_output, expectedOutput);
console.log('[PASS] Test cases successfully verified and updated with approved reference output.');

// 4. Student Code Evaluation: Correct Solution
const isCorrectMatch = isOutputMatch(expectedOutput, verifiedCases[0].expected_output);
assert.strictEqual(isCorrectMatch, true);
const evalCorrect = evaluateSuite([
  { id: 'TC_001', status: isCorrectMatch ? 'PASSED' : 'FAILED', actual_output: expectedOutput, expected_output: verifiedCases[0].expected_output }
]);
assert.strictEqual(evalCorrect.passed, 1);
assert.strictEqual(evalCorrect.failed, 0);
assert.strictEqual(evalCorrect.overall_status, 'PASSED');
console.log('[PASS] Correct Student Submission passed 100% against verified expected output.');

// 5. Student Code Evaluation: Intentionally Incorrect Solution
const incorrectOutput = 'David 70\nArun 85\nCharan 85\nBala 92\nEzhil 92';
const isIncorrectMatch = isOutputMatch(incorrectOutput, verifiedCases[0].expected_output);
assert.strictEqual(isIncorrectMatch, false);
const evalIncorrect = evaluateSuite([
  { id: 'TC_001', status: isIncorrectMatch ? 'PASSED' : 'FAILED', actual_output: incorrectOutput, expected_output: verifiedCases[0].expected_output }
]);
assert.strictEqual(evalIncorrect.passed, 0);
assert.strictEqual(evalIncorrect.failed, 1);
assert.strictEqual(evalIncorrect.wrong_answer, 1);
assert.strictEqual(evalIncorrect.overall_status, 'WRONG_ANSWER');
console.log('[PASS] Intentionally Incorrect Student Submission correctly detected as WRONG_ANSWER!');

// 6. Stale Cache Neutralization on Reload
const staleCache = [
  { id: 'TC_001', validation_status: 'INVALID_INPUT', verification_status: 'VERIFIED', reference_verified: true, expected_output: '95' },
  { id: 'TC_002', validation_status: 'VALID', verification_status: 'VERIFIED', reference_verified: true, expected_output: 'undefined NaN' },
  { id: 'TC_003', validation_status: 'VALID', verification_status: 'VERIFIED', reference_verified: true, expected_output: expectedOutput }
];
const sanitized = reEvaluateTestCases(staleCache, 'Sort Students by Marks');
assert.strictEqual(sanitized[0].verification_status, 'INVALID_INPUT');
assert.strictEqual(sanitized[0].reference_verified, false);
assert.strictEqual(sanitized[1].verification_status, 'EXECUTION_FAILED');
assert.strictEqual(sanitized[1].reference_verified, false);
assert.strictEqual(sanitized[2].verification_status, 'VERIFIED');
assert.strictEqual(sanitized[2].reference_verified, true);
console.log('[PASS] Stale cached records sanitized on page reload: invalid inputs and undefined/NaN stripped of VERIFIED status.');

console.log('\n>>> ALL CLIENT-SIDE EVALUATION & SAFETY VERIFICATIONS PASSED 100% <<<');
