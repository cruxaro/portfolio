from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

BUILD = Path(__file__).resolve().parents[1] / "frontend" / "build"


class BuildHandler(SimpleHTTPRequestHandler):
    security_headers = {}

    def send_head(self):
        self.missing_page = False
        uri = urlsplit(self.path).path
        if uri == "/_headers":
            self.send_error(404)
            return None
        if uri != "/" and not Path(self.translate_path(uri)).is_file():
            html_path = uri.rstrip("/") + ".html"
            if Path(self.translate_path(html_path)).is_file():
                self.path = html_path
            elif Path(self.translate_path("/404.html")).is_file() and "text/html" in self.headers.get("Accept", ""):
                self.path = "/404.html"
                self.missing_page = True
        return super().send_head()

    def send_response(self, code, message=None):
        if code == 200 and getattr(self, "missing_page", False):
            code = 404
        super().send_response(code, message)

    def end_headers(self):
        for name, value in self.security_headers.items():
            self.send_header(name, value)
        super().end_headers()


if __name__ == "__main__":
    parser = ArgumentParser(description="Serve the built portfolio on loopback for browser tests.")
    parser.add_argument("--directory", type=Path, default=BUILD)
    parser.add_argument("--port", type=int, default=3000)
    parser.add_argument("--api-port", type=int)
    args = parser.parse_args()
    if not (args.directory / "index.html").is_file():
        raise SystemExit("Build the frontend first.")
    headers_file = args.directory / "_headers"
    if headers_file.is_file():
        first_rule = headers_file.read_text().split("\n\n", 1)[0]
        BuildHandler.security_headers = dict(line.strip().split(": ", 1) for line in first_rule.splitlines()[1:])
        if args.api_port:
            csp = BuildHandler.security_headers["Content-Security-Policy"]
            BuildHandler.security_headers["Content-Security-Policy"] = csp.replace(
                "connect-src 'self'", f"connect-src 'self' http://127.0.0.1:{args.api_port}"
            )
    handler = partial(BuildHandler, directory=args.directory)
    with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
        print(f"Serving the production build at http://127.0.0.1:{args.port}", flush=True)
        server.serve_forever()
