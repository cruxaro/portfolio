const LEVELS = new Set([
  "NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE",
]);
const LOGIN = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;
const ERROR_KINDS = new Set(["auth", "rate_limit", "upstream"]);

export const SNAPSHOT_PATH = "/api/calendar-snapshot";
export const SNAPSHOT_FILE = "/calendar-snapshot.json";
export const SNAPSHOT_ELEMENT_ID = "github-calendar-snapshot";
export const SNAPSHOT_INTERVAL_MS = 60 * 60_000;
export const SNAPSHOT_LOGIN = "orivstelq";

const isCount = (value) => Number.isInteger(value) && value >= 0 && value <= 2 ** 31 - 1;

function isDay(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) {
    return false;
  }
  const day = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === value;
}

function isTimestamp(value) {
  return typeof value === "string"
    && /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.test(value)
    && isDay(value.slice(0, 10))
    && Number.isFinite(Date.parse(value));
}

export function parseCalendar(payload) {
  if (typeof payload?.login !== "string" || !LOGIN.test(payload.login)) return null;

  const { login, status, error_kind, stale, total, weeks, fetched_at, refresh_note } = payload;
  const base = { login, profile_url: `https://github.com/${login}`, status };
  if (status === "unconfigured") return base;
  if (status === "error") return ERROR_KINDS.has(error_kind) ? { ...base, error_kind } : null;

  if (
    status !== "ok"
    || typeof stale !== "boolean"
    || !isCount(total)
    || !isTimestamp(fetched_at)
    || !Array.isArray(weeks)
    || weeks.length < 1
    || weeks.length > 54
  ) return null;

  let previous = "";
  for (const week of weeks) {
    if (!Array.isArray(week) || week.length < 1 || week.length > 7) return null;
    for (const day of week) {
      if (
        !isDay(day?.date)
        || day.date <= previous
        || !isCount(day.count)
        || !LEVELS.has(day.level)
        || !Number.isInteger(day.weekday)
        || day.weekday < 0
        || day.weekday > 6
      ) return null;
      previous = day.date;
    }
  }

  return {
    ...base, stale, total, weeks, fetched_at,
    refresh_note: typeof refresh_note === "string" ? refresh_note : undefined,
  };
}

export function parseSnapshot(payload, now = Date.now()) {
  const data = parseCalendar(payload);
  if (data?.status !== "ok" || data.login !== SNAPSHOT_LOGIN || data.stale) return null;
  const fetched = Date.parse(data.fetched_at);
  if (fetched > now + 5 * 60_000) return null;

  const days = data.weeks.flat();
  if (days.length < 365 || days.length > 367) return null;
  // A valid zero-contribution year still has an entry for every day.
  for (let index = 0; index < days.length; index += 1) {
    const midnight = Date.parse(days[index].date);
    if (index > 0 && midnight - Date.parse(days[index - 1].date) !== 86_400_000) return null;
  }
  const endOfWindow = Date.parse(days.at(-1).date);
  const ageOfWindow = fetched - endOfWindow;
  if (ageOfWindow < -86_400_000 || ageOfWindow >= 2 * 86_400_000
      || days.reduce((sum, day) => sum + day.count, 0) !== data.total) return null;
  delete data.refresh_note;
  return data;
}

export function newerSnapshot(previous, received) {
  if (!previous || (received && Date.parse(received.fetched_at) > Date.parse(previous.fetched_at))) {
    return received;
  }
  return previous;
}

export function embeddedSnapshot(document) {
  const value = document.getElementById(SNAPSHOT_ELEMENT_ID)?.textContent;
  if (!value) return undefined;
  try {
    return parseSnapshot(JSON.parse(value)) ?? undefined;
  } catch {
    return undefined;
  }
}
