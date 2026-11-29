import asyncio
import importlib
import json
import os
import unittest
from typing import Dict, List, Optional, Tuple

import backend.main as backend_main
from backend.security import reset_rate_limiter


async def asgi_request(
    method: str,
    path: str,
    headers: Optional[Dict[str, str]] = None,
    body: bytes = b"",
    client_ip: str = "203.0.113.5",
    asgi_app=None,
) -> Tuple[int, Dict[str, str], bytes]:
    target_app = asgi_app or backend_main.app
    raw_headers: List[Tuple[bytes, bytes]] = [
        (k.lower().encode("latin-1"), v.encode("latin-1"))
        for k, v in (headers or {}).items()
    ]
    scope = {
        "type": "http",
        "asgi": {"version": "3.0"},
        "http_version": "1.1",
        "method": method.upper(),
        "scheme": "https",
        "path": path,
        "raw_path": path.encode("ascii"),
        "query_string": b"",
        "headers": raw_headers,
        "client": (client_ip, 44321),
        "server": ("nila-test-lab.onrender.com", 443),
    }

    sent_body = False
    status_code = 500
    response_headers: Dict[str, str] = {}
    chunks: List[bytes] = []

    async def receive():
        nonlocal sent_body
        if not sent_body:
            sent_body = True
            return {"type": "http.request", "body": body, "more_body": False}
        return {"type": "http.disconnect"}

    async def send(message):
        nonlocal status_code, response_headers
        if message["type"] == "http.response.start":
            status_code = message["status"]
            response_headers = {
                k.decode("latin-1").lower(): v.decode("latin-1")
                for k, v in message.get("headers", [])
            }
        elif message["type"] == "http.response.body":
            chunks.append(message.get("body", b""))

    await target_app(scope, receive, send)
    return status_code, response_headers, b"".join(chunks)


class TestProductionAuthAndSecurity(unittest.TestCase):
    def setUp(self) -> None:
        self._env_backup = dict(os.environ)
        os.environ["NILA_ENV"] = "production"
        os.environ["NILA_API_TOKEN"] = "test-prod-secret-token-value"
        os.environ["NILA_ALLOWED_ORIGINS"] = "https://nila-test-lab.vercel.app"
        os.environ["NILA_ENABLE_SERVER_EXECUTION"] = "false"
        os.environ["NILA_RATE_LIMIT_ANALYZE"] = "60"
        os.environ["NILA_RATE_LIMIT_GENERATE"] = "45"
        os.environ["NILA_RATE_LIMIT_UPLOAD"] = "20"
        os.environ["NILA_RATE_LIMIT_WINDOW_SECONDS"] = "60"
        reset_rate_limiter()

    def tearDown(self) -> None:
        os.environ.clear()
        os.environ.update(self._env_backup)
        reset_rate_limiter()

    def test_public_endpoints_work_without_token_in_production(self) -> None:
        async def run():
            s1, _, b1 = await asgi_request("GET", "/api/health")
            self.assertEqual(s1, 200)
            health_data = json.loads(b1)
            self.assertEqual(health_data["status"], "healthy")
            self.assertFalse(health_data["execution_sandbox_available"])
            self.assertFalse(health_data["server_execution_enabled"])
            self.assertEqual(health_data["execution_mode"], "browser-wasm")
            self.assertIn("Server-side code execution is disabled", health_data["message"])

            s2, _, b2 = await asgi_request("GET", "/api/languages")
            self.assertEqual(s2, 200)
            lang_ids = {item["id"] for item in json.loads(b2)["languages"]}
            self.assertEqual(lang_ids, {"python", "javascript", "typescript", "c", "cpp", "java"})

            analyze_payload = json.dumps({
                "statement": "Given a string s, return the frequency of each character.",
                "language": "python",
                "title": "Character Frequency",
            }).encode("utf-8")
            s3, _, b3 = await asgi_request(
                "POST",
                "/api/analyze",
                headers={"Content-Type": "application/json"},
                body=analyze_payload,
            )
            self.assertEqual(s3, 200, b3.decode("utf-8", errors="ignore"))
            analysis = json.loads(b3)
            self.assertTrue(analysis["success"])

            gen_payload = json.dumps({
                "statement": "Given a string s, check whether it is a palindrome.",
                "language": "java",
                "analysis": analysis,
                "test_case_count": 5,
            }).encode("utf-8")
            s4, _, b4 = await asgi_request(
                "POST",
                "/api/generate",
                headers={"Content-Type": "application/json"},
                body=gen_payload,
            )
            self.assertEqual(s4, 200, b4.decode("utf-8", errors="ignore"))
            gen_data = json.loads(b4)
            self.assertTrue(gen_data["success"])
            self.assertEqual(len(gen_data["test_cases"]), 5)

        asyncio.run(run())

    def test_execute_endpoints_require_valid_auth_and_stay_disabled(self) -> None:
        async def run():
            payload = json.dumps({
                "language": "python",
                "source_code": "print('hi')",
                "stdin": "",
            }).encode("utf-8")

            # All 4 execute endpoints: missing token -> 401; valid token -> 403 when disabled
            execute_routes = [
                ("/api/execute", payload),
                ("/api/execute/code", payload),
                (
                    "/api/execute-tests",
                    json.dumps({
                        "language": "python",
                        "source_code": "print('hi')",
                        "test_cases": [],
                    }).encode("utf-8"),
                ),
                (
                    "/api/execute/test-suite",
                    json.dumps({
                        "language": "python",
                        "source_code": "print('hi')",
                        "test_cases": [],
                    }).encode("utf-8"),
                ),
            ]
            for route_path, route_body in execute_routes:
                s_unauth, _, b_unauth = await asgi_request(
                    "POST",
                    route_path,
                    headers={"Content-Type": "application/json"},
                    body=route_body,
                )
                self.assertEqual(s_unauth, 401, route_path)
                self.assertIn("Invalid or missing authentication token", b_unauth.decode("utf-8"))

                s_authed, _, b_authed = await asgi_request(
                    "POST",
                    route_path,
                    headers={
                        "Content-Type": "application/json",
                        "Authorization": "Bearer test-prod-secret-token-value",
                    },
                    body=route_body,
                )
                self.assertEqual(s_authed, 403, route_path)
                self.assertIn("disabled in Normal Mode", b_authed.decode("utf-8"))

            # Wrong token -> 401
            s_wrong, _, _ = await asgi_request(
                "POST",
                "/api/execute",
                headers={
                    "Content-Type": "application/json",
                    "Authorization": "Bearer wrong-token",
                },
                body=payload,
            )
            self.assertEqual(s_wrong, 401)

            # Valid Bearer token -> passes auth, hits 403 Normal Mode server-exec disablement
            s_valid, _, b_valid = await asgi_request(
                "POST",
                "/api/execute",
                headers={
                    "Content-Type": "application/json",
                    "Authorization": "Bearer test-prod-secret-token-value",
                },
                body=payload,
            )
            self.assertEqual(s_valid, 403)
            self.assertIn("disabled in Normal Mode", b_valid.decode("utf-8"))

            # Valid X-API-Key -> passes auth, hits 403 Normal Mode guard
            s_key, _, _ = await asgi_request(
                "POST",
                "/api/execute-tests",
                headers={
                    "Content-Type": "application/json",
                    "X-API-Key": "test-prod-secret-token-value",
                },
                body=json.dumps({
                    "language": "python",
                    "source_code": "print('hi')",
                    "test_cases": [],
                }).encode("utf-8"),
            )
            self.assertEqual(s_key, 403)

            # Server missing NILA_API_TOKEN -> 503 fail closed
            os.environ["NILA_API_TOKEN"] = ""
            s_unconfigured, _, _ = await asgi_request(
                "POST",
                "/api/execute",
                headers={"Content-Type": "application/json"},
                body=payload,
            )
            self.assertEqual(s_unconfigured, 503)

        asyncio.run(run())

    def test_rate_limiting_and_payload_bounds(self) -> None:
        async def run():
            os.environ["NILA_RATE_LIMIT_ANALYZE"] = "3"
            payload = json.dumps({
                "statement": "Reverse a string s.",
                "language": "python",
            }).encode("utf-8")

            for _ in range(3):
                status_code, _, _ = await asgi_request(
                    "POST",
                    "/api/analyze",
                    headers={
                        "Content-Type": "application/json",
                        "X-Forwarded-For": "198.51.100.10, 10.0.0.1",
                    },
                    body=payload,
                )
                self.assertEqual(status_code, 200)

            # 4th request from same IP -> 429
            s_limited, h_limited, _ = await asgi_request(
                "POST",
                "/api/analyze",
                headers={
                    "Content-Type": "application/json",
                    "X-Forwarded-For": "198.51.100.10, 10.0.0.1",
                },
                body=payload,
            )
            self.assertEqual(s_limited, 429)
            self.assertIn("retry-after", h_limited)

            # Different IP still succeeds
            s_other_ip, _, _ = await asgi_request(
                "POST",
                "/api/analyze",
                headers={
                    "Content-Type": "application/json",
                    "X-Forwarded-For": "198.51.100.99",
                },
                body=payload,
            )
            self.assertEqual(s_other_ip, 200)

            # Oversized body (> 128 KB) -> 413
            oversized = json.dumps({
                "statement": "A" * (140 * 1024),
                "language": "python",
            }).encode("utf-8")
            s_big, _, _ = await asgi_request(
                "POST",
                "/api/analyze",
                headers={
                    "Content-Type": "application/json",
                    "Content-Length": str(len(oversized)),
                    "X-Forwarded-For": "198.51.100.55",
                },
                body=oversized,
            )
            self.assertEqual(s_big, 413)

            # Invalid empty statement -> 422
            s_empty, _, _ = await asgi_request(
                "POST",
                "/api/analyze",
                headers={
                    "Content-Type": "application/json",
                    "X-Forwarded-For": "198.51.100.56",
                },
                body=json.dumps({"statement": "", "language": "python"}).encode("utf-8"),
            )
            self.assertEqual(s_empty, 422)

            # Excessive test_case_count -> 422
            s_count, _, _ = await asgi_request(
                "POST",
                "/api/generate",
                headers={
                    "Content-Type": "application/json",
                    "X-Forwarded-For": "198.51.100.57",
                },
                body=json.dumps({
                    "statement": "Check palindrome.",
                    "language": "python",
                    "test_case_count": 500,
                }).encode("utf-8"),
            )
            self.assertEqual(s_count, 422)

        asyncio.run(run())

    def test_production_cors_allowlist(self) -> None:
        reloaded_main = importlib.reload(backend_main)

        async def run():
            s_ok, h_ok, _ = await asgi_request(
                "OPTIONS",
                "/api/analyze",
                headers={
                    "Origin": "https://nila-test-lab.vercel.app",
                    "Access-Control-Request-Method": "POST",
                },
                asgi_app=reloaded_main.app,
            )
            self.assertEqual(s_ok, 200)
            self.assertEqual(
                h_ok.get("access-control-allow-origin"),
                "https://nila-test-lab.vercel.app",
            )

            _, h_bad, _ = await asgi_request(
                "OPTIONS",
                "/api/analyze",
                headers={
                    "Origin": "https://evil.example.com",
                    "Access-Control-Request-Method": "POST",
                },
                asgi_app=reloaded_main.app,
            )
            self.assertNotIn("access-control-allow-origin", h_bad)

            for cap_origin in ("https://localhost", "capacitor://localhost"):
                s_cap, h_cap, _ = await asgi_request(
                    "OPTIONS",
                    "/api/analyze",
                    headers={
                        "Origin": cap_origin,
                        "Access-Control-Request-Method": "POST",
                    },
                    asgi_app=reloaded_main.app,
                )
                self.assertEqual(s_cap, 200)
                self.assertEqual(h_cap.get("access-control-allow-origin"), cap_origin)

        asyncio.run(run())


if __name__ == "__main__":
    unittest.main()
