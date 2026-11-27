import os
import shutil

tools = [
    "python", "node", "npm", "tsc", "tsx", "javac", "java", "gcc", "g++",
    "clang", "clang++", "go", "php", "rustc", "cargo", "dotnet", "kotlinc",
    "swift", "ruby", "dart", "R", "Rscript", "psql", "sqlite3", "scala",
    "perl"
]

print("=== CHECKING SYSTEM PATH ===")
for tool in tools:
    path = shutil.which(tool)
    if path:
        print(f"FOUND in PATH: {tool:10s} -> {path}")

common_dirs = [
    r"C:\Program Files",
    r"C:\Program Files (x86)",
    r"C:\Users\Yuvaraj\AppData\Local\Programs",
    r"C:\Users\Yuvaraj\.dotnet",
    r"C:\Users\Yuvaraj\.cargo\bin",
    r"C:\Users\Yuvaraj\.rustup",
    r"C:\ProgramData\chocolatey\bin",
    r"C:\tools",
    r"C:\Ruby",
    r"C:\Go",
    r"C:\R",
]

print("\n=== SCANNING COMMON DIRECTORIES ===")
for base in common_dirs:
    if os.path.exists(base):
        try:
            for item in os.listdir(base):
                sub = os.path.join(base, item)
                item_lower = item.lower()
                for t in ["dotnet", "rust", "cargo", "ruby", "perl", "dart", "kotlin", "scala", "swift", "php", "mingw", "java", "jdk", "r"]:
                    if t in item_lower:
                        print(f"Candidate found: {sub}")
        except Exception as e:
            pass

