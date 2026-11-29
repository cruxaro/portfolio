import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { CloudBank, Disc } from "@/components/art/Discs";
import { Sparkle, Reveal } from "@/components/site/Motion";

/** Dusk-sky transition from the plum hero into the beige page, with drifting illustrated discs. */
export const SkyTransition = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], [60, -80]);
  const y2 = useTransform(scrollYProgress, [0, 1], [20, -140]);
  const r1 = useTransform(scrollYProgress, [0, 1], [-30, 10]);

  return (
    <section ref={ref} className="relative -mt-px" data-testid="home-sky">
      <div className="relative h-[70vh] min-h-[460px] overflow-hidden" style={{ background: "linear-gradient(180deg,#24134A 0%,#5B3A9E 22%,#B48FD6 52%,#F6C3E4 78%,rgb(var(--paper)) 100%)" }}>
        <motion.div style={{ y: y1, rotate: r1 }} className="absolute left-[6%] top-[38%] w-[18vw] min-w-[110px] max-w-[260px]">
          <Disc tone="sun" kind="data" size={240} tilt={-58} className="h-auto w-full" />
        </motion.div>
        <motion.div style={{ y: y2 }} className="absolute right-[8%] top-[22%] w-[14vw] min-w-[96px] max-w-[210px]">
          <div className="anim-drift"><Disc tone="rose" kind="code" size={200} tilt={12} className="h-auto w-full" /></div>
        </motion.div>
        <motion.div style={{ y: y1 }} className="absolute left-[46%] top-[8%] w-[8vw] min-w-[60px] max-w-[120px]">
          <Disc tone="lav" kind="ai" size={120} tilt={24} className="h-auto w-full" />
        </motion.div>
        <Sparkle className="absolute left-[12%] top-[20%] text-beige" size={22} />
        <Sparkle className="absolute right-[26%] top-[50%] text-beige" size={16} delay={1.5} />
        <CloudBank className="absolute -bottom-px left-0 h-40 w-full sm:h-56" />
      </div>
      <Reveal className="relative -mt-6 bg-paper pb-10 text-center">
        <h2 className="display text-[clamp(3rem,6.5vw,6rem)]">Step inside.</h2>
      </Reveal>
    </section>
  );
};
