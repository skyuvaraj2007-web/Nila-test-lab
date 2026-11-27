import re
import math
import collections
import heapq
from typing import Any, Tuple, Optional, List, Dict

class ReferenceSolvers:
    """
    Independently validated reference solution library and dynamic solver registry.
    Calculates verified expected outputs mathematically according to formal problem rules.
    Never guesses, never uses student code as generator, and guarantees deterministic truth.
    """

    @staticmethod
    def parse_ints(text: str) -> List[int]:
        """Extracts all integers from input text safely."""
        return [int(x) for x in re.findall(r'-?\d+', text)]

    @staticmethod
    def extract_array(input_str: str) -> List[int]:
        """
        Extracts the target integer array from input string, seamlessly handling:
        1. Multi-line length-prefixed format (Line 1: N, Line 2: array elements)
        2. Single-line array format ("10 20 30 40 50")
        3. Comma or bracketed formats ("[10, 20, 30]")
        """
        lines = [line.strip() for line in input_str.strip().split('\n') if line.strip()]
        if len(lines) >= 2:
            first_line_ints = [int(x) for x in re.findall(r'-?\d+', lines[0])]
            second_line_ints = [int(x) for x in re.findall(r'-?\d+', lines[1])]
            # If line 1 is a single integer N and line 2 has integers
            if len(first_line_ints) == 1 and len(second_line_ints) > 0:
                n = first_line_ints[0]
                if n == len(second_line_ints):
                    return second_line_ints
                return second_line_ints[:n] if n > 0 and len(second_line_ints) > n else second_line_ints
        
        all_ints = [int(x) for x in re.findall(r'-?\d+', input_str)]
        if len(all_ints) > 1 and all_ints[0] == len(all_ints) - 1:
            return all_ints[1:]
        return all_ints

    @staticmethod
    def parse_tokens(text: str) -> List[str]:
        """Extracts non-whitespace tokens."""
        return text.strip().split()

    # 1. Second Largest Element in Array
    @staticmethod
    def solve_second_largest(input_str: str) -> str:
        arr = ReferenceSolvers.extract_array(input_str)
        distinct = sorted(list(set(arr)), reverse=True)
        if len(distinct) < 2:
            return "-1"
        return str(distinct[1])

    # 2. Check Armstrong Number
    @staticmethod
    def solve_armstrong(input_str: str) -> str:
        nums = ReferenceSolvers.parse_ints(input_str)
        if not nums:
            return "No"
        n = nums[0]
        if n < 0:
            return "No"
        s = str(n)
        k = len(s)
        total = sum(int(d) ** k for d in s)
        return "Yes" if total == n else "No"

    # 3. Count Vowels and Consonants
    @staticmethod
    def solve_vowels_consonants(input_str: str) -> str:
        vowels = set("aeiouAEIOU")
        v_count = 0
        c_count = 0
        for ch in input_str:
            if ch.isalpha():
                if ch in vowels:
                    v_count += 1
                else:
                    c_count += 1
        return f"Vowels: {v_count}\nConsonants: {c_count}"

    # 4. GCD (Greatest Common Divisor)
    @staticmethod
    def solve_gcd(input_str: str) -> str:
        nums = ReferenceSolvers.parse_ints(input_str)
        if len(nums) < 2:
            return str(nums[0]) if nums else "0"
        a, b = abs(nums[0]), abs(nums[1])
        return str(math.gcd(a, b))

    # 5. Reverse a Linked List / Sequence
    @staticmethod
    def solve_reverse_list(input_str: str) -> str:
        lines = [line.strip() for line in input_str.strip().split('\n') if line.strip()]
        if len(lines) >= 2:
            t1 = lines[0].split()
            t2 = lines[1].split()
            if len(t1) == 1 and t1[0].isdigit():
                elems = t2
            else:
                elems = lines[0].split() + lines[1].split()
        else:
            tokens = input_str.strip().split()
            if not tokens:
                return ""
            if tokens[0].isdigit() and len(tokens) - 1 == int(tokens[0]):
                elems = tokens[1:]
            else:
                elems = tokens
        return " ".join(reversed(elems))

    # 6. Check Balanced Parentheses
    @staticmethod
    def solve_balanced_parentheses(input_str: str, format_hint: str = "YES_NO") -> str:
        stack = []
        mapping = {')': '(', '}': '{', ']': '['}
        s = input_str.strip()
        is_balanced = True
        for ch in s:
            if ch in mapping.values():
                stack.append(ch)
            elif ch in mapping:
                if not stack or stack.pop() != mapping[ch]:
                    is_balanced = False
                    break
        if stack:
            is_balanced = False
        if format_hint == "BALANCED_NOT":
            return "Balanced" if is_balanced else "Not Balanced"
        return "YES" if is_balanced else "NO"

    # 7. Find Longest Word in Sentence
    @staticmethod
    def solve_longest_word(input_str: str) -> str:
        words = re.findall(r'[a-zA-Z0-9]+', input_str)
        if not words:
            return ""
        longest = max(words, key=len)
        return longest

    # 8. Calculate Student Grades Based on Marks
    @staticmethod
    def solve_student_grades(input_str: str) -> str:
        nums = ReferenceSolvers.parse_ints(input_str)
        if not nums:
            return "Invalid"
        marks = nums[0]
        if marks < 0 or marks > 100:
            return "Invalid"
        if marks >= 90:
            return "A"
        elif marks >= 80:
            return "B"
        elif marks >= 70:
            return "C"
        elif marks >= 60:
            return "D"
        else:
            return "F"

    # 9. Find Duplicate Elements in Array
    @staticmethod
    def solve_find_duplicates(input_str: str) -> str:
        nums = ReferenceSolvers.parse_ints(input_str)
        if len(nums) > 1 and nums[0] == len(nums) - 1:
            arr = nums[1:]
        else:
            arr = nums
        
        counts = collections.Counter(arr)
        # Preserve order of appearance for duplicates
        seen = set()
        dups = []
        for x in arr:
            if counts[x] > 1 and x not in seen:
                dups.append(str(x))
                seen.add(x)
        return " ".join(dups) if dups else "-1"

    # 10. Implement Binary Search
    @staticmethod
    def solve_binary_search(input_str: str, format_hint: str = "") -> str:
        lines = [line.strip() for line in input_str.strip().split('\n') if line.strip()]
        if not lines:
            return "-1"

        # Format B: Line 1: N K, Line 2: array
        if len(lines) == 2 and len(lines[0].split()) == 2 and len(lines[1].split()) >= 1:
            h_tokens = ReferenceSolvers.parse_ints(lines[0])
            N = h_tokens[0] if len(h_tokens) > 0 else 0
            target = h_tokens[1] if len(h_tokens) > 1 else 0
            arr = ReferenceSolvers.parse_ints(lines[1])
        # Format A: Line 1: N, Line 2: array, Line 3: K
        elif len(lines) >= 3:
            arr = ReferenceSolvers.parse_ints(lines[1])
            target_toks = ReferenceSolvers.parse_ints(lines[2])
            target = target_toks[0] if target_toks else 0
        # Format C: Line 1: array, Line 2: K
        elif len(lines) == 2 and len(lines[1].split()) == 1 and len(lines[0].split()) >= 1:
            arr = ReferenceSolvers.parse_ints(lines[0])
            target_toks = ReferenceSolvers.parse_ints(lines[1])
            target = target_toks[0] if target_toks else 0
        else:
            all_nums = ReferenceSolvers.parse_ints(input_str)
            if len(all_nums) < 2:
                return "0" if format_hint == "BOOLEAN_INT" else "-1"
            arr = all_nums[:-1]
            target = all_nums[-1]

        # Binary search
        low, high = 0, len(arr) - 1
        found = False
        mid_idx = -1
        while low <= high:
            mid = (low + high) // 2
            if arr[mid] == target:
                found = True
                mid_idx = mid
                break
            elif arr[mid] < target:
                low = mid + 1
            else:
                high = mid - 1

        if format_hint == "BOOLEAN_INT":
            return "1" if found else "0"
        return str(mid_idx) if found else "-1"

    # 10b. Matrix Transpose
    @staticmethod
    def solve_matrix_transpose(input_str: str) -> str:
        lines = [l.strip() for l in input_str.strip().split('\n') if l.strip()]
        if len(lines) < 2:
            return ""
        h_tokens = ReferenceSolvers.parse_ints(lines[0])
        if len(h_tokens) < 2:
            return ""
        R, C = h_tokens[0], h_tokens[1]
        matrix = []
        for r_line in lines[1:1 + R]:
            matrix.append(ReferenceSolvers.parse_ints(r_line))
        res_rows = []
        for c in range(C):
            col_vals = [str(matrix[r][c]) for r in range(min(R, len(matrix))) if c < len(matrix[r])]
            res_rows.append(" ".join(col_vals))
        return "\n".join(res_rows)

    # 10c. Multiple Test-Case Processing
    @staticmethod
    def solve_multiple_test_cases(input_str: str) -> str:
        lines = [l.strip() for l in input_str.strip().split('\n') if l.strip()]
        if not lines:
            return ""
        T_toks = ReferenceSolvers.parse_ints(lines[0])
        T = T_toks[0] if T_toks else 0
        results = []
        for rec in lines[1:1 + T]:
            nums = ReferenceSolvers.parse_ints(rec)
            if len(nums) >= 2:
                results.append(str(nums[0] + nums[1]))
            elif len(nums) == 1:
                results.append(str(nums[0]))
        return "\n".join(results)

    # 11. Frequency of Each Character
    @staticmethod
    def solve_character_frequency(input_str: str) -> str:
        s = input_str.strip()
        counts = collections.Counter(s)
        # Format in order of appearance
        seen = set()
        out = []
        for ch in s:
            if ch not in seen:
                seen.add(ch)
                out.append(f"{ch}: {counts[ch]}")
        return "\n".join(out)

    # 12. Matrix Multiplication
    @staticmethod
    def solve_matrix_multiplication(input_str: str) -> str:
        lines = [l.strip() for l in input_str.strip().split('\n') if l.strip()]
        if not lines:
            return ""
        try:
            # Format: r1 c1 on first line, followed by r1 lines, then r2 c2, followed by r2 lines
            idx = 0
            dims1 = [int(x) for x in lines[idx].split()]
            idx += 1
            r1, c1 = dims1[0], dims1[1]
            A = []
            for _ in range(r1):
                A.append([int(x) for x in lines[idx].split()])
                idx += 1
            
            dims2 = [int(x) for x in lines[idx].split()]
            idx += 1
            r2, c2 = dims2[0], dims2[1]
            B = []
            for _ in range(r2):
                B.append([int(x) for x in lines[idx].split()])
                idx += 1
            
            if c1 != r2:
                return "Cannot multiply"
            
            C = [[0] * c2 for _ in range(r1)]
            for i in range(r1):
                for j in range(c2):
                    C[i][j] = sum(A[i][k] * B[k][j] for k in range(c1))
            
            return "\n".join(" ".join(str(val) for val in row) for row in C)
        except Exception:
            return "0"

    # 13. Shortest Path in Graph (Dijkstra / BFS)
    @staticmethod
    def solve_shortest_path_graph(input_str: str) -> str:
        lines = [l.strip() for l in input_str.strip().split('\n') if l.strip()]
        if not lines:
            return "-1"
        try:
            header = [int(x) for x in lines[0].split()]
            V, E = header[0], header[1]
            adj = collections.defaultdict(list)
            for i in range(1, 1 + E):
                parts = [int(x) for x in lines[i].split()]
                u, v = parts[0], parts[1]
                w = parts[2] if len(parts) > 2 else 1
                adj[u].append((v, w))
                adj[v].append((u, w))
            
            query = [int(x) for x in lines[1 + E].split()] if len(lines) > 1 + E else [1, V]
            src, dst = query[0], query[1]
            
            # Dijkstra
            dist = {src: 0}
            pq = [(0, src)]
            while pq:
                d, u = heapq.heappop(pq)
                if d > dist.get(u, float('inf')):
                    continue
                if u == dst:
                    return str(d)
                for v, w in adj[u]:
                    if d + w < dist.get(v, float('inf')):
                        dist[v] = d + w
                        heapq.heappush(pq, (d + w, v))
            return str(dist.get(dst, -1))
        except Exception:
            return "-1"

    # 13b. Shortest Path in Unweighted Graph (BFS)
    @staticmethod
    def solve_shortest_path_unweighted(input_str: str) -> str:
        lines = [l.strip() for l in input_str.strip().split('\n') if l.strip()]
        if not lines:
            return "-1"
        try:
            header = [int(x) for x in lines[0].split()]
            V, E = header[0], header[1]
            adj = collections.defaultdict(list)
            for i in range(1, 1 + E):
                parts = [int(x) for x in lines[i].split()]
                u, v = parts[0], parts[1]
                adj[u].append(v)
                adj[v].append(u)
            
            query = [int(x) for x in lines[1 + E].split()] if len(lines) > 1 + E else [1, V]
            src, dst = query[0], query[1]
            if src == dst:
                return "0"
            
            queue = collections.deque([(src, 0)])
            visited = {src}
            while queue:
                curr, dist = queue.popleft()
                if curr == dst:
                    return str(dist)
                for neighbor in adj[curr]:
                    if neighbor not in visited:
                        visited.add(neighbor)
                        queue.append((neighbor, dist + 1))
            return "-1"
        except Exception:
            return "-1"

    # 13c. Postfix Expression Evaluation (Stack)
    @staticmethod
    def solve_postfix_evaluation(input_str: str) -> str:
        tokens = input_str.strip().split()
        if not tokens:
            return "0"
        stack = []
        for token in tokens:
            if token in ("+", "-", "*", "/"):
                if len(stack) < 2:
                    return "0"
                b = stack.pop()
                a = stack.pop()
                if token == "+":
                    stack.append(a + b)
                elif token == "-":
                    stack.append(a - b)
                elif token == "*":
                    stack.append(a * b)
                elif token == "/":
                    if b == 0:
                        return "0"
                    stack.append(int(a / b))
            else:
                try:
                    stack.append(int(token))
                except ValueError:
                    return "0"
        return str(stack[0]) if stack else "0"

    # 14. Check Leap Year
    @staticmethod
    def solve_leap_year(input_str: str) -> str:
        nums = ReferenceSolvers.parse_ints(input_str)
        if not nums:
            return "No"
        year = nums[0]
        is_leap = (year % 4 == 0 and year % 100 != 0) or (year % 400 == 0)
        return "Yes" if is_leap else "No"

    # 15. Maximum Subarray Sum (Kadane's Algorithm)
    @staticmethod
    def solve_max_subarray_sum(input_str: str) -> str:
        nums = ReferenceSolvers.parse_ints(input_str)
        if len(nums) > 1 and nums[0] == len(nums) - 1:
            arr = nums[1:]
        else:
            arr = nums
        if not arr:
            return "0"
        max_so_far = arr[0]
        curr_max = arr[0]
        for x in arr[1:]:
            curr_max = max(x, curr_max + x)
            max_so_far = max(max_so_far, curr_max)
        return str(max_so_far)

    # 16. Roman to Integer
    @staticmethod
    def solve_roman_to_integer(input_str: str) -> str:
        roman_map = {'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000}
        s = input_str.strip().upper()
        total = 0
        prev = 0
        for ch in reversed(s):
            val = roman_map.get(ch, 0)
            if val < prev:
                total -= val
            else:
                total += val
                prev = val
        return str(total)

    # 17. Valid Palindrome
    @staticmethod
    def solve_valid_palindrome(input_str: str) -> str:
        cleaned = "".join(ch.lower() for ch in input_str if ch.isalnum())
        return "Yes" if cleaned == cleaned[::-1] else "No"

    # 18. Run-Length Encoding (RLE)
    @staticmethod
    def solve_run_length_encoding(input_str: str) -> str:
        s = input_str.strip()
        if not s:
            return ""
        encoded = []
        curr_char = s[0]
        count = 1
        for ch in s[1:]:
            if ch == curr_char:
                count += 1
            else:
                encoded.append(f"{curr_char}{count}")
                curr_char = ch
                count = 1
        encoded.append(f"{curr_char}{count}")
        return "".join(encoded)

    # 19. Coin Change (Minimum Coins)
    @staticmethod
    def solve_coin_change(input_str: str) -> str:
        lines = [l.strip() for l in input_str.strip().split('\n') if l.strip()]
        if len(lines) >= 2:
            coins = ReferenceSolvers.parse_ints(lines[0])
            amount = ReferenceSolvers.parse_ints(lines[1])[0]
        else:
            nums = ReferenceSolvers.parse_ints(input_str)
            if len(nums) < 2:
                return "0"
            coins = nums[:-1]
            amount = nums[-1]
            
        dp = [float('inf')] * (amount + 1)
        dp[0] = 0
        for c in coins:
            for x in range(c, amount + 1):
                dp[x] = min(dp[x], dp[x - c] + 1)
        return str(dp[amount]) if dp[amount] != float('inf') else "-1"

    # 20. Check Perfect Square Without sqrt
    @staticmethod
    def solve_perfect_square(input_str: str) -> str:
        nums = ReferenceSolvers.parse_ints(input_str)
        if not nums:
            return "No"
        n = nums[0]
        if n < 0:
            return "No"
        if n in (0, 1):
            return "Yes"
        low, high = 1, n
        while low <= high:
            mid = (low + high) // 2
            sq = mid * mid
            if sq == n:
                return "Yes"
            elif sq < n:
                low = mid + 1
            else:
                high = mid - 1
        return "No"

    # Additional standard algorithms
    @staticmethod
    def solve_sliding_window_max_avg(input_str: str) -> str:
        # Accepts either "nums = [...], k = ...", multi-line "nums\nk", or space-separated "nums... k"
        if "k" in input_str and "=" in input_str:
            k_match = re.search(r'k\s*=\s*(\d+)', input_str)
            k = int(k_match.group(1)) if k_match else 1
            nums = ReferenceSolvers.parse_ints(input_str.split("k")[0])
        elif "\n" in input_str.strip():
            lines = [l.strip() for l in input_str.strip().split("\n") if l.strip()]
            nums = ReferenceSolvers.parse_ints(lines[0])
            k = int(lines[1]) if len(lines) > 1 and re.match(r'^-?\d+$', lines[1]) else 1
        else:
            nums = ReferenceSolvers.parse_ints(input_str)
            if len(nums) >= 2:
                k = nums[-1]
                nums = nums[:-1]
            else:
                k = 1

        if not nums or k <= 0 or k > len(nums):
            raise ValueError(f"Invalid sliding window parameters: array size {len(nums)}, window size {k}")
        curr = sum(nums[:k])
        max_sum = curr
        for i in range(k, len(nums)):
            curr += nums[i] - nums[i - k]
            if curr > max_sum:
                max_sum = curr
        return f"{(max_sum / float(k)):.5f}"

    @staticmethod
    def solve_two_sum(input_str: str) -> str:
        # Accepts multi-line "nums\ntarget" or space-separated "nums... target"
        if "\n" in input_str.strip():
            lines = [l.strip() for l in input_str.strip().split("\n") if l.strip()]
            arr = ReferenceSolvers.parse_ints(lines[0])
            target = int(lines[1]) if len(lines) > 1 and re.match(r'^-?\d+$', lines[1]) else 0
        else:
            nums = ReferenceSolvers.parse_ints(input_str)
            if len(nums) < 2:
                raise ValueError("Two sum requires an array and target.")
            target = nums[-1]
            arr = nums[:-1]

        if len(arr) < 2:
            raise ValueError("Two sum requires at least two array elements.")

        seen = {}
        for i, val in enumerate(arr):
            diff = target - val
            if diff in seen:
                return f"{seen[diff]} {i}"
            seen[val] = i
        return "-1"

    @staticmethod
    def solve_factorial(input_str: str) -> str:
        nums = ReferenceSolvers.parse_ints(input_str)
        n = nums[0] if nums else 0
        if n < 0:
            return "Invalid"
        return str(math.factorial(n))

    @staticmethod
    def solve_prime_check(input_str: str) -> str:
        nums = ReferenceSolvers.parse_ints(input_str)
        n = nums[0] if nums else 0
        if n <= 1:
            return "No"
        if n <= 3:
            return "Yes"
        if n % 2 == 0 or n % 3 == 0:
            return "No"
        i = 5
        while i * i <= n:
            if n % i == 0 or n % (i + 2) == 0:
                return "No"
            i += 6
        return "Yes"

    @staticmethod
    def solve_max_element(input_str: str) -> str:
        nums = ReferenceSolvers.extract_array(input_str)
        if not nums:
            return ""
        return str(max(nums))

    @staticmethod
    def solve_reverse_string(input_str: str) -> str:
        s = input_str.strip()
        return s[::-1]

    @staticmethod
    def solve_array_sum(input_str: str) -> str:
        nums = ReferenceSolvers.extract_array(input_str)
        if not nums:
            return "0"
        return str(sum(nums))

    # Count Even Numbers in Array
    @staticmethod
    def solve_count_even(input_str: str) -> str:
        arr = ReferenceSolvers.extract_array(input_str)
        count = sum(1 for x in arr if x % 2 == 0)
        return str(count)

    # Matrix Addition
    @staticmethod
    def solve_matrix_addition(input_str: str) -> str:
        lines = [l.strip() for l in input_str.strip().split('\n') if l.strip()]
        if not lines:
            return ""
        try:
            dims = [int(x) for x in lines[0].split()]
            r, c = dims[0], dims[1]
            idx = 1
            A = []
            for _ in range(r):
                A.append([int(x) for x in lines[idx].split()])
                idx += 1
            if idx < len(lines) and len(lines[idx].split()) == 2 and lines[idx].split() == lines[0].split():
                idx += 1
            B = []
            for _ in range(r):
                B.append([int(x) for x in lines[idx].split()])
                idx += 1
            C = [[A[i][j] + B[i][j] for j in range(c)] for i in range(r)]
            return "\n".join(" ".join(str(val) for val in row) for row in C)
        except Exception:
            return "Cannot add matrices"

    # Fibonacci Number
    @staticmethod
    def solve_fibonacci(input_str: str) -> str:
        nums = ReferenceSolvers.parse_ints(input_str)
        n = nums[0] if nums else 0
        if n < 0:
            return "Invalid"
        if n == 0:
            return "0"
        if n == 1:
            return "1"
        a, b = 0, 1
        for _ in range(2, n + 1):
            a, b = b, a + b
        return str(b)

    # Minimum Element in Array
    @staticmethod
    def solve_min_element(input_str: str) -> str:
        nums = ReferenceSolvers.extract_array(input_str)
        if not nums:
            return ""
        return str(min(nums))

    # Count Odd Numbers in Array
    @staticmethod
    def solve_count_odd(input_str: str) -> str:
        arr = ReferenceSolvers.extract_array(input_str)
        count = sum(1 for x in arr if x % 2 != 0)
        return str(count)

    # Sort Array Elements
    @staticmethod
    def solve_sort_array(input_str: str) -> str:
        arr = ReferenceSolvers.extract_array(input_str)
        return " ".join(str(x) for x in sorted(arr))

    # Validate Binary Search Tree
    @staticmethod
    def solve_bst_validation(input_str: str) -> str:
        tokens = [int(x) for x in input_str.strip().split() if x]
        if not tokens or tokens[0] == -1:
            return "true"
        
        from collections import deque
        class Node:
            def __init__(self, val):
                self.val = val
                self.left = None
                self.right = None
        
        root = Node(tokens[0])
        q = deque([root])
        idx = 1
        while q and idx < len(tokens):
            curr = q.popleft()
            if idx < len(tokens):
                l_val = tokens[idx]
                idx += 1
                if l_val != -1:
                    curr.left = Node(l_val)
                    q.append(curr.left)
            if idx < len(tokens):
                r_val = tokens[idx]
                idx += 1
                if r_val != -1:
                    curr.right = Node(r_val)
                    q.append(curr.right)
        
        def is_valid(node, low, high):
            if not node:
                return True
            if node.val <= low or node.val >= high:
                return False
            return is_valid(node.left, low, node.val) and is_valid(node.right, node.val, high)
        
        return "true" if is_valid(root, float('-inf'), float('inf')) else "false"

    # Sort Students by Marks (Dual-Key: marks descending, name ascending)
    @staticmethod
    def solve_sort_students(input_str: str) -> str:
        lines = [l.strip() for l in input_str.strip().split('\n') if l.strip()]
        if not lines:
            return ""
        try:
            n = int(lines[0].split()[0])
        except (ValueError, IndexError):
            return ""
        
        students = []
        for line in lines[1:1+n]:
            parts = line.split()
            if len(parts) >= 2:
                name = parts[0]
                try:
                    marks = int(parts[1])
                    students.append((name, marks))
                except ValueError:
                    continue
        
        # Sort primarily by marks descending, then by name ascending
        students.sort(key=lambda s: (-s[1], s[0]))
        return "\n".join(f"{s[0]} {s[1]}" for s in students)
