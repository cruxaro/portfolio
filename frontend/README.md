# Portfolio frontend

React 19 with CRA 5, CRACO 7, React Router 7, Tailwind 3 and Yarn Classic 1.22.22.

From this directory:

```sh
export COREPACK_HOME="$PWD/../.cache/corepack"
export YARN_CACHE_FOLDER="$PWD/../.cache/yarn"
corepack yarn install --frozen-lockfile --non-interactive
test -e .env || cp .env.example .env
HOST=127.0.0.1 PORT=3000 BROWSER=none corepack yarn start
```

`REACT_APP_BACKEND_URL` is a public Pages build setting for bootstrapping from the legacy API. The browser reads calendar updates from the same origin. To build locally with a populated calendar, set `CALENDAR_SNAPSHOT_FILE` to a validated, genuine JSON snapshot in an ignored directory.

```sh
corepack yarn run eslint src
CI=true corepack yarn test --watchAll=false --runInBand
CI=true REACT_APP_BACKEND_URL=http://127.0.0.1:8001 corepack yarn build
```

The static output is `build/`. A server serving it must support SPA navigation fallback. See the [root README](../README.md) for the API and browser smoke suite.
