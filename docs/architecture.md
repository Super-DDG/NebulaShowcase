# Showcase architecture

```mermaid
flowchart TD
  UI["Web dashboard"] --> API["Simulator API"]
  API --> SIM["Domain simulator"]
  SIM --> NBT["NebulaBT runtime"]
  NBT --> ACT["Domain actions"]
  NBT --> OBS["Snapshots and events"]
  OBS --> API
```

## Boundaries

- **NebulaBT runtime** owns task lifecycle, scheduling, resources, cancellation, recovery and diagnostics.
- **Domain simulator** owns robots, maps, orders, device state and deterministic time.
- **Actions** translate domain operations into NebulaBT actions. They do not expose simulator internals to the web client.
- **Simulator API** exposes commands, snapshots and events with explicit JSON schemas.
- **Web dashboard** renders state and sends user commands. It never becomes a dependency of the C++ runtime.

## Transport contract

Commands should be explicit, for example `submit_order`, `cancel_order`, `inject_fault`, `pause_simulation` and `set_time_scale`.

State should be observable through `order_snapshot`, `robot_snapshot`, `resource_snapshot`, `task_snapshot` and an append-only event stream.
