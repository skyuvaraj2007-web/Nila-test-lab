import os
import subprocess
import time

RUNTIMES_DIR = r"D:\nila testlab\runtimes"
os.makedirs(RUNTIMES_DIR, exist_ok=True)

def install_ruby():
    name = "Ruby 3.3"
    folder = "ruby"
    url = "https://github.com/oneclick/rubyinstaller2/releases/download/RubyInstaller-3.3.6-1/rubyinstaller-3.3.6-1-x64.7z"
    dest_dir = os.path.join(RUNTIMES_DIR, folder)
    os.makedirs(dest_dir, exist_ok=True)

    archive = os.path.join(RUNTIMES_DIR, "ruby.7z")
    print(f"[{name}] Downloading {url}...")
    subprocess.run(["curl.exe", "-L", "--ssl-no-revoke", "--fail", "--progress-bar", "-o", archive, url], check=True)
    
    print(f"[{name}] Extracting {archive} to {dest_dir}...")
    subprocess.run(["tar.exe", "-xf", archive, "-C", dest_dir], check=True)
    if os.path.exists(archive):
        os.remove(archive)
    print(f"[{name}] Installed successfully!")

if __name__ == "__main__":
    install_ruby()

