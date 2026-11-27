/**
 * Input Validation Engine (Client-Side)
 * Validates test-case inputs against structural contracts, operator/operand syntax,
 * and problem-specific rules BEFORE reference execution.
 */

export function validatePostfix(inputStr) {
  if (!inputStr || !inputStr.trim()) {
    return { isValid: false, status: 'INVALID_INPUT', message: 'Input is empty.' };
  }
  const tokens = inputStr.trim().split(/\s+/);
  const validOps = new Set(['+', '-', '*', '/']);
  let depth = 0;

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (validOps.has(t)) {
      if (depth < 2) {
        return {
          isValid: false,
          status: 'INVALID_INPUT',
          message: `Syntax Error at token #${i + 1} ('${t}'): Operator requires 2 operands, but stack had ${depth}.`
        };
      }
      depth -= 1;
    } else {
      if (!/^-?\d+$/.test(t)) {
        return {
          isValid: false,
          status: 'INVALID_INPUT',
          message: `Invalid token '${t}' at position ${i + 1}: Postfix expressions only accept integer operands and operators (+, -, *, /).`
        };
      }
      depth += 1;
    }
  }

  if (depth !== 1) {
    return {
      isValid: false,
      status: 'INVALID_INPUT',
      message: `Malformed Postfix Expression: Expected 1 final result, but ${depth} operands remained on stack.`
    };
  }

  return { isValid: true, status: 'VALID', message: `Valid postfix expression (${tokens.length} tokens).` };
}

export function validateBracketSequence(inputStr) {
  if (!inputStr || !inputStr.trim()) {
    return { isValid: false, status: 'INVALID_INPUT', message: 'Input is empty.' };
  }
  const clean = inputStr.trim();
  const validBrackets = new Set(['(', ')', '{', '}', '[', ']']);
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (/\s/.test(ch)) continue;
    if (!validBrackets.has(ch)) {
      return {
        isValid: false,
        status: 'INVALID_INPUT',
        message: `Invalid character '${ch}' at position ${i + 1}: Bracket sequences only accept '(', ')', '{', '}', '[', ']'.`
      };
    }
  }
  return { isValid: true, status: 'VALID', message: `Valid bracket sequence (${clean.length} characters).` };
}

export function validateUnweightedShortestPath(inputStr) {
  if (!inputStr || !inputStr.trim()) {
    return { isValid: false, status: 'INVALID_INPUT', message: 'Input is empty.' };
  }
  const lines = inputStr.trim().split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) {
    return { isValid: false, status: 'INVALID_INPUT', message: 'Graph requires at least header (V E) and query (S D).' };
  }

  const hTokens = lines[0].split(/\s+/);
  if (hTokens.length !== 2 || !/^\d+$/.test(hTokens[0]) || !/^\d+$/.test(hTokens[1])) {
    return { isValid: false, status: 'INVALID_INPUT', message: 'First line must contain exactly 2 integers: V and E.' };
  }

  const V = parseInt(hTokens[0], 10);
  const E = parseInt(hTokens[1], 10);
  if (V < 1) return { isValid: false, status: 'INVALID_INPUT', message: `V must be >= 1, got ${V}.` };
  if (E < 0) return { isValid: false, status: 'INVALID_INPUT', message: `E must be >= 0, got ${E}.` };

  const expectedLines = E + 2;
  if (lines.length !== expectedLines) {
    return {
      isValid: false,
      status: 'INVALID_INPUT',
      message: `Line count mismatch: E=${E} edges declared, expected ${expectedLines} lines (V E + ${E} edges + S D), got ${lines.length}.`
    };
  }

  // Validate unweighted edges (strictly 2 tokens u v)
  for (let i = 1; i <= E; i++) {
    const eTokens = lines[i].split(/\s+/);
    if (eTokens.length !== 2) {
      return {
        isValid: false,
        status: 'INVALID_INPUT',
        message: `Line ${i + 1} invalid edge: Unweighted graph edge must have strictly 2 tokens (u v), found ${eTokens.length}: '${lines[i]}'.`
      };
    }
    const u = parseInt(eTokens[0], 10);
    const v = parseInt(eTokens[1], 10);
    if (isNaN(u) || isNaN(v) || u < 1 || u > V || v < 1 || v > V) {
      return {
        isValid: false,
        status: 'INVALID_INPUT',
        message: `Line ${i + 1}: Edge (${eTokens[0]}, ${eTokens[1]}) references vertex outside valid range [1, ${V}].`
      };
    }
  }

  // Query line (strictly 2 tokens S D)
  const qTokens = lines[1 + E].split(/\s+/);
  if (qTokens.length !== 2) {
    return { isValid: false, status: 'INVALID_INPUT', message: `Last line must contain query S and D (2 tokens), found ${qTokens.length}.` };
  }
  const S = parseInt(qTokens[0], 10);
  const D = parseInt(qTokens[1], 10);
  if (isNaN(S) || isNaN(D) || S < 1 || S > V || D < 1 || D > V) {
    return { isValid: false, status: 'INVALID_INPUT', message: `Query vertices (${qTokens[0]} -> ${qTokens[1]}) outside valid range [1, ${V}].` };
  }

  return { isValid: true, status: 'VALID', message: `Valid unweighted graph (V=${V}, E=${E}, ${S}->${D}).` };
}

export function validateWeightedShortestPath(inputStr) {
  if (!inputStr || !inputStr.trim()) {
    return { isValid: false, status: 'INVALID_INPUT', message: 'Input is empty.' };
  }
  const lines = inputStr.trim().split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) {
    return { isValid: false, status: 'INVALID_INPUT', message: 'Graph requires header and query.' };
  }
  const hTokens = lines[0].split(/\s+/);
  if (hTokens.length !== 2 || !/^\d+$/.test(hTokens[0]) || !/^\d+$/.test(hTokens[1])) {
    return { isValid: false, status: 'INVALID_INPUT', message: 'Header must contain V and E.' };
  }
  const V = parseInt(hTokens[0], 10);
  const E = parseInt(hTokens[1], 10);
  if (lines.length !== E + 2) {
    return { isValid: false, status: 'INVALID_INPUT', message: `Expected ${E + 2} lines, got ${lines.length}.` };
  }
  for (let i = 1; i <= E; i++) {
    const eTokens = lines[i].split(/\s+/);
    if (eTokens.length !== 3) {
      return { isValid: false, status: 'INVALID_INPUT', message: `Line ${i + 1}: Weighted edge must have 3 tokens (u v w), got ${eTokens.length}.` };
    }
  }
  return { isValid: true, status: 'VALID', message: `Valid weighted graph (V=${V}, E=${E}).` };
}

export function validateLengthPrefixedArray(inputStr) {
  if (!inputStr || !inputStr.trim()) {
    return { isValid: false, status: 'INVALID_INPUT', message: 'Input is empty.' };
  }
  const lines = inputStr.trim().split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length !== 2) {
    return { isValid: false, status: 'INVALID_INPUT', message: `Expected exactly 2 lines (Line 1: N, Line 2: array), got ${lines.length}.` };
  }
  const N = parseInt(lines[0], 10);
  if (isNaN(N)) return { isValid: false, status: 'INVALID_INPUT', message: `N must be an integer, got '${lines[0]}'.` };
  const elements = lines[1].split(/\s+/);
  if (elements.length !== N) {
    return { isValid: false, status: 'INVALID_INPUT', message: `Length mismatch: declared N=${N}, but found ${elements.length} elements.` };
  }
  return { isValid: true, status: 'VALID', message: `Valid length-prefixed array (N=${N}).` };
}

export function validateMatrixTranspose(inputStr) {
  if (!inputStr || !inputStr.trim()) {
    return { isValid: false, status: 'INVALID_INPUT', message: 'Input is empty.' };
  }
  const lines = inputStr.trim().split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) {
    return { isValid: false, status: 'INVALID_INPUT', message: 'Matrix Transpose requires dimensions header (R C) and row entries.' };
  }
  const hTokens = lines[0].split(/\s+/);
  if (hTokens.length !== 2) {
    return { isValid: false, status: 'INVALID_INPUT', message: `First line must contain exactly 2 integers: R and C, got ${hTokens.length}.` };
  }
  const R = parseInt(hTokens[0], 10);
  const C = parseInt(hTokens[1], 10);
  if (isNaN(R) || isNaN(C) || R < 1 || C < 1) {
    return { isValid: false, status: 'INVALID_INPUT', message: 'Matrix dimensions R and C must be positive integers.' };
  }
  const rowLines = lines.slice(1);
  if (rowLines.length !== R) {
    return { isValid: false, status: 'INVALID_INPUT', message: `Row count mismatch: Header declared R=${R} rows, but received ${rowLines.length} row lines.` };
  }
  for (let i = 0; i < rowLines.length; i++) {
    const tokens = rowLines[i].split(/\s+/);
    if (tokens.length !== C) {
      return { isValid: false, status: 'INVALID_INPUT', message: `Row #${i + 1} dimension mismatch: Header declared C=${C} columns, but row contains ${tokens.length} integers.` };
    }
  }
  return { isValid: true, status: 'VALID', message: `Valid rectangular matrix (R=${R}, C=${C}).` };
}

export function validateMultipleTestCases(inputStr) {
  if (!inputStr || !inputStr.trim()) {
    return { isValid: false, status: 'INVALID_INPUT', message: 'Input is empty.' };
  }
  const lines = inputStr.trim().split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) {
    return { isValid: false, status: 'INVALID_INPUT', message: 'Multiple test case stream requires header T and at least 1 test case record.' };
  }
  const T = parseInt(lines[0].trim(), 10);
  if (isNaN(T) || T < 1) {
    return { isValid: false, status: 'INVALID_INPUT', message: `Header T must be an integer >= 1, got '${lines[0]}'.` };
  }
  const records = lines.slice(1);
  if (records.length !== T) {
    return { isValid: false, status: 'INVALID_INPUT', message: `Test case count mismatch: Declared T=${T} test cases, but received ${records.length} lines.` };
  }
  for (let i = 0; i < records.length; i++) {
    const toks = records[i].split(/\s+/);
    if (toks.length !== 2) {
      return { isValid: false, status: 'INVALID_INPUT', message: `Testcase #${i + 1} invalid: Expected 2 integers (A B), got ${toks.length}.` };
    }
  }
  return { isValid: true, status: 'VALID', message: `Valid multiple test case input (T=${T}).` };
}

export function validateBinarySearch(inputStr) {
  if (!inputStr || !inputStr.trim()) {
    return { isValid: false, status: 'INVALID_INPUT', message: 'Input is empty.' };
  }
  const lines = inputStr.trim().split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) {
    return { isValid: false, status: 'INVALID_INPUT', message: 'Binary search requires array and target.' };
  }
  // Format B: Line 1: N K, Line 2: array
  if (lines.length === 2 && lines[0].split(/\s+/).length === 2 && lines[1].split(/\s+/).length >= 1) {
    const hToks = lines[0].split(/\s+/);
    const N = parseInt(hToks[0], 10);
    const K = parseInt(hToks[1], 10);
    if (isNaN(N) || isNaN(K)) return { isValid: false, status: 'INVALID_INPUT', message: 'Header values N and K must be integers.' };
    const arrToks = lines[1].split(/\s+/);
    if (arrToks.length !== N) return { isValid: false, status: 'INVALID_INPUT', message: `Length mismatch: declared N=${N}, but array has ${arrToks.length} elements.` };
    const arr = arrToks.map(x => parseInt(x, 10));
    for (let i = 0; i < arr.length - 1; i++) {
      if (arr[i] > arr[i + 1]) return { isValid: false, status: 'INVALID_INPUT', message: 'Binary search array must be sorted in non-decreasing order.' };
    }
    return { isValid: true, status: 'VALID', message: `Valid binary search input (N=${N}, K=${K}, sorted array).` };
  }
  // Format A: Line 1: N, Line 2: array, Line 3: K
  if (lines.length === 3) {
    const N = parseInt(lines[0], 10);
    if (isNaN(N)) return { isValid: false, status: 'INVALID_INPUT', message: 'N must be an integer.' };
    const arrToks = lines[1].split(/\s+/);
    if (arrToks.length !== N) return { isValid: false, status: 'INVALID_INPUT', message: `Length mismatch: declared N=${N}, array has ${arrToks.length}.` };
    const arr = arrToks.map(x => parseInt(x, 10));
    for (let i = 0; i < arr.length - 1; i++) {
      if (arr[i] > arr[i + 1]) return { isValid: false, status: 'INVALID_INPUT', message: 'Binary search array must be sorted in non-decreasing order.' };
    }
    return { isValid: true, status: 'VALID', message: `Valid binary search input (N=${N}, sorted array, target).` };
  }
  // Format C: Line 1: array, Line 2: K
  if (lines.length === 2) {
    const arrToks = lines[0].split(/\s+/);
    const K = parseInt(lines[1], 10);
    if (isNaN(K)) return { isValid: false, status: 'INVALID_INPUT', message: 'Target K must be an integer.' };
    const arr = arrToks.map(x => parseInt(x, 10));
    for (let i = 0; i < arr.length - 1; i++) {
      if (arr[i] > arr[i + 1]) return { isValid: false, status: 'INVALID_INPUT', message: 'Binary search array must be sorted in non-decreasing order.' };
    }
    return { isValid: true, status: 'VALID', message: `Valid binary search input (${arr.length} sorted elements, target=${K}).` };
  }
  return { isValid: false, status: 'INVALID_INPUT', message: `Unrecognized binary search line format with ${lines.length} lines.` };
}

/**
 * Validates single-string inputs (e.g. Palindrome, Reverse String)
 */
export function validateStringSingle(inputStr, statement = '') {
  const s = (inputStr || '').trim();
  if (!s) return { isValid: false, status: 'INVALID_INPUT', message: 'Input string cannot be empty.' };
  const lowered = (statement || '').toLowerCase();
  const requiresLowercaseOnly = /lowercase/.test(lowered);
  const allowsSpaces = /spaces|space|sentence|phrase|words/.test(lowered);
  if (!allowsSpaces && /\s/.test(s)) {
    return { isValid: false, status: 'INVALID_INPUT', message: 'Single string cannot contain whitespace or spaces.' };
  }
  if (requiresLowercaseOnly) {
    const checkStr = allowsSpaces ? s.replace(/\s+/g, '') : s;
    if (/[^a-z]/.test(checkStr)) {
      return { isValid: false, status: 'INVALID_INPUT', message: 'String must consist of lowercase English letters only.' };
    }
  }
  return { isValid: true, status: 'VALID', message: `Valid string input (${s.length} characters).` };
}

/**
 * Universal dispatcher for test case input validation
 */
export function validateTestCaseInput(inputStr, problemKey = '', statement = '') {
  if (!inputStr || !inputStr.trim()) {
    return { isValid: false, status: 'INVALID_INPUT', message: 'Input string is completely empty.' };
  }

  const combined = `${problemKey} ${statement}`.toLowerCase();

  // Priority 0: Palindrome / Single String check
  if (problemKey === 'palindrome_checker' || /palindrome|reverse a string|reverse the string/.test(combined)) {
    return validateStringSingle(inputStr, statement);
  }

  // Priority 1: Matrix Transpose check
  if (problemKey === 'matrix_transpose' || /matrix transpose|transpose of a matrix|transpose matrix/.test(combined)) {
    return validateMatrixTranspose(inputStr);
  }

  // Priority 2: Multiple Test Cases check
  if (problemKey === 'multiple_test_cases' || /multiple test-case|multiple test cases|process multiple test/.test(combined)) {
    return validateMultipleTestCases(inputStr);
  }

  // Priority 3: Binary Search check (distinct from BST)
  if ((problemKey === 'binary_search' || /search an element using binary search|binary search/.test(combined)) && !/tree|bst/.test(combined)) {
    return validateBinarySearch(inputStr);
  }

  // Postfix Evaluation check
  if (problemKey === 'postfix_evaluation' || /postfix|reverse polish|\brpn\b/.test(combined)) {
    return validatePostfix(inputStr);
  }

  // Bracket Sequence / Balanced Parentheses check
  if (problemKey === 'balanced_parentheses' || /balanced parentheses|valid parentheses|bracket matching/.test(combined)) {
    return validateBracketSequence(inputStr);
  }

  // Unweighted Shortest Path check
  if (problemKey === 'shortest_path_unweighted' || (/unweighted/.test(combined) && /shortest path|graph/.test(combined))) {
    return validateUnweightedShortestPath(inputStr);
  }

  // Weighted Shortest Path check
  if (problemKey === 'shortest_path_graph' || (/dijkstra|weighted/.test(combined) && /shortest path|graph/.test(combined))) {
    return validateWeightedShortestPath(inputStr);
  }

  // Length-prefixed array check
  if (/first line contains (?:an integer )?n|size of the array/i.test(combined) && inputStr.includes('\n')) {
    return validateLengthPrefixedArray(inputStr);
  }

  return { isValid: true, status: 'VALID', message: 'Input conforms to general structural requirements.' };
}

export default {
  validatePostfix,
  validateBracketSequence,
  validateUnweightedShortestPath,
  validateWeightedShortestPath,
  validateLengthPrefixedArray,
  validateMatrixTranspose,
  validateMultipleTestCases,
  validateBinarySearch,
  validateStringSingle,
  validateTestCaseInput
};
