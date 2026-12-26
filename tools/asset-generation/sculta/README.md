# Sculta asset generation

This directory contains optional, procedural source files for warehouse assets. Sculta is an authoring tool only. The runtime and web application consume exported GLB files.

## Local export

Install Sculta using its official instructions, then run from this directory:

```bash
sculta eval --strict --scene --out ../../../../demos/warehouse-simulator/frontend/public/assets/warehouse.glb warehouse.sculta
```

The generated GLB is a build artifact and should not be committed until the asset review is complete. Keep the `.sculta` source and the exact Sculta version in source control.

Sculta is GPL-3.0. Keep it an optional development tool and review the license of generated assets before redistribution.
