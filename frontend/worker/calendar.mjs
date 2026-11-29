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

async function fetchGitHub(token) {
  if (!token) throw new Error("GitHub calendar refresh requires a Worker secret");
  const now = Date.now();
  let payload;
  try {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      redirect: "error",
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
    if (!response.ok) throw new Error("GitHub did not serve the calendar");
    payload = await response.json();
  } catch {
    throw new Error("GitHub calendar request failed");
  }
  const user = payload?.data?.user;
  const calendar = user?.contributionsCollection?.contributionCalendar;
  const errors = payload?.errors;
  if ((errors !== undefined && (!Array.isArray(errors) || errors.length)) || !Array.isArray(calendar?.weeks)) {
    throw new Error("GitHub returned an incomplete calendar");
  }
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
    const store = env.CALENDAR_SNAPSHOTS;
    const previous = parseSnapshot(await store.get(SNAPSHOT_KEY, "json"));
    if (previous && Date.parse(previous.fetched_at) >= controller.scheduledTime) return;
    const snapshot = await fetchGitHub(env.GITHUB_TOKEN);
    // One writer runs hourly. Never expire or replace the last success on failure.
    await store.put(SNAPSHOT_KEY, JSON.stringify(snapshot));
  },
};
