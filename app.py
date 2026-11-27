"""
Nila TestLab AI — One-Command Application Launcher

Runs the entire Nila TestLab AI application using:
    python app.py

Features:
- Starts FastAPI backend (port 8000) and Vite frontend (port 5173).
- Safe Port Management: Reuses existing healthy Nila TestLab processes.
- Gracefully restarts stale / hung Nila TestLab processes.
- Protects unrelated third-party processes from being terminated.
- Waits until both services respond with HTTP 200.
- Automatically opens http://localhost:5173 in the default web browser.
- Displays combined backend and frontend logs in the terminal.
- Gracefully terminates only launcher-managed child process trees on CTRL+C.
"""

import os
import sys
import time
import json
import socket
import shutil
import signal
import queue
import threading
import subprocess
import webbrowser
import urllib.request
from pathlib import Path

# Ensure unbuffered line streaming for stdout and stderr
if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(line_buffering=True)
    except Exception:
        pass
if hasattr(sys.stderr, "reconfigure"):
    try:
        sys.stderr.reconfigure(line_buffering=True)
    except Exception:
        pass

# Base directories
ROOT_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = ROOT_DIR / "frontend"

if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

# Preserve backwards compatibility for external imports (e.g. `from app import app`)
try:
    from backend.main import app
except Exception:
    pass


def is_port_in_use(port: int, host: str = "127.0.0.1") -> bool:
    """Check whether a local network port is already bound."""
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.5)
        return s.connect_ex((host, port)) == 0


def get_pids_for_port(port: int) -> list[int]:
    """Return all PIDs listening on the specified TCP port."""
    pids = []
    if sys.platform == "win32":
        try:
            output = subprocess.check_output(
                ["netstat", "-ano", "-p", "tcp"],
                text=True,
                stderr=subprocess.DEVNULL
            )
            target_suffix = f":{port}"
            for line in output.splitlines():
                parts = line.strip().split()
                if len(parts) >= 5 and parts[0].upper() == "TCP" and parts[3].upper() == "LISTENING":
                    local_addr = parts[1]
                    if local_addr.endswith(target_suffix):
                        try:
                            pid = int(parts[4])
                            if pid > 0 and pid not in pids:
                                pids.append(pid)
                        except ValueError:
                            pass
        except Exception:
            pass
    else:
        try:
            out = subprocess.check_output(["lsof", "-t", f"-i:{port}"], text=True, stderr=subprocess.DEVNULL)
            for line in out.splitlines():
                pid = int(line.strip())
                if pid > 0 and pid not in pids:
                    pids.append(pid)
        except Exception:
            pass
    return pids


def get_process_details(pid: int) -> dict:
    """Retrieve process details (name, command line, executable path) on Windows/Linux."""
    details = {"pid": pid, "name": "", "cmdline": "", "exe": "", "exists": False}
    if not pid or pid <= 0:
        return details

    if sys.platform == "win32":
        try:
            ps_script = (
                f"$p = Get-CimInstance Win32_Process -Filter 'ProcessId = {pid}' -ErrorAction SilentlyContinue; "
                f"if ($p) {{ [PSCustomObject]@{{ Name = $p.Name; CommandLine = $p.CommandLine; ExecutablePath = $p.ExecutablePath }} | ConvertTo-Json -Compress }}"
            )
            proc = subprocess.run(
                ["powershell", "-NoProfile", "-NonInteractive", "-Command", ps_script],
                capture_output=True,
                text=True,
                timeout=5
            )
            if proc.returncode == 0 and proc.stdout.strip():
                data = json.loads(proc.stdout.strip())
                details["name"] = data.get("Name") or ""
                details["cmdline"] = data.get("CommandLine") or ""
                details["exe"] = data.get("ExecutablePath") or ""
                details["exists"] = True
        except Exception:
            pass
    else:
        try:
            with open(f"/proc/{pid}/cmdline", "rb") as f:
                cmd = f.read().replace(b"\0", b" ").decode("utf-8", errors="replace")
                details["cmdline"] = cmd
                details["exists"] = True
        except Exception:
            pass
    return details


def is_nila_backend_healthy(timeout: float = 2.0) -> bool:
    """Check if an active, healthy Nila TestLab backend is responding on port 8000."""
    try:
        req = urllib.request.Request("http://127.0.0.1:8000/api/health", headers={"User-Agent": "NilaTestLab-Launcher"})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            if resp.status == 200:
                body = resp.read().decode("utf-8", errors="replace")
                data = json.loads(body)
                return (
                    data.get("status") == "healthy" or
                    "Nila TestLab" in data.get("service", "") or
                    data.get("service") == "Nila TestLab Deterministic Backend"
                )
    except Exception:
        pass
    return False


def is_nila_frontend_healthy(timeout: float = 2.0) -> bool:
    """Check if an active, healthy Nila TestLab Vite frontend is responding on port 5173."""
    try:
        req = urllib.request.Request("http://localhost:5173/", headers={"User-Agent": "NilaTestLab-Launcher"})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            if resp.status == 200:
                html = resp.read().decode("utf-8", errors="replace")
                return ("Nila TestLab" in html or 'id="root"' in html)
    except Exception:
        pass
    return False

# Backward compatibility / convenience alias
is_frontend_healthy = is_nila_frontend_healthy


def is_nila_backend_process(details: dict) -> bool:
    """Verify whether a process belongs to the Nila TestLab backend."""
    cmd = (details.get("cmdline") or "").lower()
    root_str = str(ROOT_DIR).lower()
    if "backend.main:app" in cmd:
        return True
    if "uvicorn" in cmd and ("backend.main" in cmd or root_str in cmd):
        return True
    return False


def is_nila_frontend_process(details: dict) -> bool:
    """Verify whether a process belongs to the Nila TestLab Vite frontend."""
    cmd = (details.get("cmdline") or "").lower()
    name = (details.get("name") or "").lower()
    front_str = str(FRONTEND_DIR).lower()
    if ("vite" in cmd or "vite.js" in cmd) and (front_str in cmd or "frontend" in cmd):
        return True
    if ("node" in name or "npm" in name) and front_str in cmd:
        return True
    return False


def terminate_pid_gracefully(pid: int, timeout: float = 3.0) -> bool:
    """Gracefully terminate a specific stale PID without affecting unrelated processes."""
    if not pid or pid <= 0:
        return False
    try:
        if sys.platform == "win32":
            subprocess.run(["taskkill", "/PID", str(pid)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False)
            t0 = time.time()
            while time.time() - t0 < timeout:
                time.sleep(0.3)
                if not get_process_details(pid).get("exists"):
                    return True
            subprocess.run(["taskkill", "/F", "/T", "/PID", str(pid)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False)
            time.sleep(0.5)
            return not get_process_details(pid).get("exists")
        else:
            os.kill(pid, signal.SIGTERM)
            t0 = time.time()
            while time.time() - t0 < timeout:
                time.sleep(0.3)
                try:
                    os.kill(pid, 0)
                except OSError:
                    return True
            os.kill(pid, signal.SIGKILL)
            return True
    except Exception:
        return False


def wait_for_port_release(port: int, timeout: float = 5.0) -> bool:
    """Wait until a local port is completely released."""
    start = time.time()
    while time.time() - start < timeout:
        if not is_port_in_use(port):
            return True
        time.sleep(0.3)
    return False


def kill_process_tree(proc: subprocess.Popen):
    """Safely and recursively terminate a process and all its child processes."""
    if not proc:
        return
    try:
        if sys.platform == "win32":
            subprocess.run(
                ["taskkill", "/F", "/T", "/PID", str(proc.pid)],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                check=False
            )
        else:
            proc.terminate()
            try:
                proc.wait(timeout=3)
            except subprocess.TimeoutExpired:
                proc.kill()
    except Exception:
        try:
            proc.kill()
        except Exception:
            pass


def wait_for_service(url: str, proc: subprocess.Popen = None, timeout: float = 30.0) -> bool:
    """Poll an HTTP endpoint until it returns a valid response or times out."""
    start_time = time.time()
    while time.time() - start_time < timeout:
        if proc and proc.poll() is not None:
            return False
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "NilaTestLab-Launcher"})
            with urllib.request.urlopen(req, timeout=1.0) as resp:
                if resp.status in (200, 301, 302, 304):
                    return True
        except Exception:
            pass
        time.sleep(0.4)
    return False


def stream_reader(pipe, prefix: str, log_queue: queue.Queue):
    """Read lines from a process stdout/stderr pipe and push to thread-safe queue."""
    try:
        for line in iter(pipe.readline, ''):
            if line:
                log_queue.put((prefix, line.rstrip()))
    except Exception:
        pass
    finally:
        try:
            pipe.close()
        except Exception:
            pass


def main():
    backend_proc = None
    frontend_proc = None
    backend_started_by_us = False
    frontend_started_by_us = False
    log_queue = queue.Queue()

    # 1. Print startup banner
    print("========================================")
    print("       NILA TESTLAB AI")
    print("========================================")
    print()

    # 2. Manage Backend Port 8000
    if is_port_in_use(8000):
        pids = get_pids_for_port(8000)
        pid = pids[0] if pids else 0
        if is_nila_backend_healthy():
            print(f"[REUSED] Healthy Nila TestLab backend already active on port 8000 (PID: {pid}). Reusing existing service.")
            backend_started_by_us = False
        else:
            details = get_process_details(pid) if pid else {}
            if is_nila_backend_process(details):
                print(f"[STALE] Port 8000 occupied by unresponsive Nila TestLab backend (PID: {pid}). Shutting down gracefully...")
                terminate_pid_gracefully(pid)
                wait_for_port_release(8000)
            else:
                proc_name = details.get("name") or "Unknown"
                cmd_line = details.get("cmdline") or "Unknown"
                print(f"\n[ERROR] Port 8000 is occupied by an unrelated application.")
                print(f"Process Name: {proc_name} (PID: {pid})")
                print(f"Command Line: {cmd_line}")
                print()
                print("Safety Protection: Nila TestLab will NOT terminate third-party processes.")
                print("To resolve:")
                print("  1. Stop the application using port 8000.")
                print("  2. Or configure that application to use a different port.")
                sys.exit(1)

    # 3. Manage Frontend Port 5173
    if is_port_in_use(5173):
        pids = get_pids_for_port(5173)
        pid = pids[0] if pids else 0
        if is_nila_frontend_healthy():
            print(f"[REUSED] Healthy Nila TestLab frontend already active on port 5173 (PID: {pid}). Reusing existing service.")
            frontend_started_by_us = False
        else:
            details = get_process_details(pid) if pid else {}
            if is_nila_frontend_process(details):
                print(f"[STALE] Port 5173 occupied by unresponsive Nila TestLab frontend (PID: {pid}). Shutting down gracefully...")
                terminate_pid_gracefully(pid)
                wait_for_port_release(5173)
            else:
                proc_name = details.get("name") or "Unknown"
                cmd_line = details.get("cmdline") or "Unknown"
                print(f"\n[ERROR] Port 5173 is occupied by an unrelated application.")
                print(f"Process Name: {proc_name} (PID: {pid})")
                print(f"Command Line: {cmd_line}")
                print()
                print("Safety Protection: Nila TestLab will NOT terminate third-party processes.")
                print("To resolve:")
                print("  1. Stop the application using port 5173.")
                print("  2. Or configure that application to use a different port.")
                sys.exit(1)

    # 4. Check for npm binary if frontend needs to be launched
    npm_cmd = None
    if not is_port_in_use(5173):
        npm_cmd = shutil.which("npm.cmd") if sys.platform == "win32" else shutil.which("npm")
        if not npm_cmd:
            npm_cmd = shutil.which("npm")
        if not npm_cmd:
            print("\n[ERROR] Node.js npm was not found in PATH.")
            print("Please ensure Node.js and npm are installed.")
            sys.exit(1)

    try:
        # 5. Launch Backend if not already running
        if not is_port_in_use(8000):
            print("[STARTING] Backend on port 8000...")
            backend_cmd = [
                sys.executable,
                "-m",
                "uvicorn",
                "backend.main:app",
                "--host",
                "127.0.0.1",
                "--port",
                "8000"
            ]
            backend_proc = subprocess.Popen(
                backend_cmd,
                cwd=str(ROOT_DIR),
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                bufsize=1,
                encoding="utf-8",
                errors="replace"
            )
            backend_started_by_us = True
            t_backend = threading.Thread(
                target=stream_reader,
                args=(backend_proc.stdout, "BACKEND", log_queue),
                daemon=True
            )
            t_backend.start()

            backend_ready = wait_for_service("http://127.0.0.1:8000/", backend_proc, timeout=25.0)
            if not backend_ready:
                print("\n[ERROR] Backend failed to start or did not respond in time.")
                while not log_queue.empty():
                    prefix, line = log_queue.get_nowait()
                    print(f"[{prefix}] {line}")
                sys.exit(1)

        # 6. Launch Frontend if not already running
        if not is_port_in_use(5173):
            print("[STARTING] Frontend on port 5173...")
            frontend_cmd = [
                npm_cmd,
                "run",
                "dev",
                "--",
                "--host",
                "0.0.0.0",
                "--port",
                "5173"
            ]
            frontend_proc = subprocess.Popen(
                frontend_cmd,
                cwd=str(FRONTEND_DIR),
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                bufsize=1,
                encoding="utf-8",
                errors="replace"
            )
            frontend_started_by_us = True
            t_frontend = threading.Thread(
                target=stream_reader,
                args=(frontend_proc.stdout, "FRONTEND", log_queue),
                daemon=True
            )
            t_frontend.start()

            frontend_ready = wait_for_service("http://127.0.0.1:5173/", frontend_proc, timeout=25.0)
            if not frontend_ready:
                print("\n[ERROR] Frontend failed to start or did not respond in time.")
                while not log_queue.empty():
                    prefix, line = log_queue.get_nowait()
                    print(f"[{prefix}] {line}")
                sys.exit(1)

        # 7. Print readiness & banner completion
        print()
        b_tag = "(Reused existing service)" if not backend_started_by_us else "(Started)"
        f_tag = "(Reused existing service)" if not frontend_started_by_us else "(Started)"
        print(f"[READY] Backend:  http://127.0.0.1:8000 {b_tag}")
        print(f"[READY] Frontend: http://localhost:5173 {f_tag}")
        print()
        print("[OPENING] Nila TestLab AI in browser...")
        print()
        print("NILA TESTLAB AI IS RUNNING!")
        print()
        print("Press CTRL+C to stop servers.")
        print("========================================")
        print()

        # 8. Open default web browser unless disabled
        skip_browser = ("--no-browser" in sys.argv) or (os.environ.get("NILA_NO_BROWSER") == "1")
        if not skip_browser:
            try:
                webbrowser.open("http://localhost:5173")
            except Exception as e:
                print(f"[WARNING] Could not open browser automatically: {e}")

        # Flush initial logs
        while not log_queue.empty():
            prefix, line = log_queue.get_nowait()
            print(f"[{prefix}] {line}", flush=True)

        # 9. Main event loop: stream logs and keep running until CTRL+C
        last_health_check = time.time()
        while True:
            try:
                prefix, line = log_queue.get(timeout=0.3)
                print(f"[{prefix}] {line}", flush=True)
            except queue.Empty:
                pass

            # Monitor launcher-started processes
            if backend_proc and backend_proc.poll() is not None:
                print(f"\n[ERROR] Backend process terminated unexpectedly (code {backend_proc.returncode}).", flush=True)
                break
            if frontend_proc and frontend_proc.poll() is not None:
                print(f"\n[ERROR] Frontend process terminated unexpectedly (code {frontend_proc.returncode}).", flush=True)
                break

            # Periodic health check for reused processes (every 5 seconds)
            now = time.time()
            if now - last_health_check > 5.0:
                last_health_check = now
                if not backend_started_by_us and not is_nila_backend_healthy(timeout=1.0):
                    print("\n[WARNING] Existing backend service on port 8000 became unresponsive.", flush=True)
                if not frontend_started_by_us and not is_nila_frontend_healthy(timeout=1.0):
                    print("\n[WARNING] Existing frontend service on port 5173 became unresponsive.", flush=True)

    except KeyboardInterrupt:
        print("\n\nStopping Nila TestLab AI...")
    finally:
        print("[STOPPING] Managing process cleanup...")
        if backend_proc and backend_started_by_us:
            print(f"[STOPPING] Terminating launcher-managed backend process (PID: {backend_proc.pid})...")
            kill_process_tree(backend_proc)
        elif not backend_started_by_us:
            print("[PRESERVED] Pre-existing backend process on port 8000 was preserved.")

        if frontend_proc and frontend_started_by_us:
            print(f"[STOPPING] Terminating launcher-managed frontend process (PID: {frontend_proc.pid})...")
            kill_process_tree(frontend_proc)
        elif not frontend_started_by_us:
            print("[PRESERVED] Pre-existing frontend process on port 5173 was preserved.")

        print("[STOPPED] Shutdown complete.")


if __name__ == "__main__":
    main()
