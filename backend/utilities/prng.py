from typing import Sequence, Any

class SeededPRNG:
    """
    Deterministic Linear Congruential Generator.
    Ensures identical pseudo-random sequences for identical seeds across runs.
    """
    def __init__(self, seed_str: str = "0x7E3F1A"):
        try:
            self.seed = int(seed_str, 16) if str(seed_str).startswith("0x") else int(seed_str)
        except Exception:
            self.seed = 0x7E3F1A
        self.current = self.seed

    def next_float(self) -> float:
        # Numerical Recipes constants: m = 2^32, a = 1664525, c = 1013904223
        self.current = (1664525 * self.current + 1013904223) % 4294967296
        return self.current / 4294967296.0

    def random(self) -> float:
        return self.next_float()

    def randint(self, min_val: int, max_val: int) -> int:
        span = max_val - min_val + 1
        return min_val + int(self.next_float() * span)

    def choice(self, seq: Sequence[Any]) -> Any:
        if not seq:
            return None
        idx = self.randint(0, len(seq) - 1)
        return seq[idx]
