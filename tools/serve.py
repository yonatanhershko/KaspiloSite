#!/usr/bin/env python3
"""Local preview of ../site with caching off, served under /KaspiloSite/ like the live site."""
import http.server, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / 'site'
PREFIX = '/KaspiloSite'  # same path as on GitHub Pages ('' for a user site)

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=str(ROOT), **k)
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
    def send_head(self):
        if PREFIX and self.path in ('/', ''):
            self.send_response(302); self.send_header('Location', PREFIX + '/'); self.end_headers(); return None
        if not self.path.startswith(PREFIX + '/'):
            self.send_error(404); return None
        self.path = self.path[len(PREFIX):]
        rel = self.path.split('?')[0].split('#')[0].lstrip('/')
        if rel and not (ROOT / rel).exists():
            body = (ROOT / '404.html').read_bytes()
            self.send_response(404); self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(body))); self.end_headers()
            self.wfile.write(body); return None
        return super().send_head()

port = int(sys.argv[1]) if len(sys.argv) > 1 else 5179
http.server.ThreadingHTTPServer(('127.0.0.1', port), H).serve_forever()
