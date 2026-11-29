import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, FileText, Github, Mail } from "lucide-react";
import { PageHero } from "@/components/site/Sections";
import { Reveal } from "@/components/site/Motion";
import { profile, mailtoHref, gmailComposeUrl } from "@/content/profile";
import { cn } from "@/lib/utils";

const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = Object.assign(document.createElement("textarea"), { value: text });
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
};

const action = "inline-flex items-center gap-2 rounded-full px-4 py-2 text-[15px] font-semibold transition-colors";

/** Every card shares one structure: icon, label, value at the same height; actions pinned to the bottom. */
const Card = ({ icon: Icon, label, value, tone, testId, valueTestId, children }) => (
  <Reveal className="h-full">
    <div className={cn("flex h-full min-h-[280px] flex-col rounded-[28px] p-6 [container-type:inline-size] sm:p-8", tone)} data-testid={testId}>
      <Icon className="h-7 w-7" aria-hidden />
      <p className="eyebrow pt-10 opacity-70">{label}</p>
      <div className="display mt-3 text-[clamp(1.15rem,7.4cqi,2.4rem)] leading-tight" data-testid={valueTestId}>{value}</div>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-8">{children}</div>
    </div>
  </Reveal>
);

const useEmailCard = () => {
  const [copied, setCopied] = useState(null); // null | "ok" | "fail"
  useEffect(() => {
    if (!copied) return undefined;
    const t = setTimeout(() => setCopied(null), 2600);
    return () => clearTimeout(t);
  }, [copied]);
  const [user, domain] = profile.email.split("@");
  const addr = useRef(null);
  const copy = async () => {
    const ok = await copyText(profile.email);
    // when the clipboard is blocked, select the address so it can be copied by hand
    if (!ok && addr.current) window.getSelection()?.selectAllChildren(addr.current);
    setCopied(ok ? "ok" : "fail");
  };
  return {
    value: (
      <span ref={addr} className="select-all whitespace-nowrap">
        {user}@<wbr />{domain}
      </span>
    ),
    actions: (
      <>
        <a href={mailtoHref} className={cn(action, "bg-coal text-beige hover:bg-black")} data-testid="contact-email-link">
          <Mail className="h-4 w-4" aria-hidden /> Email me
        </a>
        <button type="button" onClick={copy} className={cn(action, "border border-coal/40 hover:bg-coal/10")} data-testid="contact-copy-email-button">
          {copied === "ok" ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
          {copied === "ok" ? "Copied" : copied === "fail" ? "Copy blocked, address selected" : "Copy email"}
        </button>
        <a href={gmailComposeUrl} target="_blank" rel="noopener noreferrer" className="px-2 py-2 text-[15px] font-semibold underline decoration-1 underline-offset-4 opacity-80 hover:opacity-100" data-testid="contact-gmail-link">
          Open in Gmail
        </a>
        <span className="sr-only" role="status" aria-live="polite" data-testid="contact-copy-status">
          {copied === "ok" ? "Email address copied to clipboard" : copied === "fail" ? "Copy was blocked by the browser. The address is selected so you can copy it." : ""}
        </span>
      </>
    ),
  };
};

export default function Contact() {
  const email = useEmailCard();
  return (
    <div data-testid="contact-page">
      <PageHero eyebrow="Contact" lines={[["Let's"], [{ it: "connect." }]]} sub="If you're hiring, working on an interesting project, or just want to talk about technology, feel free to reach out." testId="contact-hero" />
      <section className="px-4 pb-28 pt-6 sm:px-11">
        <div className="mx-auto grid max-w-[1320px] gap-6 lg:grid-cols-3">
          <Card icon={Mail} label="Email" value={email.value} tone="bg-sun text-coal" testId="contact-email-card" valueTestId="contact-email-address">
            {email.actions}
          </Card>
          <Card icon={Github} label="GitHub" value={`@${profile.github.handle}`} tone="bg-coal text-beige" testId="contact-github-card">
            <a href={profile.github.url} target="_blank" rel="noopener noreferrer" className={cn(action, "bg-beige text-coal hover:bg-white")} data-testid="contact-github-link">
              View profile <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </Card>
          <Card icon={FileText} label="Resume" value="PDF, 3 pages" tone="bg-rose-soft text-coal" testId="contact-resume-card">
            <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className={cn(action, "bg-coal text-beige hover:bg-black")} data-testid="contact-resume-download">
              Download resume <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </Card>
        </div>
      </section>
    </div>
  );
}
