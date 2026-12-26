#!/usr/bin/env python3
"""Small dependency-free Simulator API for local demos.

The C++ simulator can replace state.json atomically. The API process stays
independent from NebulaBT and serves a stable read-only contract to the UI.
"""
import argparse, json, os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

DEFAULT_STATE = {"time_ms": 0, "robots": [], "orders": [], "events": []}

class Handler(BaseHTTPRequestHandler):
    server_version = "NebulaShowcaseAPI/0.1"
    def _state(self):
        try:
            with open(self.server.state_path, encoding="utf-8") as f:
                state = json.load(f)
            return {**DEFAULT_STATE, **state}
        except (OSError, json.JSONDecodeError):
            return DEFAULT_STATE
    def _send(self, status, payload):
        data = json.dumps(payload, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers(); self.wfile.write(data)
    def do_GET(self):
        state = self._state()
        if self.path == "/health": self._send(200, {"status":"ok", "service":"warehouse-simulator"})
        elif self.path == "/api/v1/snapshot": self._send(200, state)
        elif self.path == "/api/v1/events": self._send(200, {"events": state["events"]})
        else: self._send(404, {"error":"not_found"})
    def log_message(self, *_): pass

def main():
    p=argparse.ArgumentParser(); p.add_argument("--port", type=int, default=8787); p.add_argument("--state", default="state.json")
    a=p.parse_args(); server=ThreadingHTTPServer(("127.0.0.1", a.port), Handler); server.state_path=Path(a.state)
    print(f"warehouse simulator API listening on http://127.0.0.1:{a.port}", flush=True); server.serve_forever()
if __name__ == "__main__": main()
