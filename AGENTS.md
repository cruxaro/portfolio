# AGENTS.md

Permanent instructions for coding agents (Codex, etc.) working on this repository.

## Project purpose
Personal portfolio for **Sidharth Bajoji**, software developer in Austin, Texas (Information Systems, Texas State University). Audience: recruiters and hiring managers. The visual direction is inspired by stay22.com (editorial, warm palette, illustrated covers) and is **approved**. Do not redesign.

## Stack
- Frontend: React 19 (Create React App via CRACO 7), React Router 7, Tailwind CSS 3, Framer Motion 11, TanStack Query 5, next-themes, lucide-react, shadcn/ui primitives (`frontend/src/components/ui`). Package manager: **Yarn 1.22** (never npm).
- Backend: FastAPI (Python 3.13) with a health endpoint and `GET /api/github/contributions`, proxying the GitHub GraphQL API with an in-memory cache. No database is used by the code.
- See `docs/ARCHITECTURE.md`.

## Structure
- `frontend/src/content/` - structured profile, project and gallery content. Preserve approved copy in both data files and components.
- `frontend/src/pages/` - route pages. `frontend/src/components/{site,home,art}` - layout, homepage sections, SVG artwork.
- `frontend/public/` - static media (gallery photos, logos, OG image, resume PDF).
- `backend/server.py` - the whole backend.
- `docs/` - architecture, design system, features, assets, security, deployment, known issues.

## Conventions
- Components: named exports; pages: default exports. Keep components small.
- Every interactive or key-information element has a kebab-case `data-testid`.
- The calendar uses a build-embedded snapshot first and reads newer snapshots from same-origin `/api/calendar-snapshot`. The legacy backend URL is a first-production-build fallback.
- Backend routes are all prefixed `/api`. Config comes from environment variables only.
- `useEffect` bodies are blocks that return nothing or a cleanup function.
- Read API data defensively (optional chaining, defaults); a failed API call must not blank the page.

## Design rules (approved, do not change without explicit request)
- Palette, fonts, layouts, illustrations, cropped `SIDHARTH` footer wordmark: see `docs/DESIGN_SYSTEM.md`.
- Italic text never changes weight on hover; hover motion is 1-3 px transform only.
- No new hover effects on everything; no site-wide cursor effects.
- Do not regenerate or replace existing project artwork or logos.

## Content and honesty rules
- Never invent achievements, metrics, users, dates, employers, deployment URLs or personal contributions.
- Collaborative projects (Enigma Machine, MonkFish) must not be described as solely Sidharth's work; do not assign specific components to him without his confirmation.
- Do not say he makes music (he listens to music).
- Education: Information Systems is the primary field. Cumulative GPA 3.50, Information Systems coursework GPA 3.88. Never "/ 4.00". BBA may appear once as a small detail on the Education page.
- The phone number exists only inside the approved resume PDF. Never show it anywhere else (UI, metadata, structured data, aria labels, tel: links).
- No LinkedIn references.

## Writing rules (public copy and metadata)
- No em dashes, no en dashes, no double hyphens as punctuation. Use commas, periods or colons; regular hyphens only where needed.
- Avoid corporate filler and exaggeration. Do not alter the resume PDF to enforce these rules.

## Media rules
- Photos are already optimized: never recompress, resize, recolor or regenerate them.
- The resume `frontend/public/resume/Sidharth_AI_ML_Resume.pdf` is approved as-is. Do not modify or duplicate it.
- Gallery is photo-only (23 photos). Do not reintroduce videos.
- Never place private originals (`/root/private_assets/`, outside the repo) into the public build.

## Security
- `GITHUB_TOKEN` stays server-side only. Never log, print, commit or expose it. No secrets in the frontend bundle.
- Never commit populated `.env` files; use the `.env.example` templates.

## Performance
- No gallery media loads on first paint; images are `loading="lazy"` with explicit dimensions.
- Animate transform/opacity only; pause continuous art animations off-screen; respect `prefers-reduced-motion`.
- Passive scroll listeners batched with `requestAnimationFrame`; no state updates per scroll event.
- Do not add heavy libraries for small effects.

## Must not break
Navigation (hide on scroll down, show on scroll up, dropdowns, mobile menu), theme toggle, GitHub calendar (cache, refresh limit, last-good fallback), resume download, mailto links (plain anchors, no `target`), Copy email + Open in Gmail, case study order BevSense > Unlink > StudySpace > Enigma Machine > MonkFish > all work, Back to top, OG/Twitter tags in the built HTML.

## Testing expectations
- Run `corepack yarn run eslint src`, the frontend tests, and `corepack yarn build` from `frontend/`. Run the backend tests and browser smoke suite using the commands in README.md.
- Check changed pages at 390 px and desktop widths; no horizontal overflow.
- Do not claim something is tested unless you ran the check.

## Deployment
Never publish or deploy to production without explicit approval from Sidharth. The production runbook is in `docs/DEPLOYMENT.md`. Review `frontend/src/content/seo.json` when public routes change. Keep public media fixed and verify the Pages CSP with the browser suite when scripts, fonts, or API origins change.
