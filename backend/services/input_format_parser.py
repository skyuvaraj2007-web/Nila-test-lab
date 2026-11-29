"""
Input Format Parser Module.
Deeply analyzes programming question text, declared input formats, and sample inputs
to determine the exact serialization schema for standard input (STDIN).
"""

import re
from typing import List, Dict, Any, Optional, Tuple
from dataclasses import dataclass, field

@dataclass
class LineSpec:
    line_index: int
    data_type: str  # 'int', 'float', 'string', 'int_array', 'string_array', 'char_matrix_row'
    count_variable: Optional[str] = None  # e.g., 'N', 'M', 'C'
    fixed_count: Optional[int] = None
    delimiter: str = ' '
    description: str = ''

@dataclass
class InputContract:
    contract_type: str
    line_specs: List[LineSpec] = field(default_factory=list)
    raw_sample_inputs: List[str] = field(default_factory=list)
    variables_declared: Dict[str, str] = field(default_factory=dict)
    has_length_prefix: bool = False
    prefix_variable: str = 'N'
    element_type: str = 'int'
    matrix_rows_var: Optional[str] = None
    matrix_cols_var: Optional[str] = None
    is_ambiguous: bool = False
    ambiguity_reason: Optional[str] = None
    format_variant: Optional[str] = None
    record_fields: List[Tuple[str, str]] = field(default_factory=list)
    record_count_var: str = 'N'

class InputFormatParser:
    """
    Parses problem statements to extract exact input layout contracts.
    Combines sample input inference, explicit format parsing, and semantic heuristics.
    """

    def parse_contract(self, statement: str, constraints_str: str = "", title: str = "") -> InputContract:
        combined = f"{title}\n{statement}\n{constraints_str}".strip()
        lowered = combined.lower()

        # 1. Extract Sample Inputs
        sample_inputs = self._extract_sample_inputs(statement)

        # 2. Extract Declared Input Format section if present
        format_section = self._extract_input_format_section(statement)

        # 3. Detect Contract Type
        contract_type, line_specs, has_prefix, format_variant, record_fields, is_ambiguous, ambiguity_reason = self._infer_contract_type(
            statement=statement,
            lowered=lowered,
            format_section=format_section,
            sample_inputs=sample_inputs
        )

        return InputContract(
            contract_type=contract_type,
            line_specs=line_specs,
            raw_sample_inputs=sample_inputs,
            has_length_prefix=has_prefix,
            element_type="string" if contract_type in ("STRING_SINGLE", "STRING_MULTI", "BRACKET_SEQUENCE") else self._detect_element_type(lowered),
            format_variant=format_variant,
            record_fields=record_fields,
            is_ambiguous=is_ambiguous,
            ambiguity_reason=ambiguity_reason
        )

    def _extract_sample_inputs(self, text: str) -> List[str]:
        """Extracts candidate sample inputs from sections like 'Input:', 'Sample Input:', etc."""
        samples = []
        
        # Pattern 1: Explicit Sample Input / Input blocks (never match "Input Format:")
        pattern = re.compile(
            r'(sample\s+input(?:\s*\d+)?\s*:|example(?:\s*\d+)?\s*input\s*:|(?:^|\n)\s*input(?:\s*\d+)?\s*:(?!\s*format))\s*\n?(.*?)(?=(?:sample\s+output|example(?:\s*\d+)?\s*output|(?:^|\n)\s*output\s*(?:\d+)?\s*:|\bexplanation\b|\bnote\b|\bconstraints\b|\Z))',
            re.IGNORECASE | re.DOTALL
        )
        
        prose_prefixes = (
            "format", "a single", "one ", "an integer", "a line", "first line",
            "the first line", "given ", "two ", "three ", "n lines", "each "
        )
        for m in pattern.finditer(text):
            header = m.group(1).strip().lower()
            raw = m.group(2).strip()
            # Clean backticks or code fences
            raw = re.sub(r'^```[a-zA-Z]*\n', '', raw)
            raw = re.sub(r'\n```$', '', raw)
            raw = raw.strip()
            if not raw or len(raw) >= 1500:
                continue
            # If header is just "Input:" (not "Sample Input:"), skip prose format descriptions
            if not ("sample" in header or "example" in header):
                if raw.lower().startswith(prose_prefixes):
                    continue
            lines = [line.strip() for line in raw.split('\n') if line.strip()]
            clean_sample = "\n".join(lines)
            if clean_sample and clean_sample not in samples:
                samples.append(clean_sample)

        return samples

    def _extract_input_format_section(self, text: str) -> str:
        """Extracts the 'Input Format' description paragraph."""
        m = re.search(
            r'(?:input\s+format|input\s+structure)\s*:\s*(.*?)(?=(?:output\s+format|constraints|sample|example|\Z))',
            text,
            re.IGNORECASE | re.DOTALL
        )
        return m.group(1).strip() if m else ""

    def _detect_element_type(self, lowered: str) -> str:
        """Infers default scalar/array element type."""
        if any(w in lowered for w in ["floating point", "float", "decimal", "precision"]):
            return "float"
        elif any(w in lowered for w in ["character", "alphabet", "word", "string", "substring", "text"]):
            if any(w in lowered for w in ["array of integers", "integer", "number", "sum", "digits"]):
                return "int"
            return "string"
        return "int"

    def _infer_contract_type(
        self,
        statement: str,
        lowered: str,
        format_section: str,
        sample_inputs: List[str]
    ) -> Tuple[str, List[LineSpec], bool, Optional[str], List[Tuple[str, str]], bool, Optional[str]]:
        """Infers the structural contract of standard input."""

        # -------------------------------------------------------------
        # Universal Classification Priority Rules:
        # 0. N Records with Structured Fields (e.g., student name and marks)
        # 1. Matrix Transpose & specialized matrix operations
        # 2. Multiple test-case processing
        # 3. Binary Search & BST separation
        # -------------------------------------------------------------

        # Priority 0: N Records with structured fields (e.g. Student sorting, Item inventories)
        if sample_inputs:
            for s_inp in sample_inputs:
                s_lines = [l.strip() for l in s_inp.split('\n') if l.strip()]
                if len(s_lines) >= 2:
                    toks0 = s_lines[0].split()
                    if len(toks0) == 1 and re.match(r'^\d+$', toks0[0]):
                        N_cand = int(toks0[0])
                        if N_cand >= 1 and len(s_lines) == N_cand + 1:
                            rec_tokens = [line.split() for line in s_lines[1:]]
                            field_lens = [len(rt) for rt in rec_tokens]
                            if len(set(field_lens)) == 1 and field_lens[0] >= 2:
                                not_matrix_or_graph = not any(w in lowered for w in [
                                    "matrix transpose", "transpose matrix", "unweighted", "dijkstra", "shortest path"
                                ])
                                has_alpha_or_keyword = any(
                                    any(re.search(r'[a-zA-Z]', tok) for tok in rt) for rt in rec_tokens
                                ) or any(w in lowered for w in [
                                    "student", "marks", "score", "record", "name", "sort students", "students by marks"
                                ])
                                if not_matrix_or_graph and has_alpha_or_keyword:
                                    inferred_fields = []
                                    first_rec = rec_tokens[0]
                                    for idx, tok in enumerate(first_rec):
                                        if re.match(r'^-?\d+$', tok):
                                            inferred_fields.append(('int', f"field_{idx}"))
                                        elif re.match(r'^-?\d+\.\d+$', tok):
                                            inferred_fields.append(('float', f"field_{idx}"))
                                        else:
                                            inferred_fields.append(('string', f"field_{idx}"))
                                    return (
                                        "N_RECORDS_WITH_FIELDS",
                                        [
                                            LineSpec(0, "int", description="Number of records N"),
                                            LineSpec(1, "record_fields", count_variable="N", description=f"N records with {field_lens[0]} fields")
                                        ],
                                        True,
                                        None,
                                        inferred_fields,
                                        False,
                                        None
                                    )

        # Check explicit problem statement text for N records (e.g. Sort Students by Marks, Employees by Salary, Items by Price)
        has_n_records_decl = (
            any(w in lowered for w in [
                "sort students", "students by marks", "student's name and",
                "name and marks", "name and their marks", "name and score",
                "students and their marks", "student name and marks",
                "name and age", "name and salary", "employee", "employees",
                "item and price", "product and price", "book and price",
                "id and value", "key and value", "string and integer"
            ]) or
            ("first line contains" in lowered and "n" in lowered and any(w in lowered for w in ["records", "students", "employees", "items", "product items", "persons", "name and"])) or
            (any(w in lowered for w in ["next n lines", "following n lines", "subsequent n lines", "n lines each contain", "n lines follow"]) and any(w in lowered for w in ["name", "student", "marks", "score", "age", "salary", "price", "string and integer"]))
        )
        if has_n_records_decl:
            if "salary" in lowered:
                fields = [("string", "name"), ("int", "salary")]
            elif "price" in lowered or "cost" in lowered:
                fields = [("string", "item"), ("int", "price")]
            elif "age" in lowered:
                fields = [("string", "name"), ("int", "age")]
            elif "score" in lowered:
                fields = [("string", "name"), ("int", "score")]
            else:
                fields = [("string", "name"), ("int", "marks")]

            return (
                "N_RECORDS_WITH_FIELDS",
                [
                    LineSpec(0, "int", description="Number of records N"),
                    LineSpec(1, "record_fields", count_variable="N", description=f"N records of {fields[0][1]} {fields[1][1]}")
                ],
                True,
                None,
                fields,
                False,
                None
            )

        # Priority 1: Matrix Transpose
        if any(w in lowered for w in [
            "matrix transpose", "transpose matrix", "transpose of a matrix",
            "transpose of an r by c", "print its transpose matrix",
            "compute and print its transpose", "print its transpose"
        ]) or ("transpose" in lowered and "matri" in lowered):
            return "MATRIX_TRANSPOSE", [
                LineSpec(0, "int_tuple", fixed_count=2, description="R and C"),
                LineSpec(1, "int_matrix", description="Matrix rows")
            ], True, None, [], False, None

        # Priority 2: Multiple Test-Case Processing
        if any(w in lowered for w in [
            "multiple test-case processing", "multiple test cases", "multiple testcase",
            "process multiple test", "first line contains integer t", "t test cases",
            "each subsequent test case consists of two integers", "number of test cases t"
        ]) or (("multiple test" in lowered or "t test" in lowered) and any(w in lowered for w in ["case", "cases"])):
            return "MULTIPLE_TEST_CASES", [
                LineSpec(0, "int", description="Number of test cases T"),
                LineSpec(1, "test_cases", description="T records of A and B")
            ], True, None, [], False, None

        # Priority 3: Binary Search (Distinct from BST)
        if any(w in lowered for w in [
            "binary search", "search an element using binary search",
            "bsearch", "binary search in array"
        ]) and not ("tree" in lowered or bool(re.search(r"\bbst\b", lowered))):
            variant = "NK_ARRAY"
            if sample_inputs:
                sample_lines = [l.strip() for l in sample_inputs[0].split('\n') if l.strip()]
                if len(sample_lines) == 2:
                    toks1 = sample_lines[0].split()
                    toks2 = sample_lines[1].split()
                    if len(toks1) == 2 and len(toks2) >= 1:
                        variant = "NK_ARRAY"
                    elif len(toks1) >= 1 and len(toks2) == 1:
                        variant = "ARRAY_K"
                elif len(sample_lines) >= 3:
                    variant = "N_ARRAY_K"
            else:
                if any(w in lowered for w in ["two integers n and k", "n and k", "first line contains two integers"]):
                    variant = "NK_ARRAY"
                elif "third line" in lowered or ("first line contains n" in lowered and "second line contains" in lowered and "k" in lowered):
                    variant = "N_ARRAY_K"
                elif "first line contains space-separated integers representing the array" in lowered:
                    variant = "ARRAY_K"
            return "BINARY_SEARCH", [
                LineSpec(0, "binary_search_header"),
                LineSpec(1, "binary_search_array")
            ], True, variant, [], False, None

        # Check if sample input gives clear structural evidence
        if sample_inputs:
            first_sample = sample_inputs[0]
            sample_lines = [l.strip() for l in first_sample.split('\n') if l.strip()]
            
            # If sample has 1 line:
            if len(sample_lines) == 1:
                tokens = sample_lines[0].split()
                # Check for Postfix / Reverse Polish Notation hint
                is_postfix_hint = any(w in lowered for w in ["postfix", "reverse polish", "rpn", "polish notation", "expression in reverse polish"])
                has_arithmetic_ops = any(t in ("+", "-", "*", "/") for t in tokens)
                has_int_operands = any(re.match(r'^-?\d+$', t) for t in tokens)

                if is_postfix_hint or (has_arithmetic_ops and has_int_operands):
                    return "POSTFIX_EXPRESSION", [LineSpec(0, "postfix_tokens")], False, None, [], False, None

                is_bracket_hint = any(w in lowered for w in ["parenthes", "bracket", "brackets", "valid parentheses", "balanced parentheses", "balanced brackets", "bracket matching"])
                sample_token = tokens[0].strip() if len(tokens) == 1 else "".join(tokens)
                has_brackets_only = len(sample_token) > 0 and all(ch in "()[]{}" for ch in sample_token)
                if is_bracket_hint or has_brackets_only:
                    return "BRACKET_SEQUENCE", [LineSpec(0, "bracket_string")], False, None, [], False, None

                if len(tokens) == 1:
                    if re.match(r'^-?\d+$', tokens[0]):
                        return "SCALAR_SINGLE", [LineSpec(0, "int")], False, None, [], False, None
                    elif re.match(r'^-?\d+\.\d+$', tokens[0]):
                        return "SCALAR_SINGLE", [LineSpec(0, "float")], False, None, [], False, None
                    else:
                        return "STRING_SINGLE", [LineSpec(0, "string")], False, None, [], False, None
                else:
                    # Multi-token on single line
                    all_ints = all(re.match(r'^-?\d+$', t) for t in tokens)
                    if all_ints:
                        # Check if it's a fixed tuple (e.g. A B, X Y, L W, B E M) or raw array
                        is_explicit_array = any(w in lowered for w in ["array of", "elements of array", "list of integers", "integer array"])
                        is_tuple_hint = any(w in lowered for w in ["two", "three", "pair", "tuple", "triple", "coordinates", "point", "integers", "l and w", "x and y", "a and b", "b e m", "b, e", "gcd"])
                        if len(tokens) in (2, 3, 4) and (not is_explicit_array or is_tuple_hint):
                            return "SCALAR_TUPLE", [LineSpec(0, "int", fixed_count=len(tokens))], False, None, [], False, None
                        return "ARRAY_1D_RAW", [LineSpec(0, "int_array")], False, None, [], False, None
                    else:
                        return "STRING_SINGLE", [LineSpec(0, "string")], False, None, [], False, None

            # If sample has 2 lines:
            elif len(sample_lines) == 2:
                line1_tokens = sample_lines[0].split()
                line2_tokens = sample_lines[1].split()

                # Check if Line 1 is integer N and Line 2 has N elements (Length-prefixed array)
                if len(line1_tokens) == 1 and re.match(r'^\d+$', line1_tokens[0]):
                    n_val = int(line1_tokens[0])
                    if len(line2_tokens) == n_val or any(w in lowered for w in ["first line contains n", "size of array", "length of array", "number of elements"]):
                        return "ARRAY_1D_LENGTH_PREFIXED", [
                            LineSpec(0, "int", description="Size N"),
                            LineSpec(1, "int_array", count_variable="N", description="N elements")
                        ], True, None, [], False, None

                # Check if Line 1 has array and Line 2 has target (e.g. Two Sum, Sliding Window target)
                if len(line2_tokens) == 1 and len(line1_tokens) > 1:
                    return "ARRAY_WITH_TARGET", [
                        LineSpec(0, "int_array", description="Array elements"),
                        LineSpec(1, "int", description="Target / Window size K")
                    ], False, None, [], False, None

                # Check if Line 1 has N K and Line 2 has array
                if len(line1_tokens) == 2 and len(line2_tokens) > 1:
                    if any(w in lowered for w in ["search", "target", "find", "index", "occurrence", "k"]):
                        return "BINARY_SEARCH", [
                            LineSpec(0, "int_tuple", fixed_count=2, description="N and K"),
                            LineSpec(1, "int_array", count_variable="N", description="Array elements")
                        ], True, "NK_ARRAY", [], False, None
                    return "ARRAY_1D_LENGTH_PREFIXED", [
                        LineSpec(0, "int_tuple", fixed_count=2, description="N and K"),
                        LineSpec(1, "int_array", count_variable="N", description="Array elements")
                    ], True, None, [], False, None

                # Check if both lines are strings (e.g. LCS, edit distance)
                if not any(re.match(r'^-?\d+$', t) for t in line1_tokens) and not any(re.match(r'^-?\d+$', t) for t in line2_tokens):
                    return "STRING_MULTI", [
                        LineSpec(0, "string", description="First string"),
                        LineSpec(1, "string", description="Second string")
                    ], False, None, [], False, None

            # If sample has 3+ lines (e.g., matrix, graph, knapsack, multiple test cases)
            elif len(sample_lines) >= 3:
                line1_tokens = sample_lines[0].split()
                if len(line1_tokens) in (1, 2) and all(re.match(r'^\d+$', t) for t in line1_tokens):
                    r_val = int(line1_tokens[0])
                    c_val = int(line1_tokens[1]) if len(line1_tokens) > 1 else r_val

                    # 1. Graph structures: First line is V E
                    if len(line1_tokens) == 2 and any(w in lowered for w in ["graph", "verti", "edge", "node", "connected", "path", "tree", "u and v", "u v", "shortest path", "dijkstra", "bfs"]):
                        V_val, E_val = r_val, c_val
                        # Check if has query on the last line (S D) -> E + 2 lines total
                        if len(sample_lines) == E_val + 2 and len(sample_lines[-1].split()) == 2:
                            edge_token_counts = [len(l.split()) for l in sample_lines[1:1 + E_val]]
                            # If all edges have 2 tokens -> strictly unweighted
                            if all(cnt == 2 for cnt in edge_token_counts) or "unweighted" in lowered:
                                return "GRAPH_UNWEIGHTED_SHORTEST_PATH", [
                                    LineSpec(0, "int_tuple", fixed_count=2, description="V and E"),
                                    LineSpec(1, "int_matrix", count_variable=f"{E_val} edges", description="Edges u v (unweighted)"),
                                    LineSpec(2, "int_tuple", fixed_count=2, description="Source S and Destination D")
                                ], True, None, [], False, None
                            # If edges have 3 tokens -> weighted
                            elif any(cnt == 3 for cnt in edge_token_counts) or any(w in lowered for w in ["weight", "cost", "dijkstra"]):
                                return "GRAPH_WEIGHTED_SHORTEST_PATH", [
                                    LineSpec(0, "int_tuple", fixed_count=2, description="V and E"),
                                    LineSpec(1, "int_matrix", count_variable=f"{E_val} edges", description="Edges u v w (weighted)"),
                                    LineSpec(2, "int_tuple", fixed_count=2, description="Source S and Destination D")
                                ], True, None, [], False, None
                        
                        # Graph without query line or standard edge list
                        edge_token_counts = [len(l.split()) for l in sample_lines[1:min(len(sample_lines), 1 + E_val)]]
                        if all(cnt == 2 for cnt in edge_token_counts):
                            return "GRAPH_EDGELIST", [
                                LineSpec(0, "int_tuple", fixed_count=2, description="V and E"),
                                LineSpec(1, "int_matrix", description="Edge list u v")
                            ], True, None, [], False, None
                        return "GRAPH_EDGELIST", [
                            LineSpec(0, "int_tuple", fixed_count=2, description="V and E"),
                            LineSpec(1, "int_matrix", description="Edge list")
                        ], True, None, [], False, None

                    # 2. Knapsack or multi-array with parameter header (e.g. Line 0: N W, Line 1: N values, Line 2: N weights)
                    if (any(w in lowered for w in ["knapsack", "capacity", "weights", "values", "items"]) or \
                       (len(sample_lines) == 3 and len(sample_lines[1].split()) > 1 and len(sample_lines[2].split()) > 1)) and \
                       not any(w in lowered for w in ["matrix", "grid", "rows and columns", "transpose", "multiple test"]):
                        return "MULTI_ARRAY_WITH_PARAMS", [
                            LineSpec(0, "int_tuple", fixed_count=len(line1_tokens), description="Parameters"),
                            LineSpec(1, "int_array", description="First array"),
                            LineSpec(2, "int_array", description="Second array")
                        ], True, None, [], False, None

                    # 3. Check if subsequent lines match rows of matrix
                    if len(sample_lines) >= r_val + 1:
                        if any(w in lowered for w in ["matrix", "grid", "rows and columns", "2d array"]):
                            return "MATRIX_2D", [
                                LineSpec(0, "int_tuple", fixed_count=len(line1_tokens), description="Dimensions R C"),
                                LineSpec(1, "int_matrix", count_variable=f"{r_val}x{c_val}", description="Matrix rows")
                            ], True, None, [], False, None

        # Fallback to Text Analysis if no sample input was provided or sample was ambiguous
        if any(w in lowered for w in ["postfix", "reverse polish", "rpn", "polish notation", "expression in reverse polish"]):
            return "POSTFIX_EXPRESSION", [LineSpec(0, "postfix_tokens")], False, None, [], False, None
        elif any(w in lowered for w in ["parenthes", "bracket", "brackets", "valid parentheses", "balanced parentheses", "balanced brackets", "bracket matching"]):
            return "BRACKET_SEQUENCE", [LineSpec(0, "bracket_string")], False, None, [], False, None
        elif any(w in lowered for w in ["unweighted graph", "unweighted shortest path", "shortest path in an unweighted"]) or \
             ("unweighted" in lowered and any(w in lowered for w in ["graph", "shortest path", "bfs", "path"])):
            return "GRAPH_UNWEIGHTED_SHORTEST_PATH", [
                LineSpec(0, "int_tuple", fixed_count=2, description="V and E"),
                LineSpec(1, "int_matrix", description="Edges u v (unweighted)"),
                LineSpec(2, "int_tuple", fixed_count=2, description="Source S and Destination D")
            ], True, None, [], False, None
        elif any(w in lowered for w in ["dijkstra", "weighted graph", "weighted shortest path"]) or \
             ("shortest path" in lowered and any(w in lowered for w in ["weight", "cost", "weighted"])):
            return "GRAPH_WEIGHTED_SHORTEST_PATH", [
                LineSpec(0, "int_tuple", fixed_count=2, description="V and E"),
                LineSpec(1, "int_matrix", description="Edges u v w (weighted)"),
                LineSpec(2, "int_tuple", fixed_count=2, description="Source S and Destination D")
            ], True, None, [], False, None
        elif any(w in lowered for w in ["shortest path"]):
            return "GRAPH_UNWEIGHTED_SHORTEST_PATH", [
                LineSpec(0, "int_tuple", fixed_count=2, description="V and E"),
                LineSpec(1, "int_matrix", description="Edges u v (unweighted)"),
                LineSpec(2, "int_tuple", fixed_count=2, description="Source S and Destination D")
            ], True, None, [], False, None
        elif any(w in lowered for w in ["first line contains n", "first line contains an integer n", "size of the array", "first line: n", "integer n on the first line", "n space-separated integers"]):
            return "ARRAY_1D_LENGTH_PREFIXED", [
                LineSpec(0, "int", description="Size N"),
                LineSpec(1, "int_array", count_variable="N", description="N elements")
            ], True, None, [], False, None
        elif any(w in lowered for w in ["matrix", "grid", "2d array"]):
            return "MATRIX_2D", [
                LineSpec(0, "int_tuple", fixed_count=2, description="R C"),
                LineSpec(1, "int_matrix", description="Matrix rows")
            ], True, None, [], False, None
        elif re.search(r'\bgraphs?\b', lowered) or any(w in lowered for w in ["vertices and edges", "number of vertices"]):
            return "GRAPH_EDGELIST", [
                LineSpec(0, "int_tuple", fixed_count=2, description="V E"),
                LineSpec(1, "int_matrix", description="Edges")
            ], True, None, [], False, None
        elif any(w in lowered for w in ["array of integers", "given an array", "elements of array"]):
            return "ARRAY_1D_RAW", [LineSpec(0, "int_array")], False, None, [], False, None
        elif any(w in lowered for w in ["longest common prefix", "anagram grouping", "group anagrams",
                                       "array of strings", "list of strings", "list of words",
                                       "words separated by spaces"]):
            return "STRING_ARRAY", [LineSpec(0, "string_array", description="Space-separated strings")], False, None, [], False, None
        elif any(w in lowered for w in ["two strings", "two words", "anagram", "s1 and s2", "first string", "second string",
                                       "longest common subsequence", "two lines of string",
                                       "string rotation", "rotation of", "pattern matching", "pattern p",
                                       "substring search", "subsequence", "lexicographical", "compare two strings"]):
            return "STRING_MULTI", [
                LineSpec(0, "string", description="First string"),
                LineSpec(1, "string", description="Second string")
            ], False, None, [], False, None
        elif any(w in lowered for w in ["given a string", "a string", "input string", "single string",
                                       "string s", "string checker", "palindrome", "palindrome partitioning",
                                       "reverse a string", "reverse the string",
                                       "check if the string", "check if a string",
                                       "lowercase string", "uppercase string",
                                       "given a sentence", "a sentence", "sentence of",
                                       "english letters", "lowercase letters", "uppercase letters",
                                       "vowels and consonants", "count vowels", "alphabetic",
                                       "character frequency", "non-repeating", "non repeating",
                                       "remove duplicate", "longest word", "count words", "word count",
                                       "string compression", "compress the string",
                                       "run-length encoding", "run length encoding",
                                       "repeated substring", "string tokenization", "tokenize",
                                       "contains only", "consists of"]):
            return "STRING_SINGLE", [LineSpec(0, "string")], False, None, [], False, None
        elif any(w in lowered for w in ["floating", "real number", "double"]) and "decimal digits" not in lowered:
            return "SCALAR_SINGLE", [LineSpec(0, "float")], False, None, [], False, None
        elif any(w in lowered for w in ["two integers", "two numbers", "a and b"]):
            return "SCALAR_TUPLE", [LineSpec(0, "int", fixed_count=2)], False, None, [], False, None
        elif any(w in lowered for w in ["single integer", "positive integer", "integer n", "a number n"]):
            return "SCALAR_SINGLE", [LineSpec(0, "int")], False, None, [], False, None

        # Check for Ambiguous / Incomplete Problem Statements (Requirement 8)
        if len(statement.split()) < 10 and not sample_inputs and not format_section:
            return "AMBIGUOUS", [LineSpec(0, "unknown")], False, None, [], True, (
                "The input contract cannot be confidently determined from the problem text. "
                "Please specify a sample input or clarify the expected input format."
            )

        # Generic default scalar/token structure
        return "SCALAR_SINGLE", [LineSpec(0, "int")], False, None, [], False, None

input_format_parser = InputFormatParser()
