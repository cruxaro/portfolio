import { useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from "framer-motion";

/** Normalised pointer position (-1..1) as springy motion values. Static when motion is reduced. */
export const usePointer = (stiffness = 80) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return undefined;
    const onMove = (e) => {
      x.set((e.clientX / window.innerWidth) * 2 - 1);
      y.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, x, y]);
  return { x: useSpring(x, { stiffness, damping: 18 }), y: useSpring(y, { stiffness, damping: 18 }) };
};

/** Hero artwork: a "data moon" whose core follows the visitor's pointer, circled by an orbit of nodes. */
export const HeroLens = ({ className }) => {
  const { x, y } = usePointer(90);
  const coreX = useTransform(x, (v) => v * 34);
  const coreY = useTransform(y, (v) => v * 22);
  const tiltX = useTransform(x, (v) => v * 6);
  const glintX = useTransform(x, (v) => v * 10);

  return (
    <motion.div className={className} style={{ rotate: tiltX }} data-testid="hero-artwork">
      <svg viewBox="0 0 320 200" className="h-full w-full overflow-visible" aria-hidden>
        {/* orbit */}
        <g className="origin-center" style={{ transformBox: "fill-box" }}>
          <ellipse cx="160" cy="100" rx="152" ry="44" fill="none" stroke="#A498EB" strokeOpacity=".55" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" />
        </g>
        {/* moon */}
        <ellipse cx="160" cy="100" rx="94" ry="70" fill="#FFF5EC" />
        <motion.g style={{ x: coreX, y: coreY }}>
          <circle cx="160" cy="100" r="44" fill="#FFA9DA" />
          <circle cx="160" cy="100" r="29" fill="#2A2626" />
          <motion.circle cx="146" cy="88" r="7" fill="#FFF5EC" style={{ x: glintX }} />
          <circle cx="176" cy="114" r="3.4" fill="#FFF5EC" />
        </motion.g>
        {/* lid crescent keeps it friendly, not anatomical */}
        <path d="M66 100c18-46 170-46 188 0" fill="none" stroke="#24134A" strokeOpacity=".08" strokeWidth="10" strokeLinecap="round" />
      </svg>
      {/* orbiting nodes */}
      <div className="anim-orbit absolute inset-0">
        <span className="absolute left-[2%] top-[46%] h-5 w-5 rounded-full bg-sun shadow-[0_0_0_6px_rgba(255,178,0,.18)]" />
        <span className="absolute right-[4%] top-[40%] h-3.5 w-3.5 rounded-full bg-lav-soft" />
      </div>
    </motion.div>
  );
};

/** Two broad lavender ribbons sweeping across the plum hero, echoing the reference's swoosh bands. */
export const HeroRibbons = () => {
  const { x } = usePointer(30);
  const shift = useTransform(x, (v) => v * -18);
  return (
    <motion.svg style={{ x: shift }} className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <path d="M-120 820C220 520 640 420 1000 330s520-210 720-330" fill="none" stroke="#3A2670" strokeWidth="150" strokeLinecap="round" />
      <path d="M1180 -60c-60 260 20 520 260 700s260 260 260 260" fill="none" stroke="#3A2670" strokeWidth="110" strokeLinecap="round" opacity=".8" />
    </motion.svg>
  );
};
