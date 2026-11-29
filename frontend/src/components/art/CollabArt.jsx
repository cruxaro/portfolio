import { useEffect, useRef, useState } from "react";
import { Sparkle } from "@/components/site/Motion";
import { cn } from "@/lib/utils";

/** Pauses this artwork's CSS animations while it is off-screen (browsers already pause hidden tabs). */
const useOffscreenPause = () => {
  const ref = useRef(null);
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setPaused(!e.isIntersecting), { rootMargin: "100px 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, paused ? "true" : undefined];
};

const Rotor = ({ cx, r, fill, ring, delay }) => (
  <g transform={`translate(${cx} 150)`}>
    <g className="anim-rotor" style={{ animationDelay: `${delay}s`, transformBox: "fill-box", transformOrigin: "center" }}>
      <circle r={r} fill={fill} />
      {[...Array(26)].map((_, i) => (
        <rect key={i} x="-2" y={-r + 4} width="4" height="12" rx="2" fill={ring} transform={`rotate(${(360 / 26) * i})`} />
      ))}
      <circle r={r * 0.42} fill="#2A2626" />
      <circle r={r * 0.14} fill={ring} />
    </g>
  </g>
);

/** Three cipher rotors over a row of typewriter-style keys, with a mapping trace between them. */
export const EnigmaArt = ({ className }) => {
  const [ref, paused] = useOffscreenPause();
  return (
  <div ref={ref} data-anim-paused={paused} className={cn("relative overflow-hidden bg-coal", className)} data-testid="art-enigma-machine">
    <svg viewBox="0 0 600 340" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <path d="M60 150h480" stroke="#FFF5EC" strokeOpacity=".12" strokeWidth="40" strokeLinecap="round" />
      <Rotor cx={180} r={78} fill="#FFB200" ring="#2A2626" delay={0} />
      <Rotor cx={300} r={78} fill="#A498EB" ring="#2A2626" delay={-6} />
      <Rotor cx={420} r={78} fill="#FFA9DA" ring="#2A2626" delay={-12} />
      <path d="M120 262c40-30 80 20 120-6s80-34 120-4 80 18 120-10" fill="none" stroke="#FFB200" strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" />
      {"QWERTZUIO".split("").map((k, i) => (
        <g key={k} transform={`translate(${108 + i * 48} 300)`}>
          <circle r="18" fill="#FFF5EC" />
          <circle r="18" fill="none" stroke="#786DDC" strokeWidth="3" />
          <text y="6" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700" fontSize="17" fill="#2A2626">{k}</text>
        </g>
      ))}
    </svg>
    <Sparkle className="absolute left-[8%] top-[14%] text-sun" size={16} />
    <Sparkle className="absolute right-[9%] top-[22%] text-beige" size={12} delay={1.3} />
  </div>
  );
};

const Piece = ({ x, y, fill, king }) => (
  <g transform={`translate(${x} ${y})`} fill={fill}>
    <path d="M-20 0h40l-6-12h-28z" />
    <path d="M-11 -12c0-16 4-26 11-30 7 4 11 14 11 30z" />
    {king ? <path d="M-3 -58h6v8h8v6h-8v8h-6v-8h-8v-6h8z" /> : <circle cy="-48" r="9" />}
  </g>
);

/** A chessboard in balance: an evaluation bar sits near zero while one pawn steps between adjacent squares. */
export const MonkFishArt = ({ className }) => {
  const [ref, paused] = useOffscreenPause();
  return (
  <div ref={ref} data-anim-paused={paused} className={cn("relative overflow-hidden bg-lav-soft", className)} data-testid="art-monkfish">
    <svg viewBox="0 0 600 340" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <ellipse cx="300" cy="318" rx="290" ry="60" fill="#24134A" />
      <g transform="translate(300 214) scale(1 .5) rotate(45)">
        {[...Array(36)].map((_, i) => {
          const r = Math.floor(i / 6);
          const c = i % 6;
          return <rect key={i} x={-120 + c * 40} y={-120 + r * 40} width="40" height="40" fill={(r + c) % 2 ? "#3A2670" : "#FFF5EC"} />;
        })}
      </g>
      <Piece x={248} y={206} fill="#2A2626" king />
      <Piece x={352} y={206} fill="#FFF5EC" king />
      <Piece x={200} y={232} fill="#2A2626" />
      <g className="anim-pawn-step" data-testid="monkfish-moving-pawn">
        <Piece x={400} y={232} fill="#FFF5EC" />
      </g>
      {/* evaluation bar, balanced */}
      <g transform="translate(540 40)">
        <rect width="24" height="200" rx="12" fill="#2A2626" />
        <rect y="100" width="24" height="100" rx="12" fill="#FFF5EC" />
        <rect y="96" width="24" height="8" fill="#FFB200" className="anim-eval" />
      </g>
      <path d="M70 70h120M130 70v-22" stroke="#2A2626" strokeWidth="6" strokeLinecap="round" />
      <path d="M70 70l-16 34h32zM190 70l-16 34h32z" fill="#FFB200" />
    </svg>
    <Sparkle className="absolute left-[46%] top-[10%] text-beige" size={16} delay={0.8} />
  </div>
  );
};

export const collabArt = { enigma: EnigmaArt, monkfish: MonkFishArt };
