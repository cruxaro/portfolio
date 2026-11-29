import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { format, parseISO } from "date-fns";
import { Github, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { CALENDAR_TIMEOUT_MS, calendarRetryDelay, parseCalendar } from "@/lib/githubCalendar";

const API = `${(process.env.REACT_APP_BACKEND_URL || "").replace(/\/+$/, "")}/api`;

const LEVEL_CLS = {
  NONE: "bg-ink/10",
  FIRST_QUARTILE: "bg-sun-soft",
  SECOND_QUARTILE: "bg-sun",
  THIRD_QUARTILE: "bg-ember",
  FOURTH_QUARTILE: "bg-plum dark:bg-lav-soft",
};
const LEGEND = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];

let forceNext = false;
// Last good calendar, kept for the whole visit so a failed refresh never blanks real data (even after remounting).
let lastGood = null;
const fetchCalendar = async ({ signal }) => {
  const response = await axios.get(`${API}/github/contributions`, {
    params: forceNext ? { refresh: true } : {},
    timeout: CALENDAR_TIMEOUT_MS,
    signal,
  });
  if (response.headers["content-type"]?.startsWith("text/html")) {
    const error = new Error("Calendar endpoint returned a loading page");
    error.name = "CalendarWakePage";
    throw error;
  }
  const data = parseCalendar(response.data);
  if (!data) throw new Error("Invalid GitHub calendar response");
  if (data.status === "ok") lastGood = data;
  return data;
};

const plural = (n) => `${n.toLocaleString()} contribution${n === 1 ? "" : "s"}`;

const MonthRow = ({ weeks }) => (
  <div className="relative mb-1.5 h-4 text-[11px] text-ink/75" aria-hidden>
    {weeks.map((w, i) => {
      const first = w[0] && parseISO(w[0].date);
      const show = first && (i === 0 || first.getDate() <= 7);
      return show && i < weeks.length - 1 ? (
        <span key={i} className="absolute" style={{ left: `calc(${i} * (var(--cell) + var(--gap)))` }}>
          {format(first, "MMM")}
        </span>
      ) : null;
    })}
  </div>
);

const Grid = ({ weeks, selected, onHover, onPick, empty }) => (
  <div className="flex gap-[var(--gap)]" role={empty ? undefined : "group"} aria-label={empty ? undefined : "GitHub contribution calendar"} aria-hidden={empty || undefined}>
    {weeks.map((w, wi) => (
      <div key={wi} className="flex flex-col gap-[var(--gap)]">
        {w.map((d) =>
          empty ? (
            <span key={d.date} className="h-[var(--cell)] w-[var(--cell)] rounded-[3px] bg-ink/[0.07]" />
          ) : (
            <button
              key={d.date}
              type="button"
              aria-label={`${plural(d.count)} on ${format(parseISO(d.date), "PPP")}`}
              onMouseEnter={() => onHover(d)}
              onFocus={() => onHover(d)}
              onClick={() => onPick(d)}
              className={cn(
                "h-[var(--cell)] w-[var(--cell)] rounded-[3px] transition-transform duration-150 hover:scale-[1.35] focus:scale-[1.35]",
                LEVEL_CLS[d.level],
                selected?.date === d.date && "ring-2 ring-ink ring-offset-1 ring-offset-paper"
              )}
            />
          )
        )}
      </div>
    ))}
  </div>
);

/** Skeleton weeks for the unconfigured/error state: structure only, never values. */
const blankWeeks = () => {
  const today = new Date();
  const start = new Date(today);
  start.setDate(start.getDate() - 364 - start.getDay());
  return Array.from({ length: 53 }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const dt = new Date(start);
      dt.setDate(start.getDate() + w * 7 + d);
      return { date: format(dt, "yyyy-MM-dd") };
    })
  );
};

export const GithubCalendar = () => {
  const { data: raw, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ["gh-cal"], queryFn: fetchCalendar, staleTime: 10 * 60_000,
    retry: 1, retryDelay: calendarRetryDelay,
  });
  // Keep the last good calendar: a failed refresh must never replace real data with an empty state.
  const data = raw?.status === "ok" ? raw : lastGood ?? raw;
  const refreshFailed = !!raw?.stale || (!!lastGood && (isError || (raw && raw.status !== "ok")));
  const [hover, setHover] = useState(null);
  const [picked, setPicked] = useState(null);
  const scroller = useRef(null);
  const ok = data?.status === "ok";
  const weeks = useMemo(() => (ok ? data.weeks : blankWeeks()), [ok, data]);
  const active = hover || picked;

  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, [weeks]);

  const profileUrl = data?.profile_url || "https://github.com/orivstelq";

  return (
    <div className="rounded-[28px] bg-paper-2 p-6 sm:p-10" data-testid="github-calendar">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-ink/75">Last 12 months on GitHub</p>
          <p className="display mt-2 text-5xl sm:text-6xl" data-testid="github-calendar-total">
            {ok ? (
              <>
                {data.total.toLocaleString()}
                <span className="serif-it ml-3 text-2xl text-ink/75 sm:text-3xl">contributions</span>
              </>
            ) : (
              <span className="serif-it text-3xl text-ink/75 sm:text-4xl">Not connected yet</span>
            )}
          </p>
        </div>
        <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="pill bg-coal text-beige" data-testid="github-calendar-profile-link">
          <Github className="h-4 w-4" /> @{data?.login || "orivstelq"}
        </a>
      </div>

      <div className="relative">
        <div ref={scroller} className="mt-8 overflow-x-auto pb-2 [--cell:11px] [--gap:3px] sm:[--cell:13px] lg:[--cell:15px] lg:[--gap:4px]">
          <div className="w-max">
            <MonthRow weeks={weeks} />
            <Grid weeks={weeks} selected={picked} onHover={setHover} onPick={setPicked} empty={!ok} />
          </div>
        </div>
        {!ok && !isLoading && (
          <div className="absolute inset-0 flex items-center justify-center p-4" data-testid="github-calendar-unavailable">
            <p className="max-w-md rounded-2xl bg-paper px-5 py-4 text-center text-[15px] shadow-lg">
              {data?.status === "unconfigured"
                ? "Live contribution data will appear here once the GitHub connection is configured. Until then, the full history is on my profile."
                : data?.error_kind === "auth"
                ? "GitHub rejected the access token, so live data is unavailable. The full history is on my profile."
                : "GitHub is not responding right now, so live contribution data is unavailable. Please check back shortly."}
            </p>
          </div>
        )}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm">
        <p className="min-h-[1.25rem] font-medium" data-testid="github-calendar-day-detail" aria-live="polite">
          {ok && active ? (
            <>
              <span className="font-semibold">{plural(active.count)}</span> on {format(parseISO(active.date), "EEEE, MMMM d, yyyy")}
            </>
          ) : ok ? (
            "Hover or tap a day for details."
          ) : null}
        </p>
        <div className="flex items-center gap-1.5 text-ink/75" aria-hidden>
          Less
          {LEGEND.map((l) => (
            <span key={l} className={cn("h-3 w-3 rounded-[3px]", LEVEL_CLS[l])} />
          ))}
          More
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-ink/10 pt-4 text-xs text-ink/75">
        <span data-testid="github-calendar-refreshed">
          {ok ? `Last refreshed ${format(parseISO(data.fetched_at), "MMM d, yyyy 'at' h:mm a")}${data.stale ? ", showing last saved copy" : ""}` : "Not yet refreshed"}
        </span>
        <button
          type="button"
          onClick={async () => {
            forceNext = true;
            try {
              await refetch();
            } finally {
              forceNext = false;
            }
          }}
          disabled={isFetching}
          className="inline-flex items-center gap-1 font-semibold text-ink hover:text-[#ad3915] disabled:opacity-50 dark:hover:text-[#f38559]"
          data-testid="github-calendar-refresh-button"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", isFetching && "animate-spin")} /> Refresh
        </button>
        {data?.refresh_note && <span data-testid="github-calendar-refresh-note">{data.refresh_note}</span>}
        {refreshFailed && !isFetching && (
          <span className="text-[#ad3915] dark:text-[#f38559]" role="status" data-testid="github-calendar-refresh-failed">
            Couldn't refresh just now, showing the last saved data.
          </span>
        )}
      </div>
    </div>
  );
};
