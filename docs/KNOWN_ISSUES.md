# Known issues

## Frontend toolchain

CRA is in maintenance mode. The verified local toolchain is Node 24.14.1, Corepack 0.34.6, Yarn 1.22.22, CRA 5.0.1, CRACO 7.1.0, and webpack-dev-server 5.2.7. The build reports Node/Yarn deprecation notices and a pre-existing Tailwind warning about an ambiguous nav easing utility. The standalone ESLint check is clean.

All 42 inherited Yarn resolutions were checked against dependency edges. Thirty-one active rules satisfy their matching declared ranges. Ten rules match at least one edge outside its declared range. The standalone `node-forge` rule had no matching reachable edge in the lock graph reviewed.

| Rule outside a declared range | Affected edge and verification |
|---|---|
| `webpack-dev-server` | CRA requests major 4. CRACO adapts the inherited major-5 configuration. Verified dev startup and browser navigation with 5.2.7. |
| `resolve-url-loader` | CRA requests major 4 and the recovered lock uses 5. The existing CSS build succeeded. |
| `serialize-javascript` | CRA's CSS minimizer and Workbox's Rollup plugin request majors 6 and 4. The inherited major-7 pin received a security patch. The production build succeeded. |
| `qs` | Express requests a 6.15 patch, while its body-parser accepts the patched 6.16 line. The existing resolution scope was retained. The local dev server and browser suite exercise the portfolio paths. |
| `underscore` | jsonpath requests 1.13.6 exactly. The inherited 1.13.8 remains for tooling. |
| `@babel/plugin-transform-modules-systemjs` | The preset requests at least 7.29.7 and the inherited pin is 7.29.4. The JSX build and Jest passed with the current configuration. |
| `@eslint/plugin-kit` | The inherited shim falls outside one ESLint edge. The standalone lint and CRA build passed. |
| `nth-check` | One CSS selector dependency requests major 1. The inherited major-2 pin remains. Trusted project CSS built successfully. |
| `uuid` | SockJS requests major 8. The inherited major-11 pin remains. The loopback dev server starts and serves the app. |
| `@tootallnate/once` | A JSDOM proxy helper requests major 1. The inherited major-2 pin remains. The Jest suite passed. |

The direct unused DayPicker still declares incompatible React and date-fns peer ranges. Tailwind Merge 3 targets Tailwind 4, while the recovered app builds with Tailwind 3. These are compatibility cleanup candidates after the approved visuals and existing features have been reviewed. See [Security](SECURITY.md) for the remaining build-only SVGO advisories.

## Runtime and verification scope

- The GitHub cache is process-local and starts empty on restart. The optional live GraphQL smoke check uses a privately configured token. Automated tests use fixtures and the local API was checked with a blank token.
- Browser validation uses Chromium with emulated viewports. Device-specific behavior and production social crawlers require separate checks.
- The build emits per-route metadata in static HTML. The page body remains client-rendered and the approved preview image is shared.
- Clipboard permissions and default mail handlers vary. The fallback selects the address for manual copying.
- Gallery alt text gives each photo's position in the approved sequence and remains generic. Automated contrast scans can require manual review where illustrations overlap or content animates.


## Before production hardening, 2026-11-29

Before changes, the apex redirected HTTP to HTTPS. All 11 public routes and direct reloads returned HTTP 200. Both missing routes rendered the approved 404 screen with a soft HTTP 200. The `robots.txt` and `sitemap.xml` requests returned the SPA HTML. The Pages alias served a duplicate and the www hostname did not resolve. The apex sent nosniff and strict-origin-when-cross-origin. The hardened headers were absent.

Render returned HTTP 200 on health and the calendar showed 365 days of live GitHub data. The API accepted exact apex CORS and omitted the allow-origin header for an unlisted origin. All 28 live media files matched the approved checksums. Chromium reported zero console errors and no Emergent requests. It detected a Cloudflare Web Analytics request.

One Lighthouse 13.6.0 homepage navigation used headless Chromium 159, the mobile preset, simulated 150 ms RTT and roughly 1.6 Mbps throughput, and 4× CPU slowdown. Lab results were LCP 10.9 s, CLS 0.144, TBT 394 ms, performance 54/100, and accessibility 96/100. These are lab measurements. Field Core Web Vitals were outside this run. The primary JS response was about 200 kB transferred and 630 kB decoded. Four Google Fonts requests and the lazy 2.39 MB portrait accounted for much of the transfer. The gallery did not fetch photos during that navigation.

The contrast audit flagged project metadata and muted footer labels. Examples measured 4.18:1 on yellow, 3.40:1 on lavender, and 3.65:1 in the footer against the small-text target of 4.5:1. Production now serves both missing routes with HTTP 404 and enforces a CSP that blocks the Cloudflare beacon.

## Phase 7 performance and accessibility, 2026-11-29

The fresh live check verified 11 public routes, both HTTP 404 responses, the sitemap and robots file, both path-preserving 301 redirects, and all 28 published media hashes. A single calendar request returned fresh API contribution data for the configured profile. The Pages project setting for analytics was reported disabled. The live HTML still included the Cloudflare beacon tag and Chromium blocked it before download. Check account-level Web Analytics and zone Observatory injection as described in [Deployment](DEPLOYMENT.md).

Lighthouse 13.6.0 and headless Chromium 159.0.8154.6 ran three fresh-profile homepage navigations per device and build. The live edge run used the deployed production hardening revision. The paired before and after runs used the previous build and Phase 7 build at the same loopback origin with the same gzip test server. The mobile preset used a 412 × 823 viewport and simulated 150 ms RTT, 1.6 Mbps, and 4× CPU slowdown. The desktop preset used a 1350 × 940 viewport and simulated 40 ms RTT, 10 Mbps, and 1× CPU. These are lab medians. Field Core Web Vitals and physical devices were outside this test.

| Homepage lab run | Performance | Accessibility | LCP | CLS | TBT | FCP | Speed Index | JS kB | Font kB | Image kB | Requests |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Live mobile | 72 | 96 | 5.64 s | 0.000 | 198 ms | 2.73 s | 2.74 s | 201.7 | 381.7 | 2392.8 | 11 |
| Live desktop | 97 | 96 | 1.30 s | 0.004 | 21 ms | 0.70 s | 0.77 s | 201.7 | 381.7 | 2401.9 | 12 |
| Local mobile before | 69 | 96 | 5.71 s | 0.133 | 213 ms | 2.49 s | 2.49 s | 200.6 | 381.7 | 2393.0 | 10 |
| Local mobile after | 79 | 96 | 4.97 s | 0.000 | 115 ms | 2.13 s | 2.45 s | 168.6 | 384.4 | 513.3 | 10 |
| Local desktop before | 97 | 96 | 1.20 s | 0.004 | 8 ms | 0.61 s | 0.76 s | 200.6 | 381.7 | 2402.3 | 11 |
| Local desktop after | 99 | 96 | 0.98 s | 0.000 | 13 ms | 0.48 s | 0.83 s | 168.6 | 384.4 | 151.9 | 11 |

Transfer columns use decimal kB and include response overhead. The live request counts include the CSP-blocked beacon with zero transferred bytes. Each local navigation used the same static server and the first-party calendar was outside the homepage path. The local candidate's 79 mobile score and 4.97-second LCP remain outside the 90 and 2.5-second targets.

The LCP element was the hero's positioning text. Chromium also saw hero and navigation reflow when fonts arrived in separate unthrottled traces. The old page requested the full 2.39 MB portrait during the lab navigation, even though it is below the hero. The browser cache headers on the public HTML require revalidation. The fingerprinted JS and CSS and original portrait advertised a four-hour browser lifetime with ETags. The existing cache policy remains in use.

The mobile startup still includes React, the homepage's illustrations, and its intentional entrance timing. The typography, layout, and timing were preserved. In side-by-side Chromium screenshots, the portrait's rendered width was identical for each viewport. Portrait regions had SSIM 0.987 at 1440 px with 1× density, 0.988 at 390 px with 1× density, and 0.995 at 390 px with 2× density. The full-size variant's alpha plane matched the original at every pixel.

Lighthouse reports contrast on the decorative cropped footer wordmark and carousel ordinal despite their assistive-technology exclusion. An axe sweep of all 11 public routes in both themes reported contrast only on decorative wordmarks and ordinals. The sweep also flagged elements for manual review where it could not resolve contrast. Keyboard and accessibility-tree checks complement the automated scans. A full WCAG conformance audit and assistive-technology device testing are outstanding.
