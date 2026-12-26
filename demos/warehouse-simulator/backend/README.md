# Warehouse simulator backend

M01 provides a deterministic C++17 warehouse world model for the NebulaShowcase demo. It models robots, orders, shared resources, virtual time, cancellation, and JSON snapshots without requiring a network service.

## Build

```bash
cmake -S . -B build
cmake --build build
ctest --test-dir build --output-on-failure
./build/warehouse_simulator
```

The execution environment used for the first validation did not include CMake, so the same targets were also compiled directly with `g++ -std=c++17 -Wall -Wextra`. M02 will connect this model to NebulaBT behavior-tree workflows and expose runtime events to the 3D frontend.
