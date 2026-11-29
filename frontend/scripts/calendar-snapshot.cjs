const { readFileSync } = require("node:fs");
const { origin } = require("../src/content/seo.json");
const { newerSnapshot, parseSnapshot, SNAPSHOT_FILE, SNAPSHOT_PATH } = require("../src/lib/githubCalendar.js");

async function readSnapshot(url, timeout) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(timeout), redirect: "error" });
    if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) return null;
    return parseSnapshot(await response.json());
  } catch {
    return null;
  }
}

async function snapshotForBuild(env = process.env) {
  const pagesProduction = env.CF_PAGES === "1" && env.CF_PAGES_BRANCH === "main";
  if (!pagesProduction && env.CALENDAR_SNAPSHOT_FILE) {
    const snapshot = parseSnapshot(JSON.parse(readFileSync(env.CALENDAR_SNAPSHOT_FILE, "utf8")));
    if (!snapshot) throw new Error("CALENDAR_SNAPSHOT_FILE must contain a complete successful contribution snapshot");
    return snapshot;
  }

  const production = pagesProduction || env.CALENDAR_REQUIRE_SNAPSHOT === "1";
  if (!production) return null;

  const [published, bundled] = await Promise.all([
    readSnapshot(origin + SNAPSHOT_PATH, 8_000),
    readSnapshot(origin + SNAPSHOT_FILE, 8_000),
  ]);
  const previous = newerSnapshot(bundled, published);
  if (previous) return previous;

  // A first release can seed itself through the existing server-side GitHub integration.
  const backend = (env.REACT_APP_BACKEND_URL ?? "").replace(/\/+$/, "");
  const seed = backend ? await readSnapshot(backend + "/api/github/contributions", 90_000) : null;
  if (seed) return seed;
  throw new Error("No valid calendar snapshot is available. Seed the Worker before promoting this production build.");
}

module.exports = { snapshotForBuild };
