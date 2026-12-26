# Simulator API

The API is an independent read-only bridge between the simulator and any UI. It does not import NebulaBT or access C++ objects. The simulator writes `state.json` atomically, while this process exposes a stable HTTP contract.

```bash
python3 server.py --state state.example.json --port 8787
curl http://127.0.0.1:8787/health
curl http://127.0.0.1:8787/api/v1/snapshot
curl http://127.0.0.1:8787/api/v1/events
```

M05 will add WebSocket push without changing the snapshot schema.

## WebSocket

Connect to `ws://127.0.0.1:8787/api/v1/ws`. The server sends a complete `snapshot` frame immediately and broadcasts another snapshot when the state file changes. HTTP remains the recovery path after reconnects.

## One-port mode

Build the frontend and start the unified host:

```bash
cd demos/warehouse-simulator/frontend && npm run build
cd ../api
python3 showcase_server.py --state state.example.json --port 8787
```

Open `http://127.0.0.1:8787`. The same port serves the dashboard, `/api/v1/snapshot`, `/api/v1/events`, and `/api/v1/ws`.
