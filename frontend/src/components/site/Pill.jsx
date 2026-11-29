import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

const tones = {
  sun: "bg-sun text-coal hover:bg-[#ffc233]",
  ink: "bg-coal text-beige hover:bg-black",
  paper: "bg-paper text-ink hover:bg-paper-2",
  ghost: "border border-current bg-transparent",
  white: "bg-white text-coal hover:bg-beige",
};

/** Stay22-style pill CTA. Internal routes use <Link>, external URLs open in a new tab. */
export const Pill = ({ to, href, tone = "sun", children, className, testId, icon = true, ...rest }) => {
  const cls = cn("pill", tones[tone], className);
  const Icon = href ? ArrowUpRight : ArrowRight;
  const inner = (
    <>
      <span>{children}</span>
      {icon && <Icon className="pill-arrow h-4 w-4" strokeWidth={2.4} aria-hidden />}
    </>
  );
  if (href) {
    const external = href.startsWith("http");
    return (
      <a href={href} className={cls} data-testid={testId} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        {inner}
      </a>
    );
  }
  return (
    <Link to={to} className={cls} data-testid={testId} {...rest}>
      {inner}
    </Link>
  );
};
