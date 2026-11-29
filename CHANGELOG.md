# Changelog

Based on the project records (`memory/PRD.md`, test reports). Dates are when each round was implemented.

## 2026-11-29 - Persistent GitHub calendar

- Embedded a validated GitHub snapshot in production HTML for the calendar's first render.
- Added hourly GraphQL refresh with a durable last-success copy and same-origin snapshot reads.
- Preserved the graph and its original timestamp during slow or failed refreshes.

## 2026-11-29 - Performance and accessibility

- Split non-home pages into route chunks and kept navigation and footer mounted during navigation.
- Served the approved typefaces from the site origin and added responsive transparent WebP portrait delivery with the approved PNG fallback.
- Increased contrast for affected text in both themes. Made keyboard focus more visible on the yellow navigation, moved skip-link focus to the main landmark, and corrected Skills tab and calendar semantics.
- Added delivery checksums and verified the 28 approved original media files and PDF.

## 2026-11-29 - Production hardening

- Added static route metadata, canonical URLs, sitemap discovery, and an HTTP 404 document.
- Added homepage Person, ProfilePage, and WebSite structured data.
- Added Pages and API security headers and a bounded Render wake-up retry.
- Recorded the live baseline and documented launch, redirects, token rotation, and rollback.

## 2026-11-28 - Git import and local CI baseline

- Verified live GitHub data, cache and refresh behavior, media integrity, and the original recovery archive checksum.
- Added a pinned GitHub Actions quality and security workflow and documented the three build-time SVG advisory exceptions.
- Imported the approved application, public media, lockfiles, and maintained engineering tools. Recovery-only notes, media references, and retired scripts stay local.

## 2026-11-28 - Independent local baseline

- Removed Emergent browser scripts, preview integrations, tarball entries, and the private Python dependency.
- Verified the recovered local assets and recorded their SHA-256 hashes.
- Locked four Python runtime packages and their transitives. Kept Yarn Classic and the CRA/CRACO toolchain and applied targeted advisory fixes.
- Added calendar validation, bounded upstream cooldowns, stale fallback, loopback startup, explicit CORS, reduced-motion fixes, and automated checks.

## 2026-11-29 - Handover
- Added AGENTS.md, README.md, docs/ (architecture, design system, features, assets, security, deployment, known issues), `.env.example` templates; `.gitignore` now excludes `.env` files and `.ruff_cache`. No application behavior changed.

## 2026-11-28 - Round 3
- Gallery became photo-only: 23 photos (7 new), justified puzzle rows, 12 initial (8 on phones). All 12 videos, loop derivatives and posters removed from the public folder (62.6 MB to 3.2 MB) and kept privately.
- Navigation hides on scroll down and returns on scroll up; top-nav Email me removed; footer Back to top; footer Contact link works from the same page.
- HD portrait in the arch and in the OG image.
- "Currently seeking" panel, 8 new FAQs, IS coursework GPA 3.88 added (Education, FAQ, fifth count-up stat).
- StudySpace text wordmark; "Concept artwork" labels and screenshot galleries removed.
- Case study flow extended to Enigma Machine and MonkFish (new detail pages), ending at "View all work"; unknown project slugs show 404.
- Collaborative copy rewritten, role labels removed; MonkFish pawn animation; art animations pause off-screen.
- Mailto links made plain anchors; Contact page "Let's connect." with Email/GitHub/Resume cards, Copy email with failure handling, Open in Gmail.
- GitHub calendar keeps last good data, shows refresh failures, forced refresh survives retry. Lint warnings cleared.

## 2026-11-28 - Round 2
- Interests copy corrected (listens to music). Gallery videos turned into slow-motion forward/reverse loops (later removed in Round 3). Visible Pause motion and Animations buttons removed.
- FAQ "Who are you?", Information Systems emphasis, GPA shown as 3.50.
- Hero Email me removed; Contact cards rebuilt with Copy email.
- Availability panel, portrait IMG_5708, two-line project metadata, count-up stats.
- StudySpace added as third primary project with case study and cover; Collaborative work (Enigma Machine, MonkFish) added.
- ESLint 9 flat config added; build verified.

## 2026-11-27 - Master refinement
- Real photo portrait cutout replaced the illustrated portrait; nav branding `Sidharth's`; hero title and location on separate lines; duplicate experience badge removed; italic hover changed to a small float.
- "Beyond the code." media mosaic with Apple Music link; approved resume PDF download; OG/Twitter metadata and preview image; LinkedIn removed; cropped full-bleed `SIDHARTH` footer wordmark; contact overflow at 320 px fixed.

## 2026-11-27 - Resume integration
- Full resume content (summary, three roles, skills, education, certifications); illustrated portrait; BevSense and Unlink covers with official logos; case study chapters; GitHub API caching, forced refresh limit and error kinds.

## 2026-11-26 - Initial build
- Stay22-inspired visual system (plum hero, ribbons, sparkles, cloud transition, yellow pill nav with dropdowns, sticky project cards, experience carousel, stats, FAQ), BevSense and Unlink concept artwork and diagrams, light/dark mode, reduced-motion support, FastAPI GitHub contribution calendar.
