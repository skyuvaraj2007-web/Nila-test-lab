import os
import subprocess
import sys
import shutil

ROOT_DIR = r"D:\nila testlab"
RUNTIMES_DIR = os.path.join(ROOT_DIR, "runtimes")
os.makedirs(RUNTIMES_DIR, exist_ok=True)

def install_runtime(name, url, target_dir, test_cmd):
    dest_path = os.path.join(RUNTIMES_DIR, target_dir)
    print(f"\n==========================================")
    print(f"Installing {name}...")
    print(f"Target directory: {dest_path}")
    print(f"Source URL: {url}")
    print(f"==========================================")

    zip_file = os.path.join(RUNTIMES_DIR, f"{target_dir}.zip")
    
    # 1. Download using curl.exe
    if not os.path.exists(zip_file) and not os.path.exists(dest_path):
        print(f"[{name}] Downloading archive...")
        cmd = ["curl.exe", "-L", "--progress-bar", "-o", zip_file, url]
        res = subprocess.run(cmd)
        if res.returncode != 0:
            print(f"[{name}] Download failed with code {res.returncode}")
            return False
        print(f"[{name}] Download complete ({os.path.getsize(zip_file) // (1024*1024)} MB).")

    # 2. Extract using tar.exe or zipfile
    if not os.path.exists(dest_path) or not any(os.scandir(dest_path)):
        os.makedirs(dest_path, exist_ok=True)
        print(f"[{name}] Extracting...")
        res = subprocess.run(["tar.exe", "-xf", zip_file, "-C", dest_path])
        if res.returncode != 0:
            print(f"[{name}] tar extraction failed, trying python zipfile...")
            import zipfile
            with zipfile.ZipFile(zip_file, 'r') as z:
                z.extractall(dest_path)
        print(f"[{name}] Extracted successfully.")
        if os.path.exists(zip_file):
            try:
                os.remove(zip_file)
            except:
                pass

    # 3. Test execution
    print(f"[{name}] Testing executable...")
    try:
        # Search for the executable
        full_cmd = []
        for part in test_cmd:
            if part.startswith("$DIR/"):
                sub_rel = part.replace("$DIR/", "").replace("/", "\\")
                full_cmd.append(os.path.join(dest_path, sub_rel))
            else:
                full_cmd.append(part)
        
        print(f"Running: {' '.join(full_cmd)}")
        res = subprocess.run(full_cmd, capture_output=True, text=True, timeout=15)
        out = (res.stdout + res.stderr).strip()
        print(f"[{name}] Output: {out[:200]}")
        print(f"[{name}] SUCCESS!")
        return True
    except Exception as e:
        print(f"[{name}] Execution test failed: {e}")
        return False

if __name__ == "__main__":
    install_runtime(
        "PHP 8.3",
        "https://downloads.php.net/~windows/releases/php-8.3.14-Win32-vs16-x64.zip",
        "php",
        ["$DIR/php.exe", "-v"]
    )

