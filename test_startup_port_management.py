"""
Test Suite for Nila TestLab AI Safe Port Management & Startup (Tests A through F)
"""

import os
import sys
import time
import socket
import signal
import queue
import threading
import urllib.request
import subprocess
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
PYTHON_EXE = sys.executable
APP_PY = ROOT_DIR / "app.py"


def is_port_bound(port: int, host: str = "127.0.0.1") -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.5)
        return s.connect_ex((host, port)) == 0


def get_pids_on_port(port: int) -> list[int]:
    pids = []
    try:
        out = subprocess.check_output(["netstat", "-ano", "-p", "tcp"], text=True, stderr=subprocess.DEVNULL)
        target = f":{port}"
        for line in out.splitlines():
            parts = line.strip().split()
            if len(parts) >= 5 and parts[0].upper() == "TCP" and parts[3].upper() == "LISTENING":
                if parts[1].endswith(target):
                    try:
                        p = int(parts[4])
                        if p > 0 and p not in pids:
                            pids.append(p)
                    except ValueError:
                        pass
    except Exception:
        pass
    return pids


def kill_pids(pids: list[int]):
    for pid in pids:
        try:
            if sys.platform == "win32":
                subprocess.run(["taskkill", "/F", "/T", "/PID", str(pid)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            else:
                os.kill(pid, signal.SIGKILL)
        except Exception:
            pass


def wait_until_port(port: int, bound: bool, timeout: float = 6.0) -> bool:
    start = time.time()
    while time.time() - start < timeout:
        if is_port_bound(port) == bound:
            return True
        time.sleep(0.3)
    return is_port_bound(port) == bound


def spawn_app(extra_args=None):
    """Spawn app.py with unbuffered streaming and non-blocking background queue reader."""
    cmd = [PYTHON_EXE, "-u", str(APP_PY), "--no-browser"]
    if extra_args:
        cmd.extend(extra_args)
    env = os.environ.copy()
    env["PYTHONUNBUFFERED"] = "1"
    proc = subprocess.Popen(
        cmd,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
        encoding="utf-8",
        errors="replace",
        env=env
    )
    lines_queue = queue.Queue()

    def reader():
        try:
            for line in iter(proc.stdout.readline, ''):
                if line:
                    lines_queue.put(line.rstrip())
        except Exception:
            pass
        finally:
            try:
                proc.stdout.close()
            except Exception:
                pass

    t = threading.Thread(target=reader, daemon=True)
    t.start()
    return proc, lines_queue


def collect_output_until(q: queue.Queue, stop_patterns: list[str], timeout: float = 25.0) -> tuple[list[str], bool]:
    lines = []
    matched = False
    start = time.time()
    while time.time() - start < timeout:
        try:
            line = q.get(timeout=0.3)
            lines.append(line)
            print(f"    [app.py output] {line}")
            for pat in stop_patterns:
                if pat in line:
                    matched = True
                    return lines, True
        except queue.Empty:
            pass
    return lines, matched


def run_tests():
    print("================================================================================")
    print("    NILA TESTLAB AI — SAFE PORT MANAGEMENT & STARTUP ACCEPTANCE TEST SUITE      ")
    print("    Scenarios: Test A, Test B, Test C, Test D, Test E, Test F                   ")
    print("================================================================================")

    test_results = {}

    # Ensure ports are clean before starting Test A
    kill_pids(get_pids_on_port(8000))
    kill_pids(get_pids_on_port(5173))
    wait_until_port(8000, False, timeout=5)
    wait_until_port(5173, False, timeout=5)

    # -------------------------------------------------------------------------
    # TEST A: Both ports are free -> Start both services cleanly
    # -------------------------------------------------------------------------
    print("\n--------------------------------------------------------------------------------")
    print(">>> RUNNING TEST A: Both ports free -> Fresh launch of both backend and frontend")
    print("--------------------------------------------------------------------------------")
    print(f"  Port 8000 bound: {is_port_bound(8000)} (expected False)")
    print(f"  Port 5173 bound: {is_port_bound(5173)} (expected False)")

    proc_a, q_a = spawn_app()
    a_lines, a_running = collect_output_until(q_a, ["NILA TESTLAB AI IS RUNNING!"], timeout=35.0)

    a_b_ready = any("[READY] Backend:  http://127.0.0.1:8000 (Started)" in l for l in a_lines)
    a_f_ready = any("[READY] Frontend: http://localhost:5173 (Started)" in l for l in a_lines)

    # Verify both endpoints respond with HTTP 200
    b_http = False
    f_http = False
    try:
        with urllib.request.urlopen("http://127.0.0.1:8000/api/health", timeout=3) as resp:
            b_http = (resp.status == 200)
    except Exception:
        pass

    try:
        with urllib.request.urlopen("http://localhost:5173/", timeout=3) as resp:
            f_http = (resp.status == 200)
    except Exception:
        pass

    a_passed = a_b_ready and a_f_ready and a_running and b_http and f_http
    test_results["Test A (Both Ports Free Startup)"] = {
        "status": "PASS" if a_passed else "FAIL",
        "backend_ready": a_b_ready,
        "frontend_ready": a_f_ready,
        "backend_http_200": b_http,
        "frontend_http_200": f_http
    }
    print(f"  ✓ TEST A RESULT: {'PASS' if a_passed else 'FAIL'}")

    # -------------------------------------------------------------------------
    # TEST B: Backend already running -> Reuse healthy backend without duplicates
    # -------------------------------------------------------------------------
    print("\n--------------------------------------------------------------------------------")
    print(">>> RUNNING TEST B: Backend on port 8000 already running -> Reuse without duplicate")
    print("--------------------------------------------------------------------------------")
    initial_pids_8000 = get_pids_on_port(8000)
    print(f"  Current PIDs on 8000: {initial_pids_8000}")
    assert len(initial_pids_8000) > 0, "Prerequisite: Backend must be running on port 8000"

    proc_b, q_b = spawn_app()
    b_lines, b_running = collect_output_until(q_b, ["NILA TESTLAB AI IS RUNNING!"], timeout=15.0)

    b_reused = any("[REUSED] Healthy Nila TestLab backend already active on port 8000" in l for l in b_lines)

    # Terminate the test launcher proc_b
    if sys.platform == "win32":
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(proc_b.pid)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else:
        proc_b.kill()
    time.sleep(1)

    # Check that initial backend was NOT killed
    persisted_pids_8000 = get_pids_on_port(8000)
    b_passed = b_reused and b_running and (len(persisted_pids_8000) > 0)
    test_results["Test B (Reuse Healthy Backend)"] = {
        "status": "PASS" if b_passed else "FAIL",
        "reused_detected": b_reused,
        "running_reached": b_running,
        "pre_existing_preserved": len(persisted_pids_8000) > 0
    }
    print(f"  ✓ TEST B RESULT: {'PASS' if b_passed else 'FAIL'}")

    # -------------------------------------------------------------------------
    # TEST D: Frontend already running -> Reuse frontend without duplicates
    # -------------------------------------------------------------------------
    print("\n--------------------------------------------------------------------------------")
    print(">>> RUNNING TEST D: Frontend on port 5173 already running -> Reuse without duplicate")
    print("--------------------------------------------------------------------------------")
    initial_pids_5173 = get_pids_on_port(5173)
    print(f"  Current PIDs on 5173: {initial_pids_5173}")
    assert len(initial_pids_5173) > 0, "Prerequisite: Frontend must be running on port 5173"

    proc_d, q_d = spawn_app()
    d_lines, d_running = collect_output_until(q_d, ["NILA TESTLAB AI IS RUNNING!"], timeout=15.0)

    d_frontend_reused = any("[REUSED] Healthy Nila TestLab frontend already active on port 5173" in l for l in d_lines)

    if sys.platform == "win32":
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(proc_d.pid)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else:
        proc_d.kill()
    time.sleep(1)

    persisted_pids_5173 = get_pids_on_port(5173)
    d_passed = d_frontend_reused and d_running and (len(persisted_pids_5173) > 0)
    test_results["Test D (Reuse Healthy Frontend)"] = {
        "status": "PASS" if d_passed else "FAIL",
        "frontend_reused": d_frontend_reused,
        "running_reached": d_running,
        "pre_existing_preserved": len(persisted_pids_5173) > 0
    }
    print(f"  ✓ TEST D RESULT: {'PASS' if d_passed else 'FAIL'}")

    # -------------------------------------------------------------------------
    # TEST E: Ctrl+C terminates only launcher-owned child processes
    # -------------------------------------------------------------------------
    print("\n--------------------------------------------------------------------------------")
    print(">>> RUNNING TEST E: Ctrl+C preserves pre-existing processes and stops owned processes")
    print("--------------------------------------------------------------------------------")
    pids_before_e_8000 = get_pids_on_port(8000)
    pids_before_e_5173 = get_pids_on_port(5173)

    # Launch app.py
    proc_e, q_e = spawn_app()
    _, e_running = collect_output_until(q_e, ["NILA TESTLAB AI IS RUNNING!"], timeout=15.0)

    # Simulate graceful exit
    if sys.platform == "win32":
        subprocess.run(["taskkill", "/PID", str(proc_e.pid)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(1)
        if proc_e.poll() is None:
            subprocess.run(["taskkill", "/F", "/T", "/PID", str(proc_e.pid)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else:
        proc_e.send_signal(signal.SIGINT)
        time.sleep(1)

    pids_after_e_8000 = get_pids_on_port(8000)
    pids_after_e_5173 = get_pids_on_port(5173)
    e_passed = (pids_after_e_8000 == pids_before_e_8000) and (pids_after_e_5173 == pids_before_e_5173)
    test_results["Test E (Shutdown Ownership Protection)"] = {
        "status": "PASS" if e_passed else "FAIL",
        "backend_preserved": pids_after_e_8000 == pids_before_e_8000,
        "frontend_preserved": pids_after_e_5173 == pids_before_e_5173
    }
    print(f"  ✓ TEST E RESULT: {'PASS' if e_passed else 'FAIL'}")

    # Now terminate proc_a so we can test conflict handling and clean restart
    if sys.platform == "win32":
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(proc_a.pid)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else:
        proc_a.kill()
    kill_pids(get_pids_on_port(8000))
    kill_pids(get_pids_on_port(5173))
    wait_until_port(8000, False, timeout=5)
    wait_until_port(5173, False, timeout=5)

    # -------------------------------------------------------------------------
    # TEST C: Unrelated third-party process on port 8000 -> Safety protection (Not killed)
    # -------------------------------------------------------------------------
    print("\n--------------------------------------------------------------------------------")
    print(">>> RUNNING TEST C: Unrelated process on port 8000 -> Do NOT kill, report clearly")
    print("--------------------------------------------------------------------------------")
    dummy_proc = subprocess.Popen(
        [PYTHON_EXE, "-m", "http.server", "8000", "--bind", "127.0.0.1"],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL
    )
    wait_until_port(8000, True, timeout=5)
    dummy_pid = dummy_proc.pid
    print(f"  Launched unrelated third-party dummy server on port 8000 (PID: {dummy_pid})")

    # Run app.py against the unrelated port 8000
    c_proc = subprocess.run(
        [PYTHON_EXE, "-u", str(APP_PY), "--no-browser"],
        capture_output=True,
        text=True,
        timeout=15,
        env={"PYTHONUNBUFFERED": "1", **os.environ}
    )
    c_out = c_proc.stdout + c_proc.stderr
    print(f"  [app.py output on conflict]:\n{c_out.strip()}")

    dummy_still_alive = (dummy_proc.poll() is None) and is_port_bound(8000)
    c_error_reported = "[ERROR] Port 8000 is occupied by an unrelated application" in c_out
    c_safety_displayed = "Nila TestLab will NOT terminate third-party processes" in c_out
    c_passed = (c_proc.returncode != 0) and c_error_reported and c_safety_displayed and dummy_still_alive

    test_results["Test C (Unrelated Process Protection)"] = {
        "status": "PASS" if c_passed else "FAIL",
        "exit_code": c_proc.returncode,
        "error_reported": c_error_reported,
        "safety_displayed": c_safety_displayed,
        "unrelated_process_survived": dummy_still_alive
    }
    print(f"  ✓ TEST C RESULT: {'PASS' if c_passed else 'FAIL'}")

    # Clean up dummy server
    kill_pids([dummy_pid])
    wait_until_port(8000, False, timeout=5)

    # -------------------------------------------------------------------------
    # TEST F: Run python app.py again after shutdown -> Starts normally
    # -------------------------------------------------------------------------
    print("\n--------------------------------------------------------------------------------")
    print(">>> RUNNING TEST F: Run python app.py again after shutdown -> Starts normally")
    print("--------------------------------------------------------------------------------")
    wait_until_port(8000, False, timeout=6)
    wait_until_port(5173, False, timeout=6)
    kill_pids(get_pids_on_port(8000))
    kill_pids(get_pids_on_port(5173))
    wait_until_port(8000, False, timeout=6)
    wait_until_port(5173, False, timeout=6)

    print(f"  Port 8000 free: {not is_port_bound(8000)}")
    print(f"  Port 5173 free: {not is_port_bound(5173)}")

    # Launch app.py again
    proc_f, q_f = spawn_app()
    f_lines, f_running = collect_output_until(q_f, ["NILA TESTLAB AI IS RUNNING!"], timeout=35.0)

    f_b_ready = any("[READY] Backend:  http://127.0.0.1:8000 (Started)" in l for l in f_lines)
    f_f_ready = any("[READY] Frontend: http://localhost:5173 (Started)" in l for l in f_lines)

    f_passed = f_b_ready and f_f_ready and f_running
    test_results["Test F (Restart After Shutdown)"] = {
        "status": "PASS" if f_passed else "FAIL",
        "backend_ready": f_b_ready,
        "frontend_ready": f_f_ready,
        "running_reached": f_running
    }
    print(f"  ✓ TEST F RESULT: {'PASS' if f_passed else 'FAIL'}")

    print("\n================================================================================")
    print("FINAL TEST SUMMARY (TESTS A - F)")
    print("================================================================================")
    all_passed = True
    for test_name, res in test_results.items():
        st = res["status"]
        if st != "PASS":
            all_passed = False
        print(f"  [{st}] {test_name}: {res}")
    print(f"\nOVERALL RESULT: {'ALL TESTS PASSED' if all_passed else 'SOME TESTS FAILED'}")
    print("================================================================================")

    # Leave proc_f running as the active background service for the application!
    print(f"\nNila TestLab is active and running (PID: {proc_f.pid}) on http://localhost:5173")


if __name__ == "__main__":
    run_tests()
