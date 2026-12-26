# COSMOS - Architecture and Design

**Project:** COSMOS - Interactive Universe Laboratory
**Document:** As-built software architecture
**Version:** 2.0
**Status:** Implemented architecture
**Companion documents:** [`../README.md`](../README.md), [`REQUIREMENTS.md`](REQUIREMENTS.md)

---

## 1. Architecture overview

COSMOS is a client-side React application with a directly managed Three.js/WebGL 2 graphics engine. React owns the interface and user-facing settings. `SceneManager` owns the Three.js scene, renderer, camera, graphics subsystems, animation loop, and performance reporting. Custom GLSL shaders implement the accretion disk, particle simulation, star rendering, volumetric nebula, and screen-space lensing pass.

The implementation is organized into five responsibilities:

1. **Presentation and application state** - React components, control panels, presets, and user actions.
2. **Graphics coordination** - `SceneManager` initializes, updates, configures, and disposes the scene.
3. **Graphics subsystems** - camera, black hole, particles, stars, nebula, and lensing.
4. **GPU programs and resources** - GLSL shaders, textures, render targets, geometry, and materials.
5. **Build and development** - Vite, npm scripts, and ESLint.

There is no backend or network service required by the application. Google Fonts are imported by the global stylesheet; all simulation and rendering work runs in the browser.

## 2. Technology decisions

| Technology | Role in the implementation |
|---|---|
| React 19 | UI composition and application state |
| Vite | Development server and production bundling |
| Three.js | Scene graph, WebGL renderer, camera, geometry, materials, textures, and controls |
| WebGL 2 | Rendering and GPU computation platform |
| GLSL | Visual shaders and particle update shaders |
| `GPUComputationRenderer` | Ping-pong GPU computation for particle position and velocity |
| `OrbitControls` | Camera orbit, zoom, and pan |
| `lucide-react` | Control-panel and interface icons |
| ESLint | Static code checks |
| Git | Version control |

Three.js is integrated directly from React. React Three Fiber and Drei are not used. WebGPU is not part of the current implementation.

## 3. Implemented module structure

```text
src/
├── App.jsx
├── main.jsx
├── components/
│   ├── ControlPanel.jsx
│   └── SimulationCanvas.jsx
├── engine/
│   ├── CameraManager.js
│   ├── LensingEffect.js
│   ├── SceneManager.js
│   └── shaders/
│       ├── lensing.vert.glsl
│       └── lensing.frag.glsl
├── blackhole/
│   ├── AccretionDisk.js
│   ├── BlackHoleSystem.js
│   └── shaders/
│       ├── disk.vert.glsl
│       └── disk.frag.glsl
├── particles/
│   ├── ParticleSystem.js
│   ├── GpuParticleSimulation.js
│   ├── CpuParticleFallback.js
│   └── shaders/
│       ├── particle.vert.glsl
│       ├── particle.frag.glsl
│       ├── position.frag.glsl
│       └── velocity.frag.glsl
├── universe/
│   ├── Nebula.js
│   ├── StarField.js
│   ├── SeededRandom.js
│   ├── UniversePresets.js
│   └── shaders/
│       ├── nebula.frag.glsl
│       ├── star.vert.glsl
│       └── star.frag.glsl
└── styles/
    └── global.css
```

### 3.1 Module responsibilities

| Module | Responsibility |
|---|---|
| `App.jsx` | Stores UI settings, handles user input, applies presets, resets settings, and controls presentation mode |
| `ControlPanel.jsx` | Opens/closes the control drawer and switches between control categories |
| `SimulationCanvas.jsx` | Creates one `SceneManager` on mount and disposes it on unmount |
| `SceneManager.js` | Owns renderer, scene, camera, subsystem lifecycle, frame loop, resizing, quality profiles, and performance statistics |
| `CameraManager.js` | Configures `OrbitControls`, navigation sensitivities, and camera presets |
| `BlackHoleSystem.js` | Composes event horizon, glow, and accretion disk |
| `AccretionDisk.js` | Owns the disk mesh, shader material, animation uniforms, and disk parameters |
| `ParticleSystem.js` | Exposes a common particle API and selects GPU or CPU simulation |
| `GpuParticleSimulation.js` | Initializes GPU computation textures and runs position/velocity shader updates |
| `CpuParticleFallback.js` | Runs the reduced particle simulation on the CPU |
| `StarField.js` | Builds and animates the seeded point-based star field |
| `Nebula.js` | Generates the seeded 3D density texture and manages the volume mesh and shader uniforms |
| `LensingEffect.js` | Renders the scene to a texture and applies a fullscreen distortion pass |
| `UniversePresets.js` | Defines the Event Horizon, Deep Nebula, and Stellar Drift configurations |
| `SeededRandom.js` | Provides deterministic pseudo-random values for procedural generation |

## 4. Runtime ownership and data flow

### 4.1 State ownership

React and Three.js have deliberately separate responsibilities.

| Data | Owner | Update pattern |
|---|---|---|
| Slider values, active tab, presentation mode | React | User interaction |
| Active universe preset and seed | React + `SceneManager` | Preset or seed action |
| Renderer, scene, camera, and controls | `SceneManager` / `CameraManager` | Scene lifecycle |
| Star positions and colors | `StarField` | Rebuilt when seed changes |
| Nebula density texture | `Nebula` | Generated at initialization or when seed changes |
| Shader time uniforms | Graphics subsystems | Per frame |
| Particle position and velocity | GPU computation or CPU fallback | Per simulation step |
| Performance measurements | `SceneManager` | Aggregated and reported periodically |

React does not update individual particle positions and does not own a render loop.

### 4.2 Initialization

1. React mounts `SimulationCanvas`.
2. `SimulationCanvas` constructs a `SceneManager` for its container.
3. `SceneManager` creates the scene, perspective camera, WebGL renderer, and camera controls.
4. It creates the star field, nebula, black-hole system, lensing effect, and particle system.
5. It applies the initial `Deep Nebula` preset and configures the initial camera/quality state.
6. The renderer's animation loop begins.
7. The manager is passed to `App` so UI actions can call its public methods.

If scene initialization throws, `SimulationCanvas` logs the error. GPU particle initialization is handled separately by `ParticleSystem`, which selects the CPU fallback if GPU computation cannot be initialized.

### 4.3 Per-frame rendering

`SceneManager` owns the only animation loop, using `renderer.setAnimationLoop()`.

```mermaid
flowchart TD
    A[Animation frame] --> B[Update Three.js timer]
    B --> C[Clamp delta time]
    C --> D[Update star field and nebula]
    D --> E[Update black hole and particles]
    E --> F[Update camera controls]
    F --> G[Reset renderer statistics]
    G --> H[Render scene to lensing target]
    H --> I[Render fullscreen lensing pass]
    I --> J[Aggregate frame statistics]
    J --> K[Report statistics periodically]
```

The frame delta is bounded before it is passed to the time-dependent systems. The particle GPU and CPU implementations also cap their simulation step at 0.033 seconds.

### 4.4 Parameter changes

A control in `App.jsx` updates its React state and calls the corresponding `SceneManager` method. The manager forwards the value to the owning subsystem. Subsystems update their shader uniforms, camera settings, or simulation state. The visible result appears on the next rendered frame.

## 5. Graphics subsystems

### 5.1 SceneManager and renderer

`SceneManager` creates:
- A `THREE.Scene` with a dark background.
- A `THREE.PerspectiveCamera`.
- A `THREE.WebGLRenderer` configured for high-performance rendering and sRGB output.
- A `THREE.Timer`.
- The camera and visual subsystems.
- A single renderer animation loop.

The renderer pixel ratio is capped. The manager handles window resize events, updates the camera aspect ratio, resizes the lensing render target, and disposes all owned resources when the canvas is unmounted.

### 5.2 CameraManager

`CameraManager` wraps Three.js `OrbitControls`. It configures damping, minimum and maximum zoom distance, and adjustable rotate, zoom, and pan sensitivities.

Three camera presets are available:
- `overview`
- `closeUp`
- `wide`

### 5.3 BlackHoleSystem and AccretionDisk

`BlackHoleSystem` groups:
- A dark spherical event-horizon representation.
- A subtle glow ring.
- The animated accretion disk.

The disk uses custom vertex and fragment shaders. The fragment shader works with centered UV/polar coordinates, animated angular motion, procedural hash/noise and five-octave fractal noise, radial fades, a warm inner-to-outer color gradient, directional brightness, streak variation, and an enhanced inner rim.

Disk rotation speed and intensity are controlled through shader uniforms. This is a stylized visual model rather than a physically simulated accretion flow.

### 5.4 ParticleSystem

`ParticleSystem` presents a common interface regardless of the active simulation implementation.

```text
ParticleSystem
    ├── GpuParticleSimulation
    └── CpuParticleFallback
```

At initialization, the GPU implementation is attempted. If its requirements or initialization checks fail, the system creates the CPU fallback. The current mode is exposed to the UI.

#### GPU path

`GpuParticleSimulation` uses Three.js `GPUComputationRenderer` with two computation variables:

- `texturePosition` - particle position.
- `textureVelocity` - particle velocity.

Each variable depends on both current state textures. The computation helper manages the read/write render targets and ping-pong swapping. The position texture is then sampled by the particle rendering shader.

GPU mode requires:
- WebGL 2.
- `EXT_color_buffer_float`.
- Successful `GPUComputationRenderer.init()`.

Initial particle positions are seeded in an annular distribution. Tangential velocities give the particles an orbital starting direction. The velocity shader applies a softened gravity-inspired acceleration and maximum-speed clamp. The position shader integrates velocity and brings particles back inside a defined simulation boundary.

#### CPU fallback

`CpuParticleFallback` stores positions and velocities in typed arrays and updates them in JavaScript. The position attribute is marked for upload after each update. The fallback is limited to 2,500 particles.

#### Quality profiles

| Profile | Particle target | Pixel-ratio multiplier |
|---|---:|---:|
| Performance | 2,500 | 0.70 |
| Balanced | 10,000 | 1.00 |
| High | 25,000 | 1.25 |

The pixel ratio is calculated from the device pixel ratio and the profile multiplier, then capped at 2.0. The actual particle count can be lower than the GPU target in CPU fallback mode.

### 5.5 StarField and seeded generation

`StarField` uses a seeded pseudo-random generator to build a `THREE.BufferGeometry` containing star positions, colors, and per-star sizes. A custom shader renders the points with varied appearance. The field contains 7,000 stars and rotates slowly.

Changing the seed rebuilds the geometry. Reusing the same seed reproduces the same star data.

### 5.6 Nebula volume

The nebula is a 3D volume, not a flat textured plane.

1. `Nebula.js` generates a seeded 32 × 32 × 32 noise field on the CPU.
2. Warped coordinates, layered noise, and an irregular spatial envelope create the density distribution.
3. The result is uploaded as a `THREE.Data3DTexture`.
4. A box mesh represents the volume.
5. The fragment shader intersects the view ray with the box and takes eight samples from the 3D density texture.
6. Density, scale, opacity, color, and animation uniforms control the rendered cloud.
7. Slow coordinate rotation and drift create motion without simulating fluid dynamics.

The density volume is regenerated only when the seed changes. Ordinary animation updates only the time uniform.

### 5.7 LensingEffect

`LensingEffect` implements a screen-space post-processing pass:

1. Render the 3D scene to a `THREE.WebGLRenderTarget`.
2. Project the black-hole focus point from world space to normalized screen coordinates.
3. Render a fullscreen quad.
4. In the fragment shader, offset the sampled texture coordinates radially around the projected center.
5. Scale and fade the offset using lensing strength and radius.

The effect is an artistic distortion approximation. It does not trace light paths or solve general-relativistic equations.

## 6. Presets and application controls

The preset data is centralized in `UniversePresets.js`.

| Preset | Description |
|---|---|
| Event Horizon | Warm black hole and energetic accretion disk |
| Deep Nebula | Dense blue/purple cloud field |
| Stellar Drift | Lower-density nebula and quieter particle settings |

A preset updates the seed, nebula, disk, and particle simulation parameters. It does not replace the active quality profile. Quality remains controlled by the Display tab.

The control drawer exposes:
- Black-hole disk and lensing settings.
- Particle gravity, speed, size, reset, mode, and count.
- Presets, seed, and nebula settings.
- Rendering quality and performance metrics.
- Camera presets and navigation sensitivities.
- Technical explanations.

Presentation mode hides the main interface. `Escape` exits presentation mode.

## 7. Performance monitoring

`SceneManager` periodically reports:
- Frames per second.
- Average frame time.
- Average CPU-side update duration.
- Average CPU-side render-call duration.
- Renderer draw calls and triangle counts.
- Active particle mode and count.
- Active quality profile.

The CPU update and render durations are measured with `performance.now()`. They are CPU-side timings around JavaScript work and renderer calls; they are not GPU timestamp-query measurements.

Renderer statistics are reset manually before the scene/lensing render so the reported draw calls and triangles include the frame's rendering passes.

## 8. Resource lifecycle and failure handling

### 8.1 Resource ownership

Each subsystem disposes of the resources it creates. This includes geometries, materials, textures, render targets, controls, and callback references.

`SceneManager.dispose()`:
1. Stops the renderer animation loop.
2. Removes the window resize listener.
3. Disposes camera controls and each graphics subsystem.
4. Disposes the renderer.
5. Removes the canvas element from its container.

`SimulationCanvas` invokes this cleanup when the React component unmounts.

### 8.2 GPU fallback and errors

| Condition | Current behavior |
|---|---|
| GPU particle path unavailable | `ParticleSystem` logs a warning and creates the CPU fallback |
| CPU fallback selected | Particle count is capped at 2,500 |
| Scene construction throws | `SimulationCanvas` logs a scene initialization error |
| Window resized | Renderer, camera projection, and lensing target are resized |
| Canvas unmounts | Animation loop and owned graphics resources are disposed |

A full user-facing WebGL compatibility/error screen is not currently implemented; scene initialization errors are logged to the browser console.

## 9. Build and development workflow

The project uses the following npm scripts:

```bash
npm install
npm run dev
npm run lint
npm run build
npm run preview
```

`npm run build` creates the production output in `dist/`. The current build can emit a Vite advisory when the minified JavaScript chunk exceeds 500 kB. This warning does not prevent the build from completing.

## 10. Implemented design decisions

| Decision | Implemented choice | Reason |
|---|---|---|
| UI / graphics separation | React UI with direct Three.js manager | Keeps UI state separate from frame-by-frame rendering |
| Render-loop ownership | One `SceneManager` animation loop | Avoids competing loops and duplicate renderers |
| GPU particle state | Separate position and velocity computation variables | Explicit GPU simulation state |
| GPU fallback | CPU typed-array implementation | Keeps the particle feature available when GPU computation setup fails |
| Nebula | Seeded 3D density texture and eight-step shader ray march | Provides a moving volumetric appearance with bounded shader cost |
| Lensing | Render target plus fullscreen UV distortion | Demonstrates a post-processing pipeline without full ray tracing |
| Procedural reproducibility | Seeded random generation | Reproducible star and nebula generation |
| Quality scaling | Three particle targets and pixel-ratio multipliers | Allows a performance/visual-quality trade-off |
| Backend | None | All required features run client-side |

## 11. Known limitations and scope boundaries

- COSMOS is a computer graphics demonstration, not a scientific astrophysics simulator.
- The event horizon, accretion disk, and lensing are visual approximations.
- Particle motion uses a simplified gravity-inspired force and is not a complete N-body or relativistic model.
- The nebula uses a precomputed density texture and animated sampling coordinates; it is not a fluid simulation.
- CPU particle mode is limited to 2,500 particles.
- Performance varies with the browser, GPU, driver, and display resolution.
- The current renderer does not implement a dedicated adaptive quality manager or GPU timer-query profiler.

These limitations are intentional scope boundaries for the project. They should be described accurately during a demonstration.
