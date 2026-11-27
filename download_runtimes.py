import os
import sys
import urllib.request
import zipfile
import shutil

RUNTIMES_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "runtimes")
os.makedirs(RUNTIMES_DIR, exist_ok=True)

def download_and_extract(name, url, target_subdir, check_bin_relpath):
    dest_dir = os.path.join(RUNTIMES_DIR, target_subdir)
    check_path = os.path.join(dest_dir, check_bin_relpath)
    if os.path.exists(check_path):
        print(f"[{name}] Already installed at: {check_path}")
        return True

    zip_path = os.path.join(RUNTIMES_DIR, f"{target_subdir}.zip")
    print(f"[{name}] Downloading from {url}...")
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Nila-TestLab-Installer/1.0"})
        with urllib.request.urlopen(req, timeout=120) as resp, open(zip_path, "wb") as out:
            total_size = int(resp.headers.get("content-length", 0))
            downloaded = 0
            while True:
                chunk = resp.read(1024 * 512)
                if not chunk:
                    break
                out.write(chunk)
                downloaded += len(chunk)
                if total_size > 0:
                    pct = (downloaded / total_size) * 100
                    sys.stdout.write(f"\r[{name}] Downloading: {pct:.1f}% ({downloaded // (1024*1024)}MB / {total_size // (1024*1024)}MB)")
                    sys.stdout.flush()
        print(f"\n[{name}] Extracting to {dest_dir}...")
        os.makedirs(dest_dir, exist_ok=True)
        with zipfile.ZipFile(zip_path, 'r') as zip_ref:
            zip_ref.extractall(dest_dir)
        if os.path.exists(zip_path):
            os.remove(zip_path)

        # Check if extracted inside a nested subfolder (e.g. jdk-21.0.6+7)
        # Find the check_bin_relpath anywhere in dest_dir
        for root, dirs, files in os.walk(dest_dir):
            for f in files:
                if f.lower() == os.path.basename(check_bin_relpath).lower():
                    print(f"[{name}] Found executable: {os.path.join(root, f)}")
        print(f"[{name}] Successfully installed!")
        return True
    except Exception as e:
        print(f"\n[{name}] Installation failed: {e}")
        if os.path.exists(zip_path):
            try: os.remove(zip_path)
            except: pass
        return False

if __name__ == "__main__":
    target = sys.argv[1] if len(sys.argv) > 1 else "all"
    
    # 1. Java OpenJDK 21
    if target in ["all", "java"]:
        download_and_extract(
            "Java OpenJDK 21",
            "https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.6%2B7/OpenJDK21U-jdk_x64_windows_hotspot_21.0.6_7.zip",
            "java",
            "bin/javac.exe"
        )

    # 2. C/C++ GCC/G++ (w64devkit standalone MinGW)
    if target in ["all", "mingw"]:
        download_and_extract(
            "C/C++ MinGW (GCC/G++)",
            "https://github.com/skeeto/w64devkit/releases/download/v2.0.0/w64devkit-1.20.0.zip",
            "mingw",
            "w64devkit/bin/gcc.exe"
        )

    # 3. Go
    if target in ["all", "go"]:
        download_and_extract(
            "Go 1.22",
            "https://go.dev/dl/go1.22.4.windows-amd64.zip",
            "go",
            "go/bin/go.exe"
        )

    # 4. PHP
    if target in ["all", "php"]:
        download_and_extract(
            "PHP 8.3 CLI",
            "https://windows.php.net/downloads/releases/php-8.3.14-Win32-vs16-x64.zip",
            "php",
            "php.exe"
        )

