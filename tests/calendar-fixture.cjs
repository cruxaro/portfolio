// Test-only data. Production builds read an actual snapshot from GitHub-backed sources.
function exampleSnapshot(timestamp = Date.now(), count = 1) {
  const last = Date.parse(new Date(timestamp).toISOString().slice(0, 10));
  const weeks = [];
  for (let offset = 364; offset >= 0; offset -= 1) {
    const date = new Date(last - offset * 86_400_000);
    if (!weeks.length || date.getUTCDay() === 0) weeks.push([]);
    weeks.at(-1).push({
      date: date.toISOString().slice(0, 10),
      count,
      level: count ? "FIRST_QUARTILE" : "NONE",
      weekday: date.getUTCDay(),
    });
  }
  return {
    login: "orivstelq",
    status: "ok",
    stale: false,
    weeks,
    total: 365 * count,
    fetched_at: new Date(timestamp).toISOString(),
  };
}

module.exports = { exampleSnapshot };
