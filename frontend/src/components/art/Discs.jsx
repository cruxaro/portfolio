import { motion, useTransform } from "framer-motion";
import { usePointer } from "./HeroArt";
import { Sparkle } from "@/components/site/Motion";

const palette = {
  rose: { face: "#FFA9DA", rim: "#DE69A5", ink: "#2A2626" },
  sun: { face: "#FFB200", rim: "#E9781B", ink: "#2A2626" },
  lav: { face: "#8F7CF0", rim: "#5B47C9", ink: "#FFF5EC" },
  ember: { face: "#FF7A45", rim: "#C2410C", ink: "#2A2626" },
};

const Glyph = ({ kind, color }) => {
  const s = { fill: "none", stroke: color, strokeWidth: 7, strokeLinecap: "round", strokeLinejoin: "round" };
  if (kind === "code") return <path d="M40 52 24 66l16 14M80 52l16 14-16 14M66 46l-12 40" {...s} />;
  if (kind === "data")
    return (
      <g {...s}>
        <ellipse cx="60" cy="48" rx="22" ry="8" />
        <path d="M38 48v32c0 4.4 9.8 8 22 8s22-3.6 22-8V48M38 64c0 4.4 9.8 8 22 8s22-3.6 22-8" />
      </g>
    );
  if (kind === "ai") return <path d="M60 36c2 14 10 22 24 24-14 2-22 10-24 24-2-14-10-22-24-24 14-2 22-10 24-24z" fill={color} />;
  return (
    <g {...s}>
      <circle cx="60" cy="72" r="5" fill={color} />
      <path d="M46 58a20 20 0 0 1 28 0M36 48a34 34 0 0 1 48 0" />
    </g>
  );
};

/** A tilted, illustrated coin, an original take on the reference's 3D-ish disc illustrations. */
export const Disc = ({ tone = "sun", kind = "data", size = 120, tilt = -14, className }) => {
  const c = palette[tone];
  return (
    <svg viewBox="0 0 120 130" width={size} height={size * 1.08} className={className} style={{ transform: `rotate(${tilt}deg)` }} aria-hidden>
      <ellipse cx="66" cy="68" rx="50" ry="56" fill={c.rim} />
      <ellipse cx="60" cy="64" rx="50" ry="56" fill={c.face} />
      <ellipse cx="60" cy="64" rx="40" ry="45" fill="none" stroke={c.rim} strokeOpacity=".45" strokeWidth="3" />
      <g transform="translate(0 0)">
        <Glyph kind={kind} color={c.ink} />
      </g>
    </svg>
  );
};

/** Disc resting on a starry plum "portal" oval, as in the reference's three-reasons row. */
export const PortalDisc = ({ tone, kind, testId }) => {
  const { x, y } = usePointer(60);
  const dx = useTransform(x, (v) => v * 8);
  const dy = useTransform(y, (v) => v * 6);
  return (
    <div className="relative mx-auto h-[250px] w-[270px]" data-testid={testId}>
      <svg viewBox="0 0 270 140" className="absolute bottom-0 left-0 w-full" aria-hidden>
        <defs>
          <linearGradient id={`p-${kind}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2A2626" />
            <stop offset="1" stopColor="#5B2FD1" />
          </linearGradient>
        </defs>
        <ellipse cx="135" cy="70" rx="132" ry="58" transform="rotate(-12 135 70)" fill={`url(#p-${kind})`} />
      </svg>
      <Sparkle className="absolute bottom-10 left-[38%] text-beige" size={22} />
      <Sparkle className="absolute bottom-24 right-[22%] text-beige" size={14} delay={1.2} />
      <Sparkle className="absolute bottom-8 right-[30%] text-beige" size={10} delay={2} />
      <div className="absolute left-1/2 top-0 -translate-x-1/2">
        <motion.div style={{ x: dx, y: dy }}>
          <Disc tone={tone} kind={kind} size={150} className="transition-transform duration-500 hover:-translate-y-2" />
        </motion.div>
      </div>
    </div>
  );
};

/** Beige cloud bank that dissolves the sky into the page. */
export const CloudBank = ({ className, soft = true }) => (
  <svg viewBox="0 0 1600 260" preserveAspectRatio="none" className={className} aria-hidden>
    <g fill="rgb(var(--paper))">
      <circle cx="40" cy="170" r="110" />
      <circle cx="190" cy="200" r="90" />
      <circle cx="330" cy="215" r="70" />
      <circle cx="560" cy="210" r="90" />
      <circle cx="700" cy="190" r="70" />
      <circle cx="900" cy="215" r="80" />
      <circle cx="1060" cy="200" r="60" />
      <circle cx="1260" cy="180" r="90" />
      <circle cx="1420" cy="150" r="100" />
      <circle cx="1560" cy="190" r="100" />
      <rect x="0" y="210" width="1600" height="60" />
    </g>
    <g fill="rgb(var(--paper))" opacity={soft ? 0.55 : 0}>
      <circle cx="420" cy="150" r="80" />
      <circle cx="1150" cy="140" r="90" />
      <circle cx="800" cy="160" r="70" />
    </g>
  </svg>
);
