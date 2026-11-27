import urllib.request
import json

def check_url(name, url):
    try:
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
                "Range": "bytes=0-100"
            }
        )
        with urllib.request.urlopen(req, timeout=8) as resp:
            print(f"[OK] {name}: HTTP {resp.status}, final_url: {resp.url[:80]}...")
            return True
    except Exception as e:
        print(f"[FAIL] {name}: {e}")
        return False

# Test w64devkit
check_url("w64devkit 2.0.0", "https://github.com/skeeto/w64devkit/releases/download/v2.0.0/w64devkit-2.0.0.zip")
# Test Temurin Java
check_url("Adoptium Temurin 21", "https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.5%2B11/OpenJDK21U-jdk_x64_windows_hotspot_21.0.5_11.zip")
# Test Go
check_url("Go 1.22.6", "https://go.dev/dl/go1.22.6.windows-amd64.zip")
# Test PHP
check_url("PHP 8.3", "https://windows.php.net/downloads/releases/php-8.3.14-Win32-vs16-x64.zip")
# Test Dart
check_url("Dart SDK", "https://storage.googleapis.com/dart-archive/channels/stable/release/latest/sdk/dartsdk-windows-x64-release.zip")
# Test Kotlin
check_url("Kotlin compiler", "https://github.com/JetBrains/kotlin/releases/download/v2.1.0/kotlin-compiler-2.1.0.zip")

