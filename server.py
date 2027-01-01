#!/usr/bin/env python3
"""Local desktop server for Crown of Cinders.

The game binds to loopback only and opens the local page in the default browser.
No LAN/mobile hosting mode is provided.
"""
from __future__ import annotations
import argparse
import http.server
import os
import threading
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PORT_DEFAULT = 8765


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".ogg": "audio/ogg",
        ".js": "text/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".png": "image/png",
        ".svg": "image/svg+xml",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        super().end_headers()

    def log_message(self, fmt, *args):
        print(f"[{self.log_date_time_string()}] {fmt % args}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Run Crown of Cinders on this desktop")
    parser.add_argument("--port", type=int, default=int(os.environ.get("COC_PORT", PORT_DEFAULT)))
    parser.add_argument("--no-browser", action="store_true", help="Start the server without opening a browser")
    args = parser.parse_args()

    server = http.server.ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    server.daemon_threads = True
    url = f"http://127.0.0.1:{args.port}/"
    print("\nCROWN OF CINDERS — DESKTOP SERVER")
    print(f"Game: {url}")
    if not args.no_browser:
        threading.Timer(0.8, lambda: webbrowser.open(url, new=2)).start()
        print("Opening the game in your default browser.")
    print("\nKeep this terminal open while playing. Press Ctrl+C to stop.\n")
    try:
        server.serve_forever(poll_interval=0.5)
    except KeyboardInterrupt:
        print("\nCrown of Cinders server stopped.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
