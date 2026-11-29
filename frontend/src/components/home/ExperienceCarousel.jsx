import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { experience } from "@/content/profile";
import { cn } from "@/lib/utils";

const bg = { sun: "bg-sun text-coal", rose: "bg-rose-soft text-coal", lav: "bg-lav text-plum-deep" };

/** Colour-panel slider modelled on the reference testimonial carousel (counter + progress bars). */
export const ExperienceCarousel = () => {
  const [i, setI] = useState(0);
  const go = (d) => setI((v) => (v + d + experience.length) % experience.length);
  const e = experience[i];

  return (
    <div className={cn("relative overflow-hidden rounded-[32px] transition-colors duration-700", bg[e.tone])} data-testid="experience-carousel">
      <div className="grid min-h-[460px] gap-8 p-8 sm:p-12 lg:grid-cols-[0.8fr_1.2fr] lg:p-16">
        <AnimatePresence mode="wait">
          <motion.div key={e.id + "-l"} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.45 }} className="flex flex-col justify-between">
            <span aria-hidden="true" className={cn("display text-[9rem] leading-none opacity-25 sm:text-[12rem]", e.tone === "lav" && "text-beige")}>0{i + 1}</span>
            <div>
              <p className="text-xl font-bold">{e.company}</p>
              {e.dates && <p className="mt-1 text-sm">{e.dates}</p>}
            </div>
          </motion.div>
        </AnimatePresence>
        <AnimatePresence mode="wait">
          <motion.div key={e.id + "-r"} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.5, delay: 0.05 }} className="flex flex-col justify-center">
            <p className="eyebrow">{i === 0 ? "Most recent" : "Earlier"}</p>
            <h3 className="display mt-4 text-[clamp(2.4rem,4.6vw,4.4rem)]" data-testid="experience-carousel-role">
              {e.role.split(" ").slice(0, -1).join(" ")} <em>{e.role.split(" ").slice(-1)}</em>
            </h3>
            <p className="mt-5 max-w-xl text-lg">{e.summary}</p>
            {e.project && (
              <Link to={e.project.to} className="mt-6 inline-flex w-fit items-center gap-2 border-b-2 border-current pb-0.5 font-semibold" data-testid="experience-carousel-project-link">
                {e.project.label} <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between px-8 pb-8 sm:px-12 lg:px-16">
        <div className="flex items-center gap-3">
          {experience.map((x, k) => (
            <button key={x.id} type="button" onClick={() => setI(k)} aria-label={`Show ${x.company}`} aria-pressed={k === i} data-testid={`experience-carousel-dot-${k}`} className={cn("h-1.5 rounded-full bg-current transition-all duration-500", k === i ? "w-12" : "w-6 opacity-75 hover:opacity-100")} />
          ))}
          <span className="ml-2 text-sm font-semibold" data-testid="experience-carousel-counter">{i + 1}/{experience.length}</span>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => go(-1)} aria-label="Previous role" data-testid="experience-carousel-prev" className="flex h-11 w-11 items-center justify-center rounded-full bg-coal/15 transition-transform hover:-translate-x-0.5">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next role" data-testid="experience-carousel-next" className="flex h-11 w-11 items-center justify-center rounded-full bg-coal/15 transition-transform hover:translate-x-0.5">
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
