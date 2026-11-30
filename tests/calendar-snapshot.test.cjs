const assert = require("node:assert/strict");
const { test } = require("node:test");
const { exampleSnapshot } = require("./calendar-fixture.cjs");
const { snapshotForBuild } = require("../frontend/scripts/calendar-snapshot.cjs");
const { newerSnapshot, parseSnapshot } = require("../frontend/src/lib/githubCalendar.js");
const { default: worker } = require("../frontend/worker/calendar.mjs");

const hour = 60 * 60_000;
const seed = exampleSnapshot(Date.now() - hour);
const snapshotUrl = "https://sidbajoji.dev/api/calendar-snapshot";
const previousUrl = "https://sidbajoji.dev/calendar-snapshot.json";
const buildEnv = { CF_PAGES: "1", CF_PAGES_BRANCH: "main", REACT_APP_BACKEND_URL: "https://render.invalid" };

function githubResponse(snapshot) {
  return Response.json({ data: { user: { login: snapshot.login, contributionsCollection: {
    contributionCalendar: {
      totalContributions: snapshot.total,
      weeks: snapshot.weeks.map((week) => ({ contributionDays: week.map((day) => ({
        date: day.date,
        contributionCount: day.count,
        contributionLevel: day.level,
        weekday: day.weekday,
      })) })),
    },
  } } } });
}

function kv(initial = null) {
  let stored = initial;
  let writes = 0;
  return {
    async get() { return stored; },
    async put(_key, value) { stored = JSON.parse(value); writes += 1; },
    writes: () => writes,
  };
}

test("only complete, ordered snapshots for the intended account pass validation", () => {
  assert.equal(parseSnapshot({ ...seed, upstreamToken: "fixture" }).upstreamToken, undefined);
  assert.ok(parseSnapshot(exampleSnapshot(Date.now(), 0)));
  for (const payload of [
    { ...seed, weeks: [] },
    { ...seed, weeks: seed.weeks.slice(1) },
    { ...seed, total: -1 },
    { ...seed, total: 0 },
    { ...seed, login: "other" },
    { ...seed, fetched_at: new Date(Date.now() + hour).toISOString() },
    { ...seed, stale: true },
    { ...seed, status: "error" },
  ]) assert.equal(parseSnapshot(payload), null);
  assert.equal(newerSnapshot(seed, { ...seed }), seed);
  assert.equal(newerSnapshot(seed, exampleSnapshot(Date.now() - 2 * hour)), seed);
  assert.equal(newerSnapshot(seed, null), seed);
});

test("build prefers the latest valid snapshot and never reads Render when there is one", async (t) => {
  const current = exampleSnapshot();
  const requests = [];
  t.mock.method(globalThis, "fetch", async (url) => {
    requests.push(url);
    return Response.json(url === snapshotUrl ? current : seed);
  });
  assert.equal((await snapshotForBuild({
    ...buildEnv, CALENDAR_SNAPSHOT_FILE: "local-fixture-must-not-be-read.json",
  })).fetched_at, current.fetched_at);
  assert.deepEqual(requests.sort(), [snapshotUrl, previousUrl].sort());
});

test("build keeps last deployed snapshot when edge is down or returns incomplete data", async (t) => {
  for (const unavailable of [() => new Response(null, { status: 503 }), () => Response.json({ ...seed, weeks: [] })]) {
    const backend = t.mock.method(globalThis, "fetch", async (url) => {
      assert.ok([snapshotUrl, previousUrl].includes(url));
      return url === snapshotUrl ? unavailable() : Response.json(seed);
    });
    assert.equal((await snapshotForBuild(buildEnv)).fetched_at, seed.fetched_at);
    backend.mock.restore();
  }
});

test("first production build seeds through the legacy backend or fails closed", async (t) => {
  let render = seed;
  t.mock.method(globalThis, "fetch", async (url) => url === "https://render.invalid/api/github/contributions" && render
    ? Response.json(render) : new Response("not found", { status: 404 }));
  assert.equal((await snapshotForBuild(buildEnv)).fetched_at, seed.fetched_at);
  render = null;
  await assert.rejects(snapshotForBuild(buildEnv), /No valid calendar snapshot/);
  assert.equal(await snapshotForBuild({}), null);
});

test("cron reads official GitHub, persists a complete snapshot, and skips repeat delivery", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.now() });
  const store = kv(seed);
  const env = { CALENDAR_SNAPSHOTS: store, GITHUB_TOKEN: "fixture-token" };
  const upstream = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "https://api.github.com/graphql");
    assert.equal(options.method, "POST");
    assert.equal(options.redirect, "manual");
    assert.equal(options.headers.Authorization, "Bearer fixture-token");
    assert.ok(options.signal instanceof AbortSignal);
    assert.equal(JSON.parse(options.body).variables.login, "orivstelq");
    return githubResponse(exampleSnapshot(Date.now(), 2));
  });
  const tick = { scheduledTime: Date.now() };
  await worker.scheduled(tick, env);
  await worker.scheduled(tick, env);
  assert.equal(upstream.mock.callCount(), 1);
  assert.equal(store.writes(), 1);
  const response = await worker.fetch(new Request(snapshotUrl), env);
  assert.ok(response.ok);
  const data = await response.json();
  assert.equal(data.total, 730);
  assert.equal(JSON.stringify(data).includes("fixture-token"), false);
  assert.equal(upstream.mock.callCount(), 1);
  t.mock.timers.tick(hour);
  await worker.scheduled({ scheduledTime: Date.now() }, env);
  assert.equal(upstream.mock.callCount(), 2);
  assert.equal(store.writes(), 2);
  assert.equal((await store.get()).fetched_at, new Date().toISOString());
});

for (const [name, failure] of [
  ["timeout", () => Promise.reject(new DOMException("upstream did not respond", "TimeoutError"))],
  ["redirect", () => new Response(null, { status: 302, headers: { Location: "https://redirect.invalid" } })],
  ["rate limit", () => new Response(null, { status: 429 })],
  ["GraphQL rate limit", () => Response.json({ errors: [{ type: "RATE_LIMITED" }] })],
  ["outage", () => new Response(null, { status: 503 })],
  ["malformed JSON", () => new Response("{")],
  ["incomplete graph", () => githubResponse({ ...seed, weeks: [] })],
]) {
  test(`cron preserves a persisted snapshot on ${name}`, async (t) => {
    const store = kv(seed);
    const env = { CALENDAR_SNAPSHOTS: store, GITHUB_TOKEN: "fixture-token" };
    const upstream = t.mock.method(globalThis, "fetch", failure);
    await assert.rejects(worker.scheduled({ scheduledTime: Date.now() }, env), /GitHub/);
    assert.equal(store.writes(), 0);
    const response = await worker.fetch(new Request(snapshotUrl), env);
    assert.equal((await response.json()).fetched_at, seed.fetched_at);
    assert.equal(upstream.mock.callCount(), 1);
  });
}

test("cron reports a rejected upstream response without logging its contents or credentials", async (t) => {
  const store = kv(seed);
  const env = { CALENDAR_SNAPSHOTS: store, GITHUB_TOKEN: "fixture-private-token" };
  const info = t.mock.method(console, "info", () => {});
  const errors = t.mock.method(console, "error", () => {});
  t.mock.method(globalThis, "fetch", async () => Response.json({
    message: "upstream-private-body",
  }, { status: 401 }));
  await assert.rejects(worker.scheduled({ scheduledTime: Date.now() }, env), /github_http/);
  assert.equal(store.writes(), 0);
  assert.deepEqual(info.mock.calls.map(({ arguments: args }) => args[1].stage),
    ["scheduled", "bindings", "kv_read", "github_request", "github_http"]);
  assert.equal(info.mock.calls.at(-1).arguments[1].status, 401);
  assert.deepEqual(errors.mock.calls[0].arguments, ["calendar.refresh.failed", { stage: "github_http", kind: "Error" }]);
  const serialized = JSON.stringify([...info.mock.calls, ...errors.mock.calls].map(({ arguments: args }) => args));
  assert.doesNotMatch(serialized, /fixture-private-token|upstream-private-body|Authorization/);
});

test("public reader returns no synthetic graph on an empty or unreachable durable store", async () => {
  const request = new Request(snapshotUrl);
  const response = await worker.fetch(request, { CALENDAR_SNAPSHOTS: kv() });
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), { status: "unavailable" });
  const missing = await worker.fetch(request, {});
  assert.equal(missing.status, 503);
  assert.equal((await worker.fetch(new Request(snapshotUrl, { method: "POST" }), {})).status, 405);
});
