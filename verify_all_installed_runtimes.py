import os
import sys
import subprocess
import tempfile
import shutil
import time

RUNTIMES_DIR = r"D:\nila testlab\runtimes"
NODE_DIR = r"C:\Program Files\nodejs"
FRONTEND_DIR = r"D:\nila testlab\frontend"

def test_language(lang_id, name, run_func):
    print(f"\n==========================================")
    print(f"Testing {name} ({lang_id})...")
    print(f"==========================================")
    t0 = time.time()
    try:
        success, out = run_func()
        elapsed = time.time() - t0
        if success:
            print(f"[PASS] {name} executed successfully in {elapsed:.2f}s!")
            print(f"Output: {out.strip()[:120]}")
            return True
        else:
            print(f"[FAIL] {name} failed: {out.strip()[:200]}")
            return False
    except Exception as e:
        print(f"[ERROR] {name} exception: {e}")
        return False

# 1. Python
def run_python():
    res = subprocess.run([sys.executable, "-c", "print(f'Python 3 calculation: {2 + 3 * 4}')"], capture_output=True, text=True)
    return res.returncode == 0, res.stdout + res.stderr

# 2. JavaScript
def run_javascript():
    node_exe = os.path.join(NODE_DIR, "node.exe")
    res = subprocess.run([node_exe, "-e", "console.log('JS calculation: ' + (10 * 5 + 2))"], capture_output=True, text=True)
    return res.returncode == 0, res.stdout + res.stderr

# 3. TypeScript
def run_typescript():
    tsx_cli = os.path.join(FRONTEND_DIR, "node_modules", "tsx", "dist", "cli.mjs")
    node_exe = os.path.join(NODE_DIR, "node.exe")
    with tempfile.TemporaryDirectory() as td:
        f = os.path.join(td, "test.ts")
        with open(f, "w") as fp:
            fp.write("const add = (a: number, b: number): number => a + b;\nconsole.log(`TS Result: ${add(15, 27)}`);")
        res = subprocess.run([node_exe, tsx_cli, f], capture_output=True, text=True)
        return res.returncode == 0, res.stdout + res.stderr

# 4. Java
def run_java():
    javac = os.path.join(RUNTIMES_DIR, "java", "jdk-21.0.5+11", "bin", "javac.exe")
    java = os.path.join(RUNTIMES_DIR, "java", "jdk-21.0.5+11", "bin", "java.exe")
    with tempfile.TemporaryDirectory() as td:
        src = os.path.join(td, "Solution.java")
        with open(src, "w") as fp:
            fp.write("""public class Solution {
    public static void main(String[] args) {
        System.out.println("Java OpenJDK 21 Calculation: " + (100 / 4 + 7));
    }
}""")
        c_res = subprocess.run([javac, src], capture_output=True, text=True)
        if c_res.returncode != 0:
            return False, f"javac failed: {c_res.stderr}"
        r_res = subprocess.run([java, "-cp", td, "Solution"], capture_output=True, text=True)
        return r_res.returncode == 0, r_res.stdout + r_res.stderr

# 5. C
def run_c():
    gcc = os.path.join(RUNTIMES_DIR, "mingw", "mingw64", "bin", "gcc.exe")
    with tempfile.TemporaryDirectory() as td:
        src = os.path.join(td, "sol.c")
        exe = os.path.join(td, "sol.exe")
        with open(src, "w") as fp:
            fp.write("""#include <stdio.h>
int main() {
    printf("C MinGW GCC Calculation: %d\\n", 42 * 2);
    return 0;
}""")
        c_res = subprocess.run([gcc, "-O2", src, "-o", exe], capture_output=True, text=True)
        if c_res.returncode != 0:
            return False, f"gcc compile failed: {c_res.stderr}"
        r_res = subprocess.run([exe], capture_output=True, text=True)
        return r_res.returncode == 0, r_res.stdout + r_res.stderr

# 6. C++
def run_cpp():
    gpp = os.path.join(RUNTIMES_DIR, "mingw", "mingw64", "bin", "g++.exe")
    with tempfile.TemporaryDirectory() as td:
        src = os.path.join(td, "sol.cpp")
        exe = os.path.join(td, "sol.exe")
        with open(src, "w") as fp:
            fp.write("""#include <iostream>
#include <vector>
#include <numeric>
int main() {
    std::vector<int> v = {10, 20, 30, 40};
    int s = std::accumulate(v.begin(), v.end(), 0);
    std::cout << "C++ MinGW G++ Vector Sum: " << s << std::endl;
    return 0;
}""")
        c_res = subprocess.run([gpp, "-O2", "-std=c++20", src, "-o", exe], capture_output=True, text=True)
        if c_res.returncode != 0:
            return False, f"g++ compile failed: {c_res.stderr}"
        r_res = subprocess.run([exe], capture_output=True, text=True)
        return r_res.returncode == 0, r_res.stdout + r_res.stderr

# 7. Go
def run_go():
    go_bin = os.path.join(RUNTIMES_DIR, "go", "go", "bin", "go.exe")
    with tempfile.TemporaryDirectory() as td:
        src = os.path.join(td, "main.go")
        with open(src, "w") as fp:
            fp.write("""package main
import "fmt"
func main() {
    fmt.Printf("Go 1.22 Calculation: %d\\n", 7 * 8)
}""")
        env = os.environ.copy()
        env["GOCACHE"] = os.path.join(td, "gocache")
        env["GOTMPDIR"] = td
        res = subprocess.run([go_bin, "run", src], capture_output=True, text=True, env=env)
        return res.returncode == 0, res.stdout + res.stderr

# 8. PHP
def run_php():
    php_bin = os.path.join(RUNTIMES_DIR, "php", "php.exe")
    with tempfile.TemporaryDirectory() as td:
        src = os.path.join(td, "code.php")
        with open(src, "w") as fp:
            fp.write("<?php echo 'PHP 8.3 Calculation: ' . (15 * 6) . PHP_EOL;")
        res = subprocess.run([php_bin, "-f", src], capture_output=True, text=True)
        return res.returncode == 0, res.stdout + res.stderr

# 9. Ruby
def run_ruby():
    ruby_bin = os.path.join(RUNTIMES_DIR, "ruby", "rubyinstaller-3.3.6-1-x64", "bin", "ruby.exe")
    with tempfile.TemporaryDirectory() as td:
        src = os.path.join(td, "code.rb")
        with open(src, "w") as fp:
            fp.write("puts 'Ruby 3.3 Calculation: ' + [1, 2, 3, 4, 5].sum.to_s")
        res = subprocess.run([ruby_bin, src], capture_output=True, text=True)
        return res.returncode == 0, res.stdout + res.stderr

# 10. Scala
def run_scala():
    scala_bin = os.path.join(RUNTIMES_DIR, "scala", "scala-cli.exe")
    with tempfile.TemporaryDirectory() as td:
        src = os.path.join(td, "Hello.scala")
        with open(src, "w") as fp:
            fp.write("""object Hello {
  def main(args: Array[String]): Unit = {
    println(s"Scala 3 Calculation: ${List(10, 20, 30).sum}")
  }
}""")
        res = subprocess.run([scala_bin, "run", src, "--suppress-experimental-feature-warning"], capture_output=True, text=True, timeout=25)
        return res.returncode == 0, res.stdout + res.stderr

# 11. SQL
def run_sql():
    import sqlite3
    conn = sqlite3.connect(":memory:")
    cursor = conn.cursor()
    cursor.execute("CREATE TABLE numbers (id INT, val REAL);")
    cursor.executemany("INSERT INTO numbers VALUES (?, ?);", [(1, 1.0), (2, 12.0), (3, -5.0), (4, -6.0), (5, 50.0), (6, 3.0)])
    cursor.execute("SELECT AVG(val) FROM numbers WHERE id BETWEEN 1 AND 4;")
    row = cursor.fetchone()
    conn.close()
    return True, f"SQL Calculation (Sliding Window Avg): {row[0]:.5f}"

if __name__ == "__main__":
    tests = [
        ("python", "Python 3", run_python),
        ("javascript", "JavaScript", run_javascript),
        ("typescript", "TypeScript", run_typescript),
        ("java", "Java OpenJDK 21", run_java),
        ("c", "C (MinGW GCC)", run_c),
        ("cpp", "C++ (MinGW G++)", run_cpp),
        ("go", "Go 1.22", run_go),
        ("php", "PHP 8.3", run_php),
        ("ruby", "Ruby 3.3", run_ruby),
        ("scala", "Scala (Scala CLI)", run_scala),
        ("sql", "SQL Engine", run_sql),
    ]

    passed = 0
    total = len(tests)
    for lang_id, name, fn in tests:
        if test_language(lang_id, name, fn):
            passed += 1

    print(f"\n==========================================")
    print(f"VERIFICATION SUMMARY: {passed}/{total} LANGUAGES PASSED")
    print(f"==========================================")

