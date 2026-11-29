# Sidharth Bajoji's portfolio

React single-page portfolio with a FastAPI service for the GitHub contribution calendar. Production uses Cloudflare Pages and Render. Start both processes on loopback for local review. [Live site](https://sidbajoji.dev) · [Production runbook](docs/DEPLOYMENT.md)

[Architecture](docs/ARCHITECTURE.md) · [Design](docs/DESIGN_SYSTEM.md) · [Features](docs/FEATURES.md) · [Assets](docs/ASSETS.md) · [Security](docs/SECURITY.md) · [Hosting](docs/DEPLOYMENT.md) · [Known issues](docs/KNOWN_ISSUES.md) · [Changelog](CHANGELOG.md)

## Verified toolchain

Node.js 24.14.1, Corepack 0.34.6, Yarn Classic 1.22.22, and CPython 3.13.7 on macOS arm64. Corepack reads the Yarn pin from `frontend/package.json`. Application dependencies come from `frontend/yarn.lock` and the hashed `backend/requirements.txt` generated from `backend/requirements.in`.

## Install and start

From the project root, set up the backend with the token blank for the first run.

```sh
python3.13 -m venv backend/.venv
PIP_CACHE_DIR="$PWD/.cache/pip" backend/.venv/bin/python -m pip install --require-hashes -r backend/requirements.txt
(umask 077; test -e backend/.env || cp backend/.env.example backend/.env)
cd backend
GITHUB_TOKEN= .venv/bin/python -m uvicorn server:app --host 127.0.0.1 --port 8001
```

In a second terminal, from the project root:

```sh
export COREPACK_HOME="$PWD/.cache/corepack"
export YARN_CACHE_FOLDER="$PWD/.cache/yarn"
cd frontend
corepack yarn --version
corepack yarn install --frozen-lockfile --non-interactive
test -e .env || cp .env.example .env
HOST=127.0.0.1 PORT=3000 BROWSER=none corepack yarn start
```

Open [the portfolio](http://127.0.0.1:3000) or [the calendar](http://127.0.0.1:3000/skills#activity). From a third terminal, check both API endpoints:

```sh
curl -fsS http://127.0.0.1:8001/api/
curl -fsS http://127.0.0.1:8001/api/github/contributions
```

The expected blank-token responses are `{"message":"ok"}` and a calendar payload with `status: "unconfigured"`.

### Enable the live calendar

Edit `backend/.env` locally. Set `GITHUB_USERNAME=orivstelq`, keep `CORS_ORIGINS=http://127.0.0.1:3000` for local use, and fill `GITHUB_TOKEN` with a short-lived, fine-grained GitHub PAT with public read access. Apply `chmod 600 backend/.env`. Keep the token out of the frontend, command history, and shared logs. Stop the backend and start it again from `backend/` with `env -u GITHUB_TOKEN .venv/bin/python -m uvicorn server:app --host 127.0.0.1 --port 8001` so the dotenv value takes effect. Verify `status: "ok"` and check the visible calendar against your GitHub profile. [GitHub GraphQL authentication](https://docs.github.com/en/graphql/guides/forming-calls-with-graphql#authenticating-with-graphql)

## Verify

From the project root:

```sh
GITHUB_TOKEN= backend/.venv/bin/python -m unittest discover -s tests -v
backend/.venv/bin/python -m pip check
python3.13 scripts/check_integrity.py
```

From `frontend/` with the same Corepack cache variables set:

```sh
corepack yarn run eslint src
CI=true corepack yarn test --watchAll=false --runInBand
CI=true REACT_APP_BACKEND_URL=http://127.0.0.1:8001 corepack yarn build
PLAYWRIGHT_BROWSERS_PATH="$PWD/../.cache/browsers" corepack yarn run playwright install chromium
```

From the project root, check the built files and start isolated loopback services for the browser tests:

```sh
python3.13 scripts/check_integrity.py --build-dir frontend/build
PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/browsers" bash scripts/run_browser_smoke.sh
```

Have ports 3000 and 8001 available before running the browser wrapper. It uses a blank token and exits both test services on completion. Playwright 1.65.1 is pinned in the frontend lock. Browser layout checks use the approved Google Fonts, so the browser needs access to the font CDN. Calendar tests use intercepted responses and the real blank-token loopback API.

### Continuous integration

The [CI workflow](.github/workflows/ci.yml) runs on pushes and pull requests targeting `main` and supports manual dispatch. The quality job runs frozen installs, lint, tests, the production build, the media and platform integrity check, and the Chromium smoke suite. The security job runs the scoped dependency advisory gates. The workflow uses exact toolchain versions and full commit pins for official actions. See [Security](docs/SECURITY.md) for the current exceptions and local audit commands.

### Phase 2 verification record

- Clean Yarn frozen install and hashed Python install passed. The Yarn lock hash was stable across the frozen install.
- ESLint passed. Jest passed 20 tests and the Python suite passed 20 tests. The CRA production build compiled successfully.
- Chromium 158.0.8127.18 passed 11 grouped browser checks against the production build at 1440 px and 390 px, with zero console errors and zero Emergent requests. The three approved font families loaded.
- All 28 source files and their build copies matched `docs/media.sha256`. An HTTP fetch of the resume also matched. Before/after screenshots at both widths were pixel-identical for BevSense and Contact. Homepage SSIM rounded to 1.000000 at 1440 px and was 0.999196 at 390 px.
- The local API was exercised with the token blank. A credentialed GitHub check is available through the manual steps above.
