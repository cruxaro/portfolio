import { parseSnapshot, SNAPSHOT_LOGIN, SNAPSHOT_PATH } from "../src/lib/githubCalendar.js";

const SNAPSHOT_KEY = "github-contributions-v1";
const UPSTREAM_TIMEOUT_MS = 12_000;
const YEAR_MS = 365 * 86_400_000;
const QUERY = `
query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    login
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
`;

function json(body, status = 200) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": status === 200 ? "public, max-age=60" : "no-store",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
    },
  });
}

async function fetchGitHub(token, report) {
  const now = Date.now();
  report("github_request");
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    // workerd supports manual redirects. Reject 3xx below instead of forwarding the token.
    redirect: "manual",
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "portfolio-calendar",
    },
    body: JSON.stringify({
      query: QUERY,
      variables: {
        login: SNAPSHOT_LOGIN,
        from: new Date(now - YEAR_MS).toISOString(),
        to: new Date(now).toISOString(),
      },
    }),
  });
  report("github_http", { status: response.status });
  if (!response.ok) throw new Error("GitHub did not serve the calendar");
  report("github_json");
  const payload = await response.json();
  const user = payload?.data?.user;
  const calendar = user?.contributionsCollection?.contributionCalendar;
  const errors = payload?.errors;
  const valid = (errors === undefined || (Array.isArray(errors) && errors.length === 0))
    && Array.isArray(calendar?.weeks);
  report("graphql_validation", { valid });
  if (!valid) throw new Error("GitHub returned an incomplete calendar");
  const snapshot = parseSnapshot({
    login: user.login,
    status: "ok",
    stale: false,
    total: calendar.totalContributions,
    fetched_at: new Date().toISOString(),
    weeks: calendar.weeks.map((week) => Array.isArray(week?.contributionDays)
      ? week.contributionDays.map((day) => ({
        date: day?.date,
        count: day?.contributionCount,
        level: day?.contributionLevel,
        weekday: day?.weekday,
      }))
      : null),
  });
  report("snapshot_validation", { valid: Boolean(snapshot) });
  if (!snapshot) throw new Error("GitHub returned an invalid calendar");
  return snapshot;
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== SNAPSHOT_PATH) return json({ status: "not_found" }, 404);
    if (request.method !== "GET") return json({ status: "method_not_allowed" }, 405);
    try {
      const snapshot = parseSnapshot(await env.CALENDAR_SNAPSHOTS.get(SNAPSHOT_KEY, "json"));
      if (snapshot) return json(snapshot);
    } catch {
      // A failed KV read leaves the Pages build snapshot usable.
    }
    return json({ status: "unavailable" }, 503);
  },

  async scheduled(controller, env) {
    let stage = "scheduled";
    const report = (step, fields) => {
      stage = step;
      console.info("calendar.refresh", { stage, ...fields });
    };
    try {
      report("scheduled", { scheduledTime: controller.scheduledTime });
      const store = env.CALENDAR_SNAPSHOTS;
      const token = env.GITHUB_TOKEN;
      const hasKv = typeof store?.get === "function" && typeof store?.put === "function";
      const hasToken = typeof token === "string" && token.length > 0;
      report("bindings", { kv: hasKv, github: hasToken });
      if (!hasKv || !hasToken) throw new Error("A calendar binding is unavailable");
      report("kv_read");
      const previous = parseSnapshot(await store.get(SNAPSHOT_KEY, "json"));
      if (previous && Date.parse(previous.fetched_at) >= controller.scheduledTime) {
        report("duplicate_skipped");
        return;
      }
      const snapshot = await fetchGitHub(token, report);
      // One writer runs hourly. Never expire or replace the last success on failure.
      report("kv_write");
      await store.put(SNAPSHOT_KEY, JSON.stringify(snapshot));
      report("kv_write_complete", { fetchedAt: snapshot.fetched_at });
    } catch (error) {
      const name = error?.name;
      const kind = ["AbortError", "TimeoutError", "SyntaxError", "TypeError"].includes(name) ? name : "Error";
      // Runtime errors and upstream responses can contain request details. Report only fixed fields.
      console.error("calendar.refresh.failed", { stage, kind });
      throw new Error(`GitHub calendar refresh failed at ${stage} (${kind})`);
    }
  },
};
