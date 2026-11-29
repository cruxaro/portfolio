import asyncio
import logging
import os
import re
import time
from datetime import date, datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import urlsplit

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

load_dotenv(Path(__file__).with_name(".env"))
logger = logging.getLogger("portfolio")

GITHUB_GRAPHQL = "https://api.github.com/graphql"
GITHUB_USERNAME = re.compile(r"[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}")
LEVELS = {"NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"}
CACHE_TTL_SECONDS = 30 * 60
FORCED_REFRESH_COOLDOWN_SECONDS = 5 * 60
FAILED_ATTEMPT_COOLDOWN_SECONDS = 60
UPSTREAM_TIMEOUT_SECONDS = 10
REFRESH_NOTE = "Already up to date. Data refreshes at most every 5 minutes."

QUERY = """
query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays { date contributionCount contributionLevel weekday }
        }
      }
    }
  }
}
"""


class GitHubFailure(Exception):
    def __init__(self, kind: str, retry_after: float = 0):
        super().__init__(kind)
        self.kind = kind
        self.retry_after = retry_after


def _rate_limit_delay(headers: httpx.Headers, now: datetime) -> float:
    delays = [0.0]
    retry_after = headers.get("retry-after", "")
    if retry_after.isascii() and retry_after.isdecimal() and len(retry_after) <= 12:
        delays.append(float(retry_after))
    elif retry_after:
        try:
            delays.append((parsedate_to_datetime(retry_after) - now).total_seconds())
        except (ValueError, TypeError, OverflowError):
            pass

    reset = headers.get("x-ratelimit-reset", "")
    if headers.get("x-ratelimit-remaining") == "0" and reset.isascii() and reset.isdecimal() and len(reset) <= 12:
        delays.append(float(reset) - now.timestamp())
    return max(delays)


def _rate_limit_error(payload: dict) -> bool:
    errors = payload.get("errors", [])
    messages = [payload.get("message")]
    if isinstance(errors, list):
        for error in errors:
            if isinstance(error, dict):
                if error.get("type") == "RATE_LIMITED":
                    return True
                messages.append(error.get("message"))
    return any(isinstance(message, str) and "rate limit" in message.lower() for message in messages)


def _count(value: object) -> bool:
    return type(value) is int and 0 <= value <= 2**31 - 1


def _parse_calendar(payload: dict) -> dict:
    calendar = payload["data"]["user"]["contributionsCollection"]["contributionCalendar"]
    total, raw_weeks = calendar["totalContributions"], calendar["weeks"]
    if not _count(total) or not isinstance(raw_weeks, list) or not 1 <= len(raw_weeks) <= 54:
        raise ValueError("Invalid calendar")
    weeks = []
    previous_day = None
    for raw_week in raw_weeks:
        raw_days = raw_week["contributionDays"]
        if not isinstance(raw_days, list) or not 1 <= len(raw_days) <= 7:
            raise ValueError("Invalid calendar week")
        days = []
        for raw_day in raw_days:
            date_text, count = raw_day["date"], raw_day["contributionCount"]
            level, weekday = raw_day["contributionLevel"], raw_day["weekday"]
            day = date.fromisoformat(date_text)
            if (
                day.isoformat() != date_text
                or (previous_day is not None and day <= previous_day)
                or not _count(count)
                or level not in LEVELS
                or type(weekday) is not int
                or not 0 <= weekday <= 6
            ):
                raise ValueError("Invalid contribution day")
            days.append({"date": date_text, "count": count, "level": level, "weekday": weekday})
            previous_day = day
        weeks.append(days)
    return {"total": total, "weeks": weeks}


async def _fetch_calendar(token: str, login: str) -> tuple[dict, float]:
    now = datetime.now(timezone.utc)
    variables = {
        "login": login,
        "from": (now - timedelta(days=365)).isoformat(),
        "to": now.isoformat(),
    }
    async with asyncio.timeout(UPSTREAM_TIMEOUT_SECONDS):
        async with httpx.AsyncClient(timeout=UPSTREAM_TIMEOUT_SECONDS) as client:
            response = await client.post(
                GITHUB_GRAPHQL,
                json={"query": QUERY, "variables": variables},
                headers={"Authorization": f"Bearer {token}", "User-Agent": "portfolio-calendar"},
            )

    if response.status_code == 401:
        raise GitHubFailure("auth")
    try:
        payload = response.json()
    except ValueError:
        payload = {}
    if not isinstance(payload, dict):
        payload = {}

    rate_limited = response.headers.get("x-ratelimit-remaining") == "0"
    retry_after = _rate_limit_delay(response.headers, datetime.now(timezone.utc))
    if (
        response.status_code == 429
        or _rate_limit_error(payload)
        or (response.status_code == 403 and (rate_limited or "retry-after" in response.headers))
        or (payload.get("errors") and rate_limited)
    ):
        raise GitHubFailure("rate_limit", retry_after)
    if response.status_code == 403:
        raise GitHubFailure("auth")
    if not response.is_success or payload.get("errors"):
        raise GitHubFailure("upstream", retry_after)
    return _parse_calendar(payload), retry_after if rate_limited else 0


class Calendar:
    def __init__(self, login: str, token: str):
        self.login = login
        self.token = token
        self.base = {"login": login, "profile_url": f"https://github.com/{login}"}
        self.data = None
        self.success_at = 0.0
        self.retry_at = 0.0
        self.error_kind = None
        self.pending = None

    def _fallback(self) -> dict:
        if self.data is not None:
            return {**self.base, **self.data, "status": "ok", "stale": True}
        return {**self.base, "status": "error", "error_kind": self.error_kind or "rate_limit"}

    async def _update(self) -> dict:
        try:
            data, delay = await _fetch_calendar(self.token, self.login)
        except (GitHubFailure, TimeoutError, httpx.HTTPError, ValueError, TypeError, KeyError) as exc:
            self.error_kind = exc.kind if isinstance(exc, GitHubFailure) else "upstream"
            delay = exc.retry_after if isinstance(exc, GitHubFailure) else 0
            self.retry_at = time.monotonic() + max(FAILED_ATTEMPT_COOLDOWN_SECONDS, delay)
            logger.warning("GitHub calendar fetch failed (%s): %s", self.error_kind, type(exc).__name__)
            return self._fallback()
        else:
            self.data = {**data, "fetched_at": datetime.now(timezone.utc).isoformat()}
            self.success_at = time.monotonic()
            self.retry_at = self.success_at + delay
            self.error_kind = None
            return {**self.base, **self.data, "status": "ok", "stale": False}
        finally:
            self.pending = None

    async def get(self, refresh: bool) -> dict:
        if not self.token:
            return {**self.base, "status": "unconfigured"}

        now = time.monotonic()
        age = now - self.success_at
        fresh = self.data is not None and age < CACHE_TTL_SECONDS
        forced_too_soon = refresh and age < FORCED_REFRESH_COOLDOWN_SECONDS
        if fresh and (not refresh or forced_too_soon):
            if self.error_kind is not None:
                return self._fallback()
            result = {**self.base, **self.data, "status": "ok", "stale": False}
            if forced_too_soon:
                result["refresh_note"] = REFRESH_NOTE
            return result
        if now < self.retry_at:
            return self._fallback()

        # No await before publishing the task. All callers on this worker share it.
        if self.pending is None:
            self.pending = asyncio.create_task(self._update())
        return await asyncio.shield(self.pending)


def _allowed_origins() -> list[str]:
    origins = [origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://127.0.0.1:3000").split(",")]
    origins = [origin for origin in origins if origin]
    for origin in origins:
        try:
            parsed = urlsplit(origin)
            port = parsed.port
            if (
                parsed.scheme not in {"http", "https"}
                or not parsed.hostname
                or parsed.username is not None
                or "*" in origin
                or any(char.isspace() for char in origin)
                or parsed.netloc not in {parsed.hostname, f"{parsed.hostname}:{port}", f"[{parsed.hostname}]", f"[{parsed.hostname}]:{port}"}
                or origin != f"{parsed.scheme}://{parsed.netloc}"
            ):
                raise ValueError
        except ValueError:
            raise RuntimeError("CORS_ORIGINS must contain exact HTTP(S) origins.") from None
    return origins


def create_app() -> FastAPI:
    login = os.getenv("GITHUB_USERNAME", "orivstelq").strip()
    if not GITHUB_USERNAME.fullmatch(login):
        raise RuntimeError("GITHUB_USERNAME must be a valid GitHub login.")
    calendar = Calendar(login, os.getenv("GITHUB_TOKEN", "").strip())
    api = FastAPI(openapi_url=None, docs_url=None, redoc_url=None)
    api.add_middleware(
        CORSMiddleware,
        allow_origins=_allowed_origins(),
        allow_methods=["GET"],
        allow_headers=[],
        allow_credentials=False,
    )

    @api.middleware("http")
    async def response_security(request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'"
        return response

    @api.get("/api/")
    async def root():
        return {"message": "ok"}

    @api.get("/api/github/contributions")
    async def github_contributions(refresh: bool = False):
        return await calendar.get(refresh)

    return api


app = create_app()
