import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/** Four-point sparkle used across the site, as on the reference. */
export const Sparkle = ({ className, size = 18, delay = 0, color = "currentColor" }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={cn("anim-twinkle pointer-events-none", className)}
    style={{ animationDelay: `${delay}s` }}
    aria-hidden
  >
    <path d="M12 0c.9 6.2 5.1 10.6 12 12-6.9 1.4-11.1 5.8-12 12-.9-6.2-5.1-10.6-12-12C6.9 10.6 11.1 6.2 12 0z" fill={color} />
  </svg>
);

/** Fade/slide in once when scrolled into view. */
export const Reveal = ({ children, delay = 0, y = 28, className, as = "div", ...rest }) => {
  const M = motion[as];
  return (
    <M
      className={className}
      {...rest}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </M>
  );
};

/** Headline whose words rise in sequence. Pass words; italic words are wrapped as {it:"word"}. */
export const RiseHeadline = ({ lines, className, delay = 0, testId }) => (
  <h1 className={cn("display", className)} data-testid={testId}>
    {lines.map((line, li) => (
      <span key={li} className="block overflow-hidden pb-[0.08em]">
        {line.map((w, wi) => {
          const italic = typeof w === "object";
          return (
            <motion.span
              key={wi}
              className={cn("inline-block", italic && "serif-it")}
              initial={{ y: "105%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.9, delay: delay + li * 0.12 + wi * 0.05, ease: [0.2, 0.8, 0.2, 1] }}
            >
              {italic ? w.it : w}
              {wi < line.length - 1 ? "\u00A0" : ""}
            </motion.span>
          );
        })}
      </span>
    ))}
  </h1>
);
