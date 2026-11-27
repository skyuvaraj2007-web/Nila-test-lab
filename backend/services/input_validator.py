"""
Input Validator Module for Nila TestLab AI.
Validates generated test cases against problem-specific structural contracts,
mathematical rules, operand/operator syntax, and domain constraints BEFORE reference execution.
"""

import re
from typing import Tuple, Optional, List, Dict, Any
from .input_format_parser import InputContract, input_format_parser
from .constraint_extractor import ProblemConstraints, constraint_extractor

class InputValidationResult:
    def __init__(self, is_valid: bool, status: str, message: str):
        self.is_valid = is_valid
        self.status = status  # "VALID" or "INVALID_INPUT"
        self.message = message

    def to_dict(self) -> Dict[str, Any]:
        return {
            "is_valid": self.is_valid,
            "status": self.status,
            "message": self.message
        }

class InputValidator:
    """
    Validates test case inputs before reference execution to prevent
    corrupted or nonsensical vectors from being evaluated or verified.
    """

    def validate_case(
        self,
        input_str: str,
        contract: Optional[InputContract] = None,
        constraints: Optional[ProblemConstraints] = None,
        problem_key: Optional[str] = None,
        statement: str = ""
    ) -> InputValidationResult:
        if not input_str or not input_str.strip():
            return InputValidationResult(False, "INVALID_INPUT", "Input string is completely empty.")

        clean_input = input_str.strip()
        lines = [l.strip() for l in clean_input.split('\n') if l.strip()]

        if not contract and statement:
            contract = input_format_parser.parse_contract(statement)
        if not constraints and statement:
            constraints = constraint_extractor.extract_constraints(statement)

        ctype = contract.contract_type if contract else "GENERAL"

        # -------------------------------------------------------------
        # 0. N Records with Structured Fields (e.g. Student Sorting)
        # -------------------------------------------------------------
        if ctype == "N_RECORDS_WITH_FIELDS" or problem_key == "sort_students_by_marks":
            return self._validate_n_records(lines, constraints, contract)

        # -------------------------------------------------------------
        # 0a. Matrix Transpose Validation (Priority 1)
        # -------------------------------------------------------------
        if ctype == "MATRIX_TRANSPOSE" or problem_key == "matrix_transpose":
            return self._validate_matrix_transpose(lines, constraints)

        # -------------------------------------------------------------
        # 0b. Multiple Test-Case Processing Validation (Priority 2)
        # -------------------------------------------------------------
        if ctype == "MULTIPLE_TEST_CASES" or problem_key == "multiple_test_cases":
            return self._validate_multiple_test_cases(lines, constraints)

        # -------------------------------------------------------------
        # 0c. Binary Search Validation (Priority 3)
        # -------------------------------------------------------------
        if ctype == "BINARY_SEARCH" or (problem_key == "binary_search"):
            variant = contract.format_variant if contract else None
            return self._validate_binary_search(lines, constraints, variant)

        # -------------------------------------------------------------
        # 1. Postfix Expression Evaluation Validation
        # -------------------------------------------------------------
        if ctype == "POSTFIX_EXPRESSION" or (problem_key and "postfix" in problem_key):
            return self._validate_postfix(clean_input, constraints)

        # -------------------------------------------------------------
        # 1b. Bracket Sequence / Parentheses Validation
        # -------------------------------------------------------------
        if ctype == "BRACKET_SEQUENCE" or (problem_key and "parenthes" in problem_key):
            return self._validate_bracket_sequence(clean_input, constraints)

        # -------------------------------------------------------------
        # 2. Unweighted Shortest Path Graph Validation
        # -------------------------------------------------------------
        if ctype == "GRAPH_UNWEIGHTED_SHORTEST_PATH" or (problem_key == "shortest_path_unweighted"):
            return self._validate_unweighted_shortest_path(lines, constraints)

        # -------------------------------------------------------------
        # 3. Weighted Shortest Path Graph Validation
        # -------------------------------------------------------------
        if ctype == "GRAPH_WEIGHTED_SHORTEST_PATH" or (problem_key == "shortest_path_graph"):
            return self._validate_weighted_shortest_path(lines, constraints)

        # -------------------------------------------------------------
        # 4. Graph Edge List (General / Connected Components)
        # -------------------------------------------------------------
        if ctype in ("GRAPH_EDGELIST", "GRAPH_UNWEIGHTED_EDGELIST"):
            return self._validate_graph_edgelist(lines, constraints)

        # -------------------------------------------------------------
        # 5. Length-Prefixed Array Validation
        # -------------------------------------------------------------
        if ctype == "ARRAY_1D_LENGTH_PREFIXED":
            return self._validate_length_prefixed_array(lines, constraints)

        # -------------------------------------------------------------
        # 6. Array with Target / Parameter Validation
        # -------------------------------------------------------------
        if ctype == "ARRAY_WITH_TARGET":
            return self._validate_array_with_target(lines, constraints)

        # -------------------------------------------------------------
        # 7. 2D Matrix Validation
        # -------------------------------------------------------------
        if ctype == "MATRIX_2D":
            return self._validate_matrix_2d(lines, constraints)

        # -------------------------------------------------------------
        # 8. Single, Multi & Array String Validation
        # -------------------------------------------------------------
        if ctype == "STRING_SINGLE":
            return self._validate_string_single(clean_input, constraints, statement)
        if ctype == "STRING_MULTI":
            return self._validate_string_multi(lines, constraints, statement)
        if ctype == "STRING_ARRAY":
            return self._validate_string_array(clean_input, constraints, statement)

        # -------------------------------------------------------------
        # 8b. Scalar Single Validation (int / float)
        # -------------------------------------------------------------
        if ctype == "SCALAR_SINGLE" and contract and contract.line_specs:
            dtype = contract.line_specs[0].data_type
            if dtype == "int":
                try:
                    int(clean_input)
                except ValueError:
                    return InputValidationResult(False, "INVALID_INPUT", f"Expected integer scalar, got '{clean_input}'.")
            elif dtype == "float":
                try:
                    float(clean_input)
                except ValueError:
                    return InputValidationResult(False, "INVALID_INPUT", f"Expected numeric scalar, got '{clean_input}'.")

        # -------------------------------------------------------------
        # 9. Multi-Array with Parameters (e.g. Knapsack)
        # -------------------------------------------------------------
        if ctype == "MULTI_ARRAY_WITH_PARAMS":
            return self._validate_multi_array_params(lines, constraints)

        return InputValidationResult(True, "VALID", "Input conforms to general structural requirements.")

    # -----------------------------------------------------------------
    # Matrix Transpose Validator
    # -----------------------------------------------------------------
    def _validate_matrix_transpose(self, lines: List[str], constraints: Optional[ProblemConstraints]) -> InputValidationResult:
        if len(lines) < 2:
            return InputValidationResult(False, "INVALID_INPUT", "Matrix Transpose requires dimensions header (R C) and row entries.")
        h_tokens = lines[0].split()
        if len(h_tokens) != 2:
            return InputValidationResult(False, "INVALID_INPUT", f"First line must contain exactly 2 integers: R and C, got {len(h_tokens)}.")
        try:
            R = int(h_tokens[0])
            C = int(h_tokens[1])
        except ValueError:
            return InputValidationResult(False, "INVALID_INPUT", "Matrix dimensions R and C must be valid integers.")
        if R < 1 or C < 1:
            return InputValidationResult(False, "INVALID_INPUT", f"Matrix dimensions must be positive integers (R >= 1, C >= 1), got R={R}, C={C}.")
        
        row_lines = lines[1:]
        if len(row_lines) != R:
            return InputValidationResult(
                False, "INVALID_INPUT",
                f"Row count mismatch: Header declared R={R} rows, but received {len(row_lines)} row lines."
            )
        
        for idx, r_str in enumerate(row_lines, 1):
            tokens = r_str.split()
            if len(tokens) != C:
                return InputValidationResult(
                    False, "INVALID_INPUT",
                    f"Row #{idx} dimension mismatch: Header declared C={C} columns, but row contains {len(tokens)} integers: '{r_str}'."
                )
            for el in tokens:
                if not re.match(r'^-?\d+$', el):
                    return InputValidationResult(False, "INVALID_INPUT", f"Row #{idx} element '{el}' is not an integer.")
        
        return InputValidationResult(True, "VALID", f"Valid rectangular matrix with dimensions R={R}, C={C}.")

    # -----------------------------------------------------------------
    # Multiple Test-Case Processing Validator
    # -----------------------------------------------------------------
    def _validate_multiple_test_cases(self, lines: List[str], constraints: Optional[ProblemConstraints]) -> InputValidationResult:
        if len(lines) < 2:
            return InputValidationResult(False, "INVALID_INPUT", "Multiple test case stream requires header T and at least 1 test case record.")
        try:
            T = int(lines[0].strip())
        except ValueError:
            return InputValidationResult(False, "INVALID_INPUT", f"First line must contain a single integer T, got '{lines[0]}'.")
        if T < 1:
            return InputValidationResult(False, "INVALID_INPUT", f"Test case count T must be >= 1, got {T}.")
        
        records = lines[1:]
        if len(records) != T:
            return InputValidationResult(
                False, "INVALID_INPUT",
                f"Test case count mismatch: Declared T={T} test cases, but received {len(records)} test case lines."
            )
        for idx, rec in enumerate(records, 1):
            toks = rec.split()
            if len(toks) != 2:
                return InputValidationResult(
                    False, "INVALID_INPUT",
                    f"Testcase #{idx} invalid: Expected 2 space-separated integers (A B), got {len(toks)}: '{rec}'."
                )
            if not re.match(r'^-?\d+$', toks[0]) or not re.match(r'^-?\d+$', toks[1]):
                return InputValidationResult(False, "INVALID_INPUT", f"Testcase #{idx} tokens must be valid integers.")
        
        return InputValidationResult(True, "VALID", f"Valid multiple test case input with T={T} test cases.")

    # -----------------------------------------------------------------
    # Binary Search Validator
    # -----------------------------------------------------------------
    def _validate_binary_search(self, lines: List[str], constraints: Optional[ProblemConstraints], variant: Optional[str]) -> InputValidationResult:
        if not lines:
            return InputValidationResult(False, "INVALID_INPUT", "Binary search input is empty.")
        
        # Format B: Line 1: N K, Line 2: array
        if variant == "NK_ARRAY" or (len(lines) == 2 and len(lines[0].split()) == 2 and len(lines[1].split()) >= 1):
            h_toks = lines[0].split()
            if len(h_toks) != 2:
                return InputValidationResult(False, "INVALID_INPUT", f"Header must contain 2 integers (N and K), got {len(h_toks)}.")
            try:
                N, K = int(h_toks[0]), int(h_toks[1])
            except ValueError:
                return InputValidationResult(False, "INVALID_INPUT", "Header values N and K must be integers.")
            arr_toks = lines[1].split()
            if len(arr_toks) != N:
                return InputValidationResult(False, "INVALID_INPUT", f"Length mismatch: Header declared N={N}, but array has {len(arr_toks)} elements.")
            try:
                arr = [int(x) for x in arr_toks]
            except ValueError:
                return InputValidationResult(False, "INVALID_INPUT", "Array elements must be integers.")
            if any(arr[i] > arr[i+1] for i in range(len(arr)-1)):
                return InputValidationResult(False, "INVALID_INPUT", "Binary search array must be sorted in non-decreasing order.")
            return InputValidationResult(True, "VALID", f"Valid binary search input (N={N}, K={K}, sorted array).")

        # Format A: Line 1: N, Line 2: array, Line 3: K
        elif variant == "N_ARRAY_K" or len(lines) == 3:
            try:
                N = int(lines[0].strip())
            except ValueError:
                return InputValidationResult(False, "INVALID_INPUT", f"Line 1 length prefix must be integer, got '{lines[0]}'.")
            arr_toks = lines[1].split()
            if len(arr_toks) != N:
                return InputValidationResult(False, "INVALID_INPUT", f"Length mismatch: Line 1 declared N={N}, but array has {len(arr_toks)} elements.")
            try:
                arr = [int(x) for x in arr_toks]
                K = int(lines[2].strip())
            except ValueError:
                return InputValidationResult(False, "INVALID_INPUT", "Array elements and target K must be integers.")
            if any(arr[i] > arr[i+1] for i in range(len(arr)-1)):
                return InputValidationResult(False, "INVALID_INPUT", "Binary search array must be sorted in non-decreasing order.")
            return InputValidationResult(True, "VALID", f"Valid binary search input (N={N}, K={K}, sorted array).")

        # Format C: Line 1: array, Line 2: K
        elif variant == "ARRAY_K" or (len(lines) == 2 and len(lines[1].split()) == 1):
            arr_toks = lines[0].split()
            try:
                arr = [int(x) for x in arr_toks]
                K = int(lines[1].strip())
            except ValueError:
                return InputValidationResult(False, "INVALID_INPUT", "Array elements and target K must be integers.")
            if any(arr[i] > arr[i+1] for i in range(len(arr)-1)):
                return InputValidationResult(False, "INVALID_INPUT", "Binary search array must be sorted in non-decreasing order.")
            return InputValidationResult(True, "VALID", f"Valid binary search input ({len(arr)} sorted elements, target={K}).")

        else:
            return InputValidationResult(False, "INVALID_INPUT", f"Unrecognized binary search line format with {len(lines)} lines.")

    # -----------------------------------------------------------------
    # Postfix Validator
    # -----------------------------------------------------------------
    def _validate_postfix(self, text: str, constraints: Optional[ProblemConstraints]) -> InputValidationResult:
        tokens = text.split()
        if not tokens:
            return InputValidationResult(False, "INVALID_INPUT", "Postfix expression has no tokens.")

        # Check for non-arithmetic words (e.g. dictionary words "hello", "development", "abc")
        valid_operators = {"+", "-", "*", "/"}
        stack_depth = 0

        for idx, token in enumerate(tokens):
            if token in valid_operators:
                if stack_depth < 2:
                    return InputValidationResult(
                        False,
                        "INVALID_INPUT",
                        f"Syntax Error at token #{idx+1} ('{token}'): Operator requires 2 operands, but stack had {stack_depth}."
                    )
                stack_depth -= 1  # 2 popped, 1 pushed
            else:
                # Must be a valid integer operand
                if not re.match(r'^-?\d+$', token):
                    return InputValidationResult(
                        False,
                        "INVALID_INPUT",
                        f"Invalid token '{token}' at position {idx+1}: Postfix expressions only accept integer operands and operators (+, -, *, /)."
                    )
                stack_depth += 1

        if stack_depth != 1:
            return InputValidationResult(
                False,
                "INVALID_INPUT",
                f"Malformed Postfix Expression: Expected exactly 1 final result, but {stack_depth} operands remained on stack."
            )

        return InputValidationResult(True, "VALID", f"Valid postfix expression with {len(tokens)} tokens reducing to single result.")

    # -----------------------------------------------------------------
    # Unweighted Shortest Path Validator
    # -----------------------------------------------------------------
    def _validate_unweighted_shortest_path(self, lines: List[str], constraints: Optional[ProblemConstraints]) -> InputValidationResult:
        if len(lines) < 2:
            return InputValidationResult(False, "INVALID_INPUT", "Graph requires at least header (V E) and query (S D).")

        header_tokens = lines[0].split()
        if len(header_tokens) != 2:
            return InputValidationResult(False, "INVALID_INPUT", f"First line must contain exactly 2 integers (V and E), got {len(header_tokens)}.")

        try:
            V = int(header_tokens[0])
            E = int(header_tokens[1])
        except ValueError:
            return InputValidationResult(False, "INVALID_INPUT", "V and E must be integers.")

        if V < 1:
            return InputValidationResult(False, "INVALID_INPUT", f"Vertex count V must be >= 1, got {V}.")
        if E < 0:
            return InputValidationResult(False, "INVALID_INPUT", f"Edge count E must be >= 0, got {E}.")

        expected_total_lines = E + 2  # header + E edges + query
        if len(lines) != expected_total_lines:
            return InputValidationResult(
                False,
                "INVALID_INPUT",
                f"Line count mismatch: Declared E={E} edges, so expected {expected_total_lines} lines (Header + {E} edges + Query S D), but received {len(lines)} lines."
            )

        # Validate each edge line (strictly 2 tokens u and v)
        for i in range(1, 1 + E):
            edge_tokens = lines[i].split()
            if len(edge_tokens) != 2:
                return InputValidationResult(
                    False,
                    "INVALID_INPUT",
                    f"Line {i+1} invalid edge: Unweighted graph edge must contain exactly 2 tokens (u v), found {len(edge_tokens)}: '{lines[i]}'."
                )
            try:
                u, v = int(edge_tokens[0]), int(edge_tokens[1])
            except ValueError:
                return InputValidationResult(False, "INVALID_INPUT", f"Line {i+1}: vertices must be integers.")

            if u < 1 or u > V or v < 1 or v > V:
                return InputValidationResult(
                    False,
                    "INVALID_INPUT",
                    f"Line {i+1}: Edge ({u}, {v}) references vertex outside valid range [1, {V}]."
                )

        # Validate query line (strictly 2 tokens S and D)
        query_tokens = lines[1 + E].split()
        if len(query_tokens) != 2:
            return InputValidationResult(
                False,
                "INVALID_INPUT",
                f"Last line must contain source S and destination D (2 tokens), found {len(query_tokens)}."
            )
        try:
            S, D = int(query_tokens[0]), int(query_tokens[1])
        except ValueError:
            return InputValidationResult(False, "INVALID_INPUT", "Source S and Destination D must be integers.")

        if S < 1 or S > V or D < 1 or D > V:
            return InputValidationResult(
                False,
                "INVALID_INPUT",
                f"Query S={S}, D={D} contains vertex outside valid range [1, {V}]."
            )

        return InputValidationResult(True, "VALID", f"Valid unweighted graph with V={V}, E={E}, query=({S} -> {D}).")

    # -----------------------------------------------------------------
    # Weighted Shortest Path Validator
    # -----------------------------------------------------------------
    def _validate_weighted_shortest_path(self, lines: List[str], constraints: Optional[ProblemConstraints]) -> InputValidationResult:
        if len(lines) < 2:
            return InputValidationResult(False, "INVALID_INPUT", "Graph requires at least header (V E) and query (S D).")

        header_tokens = lines[0].split()
        if len(header_tokens) != 2:
            return InputValidationResult(False, "INVALID_INPUT", f"First line must contain V and E, got {len(header_tokens)}.")

        try:
            V, E = int(header_tokens[0]), int(header_tokens[1])
        except ValueError:
            return InputValidationResult(False, "INVALID_INPUT", "V and E must be integers.")

        expected_total = E + 2
        if len(lines) != expected_total:
            return InputValidationResult(False, "INVALID_INPUT", f"Expected {expected_total} lines for weighted graph with E={E}, got {len(lines)}.")

        for i in range(1, 1 + E):
            edge_tokens = lines[i].split()
            if len(edge_tokens) != 3:
                return InputValidationResult(
                    False,
                    "INVALID_INPUT",
                    f"Line {i+1}: Weighted edge must contain 3 tokens (u v w), got {len(edge_tokens)}: '{lines[i]}'."
                )
            try:
                u, v, w = int(edge_tokens[0]), int(edge_tokens[1]), int(edge_tokens[2])
            except ValueError:
                return InputValidationResult(False, "INVALID_INPUT", f"Line {i+1}: edge tokens must be integers.")

            if u < 1 or u > V or v < 1 or v > V:
                return InputValidationResult(False, "INVALID_INPUT", f"Line {i+1}: edge vertices outside [1, {V}].")

        return InputValidationResult(True, "VALID", f"Valid weighted graph with V={V}, E={E}.")

    # -----------------------------------------------------------------
    # General Graph Edge List Validator
    # -----------------------------------------------------------------
    def _validate_graph_edgelist(self, lines: List[str], constraints: Optional[ProblemConstraints]) -> InputValidationResult:
        header_tokens = lines[0].split()
        if len(header_tokens) != 2:
            return InputValidationResult(False, "INVALID_INPUT", "First line must contain V and E.")
        try:
            V, E = int(header_tokens[0]), int(header_tokens[1])
        except ValueError:
            return InputValidationResult(False, "INVALID_INPUT", "V and E must be integers.")

        if len(lines) < E + 1:
            return InputValidationResult(False, "INVALID_INPUT", f"Expected {E} edges, but only {len(lines)-1} provided.")

        return InputValidationResult(True, "VALID", f"Valid graph edge list with V={V}, E={E}.")

    # -----------------------------------------------------------------
    # N Records Validator (e.g. Student Sorting, Records with Fields)
    # -----------------------------------------------------------------
    def _validate_n_records(self, lines: List[str], constraints: Optional[ProblemConstraints], contract: Optional[InputContract] = None) -> InputValidationResult:
        if not lines:
            return InputValidationResult(False, "INVALID_INPUT", "Input is completely empty.")
        
        # 1. First line must contain N
        tokens0 = lines[0].split()
        if len(tokens0) != 1:
            return InputValidationResult(False, "INVALID_INPUT", f"First line must contain a single integer N, got {len(tokens0)} tokens: '{lines[0]}'.")
        
        try:
            N = int(tokens0[0])
        except ValueError:
            return InputValidationResult(False, "INVALID_INPUT", f"First line must be a valid integer N, got '{tokens0[0]}'.")
        
        if N < 1:
            return InputValidationResult(False, "INVALID_INPUT", f"Number of records N must be positive (N >= 1), got N={N}.")
        
        record_lines = lines[1:]
        actual_count = len(record_lines)
        
        # 2. Check record count against N
        if actual_count != N:
            return InputValidationResult(
                False,
                "INVALID_INPUT",
                f"Record count mismatch: expected exactly N={N} record lines matching line 1, but got {actual_count} line(s)."
            )
        
        fields = contract.record_fields if (contract and contract.record_fields) else [("string", "name"), ("int", "marks")]
        exp_count = len(fields)

        # 3. Check each record line
        for i, rline in enumerate(record_lines, start=1):
            toks = rline.split()
            if len(toks) == 0:
                return InputValidationResult(False, "INVALID_INPUT", f"Record line {i} is empty.")
            if len(toks) < exp_count:
                if exp_count == 2 and fields[0][1] == "name" and fields[1][1] == "marks":
                    if re.match(r'^-?\d+$', toks[0]):
                        return InputValidationResult(False, "INVALID_INPUT", f"Record line {i} ('{rline}') is missing student name.")
                    else:
                        return InputValidationResult(False, "INVALID_INPUT", f"Record line {i} ('{rline}') is missing marks.")
                else:
                    missing_name = fields[len(toks)][1] if len(toks) < exp_count else "field"
                    return InputValidationResult(False, "INVALID_INPUT", f"Record line {i} ('{rline}') is missing {missing_name}.")
            if len(toks) > exp_count:
                return InputValidationResult(False, "INVALID_INPUT", f"Record line {i} ('{rline}') has unexpected fields: expected {exp_count} fields, got {len(toks)}.")
            
            for f_idx, (f_type, f_name) in enumerate(fields):
                val_tok = toks[f_idx]
                if f_type == "int":
                    try:
                        int_val = int(val_tok)
                        if constraints and getattr(constraints, "val_min", None) is not None and getattr(constraints, "val_max", None) is not None:
                            if constraints.val_min >= 0 and constraints.val_max <= 100:
                                if int_val < constraints.val_min or int_val > constraints.val_max:
                                    return InputValidationResult(False, "INVALID_INPUT", f"Record line {i} field '{f_name}' value {int_val} outside valid range [{constraints.val_min}, {constraints.val_max}].")
                    except ValueError:
                        return InputValidationResult(False, "INVALID_INPUT", f"Record line {i} field '{f_name}' ('{val_tok}') is not a valid integer.")
                elif f_type == "float":
                    try:
                        float(val_tok)
                    except ValueError:
                        return InputValidationResult(False, "INVALID_INPUT", f"Record line {i} field '{f_name}' ('{val_tok}') is not a valid float.")
                elif f_type == "string":
                    if not re.match(r'^[A-Za-z0-9_-]+$', val_tok) or re.match(r'^-?\d+$', val_tok):
                        return InputValidationResult(False, "INVALID_INPUT", f"Record line {i} has invalid identifier for '{f_name}': '{val_tok}'.")
        
        return InputValidationResult(True, "VALID", f"Valid N={N} records with complete {exp_count} fields.")

    # -----------------------------------------------------------------
    # Length Prefixed Array Validator
    # -----------------------------------------------------------------
    def _validate_length_prefixed_array(self, lines: List[str], constraints: Optional[ProblemConstraints]) -> InputValidationResult:
        if len(lines) != 2:
            return InputValidationResult(False, "INVALID_INPUT", f"Expected exactly 2 lines (Line 1: N, Line 2: array), got {len(lines)} lines.")

        try:
            N = int(lines[0].strip())
        except ValueError:
            return InputValidationResult(False, "INVALID_INPUT", f"Line 1 length prefix must be an integer, got '{lines[0]}'.")

        elements = lines[1].strip().split()
        if len(elements) != N:
            return InputValidationResult(
                False,
                "INVALID_INPUT",
                f"Length mismatch: First line declared N={N}, but second line contains {len(elements)} elements. Missing {N - len(elements)} array element(s)."
            )

        for el in elements:
            if not re.match(r'^-?\d+$', el):
                return InputValidationResult(False, "INVALID_INPUT", f"Array element '{el}' is not an integer.")

        return InputValidationResult(True, "VALID", f"Valid length-prefixed array with N={N}.")

    # -----------------------------------------------------------------
    # Array with Target / Parameter Validator
    # -----------------------------------------------------------------
    def _validate_array_with_target(self, lines: List[str], constraints: Optional[ProblemConstraints]) -> InputValidationResult:
        if len(lines) != 2:
            return InputValidationResult(False, "INVALID_INPUT", f"Expected 2 lines (Line 1: array, Line 2: target), got {len(lines)}.")

        arr = lines[0].strip().split()
        if len(arr) == 0:
            return InputValidationResult(False, "INVALID_INPUT", "Array on line 1 is empty.")

        target = lines[1].strip()
        if not re.match(r'^-?\d+$', target):
            return InputValidationResult(False, "INVALID_INPUT", f"Target on line 2 must be an integer, got '{target}'.")

        return InputValidationResult(True, "VALID", f"Valid array with {len(arr)} elements and target={target}.")

    # -----------------------------------------------------------------
    # 2D Matrix Validator
    # -----------------------------------------------------------------
    def _validate_matrix_2d(self, lines: List[str], constraints: Optional[ProblemConstraints]) -> InputValidationResult:
        if not lines:
            return InputValidationResult(False, "INVALID_INPUT", "Matrix input is empty.")
        dim_tokens = lines[0].split()
        if len(dim_tokens) != 2:
            return InputValidationResult(False, "INVALID_INPUT", "First line must contain matrix dimensions R and C.")
        try:
            R, C = int(dim_tokens[0]), int(dim_tokens[1])
        except ValueError:
            return InputValidationResult(False, "INVALID_INPUT", "Matrix dimensions R and C must be integers.")

        if len(lines) < R + 1:
            return InputValidationResult(False, "INVALID_INPUT", f"Incomplete matrix: declared R={R} rows, but only {len(lines)-1} rows provided.")

        for r_idx in range(1, R + 1):
            row_tokens = lines[r_idx].split()
            if len(row_tokens) != C:
                return InputValidationResult(
                    False,
                    "INVALID_INPUT",
                    f"Incomplete matrix row {r_idx}: expected C={C} elements, got {len(row_tokens)}."
                )

        return InputValidationResult(True, "VALID", f"Valid {R}x{C} matrix.")

    # -----------------------------------------------------------------
    # Single String Validator
    # -----------------------------------------------------------------
    def _validate_string_single(self, text: str, constraints: Optional[ProblemConstraints], statement: str = "") -> InputValidationResult:
        s = text.strip()
        if not s:
            return InputValidationResult(False, "INVALID_INPUT", "Input string is empty.")
        if constraints and getattr(constraints, 'string_len_min', None) and len(s) < constraints.string_len_min:
            return InputValidationResult(False, "INVALID_INPUT", f"String length {len(s)} is below min constraint {constraints.string_len_min}.")
        if constraints and getattr(constraints, 'string_len_max', None) and len(s) > constraints.string_len_max:
            return InputValidationResult(False, "INVALID_INPUT", f"String length {len(s)} exceeds max constraint {constraints.string_len_max}.")

        lowered_stmt = statement.lower()
        # Reject numeric-only inputs when problem expects text/letters rather than numeric strings
        allows_digits_in_alpha = constraints and getattr(constraints, 'has_explicit_alphabet', False) and any(ch.isdigit() for ch in getattr(constraints, 'alphabet', ''))
        expects_numeric_str = allows_digits_in_alpha or any(w in lowered_stmt for w in ["digit", "digits", "numeric", "alphanumeric", "number string", "binary string"])
        if not expects_numeric_str and re.match(r'^-?\d+(\.\d+)?$', s):
            return InputValidationResult(False, "INVALID_INPUT", f"Numeric-only input '{s}' violates string input contract.")

        # Check if spaces are permitted
        allows_spaces = (constraints and ' ' in getattr(constraints, 'alphabet', '')) or any(
            w in lowered_stmt for w in [
                "space", "spaces", "sentence", "phrase", "words", "separated by",
                "longest word", "count words", "word count", "character frequency",
                "tokenization", "tokenize", "delimiter"
            ]
        )
        
        if not allows_spaces and any(c.isspace() for c in s):
            return InputValidationResult(False, "INVALID_INPUT", "Single-token string cannot contain spaces or whitespace.")
        
        if constraints and getattr(constraints, 'has_explicit_alphabet', False):
            allowed_alphabet = set(constraints.alphabet)
            if allows_spaces:
                allowed_alphabet.add(" ")
            invalid_chars = [ch for ch in s if ch not in allowed_alphabet]
            if invalid_chars:
                return InputValidationResult(False, "INVALID_INPUT", f"String contains characters not in allowed alphabet: {''.join(sorted(set(invalid_chars)))}.")
        
        return InputValidationResult(True, "VALID", f"Valid string token of length {len(s)}.")

    def _validate_string_multi(self, lines: List[str], constraints: Optional[ProblemConstraints], statement: str = "") -> InputValidationResult:
        non_empty = [l for l in lines if l.strip()]
        if len(non_empty) < 2:
            return InputValidationResult(False, "INVALID_INPUT", f"Multi-string contract requires at least 2 non-empty string lines, got {len(non_empty)}.")
        for idx, line in enumerate(non_empty[:2]):
            res = self._validate_string_single(line, constraints, statement)
            if not res.is_valid:
                return InputValidationResult(False, "INVALID_INPUT", f"Line {idx+1}: {res.message}")
        return InputValidationResult(True, "VALID", f"Valid multi-string input ({len(non_empty)} lines).")

    def _validate_string_array(self, text: str, constraints: Optional[ProblemConstraints], statement: str = "") -> InputValidationResult:
        tokens = text.strip().split()
        if not tokens:
            return InputValidationResult(False, "INVALID_INPUT", "String array input is empty.")
        if all(re.match(r'^-?\d+(\.\d+)?$', tok) for tok in tokens):
            return InputValidationResult(False, "INVALID_INPUT", "Numeric-only tokens violate string array contract.")
        return InputValidationResult(True, "VALID", f"Valid string array ({len(tokens)} words).")

    # -----------------------------------------------------------------
    # Bracket Sequence / Balanced Parentheses Validator
    # -----------------------------------------------------------------
    def _validate_bracket_sequence(self, text: str, constraints: Optional[ProblemConstraints]) -> InputValidationResult:
        s = text.strip()
        if not s:
            return InputValidationResult(False, "INVALID_INPUT", "Bracket sequence is empty.")
        valid_chars = set("()[]{} \t\r\n")
        for i, ch in enumerate(s):
            if ch not in valid_chars:
                return InputValidationResult(
                    False,
                    "INVALID_INPUT",
                    f"Invalid character '{ch}' at position {i+1}: Bracket sequences only accept '(', ')', '{', '}', '[', ']'."
                )
        return InputValidationResult(True, "VALID", f"Valid bracket sequence ({len(s)} characters).")

    # -----------------------------------------------------------------
    # Multi Array with Parameters Validator (Knapsack)
    # -----------------------------------------------------------------
    def _validate_multi_array_params(self, lines: List[str], constraints: Optional[ProblemConstraints]) -> InputValidationResult:
        if len(lines) != 3:
            return InputValidationResult(False, "INVALID_INPUT", f"Expected 3 lines (Header, Values, Weights), got {len(lines)}.")
        header = lines[0].split()
        if len(header) < 2:
            return InputValidationResult(False, "INVALID_INPUT", "Line 1 must contain N and capacity/target.")
        try:
            N = int(header[0])
        except ValueError:
            return InputValidationResult(False, "INVALID_INPUT", "N must be an integer.")

        v1 = lines[1].split()
        v2 = lines[2].split()
        if len(v1) != N or len(v2) != N:
            return InputValidationResult(
                False,
                "INVALID_INPUT",
                f"Array length mismatch: Header declared N={N}, but line 2 has {len(v1)} and line 3 has {len(v2)}."
            )
        return InputValidationResult(True, "VALID", f"Valid multi-array structure with N={N}.")

input_validator = InputValidator()
