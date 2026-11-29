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
- Google Fonts remain remote. Browser validation uses Chromium with emulated viewports. Device-specific behavior and production social crawlers require a separate check.
- Relative share metadata and a shared preview remain appropriate until the site has an approved hostname.
- Clipboard permissions and default mail handlers vary. The fallback selects the address for manual copying.
