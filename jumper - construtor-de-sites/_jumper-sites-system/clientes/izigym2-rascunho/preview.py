"""Serve the local draft and exercise its redirect manifest on loopback."""

import argparse
import io
import json
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlsplit


class PreviewHandler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".vtt": "text/vtt; charset=utf-8"}

    def end_headers(self):
        self.send_header("X-Robots-Tag", "noindex, nofollow")
        super().end_headers()

    def send_head(self):
        original = self.path
        url = urlsplit(original)
        mounted = url.path == "/izigym2" or url.path.startswith("/izigym2/")
        mount = "/izigym2" if mounted else ""
        path = url.path[len(mount):] or "/"
        query = url.query
        manifest = self.server.redirects

        target = manifest["paths"].get(path)
        if path in ("/", "/index.html"):
            params = parse_qsl(query, keep_blank_values=True)
            route = dict(params)
            if route.get("pagina"):
                key = route["pagina"]
                if route.get("slug"):
                    key += ":" + route["slug"]
                if key in manifest["queries"]:
                    target = manifest["queries"][key]
                    query = urlencode([(key, value) for key, value in params if key not in ("pagina", "slug")])

        if target is not None or url.path == "/izigym2":
            location = mount + (target or "/")
            self.send_response(HTTPStatus.MOVED_PERMANENTLY)
            self.send_header("Location", location + ("?" + query if query else ""))
            self.send_header("Content-Length", "0")
            self.end_headers()
            return None

        self.path = path
        try:
            request_file = Path(self.translate_path(path))
            if request_file.is_dir():
                request_file /= "index.html"
            if request_file.is_file():
                # Let the standard handler handle content types, HEAD and conditional requests.
                return super().send_head()
        finally:
            self.path = original

        page = (Path(self.directory) / "404.html").read_text(encoding="utf-8")
        for attribute in ("src", "href", "poster", "data-site-root"):
            page = page.replace(f'{attribute}="./', f'{attribute}="{mount}/')
        page = page.replace("./assets/", f"{mount}/assets/")
        body = page.encode("utf-8")
        self.send_response(HTTPStatus.NOT_FOUND)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        return io.BytesIO(body)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=4178)
    parser.add_argument("--directory", type=Path, default=Path(__file__).resolve().parent / "dist")
    args = parser.parse_args()
    folder = args.directory.resolve()
    redirects = json.loads((folder / "redirects.json").read_text(encoding="utf-8"))

    def handler(*handler_args):
        return PreviewHandler(*handler_args, directory=str(folder))

    with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
        server.redirects = redirects
        print(f"Prévia local em http://127.0.0.1:{args.port}/ e /izigym2/.", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()
