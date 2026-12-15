"""Preview server for the thumbnails: serves this folder and saves PNG frames.

POST /save/<name>.png writes the request body to frames/<name>.png.
"""
import http.server
import os
import re
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
FRAMES = os.path.join(ROOT, "frames")


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    # Never cache, so edits to a scene show up on reload.
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        m = re.fullmatch(r"/save/([a-z0-9-]+\.png)", self.path)
        if not m:
            self.send_error(404)
            return
        length = int(self.headers.get("Content-Length", 0))
        os.makedirs(FRAMES, exist_ok=True)
        with open(os.path.join(FRAMES, m.group(1)), "wb") as f:
            f.write(self.rfile.read(length))
        self.send_response(201)
        self.end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4321
    http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
