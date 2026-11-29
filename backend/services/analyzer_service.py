import re
from typing import List, Dict, Any, Optional, Tuple
from ..models.schemas import (
    AnalyzeRequest,
    AnalyzeResponse,
    VariableModel,
    ConstraintModel,
    AssumptionModel
)
from .input_format_parser import input_format_parser
from .constraint_extractor import constraint_extractor

class QuestionUnderstandingEngine:
    """
    Comprehensive Question Understanding & Problem Specification Engine.
    Deeply analyzes programming questions across 12 distinct dimensions:
    1. Problem Title
    2. Problem Objective
    3. Required Program Behavior
    4. Input Format
    5. Output Format
    6. Input Data Types
    7. Constraints and Ranges
    8. Special Conditions
    9. Boundary Conditions
    10. Possible Invalid Inputs
    11. Expected Output Rules
    12. Important Edge Cases
    
    Detects ambiguities without guessing, converts specifications into structured AST contracts,
    and maps the question to dynamic verification schemas.
    """

    def analyze(self, req: AnalyzeRequest) -> AnalyzeResponse:
        statement = (req.statement or "").strip()
        constraints_str = (req.constraints or "").strip()
        raw_title = (req.title or "").strip()
        combined = f"{raw_title} {statement} {constraints_str}".lower()

        # Guard: If statement is too brief or ambiguous, flag for clarification
        if len(statement) < 12 or len(statement.split()) < 3:
            return AnalyzeResponse(
                success=True,
                is_supported=False,
                confidence=0.20,
                confidence_score=0.20,
                summary=statement if statement else "Incomplete problem description provided.",
                problem_summary=statement if statement else "Incomplete problem description provided.",
                identified_pattern="Ambiguous / Incomplete Problem",
                problem_type="Ambiguous / Incomplete Problem",
                pattern_description="The problem description is too brief or lacks input/output rules to reliably extract algorithmic invariants automatically.",
                variables=[
                    VariableModel(name="input_stream", type="Unknown", domain="Undefined (Requires manual configuration)")
                ],
                input_signature="solve(input_stream)",
                function_signature="solve(input_stream)",
                output_signature="unknown",
                return_type="unknown",
                constraints=[
                    ConstraintModel(text="Unspecified", note="Please provide formal constraints in the Lab Exercise page.")
                ],
                assumptions=[
                    AssumptionModel(id="asm_custom", title="Manual Input Contract Required", desc="Student must confirm input and output schemas.", checked=True)
                ],
                needs_confirmation=True,
                requires_clarification=True,
                confirmation_message="This question is incomplete or ambiguous. Please provide the problem objective, input format, and expected output rules.",
                ambiguities=[
                    "Problem description is fewer than 3 words",
                    "Missing parameter domain bounds",
                    "Unspecified input and output contracts"
                ],
                problem_title=raw_title or "Unspecified Problem",
                problem_objective="Clarification required before test generation can proceed.",
                required_behavior="Undefined behavior due to incomplete problem statement.",
                input_format_description="Unknown input format.",
                output_format_description="Unknown output format.",
                input_data_types=["Unknown"],
                constraints_and_ranges=["Unspecified"],
                special_conditions=["None detected"],
                boundary_conditions=["None detected"],
                possible_invalid_inputs=["Unspecified"],
                expected_output_rules=["Unspecified"],
                important_edge_cases=["None detected"]
            )

        # ------------------------------------------------------------------
        # 1. Semantic Classification & Pattern Matching
        # ------------------------------------------------------------------
        contract = input_format_parser.parse_contract(statement, constraints_str, raw_title)
        input_schema = {
            "contract_type": contract.contract_type,
            "has_length_prefix": contract.has_length_prefix,
            "prefix_variable": contract.prefix_variable,
            "element_type": contract.element_type,
            "record_count_var": contract.record_count_var,
            "record_fields": contract.record_fields,
            "delimiter": " ",
            "is_ambiguous": contract.is_ambiguous,
            "ambiguity_reason": contract.ambiguity_reason,
            "format_variant": contract.format_variant,
            "raw_sample_inputs": contract.raw_sample_inputs
        }
        problem_key, title, pattern, pattern_desc, time_comp, space_comp = self._classify_problem(combined, statement, raw_title)

        # ------------------------------------------------------------------
        # 2. Extract 12 Structured Facets
        # ------------------------------------------------------------------
        facets = self._extract_facets(problem_key, statement, constraints_str, combined, title)

        # ------------------------------------------------------------------
        # 3. Extract Variables and Types
        # ------------------------------------------------------------------
        variables = self._extract_variables(problem_key, combined, constraints_str)
        var_sig = ", ".join([f"{v.name}: {v.type}" for v in variables])
        input_sig = f"solve({var_sig})" if var_sig else "solve(input_data)"

        # ------------------------------------------------------------------
        # 4. Extract Formal Constraints
        # ------------------------------------------------------------------
        constraints = self._extract_constraints(problem_key, constraints_str, combined)

        # ------------------------------------------------------------------
        # 5. Extract Invariants & Assumptions
        # ------------------------------------------------------------------
        assumptions = self._extract_assumptions(problem_key, combined)

        # ------------------------------------------------------------------
        # 6. Check for Ambiguities & Supported Status
        # ------------------------------------------------------------------
        ambiguities = []
        needs_clarification = False
        if contract.is_ambiguous:
            ambiguities.append(f"Input Contract Ambiguity: {contract.ambiguity_reason or 'Input structure is insufficiently specified'}")
            needs_clarification = True
        if not constraints_str and "constraint" not in combined:
            ambiguities.append("No explicit numerical range constraints provided; standard bounds applied.")
        if "output" not in combined and "print" not in combined and "return" not in combined:
            ambiguities.append("Output formatting rules implicitly derived from problem objective.")

        if problem_key == "generalized_algorithm":
            is_supported = False
            confidence = 0.40
            needs_clarification = True
            ambiguities.append("No registered reference solver matches this custom problem pattern. Expected outputs cannot be verified automatically.")
            conf_msg = "No verified reference solver is registered for this custom problem. Structural test vectors can be generated, but expected outputs will be marked UNVERIFIED until a reference solution or manual expected outputs are provided."
        else:
            is_supported = True
            confidence = 0.95 if not ambiguities else 0.88
            needs_clarification = bool(ambiguities)
            conf_msg = "Problem analyzed successfully with high semantic confidence." if not ambiguities else "Review extracted assumptions and format rules."

        return AnalyzeResponse(
            success=True,
            is_supported=is_supported,
            confidence=confidence,
            confidence_score=confidence,
            summary=facets["objective"],
            problem_summary=facets["objective"],
            identified_pattern=pattern,
            pattern_description=pattern_desc,
            variables=variables,
            input_signature=input_sig,
            function_signature=input_sig,
            output_signature=facets["output_format"],
            return_type=facets["output_format"],
            constraints=constraints,
            assumptions=assumptions,
            needs_confirmation=needs_clarification,
            requires_clarification=needs_clarification,
            confirmation_message=conf_msg,
            ambiguities=ambiguities,
            time_complexity=time_comp,
            space_complexity=space_comp,
            problem_type=pattern,
            problem_key=problem_key,
            # 12-facet structured fields
            problem_title=facets["title"],
            problem_objective=facets["objective"],
            required_behavior=facets["behavior"],
            input_format_description=facets["input_format"],
            output_format_description=facets["output_format"],
            input_data_types=facets["data_types"],
            constraints_and_ranges=facets["constraints_list"],
            special_conditions=facets["special_conditions"],
            boundary_conditions=facets["boundary_conditions"],
            possible_invalid_inputs=facets["invalid_inputs"],
            expected_output_rules=facets["output_rules"] if isinstance(facets["output_rules"], list) else [facets["output_rules"]],
            important_edge_cases=facets["edge_cases"],
            input_schema=input_schema
        )

    def _classify_problem(self, combined: str, statement: str, raw_title: str) -> Tuple[str, str, str, str, str, str]:
        """Classifies the programming problem using NLP and semantic rule markers."""
        # 1. Matrix Transpose & Specialized Matrix Operations (High Priority)
        if any(term in combined for term in [
            "matrix transpose", "transpose matrix", "transpose of a matrix",
            "transpose of an r by c", "compute and print its transpose", "print its transpose matrix"
        ]) or ("transpose" in combined and "matri" in combined):
            return (
                "matrix_transpose",
                raw_title or "Matrix Transpose",
                "2D Linear Algebra / Dimension Inversion",
                "Swapping row and column coordinates transforming an R x C matrix into a C x R matrix.",
                "O(R * C)", "O(R * C)"
            )
        # 2. Multiple Test-Case Processing (High Priority)
        elif any(term in combined for term in [
            "multiple test-case processing", "multiple test cases", "multiple testcase",
            "process multiple test", "first line contains integer t denoting number of test cases",
            "t test cases", "each subsequent test case consists of two integers", "for each testcase"
        ]) or (("multiple test" in combined or "t test" in combined) and any(w in combined for w in ["case", "cases"])):
            return (
                "multiple_test_cases",
                raw_title or "Multiple Test-Case Processing",
                "Batch Processing / Multi-Query Invariant",
                "Iterative standard input ingestion processing T independent test case vectors.",
                "O(T)", "O(1)"
            )
        elif any(term in combined for term in ["second largest", "second-largest", "second highest", "2nd largest"]):
            return (
                "second_largest",
                raw_title or "Find Second Largest Element in Array",
                "Array / Sequence Order Statistics",
                "Single-pass or sorted set traversal to identify the second strictly distinct maximum.",
                "O(N)", "O(1)"
            )
        elif any(term in combined for term in ["armstrong", "narcissistic"]):
            return (
                "armstrong",
                raw_title or "Check Armstrong Number",
                "Number Theory / Digit Transformation",
                "Summing each digit raised to the total digit length and verifying numerical equality.",
                "O(log N)", "O(1)"
            )
        elif any(term in combined for term in ["vowel", "consonant"]):
            return (
                "vowels_consonants",
                raw_title or "Count Vowels and Consonants",
                "String Processing / Character Classification",
                "Linear character stream inspection categorizing Latin vowels versus consonants.",
                "O(N)", "O(1)"
            )
        elif any(term in combined for term in ["gcd", "greatest common divisor", "hcf", "highest common factor"]):
            return (
                "gcd",
                raw_title or "Find GCD of Two Numbers",
                "Number Theory / Euclidean Algorithm",
                "Logarithmic remainder-based reduction via the Euclidean division algorithm.",
                "O(log(min(A, B)))", "O(1)"
            )
        elif any(term in combined for term in ["largest array element", "largest element", "maximum element", "find max in array", "find largest in array", "max element in array", "maximum of array", "largest in array", "maximum array element"]) and not any(t in combined for t in ["second largest", "second-largest", "second highest", "second maximum", "2nd largest", "2nd highest"]):
            return (
                "max_element",
                raw_title or "Find Largest Element in Array",
                "Array / Sequence Order Statistics",
                "Single-pass linear scan tracking the maximum value encountered.",
                "O(N)", "O(1)"
            )
        elif any(term in combined for term in [
            "sliding window", "maximum average", "max average", "subarray average",
            "contiguous subarray mean", "maximum contiguous subarray", "window size k", "subarray of length k"
        ]):
            return (
                "sliding_window_max_avg",
                raw_title or "Maximum Average Subarray",
                "Array Iteration / Sliding Window",
                "Fixed window accumulator tracking highest continuous mean.",
                "O(N)", "O(1)"
            )
        elif any(term in combined for term in [
            "maximum subarray", "max subarray", "kadane", "largest sum", "largest subarray sum", "maximum subarray sum"
        ]):
            return (
                "max_subarray_sum",
                raw_title or "Find Maximum Subarray Sum",
                "Dynamic Programming / Kadane's Algorithm",
                "Running prefix accumulator tracking global optimal contiguous slice.",
                "O(N)", "O(1)"
            )
        elif any(term in combined for term in [
            "two sum", "target sum", "pair with sum", "two numbers such that they add up to",
            "two numbers that add up to", "add up to target", "pair of integers that add up to", "indices of the two numbers"
        ]):
            return (
                "two_sum",
                raw_title or "Two Sum Pair Lookup",
                "Hash Map / Complement Search",
                "Linear pass tracking required target complements.",
                "O(N)", "O(N)"
            )
        elif any(term in combined for term in ["fibonacci", "nth fibonacci", "fibonacci series", "fibonacci sequence", "fibonacci number"]):
            return (
                "fibonacci",
                raw_title or "Calculate Fibonacci Number",
                "Dynamic Programming / Recurrence Sequence",
                "Iterative linear addition calculating F(n) = F(n-1) + F(n-2).",
                "O(N)", "O(1)"
            )
        elif any(term in combined for term in ["smallest array element", "smallest element", "minimum element", "find min in array", "find smallest in array", "min element in array", "minimum of array", "smallest in array", "minimum array element"]):
            return (
                "min_element",
                raw_title or "Find Minimum Element in Array",
                "Array / Sequence Order Statistics",
                "Single-pass linear scan tracking the minimum value encountered.",
                "O(N)", "O(1)"
            )
        elif any(term in combined for term in [
            "count odd", "number of odd", "odd integers", "odd numbers in an array",
            "count the number of odd", "count odd elements", "how many odd"
        ]):
            return (
                "count_odd_numbers",
                raw_title or "Count Odd Numbers in Array",
                "Array / Modulo Parity Inspection",
                "Single-pass linear scan counting elements where x % 2 != 0.",
                "O(N)", "O(1)"
            )
        elif any(term in combined for term in ["sort array", "sort the array", "sort elements", "ascending order", "sorting an array"]) and not any(term in combined for term in ["binary search", "binary-search", "search"]):
            return (
                "sort_array",
                raw_title or "Sort Array Elements",
                "Comparison Sort / Array Reordering",
                "Monotonic ordering of sequence elements in ascending numerical sequence.",
                "O(N log N)", "O(1)"
            )
        elif any(term in combined for term in [
            "count even", "number of even", "even integers", "even numbers in an array",
            "count the number of even", "count even elements", "how many even", "count even numbers"
        ]):
            return (
                "count_even_numbers",
                raw_title or "Count Even Numbers in Array",
                "Array / Modulo Parity Inspection",
                "Single-pass linear scan counting elements where x % 2 == 0.",
                "O(N)", "O(1)"
            )
        elif (any(term in combined for term in [
            "sum of an array", "sum of array", "array sum", "sum of the array",
            "sum of elements", "sum of all elements", "sum of integer elements",
            "sum of the elements", "calculate sum of array", "find the sum of an array",
            "find sum of an array", "find the sum of array", "calculate the sum of all elements"
        ]) or ("sum" in combined and "array" in combined and any(w in combined for w in ["calculate", "find", "all elements", "elements", "total"]))) and not any(t in combined for t in [
            "subarray", "kadane", "sub-array", "sliding window", "two sum", "target sum", "max subarray",
            "maximum subarray", "largest sum", "maximum sum", "average", "mean", "window", "pair"
        ]):
            return (
                "array_sum",
                raw_title or "Find Sum of Array Elements",
                "Array / Sequence Accumulation",
                "Single-pass linear summation over elements in an integer array.",
                "O(N)", "O(1)"
            )
        elif any(term in combined for term in ["reverse a string", "reverse string", "reverse the string", "reverse characters"]):
            return (
                "reverse_string",
                raw_title or "Reverse a String",
                "String Processing / Pointer Manipulation",
                "Two-pointer or slicing traversal reversing string character order.",
                "O(N)", "O(N)"
            )
        elif any(term in combined for term in ["reverse a linked list", "reverse linked list", "reverse the list"]) or ("reverse" in combined and "linked list" in combined):
            return (
                "reverse_list",
                raw_title or "Reverse a Linked List",
                "Linked List / Pointer Manipulation",
                "Inverting pointer references or node order from head to tail.",
                "O(N)", "O(1)"
            )
        elif any(term in combined for term in ["balanced parentheses", "balanced brackets", "valid parentheses", "bracket matching"]) or (("bracket" in combined or "parenthes" in combined) and "balanced" in combined):
            return (
                "balanced_parentheses",
                raw_title or "Check Balanced Parentheses",
                "Stack / Grammatical Syntax Evaluation",
                "LIFO push and pop matching for bracket pairs (), {}, [].",
                "O(N)", "O(N)"
            )
        elif any(term in combined for term in ["longest word"]):
            return (
                "longest_word",
                raw_title or "Find Longest Word in a Sentence",
                "String Processing / Token Analysis",
                "Delimited token parsing tracking maximum word length.",
                "O(N)", "O(1)"
            )
        elif any(term in combined for term in ["grade", "marks", "student grade", "grading"]):
            return (
                "student_grades",
                raw_title or "Calculate Student Grades",
                "Decision Logic / Interval Binning",
                "Piecewise boundary checking mapping continuous marks into discrete letter grades.",
                "O(1)", "O(1)"
            )
        elif any(term in combined for term in ["duplicate element", "find duplicate", "find duplicates", "repeated element"]):
            return (
                "find_duplicates",
                raw_title or "Find Duplicate Elements in an Array",
                "Hash Set / Frequency Counting",
                "Tracking element appearance counts to detect non-unique values.",
                "O(N)", "O(N)"
            )
        # Distinguish Binary Search Tree (BST) operations from Array Binary Search (word-boundary \bbst\b avoids 'substring')
        elif "binary search tree" in combined or bool(re.search(r"\bbst\b", combined)) or (
            ("tree" in combined or "root" in combined or "node" in combined or "leaf" in combined) and
            ("binary" in combined or bool(re.search(r"\bbst\b", combined)))
        ):
            if any(term in combined for term in ["validate", "validation", "is valid", "valid bst", "satisfies", "check bst"]):
                return (
                    "bst_validation",
                    raw_title or "Validate Binary Search Tree",
                    "Tree Data Structure / Hierarchical Invariant",
                    "Recursive node value verification against valid numeric sub-intervals (-inf, +inf).",
                    "O(N)", "O(H)"
                )
            elif any(term in combined for term in ["insert", "insertion", "add node"]):
                return (
                    "bst_insertion",
                    raw_title or "Insert a Node into a Binary Search Tree",
                    "Tree Data Structure / Node Insertion",
                    "Recursive descent finding appropriate leaf position satisfying BST invariant.",
                    "O(H)", "O(H)"
                )
            elif any(term in combined for term in ["delete", "deletion", "remove node"]):
                return (
                    "bst_deletion",
                    raw_title or "Delete a Node from a BST",
                    "Tree Data Structure / Node Deletion",
                    "Node excision handling zero, one, or two children with in-order successor replacement.",
                    "O(H)", "O(H)"
                )
            elif any(term in combined for term in ["inorder", "preorder", "postorder", "traversal", "level order", "level-order"]):
                return (
                    "bst_traversal",
                    raw_title or "BST Traversal",
                    "Tree Traversal / Hierarchical Walk",
                    "Systematic tree node visitation according to hierarchical tree ordering.",
                    "O(N)", "O(H)"
                )
            elif any(term in combined for term in ["min", "minimum", "max", "maximum", "find value", "search in bst", "search element in bst"]):
                return (
                    "bst_search",
                    raw_title or "Find Minimum/Element in a BST",
                    "Tree Data Structure / BST Search",
                    "Directed tree traversal following left/right child pointers.",
                    "O(H)", "O(1)"
                )
            else:
                return (
                    "bst_validation",
                    raw_title or "Binary Search Tree Operations",
                    "Tree Data Structure / Hierarchical Invariant",
                    "Hierarchical node relationship verification and tree processing.",
                    "O(N)", "O(H)"
                )
        elif any(term in combined for term in ["binary search", "search in sorted", "binary search in array", "search an element using binary search"]):
            return (
                "binary_search",
                raw_title or "Implement Binary Search",
                "Divide and Conquer / Interval Halving",
                "Logarithmic interval bisection over monotonically ordered sequence.",
                "O(log N)", "O(1)"
            )
        elif any(term in combined for term in ["frequency of each character", "character frequency", "count characters"]):
            return (
                "character_frequency",
                raw_title or "Find Frequency of Each Character",
                "Hash Map / String Aggregation",
                "Occurrence tabulation mapping discrete glyphs to integer counters.",
                "O(N)", "O(K)"
            )
        elif any(term in combined for term in ["matrix addition", "add matrices", "sum of two matrices", "matrix sum"]) or ("matri" in combined and "add" in combined):
            return (
                "matrix_addition",
                raw_title or "Perform Matrix Addition",
                "2D Linear Algebra / Element-wise Addition",
                "Nested row-column traversal adding corresponding matrix coordinates A[i][j] + B[i][j].",
                "O(R * C)", "O(R * C)"
            )
        elif any(term in combined for term in ["matrix multiplication", "multiply matrices", "product of two matrices"]) or ("matri" in combined and ("multipl" in combined or "product" in combined)):
            return (
                "matrix_multiplication",
                raw_title or "Perform Matrix Multiplication",
                "2D Linear Algebra / Dot Product",
                "Triple nested row-column accumulation across compatible dimensions.",
                "O(R1 * C1 * C2)", "O(R1 * C2)"
            )
        elif any(term in combined for term in ["postfix", "reverse polish", "rpn", "postfix expression"]):
            return (
                "postfix_evaluation",
                raw_title or "Evaluate Postfix Expression",
                "Stack / Arithmetic Evaluation",
                "Sequential operand stacking with binary operator reduction.",
                "O(N)", "O(N)"
            )
        elif any(term in combined for term in ["unweighted graph", "unweighted shortest path", "shortest path in an unweighted"]) or ("unweighted" in combined and "shortest path" in combined):
            return (
                "shortest_path_unweighted",
                raw_title or "Shortest Path in Unweighted Graph",
                "Graph Theory / Breadth-First Search (BFS)",
                "Level-order queue traversal computing minimum hop distance in unweighted graph.",
                "O(V + E)", "O(V)"
            )
        elif any(term in combined for term in ["shortest path", "dijkstra", "graph shortest path"]):
            return (
                "shortest_path_graph",
                raw_title or "Find Shortest Path in Graph",
                "Graph Theory / Priority Queue Dijkstra",
                "Greedy path relaxation over non-negative weighted graph vertices.",
                "O((V + E) log V)", "O(V)"
            )
        elif any(term in combined for term in ["leap year"]):
            return (
                "leap_year",
                raw_title or "Check Leap Year",
                "Gregorian Calendar / Modular Arithmetic",
                "Quadrennial and centurial divisibility rules (divisible by 4, not 100 unless 400).",
                "O(1)", "O(1)"
            )
        elif any(term in combined for term in ["maximum subarray", "max subarray", "kadane", "largest sum", "largest subarray sum", "maximum subarray sum"]):
            return (
                "max_subarray_sum",
                raw_title or "Find Maximum Subarray Sum",
                "Dynamic Programming / Kadane's Algorithm",
                "Running prefix accumulator tracking global optimal contiguous slice.",
                "O(N)", "O(1)"
            )
        elif any(term in combined for term in ["roman numeral", "roman to integer", "convert roman"]):
            return (
                "roman_to_integer",
                raw_title or "Roman Numeral to Integer Converter",
                "Symbolic Translation / Subtractive Notation",
                "Right-to-left numeral evaluation with subtractive condition handling.",
                "O(N)", "O(1)"
            )
        elif any(term in combined for term in ["is palindrome", "check palindrome", "valid palindrome", "whether palindrome", "test palindrome", "palindrome check", "determine if the string is a palindrome"]) or (("palindrome" in combined or "palindromic" in combined) and any(w in combined for w in ["check", "valid", "determine", "test", "whether", "is a", "returns true if"])):
            return (
                "valid_palindrome",
                raw_title or "Check Valid Palindrome",
                "Two-Pointer / String Symmetrical Evaluation",
                "Inward two-pointer scanning comparing characters symmetrically.",
                "O(N)", "O(1)"
            )
        elif any(term in combined for term in ["run length", "run-length", "runlength", "compress string", "compress consecutive"]) or bool(re.search(r'\brle\b', combined)):
            return (
                "run_length_encoding",
                raw_title or "Run-Length Encoding Compression",
                "String Compaction / Run Counter",
                "Consecutive identical character chunk compression.",
                "O(N)", "O(N)"
            )
        elif any(term in combined for term in ["coin change", "minimum coins"]):
            return (
                "coin_change",
                raw_title or "Coin Change Minimum Coins",
                "Dynamic Programming / Unbounded Knapsack",
                "Bottom-up subproblem tabulation for optimal coin combination.",
                "O(Amount * N)", "O(Amount)"
            )
        elif any(term in combined for term in ["perfect square"]):
            return (
                "perfect_square",
                raw_title or "Check Perfect Square Without sqrt",
                "Binary Search / Integer Root Finding",
                "Bisection over positive integers to verify exact square equality.",
                "O(log N)", "O(1)"
            )
        elif any(term in combined for term in ["sliding window", "maximum average", "max average", "subarray average"]):
            return (
                "sliding_window_max_avg",
                raw_title or "Maximum Average Subarray",
                "Array Iteration / Sliding Window",
                "Fixed window accumulator tracking highest continuous mean.",
                "O(N)", "O(1)"
            )
        elif any(term in combined for term in ["two sum", "target sum", "pair with sum", "two numbers such that they add up to", "two numbers that add up to", "add up to target", "pair of integers that add up to", "indices of the two numbers"]):
            return (
                "two_sum",
                raw_title or "Two Sum Pair Lookup",
                "Hash Map / Complement Search",
                "Linear pass tracking required target complements.",
                "O(N)", "O(N)"
            )
        elif any(term in combined for term in ["factorial", "n!"]):
            return (
                "factorial",
                raw_title or "Calculate Factorial",
                "Combinatorics / Product Accumulation",
                "Multiplicative accumulation product of all positive integers <= N.",
                "O(N)", "O(1)"
            )
        elif any(term in combined for term in ["is prime", "check prime", "prime check", "primality", "determine if n is a prime", "determine if a number is prime", "whether a given number is prime", "check whether prime"]) or ("prime" in combined and any(w in combined for w in ["check", "determine", "test", "whether", "is a prime"])):
            return (
                "prime_check",
                raw_title or "Check Prime Number",
                "Number Theory / Trial Division",
                "Deterministic trial division up to sqrt(N) to test primality.",
                "O(sqrt(N))", "O(1)"
            )
        else:
            # Generalized Unseen Problem
            first_line = statement.split('\n')[0].strip()
            inferred_title = raw_title or (first_line[:50] + "..." if len(first_line) > 50 else first_line)
            return (
                "generalized_algorithm",
                inferred_title,
                "Dynamic Algorithmic Transformation",
                "Deterministic sequential processing extracted from custom problem requirements.",
                "O(N)", "O(1)"
            )

    def _extract_facets(self, key: str, statement: str, constraints_str: str, combined: str, title: str) -> Dict[str, Any]:
        """Extracts the 12 problem specification facets."""
        facets = {
            "title": title,
            "objective": statement,
            "behavior": "Read input stream from standard input, execute core logic, and print formatted result to standard output.",
            "input_format": "Space-separated or newline-delimited inputs on standard input.",
            "output_format": "Formatted result on standard output.",
            "data_types": ["int"],
            "constraints_list": [constraints_str] if constraints_str else ["Standard runtime limits apply."],
            "special_conditions": ["None detected."],
            "boundary_conditions": ["Minimum input bounds (e.g. N=1)", "Maximum input bounds"],
            "invalid_inputs": ["Non-numeric characters where integer expected", "Values outside domain"],
            "output_rules": ["Strict matching of output representation without extra text."],
            "edge_cases": ["Single element", "Identity inputs", "Extremes"]
        }

        if key == "generalized_algorithm":
            from .input_format_parser import input_format_parser
            from .constraint_extractor import constraint_extractor
            contract = input_format_parser.parse_contract(statement, constraints_str, title)
            c = constraint_extractor.extract_constraints(statement, constraints_str)
            facets["input_format"] = f"Serializes as {contract.contract_type} schema on standard input."
            facets["data_types"] = [contract.element_type]
            if contract.raw_sample_inputs:
                facets["special_conditions"] = [f"Sample vector: {contract.raw_sample_inputs[0].replace(chr(10), ' | ')}"]
            facets["constraints_list"] = [f"Value range: [{c.val_min}, {c.val_max}]", f"Size bounds: [{c.n_min}, {c.n_max}]"]

        elif key == "second_largest":
            facets["objective"] = "Given an array of integers, identify the second strictly distinct largest element. If no second largest exists, output -1."
            facets["behavior"] = "Inspect array elements, filter out duplicates of the maximum element, and select the greatest remaining element."
            facets["input_format"] = "Space-separated list of integers on standard input (or array length followed by integers)."
            facets["output_format"] = "A single integer representing the second largest value, or -1."
            facets["data_types"] = ["List[int]"]
            facets["constraints_list"] = ["1 <= N <= 10^5", "-10^9 <= arr[i] <= 10^9"]
            facets["special_conditions"] = ["All elements in array are identical (e.g. [5, 5, 5] -> -1)", "Array has length < 2 (-> -1)"]
            facets["boundary_conditions"] = ["N = 2 elements", "Very large integers up to 10^9", "Negative integers"]
            facets["invalid_inputs"] = ["Empty array input", "Non-integer characters"]
            facets["output_rules"] = "Print only the integer value followed by newline."
            facets["edge_cases"] = ["[10, 10, 10]", "[-5, -1, -20, -1] -> -5", "[100, 200] -> 100"]

        elif key == "armstrong":
            facets["objective"] = "Determine whether a given non-negative integer is an Armstrong number (the sum of its digits raised to the power of the number of digits equals the number itself)."
            facets["behavior"] = "Count number of digits k, compute sum of d^k for each digit d, and check equality against original integer."
            facets["input_format"] = "A single non-negative integer N on standard input."
            facets["output_format"] = "'Yes' or 'No' (or 'Armstrong' / 'Not Armstrong')."
            facets["data_types"] = ["int"]
            facets["constraints_list"] = ["0 <= N <= 10^9"]
            facets["special_conditions"] = ["Single-digit numbers 0-9 are all Armstrong numbers (d^1 = d)."]
            facets["boundary_conditions"] = ["N = 0", "N = 1", "Large 4-digit Armstrong numbers (1634, 9474)"]
            facets["invalid_inputs"] = ["Negative numbers", "Floating-point values"]
            facets["output_rules"] = "Print 'Yes' or 'No' exactly with matching casing."
            facets["edge_cases"] = ["0 -> Yes", "153 -> Yes", "370 -> Yes", "371 -> Yes", "407 -> Yes", "100 -> No"]

        elif key == "vowels_consonants":
            facets["objective"] = "Count the total number of vowels and consonants in a given string."
            facets["behavior"] = "Traverse each character, check if it is an alphabetic character, classify as vowel (A, E, I, O, U) or consonant, and output both totals."
            facets["input_format"] = "A single string or sentence on standard input."
            facets["output_format"] = "Vowels: X\nConsonants: Y"
            facets["data_types"] = ["string"]
            facets["constraints_list"] = ["1 <= length <= 10^4", "String may contain spaces and punctuation."]
            facets["special_conditions"] = ["Non-alphabetic characters (digits, spaces, punctuation) must not be counted as vowels or consonants."]
            facets["boundary_conditions"] = ["String with only vowels", "String with only consonants", "String with no letters (e.g. '1234 !@#')"]
            facets["invalid_inputs"] = ["Empty string"]
            facets["output_rules"] = "Format output exactly as 'Vowels: <count>\nConsonants: <count>'."
            facets["edge_cases"] = ["'rhythm' -> Vowels: 0, Consonants: 6", "'AEIOU' -> Vowels: 5, Consonants: 0", "'Hello, World!' -> Vowels: 3, Consonants: 7"]

        elif key == "gcd":
            facets["objective"] = "Compute the Greatest Common Divisor (GCD) of two integers a and b using the Euclidean algorithm."
            facets["behavior"] = "Repeatedly apply a, b = b, a % b until b becomes 0; return a."
            facets["input_format"] = "Two space-separated integers a and b on standard input."
            facets["output_format"] = "A single non-negative integer representing gcd(a, b)."
            facets["data_types"] = ["int", "int"]
            facets["constraints_list"] = ["1 <= a, b <= 10^12"]
            facets["special_conditions"] = ["Coprime numbers yield GCD of 1", "When a is a multiple of b, GCD is b"]
            facets["boundary_conditions"] = ["a = b", "a = 1 or b = 1", "Large numbers up to 10^12"]
            facets["invalid_inputs"] = ["Zero or negative values if strictly positive specified"]
            facets["output_rules"] = "Print the single integer result."
            facets["edge_cases"] = ["48 18 -> 6", "17 19 -> 1", "100 10 -> 10", "1000000000 500000000 -> 500000000"]

        elif key == "reverse_list":
            facets["objective"] = "Reverse the order of elements in a sequence or linked list."
            facets["behavior"] = "Read input sequence and output elements in reverse chronological order."
            facets["input_format"] = "Space-separated list of elements on standard input."
            facets["output_format"] = "Space-separated reversed elements."
            facets["data_types"] = ["List[Any]"]
            facets["constraints_list"] = ["1 <= N <= 10^4"]
            facets["special_conditions"] = ["Single-element sequence remains identical.", "All identical elements remain identical."]
            facets["boundary_conditions"] = ["N = 1", "N = 10000"]
            facets["invalid_inputs"] = ["Empty stream"]
            facets["output_rules"] = "Space-separated values matching original token types."
            facets["edge_cases"] = ["'1 2 3 4 5' -> '5 4 3 2 1'", "'42' -> '42'"]

        elif key == "balanced_parentheses":
            facets["objective"] = "Check whether bracket nesting is properly balanced for characters (), {}, []."
            facets["behavior"] = "Push open brackets to stack, pop and verify type match upon encountering closing bracket, verify stack empty at end."
            facets["input_format"] = "A single string containing brackets."
            facets["output_format"] = "'Balanced' or 'Not Balanced'."
            facets["data_types"] = ["string"]
            facets["constraints_list"] = ["1 <= length <= 10^5"]
            facets["special_conditions"] = ["Interleaved brackets like '([)]' are invalid even if counts match."]
            facets["boundary_conditions"] = ["Single character bracket (always invalid)", "Deeply nested brackets like '((((...))))'"]
            facets["invalid_inputs"] = ["Non-bracket characters if strict syntax enforced"]
            facets["output_rules"] = "Print 'Balanced' or 'Not Balanced'."
            facets["edge_cases"] = ["'{[()]}' -> Balanced", "'(]' -> Not Balanced", "'([)]' -> Not Balanced", "'(((' -> Not Balanced"]

        elif key == "longest_word":
            facets["objective"] = "Find and return the word with the maximum length in a sentence."
            facets["behavior"] = "Split sentence into alphanumeric tokens, compute length of each, and return the longest word."
            facets["input_format"] = "A single sentence on standard input."
            facets["output_format"] = "The longest word as a string."
            facets["data_types"] = ["string"]
            facets["constraints_list"] = ["1 <= sentence length <= 10^4"]
            facets["special_conditions"] = ["If multiple words tie for longest length, return the first one encountered."]
            facets["boundary_conditions"] = ["Single word sentence", "Sentence with punctuation attached to words"]
            facets["invalid_inputs"] = ["Whitespace only"]
            facets["output_rules"] = "Print the exact longest word."
            facets["edge_cases"] = ["'The quick brown fox jumps over the lazy dog' -> 'jumps'"]

        elif key == "student_grades":
            facets["objective"] = "Convert student numeric marks (0-100) into a letter grade based on standard educational grading thresholds."
            facets["behavior"] = "Evaluate marks: >=90 -> A, >=80 -> B, >=70 -> C, >=60 -> D, else F. Values outside 0-100 output 'Invalid'."
            facets["input_format"] = "A single integer marks on standard input."
            facets["output_format"] = "Letter grade (A, B, C, D, F) or 'Invalid'."
            facets["data_types"] = ["int"]
            facets["constraints_list"] = ["0 <= marks <= 100"]
            facets["special_conditions"] = ["Boundary scores (e.g. exactly 90, 80, 70, 60) receive higher grade."]
            facets["boundary_conditions"] = ["marks = 0 -> F", "marks = 100 -> A", "marks = 89 -> B", "marks = 90 -> A"]
            facets["invalid_inputs"] = ["Negative marks (e.g. -5)", "Marks exceeding 100 (e.g. 105)"]
            facets["output_rules"] = "Print the single uppercase letter grade."
            facets["edge_cases"] = ["90 -> A", "89 -> B", "60 -> D", "59 -> F", "-1 -> Invalid", "105 -> Invalid"]

        elif key == "find_duplicates":
            facets["objective"] = "Find all elements in an integer array that appear more than once."
            facets["behavior"] = "Count frequencies of each integer; output those with count > 1 in order of appearance (or -1 if none)."
            facets["input_format"] = "Space-separated array of integers on standard input."
            facets["output_format"] = "Space-separated duplicate elements, or -1."
            facets["data_types"] = ["List[int]"]
            facets["constraints_list"] = ["1 <= N <= 10^5", "-10^9 <= arr[i] <= 10^9"]
            facets["special_conditions"] = ["No duplicates present -> output -1", "All elements identical -> output single duplicate value"]
            facets["boundary_conditions"] = ["N = 1 -> -1", "Multiple duplicates appearing multiple times"]
            facets["invalid_inputs"] = ["Non-integer inputs"]
            facets["output_rules"] = "Print space-separated duplicates or -1."
            facets["edge_cases"] = ["[1, 2, 3, 2, 4, 5, 1] -> '1 2'", "[1, 2, 3, 4] -> '-1'", "[7, 7, 7] -> '7'"]

        elif key == "binary_search":
            facets["objective"] = "Implement binary search to find the index of a target element in a sorted array."
            facets["behavior"] = "Perform logarithmic interval bisection; return 0-based index if target exists, else -1."
            facets["input_format"] = "Line 1: space-separated sorted array\nLine 2: target integer."
            facets["output_format"] = "A single integer index, or -1."
            facets["data_types"] = ["List[int]", "int"]
            facets["constraints_list"] = ["1 <= N <= 10^5", "Array is sorted in non-decreasing order."]
            facets["special_conditions"] = ["Target not present in array -> return -1", "Target is first or last element"]
            facets["boundary_conditions"] = ["N = 1 match and miss", "Target smaller than all elements", "Target larger than all elements"]
            facets["invalid_inputs"] = ["Unsorted array violation"]
            facets["output_rules"] = "Print the 0-based integer index or -1."
            facets["edge_cases"] = ["Array [10, 20, 30, 40, 50], target 30 -> 2", "Target 99 -> -1", "Target 10 -> 0"]

        elif key == "bst_validation":
            facets["objective"] = "Determine whether a binary tree satisfies the Binary Search Tree (BST) invariant where left descendants are strictly smaller and right descendants are strictly greater."
            facets["behavior"] = "Recursively validate that each node's value falls strictly within the interval defined by its ancestor bounds (low < node.val < high)."
            facets["input_format"] = "Single line containing space-separated integers representing the binary tree in level-order traversal, with -1 denoting null."
            facets["output_format"] = "'true' or 'false' (or 1/0)."
            facets["data_types"] = ["List[int]"]
            facets["constraints_list"] = ["1 <= nodes <= 10^5", "-10^9 <= val <= 10^9"]
            facets["special_conditions"] = ["Empty tree or single node tree is always a valid BST (-> true).", "Duplicate values violate strict BST property (-> false)."]
            facets["boundary_conditions"] = ["Single root node", "Deeply skewed left/right chain", "Tree with negative integers"]
            facets["invalid_inputs"] = ["Malformed node tokens"]
            facets["output_rules"] = "Print 'true' or 'false'."
            facets["edge_cases"] = ["[2, 1, 3] -> true", "[5, 1, 4, -1, -1, 3, 6] -> false", "[10, 5, 15, -1, -1, 6, 20] -> false"]

        elif key == "bst_insertion":
            facets["objective"] = "Insert a new value into an existing Binary Search Tree (BST) while preserving the BST property."
            facets["behavior"] = "Traverse the tree comparing node values with the target until an empty position is reached, inserting the new node."
            facets["input_format"] = "Line 1: space-separated level-order binary tree.\nLine 2: value to insert."
            facets["output_format"] = "Level-order traversal of updated BST."
            facets["data_types"] = ["List[int]", "int"]

        elif key == "bst_deletion":
            facets["objective"] = "Delete a node with given key from a Binary Search Tree (BST) and maintain the BST invariant."
            facets["behavior"] = "Locate target node; excision handling zero, one, or two children with in-order successor replacement."
            facets["input_format"] = "Line 1: space-separated level-order binary tree.\nLine 2: key to delete."
            facets["output_format"] = "Level-order traversal of updated BST."
            facets["data_types"] = ["List[int]", "int"]

        elif key == "bst_search":
            facets["objective"] = "Search for a target value or find an extremum (minimum/maximum) in a Binary Search Tree (BST)."
            facets["behavior"] = "Follow left child pointers to find minimum, or bisect left/right according to comparison with target value."
            facets["input_format"] = "Single line or two lines containing BST level-order array and optional target."
            facets["output_format"] = "The found value, or true/false."
            facets["data_types"] = ["List[int]"]

        elif key == "bst_traversal":
            facets["objective"] = "Perform in-order, pre-order, post-order, or level-order traversal on a Binary Search Tree (BST)."
            facets["behavior"] = "Systematically visit tree nodes according to the specified traversal order."
            facets["input_format"] = "Space-separated level-order representation of the tree."
            facets["output_format"] = "Space-separated values in traversal order."
            facets["data_types"] = ["List[int]"]

        elif key == "matrix_transpose":
            facets["objective"] = "Compute and print the transpose of an R by C 2D matrix of integers."
            facets["behavior"] = "Swap row and column coordinates transforming an R x C matrix into a C x R matrix (A^T[c][r] = A[r][c])."
            facets["input_format"] = "First line: two integers R and C.\nNext R lines: C space-separated integers each."
            facets["output_format"] = "C lines containing R space-separated integers each."
            facets["data_types"] = ["int", "int", "List[List[int]]"]
            facets["constraints_list"] = ["1 <= R, C <= 50", "-10^9 <= matrix[r][c] <= 10^9"]
            facets["special_conditions"] = ["Asymmetric dimensions R != C must invert to C x R.", "Single row (1 x N) inverts to single column (N x 1)."]
            facets["boundary_conditions"] = ["1 x 1 identity", "1 x N row vector", "N x 1 column vector", "Large asymmetric matrix"]
            facets["invalid_inputs"] = ["Row count not matching declared R", "Row length not matching declared C"]
            facets["output_rules"] = "Print C rows of R space-separated integers."
            facets["edge_cases"] = ["2 3 -> 3 2 transpose", "1 4 -> 4 1 transpose", "4 1 -> 1 4 transpose"]

        elif key == "multiple_test_cases":
            facets["objective"] = "Process multiple independent test cases sequentially."
            facets["behavior"] = "Read integer T on line 1, then iteratively parse and process T subsequent test case records."
            facets["input_format"] = "First line: integer T (number of test cases).\nNext T lines: test case parameters (e.g. two integers A and B)."
            facets["output_format"] = "T lines, each containing the answer for that corresponding testcase."
            facets["data_types"] = ["int", "List[Tuple[int, int]]"]
            facets["constraints_list"] = ["1 <= T <= 100", "-10^9 <= A, B <= 10^9"]
            facets["special_conditions"] = ["Each test case evaluated independently without cross-case state pollution."]
            facets["boundary_conditions"] = ["T = 1 single case", "T = 50 maximum batch", "Negative and zero parameter values"]
            facets["invalid_inputs"] = ["T < 1", "Fewer than T test case lines provided"]
            facets["output_rules"] = "Exactly T lines of results."
            facets["edge_cases"] = ["T = 1 single test case", "T = 3 with positive and negative inputs"]

        elif key == "character_frequency":
            facets["objective"] = "Count and display the occurrence frequency of each character in a string."
            facets["behavior"] = "Tabulate counts of each unique character in order of appearance."
            facets["input_format"] = "A single string on standard input."
            facets["output_format"] = "Newline-separated 'character: count' entries."
            facets["data_types"] = ["string"]
            facets["constraints_list"] = ["1 <= length <= 10^4"]
            facets["special_conditions"] = ["Case sensitivity: 'A' and 'a' are distinct characters."]
            facets["boundary_conditions"] = ["String of all identical characters", "String of all unique characters"]
            facets["invalid_inputs"] = ["Empty string"]
            facets["output_rules"] = "One character count per line."
            facets["edge_cases"] = ["'banana' -> b: 1, a: 3, n: 2", "'aaaa' -> a: 4"]

        elif key == "matrix_multiplication":
            facets["objective"] = "Compute the matrix product of two compatible 2D matrices A and B."
            facets["behavior"] = "Compute dot products: C[i][j] = sum(A[i][k] * B[k][j]) for all rows and columns."
            facets["input_format"] = "Line 1: r1 c1\nNext r1 lines: matrix A\nNext line: r2 c2\nNext r2 lines: matrix B."
            facets["output_format"] = "Product matrix with rows on separate lines and space-separated columns."
            facets["data_types"] = ["List[List[int]]", "List[List[int]]"]
            facets["constraints_list"] = ["1 <= r1, c1, r2, c2 <= 100", "c1 must equal r2"]
            facets["special_conditions"] = ["Multiplication by identity matrix yields original matrix.", "Multiplication by zero matrix yields zero matrix."]
            facets["boundary_conditions"] = ["1x1 matrices", "Rectangular matrices (e.g. 2x3 and 3x2)"]
            facets["invalid_inputs"] = ["Incompatible dimensions (c1 != r2)"]
            facets["output_rules"] = "Print resulting matrix row by row."
            facets["edge_cases"] = ["2x2 Identity multiplication", "Rectangular matrix multiplication"]

        elif key == "shortest_path_graph":
            facets["objective"] = "Find the shortest path distance between source and destination nodes in a weighted graph."
            facets["behavior"] = "Use Dijkstra's algorithm with priority queue to find minimum distance."
            facets["input_format"] = "Line 1: V E\nNext E lines: u v w\nFinal line: src dst."
            facets["output_format"] = "Shortest path distance as an integer, or -1 if unreachable."
            facets["data_types"] = ["int", "int", "List[Tuple[int, int, int]]"]
            facets["constraints_list"] = ["1 <= V <= 10^4", "1 <= E <= 10^5", "Weights w >= 0"]
            facets["special_conditions"] = ["Source and destination are disconnected -> return -1", "Source equals destination -> distance is 0"]
            facets["boundary_conditions"] = ["Graph with 2 vertices", "Graph where direct edge is longer than multi-hop path"]
            facets["invalid_inputs"] = ["Negative edge weights (Dijkstra non-compliant)"]
            facets["output_rules"] = "Print single integer distance."
            facets["edge_cases"] = ["Disconnected destination -> -1", "Source == Destination -> 0"]

        elif key == "leap_year":
            facets["objective"] = "Determine if a given Gregorian calendar year is a leap year."
            facets["behavior"] = "Year is leap if divisible by 4, except century years must be divisible by 400."
            facets["input_format"] = "A single integer year on standard input."
            facets["output_format"] = "'Yes' or 'No'."
            facets["data_types"] = ["int"]
            facets["constraints_list"] = ["1 <= year <= 10^5"]
            facets["special_conditions"] = ["Century years divisible by 100 but not 400 (e.g. 1900, 2100) are NOT leap years."]
            facets["boundary_conditions"] = ["Century leap year (2000 -> Yes)", "Century non-leap year (1900 -> No)", "Regular leap year (2024 -> Yes)"]
            facets["invalid_inputs"] = ["Negative years"]
            facets["output_rules"] = "Print 'Yes' or 'No'."
            facets["edge_cases"] = ["2000 -> Yes", "1900 -> No", "2024 -> Yes", "2023 -> No"]

        elif key == "max_subarray_sum":
            facets["objective"] = "Find the maximum sum of any contiguous subarray using Kadane's algorithm."
            facets["behavior"] = "Maintain running maximum ending at current position and update overall maximum sum."
            facets["input_format"] = "Space-separated array of integers on standard input."
            facets["output_format"] = "A single integer representing the maximum contiguous sum."
            facets["data_types"] = ["List[int]"]
            facets["constraints_list"] = ["1 <= N <= 10^5", "-10^4 <= arr[i] <= 10^4"]
            facets["special_conditions"] = ["Array containing all negative numbers (must return largest single negative number, not 0)."]
            facets["boundary_conditions"] = ["N = 1", "All positive integers (sum of all)", "All negative integers"]
            facets["invalid_inputs"] = ["Empty array"]
            facets["output_rules"] = "Print the single maximum sum integer."
            facets["edge_cases"] = ["[-2, 1, -3, 4, -1, 2, 1, -5, 4] -> 6", "[-5, -2, -8, -1] -> -1", "[5] -> 5"]

        elif key == "roman_to_integer":
            facets["objective"] = "Convert a Roman numeral string into its integer numerical equivalent."
            facets["behavior"] = "Map Roman symbols (I, V, X, L, C, D, M) to values, subtracting when a smaller symbol precedes a larger one."
            facets["input_format"] = "A single Roman numeral string on standard input."
            facets["output_format"] = "A single integer."
            facets["data_types"] = ["string"]
            facets["constraints_list"] = ["1 <= value <= 3999"]
            facets["special_conditions"] = ["Subtractive notation: IV = 4, IX = 9, XL = 40, XC = 90, CD = 400, CM = 900."]
            facets["boundary_conditions"] = ["I -> 1", "MMMCMXCIX -> 3999"]
            facets["invalid_inputs"] = ["Non-Roman characters"]
            facets["output_rules"] = "Print the single integer result."
            facets["edge_cases"] = ["'III' -> 3", "'IV' -> 4", "'IX' -> 9", "'LVIII' -> 58", "'MCMXCIV' -> 1994"]

        elif key == "valid_palindrome":
            facets["objective"] = "Check whether a string is a palindrome, considering only alphanumeric characters and ignoring cases."
            facets["behavior"] = "Filter out non-alphanumeric characters, convert to lowercase, and check if identical to its reverse."
            facets["input_format"] = "A single string on standard input."
            facets["output_format"] = "'Yes' or 'No'."
            facets["data_types"] = ["string"]
            facets["constraints_list"] = ["1 <= length <= 10^5"]
            facets["special_conditions"] = ["Spaces and punctuation must be ignored.", "Case insensitive matching."]
            facets["boundary_conditions"] = ["Single character string (always palindrome)", "String with only spaces/punctuation (palindrome)"]
            facets["invalid_inputs"] = ["Empty stream"]
            facets["output_rules"] = "Print 'Yes' or 'No'."
            facets["edge_cases"] = ["'A man, a plan, a canal: Panama' -> Yes", "'race a car' -> No", "' ' -> Yes"]

        elif key == "run_length_encoding":
            facets["objective"] = "Perform run-length encoding compression on a string."
            facets["behavior"] = "Replace consecutive repeated characters with the character followed by the count of repetitions."
            facets["input_format"] = "A single string on standard input."
            facets["output_format"] = "Compressed run-length encoded string."
            facets["data_types"] = ["string"]
            facets["constraints_list"] = ["1 <= length <= 10^4"]
            facets["special_conditions"] = ["Single occurrences have count 1 (e.g. 'a' -> 'a1')."]
            facets["boundary_conditions"] = ["All identical characters", "All unique characters"]
            facets["invalid_inputs"] = ["Empty string"]
            facets["output_rules"] = "Print the single compressed string."
            facets["edge_cases"] = ["'aabcccccaaa' -> 'a2b1c5a3'", "'abcd' -> 'a1b1c1d1'"]

        elif key == "coin_change":
            facets["objective"] = "Find the minimum number of coins needed to make up a given amount."
            facets["behavior"] = "Unbounded knapsack dynamic programming computing minimum coin count, returning -1 if impossible."
            facets["input_format"] = "Line 1: space-separated coin denominations\nLine 2: target amount."
            facets["output_format"] = "A single integer representing min coins, or -1."
            facets["data_types"] = ["List[int]", "int"]
            facets["constraints_list"] = ["1 <= coins[i] <= 10^4", "0 <= amount <= 10^4"]
            facets["special_conditions"] = ["Amount cannot be made up by any combination -> output -1", "Amount is 0 -> output 0"]
            facets["boundary_conditions"] = ["amount = 0", "Coin denomination larger than amount"]
            facets["invalid_inputs"] = ["Negative amount"]
            facets["output_rules"] = "Print the single integer result."
            facets["edge_cases"] = ["Coins [1, 2, 5], amount 11 -> 3 (5+5+1)", "Coins [2], amount 3 -> -1", "amount 0 -> 0"]

        elif key == "perfect_square":
            facets["objective"] = "Check whether a given non-negative integer is a perfect square without using built-in square root functions."
            facets["behavior"] = "Use binary search from 1 to N to check if mid * mid == N."
            facets["input_format"] = "A single integer on standard input."
            facets["output_format"] = "'Yes' or 'No'."
            facets["data_types"] = ["int"]
            facets["constraints_list"] = ["0 <= N <= 10^9"]
            facets["special_conditions"] = ["0 and 1 are perfect squares (0*0=0, 1*1=1)."]
            facets["boundary_conditions"] = ["N = 0 -> Yes", "N = 1 -> Yes", "N = 2 -> No", "Large squares like 10^8"]
            facets["invalid_inputs"] = ["Negative numbers"]
            facets["output_rules"] = "Print 'Yes' or 'No'."
            facets["edge_cases"] = ["16 -> Yes", "14 -> No", "0 -> Yes", "1 -> Yes", "100000000 -> Yes"]

        elif key == "factorial":
            facets["objective"] = "Calculate the factorial of a non-negative integer n."
            facets["behavior"] = "Compute the product of all positive integers less than or equal to n, with 0! = 1."
            facets["input_format"] = "A single integer n on standard input."
            facets["output_format"] = "A single integer representing n!."
            facets["data_types"] = ["int"]
            facets["constraints_list"] = ["0 <= n <= 20"]
            facets["special_conditions"] = ["0! is defined as 1 by convention."]
            facets["boundary_conditions"] = ["n = 0 -> 1", "n = 1 -> 1", "n = 20"]
            facets["invalid_inputs"] = ["Negative integers"]
            facets["output_rules"] = "Print the single integer result."
            facets["edge_cases"] = ["0 -> 1", "1 -> 1", "5 -> 120", "10 -> 3628800"]

        elif key == "prime_check":
            facets["objective"] = "Determine whether a given integer n is a prime number."
            facets["behavior"] = "Check divisibility from 2 up to sqrt(n). If divisible, output 'Not Prime', otherwise 'Prime'."
            facets["input_format"] = "A single integer n on standard input."
            facets["output_format"] = "'Prime' or 'Not Prime'."
            facets["data_types"] = ["int"]
            facets["constraints_list"] = ["-10^9 <= n <= 10^9"]
            facets["special_conditions"] = ["Numbers <= 1 are not prime. 2 is the only even prime."]
            facets["boundary_conditions"] = ["n <= 1 -> Not Prime", "n = 2 -> Prime", "n = 3 -> Prime"]
            facets["invalid_inputs"] = ["Non-integer tokens"]
            facets["output_rules"] = "Print 'Prime' or 'Not Prime'."
            facets["edge_cases"] = ["2 -> Prime", "1 -> Not Prime", "0 -> Not Prime", "-7 -> Not Prime", "15 -> Not Prime", "29 -> Prime"]

        return facets

    def _extract_variables(self, key: str, combined: str, constraints_str: str) -> List[VariableModel]:
        """Extracts input variables and domains."""
        if key in ("second_largest", "reverse_list", "find_duplicates", "max_subarray_sum"):
            return [VariableModel(name="arr", type="List[int]", domain="1 <= len(arr) <= 10^5, elem in [-10^9, 10^9]")]
        elif key in ("armstrong", "student_grades", "leap_year", "perfect_square", "factorial", "prime_check"):
            return [VariableModel(name="n", type="int", domain="0 <= n <= 10^9")]
        elif key == "gcd":
            return [
                VariableModel(name="a", type="int", domain="1 <= a <= 10^12"),
                VariableModel(name="b", type="int", domain="1 <= b <= 10^12")
            ]
        elif key in ("vowels_consonants", "balanced_parentheses", "longest_word", "character_frequency", "roman_to_integer", "valid_palindrome", "run_length_encoding"):
            return [VariableModel(name="s", type="string", domain="1 <= len(s) <= 10^4")]
        elif key == "binary_search":
            return [
                VariableModel(name="arr", type="List[int]", domain="Sorted array in non-decreasing order"),
                VariableModel(name="target", type="int", domain="Search key")
            ]
        elif key in ("bst_validation", "bst_traversal", "bst_search"):
            return [
                VariableModel(name="tree_nodes", type="List[int]", domain="Level-order binary tree array with -1 for null")
            ]
        elif key in ("bst_insertion", "bst_deletion"):
            return [
                VariableModel(name="tree_nodes", type="List[int]", domain="Level-order binary tree array with -1 for null"),
                VariableModel(name="val", type="int", domain="Node value to insert or delete")
            ]
        elif key == "matrix_multiplication":
            return [
                VariableModel(name="matrix_A", type="List[List[int]]", domain="R1 x C1 elements"),
                VariableModel(name="matrix_B", type="List[List[int]]", domain="R2 x C2 elements (C1 == R2)")
            ]
        elif key == "shortest_path_graph":
            return [
                VariableModel(name="V", type="int", domain="Vertex count"),
                VariableModel(name="E", type="int", domain="Edge count"),
                VariableModel(name="edges", type="List[Tuple[int, int, int]]", domain="Weighted edges (u, v, w)")
            ]
        elif key == "coin_change":
            return [
                VariableModel(name="coins", type="List[int]", domain="Coin denominations"),
                VariableModel(name="amount", type="int", domain="Target amount")
            ]
        elif key == "matrix_transpose":
            return [
                VariableModel(name="R", type="int", domain="Row count 1 <= R <= 50"),
                VariableModel(name="C", type="int", domain="Column count 1 <= C <= 50"),
                VariableModel(name="matrix", type="List[List[int]]", domain="R x C integer matrix")
            ]
        elif key == "multiple_test_cases":
            return [
                VariableModel(name="T", type="int", domain="Number of test cases 1 <= T <= 100"),
                VariableModel(name="test_cases", type="List[Tuple[int, int]]", domain="Test case records")
            ]
        else:
            from .input_format_parser import input_format_parser
            from .constraint_extractor import constraint_extractor
            contract = input_format_parser.parse_contract(combined, constraints_str)
            c = constraint_extractor.extract_constraints(combined, constraints_str)
            if contract.has_length_prefix:
                return [
                    VariableModel(name="N", type="int", domain=f"{c.n_min} <= N <= {c.n_max}"),
                    VariableModel(name="arr", type="List[int]", domain=f"{c.val_min} <= arr[i] <= {c.val_max}")
                ]
            elif contract.contract_type == "ARRAY_1D_RAW":
                return [VariableModel(name="arr", type="List[int]", domain=f"{c.val_min} <= arr[i] <= {c.val_max}")]
            elif contract.contract_type == "MATRIX_2D":
                return [VariableModel(name="grid", type="List[List[int]]", domain="2D coordinate grid")]
            elif contract.contract_type == "STRING_SINGLE":
                return [VariableModel(name="s", type="string", domain=f"String of length {c.string_len_min} to {c.string_len_max}")]
            elif contract.contract_type == "SCALAR_TUPLE":
                return [VariableModel(name="params", type="Tuple[int, ...]", domain="Input tuple")]
            else:
                return [VariableModel(name="n", type="int", domain=f"{c.val_min} <= n <= {c.val_max}")]

    def _extract_constraints(self, key: str, constraints_str: str, combined: str) -> List[ConstraintModel]:
        """Extracts validated constraint models."""
        constraints = []
        if constraints_str:
            for part in re.split(r'[;\n]', constraints_str):
                p = part.strip()
                if p:
                    constraints.append(ConstraintModel(text=p, note="User-specified problem constraint"))
        
        if not constraints:
            if key in ("second_largest", "find_duplicates", "max_subarray_sum"):
                constraints.append(ConstraintModel(text="1 <= N <= 10^5", note="Linear sequence bounds"))
                constraints.append(ConstraintModel(text="-10^9 <= arr[i] <= 10^9", note="Signed 64-bit integer domain"))
            elif key in ("armstrong", "leap_year", "perfect_square"):
                constraints.append(ConstraintModel(text="0 <= N <= 10^9", note="Non-negative numeric domain"))
            elif key == "gcd":
                constraints.append(ConstraintModel(text="1 <= a, b <= 10^12", note="Positive integers"))
            elif key in ("vowels_consonants", "balanced_parentheses", "longest_word", "valid_palindrome"):
                constraints.append(ConstraintModel(text="1 <= length <= 10^4", note="Text buffer bounds"))
            else:
                constraints.append(ConstraintModel(text="Standard educational complexity limits apply", note="Time Limit: 2.0s"))
        
        return constraints

    def _extract_assumptions(self, key: str, combined: str) -> List[AssumptionModel]:
        """Infers deterministic assumptions."""
        assumptions = []
        if key == "second_largest":
            assumptions.append(AssumptionModel(id="asm_dup", title="Duplicate Handling", desc="Duplicates of the max element are excluded when determining the second largest.", checked=True))
            assumptions.append(AssumptionModel(id="asm_none", title="Fallback Value", desc="Outputs -1 if no strictly distinct second largest element exists.", checked=True))
        elif key == "armstrong":
            assumptions.append(AssumptionModel(id="asm_base", title="Base 10 Representation", desc="Digits are extracted in standard decimal base 10.", checked=True))
        elif key == "vowels_consonants":
            assumptions.append(AssumptionModel(id="asm_case", title="Case Insensitivity", desc="Both uppercase and lowercase vowels are treated equivalently.", checked=True))
        elif key == "balanced_parentheses":
            assumptions.append(AssumptionModel(id="asm_types", title="Bracket Hierarchy", desc="Matches three bracket types: (), {}, and [].", checked=True))
        elif key == "student_grades":
            assumptions.append(AssumptionModel(id="asm_scale", title="Standard Grading Scale", desc="Applies A (>=90), B (>=80), C (>=70), D (>=60), F (<60).", checked=True))
        elif key == "leap_year":
            assumptions.append(AssumptionModel(id="asm_century", title="Century Rule", desc="Century years must be divisible by 400 to qualify as leap years.", checked=True))
        else:
            assumptions.append(AssumptionModel(id="asm_std", title="Standard IO Contract", desc="Program reads standard input and writes standard output.", checked=True))
        return assumptions

analyzer_service = QuestionUnderstandingEngine()
