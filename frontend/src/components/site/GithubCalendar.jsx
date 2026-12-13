import { memo, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { format, parseISO } from "date-fns";
import { Github, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { profile } from "@/content/profile";
import {
  embeddedSnapshot, newerSnapshot, parseSnapshot, SNAPSHOT_INTERVAL_MS, SNAPSHOT_PATH,
} from "@/lib/githubCalendar";

const QUERY_KEY = ["github-contribution-snapshot"];
const initialSnapshot = embeddedSnapshot(document);

const LEVEL_CLS = {
  NONE: "bg-ink/10",
  FIRST_QUARTILE: "bg-sun-soft",
  SECOND_QUARTILE: "bg-sun",
  THIRD_QUARTILE: "bg-ember",
  FOURTH_QUARTILE: "bg-plum dark:bg-lav-soft",
};
const LEGEND = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];

const plural = (n) => `${n.toLocaleString()} contribution${n === 1 ? "" : "s"}`;

const MonthRow = memo(({ weeks }) => (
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
));

const Grid = memo(({ weeks, selected, onHover, onPick }) => (
  <div className="flex gap-[var(--gap)]" role="group" aria-label="GitHub contribution calendar">
    {weeks.map((w, wi) => (
      <div key={wi} className="flex flex-col gap-[var(--gap)]">
        {w.map((d) => (
            <button
              key={d.date}
              type="button"
              aria-label={`${plural(d.count)} on ${format(parseISO(d.date), "PPP")}`}
              onMouseEnter={() => onHover(d.date)}
              onFocus={() => onHover(d.date)}
              onClick={() => onPick(d.date)}
              className={cn(
                "h-[var(--cell)] w-[var(--cell)] rounded-[3px] transition-transform duration-150 hover:scale-[1.35] focus:scale-[1.35]",
                LEVEL_CLS[d.level],
                selected === d.date && "ring-2 ring-ink ring-offset-1 ring-offset-paper"
              )}
            />
        ))}
      </div>
    ))}
  </div>
));

export const GithubCalendar = () => {
  const queryClient = useQueryClient();
  const { data, isFetching, refetch } = useQuery({
    queryKey: QUERY_KEY,
    initialData: initialSnapshot,
    initialDataUpdatedAt: initialSnapshot && Date.parse(initialSnapshot.fetched_at),
    enabled: Boolean(initialSnapshot),
    staleTime: SNAPSHOT_INTERVAL_MS,
    refetchInterval: SNAPSHOT_INTERVAL_MS,
    gcTime: 2 * SNAPSHOT_INTERVAL_MS,
    retry: false,
    queryFn: async () => {
      // Let the bounded request finish across route changes or Strict Mode remounts.
      const response = await axios.get(SNAPSHOT_PATH, {
        timeout: 8_000,
        headers: { "Cache-Control": "no-cache" },
      });
      const snapshot = parseSnapshot(response.data);
      if (!snapshot) throw new Error("No successful GitHub snapshot was returned");
      return newerSnapshot(queryClient.getQueryData(QUERY_KEY), snapshot);
    },
  });
  const [hover, setHover] = useState(null);
  const [picked, setPicked] = useState(null);
  const scroller = useRef(null);
  const hasSnapshot = Boolean(data);
  const days = useMemo(() => new Map(data?.weeks.flat().map((day) => [day.date, day])), [data?.weeks]);
  const active = days.get(hover) || days.get(picked);

  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, [hasSnapshot]);

  return (
    <div className="rounded-[28px] bg-paper-2 p-6 sm:p-10" data-testid="github-calendar">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-ink/75">
            {data ? `12-month snapshot from @${data.login}` : "GitHub contributions"}
          </p>
          <p className="display mt-2 text-5xl sm:text-6xl" data-testid="github-calendar-total">
            {data ? (
              <>
                {data.total.toLocaleString()}
                <span className="serif-it ml-3 text-2xl text-ink/75 sm:text-3xl">contributions</span>
              </>
            ) : null}
          </p>
        </div>
        <a href={profile.github.url} target="_blank" rel="noopener noreferrer" className="pill bg-coal text-beige" data-testid="github-calendar-profile-link">
          <Github className="h-4 w-4" /> @{profile.github.handle}
        </a>
      </div>

      <div className="relative">
        <div ref={scroller} className="mt-8 overflow-x-auto pb-2 [--cell:11px] [--gap:3px] sm:[--cell:13px] lg:[--cell:15px] lg:[--gap:4px]">
          {data ? (
            <div className="w-max">
              <MonthRow weeks={data.weeks} />
              <Grid weeks={data.weeks} selected={picked} onHover={setHover} onPick={setPicked} />
            </div>
          ) : (
            <p className="grid min-h-[120px] place-items-center text-center text-[15px]" data-testid="github-calendar-unavailable">
              View my current GitHub profile for recent activity.
            </p>
          )}
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm">
        <p className="min-h-[1.25rem] font-medium" data-testid="github-calendar-day-detail" aria-live="polite">
          {active ? (
            <>
              <span className="font-semibold">{plural(active.count)}</span> on {format(parseISO(active.date), "EEEE, MMMM d, yyyy")}
            </>
          ) : data ? (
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
        {data && (
          <span data-testid="github-calendar-refreshed">
            Last updated{" "}
            <time dateTime={data.fetched_at}>{format(parseISO(data.fetched_at), "MMM d, yyyy 'at' h:mm a")}</time>
          </span>
        )}
        <button
          type="button"
          onClick={() => refetch({ cancelRefetch: false })}
          disabled={!data || isFetching}
          className="inline-flex items-center gap-1 font-semibold text-ink hover:text-[#ad3915] disabled:opacity-50 dark:hover:text-[#f38559]"
          data-testid="github-calendar-refresh-button"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden /> Refresh
        </button>
      </div>
    </div>
  );
};
