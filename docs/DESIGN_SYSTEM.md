# Design system (as implemented)

Values below are read from `frontend/tailwind.config.js`, `frontend/src/index.css` and the components. Treat them as the approved spec.

## Colors
Brand tokens (Tailwind names):

| Token | Value | Typical use |
|---|---|---|
| `sun` | `#FFB200` | nav bar, primary pills, arch behind portrait, focus ring, selection |
| `sun-soft` | `#FFD27A` | StudySpace cover background |
| `rose` | `#DE69A5` | accents in art |
| `rose-soft` | `#FFA9DA` | Resume card, Unlink tones |
| `lav` | `#786DDC` | accents, bullet dots |
| `lav-soft` | `#A498EB` | StudySpace card, MonkFish art |
| `plum` | `#24134A` | hero and case study hero backgrounds |
| `plum-2` | `#3A2670` | hero bands, library windows |
| `ember` | `#E45220` | warnings (calendar refresh note), art |
| `beige` | `#F2E4D8` | text on dark, dropdown panels |
| `coal` | `#2A2626` | footer background, dark text |

Theme-dependent tokens (CSS variables as RGB triplets, used as `bg-paper`, `text-ink`, etc.):

| Variable | Light | Dark (`.dark` on `<html>`) |
|---|---|---|
| `--paper` | `242 228 216` (#F2E4D8) | `30 26 26` |
| `--paper-2` | `248 238 229` | `40 35 35` |
| `--ink` | `42 38 38` (#2A2626) | `242 228 216` |

shadcn HSL variables (`--background`, `--card`, `--primary: 41 100% 50%`, `--accent: 329 64% 64%`, `--radius: 1rem`, ...) are also defined in `index.css` for the UI primitives. Body: `bg-paper text-ink`, background/color transition 0.4 s. Selection `#ffb200` on `#2a2626`. Focus: `2px solid #ffb200`, offset 3 px, radius 6 px.

## Typography
Loaded from Google Fonts in `public/index.html`:
- **Fraunces** (variable: opsz 9-144, wght 400-700, SOFT 0-100, roman + italic): Tailwind `font-serif` and the `.display` class.
- **Hanken Grotesk** 400/500/600/700: `font-sans`, body text.
- **Bricolage Grotesque** 700/800: `font-mark`, used for the `Sidharth's` nav logo (19 px, extrabold) and the footer `SIDHARTH` wordmark.

Classes:
- `.display`: Fraunces 600, `font-variation-settings: "SOFT" 50, "opsz" 144`, letter-spacing -0.035em, line-height 0.95. `em` inside `.display` is italic 500, -0.03em.
- `.eyebrow`: 12 px (`text-xs`), semibold, uppercase, tracking 0.18em.
- Headline sizes use `clamp()` per section, e.g. case study hero `clamp(3rem,8vw,7rem)`, section titles `clamp(2rem,3.4vw,2.8rem)` to `clamp(2.6rem,5vw,4.6rem)`, stats `clamp(2.2rem,3.6vw,3.2rem)`.
- Body copy is mostly 15-20 px (`text-[15px]`, `text-[17px]`, `text-lg`, `text-xl`).

## Spacing and layout
- Section padding `px-4 sm:px-11` or `px-6`, vertical `py-14` to `py-28`. Max widths 1152-1520 px (`max-w-6xl`, `max-w-[1320px]`, `max-w-[1520px]`).
- Large radii: cards 28-32 px, pills fully rounded, gallery tiles 6 px.
- Breakpoints: Tailwind defaults (`sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536). No custom screens.

## Buttons and links
- `.pill`: inline-flex, rounded-full, `px-4 py-2`, 15 px semibold. Hover lifts `translateY(-2px)`; `.pill-arrow` icons slide 3 px. Component: `components/site/Pill.jsx` (tones `sun`, `ink`, `ghost`, `white`; `href` starting with `http` opens in a new tab with `noopener noreferrer`; `to` uses the router).
- Text links: underline offset 4 px, color change on hover.
- Mailto links are plain anchors with no `target`.

## Navigation
- `components/site/Nav.jsx`. Floating `sun` bar (`rounded-xl`, soft shadow) with `Sidharth's`, Work, Background, Contact (desktop `lg+`), theme toggle, resume button on wide screens, and a full-height `sun` mobile menu below `lg`.
- Dropdowns: open on mouse enter and on click, close on mouse leave; `beige` panel, 288 px wide, invisible 12 px hover bridge above it, 0.22 s fade/slide.
- Hide on scroll: passive `scroll` listener batched with `requestAnimationFrame`. Hidden after scrolling down more than 8 px past `scrollY` 80; shown on scroll up, near the top, while a dropdown is `aria-expanded`, the mobile menu is open, or focus is inside the nav (focusing reveals it). Transition: `transform, opacity` 500 ms `cubic-bezier(.2,.8,.2,1)`, `translateY(-130%)` + `opacity 0`; no transition with reduced motion.

## Artwork
- Project covers (`components/art/Covers.jsx`): inline SVG, 600x400 viewBox, slight pointer parallax via `usePointer`, `Sparkle` accents. BevSense and Unlink show official logo PNGs on a `beige` rounded plate top-right (`/brand/*.png`). StudySpace shows a live-text wordmark on the same plate (system UI sans stack, semibold, 17/19 px, tracking -0.015em, `#2A2626`). No "Concept artwork" labels.
- Collaborative art (`components/art/CollabArt.jsx`): Enigma Machine (three rotating rotors, 18 s linear), MonkFish (isometric board, balanced eval bar). Animations pause via `data-anim-paused` when off-screen (IntersectionObserver, 100 px margin).
- MonkFish animation: one white pawn steps to the adjacent square and back (`translate(-28px,-14px)`), 9 s loop with long holds, `cubic-bezier(.45,0,.2,1)`; the eval marker drifts 5 px in sync.
- Architecture diagrams: `components/art/ArchitectureDiagram.jsx`, labelled as conceptual.

## Portrait (`components/art/Portrait.jsx`)
- Container `aspect-[3/4]`, `max-w-[430px]`. Yellow arch: `absolute inset-x-[9%] top-[6%] bottom-[7%] rounded-t-full bg-sun overflow-hidden`.
- Photo: 102 % of arch width, top -2 %, centered; the lower sweater runs past the arch base. Gentle pointer parallax (x up to 8 px). Decorative coins/sparkles left and right.

## Photo mosaic (`components/home/Moments.jsx`)
- Justified "puzzle" rows: photos keep true aspect ratios, every row is scaled to exactly fill the container width, 6 px gaps, no cropping. Target row height 250 px (>=1024 px wide), 210 px (640-1023), 150 px (<640). A short final row is rebalanced with the previous row into two even rows.
- 12 photos initially (8 on phones), "More moments" shows all 23, "Show fewer" collapses. Tiles fade/rise 14 px once in view; hover scales the image 1.02.

## Motion
- `Reveal` / `RiseHeadline` (`components/site/Motion.jsx`): once-only in-view reveals, 0.8-0.9 s, ease `[0.2,0.8,0.2,1]`.
- Hover on italic headings (`.hover-float em`): `translateY(-3px)` over 1.4 s, only on hover-capable devices without reduced motion. No weight changes.
- Count-up stats (`components/home/Stats.jsx`): 5 values, start when 40 % visible, once, 1.5 s ease-out cubic, written to the DOM via refs (no re-renders). Width reserved with an invisible final value; screen readers get the final value only. Reduced motion shows final values immediately. Row of five at `lg`, wraps to 3 + 2 / 2 + 2 + 1 below.
- Reduced motion: Framer `reducedMotion="user"`; CSS sets animation/transition durations to 0.001 ms and `scroll-behavior: auto`.

## Footer (`components/site/Footer.jsx`)
- `bg-coal`, link columns (Work, Background, Get in touch), location, `© 2026 Sidharth Bajoji`, Back to top button (smooth scroll, instant with reduced motion).
- Wordmark: `SIDHARTH` in Bricolage Grotesque extrabold, `font-size: 27.2vw`, letter-spacing -0.03em, opacity 0.13, centered with both end letters about half off-screen; container height `27.2vw * 0.52` with overflow hidden so only the upper half shows, flush with the page bottom.
