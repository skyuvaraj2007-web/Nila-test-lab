import os
import subprocess
import ctypes

gcc = r"D:\mingw64\bin\gcc.exe"
c_src = r"D:\nila_runtimes\test_lib.c"
c_dll = r"D:\nila_runtimes\test_lib.dll"

with open(c_src, "w") as f:
    f.write("""#include <stdio.h>

__declspec(dllexport) int calculate(int a, int b) {
    return (a * b) + 42;
}

__declspec(dllexport) void run_main() {
    printf("Hello from C compiled DLL executed inside Python process!\\n");
}
""")

print("Compiling shared library test_lib.dll...")
res = subprocess.run([gcc, "-shared", "-O2", c_src, "-o", c_dll], capture_output=True, text=True)
print(f"GCC compile returncode: {res.returncode}")
if res.stderr:
    print(f"GCC stderr: {res.stderr}")

if res.returncode == 0:
    print(f"Loading {c_dll} via ctypes...")
    try:
        lib = ctypes.CDLL(c_dll)
        val = lib.calculate(10, 5)
        print(f"SUCCESS! lib.calculate(10, 5) returned: {val}")
        lib.run_main()
    except Exception as e:
        print(f"ctypes load failed: {e}")

