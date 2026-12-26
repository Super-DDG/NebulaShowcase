# Warehouse 3D frontend

The planned frontend will load GLB assets generated from `tools/asset-generation/sculta/` and render them with Three.js or React Three Fiber.

The frontend must receive business state through the Simulator API. It must not depend on Sculta at runtime and must not access NebulaBT C++ objects directly.


## Live data

The dashboard requests `/api/v1/snapshot` and subscribes to `ws://<api-host>:8787/api/v1/ws`. When the API is unavailable, the 3D scene still renders and the panels show an empty-state view.
