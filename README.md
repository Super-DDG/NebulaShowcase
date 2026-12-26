# NebulaShowcase

NebulaShowcase is a collection of visual, end-to-end demonstrations powered by [NebulaBT](https://github.com/Super-DDG/NebulaBT).

The repository is intentionally broader than one business domain. Each demo shows how the same task orchestration runtime can coordinate complex workflows in a different environment.

## Planned showcases

| Demo | Status | What it demonstrates |
| --- | --- | --- |
| Autonomous warehouse | Planned | Multi-robot orders, shared resources, failures and recovery |
| Game task orchestration | Planned | NPC goals, shared world resources and frame-budgeted scheduling |
| More scenarios | Planned | New domains can be added without coupling them to NebulaBT |

## Repository principles

- NebulaBT remains an independent runtime dependency.
- Each showcase owns its domain model and presentation layer.
- The web UI observes explicit snapshots and events instead of reaching into runtime internals.
- Every demo must include a runnable happy path, a failure scenario and a short architecture guide.
- Demo code may evolve quickly. NebulaBT API compatibility is pinned and documented per showcase.

## First target

The first complete showcase will be an autonomous warehouse simulator. It will visualize:

- orders and task trees
- robot locations and routes
- shared resources such as elevators, cameras and charging stations
- queued and running tasks
- injected failures
- cancellation, retry and checkpoint recovery
- a live event timeline and offline replay

The initial implementation will use a 2D web dashboard. A 3D renderer is deliberately deferred until the orchestration scenarios are useful and repeatable.

## Development status

This repository currently contains the project structure and design contract. The first implementation milestone is documented in [`docs/roadmap.md`](docs/roadmap.md).

## License

NebulaShowcase is licensed under Apache-2.0. Individual demos may include their own third-party assets and will document those licenses next to the relevant demo.
