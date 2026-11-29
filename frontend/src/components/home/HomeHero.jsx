import { HeroLens, HeroRibbons } from "@/components/art/HeroArt";
import { Sparkle, RiseHeadline } from "@/components/site/Motion";
import { Pill } from "@/components/site/Pill";
import { Fragment } from "react";
import { motion } from "framer-motion";
import { profile } from "@/content/profile";

const sparkles = [
  ["left-[9%] top-[38%]", 20, 0],
  ["left-[6%] bottom-[16%]", 16, 1.4],
  ["left-[27%] bottom-[8%]", 12, 0.7],
  ["right-[29%] top-[36%]", 24, 2],
  ["right-[22%] bottom-[10%]", 18, 1],
  ["right-[8%] top-[60%]", 12, 2.6],
];

export const HomeHero = () => (
  <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-plum text-beige" data-testid="home-hero">
    <HeroRibbons />
    {sparkles.map(([pos, size, d], i) => (
      <Sparkle key={i} className={`absolute ${pos} text-beige/90`} size={size} delay={d} />
    ))}
    <div className="relative mx-auto w-full max-w-6xl px-6 pb-16 pt-32 text-center">
      <motion.div initial={{ opacity: 0, scale: 0.85, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 1, ease: [0.2, 0.8, 0.2, 1] }}>
        <HeroLens className="relative mx-auto h-[120px] w-[210px] sm:h-[150px] sm:w-[260px]" />
      </motion.div>
      <RiseHeadline
        delay={0.25}
        testId="home-hero-title"
        className="mt-10 text-[clamp(2.9rem,7.6vw,7.9rem)]"
        lines={[["I", "build", "software"], ["that", "connects", { it: "ideas," }], [{ it: "data" }, "&", "the", "real", "world."]]}
      />
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1 }}
        className="mx-auto mt-8 max-w-2xl text-lg text-beige/80 sm:text-xl"
        data-testid="home-hero-subtitle"
      >
        <span className="block">
          {profile.positioning.split(" | ").map((p, i, a) => (
            <Fragment key={p}>
              <span className="whitespace-nowrap">
                {p}
                {i < a.length - 1 && <span className="pl-1.5 text-beige/45 sm:pl-2">|</span>}
              </span>{" "}
            </Fragment>
          ))}
        </span>
        <span className="mt-2 block text-base text-beige/60 sm:text-lg">Based in {profile.location}</span>
      </motion.p>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 1.15 }} className="mt-9 flex flex-wrap justify-center gap-3">
        <Pill to="/projects" testId="hero-see-work-button">See my work</Pill>
      </motion.div>
    </div>
  </section>
);
