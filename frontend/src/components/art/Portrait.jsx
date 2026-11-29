import { motion, useTransform } from "framer-motion";
import { usePointer } from "./HeroArt";
import { Disc } from "./Discs";
import { Sparkle } from "@/components/site/Motion";
import { cn } from "@/lib/utils";

// Approved HD transparent portrait (Curly-Haired Portrait Cutout.png, 941 x 1672), served locally without modification.
const PORTRAIT_SRC = "/img/portrait.png";
const PORTRAIT_WEBP_SMALL = "/img/portrait-v1-480.webp";
const PORTRAIT_WEBP_FULL = "/img/portrait-v1-941.webp";

/**
  * Photograph cut-out set into a sun-coloured arch on a plum portal.
 * Pointer moves the layers at different depths; on touch the discs drift on their own.
 */
export const Portrait = ({ className }) => {
  const { x, y } = usePointer(60);
  const px = useTransform(x, (v) => v * 8);
  const py = useTransform(y, (v) => v * 5);
  const bx = useTransform(x, (v) => v * -14);
  const by = useTransform(y, (v) => v * -10);

  return (
    <div className={cn("relative mx-auto aspect-[3/4] w-full max-w-[430px]", className)} data-testid="intro-portrait">
      <svg viewBox="0 0 460 120" className="absolute bottom-0 left-0 w-full" aria-hidden>
        <ellipse cx="230" cy="60" rx="226" ry="54" fill="#24134A" transform="rotate(-5 230 60)" />
      </svg>
      <div className="absolute inset-x-[9%] bottom-[7%] top-[6%] overflow-hidden rounded-t-full bg-sun">
        {/* full arch width so the shoulders meet both sides; the lower sweater runs past the arch base */}
        <picture className="absolute left-1/2 top-[-2%] w-[102%] -translate-x-1/2">
          <source
            type="image/webp"
            srcSet={`${PORTRAIT_WEBP_SMALL} 480w, ${PORTRAIT_WEBP_FULL} 941w`}
            sizes="(min-width: 640px) 360px, min(360px, calc(84vw - 40px))"
          />
          <motion.img
            src={PORTRAIT_SRC}
            alt="Photograph of Sidharth Bajoji"
            width="941"
            height="1672"
            loading="lazy"
            decoding="async"
            style={{ x: px, y: py }}
            className="block w-full select-none"
            draggable="false"
          />
        </picture>
      </div>
      <motion.div style={{ x: bx, y: by }} className="pointer-events-none absolute -left-2 top-[14%] w-[22%]">
        <div className="anim-drift"><Disc tone="rose" kind="code" size={110} tilt={-16} className="h-auto w-full" /></div>
      </motion.div>
      <motion.div style={{ x: bx, y: by }} className="pointer-events-none absolute -right-1 top-[46%] w-[19%]">
        <div className="anim-drift" style={{ animationDelay: "1.4s" }}><Disc tone="lav" kind="ai" size={96} tilt={18} className="h-auto w-full" /></div>
      </motion.div>
      <Sparkle className="absolute right-[16%] top-[4%] text-plum dark:text-beige" size={22} />
      <Sparkle className="absolute bottom-[3%] left-[30%] text-beige" size={14} delay={1.2} />
      <Sparkle className="absolute bottom-[5%] right-[26%] text-beige" size={10} delay={2.2} />
    </div>
  );
};
