# FORM — 3D Wallpaper Studio (learning foundation)

This is the current learning-stage foundation for FORM. It contains the work
from the first two lessons:

- Vite + vanilla JavaScript setup
- A full-window Three.js scene
- Perspective camera and WebGL renderer
- A TorusKnotGeometry mesh
- MeshStandardMaterial with editable colour, roughness, and metalness
- Ambient and directional lights
- OrbitControls with damping and zoom
- Continuous object rotation
- Responsive renderer and camera resizing

This is not yet the full wallpaper generator. It does not yet include the
50-object library, material presets, lighting controls, or high-resolution
wallpaper export. Those will be added in later stages.

## Requirements

- Node.js 22 or newer recommended
- npm
- A modern browser with WebGL support

## Run locally

From this project folder:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually http://localhost:5173/.

## Build for production

```bash
npm run build
npm run preview
```

## Useful experiments

In `src/main.js`:

- Change the `color` value in `MeshStandardMaterial`.
- Change `roughness` between 0 and 1.
- Change `metalness` between 0 and 1.
- Change the last two `TorusKnotGeometry` arguments (`p` and `q`).
- Change `camera.position.set(0, 0, 4)` to try another viewpoint.

The `p` and `q` parameters are winding parameters. Some combinations can
produce shapes that overlap or look less visually distinct; experiment and
observe the result.

## Project files

- `index.html`: page structure and canvas element
- `src/style.css`: page layout and visual styling
- `src/main.js`: Three.js scene, camera, renderer, geometry, material, lights,
  controls, animation, and resize handling
- `package.json`: project scripts and dependencies
