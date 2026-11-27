import os
import sys
import shutil
import subprocess
from typing import List, Dict, Optional, Any
from ..models.schemas import LanguageOption

class LanguageRegistry:
    """
    Extensible programming language registry for Nila TestLab.
    Configured for the EXACT 7 canonical languages:
      1. Python
      2. JavaScript
      3. TypeScript
      4. SQL
      5. C
      6. C++
      7. Java
    """
    def __init__(self):
        self._workspace_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        self._status_cache: Dict[str, Dict[str, Any]] = {}
        self._languages: Dict[str, LanguageOption] = {}
        self._init_languages()
        self.detect_all_runtimes()

    def _init_languages(self):
        self._languages = {
            "python": LanguageOption(
                id="python",
                name="Python 3",
                version="3.12 (Pyodide WASM)",
                extension="py",
                default_template="""def find_max_average(nums: list[int], k: int) -> float:
    \"\"\"Finds maximum contiguous subarray mean of length k.\"\"\"
    if not nums or k <= 0 or k > len(nums):
        return 0.0
    curr_sum = sum(nums[:k])
    max_sum = curr_sum
    for i in range(k, len(nums)):
        curr_sum += nums[i] - nums[i - k]
        if curr_sum > max_sum:
            max_sum = curr_sum
    return max_sum / k

if __name__ == '__main__':
    import sys, re
    raw = sys.stdin.read().strip()
    nums = []
    k = 1

    nums_match = re.search(r'nums\\s*=\\s*\\[(.*?)\\]', raw)
    k_match = re.search(r'k\\s*=\\s*(-?\\d+)', raw)

    if nums_match and k_match:
        content = nums_match.group(1).strip()
        if content:
            nums = [int(x.strip()) for x in content.split(',') if x.strip()]
        k = int(k_match.group(1))
    elif raw:
        parts = raw.replace(',', ' ').replace('[', ' ').replace(']', ' ').split()
        ints = [int(p) for p in parts if re.match(r'^-?\\d+$', p)]
        if len(ints) >= 2:
            k = ints[-1]
            nums = ints[:-1]

    if k > 0 and len(nums) >= k:
        print(f"{find_max_average(nums, k):.5f}")
    elif raw:
        print("Invalid Input")
    else:
        print(f"{find_max_average([1, 12, -5, -6, 50, 3], 4):.5f}")
"""
            ),
            "javascript": LanguageOption(
                id="javascript",
                name="JavaScript",
                version="ES2024 (Browser Native)",
                extension="js",
                default_template="""function findMaxAverage(nums, k) {
    let sum = 0;
    for (let i = 0; i < k; i++) sum += nums[i];
    let maxSum = sum;
    for (let i = k; i < nums.length; i++) {
        sum += nums[i] - nums[i - k];
        if (sum > maxSum) maxSum = sum;
    }
    return (maxSum / k).toFixed(5);
}

const inputData = typeof stdin !== 'undefined' && stdin ? stdin.trim().split(/\\s+/) : [];
if (inputData.length >= 2) {
    const k = parseInt(inputData[inputData.length - 1], 10);
    const nums = inputData.slice(0, -1).map(Number);
    console.log(findMaxAverage(nums, k));
} else {
    console.log(findMaxAverage([1, 12, -5, -6, 50, 3], 4));
}
"""
            ),
            "typescript": LanguageOption(
                id="typescript",
                name="TypeScript",
                version="5.x (Sucrase + Worker)",
                extension="ts",
                default_template="""function findMaxAverage(nums: number[], k: number): string {
    let sum = 0;
    for (let i = 0; i < k; i++) sum += nums[i];
    let maxSum = sum;
    for (let i = k; i < nums.length; i++) {
        sum += nums[i] - nums[i - k];
        if (sum > maxSum) maxSum = sum;
    }
    return (maxSum / k).toFixed(5);
}

const inputData = typeof stdin !== 'undefined' && stdin ? stdin.trim().split(/\\s+/) : [];
if (inputData.length >= 2) {
    const k = parseInt(inputData[inputData.length - 1], 10);
    const nums = inputData.slice(0, -1).map(Number);
    console.log(findMaxAverage(nums, k));
} else {
    console.log(findMaxAverage([1, 12, -5, -6, 50, 3], 4));
}
"""
            ),
            "c": LanguageOption(
                id="c",
                name="C",
                version="Clang 22 (YoWASP WASM)",
                extension="c",
                default_template="""#include <stdio.h>

// Computes maximum contiguous subarray average of length k
double find_max_average(int nums[], int n, int k) {
    if (n < k || k <= 0) return 0.0;
    double sum = 0.0;
    for (int i = 0; i < k; i++) sum += nums[i];
    double max_sum = sum;
    for (int i = k; i < n; i++) {
        sum += nums[i] - nums[i - k];
        if (sum > max_sum) max_sum = sum;
    }
    return max_sum / k;
}

int main() {
    int a, b;
    if (scanf("%d %d", &a, &b) == 2) {
        printf("%d\\n", a + b);
        return 0;
    }
    int default_nums[] = {1, 12, -5, -6, 50, 3};
    printf("%.5f\\n", find_max_average(default_nums, 6, 4));
    return 0;
}
"""
            ),
            "cpp": LanguageOption(
                id="cpp",
                name="C++",
                version="Clang++ 22 (YoWASP WASM)",
                extension="cpp",
                default_template="""#include <iostream>
#include <vector>
#include <numeric>
#include <iomanip>

using namespace std;

// Computes maximum contiguous subarray average of length k
double findMaxAverage(const vector<int>& nums, int k) {
    if (nums.size() < (size_t)k || k <= 0) return 0.0;
    double sum = 0.0;
    for (int i = 0; i < k; ++i) sum += nums[i];
    double maxSum = sum;
    for (size_t i = k; i < nums.size(); ++i) {
        sum += nums[i] - nums[i - k];
        if (sum > maxSum) maxSum = sum;
    }
    return maxSum / k;
}

int main() {
    int a, b;
    if (cin >> a >> b) {
        cout << a + b << endl;
        return 0;
    }
    vector<int> default_nums = {1, 12, -5, -6, 50, 3};
    cout << fixed << setprecision(5) << findMaxAverage(default_nums, 4) << endl;
    return 0;
}
"""
            ),
            "java": LanguageOption(
                id="java",
                name="Java",
                version="Java 25 (OpenJDK Javac WASM)",
                extension="java",
                default_template="""import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int a = sc.nextInt();
            int b = sc.nextInt();
            System.out.println(a + b);
        } else {
            System.out.println("No input provided");
        }
        sc.close();
    }
}
"""
            )
        }

    def detect_all_runtimes(self):
        """
        Configures runtime availability based on client-side WebAssembly and browser runtimes.
        Per security requirements, host subprocess execution is disabled and browser WASM is primary.
        """
        # 1. Python (Pyodide WebAssembly)
        self._set_status(
            "python",
            is_available=True,
            path="browser:pyodide",
            version="3.12 (Pyodide WASM)",
            guide="Genuine CPython compiled to WebAssembly running client-side in the browser."
        )

        # 2. JavaScript (Browser Native Web Worker)
        self._set_status(
            "javascript",
            is_available=True,
            path="browser:worker",
            version="ES2024 (Browser Native)",
            guide="Native browser JavaScript engine isolated inside a dedicated Web Worker."
        )

        # 3. TypeScript (Client AST Transpiler + Worker)
        self._set_status(
            "typescript",
            is_available=True,
            path="browser:sucrase-worker",
            version="5.x (Sucrase + Worker)",
            guide="Client-side AST transpilation to JavaScript, executed in an isolated Web Worker."
        )

        # 4. C (Clang WebAssembly + WASI)
        self._set_status(
            "c",
            is_available=True,
            path="browser:clang-wasi",
            version="Clang 22 (YoWASP WASM)",
            guide="Genuine LLVM/Clang compiler running client-side via WebAssembly and WASI."
        )

        # 6. C++ (Clang++ WebAssembly + WASI)
        self._set_status(
            "cpp",
            is_available=True,
            path="browser:clang-wasi",
            version="Clang++ 22 (YoWASP WASM)",
            guide="Genuine LLVM/Clang++ compiler running client-side via WebAssembly and WASI."
        )

        # 7. Java (TeaVM + OpenJDK Javac WebAssembly)
        self._set_status(
            "java",
            is_available=True,
            path="browser:java-wasm",
            version="Java 25 (OpenJDK Javac WASM)",
            guide="Genuine OpenJDK javac compiler and JVM runtime running client-side via WebAssembly."
        )

    def _set_status(self, lang_id: str, is_available: bool, path: Optional[str], version: Optional[str], guide: Optional[str]):
        if lang_id in self._languages:
            opt = self._languages[lang_id]
            opt.status = "AVAILABLE" if is_available else "NOT AVAILABLE"
            opt.compiler_path = path
            opt.compiler_version = version
            opt.install_guide = guide

    def get_all(self) -> List[LanguageOption]:
        return list(self._languages.values())

    def get_by_id(self, lang_id: str) -> Optional[LanguageOption]:
        clean_id = (lang_id or "python").lower().strip()
        return self._languages.get(clean_id, self._languages["python"])

language_registry = LanguageRegistry()
