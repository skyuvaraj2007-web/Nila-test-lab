import os
import subprocess

RUNTIMES_DIR = r"D:\nila testlab\runtimes"
os.makedirs(RUNTIMES_DIR, exist_ok=True)

def install_rust():
    name = "Rust 1.83"
    folder = "rust"
    url = "https://static.rust-lang.org/dist/rustc-1.83.0-x86_64-pc-windows-gnu.tar.gz"
    dest_dir = os.path.join(RUNTIMES_DIR, folder)
    os.makedirs(dest_dir, exist_ok=True)

    archive = os.path.join(RUNTIMES_DIR, "rust.tar.gz")
    print(f"[{name}] Downloading {url}...")
    subprocess.run(["curl.exe", "-L", "--ssl-no-revoke", "--fail", "--progress-bar", "-o", archive, url], check=True)
    
    print(f"[{name}] Extracting {archive} to {dest_dir}...")
    subprocess.run(["tar.exe", "-xf", archive, "-C", dest_dir], check=True)
    if os.path.exists(archive):
        os.remove(archive)
    print(f"[{name}] Installed successfully!")

if __name__ == "__main__":
    install_rust()

