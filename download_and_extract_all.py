import os
import subprocess
import sys
import shutil
import time

RUNTIMES_DIR = r"D:\nila testlab\runtimes"
os.makedirs(RUNTIMES_DIR, exist_ok=True)

INSTALL_TARGETS = [
    {
        "name": "PHP 8.3",
        "url": "https://windows.php.net/downloads/releases/archives/php-8.3.14-Win32-vs16-x64.zip",
        "folder": "php",
        "check_file": "php.exe"
    },
    {
        "name": "Scala CLI",
        "url": "https://github.com/VirtusLab/scala-cli/releases/download/v1.19.0/scala-cli-x86_64-pc-win32.zip",
        "folder": "scala",
        "check_file": "scala-cli.exe"
    },
    {
        "name": "Kotlin Compiler",
        "url": "https://github.com/JetBrains/kotlin/releases/download/v2.1.0/kotlin-compiler-2.1.0.zip",
        "folder": "kotlin",
        "check_file": "kotlinc/bin/kotlinc.bat"
    },
    {
        "name": "Java OpenJDK 21",
        "url": "https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.5%2B11/OpenJDK21U-jdk_x64_windows_hotspot_21.0.5_11.zip",
        "folder": "java",
        "check_file": "jdk-21.0.5+11/bin/javac.exe"
    },
    {
        "name": "Go 1.22",
        "url": "https://go.dev/dl/go1.22.6.windows-amd64.zip",
        "folder": "go",
        "check_file": "go/bin/go.exe"
    },
    {
        "name": "Dart SDK",
        "url": "https://storage.googleapis.com/dart-archive/channels/stable/release/latest/sdk/dartsdk-windows-x64-release.zip",
        "folder": "dart",
        "check_file": "dart-sdk/bin/dart.exe"
    },
    {
        "name": "Strawberry Perl",
        "url": "https://github.com/StrawberryPerl/Perl-Dist-Strawberry/releases/download/SP_54231_64bit/strawberry-perl-5.42.3.1-64bit-portable.zip",
        "folder": "perl",
        "check_file": "perl/bin/perl.exe"
    },
    {
        "name": ".NET 8 SDK",
        "url": "https://builds.dotnet.microsoft.com/dotnet/Sdk/8.0.404/dotnet-sdk-8.0.404-win-x64.zip",
        "folder": "dotnet",
        "check_file": "dotnet.exe"
    },
    {
        "name": "C/C++ MinGW (WinLibs)",
        "url": "https://github.com/brechtsanders/winlibs_mingw/releases/download/16.2.0posix-23.1.3-14.0.0-ucrt-r3/winlibs-x86_64-posix-seh-gcc-16.2.0-mingw-w64ucrt-14.0.0-r3.zip",
        "folder": "mingw",
        "check_file": "mingw64/bin/gcc.exe"
    }
]

def find_file_recursive(base_dir, target_name):
    target_lower = target_name.lower().replace("/", "\\")
    for root, dirs, files in os.walk(base_dir):
        for f in files:
            full = os.path.join(root, f)
            if full.lower().endswith(target_lower) or f.lower() == os.path.basename(target_lower):
                return full
    return None

def install_item(target):
    name = target["name"]
    folder = target["folder"]
    url = target["url"]
    check_sub = target["check_file"]
    dest_dir = os.path.join(RUNTIMES_DIR, folder)
    os.makedirs(dest_dir, exist_ok=True)

    # Check if already installed
    existing = find_file_recursive(dest_dir, check_sub)
    if existing and os.path.exists(existing):
        print(f"[{name}] ALREADY INSTALLED at: {existing}")
        return True

    zip_path = os.path.join(RUNTIMES_DIR, f"{folder}_download.zip")
    print(f"\n==========================================")
    print(f"[{name}] Starting download from: {url}")
    print(f"==========================================")
    
    t0 = time.time()
    # Download with curl
    cmd = ["curl.exe", "-L", "--ssl-no-revoke", "--fail", "--progress-bar", "-o", zip_path, url]
    res = subprocess.run(cmd)
    if res.returncode != 0:
        print(f"[{name}] Download FAILED (code {res.returncode})")
        if os.path.exists(zip_path):
            try: os.remove(zip_path)
            except: pass
        return False

    size_mb = os.path.getsize(zip_path) / (1024 * 1024)
    print(f"[{name}] Downloaded {size_mb:.1f} MB in {time.time()-t0:.1f}s. Extracting to {dest_dir}...")

    # Extract
    t1 = time.time()
    tar_res = subprocess.run(["tar.exe", "-xf", zip_path, "-C", dest_dir])
    if tar_res.returncode != 0:
        print(f"[{name}] tar extraction returned {tar_res.returncode}, falling back to python zipfile...")
        import zipfile
        with zipfile.ZipFile(zip_path, 'r') as zf:
            zf.extractall(dest_dir)
    print(f"[{name}] Extracted in {time.time()-t1:.1f}s.")

    # Clean zip
    if os.path.exists(zip_path):
        try: os.remove(zip_path)
        except: pass

    # Verify
    found = find_file_recursive(dest_dir, check_sub)
    if found and os.path.exists(found):
        print(f"[{name}] VERIFIED: found {found}")
        return True
    else:
        print(f"[{name}] WARNING: Could not find {check_sub} in {dest_dir}")
        return False

if __name__ == "__main__":
    which = sys.argv[1] if len(sys.argv) > 1 else "all"
    for target in INSTALL_TARGETS:
        if which == "all" or which == target["folder"]:
            try:
                install_item(target)
            except Exception as e:
                print(f"[{target['name']}] Error during install: {e}")
