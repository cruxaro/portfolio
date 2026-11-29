# Architecture

Cloudflare Pages serves the public apex and Render runs the FastAPI service. The React SPA owns client routing and renders the local media and content modules. The Skills calendar sends a GET to `${REACT_APP_BACKEND_URL}/api/github/contributions`. FastAPI sends a fixed GraphQL query over HTTPS to `api.github.com` when GitHub is configured. Fonts and images are served from the site origin.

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
| `REACT_APP_BACKEND_URL` | Public frontend build-time API base. A blank value means same origin. |
| `GITHUB_USERNAME` | Validated login. Defaults to the portfolio's existing account. |
| `GITHUB_TOKEN` | Optional server-side credential. A blank value disables upstream calls. |
| `CORS_ORIGINS` | Comma-separated exact HTTP(S) origins. Defaults to the loopback frontend. An empty value allows same-origin use. |

The API validates the GitHub calendar before publishing it. A successful fetch is fresh for 30 minutes. Manual refresh can bypass a fresh cache after five minutes. A failed attempt imposes a 60-second minimum delay, extended by GitHub's applicable retry and rate-limit reset headers. A worker coalesces concurrent requests into one upstream task. A caller's cancellation leaves the shared task running. Each attempt has a 10-second deadline. The cache uses monotonic elapsed time and exists for the lifetime of the worker.

Responses have one of three statuses. `unconfigured` carries the profile link. `ok` carries the total, weeks, timestamp, and stale flag, with an optional refresh note. `error` on an empty cache carries an auth, rate-limit, or upstream category. A failed fetch with prior data returns the previous response as stale.

The browser validates responses, uses a 40-second transport timeout and one transport retry, and retains a valid calendar for the visit. An HTML wake page or gateway 502, 503 or 504 delays the single retry for 45 seconds. Other transport failures retry after one second. The disconnected and cold error states render date positions without contribution counts.
