import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

/** Personal mark: a tilted ink lozenge carrying a serif "sb", followed by the wordmark. */
export const LogoMark = ({ className, size = 34 }) => (
  <svg viewBox="0 0 44 44" width={size} height={size} className={className} aria-hidden>
    <g transform="rotate(-18 22 22)">
      <rect x="8" y="3" width="28" height="38" rx="14" fill="#2A2626" />
      <text x="22" y="29" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontStyle="italic" fontWeight="700" fontSize="19" fill="#FFB200">
        sb
      </text>
    </g>
  </svg>
);

export const Logo = ({ className, testId = "nav-logo-link" }) => (
  <Link to="/" className={cn("rounded-lg px-1 py-1.5 font-mark text-[19px] font-extrabold tracking-tight text-coal transition-opacity hover:opacity-75", className)} data-testid={testId} aria-label="Sidharth's, home">
    Sidharth's
  </Link>
);
