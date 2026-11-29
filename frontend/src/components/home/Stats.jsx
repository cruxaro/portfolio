import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { education } from "@/content/profile";

const stats = [
  { label: "Cumulative GPA", to: 3.5, decimals: 2 },
  { label: "Information Systems Coursework GPA", to: 3.88, decimals: 2 },
  { label: "Texas Merit Scholarship", to: 80000, prefix: "$", grouped: true },
  { label: "Semesters on the Dean's List", to: Number(education.honors[0].value) },
  { label: "Years of combined experience", to: 3, suffix: "+" },
];

const fmt = (s, v) => {
  const n = s.grouped ? Math.round(v).toLocaleString("en-US") : v.toFixed(s.decimals ?? 0);
  return `${s.prefix ?? ""}${n}${s.suffix ?? ""}`;
};

const DURATION = 1500;
const ease = (t) => 1 - (1 - t) ** 3; // ease-out cubic, never overshoots

/** Count-up statistics: runs once when the row is meaningfully visible; reduced motion shows final values. */
export const Stats = () => {
  const root = useRef(null);
  const nums = useRef([]);
  const reduce = useReducedMotion();

  useEffect(() => {
    const paint = (p) => stats.forEach((s, i) => { if (nums.current[i]) nums.current[i].textContent = fmt(s, s.to * p); });
    if (reduce) {
      paint(1);
      return undefined;
    }
    paint(0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const step = (now) => {
          const t = Math.min(1, (now - t0) / DURATION);
          paint(t === 1 ? 1 : ease(t));
          if (t < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.4 }
    );
    io.observe(root.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [reduce]);

  return (
    <div ref={root} className="mx-auto flex max-w-6xl flex-wrap justify-center gap-y-10 px-6" data-testid="home-stats">
      {stats.map((s, i) => (
        <div key={s.label} className="w-1/2 px-2 text-center sm:w-1/3 lg:w-1/5" data-testid={`home-stat-${i}`}>
          <p className="display relative text-[clamp(2.2rem,3.6vw,3.2rem)] tabular-nums">
            <span className="invisible" aria-hidden>{fmt(s, s.to)}</span>
            <span ref={(el) => { nums.current[i] = el; }} className="absolute inset-0" aria-hidden data-testid={`home-stat-value-${i}`}>{fmt(s, s.to)}</span>
            <span className="sr-only">{fmt(s, s.to)}</span>
          </p>
          <p className="mx-auto mt-1 max-w-[13rem] text-[16px] leading-snug text-ink/80 sm:text-[17px]">{s.label}</p>
        </div>
      ))}
    </div>
  );
};
