# Architecture

Cloudflare Pages serves the React portfolio, local media, and fonts. A Worker serves the same-origin calendar snapshot route and refreshes its durable store on a schedule. Render continues to run the optional legacy FastAPI integration.

## Frontend

CRA 5 and CRACO 7 supply webpack, Babel, and CRA/Jest. CRACO retains the webpack-dev-server 5 adapter, the `@` source alias, and the existing watch exclusions. Tailwind 3 and PostCSS build the style sheet. `src/index.js` mounts TanStack Query and `App.js` owns routing. `Providers.jsx` sets light as the default, applies the theme class, and respects the user's motion preference. `Layout.jsx` handles navigation, the footer, page titles, scroll reset, and hash scrolling.

Home and the generic 404 are in the initial JavaScript. Project lists and detail, Experience, Skills, Education, and Contact load when requested. The layout stays mounted while a route loads. Head and hash updates run once the new route's content is available.

| Path | Page |
|---|---|
| `/` | Home |
| `/projects` | Projects |
| `/projects/:slug` | BevSense, Unlink, StudySpace, Enigma Machine, MonkFish |
| `/experience` | Experience |
| `/skills` | Skills, including `#activity` |
| `/education` | Education, including `#certifications` |
| `/contact` | Contact |
| Other paths or unknown slugs | Portfolio 404 |

Structured content is in `src/content/`. Site components, home sections, and existing inline artwork live in `components/site/`, `components/home/`, and `components/art/`. Project order comes from `content/projects.js` and gallery order from `content/moments.js`.

The build generates a copy of the same client shell for each public route, with title, description, canonical URL and social tags in the initial HTML. It also generates a sitemap and a custom 404 shell. React continues to render all page content in the browser. Homepage JSON-LD describes the person, profile page and website. The browser updates the head on client navigation.

## Backend

`backend/server.py` defines two application routes. `GET /api/` returns `{"message":"ok"}`. `GET /api/github/contributions` accepts a boolean `refresh` query parameter. Interactive API docs and the OpenAPI endpoint are disabled. The app has a process-local cache and uses no database.

| Setting | Use |
|---|---|
| `REACT_APP_BACKEND_URL` | Public base URL for the legacy API, used during the first Pages production build only if neither published snapshot is available. |
| `GITHUB_USERNAME` | Validated login. Defaults to the portfolio's existing account. |
| `GITHUB_TOKEN` | Optional server-side credential. A blank value disables upstream calls. |
| `CORS_ORIGINS` | Comma-separated exact HTTP(S) origins. Defaults to the loopback frontend. An empty value allows same-origin use. |

The API validates the GitHub calendar before publishing it. A successful fetch is fresh for 30 minutes. Manual refresh can bypass a fresh cache after five minutes. A failed attempt imposes a 60-second minimum delay, extended by GitHub's applicable retry and rate-limit reset headers. A worker coalesces concurrent requests into one upstream task. A caller's cancellation leaves the shared task running. Each attempt has a 10-second deadline. The cache uses monotonic elapsed time and exists for the lifetime of the worker.

Responses have one of three statuses. `unconfigured` carries the profile link. `ok` carries the total, weeks, timestamp, and stale flag, with an optional refresh note. `error` on an empty cache carries an auth, rate-limit, or upstream category. A failed fetch with prior data returns the previous response as stale.

### Contribution calendar delivery

The production calendar starts with a validated public snapshot embedded in the generated HTML. The React component reads it synchronously on first render, including after navigation from another route. It reads a newer copy from the same-origin snapshot API in the background when its initial copy is over an hour old or when a reader clicks Refresh. The mounted calendar also checks at hourly intervals. The browser preserves the displayed graph and original timestamp if a read fails or delivers an older copy.

A Cloudflare Worker runs each hour, queries GitHub GraphQL, validates the account, date range, day ordering and totals, and writes one non-expiring KV record after success. A failed GitHub request leaves KV untouched. The Worker serves stored JSON on the snapshot route. An ordinary browser visit never starts a GitHub or Render request.

Production Pages builds use the latest valid copy returned by the Worker or the published build snapshot. The legacy Render API is used only when neither is available for the first rollout. Production builds without any valid snapshot fail before publication. Local and CI builds can use the profile link without a snapshot, or use `CALENDAR_SNAPSHOT_FILE` to inspect a genuine snapshot file.
