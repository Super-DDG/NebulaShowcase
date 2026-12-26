#!/usr/bin/env python3
"""One-port host for the warehouse dashboard, HTTP API and WebSocket stream."""
import argparse, mimetypes
from pathlib import Path
from http.server import ThreadingHTTPServer
from server import Handler as ApiHandler, watcher

class ShowcaseHandler(ApiHandler):
    def do_GET(self):
        if self.path == "/" or not self.path.startswith("/api/") and not self.path == "/health":
            relative = self.path.split("?",1)[0].lstrip("/") or "index.html"
            target = (self.server.frontend / relative).resolve()
            if self.server.frontend not in target.parents and target != self.server.frontend:
                return self._send(403, {"error":"forbidden"})
            if target.is_file():
                data=target.read_bytes(); self.send_response(200)
                self.send_header("Content-Type",mimetypes.guess_type(str(target))[0] or "application/octet-stream")
                self.send_header("Content-Length",str(len(data))); self.end_headers(); self.wfile.write(data); return
            if not relative.startswith("assets/") and (self.server.frontend / "index.html").is_file():
                data=(self.server.frontend / "index.html").read_bytes(); self.send_response(200); self.send_header("Content-Type","text/html; charset=utf-8"); self.send_header("Content-Length",str(len(data))); self.end_headers(); self.wfile.write(data); return
        super().do_GET()

def main():
    p=argparse.ArgumentParser(); p.add_argument("--port",type=int,default=8787); p.add_argument("--state",default="state.json"); p.add_argument("--frontend",default="../frontend/dist"); a=p.parse_args()
    server=ThreadingHTTPServer(("127.0.0.1",a.port),ShowcaseHandler); server.state_path=Path(a.state); server.frontend=Path(a.frontend).resolve(); server.clients=set(); server.stopped=False
    import threading; threading.Thread(target=watcher,args=(server,),daemon=True).start()
    print(f"NebulaShowcase ready at http://127.0.0.1:{a.port}",flush=True); server.serve_forever()
if __name__=="__main__": main()
