import urllib.request

urls = {
    "Java OpenJDK 21": "https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.13%2B9/OpenJDK21U-jdk_x64_windows_hotspot_21.0.13_9.zip",
    "Java OpenJDK 21 (alt)": "https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.5%2B11/OpenJDK21U-jdk_x64_windows_hotspot_21.0.5_11.zip",
    "C/C++ MinGW (WinLibs)": "https://github.com/brechtsanders/winlibs_mingw/releases/download/16.2.0posix-23.1.3-14.0.0-ucrt-r3/winlibs-x86_64-posix-seh-gcc-16.2.0-mingw-w64ucrt-14.0.0-r3.zip",
    "C/C++ MinGW (w64devkit)": "https://github.com/skeeto/w64devkit/releases/download/v2.1.0/w64devkit-2.1.0.zip",
    "Go 1.22": "https://go.dev/dl/go1.22.6.windows-amd64.zip",
    "PHP 8.3": "https://windows.php.net/downloads/releases/php-8.3.14-Win32-vs16-x64.zip",
    "Dart": "https://storage.googleapis.com/dart-archive/channels/stable/release/latest/sdk/dartsdk-windows-x64-release.zip",
    "Kotlin": "https://github.com/JetBrains/kotlin/releases/download/v2.1.0/kotlin-compiler-2.1.0.zip",
    "Perl Strawberry": "https://github.com/StrawberryPerl/Perl-Dist-Strawberry/releases/download/SP_53822_64bit/strawberry-perl-5.38.2.2-64bit-portable.zip",
}

for name, url in urls.items():
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}, method="HEAD")
        with urllib.request.urlopen(req, timeout=10) as resp:
            content_len = resp.headers.get("content-length")
            mb = f"{int(content_len)/(1024*1024):.1f}MB" if content_len else "unknown size"
            print(f"[OK] {name}: HTTP {resp.status} ({mb}) -> {url}")
    except Exception as e:
        print(f"[FAIL] {name}: {e} -> {url}")

