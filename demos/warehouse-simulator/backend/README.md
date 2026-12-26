# Warehouse simulator backend

This is the deterministic M01 world model. It currently models robots, orders, shared resources, virtual time, cancellation and JSON snapshots without a network server.

## Build

```bash
cmake -S . -B build
cmake --build build
ctest --test-dir build --output-on-failure
./build/warehouse_simulator
```

The next milestone will register these domain operations as NebulaBT actions and expose snapshots through HTTP and WebSocket.

## M02 NebulaBT integration

`workflows/order_fulfillment.xml` is the first executable orchestration contract. `src/nebula_workflow.cpp` maps domain operations to `NebulaAction` nodes. The host application creates an `Engine`, calls `registerWarehouseActions`, then submits the XML with `TaskSpec.params` containing `order_id`, `robot_id`, `shelf_x` and `shelf_y`.


## M03 event stream

The world model now records deterministic domain events such as `order.created`, `robot.assigned`, `resource.queued` and `resource.transferred`. Consumers can read the full history through `events()` or query a replay window with `eventsSince(time_ms)`. This is the boundary used by the future HTTP/WebSocket adapter and the 3D frontend.
