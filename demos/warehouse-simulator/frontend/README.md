# Warehouse 3D frontend

The planned frontend will load GLB assets generated from `tools/asset-generation/sculta/` and render them with Three.js or React Three Fiber.

The frontend must receive business state through the Simulator API. It must not depend on Sculta at runtime and must not access NebulaBT C++ objects directly.
