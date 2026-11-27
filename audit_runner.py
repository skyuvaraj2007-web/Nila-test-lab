import os
import sys
import json
import urllib.request
import urllib.error

print("=== NILA TESTLAB AUDIT RUNNER ===")
print("Python version:", sys.version)

chrome_candidates = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    os.path.expandvars(r"%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe")
]
found_chrome = [p for p in chrome_candidates if os.path.exists(p)]
print("Found Chrome installations:", found_chrome)

