import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Music } from "lucide-react";
import { appleMusicUrl, initialMoments, moreMoments } from "@/content/moments";

const ALL = [...initialMoments, ...moreMoments];

const GAP = 6;

/** Width of the mosaic container, kept current with one ResizeObserver. */
const useWidth = () => {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    setW(el.clientWidth);
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
};

/**
 * Puzzle layout: photos fill rows edge to edge at their true proportions (no cropping, no gaps).
 * Each row is scaled so its photos exactly span the width; a short last row joins the row above.
 */
const pack = (items, width, target) => {
  const rows = [];
  let row = [];
  let ratio = 0;
  items.forEach((it) => {
    row.push(it);
    ratio += it.w / it.h;
    if (ratio * target + GAP * (row.length - 1) >= width) {
      rows.push(row);
      row = [];
      ratio = 0;
    }
  });
  if (row.length) {
    // a short leftover row is rebalanced with the row above into two even rows
    if (rows.length && ratio * target < width * 0.7) {
      const both = [...rows.pop(), ...row];
      const half = both.reduce((s, it) => s + it.w / it.h, 0) / 2;
      let acc = 0;
      const cut = both.findIndex((it) => (acc += it.w / it.h) >= half) + 1;
      rows.push(both.slice(0, cut), both.slice(cut));
    } else rows.push(row);
  }
  return rows.filter((r) => r.length).map((r) => {
    const sum = r.reduce((s, it) => s + it.w / it.h, 0);
    return { h: (width - GAP * (r.length - 1)) / sum, items: r };
  });
};

const Tile = ({ it, h, reducedMotion }) => (
  <motion.figure
    initial={reducedMotion ? false : { opacity: 0, y: 14 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.1 }}
    transition={reducedMotion ? { duration: 0 } : { duration: 0.7, delay: (it.order % 6) * 0.06, ease: [0.2, 0.8, 0.2, 1] }}
    className="group shrink-0 overflow-hidden rounded-[6px] bg-ink/10"
    style={{ height: h, width: (h * it.w) / it.h }}
    data-testid={`moment-${it.id}`}
  >
    <img
      src={it.src}
      alt={`Personal photograph ${it.n} of ${ALL.length}`}
      width={it.w}
      height={it.h}
      loading="lazy"
      decoding="async"
      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
    />
  </motion.figure>
);

export const Moments = () => {
  const [box, width] = useWidth();
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const phone = width > 0 && width < 640;
  const start = phone ? initialMoments.slice(0, 8) : initialMoments;
  const rest = phone ? [...initialMoments.slice(8), ...moreMoments] : moreMoments;
  const rows = useMemo(
    () =>
      width
        ? pack((open ? [...start, ...rest] : start).map((it, i) => ({ ...it, order: i, n: ALL.indexOf(it) + 1 })), width, phone ? 150 : width < 1024 ? 210 : 250)
        : [],
    [open, width] // eslint-disable-line react-hooks/exhaustive-deps
  );

  return (
    <section className="px-4 py-24 sm:px-11" data-testid="home-moments" aria-labelledby="moments-title">
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 id="moments-title" className="display hover-float text-[clamp(2.6rem,5.4vw,4.75rem)]">
              Beyond the <em>code.</em>
            </h2>
            <p className="mt-5 text-lg text-ink/75 sm:text-xl">
              Outside of writing code, I spend a lot of time listening to music, exploring new places, and capturing moments along the way.
            </p>
          </div>
          <a href={appleMusicUrl} target="_blank" rel="noopener noreferrer" className="pill border border-ink/25 text-ink hover:bg-ink hover:text-paper" data-testid="moments-apple-music-link">
            <Music className="h-4 w-4" /> Find me on Apple Music <ArrowUpRight className="pill-arrow h-4 w-4" />
          </a>
        </div>

        <div ref={box} className="flex flex-col" style={{ gap: GAP }} data-testid="moments-mosaic">
          {rows.map((r, i) => (
            <div key={i} className="flex" style={{ gap: GAP }}>
              {r.items.map((it) => (
                <Tile key={it.id} it={it} h={r.h} reducedMotion={reducedMotion} />
              ))}
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="pill border border-ink/25 text-ink hover:bg-ink hover:text-paper" data-testid="moments-more-button">
            {open ? "Show fewer" : "More moments"}
          </button>
        </div>
      </div>
    </section>
  );
};
