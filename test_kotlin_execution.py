import os
import subprocess
import tempfile

JAVA_BIN = r"D:\nila testlab\runtimes\java\jdk-21.0.5+11\bin\java.exe"
KOTLIN_DIR = r"D:\nila testlab\runtimes\kotlin\kotlinc"
KOTLIN_PRELOADER = os.path.join(KOTLIN_DIR, "lib", "kotlin-preloader.jar")
KOTLIN_COMPILER = os.path.join(KOTLIN_DIR, "lib", "kotlin-compiler.jar")
KOTLIN_STDLIB = os.path.join(KOTLIN_DIR, "lib", "kotlin-stdlib.jar")

def test_kotlin():
    with tempfile.TemporaryDirectory() as td:
        kt_file = os.path.join(td, "Solution.kt")
        with open(kt_file, "w") as f:
            f.write("""fun main() {
    val a = 15
    val b = 27
    println("Kotlin JVM Execution Success: " + (a + b))
}
""")

        print("Compiling Kotlin to JVM bytecode in temporary directory...")
        compile_cmd = [
            JAVA_BIN,
            "-cp", KOTLIN_PRELOADER,
            "org.jetbrains.kotlin.preloading.Preloader",
            "-cp", KOTLIN_COMPILER,
            "org.jetbrains.kotlin.cli.jvm.K2JVMCompiler",
            kt_file,
            "-d", td,
            "-include-runtime"
        ]
        
        c_res = subprocess.run(compile_cmd, capture_output=True, text=True, timeout=20)
        print(f"Compile returncode: {c_res.returncode}")
        if c_res.stderr:
            print(f"Compile stderr: {c_res.stderr}")
        if c_res.stdout:
            print(f"Compile stdout: {c_res.stdout}")

        if c_res.returncode == 0:
            print("Executing Kotlin compiled class via java.exe...")
            run_cmd = [
                JAVA_BIN,
                "-cp", f"{td};{KOTLIN_STDLIB}",
                "SolutionKt"
            ]
            r_res = subprocess.run(run_cmd, capture_output=True, text=True, timeout=10)
            print(f"Run returncode: {r_res.returncode}")
            print(f"Run stdout: {r_res.stdout.strip()}")
            if r_res.stderr:
                print(f"Run stderr: {r_res.stderr.strip()}")
            return r_res.returncode == 0
        return False

if __name__ == "__main__":
    success = test_kotlin()
    print(f"Overall Kotlin result: {'PASS' if success else 'FAIL'}")

