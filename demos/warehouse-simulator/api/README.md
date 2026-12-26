# Simulator API

The API is an independent read-only bridge between the simulator and any UI. It does not import NebulaBT or access C++ objects. The simulator writes `state.json` atomically, while this process exposes a stable HTTP contract.

```bash
python3 server.py --state state.example.json --port 8787
curl http://127.0.0.1:8787/health
curl http://127.0.0.1:8787/api/v1/snapshot
curl http://127.0.0.1:8787/api/v1/events
```

M05 will add WebSocket push without changing the snapshot schema.
