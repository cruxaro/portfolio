/* global expect, test */
import { CALENDAR_TIMEOUT_MS, calendarRetryDelay, parseCalendar } from "./githubCalendar";

test("budgets two finite requests for Render wake-up", () => {
  expect(CALENDAR_TIMEOUT_MS).toBe(40_000);
  expect(calendarRetryDelay(0, { name: "CalendarWakePage" })).toBe(45_000);
  expect(calendarRetryDelay(0, { response: { status: 503 } })).toBe(45_000);
  expect(calendarRetryDelay(0, { code: "ECONNABORTED" })).toBe(1_000);
  expect(calendarRetryDelay(0, new Error("Invalid JSON"))).toBe(1_000);
});

const day = { date: "2026-11-26", count: 4, level: "FIRST_QUARTILE", weekday: 4 };
const ok = {
  login: "test-login", status: "ok", stale: false, total: 4,
  weeks: [[day]], fetched_at: "2026-11-28T13:20:00.013005+00:00",
};

test("accepts a validated calendar including its original counts", () => {
  const result = parseCalendar({ ...ok, profile_url: "https://elsewhere.invalid" });
  expect(result).toMatchObject(ok);
  expect(result.profile_url).toBe("https://github.com/test-login");
});

test("accepts an actual stale calendar and its timestamp", () => {
  expect(parseCalendar({ ...ok, stale: true })).toMatchObject({ stale: true, fetched_at: ok.fetched_at });
});

test.each(["auth", "upstream", "rate_limit"])("accepts an explicit %s error without counts", (error_kind) => {
  expect(parseCalendar({ ...ok, status: "error", error_kind })).toEqual({
    login: ok.login, status: "error", profile_url: "https://github.com/test-login", error_kind,
  });
});

test("accepts a disconnected response without counts", () => {
  expect(parseCalendar({ ...ok, status: "unconfigured" })).toEqual({
    login: ok.login, status: "unconfigured", profile_url: "https://github.com/test-login",
  });
});

test.each([
  ["no body", undefined],
  ["invalid login", { ...ok, login: "../login" }],
  ["invalid status", { ...ok, status: "unknown" }],
  ["missing stale state", { ...ok, stale: undefined }],
  ["invalid total", { ...ok, total: -5 }],
  ["invalid timestamp", { ...ok, fetched_at: "2026-02-30T12:45:00Z" }],
  ["missing timezone", { ...ok, fetched_at: "2026-11-28T12:45:00" }],
  ["missing weeks", { ...ok, weeks: [] }],
  ["invalid day", { ...ok, weeks: [[{ ...day, date: "2026-02-30" }]] }],
  ["invalid Count", { ...ok, weeks: [[{ ...day, count: "4" }]] }],
  ["invalid level", { ...ok, weeks: [[{ ...day, level: "INVALID" }]] }],
  ["invalid weekday", { ...ok, weeks: [[{ ...day, weekday: 7 }]] }],
  ["duplicate dates", { ...ok, weeks: [[day], [day]] }],
  ["invalid error state", { ...ok, status: "error", error_kind: "unknown" }],
])("rejects %s", (_label, payload) => {
  expect(parseCalendar(payload)).toBeNull();
});
