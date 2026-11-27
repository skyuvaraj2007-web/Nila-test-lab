import os
import subprocess
import shutil

SANDBOX_DIR = r"D:\nila testlab\sandbox_tmp"
os.makedirs(SANDBOX_DIR, exist_ok=True)

# Test C with mingw bin in PATH
gcc = r"D:\nila testlab\runtimes\mingw\mingw64\bin\gcc.exe"
mingw_bin = r"D:\nila testlab\runtimes\mingw\mingw64\bin"

env = os.environ.copy()
env["PATH"] = mingw_bin + os.pathsep + env.get("PATH", "")

src = os.path.join(SANDBOX_DIR, "test.c")
exe = os.path.join(SANDBOX_DIR, "test.exe")

with open(src, "w") as f:
    f.write('#include <stdio.h>\nint main() { printf("GCC works in D sandbox!\\n"); return 0; }\n')

print("Compiling C in D:\\nila testlab\\sandbox_tmp...")
c_res = subprocess.run([gcc, src, "-o", exe], capture_output=True, text=True, env=env, cwd=SANDBOX_DIR)
print(f"GCC compile returncode: {c_res.returncode}")
if c_res.stderr:
    print(f"GCC stderr: {c_res.stderr}")

if c_res.returncode == 0:
    r_res = subprocess.run([exe], capture_output=True, text=True, cwd=SANDBOX_DIR)
    print(f"Execution returncode: {r_res.returncode}")
    print(f"Execution stdout: {r_res.stdout.strip()}")

# Test Go with sandbox in D:
go_bin = r"D:\nila testlab\runtimes\go\go\bin\go.exe"
go_src = os.path.join(SANDBOX_DIR, "main.go")
with open(go_src, "w") as f:
    f.write('package main\nimport "fmt"\nfunc main() { fmt.Println("Go works in D sandbox!") }\n')

env["GOCACHE"] = os.path.join(SANDBOX_DIR, "gocache")
env["GOTMPDIR"] = SANDBOX_DIR
print("\nRunning Go in D:\\nila testlab\\sandbox_tmp...")
g_res = subprocess.run([go_bin, "run", "main.go"], capture_output=True, text=True, env=env, cwd=SANDBOX_DIR)
print(f"Go returncode: {g_res.returncode}")
print(f"Go stdout: {g_res.stdout.strip()}")
if g_res.stderr:
    print(f"Go stderr: {g_res.stderr.strip()}")

