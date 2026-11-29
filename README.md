# FORM — 3D Wallpaper Studio
A beautiful 3D wallpaper generator created using three.js.
Access more than 50 unique objects with customizable lighting and material effects, for the perfect aesthetic background for both mobile and desktop.

## Requirements

- Node.js 22 or newer recommended
- npm
- A modern browser with WebGL support

## Visit the site
https://abhishekvohra.github.io/FORM---Wallpaper-Engine/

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
