import os
import sys
import time
import signal
import socket
import urllib.request
import subprocess
from pathlib import Path

def test_startup():
    print("=== TESTING NILA TESTLAB AI ONE-COMMAND STARTUP (app.py) ===")
    
    python_exe = sys.executable
    app_py = Path(__file__).resolve().parent / "app.py"
    
    # Run app.py with --no-browser flag for headless test environment
    proc = subprocess.Popen(
        [python_exe, str(app_py), "--no-browser"],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
        encoding="utf-8",
        errors="replace"
    )
    
    captured_lines = []
    ready_backend = False
    ready_frontend = False
    app_running = False
    
    start_time = time.time()
    try:
        # Read lines until ready or timeout
        while time.time() - start_time < 30:
            line = proc.stdout.readline()
            if not line:
                if proc.poll() is not None:
                    break
                time.sleep(0.1)
                continue
                
            stripped = line.rstrip()
            captured_lines.append(stripped)
            print(f"  [APP] {stripped}")
            
            if "[READY] Backend: http://127.0.0.1:8000" in stripped:
                ready_backend = True
            if "[READY] Frontend: http://localhost:5173" in stripped:
                ready_frontend = True
            if "NILA TESTLAB AI IS RUNNING!" in stripped:
                app_running = True
                break
                
        assert ready_backend, "Backend ready indicator not found in output"
        assert ready_frontend, "Frontend ready indicator not found in output"
        assert app_running, "NILA TESTLAB AI IS RUNNING! indicator not found in output"
        print("✓ Terminal banner & readiness checks PASSED!")
        
        # Test HTTP connectivity
        print("Testing HTTP endpoints...")
        with urllib.request.urlopen("http://127.0.0.1:8000/api/health", timeout=3) as resp:
            assert resp.status == 200
            print("✓ Backend /api/health returned HTTP 200")
            
        with urllib.request.urlopen("http://127.0.0.1:5173/", timeout=3) as resp:
            assert resp.status == 200
            print("✓ Frontend http://127.0.0.1:5173/ returned HTTP 200")
            
        # Give servers a moment and check log output
        time.sleep(2)
        
    finally:
        print("\nSending termination signal to app.py launcher (Simulating CTRL+C)...")
        if sys.platform == "win32":
            subprocess.run(["taskkill", "/F", "/T", "/PID", str(proc.pid)], capture_output=True)
        else:
            proc.send_signal(signal.SIGINT)
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()
                
        time.sleep(1.5)
        
        # Verify ports 8000 and 5173 are free
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s8000:
            s8000.settimeout(0.5)
            p8000_free = (s8000.connect_ex(("127.0.0.1", 8000)) != 0)
            
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s5173:
            s5173.settimeout(0.5)
            p5173_free = (s5173.connect_ex(("127.0.0.1", 5173)) != 0)
            
        print(f"Port 8000 free after shutdown: {p8000_free}")
        print(f"Port 5173 free after shutdown: {p5173_free}")
        assert p8000_free, "Port 8000 was not released after shutdown"
        assert p5173_free, "Port 5173 was not released after shutdown"
        print("✓ Port release check PASSED!")
        
    print("\nALL STARTUP LAUNCHER TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    test_startup()
