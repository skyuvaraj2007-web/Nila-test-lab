"""
Constraint Extractor Module.
Parses mathematical inequality statements and domain bounds from problem statements
and constraint blocks to establish safe, bounded generative intervals.
"""

import re
from typing import Dict, Any, Optional, Tuple
from dataclasses import dataclass

@dataclass
class VariableBounds:
    name: str
    min_val: float = 1
    max_val: float = 100
    is_integer: bool = True
    allow_negative: bool = False
    allow_zero: bool = True

@dataclass
class ProblemConstraints:
    n_min: int = 1
    n_max: int = 20
    val_min: int = -50
    val_max: int = 100
    string_len_min: int = 1
    string_len_max: int = 30
    alphabet: str = "abcdefghijklmnopqrstuvwxyz"
    has_explicit_alphabet: bool = False
    allow_negative: bool = True
    allow_zero: bool = True
    time_limit_sec: float = 2.0
    memory_limit_mb: int = 256

class ConstraintExtractor:
    """
    Extracts numerical ranges, inequality intervals, and string limits from constraint text.
    """

    def extract_constraints(self, text: str, constraints_str: str = "") -> ProblemConstraints:
        combined = f"{text}\n{constraints_str}".lower()
        pc = ProblemConstraints()

        # 1 & 2: Parse all range constraints e.g. 1 <= N <= 100, 0 <= arr[i] <= 1000, 1 <= L, W <= 1000
        range_matches = re.findall(r'(-?\d+)\s*<=\s*([a-zA-Z0-9\[\]\s,_|()]+?)\s*<=\s*([0-9\^e\+]+)', combined)
        for lower_b, var_name, upper_b in range_matches:
            clean_var = var_name.strip().lower()
            if clean_var in ("n", "t", "r, c", "v, e", "cases", "total"):
                pc.n_min = max(1, self._parse_bound(lower_b, 1))
                raw_max = self._parse_bound(upper_b, 20)
                pc.n_max = min(raw_max, 50)
                if clean_var == "n":
                    pc.val_min = self._parse_bound(lower_b, 1)
                    pc.val_max = min(self._parse_bound(upper_b, 100), 30)
                    if pc.val_min >= 0:
                        pc.allow_negative = False
                    if pc.val_min > 0:
                        pc.allow_zero = False
            elif clean_var in ("|s|", "length", "len(s)", "len(string)"):
                pc.string_len_min = self._parse_bound(lower_b, 1)
                pc.string_len_max = self._parse_bound(upper_b, 1000)
            else:
                pc.val_min = self._parse_bound(lower_b, -50)
                pc.val_max = self._parse_bound(upper_b, 100)
                if pc.val_min >= 0:
                    pc.allow_negative = False
                if pc.val_min > 0:
                    pc.allow_zero = False

        # 2b. Look for String length bounds: e.g. 1 <= |S| <= 1000, 1 <= length <= 100, or "length between 1 and 100"
        s_match = re.search(r'(\d+)\s*<=\s*(?:\|[sS]\||length|len\s*\([sS]\))\s*<=\s*([0-9\^e\+]+)', combined)
        if s_match:
            pc.string_len_min = self._parse_bound(s_match.group(1), 1)
            pc.string_len_max = self._parse_bound(s_match.group(2), 1000)
        else:
            len_between = re.search(r'(?:length\s+(?:is\s+)?(?:between|from)|between)\s+(\d+)\s+(?:and|to)\s+(\d+)(?:\s+characters)?', combined)
            if len_between and any(w in combined for w in ["string", "sentence", "phrase", "word", "character", "letter"]):
                pc.string_len_min = self._parse_bound(len_between.group(1), 1)
                pc.string_len_max = self._parse_bound(len_between.group(2), 1000)
            elif any(w in combined for w in ["sentence", "phrase", "words", "text"]):
                pc.string_len_max = 1000

        # 3. Check for explicit non-negative or positive keywords
        if any(w in combined for w in ["positive integer", "positive numbers", "strictly positive", "natural number"]):
            pc.val_min = max(1, pc.val_min)
            pc.allow_negative = False
            pc.allow_zero = False
        elif any(w in combined for w in ["non-negative", "non negative"]):
            pc.val_min = max(0, pc.val_min)
            pc.allow_negative = False

        # 4. Check for lowercase / uppercase / mixed English string alphabets
        if "lowercase english" in combined or "lowercase letters" in combined:
            pc.alphabet = "abcdefghijklmnopqrstuvwxyz"
            pc.has_explicit_alphabet = True
        elif "uppercase english" in combined or "uppercase letters" in combined:
            pc.alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
            pc.has_explicit_alphabet = True
        elif "english letters" in combined or "english alphabet" in combined or "alphabetic" in combined:
            pc.alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
            pc.has_explicit_alphabet = True
        elif "alphanumeric" in combined:
            pc.alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
            pc.has_explicit_alphabet = True

        # 5. Check if whitespace/spaces are explicitly permitted in strings
        if any(w in combined for w in ["spaces", "space", "sentence", "phrase", "words separated by"]):
            if " " not in pc.alphabet:
                pc.alphabet += " "

        return pc

    def _parse_bound(self, text_val: str, default_val: int) -> int:
        """Parses numerical strings including scientific/power notation like 10^5 or 1e5."""
        try:
            cleaned = text_val.replace(' ', '').replace('+', '')
            if '^' in cleaned:
                base, exp = cleaned.split('^')
                return int(base) ** int(exp)
            if 'e' in cleaned:
                return int(float(cleaned))
            return int(cleaned)
        except Exception:
            return default_val

constraint_extractor = ConstraintExtractor()
