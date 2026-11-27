import asyncio
import importlib
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))


class SimpleResponse:
    def __init__(self, status_code, headers, body):
        self.status_code = status_code
        self.headers = {k.lower(): v for k, v in headers.items()}
        self.body = body

    def json(self):
        return json.loads(self.body.decode("utf-8"))


class ASGITestClient:
    def __init__(self, app):
        self.app = app

    def request(self, method, path, json_body=None, headers=None):
        body_bytes = json.dumps(json_body).encode("utf-8") if json_body is not None else b""
        raw_headers = []
        if json_body is not None:
            raw_headers.append((b"content-type", b"application/json"))
            raw_headers.append((b"content-length", str(len(body_bytes)).encode("ascii")))
        if headers:
            for k, v in headers.items():
                raw_headers.append((k.lower().encode("ascii"), v.encode("ascii")))

        scope = {
            "type": "http",
            "asgi": {"version": "3.0"},
            "http_version": "1.1",
            "method": method.upper(),
            "scheme": "http",
            "path": path,
            "raw_path": path.encode("ascii"),
            "query_string": b"",
            "headers": raw_headers,
            "client": ("127.0.0.1", 50000),
            "server": ("127.0.0.1", 8000),
        }

        async def _call():
            sent = False
            resp_status = 500
            resp_headers = {}
            resp_body = bytearray()

            async def receive():
                nonlocal sent
                if not sent:
                    sent = True
                    return {"type": "http.request", "body": body_bytes, "more_body": False}
                return {"type": "http.disconnect"}

            async def send(message):
                nonlocal resp_status
                if message["type"] == "http.response.start":
                    resp_status = message["status"]
                    for k, v in message.get("headers", []):
                        resp_headers[k.decode("latin1")] = v.decode("latin1")
                elif message["type"] == "http.response.body":
                    resp_body.extend(message.get("body", b""))

            await self.app(scope, receive, send)
            return SimpleResponse(resp_status, resp_headers, bytes(resp_body))

        return asyncio.run(_call())

    def get(self, path, headers=None):
        return self.request("GET", path, headers=headers)

    def post(self, path, json=None, headers=None):
        return self.request("POST", path, json_body=json, headers=headers)

    def options(self, path, headers=None):
        return self.request("OPTIONS", path, headers=headers)


def _reload_app(env_overrides):
    keys = ["NILA_ENV", "NILA_API_TOKEN", "NILA_REQUIRE_AUTH", "NILA_ALLOWED_ORIGINS", "NILA_ENABLE_SERVER_EXECUTION"]
    saved = {k: os.environ.get(k) for k in keys}
    try:
        for k in keys:
            os.environ.pop(k, None)
        for k, v in env_overrides.items():
            if v is not None:
                os.environ[k] = v
        import backend.security as sec
        import backend.main as main_mod
        importlib.reload(sec)
        importlib.reload(main_mod)
        return ASGITestClient(main_mod.app)
    finally:
        for k in keys:
            os.environ.pop(k, None)
            if saved[k] is not None:
                os.environ[k] = saved[k]


def test_local_dev_preserves_single_user_and_blocks_legacy_execute():
    client = _reload_app({"NILA_ENV": "development"})
    assert client.get("/api/health").status_code == 200
    assert client.get("/api/languages").status_code == 200

    r = client.post("/api/analyze", json={"statement": "Given N, print N*2.\nSample Input:\n5\nSample Output:\n10", "language": "python"})
    assert r.status_code == 200

    for ep in ["/api/execute", "/api/execute/code"]:
        res = client.post(ep, json={"language": "python", "source_code": "print(1)", "stdin": ""})
        assert res.status_code == 403, f"Expected 403 for {ep}, got {res.status_code}"
    for ep in ["/api/execute-tests", "/api/execute/test-suite"]:
        res = client.post(ep, json={"language": "python", "source_code": "print(1)", "test_cases": []})
        assert res.status_code == 403, f"Expected 403 for {ep}, got {res.status_code}"


def test_auth_enforced_when_token_set():
    os.environ["NILA_ENV"] = "development"
    os.environ["NILA_API_TOKEN"] = "test-secret-token-xyz"
    try:
        import backend.security as sec
        import backend.main as main_mod
        importlib.reload(sec)
        importlib.reload(main_mod)
        client = ASGITestClient(main_mod.app)

        assert client.get("/api/health").status_code == 200

        r1 = client.post("/api/analyze", json={"statement": "Given N, print N.", "language": "python"})
        assert r1.status_code == 401

        r2 = client.post(
            "/api/analyze",
            json={"statement": "Given N, print N.", "language": "python"},
            headers={"Authorization": "Bearer wrong-token"}
        )
        assert r2.status_code == 401

        r3 = client.post(
            "/api/analyze",
            json={"statement": "Given N, print N.", "language": "python"},
            headers={"Authorization": "Bearer test-secret-token-xyz"}
        )
        assert r3.status_code == 200

        r4 = client.post(
            "/api/generate",
            json={"statement": "Given N, print N.\nSample Input:\n5", "language": "python", "test_case_count": 5},
            headers={"X-API-Key": "test-secret-token-xyz"}
        )
        assert r4.status_code == 200

        r5 = client.post(
            "/api/execute",
            json={"language": "python", "source_code": "print(1)", "stdin": ""},
            headers={"Authorization": "Bearer test-secret-token-xyz"}
        )
        assert r5.status_code == 403
    finally:
        os.environ.pop("NILA_API_TOKEN", None)
        os.environ.pop("NILA_ENV", None)


def test_production_fail_closed_without_token():
    os.environ["NILA_ENV"] = "production"
    os.environ.pop("NILA_API_TOKEN", None)
    try:
        import backend.security as sec
        import backend.main as main_mod
        importlib.reload(sec)
        importlib.reload(main_mod)
        client = ASGITestClient(main_mod.app)

        r = client.post("/api/analyze", json={"statement": "Given N, print N.", "language": "python"})
        assert r.status_code == 503
    finally:
        os.environ.pop("NILA_ENV", None)


def test_cors_origins_development_vs_production():
    dev_client = _reload_app({"NILA_ENV": "development"})
    r_ok = dev_client.options(
        "/api/health",
        headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "GET"}
    )
    assert r_ok.headers.get("access-control-allow-origin") == "http://localhost:5173"

    r_bad = dev_client.options(
        "/api/health",
        headers={"Origin": "https://evil.example.com", "Access-Control-Request-Method": "GET"}
    )
    assert "access-control-allow-origin" not in r_bad.headers

    prod_client = _reload_app({
        "NILA_ENV": "production",
        "NILA_ALLOWED_ORIGINS": "https://nila.example.edu, *"
    })
    r_prod_ok = prod_client.options(
        "/api/health",
        headers={"Origin": "https://nila.example.edu", "Access-Control-Request-Method": "GET"}
    )
    assert r_prod_ok.headers.get("access-control-allow-origin") == "https://nila.example.edu"

    r_prod_local = prod_client.options(
        "/api/health",
        headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "GET"}
    )
    assert "access-control-allow-origin" not in r_prod_local.headers

    r_prod_evil = prod_client.options(
        "/api/health",
        headers={"Origin": "https://evil.example.com", "Access-Control-Request-Method": "GET"}
    )
    assert "access-control-allow-origin" not in r_prod_evil.headers


if __name__ == "__main__":
    test_local_dev_preserves_single_user_and_blocks_legacy_execute()
    test_auth_enforced_when_token_set()
    test_production_fail_closed_without_token()
    test_cors_origins_development_vs_production()
    print("ALL DEPLOYMENT SECURITY TESTS PASSED (4/4)")
