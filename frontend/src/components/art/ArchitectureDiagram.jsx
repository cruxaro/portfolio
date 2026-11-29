import { motion } from "framer-motion";

const nodeW = (label) => Math.max(170, label.length * 11 + 44);

const Node = ({ x, y, label, w: wIn, dashed }) => {
  const w = wIn || nodeW(label);
  return (
  <g>
    <rect x={x - w / 2} y={y - 27} width={w} height="54" rx="27" fill="#FFF5EC" stroke={dashed ? "#786DDC" : "#D9BFA6"} strokeWidth="3" strokeDasharray={dashed ? "7 7" : undefined} />
    <text x={x} y={y + 8} textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontWeight="600" fontSize="20" fill="#2A2626">
      {label}
    </text>
  </g>
  );
};

const Wire = ({ d, i }) => (
  <motion.path
    d={d}
    fill="none"
    stroke="#D9BFA6"
    strokeWidth="3.5"
    strokeLinecap="round"
    initial={{ pathLength: 0 }}
    whileInView={{ pathLength: 1 }}
    viewport={{ once: true }}
    transition={{ duration: 1.1, delay: 0.15 * i, ease: "easeInOut" }}
  />
);

/**
 * Hub-and-spoke diagram in the style of the reference's supplier network graphic.
 * nodes: [in1, in2, hub, out1, out2, out3]; side: dashed helper node under the hub.
 */
export const ArchitectureDiagram = ({ nodes, side, caption, testId }) => {
  const [a, b, hub, ...outs] = nodes;
  const outY = [110, 210, 310];
  return (
    <figure className="w-full" data-testid={testId}>
      <svg viewBox="0 0 900 430" className="hidden w-full sm:block" role="img" aria-label={`${caption}: ${nodes.join(", ")}`}>
        <ellipse cx="450" cy="215" rx="430" ry="200" fill="#FFF5EC" opacity=".5" />
        <Wire i={0} d={`M${135 + nodeW(a) / 2} 120C330 120 330 210 390 210`} />
        <Wire i={1} d={`M${135 + nodeW(b) / 2} 300C330 300 330 210 390 210`} />
        {outs.map((o, i) => (
          <Wire key={i} i={i + 2} d={`M510 210C580 210 580 ${outY[i]} ${765 - nodeW(o) / 2} ${outY[i]}`} />
        ))}
        <Wire i={5} d="M450 280V340" />
        <Node x={135} y={120} label={a} />
        <Node x={135} y={300} label={b} />
        {outs.map((o, i) => (
          <Node key={o} x={765} y={outY[i]} label={o} />
        ))}
        <Node x={450} y={372} label={side} dashed />
        <circle cx="450" cy="210" r="76" fill="#FFB200" />
        <text x="450" y="218" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontStyle="italic" fontWeight="600" fontSize="21" fill="#2A2626">
          {(() => {
            const w = hub.split(" ");
            const lines = w.length > 1 ? [w.slice(0, Math.ceil(w.length / 2)).join(" "), w.slice(Math.ceil(w.length / 2)).join(" ")] : [hub];
            return lines.map((l, k) => (
              <tspan key={l} x="450" dy={k === 0 ? (lines.length > 1 ? -12 : 0) : 26}>{l}</tspan>
            ));
          })()}
        </text>
      </svg>
      <ol className="space-y-2 sm:hidden" aria-label="System flow">
        {[[a, b].join(" / "), hub, ...outs, side].map((n, i) => (
          <li key={n} className={i === 1 ? "rounded-full bg-sun px-4 py-3 text-center font-serif text-lg font-semibold italic text-coal" : "rounded-full border-2 border-[#D9BFA6] bg-[#FFF5EC] px-4 py-2.5 text-center font-serif text-[17px] font-semibold text-coal"}>
            {n}
          </li>
        ))}
      </ol>
      <figcaption className="mt-3 text-center text-sm text-ink/60">{caption}</figcaption>
    </figure>
  );
};
