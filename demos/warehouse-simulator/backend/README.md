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
