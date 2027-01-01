# COSMOS - Interactive Universe Laboratory

COSMOS is an interactive, browser-based 3D universe built as a computer graphics project. It combines a procedural star field, a black hole with an animated accretion disk, a moving volumetric nebula, and a gravity-inspired particle system.

The project demonstrates real-time computer graphics techniques in an interactive environment. It is a visual simulation, not a scientific astrophysics model.

**Live demo:** https://azariasw.github.io/Cosmos/  
**Repository:** https://github.com/AzariaSW/Cosmos

## Features

### Interactive 3D environment

- Real-time Three.js scene rendered with WebGL 2.
- Perspective camera with orbit, zoom, and pan navigation.
- Camera presets for overview, close-up, and wide views.
- Responsive control drawer and presentation mode.

### Black hole and accretion disk

- Dark spherical event-horizon representation.
- Animated accretion disk rendered with custom GLSL shaders.
- Procedural noise, radial color gradients, directional brightness, streak variation, and a hot inner rim.
- Adjustable disk rotation speed and intensity.

### Screen-space gravitational lensing

- Scene is first rendered to a WebGL render target.
- A fullscreen shader applies radial UV distortion around the projected black-hole center.
- Lensing strength is adjustable.
- This is an artistic screen-space approximation, not a physical general-relativistic ray tracer.

### GPU particle simulation

- Particle positions and velocities are stored in floating-point textures.
- `GPUComputationRenderer` runs the position and velocity update shaders.
- The update uses a softened gravity-inspired force, tangential initial velocities, a speed limit, and a bounded time step.
- The GPU path requires WebGL 2 and floating-point color-buffer support (`EXT_color_buffer_float`).

### CPU fallback

- If GPU particle initialization fails, COSMOS switches to a CPU `BufferGeometry` simulation.
- The CPU fallback is capped at 2,500 particles to keep its workload bounded.
- The active simulation mode and particle count are shown in the interface.

### Procedural universe

- 7,000 seeded stars with varied sizes, colors, and brightness.
- Reusing a seed reproduces the star distribution and nebula density field.
- Three built-in presets:
  - **Deep Nebula** - dense blue and purple cloud field.
  - **Event Horizon** - warm, energetic black hole and bright disk.
  - **Stellar Drift** - quieter cloud field and dispersed particles.
- Nebula controls for density, scale, animation speed, and opacity.

### Volumetric nebula

- A seeded 32 × 32 × 32 density volume is generated once on the CPU.
- The density data is uploaded as a `Data3DTexture`.
- A GLSL fragment shader ray-marches the volume with eight density samples per fragment.
- Slow rotation and coordinate drift animate the cloud without running a fluid simulation.

### Rendering quality and diagnostics

- **Performance:** 2,500 particle target.
- **Balanced:** 10,000 particle target.
- **High:** 25,000 particle target.
- Quality profiles also adjust the renderer pixel ratio.
- The display panel reports FPS, frame time, update time, render time, draw calls, triangles, particle mode/count, and quality profile.

## Technology stack

| Technology | Purpose |
|---|---|
| React 19 | User interface and application state |
| Vite | Development server and production build |
| Three.js | 3D scene, renderer, camera, geometry, textures, and controls |
| WebGL 2 | Browser graphics API |
| GLSL | Accretion disk, particle simulation, star, nebula, and lensing shaders |
| `GPUComputationRenderer` | GPU particle state updates |
| `lucide-react` | Interface icons |
| ESLint | Code quality checks |

The application uses direct Three.js integration. React manages the interface; `SceneManager` owns the graphics scene and render loop. React Three Fiber and Drei are not used.

## Getting started

### Requirements

- Node.js (a current LTS release is recommended).
- npm.
- A modern browser with WebGL 2 support.
- GPU particle simulation additionally requires floating-point color-buffer support. If that requirement is unavailable, the CPU particle fallback is used.

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173/`.

### Run the production build

```bash
npm run build
```

### Preview the production build

```bash
npm run preview
```

### Run lint checks

```bash
npm run lint
```

## Deployment

COSMOS is deployed to **GitHub Pages**:

- **Live website:** https://azariasw.github.io/Cosmos/
- **GitHub repository:** https://github.com/AzariaSW/Cosmos
- **Deployment branch:** `master`
- **Deployment workflow:** `.github/workflows/deploy.yml`

### Automatic deployment

The GitHub Actions workflow builds and deploys the site whenever changes are pushed to the `master` branch. It can also be started manually from the repository's **Actions** tab using the workflow's **Run workflow** option.

The workflow:

1. Checks out the repository.
2. Sets up Node.js.
3. Installs dependencies with `npm ci`.
4. Builds the production site with `npm run build`.
5. Uploads the `dist` directory as a GitHub Pages artifact.
6. Deploys that artifact to GitHub Pages.

To publish changes, commit and push them to `master`:

```bash
git add .
git commit -m "Describe your changes"
git push origin master
```

Then open the repository's **Actions** tab and confirm that the latest deployment workflow completes successfully. The updated site will be available at the live URL after deployment finishes.

### GitHub Pages configuration

In the repository, open **Settings → Pages** and ensure the publishing source is set to **GitHub Actions**.

Because this is a GitHub Pages project site hosted under `/Cosmos/`, the Vite configuration must keep the matching base path:

```js
export default defineConfig({
  plugins: [react()],
  base: '/Cosmos/',
})
```

Keep this base path when building for the published site. Changing it to `/` can cause production assets to resolve from the wrong location.

### Favicon and icons

The favicon is stored at `public/favicon.svg` and referenced from `index.html` using the deployed path:

```html
<link rel="icon" type="image/svg+xml" href="/Cosmos/favicon.svg" />
```

Vite copies files from `public/` to the root of the production build. After changing an icon, push the change and wait for the deployment workflow to finish. Browsers may continue showing an older favicon because of favicon caching; try a hard refresh or a private browsing window before changing the deployment configuration.

## Controls

Open **CONTROLS** in the upper-right corner to access the subsystem tabs.

| Tab | Available controls |
|---|---|
| Black Hole | Accretion-disk rotation, disk intensity, gravitational-lensing strength |
| Particles | Gravity strength, particle speed, particle size, reset particles, active mode and count |
| Universe | Universe preset, generation seed, nebula density, scale, animation speed, opacity, generate universe |
| Display | Performance / Balanced / High quality, live performance metrics |
| Navigation | Camera preset, zoom sensitivity, rotation sensitivity, pan sensitivity, reset camera, reset entire simulation |
| Technical Info | Explanations of the rendering techniques and current simulation status |

**Mouse navigation**

- Drag to orbit the camera.
- Scroll to zoom.
- Right-click and drag to pan the camera (or use the equivalent touch gesture).

**Presentation mode**

- Select **PRESENT** to hide the interface and focus on the scene.
- Press `Esc` or use **EXIT PRESENTATION** to return.

**Reset**

- **Reset particles** reinitializes the particle simulation.
- **Reset entire simulation** restores the Deep Nebula preset, Balanced quality, default camera/navigation settings, and default lensing strength.

## Project structure

```text
cosmos/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── docs/
│   ├── ARCHITECTURE.md
│   └── REQUIREMENTS.md
├── public/
│   ├── favicon.svg
│   └── icon.svg
├── src/
│   ├── blackhole/
│   │   ├── AccretionDisk.js
│   │   ├── BlackHoleSystem.js
│   │   └── shaders/
│   ├── components/
│   │   ├── ControlPanel.jsx
│   │   └── SimulationCanvas.jsx
│   ├── engine/
│   │   ├── CameraManager.js
│   │   ├── LensingEffect.js
│   │   ├── SceneManager.js
│   │   └── shaders/
│   ├── particles/
│   │   ├── CpuParticleFallback.js
│   │   ├── GpuParticleSimulation.js
│   │   ├── ParticleSystem.js
│   │   └── shaders/
│   ├── styles/
│   │   └── global.css
│   ├── universe/
│   │   ├── Nebula.js
│   │   ├── SeededRandom.js
│   │   ├── StarField.js
│   │   ├── UniversePresets.js
│   │   └── shaders/
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

### Main responsibilities

- `App.jsx` - React application state, user actions, presets, reset behavior, and presentation mode.
- `ControlPanel.jsx` - collapsible control drawer and subsystem navigation.
- `SimulationCanvas.jsx` - creates and disposes the scene manager as part of the React component lifecycle.
- `SceneManager.js` - owns the Three.js scene, renderer, frame loop, subsystem updates, resizing, quality profiles, and performance reporting.
- `CameraManager.js` - OrbitControls configuration and camera presets.
- `BlackHoleSystem.js` / `AccretionDisk.js` - event horizon, glow, and animated disk.
- `ParticleSystem.js` - common particle interface and GPU/CPU implementation selection.
- `Nebula.js` - seeded density-volume generation and volumetric rendering.
- `StarField.js` / `SeededRandom.js` - reproducible procedural stars.
- `LensingEffect.js` - render-target and fullscreen lensing pass.

The repository also retains a few unused Vite starter files; they are not imported by the running application. See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the implementation architecture and rendering flow, and [`docs/REQUIREMENTS.md`](docs/REQUIREMENTS.md) for the project requirements.

## Graphics pipeline

At a high level, each frame follows this sequence:

1. Update the Three.js timer and clamp the frame delta.
2. Update star-field, nebula, black-hole, and particle systems.
3. Update the camera controls.
4. Render the scene into the lensing render target.
5. Project the black-hole center into screen space.
6. Render a fullscreen pass that samples the scene texture with radial distortion.
7. Report aggregated performance information periodically.

The renderer uses one animation loop managed by `SceneManager`. The React interface does not update particle positions or run a competing render loop.

## Known limitations

- The black-hole appearance and lensing are visual approximations; the project does not solve Einstein's field equations or trace light paths through curved spacetime.
- Particle motion uses a simplified gravity-inspired force, not a complete N-body or relativistic simulation.
- The nebula is a precomputed density volume with animated sampling coordinates. It is not a real-time fluid or gas simulation.
- The CPU particle fallback is limited to 2,500 particles; the GPU path is required for the larger quality targets.
- Performance depends on browser, GPU, display resolution, and driver support. The quality profiles are targets, not guarantees of a particular frame rate.
- The production build may display a Vite warning about the main JavaScript chunk exceeding 500 kB. This is a bundle-size advisory, not a build failure.

## Development notes

- Keep Three.js objects and per-frame updates inside the graphics engine and its subsystems.
- Keep React state for user-facing settings and low-frequency UI changes.
- Clamp time steps and shader parameters to avoid unstable simulation behavior.
- Dispose of geometries, materials, textures, render targets, controls, and event listeners when the scene is destroyed.
- When adding a feature, update this README and the architecture document if the implementation or module boundaries change.

## License

The package declares the MIT License in `package.json`.
