"""Read-only owner gallery behind Tailscale Serve. Bind only to loopback."""
import argparse
import gzip
import json
import os
import threading
import time
import subprocess
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

SITE = "https://futuro.studio"
BASE = "/dao/clippings/"
ASSETS = {"index.html":"text/html; charset=utf-8", "gallery.css":"text/css", "gallery.js":"text/javascript"}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--root", type=Path, required=True)
parser.add_argument("--port", type=int, default=8791)
args = parser.parse_args()
root = args.root.resolve()
policy = json.loads((root / "access.json").read_text())
refresh_lock = threading.Lock()
last_check = 0.0


def refresh():
    global last_check
    program = root / "refresh"
    if not program.exists() or not refresh_lock.acquire(False):
        return
    if time.monotonic() - last_check < 180:
        refresh_lock.release()
        return
    last_check = time.monotonic()
    def background():
        try:
            subprocess.run([str(program)], cwd=root, check=True, timeout=180)
        finally:
            refresh_lock.release()
    threading.Thread(target=background, daemon=True).start()


class Handler(BaseHTTPRequestHandler):
    def single(self, key):
        values = self.headers.get_all(key, [])
        return values[0] if len(values) == 1 else None

    def authorized(self):
        host = self.single("Host")
        if not host or self.headers.get("Tailscale-Funnel-Request") is not None:
            return False
        forwarded = ("X-Forwarded-For", "X-Forwarded-Host", "X-Forwarded-Proto", "Tailscale-User-Login")
        if not any(self.headers.get(k) is not None for k in forwarded):
            return host in {f"localhost:{args.port}", f"127.0.0.1:{args.port}"}
        return (host == policy["host"] and self.single("X-Forwarded-Host") == host
                and self.single("X-Forwarded-Proto") == "https"
                and self.single("Tailscale-User-Login") == policy["login"]
                and self.single("X-Forwarded-For") in policy["addresses"])

    def reply(self, code, body=b"", mime="text/plain", compressed=False):
        self.send_response(code)
        self.send_header("Content-Type", mime)
        self.send_header("Cache-Control", "private, no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy", "default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'")
        if code < 400 and self.single("Origin") == SITE:
            self.send_header("Access-Control-Allow-Origin", SITE)
            self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
            self.send_header("Access-Control-Allow-Private-Network", "true")
        if compressed:
            self.send_header("Content-Encoding", "gzip")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if body and self.command != "HEAD":
            self.wfile.write(body)

    def do_OPTIONS(self):
        if self.authorized() and self.single("Origin") == SITE and urlsplit(self.path).path == BASE + "catalog.json":
            self.reply(204)
        else:
            self.reply(403)

    def do_GET(self):
        if not self.authorized():
            return self.reply(403)
        path = urlsplit(self.path).path
        if path == BASE + "catalog.json":
            refresh()
            data = (root / "combined.json").read_bytes()
            if "gzip" in self.headers.get("Accept-Encoding", ""):
                return self.reply(200, gzip.compress(data, compresslevel=2), "application/json", True)
            return self.reply(200, data, "application/json")
        if path == "/fonts/book-raleway.woff2":
            return self.reply(200, (root / "book-raleway.woff2").read_bytes(), "font/woff2")
        name = "index.html" if path in {"/", BASE} else path.removeprefix(BASE) if path.startswith(BASE) else ""
        if name in ASSETS:
            return self.reply(200, (root / name).read_bytes(), ASSETS[name])
        self.reply(404)

    do_HEAD = do_GET

    def log_message(self, format, *args):
        pass


os.umask(0o077)
ThreadingHTTPServer(("127.0.0.1", args.port), Handler).serve_forever()
