#!/usr/bin/env python3
"""Dependency-free HTTP + WebSocket bridge for the warehouse simulator."""
import argparse, base64, hashlib, json, socket, struct, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
DEFAULT_STATE={"time_ms":0,"robots":[],"orders":[],"events":[]}

def read_state(path):
    try:
        with open(path,encoding="utf-8") as f: return {**DEFAULT_STATE,**json.load(f)}
    except (OSError,json.JSONDecodeError): return DEFAULT_STATE

def frame(payload):
    data=payload.encode(); n=len(data)
    if n<126: return bytes([0x81,n])+data
    if n<65536: return bytes([0x81,126])+struct.pack("!H",n)+data
    return bytes([0x81,127])+struct.pack("!Q",n)+data

class Handler(BaseHTTPRequestHandler):
    server_version="NebulaShowcaseAPI/0.2"
    def _send(self,status,payload):
        data=json.dumps(payload,ensure_ascii=False).encode(); self.send_response(status)
        self.send_header("Content-Type","application/json; charset=utf-8"); self.send_header("Content-Length",str(len(data))); self.send_header("Cache-Control","no-store"); self.end_headers(); self.wfile.write(data)
    def do_GET(self):
        if self.path=="/api/v1/ws" and self.headers.get("Upgrade","").lower()=="websocket": return self.websocket()
        state=read_state(self.server.state_path)
        if self.path=="/health": self._send(200,{"status":"ok","service":"warehouse-simulator"})
        elif self.path=="/api/v1/snapshot": self._send(200,state)
        elif self.path=="/api/v1/events": self._send(200,{"events":state["events"]})
        else: self._send(404,{"error":"not_found"})
    def websocket(self):
        key=self.headers.get("Sec-WebSocket-Key")
        if not key: self.send_error(400,"missing websocket key"); return
        accept=base64.b64encode(hashlib.sha1((key+"258EAFA5-E914-47DA-95CA-C5AB0DC85B11").encode()).digest()).decode()
        self.send_response(101,"Switching Protocols"); self.send_header("Upgrade","WebSocket"); self.send_header("Connection","Upgrade"); self.send_header("Sec-WebSocket-Accept",accept); self.end_headers()
        self.server.clients.add(self.connection)
        try:
            self.connection.sendall(frame(json.dumps({"type":"snapshot","data":read_state(self.server.state_path)},ensure_ascii=False)))
            while self.connection.recv(2): pass
        except (BrokenPipeError,ConnectionResetError,OSError): pass
        finally: self.server.clients.discard(self.connection)
    def log_message(self,*_): pass

def watcher(server):
    last=None
    while not server.stopped:
        try: stamp=server.state_path.stat().st_mtime_ns
        except OSError: stamp=0
        if stamp!=last:
            last=stamp; payload=json.dumps({"type":"snapshot","data":read_state(server.state_path)},ensure_ascii=False)
            packet=frame(payload)
            for client in list(server.clients):
                try: client.sendall(packet)
                except OSError: server.clients.discard(client)
        time.sleep(0.25)

def main():
    p=argparse.ArgumentParser(); p.add_argument("--port",type=int,default=8787); p.add_argument("--state",default="state.json"); a=p.parse_args()
    server=ThreadingHTTPServer(("127.0.0.1",a.port),Handler); server.state_path=Path(a.state); server.clients=set(); server.stopped=False
    threading.Thread(target=watcher,args=(server,),daemon=True).start(); print(f"warehouse simulator API listening on http://127.0.0.1:{a.port}",flush=True); server.serve_forever()
if __name__=="__main__": main()
