import { useRef } from "react";
import { motion, useInView, useTransform } from "framer-motion";
import { usePointer } from "./HeroArt";
import { Sparkle } from "@/components/site/Motion";
import { cn } from "@/lib/utils";

/** Brand plate carrying the project's official logo, sized to its true proportions. */
const Plate = ({ children }) => (
  <span className="absolute right-4 top-4 z-10 flex items-center rounded-full bg-beige px-4 py-2 shadow-sm">{children}</span>
);

const LogoPlate = ({ logo }) => (
  <Plate>
    <img src={logo.src} alt={logo.alt} className="h-5 w-auto sm:h-6" style={{ aspectRatio: logo.ratio }} loading="lazy" decoding="async" />
  </Plate>
);

// StudySpace wordmark rebuilt as live text from the supplied reference: clean sans-serif,
// semibold, charcoal, slightly tight tracking. System UI sans stack (closest match, no extra font download).
const StudySpaceWordmark = () => (
  <Plate>
    <span
      className="text-[17px] font-semibold leading-5 tracking-[-0.015em] text-[#2A2626] sm:text-[19px] sm:leading-6"
      style={{ fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, "Helvetica Neue", Arial, sans-serif' }}
      role="img"
      aria-label="StudySpace logo"
      data-testid="studyspace-wordmark"
    >
      StudySpace
    </span>
  </Plate>
);

/** Stylised Bag-in-Box syrup carton resting on a load-cell scale. The spout is capped: no tubing reaches the sensor. */
const BibBox = ({ x, level, delay, show, id }) => (
  <g transform={`translate(${x} 150)`}>
    <rect x="0" y="0" width="96" height="110" rx="10" fill="#2A2626" />
    <path d="M6 15h84" stroke="#FFF5EC" strokeOpacity=".18" strokeWidth="2" />
    <rect x="30" y="22" width="36" height="10" rx="5" fill="#FFB200" />
    <clipPath id={`bib-${id}`}>
      <rect x="14" y="44" width="24" height="54" rx="6" />
    </clipPath>
    <rect x="14" y="44" width="24" height="54" rx="6" fill="#463e3e" />
    <g clipPath={`url(#bib-${id})`}>
      <motion.rect x="14" width="24" height="60" fill="#FFF5EC" initial={{ y: 100 }} animate={{ y: show ? 98 - level : 100 }} transition={{ duration: 1.4, delay, ease: [0.2, 0.8, 0.2, 1] }} />
    </g>
    <rect x="48" y="48" width="34" height="6" rx="3" fill="#FFF5EC" opacity=".35" />
    <rect x="48" y="60" width="24" height="6" rx="3" fill="#FFF5EC" opacity=".2" />
    <circle cx="68" cy="90" r="9" fill="#E45220" />
    <circle cx="68" cy="90" r="3.5" fill="#2A2626" />
    {/* load-cell platform with its own small controller board */}
    <rect x="-8" y="113" width="112" height="11" rx="5.5" fill="#FFF5EC" />
    <rect x="2" y="124" width="10" height="7" rx="2" fill="#FFF5EC" />
    <rect x="84" y="124" width="10" height="7" rx="2" fill="#FFF5EC" />
    <rect x="40" y="116" width="16" height="5" rx="2" fill="#786DDC" />
  </g>
);

const Signal = ({ cx, cy, delay }) => (
  <g fill="none" stroke="#DE69A5" strokeWidth="5" strokeLinecap="round" className="anim-signal" style={{ animationDelay: `${delay}s` }}>
    <path d={`M${cx - 12} ${cy}a17 17 0 0 1 24 0`} />
    <path d={`M${cx - 22} ${cy - 10}a31 31 0 0 1 44 0`} />
  </g>
);

export const CoverBevSense = ({ className, logo }) => {
  const { x } = usePointer(50);
  const sx = useTransform(x, (v) => v * 10);
  const gx = useTransform(x, (v) => v * 6);
  const ref = useRef(null);
  const show = useInView(ref, { once: true, margin: "-40px" });
  return (
    <div ref={ref} className={cn("relative overflow-hidden bg-sun", className)} data-testid="cover-bevsense">
      {logo && <LogoPlate logo={logo} />}
      <svg viewBox="0 0 600 400" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <ellipse cx="300" cy="350" rx="290" ry="80" fill="#24134A" transform="rotate(-6 300 350)" />
        <ellipse cx="300" cy="350" rx="200" ry="46" fill="#3A2670" transform="rotate(-6 300 350)" />
        <path d="M40 78c60-30 110 20 170-10s110-50 170-10 110 30 180-20" fill="none" stroke="#2A2626" strokeWidth="3" strokeDasharray="6 8" strokeLinecap="round" opacity=".5" />
        <motion.g style={{ x: gx }}>
          <BibBox id="a" x={120} level={44} delay={0.1} show={show} />
          <BibBox id="b" x={252} level={18} delay={0.25} show={show} />
          <BibBox id="c" x={384} level={32} delay={0.4} show={show} />
          <Signal cx={168} cy={132} delay={0} />
          <Signal cx={300} cy={132} delay={0.6} />
          <Signal cx={432} cy={132} delay={1.2} />
        </motion.g>
      </svg>
      <motion.div style={{ x: sx }} className="absolute inset-0">
        <Sparkle className="absolute left-[8%] top-[62%] text-beige" size={22} />
        <Sparkle className="absolute right-[10%] top-[26%] text-coal" size={16} delay={1} />
        <Sparkle className="absolute right-[24%] bottom-[8%] text-beige" size={12} delay={2} />
      </motion.div>
    </div>
  );
};

export const CoverUnlink = ({ className, logo }) => {
  const { x, y } = usePointer(50);
  const bx = useTransform(x, (v) => v * -12);
  const by = useTransform(y, (v) => v * 8);
  return (
    <div className={cn("relative overflow-hidden bg-rose-soft", className)} data-testid="cover-unlink">
      {logo && <LogoPlate logo={logo} />}
      <svg viewBox="0 0 600 400" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <ellipse cx="300" cy="360" rx="300" ry="78" fill="#24134A" transform="rotate(5 300 360)" />
        {/* open chain link */}
        <g fill="none" strokeWidth="18" strokeLinecap="round">
          <path d="M268 222h-34a34 34 0 0 1 0-68h40" stroke="#2A2626" />
          <path d="M332 154h34a34 34 0 0 1 0 68h-40" stroke="#786DDC" />
        </g>
        <g fill="#FFF5EC">
          <circle cx="300" cy="188" r="5" />
        </g>
        {/* community dots */}
        <g>
          {[...Array(9)].map((_, i) => (
            <circle key={i} cx={120 + i * 45} cy={322 + (i % 2) * 14} r="9" fill={i % 3 === 0 ? "#FFB200" : i % 3 === 1 ? "#FFA9DA" : "#A498EB"} />
          ))}
        </g>
      </svg>
      {/* bubbles */}
      <motion.div style={{ x: bx, y: by }} className="absolute left-[9%] top-[16%] w-[34%]">
        <svg viewBox="0 0 200 140" aria-hidden>
          <path d="M20 10h160a14 14 0 0 1 14 14v70a14 14 0 0 1-14 14H70l-34 26 6-26H20A14 14 0 0 1 6 94V24a14 14 0 0 1 14-14z" fill="#FFF5EC" />
          <path d="M58 52c10-12 28-12 38-2 10-10 28-10 38 2-4 16-20 20-38 12-18 8-34 4-38-12z" fill="#2A2626" />
          <circle cx="78" cy="54" r="5" fill="#FFF5EC" />
          <circle cx="116" cy="54" r="5" fill="#FFF5EC" />
          <rect x="48" y="80" width="104" height="8" rx="4" fill="#2A2626" opacity=".2" />
        </svg>
      </motion.div>
      <motion.div style={{ x: useTransform(bx, (v) => -v), y: useTransform(by, (v) => -v) }} className="absolute right-[8%] top-[10%] w-[30%]">
        <svg viewBox="0 0 200 140" aria-hidden>
          <path d="M180 10H20A14 14 0 0 0 6 24v70a14 14 0 0 0 14 14h110l34 26-6-26h28a14 14 0 0 0 14-14V24a14 14 0 0 0-14-14z" fill="#2A2626" />
          <rect x="36" y="40" width="128" height="9" rx="4.5" fill="#FFB200" />
          <rect x="36" y="62" width="96" height="9" rx="4.5" fill="#FFF5EC" opacity=".5" />
          <rect x="36" y="84" width="112" height="9" rx="4.5" fill="#FFF5EC" opacity=".3" />
        </svg>
      </motion.div>
      <Sparkle className="absolute bottom-[30%] left-[46%] text-beige" size={20} delay={0.6} />
      <Sparkle className="absolute right-[10%] bottom-[16%] text-sun" size={14} delay={1.6} />
    </div>
  );
};

const Pin = ({ x, y, fill, delay = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className="anim-drift" style={{ animationDelay: `${delay}s`, transformBox: "fill-box" }}>
      <path d="M0 0c-17 0-30 13-30 29 0 22 30 49 30 49s30-27 30-49C30 13 17 0 0 0z" fill={fill} />
      <circle cx="0" cy="29" r="11" fill="#FFF5EC" />
    </g>
  </g>
);

/** Library arches, a lamp-lit desk with books, and location markers being searched. */
export const CoverStudySpace = ({ className }) => {
  const { x, y } = usePointer(50);
  const px = useTransform(x, (v) => v * -10);
  const py = useTransform(y, (v) => v * 6);
  return (
    <div className={cn("relative overflow-hidden bg-sun-soft", className)} data-testid="cover-studyspace">
      <StudySpaceWordmark />
      <svg viewBox="0 0 600 400" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
        {/* library windows */}
        {[90, 230, 370].map((wx) => (
          <g key={wx}>
            <path d={`M${wx} 230V110a70 70 0 0 1 140 0v120z`} fill="#3A2670" opacity=".9" />
            <path d={`M${wx + 70} 44v186M${wx} 150h140`} stroke="#FFD27A" strokeWidth="5" opacity=".35" />
          </g>
        ))}
        <ellipse cx="300" cy="372" rx="300" ry="70" fill="#24134A" transform="rotate(-4 300 372)" />
        {/* lamp light */}
        <path d="M420 132L340 286h196z" fill="#FFF5EC" opacity=".22" />
        {/* desk */}
        <rect x="70" y="282" width="460" height="16" rx="8" fill="#2A2626" />
        <rect x="104" y="298" width="12" height="62" rx="5" fill="#2A2626" />
        <rect x="484" y="298" width="12" height="62" rx="5" fill="#2A2626" />
        {/* lamp */}
        <path d="M470 282v-10h40v10z" fill="#786DDC" />
        <path d="M490 272l-34-92 -36 -20" fill="none" stroke="#786DDC" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M392 150l40-26 18 30-46 12z" fill="#786DDC" />
        <circle cx="420" cy="150" r="6" fill="#FFB200" />
        {/* books */}
        <rect x="132" y="258" width="128" height="24" rx="4" fill="#DE69A5" />
        <rect x="142" y="236" width="110" height="22" rx="4" fill="#786DDC" />
        <rect x="128" y="216" width="120" height="20" rx="4" fill="#E45220" />
        <rect x="150" y="224" width="70" height="4" rx="2" fill="#FFF5EC" opacity=".6" />
        <path d="M290 282c20-12 46-12 66 0v-6c-20-12-46-12-66 0z" fill="#FFF5EC" />
        <path d="M290 276c20-12 46-12 66 0" fill="none" stroke="#2A2626" strokeWidth="3" />
        <path d="M323 268v10" stroke="#2A2626" strokeWidth="3" />
      </svg>
      <motion.svg style={{ x: px, y: py }} viewBox="0 0 600 400" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <Pin x={300} y={70} fill="#DE69A5" />
        <Pin x={520} y={40} fill="#E45220" delay={1.2} />
        <Pin x={60} y={120} fill="#786DDC" delay={2.1} />
        {/* search lens */}
        <g transform="translate(150 70)">
          <circle cx="0" cy="0" r="36" fill="#FFF5EC" fillOpacity=".35" stroke="#2A2626" strokeWidth="10" />
          <path d="M26 26l34 34" stroke="#2A2626" strokeWidth="14" strokeLinecap="round" />
        </g>
      </motion.svg>
      <Sparkle className="absolute right-[30%] top-[18%] text-beige" size={18} delay={0.4} />
      <Sparkle className="absolute bottom-[12%] left-[10%] text-sun" size={14} delay={1.6} />
    </div>
  );
};

export const covers = { bevsense: CoverBevSense, unlink: CoverUnlink, studyspace: CoverStudySpace };
