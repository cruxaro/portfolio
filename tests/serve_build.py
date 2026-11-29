from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BUILD = Path(__file__).resolve().parents[1] / "frontend" / "build"


class BuildHandler(SimpleHTTPRequestHandler):
    def send_head(self):
        if "text/html" in self.headers.get("Accept", "") and not Path(self.translate_path(self.path)).is_file():
            self.path = "/index.html"
        return super().send_head()


if __name__ == "__main__":
    parser = ArgumentParser(description="Serve the built portfolio on loopback for browser tests.")
    parser.add_argument("--directory", type=Path, default=BUILD)
    parser.add_argument("--port", type=int, default=3000)
    args = parser.parse_args()
    if not (args.directory / "index.html").is_file():
        raise SystemExit("Build the frontend first.")
    handler = partial(BuildHandler, directory=args.directory)
    with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
        print(f"Serving the production build at http://127.0.0.1:{args.port}", flush=True)
        server.serve_forever()
