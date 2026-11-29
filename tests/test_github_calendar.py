import asyncio
import json
import os
import unittest
from datetime import datetime, timedelta, timezone
from email.utils import format_datetime
from types import SimpleNamespace
from unittest.mock import patch

import httpx

from backend import server

API = "/api/github/contributions"
ORIGIN = "http://127.0.0.1:3000"
TEST_TOKEN = "offline-test-credential"
REAL_CLIENT = httpx.AsyncClient


def payload(count=4, **fields):
    day = {
        "date": "2026-11-26", "contributionCount": count,
        "contributionLevel": "FIRST_QUARTILE", "weekday": 4,
        **fields,
    }
    calendar = {"totalContributions": count, "weeks": [{"contributionDays": [day]}]}
    return {"data": {"user": {"contributionsCollection": {"contributionCalendar": calendar}}}}


class CalendarTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.use_patch(patch.dict(os.environ, {
            "GITHUB_TOKEN": TEST_TOKEN,
            "GITHUB_USERNAME": "test-login",
            "CORS_ORIGINS": ORIGIN,
        }))
        self.app = server.create_app()
        self.now = 1000.0
        self.use_patch(patch.object(server, "time", SimpleNamespace(monotonic=lambda: self.now)))
        self.calls = []
        self.reply = lambda request: httpx.Response(200, json=payload())

        async def dispatch(request):
            self.calls.append(request)
            response = self.reply(request)
            return await response if asyncio.iscoroutine(response) else response

        self.use_patch(patch.object(
            server.httpx, "AsyncClient",
            side_effect=lambda **kwargs: REAL_CLIENT(transport=httpx.MockTransport(dispatch), **kwargs),
        ))
        self.client = await self.enterAsyncContext(
            REAL_CLIENT(transport=httpx.ASGITransport(app=self.app), base_url="http://test")
        )

    def use_patch(self, patcher):
        patcher.start()
        self.addCleanup(patcher.stop)

    async def fetch(self, refresh=False):
        response = await self.client.get(API, params={"refresh": str(refresh).lower()})
        self.assertEqual(response.status_code, 200)
        self.assertNotIn(TEST_TOKEN, response.text)
        return response.json()

    async def test_health_and_docs_disabled(self):
        self.assertEqual((await self.client.get("/api/")).json(), {"message": "ok"})
        for route in ("/docs", "/redoc", "/openapi.json"):
            self.assertEqual((await self.client.get(route)).status_code, 404)
        self.assertEqual(len(self.calls), 0)

    async def test_missing_token(self):
        with patch.dict(os.environ, {"GITHUB_TOKEN": "  "}):
            app = server.create_app()
        async with REAL_CLIENT(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
            response = await client.get(API)
        self.assertEqual(response.json()["status"], "unconfigured")
        self.assertEqual(len(self.calls), 0)

    async def test_invalid_refresh_parameter(self):
        response = await self.client.get(API, params={"refresh": "invalid"})
        self.assertEqual(response.status_code, 422)
        self.assertEqual(len(self.calls), 0)

    async def test_valid_graphql_request_and_response(self):
        result = await self.fetch()
        self.assertEqual(result["status"], "ok")
        self.assertFalse(result["stale"])
        self.assertEqual(result["total"], 4)
        self.assertEqual(result["weeks"][0][0], {
            "date": "2026-11-26", "count": 4, "level": "FIRST_QUARTILE", "weekday": 4,
        })
        self.assertEqual(datetime.fromisoformat(result["fetched_at"]).tzinfo, timezone.utc)
        request, = self.calls
        self.assertEqual(str(request.url), server.GITHUB_GRAPHQL)
        self.assertEqual(request.headers["Authorization"], f"Bearer {TEST_TOKEN}")
        variables = json.loads(request.content)["variables"]
        self.assertEqual(variables["login"], "test-login")
        self.assertEqual(datetime.fromisoformat(variables["to"]) - datetime.fromisoformat(variables["from"]), timedelta(days=365))

    async def test_auth_errors(self):
        for code in (401, 403):
            with self.subTest(code=code):
                self.reply = lambda request: httpx.Response(code, json={"message": "Access denied"})
                self.assertEqual((await self.fetch())["error_kind"], "auth")
                self.now += server.FAILED_ATTEMPT_COOLDOWN_SECONDS
        self.assertEqual(len(self.calls), 2)

    async def test_rate_limit_retry_after(self):
        self.reply = lambda request: httpx.Response(403, headers={"Retry-After": "300"})
        self.assertEqual((await self.fetch())["error_kind"], "rate_limit")
        self.now += 299
        self.assertEqual((await self.fetch(True))["error_kind"], "rate_limit")
        self.assertEqual(len(self.calls), 1)
        self.now += 1
        await self.fetch()
        self.assertEqual(len(self.calls), 2)

    async def test_rate_limit_429(self):
        self.reply = lambda request: httpx.Response(429)
        self.assertEqual((await self.fetch())["error_kind"], "rate_limit")
        await self.fetch(True)
        self.assertEqual(len(self.calls), 1)

    async def test_graphql_rate_limit_reset(self):
        instant = datetime(2026, 11, 28, 12, tzinfo=timezone.utc)
        reset = int((instant + timedelta(seconds=900)).timestamp())
        self.reply = lambda request: httpx.Response(
            200, headers={"x-ratelimit-remaining": "0", "x-ratelimit-reset": str(reset)},
            json={"errors": [{"type": "RATE_LIMITED"}]},
        )
        with patch.object(server, "datetime", SimpleNamespace(now=lambda tz: instant)):
            self.assertEqual((await self.fetch())["error_kind"], "rate_limit")
            self.now += 899
            await self.fetch(True)
            self.assertEqual(len(self.calls), 1)
            self.now += 1
            await self.fetch()
        self.assertEqual(len(self.calls), 2)

    def test_http_date_retry_after(self):
        instant = datetime(2026, 11, 28, 12, tzinfo=timezone.utc)
        headers = httpx.Headers({"Retry-After": format_datetime(instant + timedelta(seconds=120), usegmt=True)})
        self.assertEqual(server._rate_limit_delay(headers, instant), 120)

    async def test_network_failure(self):
        def fail(request):
            raise httpx.ConnectError("offline", request=request)
        self.reply = fail
        self.assertEqual((await self.fetch())["error_kind"], "upstream")

    async def test_request_timeout(self):
        async def stall(request):
            await asyncio.Event().wait()
        self.reply = stall
        with patch.object(server, "UPSTREAM_TIMEOUT_SECONDS", 0):
            self.assertEqual((await self.fetch())["error_kind"], "upstream")
        self.assertEqual(len(self.calls), 1)

    async def test_malformed_upstream_payloads(self):
        bad = [
            httpx.Response(200, content=b"invalid json"),
            httpx.Response(200, json=payload(-1)),
            httpx.Response(200, json=payload(True)),
            httpx.Response(200, json=payload(date="2026-02-30")),
            httpx.Response(200, json=payload(contributionLevel="UNKNOWN")),
            httpx.Response(200, json=payload(weekday=7)),
            httpx.Response(200, json={"data": {"user": None}}),
            httpx.Response(200, json={"errors": [{"message": "Unavailable"}]}),
        ]
        for index, response in enumerate(bad):
            with self.subTest(index=index):
                self.reply = lambda request: response
                self.assertEqual((await self.fetch())["error_kind"], "upstream")
                self.now += server.FAILED_ATTEMPT_COOLDOWN_SECONDS
        self.assertEqual(len(self.calls), len(bad))

    async def test_cache_expiration(self):
        await self.fetch()
        self.now += server.CACHE_TTL_SECONDS - 1
        await self.fetch()
        self.assertEqual(len(self.calls), 1)
        self.now += 1
        await self.fetch()
        self.assertEqual(len(self.calls), 2)

    async def test_forced_refresh_cooldown(self):
        await self.fetch()
        self.now += server.FORCED_REFRESH_COOLDOWN_SECONDS - 1
        self.assertIn("refresh_note", await self.fetch(True))
        self.assertEqual(len(self.calls), 1)
        self.now += 1
        self.assertNotIn("refresh_note", await self.fetch(True))
        self.assertEqual(len(self.calls), 2)

    async def test_failed_attempt_cooldown(self):
        self.reply = lambda request: httpx.Response(503)
        self.assertEqual((await self.fetch())["status"], "error")
        self.now += server.FAILED_ATTEMPT_COOLDOWN_SECONDS - 1
        self.assertEqual((await self.fetch(True))["status"], "error")
        self.assertEqual(len(self.calls), 1)
        self.now += 1
        self.reply = lambda request: httpx.Response(200, json=payload())
        self.assertEqual((await self.fetch())["status"], "ok")
        self.assertEqual(len(self.calls), 2)

    async def test_stale_last_good(self):
        good = await self.fetch()
        self.now += server.CACHE_TTL_SECONDS
        self.reply = lambda request: httpx.Response(503)
        for refresh in (False, True, False):
            stale = await self.fetch(refresh)
            self.assertTrue(stale["stale"])
            self.assertEqual(stale["fetched_at"], good["fetched_at"])
            self.assertEqual(stale["weeks"], good["weeks"])
        self.assertEqual(len(self.calls), 2)

    async def test_concurrent_requests_share_success_or_failure(self):
        for code in (200, 503):
            with self.subTest(code=code):
                entered, release = asyncio.Event(), asyncio.Event()

                async def slow(request):
                    entered.set()
                    await release.wait()
                    return httpx.Response(code, json=payload())

                self.reply = slow
                callers = [asyncio.create_task(self.fetch(refresh=bool(i % 2))) for i in range(8)]
                await asyncio.wait_for(entered.wait(), 2)
                release.set()
                results = await asyncio.gather(*callers)
                self.assertTrue(all(result == results[0] for result in results))
                self.assertEqual(results[0]["stale"], code == 503)
                self.now += server.CACHE_TTL_SECONDS
        self.assertEqual(len(self.calls), 2)

    async def test_cancelled_caller_does_not_cancel_shared_fetch(self):
        entered, release = asyncio.Event(), asyncio.Event()

        async def slow(request):
            entered.set()
            await release.wait()
            return httpx.Response(200, json=payload())

        self.reply = slow
        first = asyncio.create_task(self.fetch())
        await asyncio.wait_for(entered.wait(), 2)
        first.cancel()
        with self.assertRaises(asyncio.CancelledError):
            await first
        release.set()
        self.assertEqual((await self.fetch())["status"], "ok")
        self.assertEqual(len(self.calls), 1)

    async def test_security_headers_on_success_validation_and_preflight(self):
        for response in (
            await self.client.get("/api/"),
            await self.client.get("/api/github/contributions", params={"refresh": "invalid"}),
            await self.client.options("/api/", headers={
                "Origin": ORIGIN, "Access-Control-Request-Method": "GET",
            }),
        ):
            self.assertEqual(response.headers["x-content-type-options"], "nosniff")
            self.assertEqual(response.headers["referrer-policy"], "no-referrer")
            self.assertEqual(response.headers["x-frame-options"], "DENY")
            self.assertIn("frame-ancestors 'none'", response.headers["content-security-policy"])

    async def test_cors_scope(self):
        allowed = await self.client.get("/api/", headers={"Origin": ORIGIN})
        self.assertEqual(allowed.headers["access-control-allow-origin"], ORIGIN)
        self.assertNotIn("access-control-allow-credentials", allowed.headers)
        rejected = await self.client.get("/api/", headers={"Origin": "https://unlisted.example"})
        self.assertNotIn("access-control-allow-origin", rejected.headers)
        for method, expected in (("GET", 200), ("POST", 400)):
            response = await self.client.options("/api/", headers={
                "Origin": ORIGIN, "Access-Control-Request-Method": method,
            })
            self.assertEqual(response.status_code, expected)

    def test_invalid_configuration(self):
        for env in ({"GITHUB_USERNAME": "../wrong"}, {"CORS_ORIGINS": "*"}, {"CORS_ORIGINS": "https://*.example.com"}, {"CORS_ORIGINS": ORIGIN + "/"}):
            with self.subTest(env=env), patch.dict(os.environ, env), self.assertRaises(RuntimeError):
                server.create_app()
