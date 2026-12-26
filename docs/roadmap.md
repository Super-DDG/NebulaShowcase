# NebulaShowcase roadmap

## M00 Project contract

- [x] Create a repository that can contain multiple domain showcases.
- [x] Keep the framework runtime outside the showcase repository.
- [x] Define independent demo boundaries and a shared observation contract.
- [ ] Record the pinned NebulaBT version used by the first demo.

## M01 Warehouse core

- [ ] Build a C++ warehouse simulator with deterministic virtual time.
- [ ] Model robots, orders, shelves, elevators, chargers and one shared camera.
- [ ] Implement one order workflow with NebulaBT.
- [ ] Add two robots competing for one resource.
- [ ] Add normal, timeout and cancellation tests.

## M02 Web observation

- [ ] Add an HTTP snapshot endpoint.
- [ ] Add a WebSocket event stream.
- [ ] Render a 2D warehouse map.
- [ ] Show orders, robots, task states and resource owners.

## M03 Failure and recovery

- [ ] Inject sensor, robot, network and resource failures.
- [ ] Demonstrate retry, compensation and cancellation.
- [ ] Demonstrate checkpoint recovery after a simulated process restart.
- [ ] Add event recording and offline replay.

## M04 Showcase quality

- [ ] Add a scripted scenario launcher.
- [ ] Add a browser smoke test.
- [ ] Publish screenshots and a short demo recording.
- [ ] Document the NebulaBT compatibility range and local install steps.

## M05 Additional domains

- [ ] Add a game task orchestration demo only after the warehouse contract is stable.
- [ ] Reuse the observation protocol without sharing domain-specific models.
