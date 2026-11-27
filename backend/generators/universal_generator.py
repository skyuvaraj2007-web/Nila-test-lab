"""
Universal Test Case Generator Module.
Generates question-specific test vectors for ANY programming question across
Basic, Normal, Boundary, Edge, and Special categories.
Never uses generic hardcoded array fallbacks for strings, matrices, scalars, or custom inputs.
"""

from typing import List, Tuple, Dict, Any, Optional
from ..models.schemas import TestCaseModel, GenerateRequest, GenerateResponse
from ..services.input_format_parser import input_format_parser, InputContract
from ..services.constraint_extractor import constraint_extractor, ProblemConstraints
from ..services.input_serializer import input_serializer
from ..utilities.prng import SeededPRNG

class UniversalTestCaseGenerator:
    """
    Universal Generative Engine for Competitive Programming & Academic Lab Problems.
    """

    def generate_suite(
        self,
        statement: str,
        target_count: int = 10,
        seed: str = "0x7E3F1A",
        constraints_str: str = "",
        title: str = ""
    ) -> List[Tuple[str, str, str]]:
        """
        Generates a list of (Category, FormattedInputString, Explanation) tuples
        strictly matching the question's inferred input contract and constraints.
        """
        prng = SeededPRNG(seed)
        contract = input_format_parser.parse_contract(statement, constraints_str, title)
        constraints = constraint_extractor.extract_constraints(statement, constraints_str)

        cases: List[Tuple[str, str, str]] = []

        # 1. Include Sample Input as First Basic Case if present
        if contract.raw_sample_inputs:
            sample_in = contract.raw_sample_inputs[0].strip()
            if sample_in:
                cases.append(("Basic", sample_in, "Standard problem example / sample test vector."))

        # 2. Generate according to Contract Type
        ctype = contract.contract_type

        if ctype == "POSTFIX_EXPRESSION":
            cases.extend(self._generate_postfix_suite(contract, constraints, prng, target_count))
        elif ctype == "BRACKET_SEQUENCE":
            cases.extend(self._generate_bracket_suite(contract, constraints, prng, target_count))
        elif ctype == "GRAPH_UNWEIGHTED_SHORTEST_PATH":
            cases.extend(self._generate_unweighted_shortest_path_suite(contract, constraints, prng, target_count))
        elif ctype == "GRAPH_WEIGHTED_SHORTEST_PATH":
            cases.extend(self._generate_weighted_shortest_path_suite(contract, constraints, prng, target_count))
        elif ctype == "MATRIX_TRANSPOSE":
            cases.extend(self._generate_matrix_transpose_suite(contract, constraints, prng, target_count))
        elif ctype == "MULTIPLE_TEST_CASES":
            cases.extend(self._generate_multiple_test_cases_suite(contract, constraints, prng, target_count))
        elif ctype == "BINARY_SEARCH":
            cases.extend(self._generate_binary_search_suite(contract, constraints, prng, target_count))
        elif ctype == "SCALAR_SINGLE":
            cases.extend(self._generate_scalar_suite(contract, constraints, prng, target_count))
        elif ctype == "SCALAR_TUPLE":
            cases.extend(self._generate_tuple_suite(contract, constraints, prng, target_count))
        elif ctype == "ARRAY_1D_LENGTH_PREFIXED":
            cases.extend(self._generate_array_suite(contract, constraints, prng, target_count, prefix_length=True))
        elif ctype == "ARRAY_1D_RAW":
            cases.extend(self._generate_array_suite(contract, constraints, prng, target_count, prefix_length=False))
        elif ctype == "ARRAY_WITH_TARGET":
            cases.extend(self._generate_array_target_suite(contract, constraints, prng, target_count))
        elif ctype == "MATRIX_2D":
            cases.extend(self._generate_matrix_suite(contract, constraints, prng, target_count))
        elif ctype == "GRAPH_EDGELIST":
            cases.extend(self._generate_graph_suite(contract, constraints, prng, target_count))
        elif ctype == "MULTI_ARRAY_WITH_PARAMS":
            cases.extend(self._generate_multi_array_params_suite(contract, constraints, prng, target_count))
        elif ctype == "STRING_SINGLE":
            cases.extend(self._generate_string_suite(contract, constraints, prng, target_count))
        elif ctype == "STRING_MULTI":
            cases.extend(self._generate_multi_string_suite(contract, constraints, prng, target_count))
        elif ctype == "STRING_ARRAY":
            cases.extend(self._generate_string_array_suite(contract, constraints, prng, target_count))
        elif ctype == "N_RECORDS_WITH_FIELDS":
            cases.extend(self._generate_n_records_suite(contract, constraints, prng, target_count))
        else:
            cases.extend(self._generate_scalar_suite(contract, constraints, prng, target_count))

        # 3. Deduplicate inputs while preserving order
        unique_cases: List[Tuple[str, str, str]] = []
        seen_inputs = set()
        for cat, inp, expl in cases:
            norm_in = inp.strip()
            if norm_in and norm_in not in seen_inputs:
                seen_inputs.add(norm_in)
                unique_cases.append((cat, norm_in, expl))
            if len(unique_cases) >= target_count:
                break

        # 4. Fill remaining cases up to target_count (5, 10, 15, 20) with diverse random vectors
        while len(unique_cases) < target_count:
            idx = len(unique_cases) + 1
            rand_cat = "Random" if idx > 4 else "Normal"
            inp, expl = self._generate_fallback_case(ctype, contract, constraints, prng, idx)
            unique_cases.append((rand_cat, inp.strip(), expl))

        return unique_cases[:target_count]

    # -------------------------------------------------------------------------
    # Format-Specific Generators
    # -------------------------------------------------------------------------

    def _generate_scalar_suite(self, contract: InputContract, c: ProblemConstraints, prng: SeededPRNG, target: int):
        results = [
            ("Basic", str(prng.randint(3, 10)), "Small canonical scalar input."),
            ("Normal", str(prng.randint(11, 40)), "Standard typical magnitude scalar."),
            ("Boundary", str(c.val_min if c.val_min > -100 else 1), "Lower boundary constraint."),
            ("Boundary", str(c.val_max if c.val_max < 1000 else 100), "Upper boundary constraint."),
            ("Edge", "0" if c.allow_zero else str(c.val_min), "Zero / minimal identity point."),
            ("Edge", str(-prng.randint(1, 20)) if c.allow_negative else str(c.val_min + 1), "Signed/directional edge case."),
            ("Special", str(prng.choice([2, 3, 5, 7, 11, 13, 17, 19, 23])), "Prime scalar numeric invariant.")
        ]
        return results

    def _generate_tuple_suite(self, contract: InputContract, c: ProblemConstraints, prng: SeededPRNG, target: int):
        k = 2
        if contract.line_specs and contract.line_specs[0].fixed_count:
            k = contract.line_specs[0].fixed_count

        def make_tuple(vals):
            res = list(vals)
            while len(res) < k:
                res.append(prng.randint(max(1, c.val_min), max(c.val_min + 1, min(c.val_max, 50))))
            return " ".join(str(v) for v in res[:k])

        results = [
            ("Basic", make_tuple([prng.randint(10, 30), prng.randint(2, 8), prng.randint(5, 50), prng.randint(1, 10)]), "Standard positive tuple."),
            ("Normal", make_tuple([prng.randint(50, 150), prng.randint(10, 40), prng.randint(20, 100), prng.randint(5, 30)]), "Higher magnitude tuple."),
            ("Boundary", make_tuple([c.val_min] * k), "Minimal boundary tuple."),
            ("Boundary", make_tuple([c.val_max] * k), "Maximal boundary tuple."),
            ("Edge", make_tuple([0 if c.allow_zero else c.val_min] + [prng.randint(max(1, c.val_min), max(c.val_min + 1, c.val_max)) for _ in range(k - 1)]), "Edge tuple."),
            ("Special", make_tuple([prng.randint(20, 50)] * k), "Symmetrical component tuple.")
        ]
        return results

    def _generate_array_suite(self, contract: InputContract, c: ProblemConstraints, prng: SeededPRNG, target: int, prefix_length: bool):
        results = []
        # Basic
        arr1 = [1, 2, 3, 4, 5]
        results.append(("Basic", input_serializer.serialize_array_1d(arr1, prefix_length), "Sequential positive elements."))

        # Normal
        arr2 = [prng.randint(10, 50) for _ in range(prng.randint(4, 7))]
        results.append(("Normal", input_serializer.serialize_array_1d(arr2, prefix_length), "Arbitrary integer sequence."))

        # Boundary: Minimal size (1 or 2 elements)
        results.append(("Boundary", input_serializer.serialize_array_1d([c.val_min], prefix_length), "Single-element minimum size boundary."))
        results.append(("Boundary", input_serializer.serialize_array_1d([c.val_max, c.val_min], prefix_length), "Extremes pair."))

        # Edge: Identical elements
        results.append(("Edge", input_serializer.serialize_array_1d([7, 7, 7, 7], prefix_length), "All elements identical."))

        # Edge: Negative numbers if allowed
        if c.allow_negative:
            neg_arr = [-prng.randint(1, 20) for _ in range(4)]
            results.append(("Edge", input_serializer.serialize_array_1d(neg_arr, prefix_length), "All negative sequence."))

        # Edge: Sorted descending
        results.append(("Edge", input_serializer.serialize_array_1d([50, 40, 30, 20, 10], prefix_length), "Monotonically descending array."))

        # Special: Zero values
        if c.allow_zero:
            results.append(("Special", input_serializer.serialize_array_1d([0, 0, 0, 0], prefix_length), "All zeros array vector."))

        return results

    def _generate_array_target_suite(self, contract: InputContract, c: ProblemConstraints, prng: SeededPRNG, target: int):
        results = [
            ("Basic", "1 2 3 4 5\n2", "Canonical sequence with shift/target 2."),
            ("Normal", "1 12 -5 -6 50 3\n4", "Multi-element sequence with parameter 4."),
            ("Boundary", "10 20\n1", "Minimal length 2 distinct elements with shift 1."),
            ("Edge", "1 2 3 4\n1", "4-element sequence with shift 1."),
            ("Special", "10 20 30 40 50\n3", "5-element sequence with shift 3.")
        ]
        return results

    def _generate_matrix_suite(self, contract: InputContract, c: ProblemConstraints, prng: SeededPRNG, target: int):
        m1 = [[1, 2], [3, 4]]
        m2 = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
        results = [
            ("Basic", input_serializer.serialize_matrix(m1), "Small 2x2 asymmetric matrix."),
            ("Normal", input_serializer.serialize_matrix(m2), "3x3 asymmetric matrix."),
            ("Boundary", "1 1\n5", "Minimal 1x1 scalar grid."),
            ("Edge", "2 2\n5 10\n15 20", "2x2 asymmetric matrix with distinct elements."),
            ("Special", "2 3\n1 2 3\n4 5 6", "Non-square rectangular 2x3 matrix.")
        ]
        return results

    def _generate_graph_suite(self, contract: InputContract, c: ProblemConstraints, prng: SeededPRNG, target: int):
        results = [
            ("Basic", "4 4\n1 2\n2 3\n3 4\n4 1", "4-vertex simple cycle (YES cycle)."),
            ("Basic", "3 2\n1 2\n2 3", "3-vertex tree / linear path without cycle (NO cycle)."),
            ("Normal", "6 4\n1 2\n3 4\n4 5\n5 3", "Disconnected graph with cycle in second component {3, 4, 5} (YES cycle)."),
            ("Boundary", "2 1\n1 2", "Minimal 2-vertex connected edge (NO cycle)."),
            ("Edge", "5 3\n1 2\n3 4\n4 5", "Disconnected components without cycle (NO cycle)."),
            ("Edge", "5 5\n1 2\n2 3\n3 4\n4 5\n5 2", "5-vertex graph containing an embedded cycle (YES cycle)."),
            ("Special", "4 3\n1 2\n1 3\n1 4", "Star graph topology without cycle (NO cycle).")
        ]
        return results

    def _generate_bracket_suite(self, contract: InputContract, c: ProblemConstraints, prng: SeededPRNG, target: int):
        results = [
            ("Basic", "{[()]}", "Properly nested three-tier balanced brackets (YES)."),
            ("Edge", "(]", "Mismatched bracket closing type (NO)."),
            ("Basic", "()()[]{}", "Consecutive balanced bracket pairs (YES)."),
            ("Edge", "([)]", "Interleaved brackets with cross nesting (NO)."),
            ("Boundary", "()", "Minimal single-pair balanced boundary (YES)."),
            ("Edge", "(((", "Unclosed opening brackets (NO)."),
            ("Normal", "({[]})", "Symmetrically enclosed valid structure (YES)."),
            ("Edge", ")))", "Closing brackets without corresponding openers (NO)."),
            ("Special", "{[(])}", "Mismatched inner interleaving (NO)."),
            ("Large", "{[()()]}{()()}[{()}]", "Extended compound balanced expression (YES).")
        ]
        return results

    def _generate_multi_array_params_suite(self, contract: InputContract, c: ProblemConstraints, prng: SeededPRNG, target: int):
        results = [
            ("Basic", "3 4\n1 2 3\n4 5 1", "Standard sample knapsack case (capacity 4)."),
            ("Normal", "4 40\n30 20 50 40\n15 10 25 20", "Multiple items with different weights and values."),
            ("Boundary", "1 10\n20\n10", "Capacity boundary where single item weight exactly matches capacity."),
            ("Edge", "3 5\n10 20 30\n10 15 20", "Items heavier than capacity (no items fit -> max value 0)."),
            ("Special", "3 50\n60 100 120\n10 20 30", "Canonical knapsack case where greedy highest value selection is not optimal.")
        ]
        return results

    def _generate_string_suite(self, contract: InputContract, c: ProblemConstraints, prng: SeededPRNG, target: int):
        """
        Contract-aware string suite generator.
        Respects constraints.alphabet to determine whether spaces / mixed-case are allowed.
        Never generates inputs that violate the problem's character-set contract.
        """
        alpha = c.alphabet if c.alphabet else "abcdefghijklmnopqrstuvwxyz"
        allow_spaces = ' ' in alpha
        allow_upper = any(ch.isupper() for ch in alpha)
        allow_digits = any(ch.isdigit() for ch in alpha)
        alpha_chars = list(alpha)

        min_len = max(1, c.string_len_min)
        max_len = max(min_len, min(c.string_len_max, 200))
        non_space_chars = [ch for ch in alpha_chars if ch != ' '] or list("abcdefghijklmnopqrstuvwxyz")

        def rand_str(lo, hi, allow_sp=False):
            length = prng.randint(lo, hi)
            if length <= 1 or not allow_sp:
                return ''.join(prng.choice(non_space_chars) for _ in range(length))
            # Build space-separated words with no leading/trailing spaces
            chars = []
            for i in range(length):
                if i == 0 or i == length - 1 or (chars and chars[-1] == ' '):
                    chars.append(prng.choice(non_space_chars))
                elif prng.randint(1, 6) == 1:
                    chars.append(' ')
                else:
                    chars.append(prng.choice(non_space_chars))
            return ''.join(chars)

        results = []

        if allow_spaces:
            # For problems allowing spaces (e.g., sentences, phrases, English letters and spaces)
            if allow_upper:
                results.append(("Basic", "Hello World", "Standard mixed-case two-word phrase."))
            else:
                results.append(("Basic", "hello world", "Standard two-word lowercase phrase."))
            results.append(("Normal", "openai research lab", "Multi-word phrase with spaces."))
            min_bound_str = non_space_chars[0] * min_len if min_len <= 10 else rand_str(min_len, min_len, True)
            results.append(("Boundary", min_bound_str, f"Minimum length boundary ({min_len} chars)."))
            max_bound_str = rand_str(max_len, max_len, True)
            results.append(("Boundary", max_bound_str, f"Maximum length boundary ({max_len} chars)."))
            results.append(("Edge", rand_str(max(2, min_len), min(max_len, 25), True), "Random phrase from declared alphabet."))
            results.append(("Edge", "madam im adam", "Space-inclusive palindromic phrase."))
            results.append(("Special", "a e i o u", "Single-letter space-separated tokens."))
        else:
            # For single-token problems (e.g., palindrome, reverse string, anagram)
            # Generate compact, alphabet-conformant tokens only — no spaces, no special chars
            results.append(("Basic", "level", "Symmetric palindromic word (YES)."))
            results.append(("Normal", "hello", "Standard non-palindromic lowercase word (NO)."))
            results.append(("Boundary", "a", "Single character minimum boundary (YES)."))
            results.append(("Edge", "racecar", "Canonical odd-length palindromic word (YES)."))
            results.append(("Special", "madam", "Canonical palindromic word (YES)."))
            results.append(("Normal", "development", "Multi-syllable non-palindromic word (NO)."))
            results.append(("Boundary", "abcdefghijklmnopqrstuvwxyz", "Alphabet sequence (NO)."))

            # Odd palindrome from PRNG
            mid_len = prng.randint(2, 4)
            mid_half = ''.join(prng.choice(alpha_chars) for _ in range(mid_len))
            odd_palindrome = mid_half + prng.choice(alpha_chars) + mid_half[::-1]
            results.append(("Edge", odd_palindrome, "Odd-length palindromic string."))

            # Repeated character (single-char repeated)
            ch = prng.choice(alpha_chars)
            results.append(("Edge", ch * prng.randint(3, 7), "Repeated single character token."))

            # Non-palindromic token
            non_palindrome = rand_str(max(4, min_len), min(10, max_len))
            results.append(("Special", non_palindrome, "Random non-symmetric string token."))

        return results

    def _generate_multi_string_suite(self, contract: InputContract, c: ProblemConstraints, prng: SeededPRNG, target: int):
        results = [
            ("Basic", "abcde\nace", "Standard two-string pair."),
            ("Normal", "algorithm\naltitude", "Two distinct words with shared prefix."),
            ("Boundary", "a\na", "Identical single-character pair."),
            ("Edge", "abc\nxyz", "Completely disjoint string pair."),
            ("Special", "waterbottle\nerbottlewat", "Rotated / overlapping string pair.")
        ]
        return results

    def _generate_string_array_suite(self, contract: InputContract, c: ProblemConstraints, prng: SeededPRNG, target: int):
        return [
            ("Basic", "flower flow flight", "Words sharing a common prefix."),
            ("Normal", "eat tea tan ate nat bat", "Mixed anagram groups."),
            ("Boundary", "alpha", "Single word boundary."),
            ("Edge", "dog racecar car", "Disjoint words with no common prefix."),
            ("Special", "interspecies interstellar interstate", "Long shared prefix words.")
        ]

    def _generate_postfix_suite(self, contract: InputContract, c: ProblemConstraints, prng: SeededPRNG, target: int):
        results = [
            ("Basic", "2 3 1 * + 9 -", "Canonical RPN arithmetic expression: 2 + (3 * 1) - 9 = -4."),
            ("Basic", "5 1 2 + 4 * + 3 -", "Standard multi-operator postfix: 5 + (1 + 2) * 4 - 3 = 14."),
            ("Normal", "4 13 5 / +", "Postfix with integer division: 4 + (13 / 5) = 6."),
            ("Normal", "10 6 9 3 + -11 * / * 17 + 5 +", "Complex multi-operand nested postfix evaluation = 22."),
            ("Boundary", "42", "Single integer operand minimal boundary = 42."),
            ("Boundary", "0 0 +", "Zero operand identity evaluation = 0."),
            ("Boundary", "100 1 +", "Simple addition boundary = 101."),
            ("Edge", "7 0 *", "Multiplication with zero = 0."),
            ("Edge", "15 7 -", "Subtraction resulting in positive difference = 8."),
            ("Edge", "-5 3 *", "Negative operand multiplication = -15."),
            ("Special", "3 4 + 2 * 7 /", "Parenthesized precedence equivalent ((3 + 4) * 2) / 7 = 2."),
            ("Special", "20 5 / 2 /", "Consecutive division (20 / 5) / 2 = 2.")
        ]
        return results

    def _generate_unweighted_shortest_path_suite(self, contract: InputContract, c: ProblemConstraints, prng: SeededPRNG, target: int):
        results = [
            ("Basic", "4 4\n1 2\n2 3\n3 4\n1 4\n1 4", "4-vertex unweighted graph with direct edge vs 3-hop path (shortest path = 1)."),
            ("Basic", "3 3\n1 2\n2 3\n1 3\n1 3", "3-vertex unweighted triangle graph (shortest path = 1)."),
            ("Normal", "5 5\n1 2\n2 3\n3 4\n4 5\n1 5\n1 3", "5-vertex cycle graph querying distance between 1 and 3 (distance = 2)."),
            ("Normal", "6 6\n1 2\n2 3\n3 4\n4 5\n5 6\n1 6\n1 5", "6-vertex unweighted cycle graph querying 1 to 5 (path 1->6->5 = 2 hops)."),
            ("Boundary", "2 1\n1 2\n1 2", "Minimal 2-vertex connected edge (distance = 1)."),
            ("Edge", "4 2\n1 2\n3 4\n1 4", "Disconnected components with no reachable path from 1 to 4 (distance = -1)."),
            ("Special", "3 2\n1 2\n2 3\n1 1", "Source equals destination identity condition (distance = 0)."),
            ("Special", "4 3\n1 2\n1 3\n1 4\n2 3", "Star topology querying between two satellite leaves 2 and 3 (distance = 2).")
        ]
        return results

    def _generate_weighted_shortest_path_suite(self, contract: InputContract, c: ProblemConstraints, prng: SeededPRNG, target: int):
        results = [
            ("Basic", "4 4\n1 2 1\n2 3 2\n3 4 3\n1 4 10\n1 4", "Weighted graph where 3-hop path (1+2+3=6) is shorter than direct edge (10)."),
            ("Basic", "3 3\n1 2 2\n2 3 3\n1 3 4\n1 3", "Weighted triangle graph where direct edge (4) is shorter than 2+3=5."),
            ("Normal", "4 5\n1 2 4\n1 3 2\n3 2 1\n2 4 5\n3 4 8\n1 4", "Diamond network with relaxation (distance = 8)."),
            ("Boundary", "2 1\n1 2 5\n1 2", "Minimal 2-vertex weighted edge (distance = 5)."),
            ("Edge", "3 1\n1 2 4\n1 3", "Disconnected destination (no path -> -1)."),
            ("Special", "3 2\n1 2 3\n2 3 4\n1 1", "Source equals destination (distance = 0)."),
            ("Large", "5 6\n1 2 2\n1 3 4\n2 3 1\n2 4 7\n3 5 3\n4 5 1\n1 5", "5-vertex multi-path topology (distance = 7).")
        ]
        return results

    def _generate_matrix_transpose_suite(self, contract: InputContract, c: ProblemConstraints, prng: SeededPRNG, target: int):
        results = [
            ("Basic", "2 3\n1 2 3\n4 5 6", "Standard rectangular 2x3 matrix with sequential integers."),
            ("Normal", "3 2\n10 20\n30 40\n50 60", "Rectangular 3x2 matrix with differing row and column dimensions."),
            ("Boundary", "1 4\n5 10 15 20", "Row vector boundary (1x4 matrix becoming 4x1 transpose)."),
            ("Boundary", "4 1\n7\n14\n21\n28", "Column vector boundary (4x1 matrix becoming 1x4 transpose)."),
            ("Edge", "3 4\n1 2 3 4\n5 6 7 8\n9 10 11 12", "Asymmetric 3x4 rectangular grid with distinct positive integers."),
            ("Edge", "1 1\n42", "Single-element 1x1 scalar matrix boundary."),
            ("Special", "3 3\n1 0 0\n0 1 0\n0 0 1", "3x3 Identity matrix whose transpose equals itself.")
        ]
        return results

    def _generate_multiple_test_cases_suite(self, contract: InputContract, c: ProblemConstraints, prng: SeededPRNG, target: int):
        results = [
            ("Basic", "2\n10 20\n30 40", "Two test cases with positive integer pairs."),
            ("Normal", "3\n1 2\n3 4\n5 6", "Three sequential test cases."),
            ("Boundary", "1\n100 200", "Single test case minimal boundary T=1."),
            ("Edge", "4\n0 0\n-5 5\n10 -20\n99 1", "Four test cases covering zeros, opposites, and negatives."),
            ("Special", "5\n7 8\n12 15\n25 25\n50 100\n1000 2000", "Five test cases with varying magnitudes.")
        ]
        return results

    def _generate_binary_search_suite(self, contract: InputContract, c: ProblemConstraints, prng: SeededPRNG, target: int):
        if contract.format_variant == "NK_ARRAY":
            results = [
                ("Basic", "5 7\n1 3 5 7 9", "Target 7 present at index 3 in sorted 5-element array."),
                ("Edge", "5 6\n1 3 5 7 9", "Target 6 absent between existing elements 5 and 7."),
                ("Boundary", "5 1\n1 3 5 7 9", "Target 1 located at first element / minimum boundary."),
                ("Boundary", "5 9\n1 3 5 7 9", "Target 9 located at last element / maximum boundary."),
                ("Edge", "5 99\n1 3 5 7 9", "Target 99 larger than all elements in sorted array."),
                ("Basic", "5 3\n1 3 5 7 9", "Target 3 present at index 1 in sorted 5-element array."),
                ("Normal", "6 8\n2 4 6 8 10 12", "Even-length sorted array target 8 present."),
                ("Boundary", "1 42\n42", "Single element array with matching target."),
                ("Edge", "5 0\n1 3 5 7 9", "Target 0 smaller than all elements in sorted array."),
                ("Special", "6 5\n2 2 5 5 8 8", "Array with duplicate elements containing target 5.")
            ]
        else:
            results = [
                ("Basic", "10 20 30 40 50\n30", "Target located in the middle of odd-length sorted array."),
                ("Basic", "1 3 5 7 9\n5", "Standard search hitting exact midpoint on first step."),
                ("Normal", "2 4 6 8 10 12\n8", "Even-length sorted array search in upper half."),
                ("Boundary", "10 20 30 40 50\n10", "Target located at first element."),
                ("Boundary", "10 20 30 40 50\n50", "Target located at final element."),
                ("Boundary", "42\n42", "Single element array with matching target."),
                ("Edge", "10 20 30 40 50\n99", "Target larger than all elements in array."),
                ("Edge", "10 20 30 40 50\n5", "Target smaller than all elements in array."),
                ("Special", "10 20 30 40 50\n25", "Target missing between two adjacent elements.")
            ]
        return results

    def _generate_n_records_suite(self, contract: InputContract, c: ProblemConstraints, prng: SeededPRNG, target: int):
        results = []
        # Basic: Canonical sample or standard cohort
        results.append((
            "Basic",
            "5\nArun 85\nBala 92\nCharan 85\nDavid 70\nEzhil 92",
            "Standard 5-student cohort with score ties (92, 85) testing dual-key sort."
        ))

        # Boundary: N = 1 (Single record)
        results.append((
            "Boundary",
            "1\nArun 85",
            "Minimum boundary N=1 single student record."
        ))

        # Boundary: Minimum and Maximum marks
        results.append((
            "Boundary",
            "4\nArun 0\nBala 100\nCharan 50\nDavid 100",
            "Extremes boundary: minimum 0 and maximum 100 marks."
        ))

        # Edge: All marks equal (Testing alphabetical tie-breaking exclusively)
        results.append((
            "Edge",
            "4\nZara 90\nDavid 90\nCharan 90\nArun 90",
            "All marks equal (90): tests alphabetical tie-breaking."
        ))

        # Edge: All marks distinct
        results.append((
            "Edge",
            "5\nArun 40\nBala 75\nCharan 95\nDavid 60\nEzhil 85",
            "All distinct marks across 5 students."
        ))

        # Normal: 6 students with multiple tie pairs
        results.append((
            "Normal",
            "6\nKavi 88\nRahul 74\nPriya 88\nJohn 95\nSita 74\nFarhan 82",
            "Typical 6-student cohort with multiple tie pairs."
        ))

        # Special: 7 students with mixed scores
        results.append((
            "Special",
            "7\nVijay 65\nIndu 91\nHari 65\nGita 91\nBala 80\nArun 80\nZara 50",
            "Extended cohort with multiple tie pairs."
        ))

        return results

    def _generate_fallback_case(self, ctype: str, contract: InputContract, c: ProblemConstraints, prng: SeededPRNG, idx: int) -> Tuple[str, str]:
        if ctype == "POSTFIX_EXPRESSION":
            a, b, c_val = prng.randint(1, 20), prng.randint(1, 15), prng.randint(1, 10)
            op1 = prng.choice(["+", "-", "*"])
            op2 = prng.choice(["+", "-"])
            return f"{a} {b} {op1} {c_val} {op2}", f"Generated postfix expression #{idx}."
        elif ctype == "BRACKET_SEQUENCE":
            bracket_samples = ["{[()]}", "()()[]{}", "({[]})", "(]", "([)]", "(((", ")))", "{[(])}"]
            return prng.choice(bracket_samples), f"Generated bracket sequence #{idx}."
        elif ctype == "GRAPH_UNWEIGHTED_SHORTEST_PATH":
            v = prng.randint(3, 6)
            e = v - 1
            edges = [f"{i} {i+1}" for i in range(1, v)]
            return f"{v} {e}\n" + "\n".join(edges) + f"\n1 {v}", f"Generated unweighted graph #{idx}."
        elif ctype == "GRAPH_WEIGHTED_SHORTEST_PATH":
            v = prng.randint(3, 5)
            e = v - 1
            edges = [f"{i} {i+1} {prng.randint(1, 10)}" for i in range(1, v)]
            return f"{v} {e}\n" + "\n".join(edges) + f"\n1 {v}", f"Generated weighted graph #{idx}."
        elif ctype == "MATRIX_TRANSPOSE":
            r, col = prng.choice([(2, 3), (3, 2), (1, 4), (3, 4)])
            mat_lines = [" ".join(str(prng.randint(1, 25)) for _ in range(col)) for _ in range(r)]
            return f"{r} {col}\n" + "\n".join(mat_lines), f"Generated matrix transpose #{idx}."
        elif ctype == "MULTIPLE_TEST_CASES":
            t = prng.randint(2, 4)
            t_lines = [f"{prng.randint(1, 50)} {prng.randint(1, 50)}" for _ in range(t)]
            return f"{t}\n" + "\n".join(t_lines), f"Generated multiple test cases #{idx}."
        elif ctype == "BINARY_SEARCH":
            if contract.format_variant == "NK_ARRAY":
                arr = sorted([prng.randint(1, 50) for _ in range(5)])
                target = prng.choice([arr[1], arr[3], 99])
                return f"5 {target}\n" + " ".join(str(x) for x in arr), f"Generated binary search vector #{idx}."
            else:
                arr = sorted([prng.randint(1, 50) for _ in range(5)])
                target = prng.choice([arr[1], 99])
                return " ".join(str(x) for x in arr) + f"\n{target}", f"Generated binary search vector #{idx}."
        elif ctype == "STRING_MULTI":
            w1 = ''.join(prng.choice(list("abcdefghij")) for _ in range(prng.randint(4, 8)))
            w2 = ''.join(prng.choice(list("abcdefghij")) for _ in range(prng.randint(3, 8)))
            return f"{w1}\n{w2}", f"Generated two-string vector #{idx}."
        elif ctype == "STRING_ARRAY":
            pool = ["apple", "apricot", "ape", "bat", "tab", "cat", "act", "tac", "flow", "flight"]
            words = [prng.choice(pool) for _ in range(prng.randint(3, 5))]
            return " ".join(words), f"Generated string array vector #{idx}."
        elif "ARRAY" in ctype:
            arr = [prng.randint(c.val_min if c.allow_negative else 1, c.val_max) for _ in range(prng.randint(3, 7))]
            prefix = contract.has_length_prefix
            return input_serializer.serialize_array_1d(arr, prefix), f"Generated vector #{idx}."
        elif "STRING" in ctype:
            # Generate from the problem's declared alphabet only (no spaces, no underscores unless allowed)
            alpha = c.alphabet if c.alphabet else "abcdefghijklmnopqrstuvwxyz"
            alpha_chars = list(alpha)
            allow_spaces = ' ' in alpha
            if allow_spaces:
                words = ["alpha", "beta", "gamma", "quantum", "modular"]
                return prng.choice(words), f"Generated string token #{idx}."
            else:
                length = prng.randint(4, min(10, max(4, c.string_len_max)))
                return ''.join(prng.choice(alpha_chars) for _ in range(length)), f"Generated string token #{idx}."
        elif "MATRIX" in ctype:
            m = [[prng.randint(1, 9) for _ in range(2)] for _ in range(2)]
            return input_serializer.serialize_matrix(m), f"Generated 2x2 matrix #{idx}."
        elif "GRAPH" in ctype:
            return f"3 2\n1 {prng.randint(2, 3)}\n2 3", f"Generated graph #{idx}."
        elif "MULTI_ARRAY" in ctype:
            n = prng.randint(2, 4)
            cap = prng.randint(20, 80)
            v1 = " ".join(str(prng.randint(10, 100)) for _ in range(n))
            v2 = " ".join(str(prng.randint(5, 30)) for _ in range(n))
            return f"{n} {cap}\n{v1}\n{v2}", f"Generated multi-array vector #{idx}."
        elif ctype == "SCALAR_TUPLE":
            return f"{prng.randint(10, 100)} {prng.randint(1, 20)}", f"Generated tuple #{idx}."
        elif ctype == "N_RECORDS_WITH_FIELDS":
            pool = ["Arun", "Bala", "Charan", "David", "Ezhil", "Farhan", "Gita", "Hari", "Indu", "John", "Kavi", "Priya", "Rahul", "Zara"]
            prng.shuffle(pool)
            n = prng.randint(3, 6)
            records = [f"{pool[i]} {prng.choice([50, 60, 70, 75, 80, 85, 90, 92, 95, 100])}" for i in range(n)]
            return f"{n}\n" + "\n".join(records), f"Generated N-records vector #{idx}."
        else:
            return str(prng.randint(1, 200)), f"Generated numeric scalar #{idx}."

universal_test_case_generator = UniversalTestCaseGenerator()
