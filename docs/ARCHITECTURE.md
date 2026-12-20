# COSMOS — Architecture and Design Document

**Project:** COSMOS — Interactive Universe Laboratory  
**Document:** Software Architecture and Design  
**Version:** 1.0  
**Status:** Baseline for the seven-day implementation  
**Companion document:** `COSMOS_REQUIREMENTS.md`

---

## 1. Architecture overview

COSMOS is a client-side web application built around a Three.js rendering engine. React owns the user interface and low-frequency application state. Three.js owns the scene graph, camera, materials, animation loop, and rendering resources. Custom GLSL shaders implement the distinctive visual effects and GPU simulation steps.

The architecture intentionally separates:

- **Presentation:** React components and controls.
- **Application coordination:** shared parameters, presets, and commands.
- **Graphics engine:** renderer, scene, camera, and frame lifecycle.
- **Graphics subsystems:** black hole, particles, and procedural universe.
- **Shader programs:** GPU-side visual and simulation calculations.

The initial release uses WebGL 2. WebGPU is an optional future backend, not a dependency for the seven-day target. The implementation uses a single direct Three.js renderer and does not use React Three Fiber as a rendering layer.

## 2. Technology decisions

### 2.1 Selected stack

| Technology | Role | Reason |
|---|---|---|
| Vite | Build/dev server | Fast setup and development feedback |
| React | UI composition and application state | Suitable for control panels and panels |
| Three.js | 3D rendering and scene management | Mature WebGL abstraction |
| GLSL | Custom visual and simulation shaders | Direct demonstration of GPU graphics concepts |
| GSAP | Optional camera/UI transitions | Smooth presentation animations |
| lucide-react | UI icons | Consistent lightweight icon set |
| Git | Version control | Safe incremental development |

**Implementation choice:** Use Three.js directly inside a React-owned canvas component. React Three Fiber and Drei are intentionally excluded from the baseline and should remain uninstalled. React owns the interface; a SceneManager owns the Three.js renderer, scene, camera, controls, GPU resources, and frame loop. This avoids introducing a second scene abstraction while keeping the rendering lifecycle explicit. Do not add R3F/Drei unless the architecture is deliberately revised for a concrete need.

### 2.2 Why WebGL 2 first

WebGL 2 provides a practical baseline for current desktop browsers and supports the shader and render-target techniques needed by the project. WebGPU offers more modern compute capabilities, but support and setup variation create avoidable schedule risk.

The project should use WebGL 2 for:
- Scene rendering.
- Custom GLSL materials.
- Framebuffer/render-target passes.
- GPU particle state updates, subject to capability checks.
- Post-processing effects.

## 3. High-level architecture

```mermaid
flowchart TB
    User[User]
    UI[React UI Layer]
    Store[Parameter / Preset State]
    App[Application Coordinator]
    Engine[Three.js Scene Manager]
    Camera[Camera Manager]
    Renderer[WebGL 2 Renderer]
    BH[Black Hole Subsystem]
    PS[Particle Simulation]
    PU[Procedural Universe]
    FX[Post-processing / Visual Effects]
    Shaders[GLSL Shader Programs]
    GPU[GPU: WebGL 2]

    User --> UI
    UI <--> Store
    Store --> App
    App --> Engine
    App --> BH
    App --> PS
    App --> PU
    Engine --> Camera
    Engine --> Renderer
    BH --> Shaders
    PS --> Shaders
    PU --> Shaders
    FX --> Shaders
    Engine --> BH
    Engine --> PS
    Engine --> PU
    Renderer --> FX
    Shaders --> GPU
    Renderer --> GPU
```

### 3.1 Responsibility boundaries

**React UI**
- Displays controls, status, presets, and information.
- Reads and changes application parameters.
- Does not update thousands of particle positions.
- Does not own the render loop.

**Application coordinator**
- Connects UI parameter changes to graphics subsystems.
- Applies presets and reset commands.
- Coordinates initialization and disposal.

**Scene Manager**
- Creates the Three.js scene, renderer, camera, and controls.
- Registers renderable subsystems.
- Owns the one application animation loop, preferably through `renderer.setAnimationLoop()`.
- Handles resize and resource cleanup.

**Graphics subsystems**
- Own their geometry, materials, shader uniforms, and subsystem-specific update logic.
- Expose a small consistent lifecycle API.
- Do not directly manipulate React components.

**GLSL shaders**
- Perform per-vertex and per-fragment calculations.
- Update particle state in GPU render targets when supported.
- Receive parameters through uniforms and textures.

## 4. Runtime and interaction flow

### 4.1 Initialization sequence

```mermaid
sequenceDiagram
    participant U as User
    participant R as React App
    participant C as App Coordinator
    participant S as Scene Manager
    participant G as WebGL Renderer
    participant P as Graphics Subsystems

    U->>R: Open COSMOS
    R->>C: Mount application
    C->>S: Initialize scene
    S->>G: Create WebGL 2 renderer
    G-->>S: Renderer and capabilities
    S->>P: Initialize subsystems
    P-->>S: Scene objects ready
    S-->>C: Initialization complete
    C-->>R: Ready status
    R-->>U: Display interactive universe
```

Initialization must fail gracefully. If WebGL 2 is unavailable, the app should show a clear compatibility message. If only the GPU particle path fails, the rest of the scene should continue using a fallback.

### 4.2 Per-frame rendering flow

```mermaid
flowchart TD
    A[Animation frame]
    B[Read elapsed time and delta time]
    C[Update time-dependent uniforms]
    D[Update GPU particle state]
    E[Update camera and object animation]
    F[Render scene]
    G[Optional post-processing]
    H[Present frame]
    A --> B --> C --> D --> E --> F --> G --> H
```

Use a bounded delta time so that a slow frame does not produce an extreme particle jump. Simulation updates should use a fixed or clamped time step where practical.

### 4.3 Parameter-change flow

```mermaid
sequenceDiagram
    participant User
    participant UI as React Control
    participant State as Parameter State
    participant App as App Coordinator
    participant Sub as Graphics Subsystem

    User->>UI: Change gravity slider
    UI->>State: Update gravityStrength
    State->>App: Notify parameter change
    App->>Sub: setParameters(...)
    Sub->>Sub: Update shader uniforms
    Sub-->>User: New behavior appears in next frame
```

High-frequency values such as per-frame time and pointer coordinates should not cause React to re-render the full interface every frame.

## 5. Component and module design

### 5.1 Suggested directory structure

```text
cosmos/
├── public/
│   └── assets/
│
├── src/
│   ├── app/
│   │   ├── App.jsx
│   │   ├── AppCoordinator.js
│   │   ├── defaultParameters.js
│   │   └── presets.js
│   │
│   ├── components/
│   │   ├── SimulationCanvas.jsx
│   │   ├── Header.jsx
│   │   ├── ControlPanel.jsx
│   │   ├── BlackHoleControls.jsx
│   │   ├── ParticleControls.jsx
│   │   ├── UniverseControls.jsx
│   │   ├── DisplayControls.jsx
│   │   ├── InfoPanel.jsx
│   │   └── StatusIndicator.jsx
│   │
│   ├── engine/
│   │   ├── SceneManager.js
│   │   ├── CameraManager.js
│   │   ├── RendererCapabilities.js
│   │   ├── QualityManager.js
│   │   └── ResourceTracker.js
│   │
│   ├── blackhole/
│   │   ├── BlackHoleSystem.js
│   │   ├── AccretionDisk.js
│   │   ├── blackHole.vert.glsl
│   │   ├── blackHole.frag.glsl
│   │   ├── disk.vert.glsl
│   │   └── disk.frag.glsl
│   │
│   ├── particles/
│   │   ├── ParticleSystem.js
│   │   ├── GpuParticleSimulation.js
│   │   ├── CpuParticleFallback.js
│   │   ├── particle.vert.glsl
│   │   ├── particle.frag.glsl
│   │   ├── simulation.vert.glsl
│   │   └── simulation.frag.glsl
│   │
│   ├── universe/
│   │   ├── StarField.js
│   │   ├── Nebula.js
│   │   ├── SeededRandom.js
│   │   └── nebula.frag.glsl
│   │
│   ├── effects/
│   │   ├── LensingEffect.js
│   │   └── PostProcessing.js
│   │
│   ├── shaders/
│   │   └── common/
│   │
│   ├── hooks/
│   │   └── useSimulation.js
│   │
│   ├── styles/
│   │   ├── global.css
│   │   └── interface.css
│   │
│   └── main.jsx
│
├── index.html
├── package.json
└── README.md
```

The structure is a target organization, not a requirement to create every file on Day 1. Add modules when their responsibility is implemented. The `.glsl` file names are illustrative; with Vite, choose and consistently use a supported shader-loading approach (for example, raw imports with `?raw`) when those files are introduced.

## 6. Core class/module responsibilities

### 6.1 SceneManager

**Responsibility:** Own the Three.js scene lifecycle.

Suggested public API:

```js
class SceneManager {
  async initialize(container) {}
  addSubsystem(subsystem) {}
  removeSubsystem(subsystem) {}
  setQuality(quality) {}
  start() {}
  stop() {}
  resize(width, height) {}
  dispose() {}
}
```

Responsibilities:
- Create `THREE.Scene`.
- Create `THREE.WebGLRenderer` with WebGL 2.
- Set pixel ratio with a sensible cap.
- Create and register the camera.
- Create orbit controls.
- Maintain the animation loop.
- Call subsystem updates and render.
- Handle viewport resize.
- Dispose of renderer and owned resources.

The React canvas component creates and disposes the SceneManager in an effect. It must not create a second renderer on every React render.

### 6.2 CameraManager

**Responsibility:** Camera configuration and user navigation.

Responsibilities:
- Create a perspective camera.
- Configure orbit controls.
- Enforce minimum and maximum zoom distances.
- Provide named camera presets.
- Support transitions between presets.
- Keep the camera aspect ratio synchronized with the canvas.

### 6.3 BlackHoleSystem

**Responsibility:** Compose the central black-hole visual.

Contains:
- Event-horizon representation.
- Accretion disk mesh and shader.
- Optional inner/outer glow layers.
- Lensing effect configuration.

Suggested API:

```js
class BlackHoleSystem {
  initialize(scene, parameters) {}
  update(deltaTime, elapsedTime) {}
  setParameters(parameters) {}
  getFocusPoint() {}
  dispose() {}
}
```

The event horizon can initially be a dark sphere or disc-like silhouette. The disk shader should create the main visual identity using radial coordinates, animated noise, color gradients, and emissive intensity.

### 6.4 ParticleSystem

**Responsibility:** Provide one public interface while hiding GPU/CPU implementation details.

Suggested API:

```js
class ParticleSystem {
  initialize(renderer, scene, parameters, capabilities) {}
  update(deltaTime, elapsedTime) {}
  setParameters(parameters) {}
  reset(seed) {}
  setPointerForce(pointerState) {}
  getMode() {} // "gpu" or "cpu"
  dispose() {}
}
```

Internally, ParticleSystem selects `GpuParticleSimulation` when supported and `CpuParticleFallback` otherwise.

### 6.5 GpuParticleSimulation

**Responsibility:** Store and update particle state on the GPU.

Recommended initial approach:
- Use square floating-point textures to store state.
- Each texel represents one particle.
- Keep position and velocity as separate simulation variables/textures (for example, `texturePosition` and `textureVelocity`). Do not treat position alone as the complete particle state.
- Use ping-pong render targets for each variable so a simulation pass reads the current state and writes the next state without sampling from the texture currently being written.
- Swap the read/write targets after each update.
- Render particles using the latest position state; the velocity state is used by the next simulation update.

A state texture can use channels as follows:

| Channel | Meaning |
|---|---|
| R | Position X |
| G | Position Y |
| B | Position Z |
| A | Optional packed value / spare |

A second texture can store velocity XYZ and an optional seed/age value. Alternatively, use separate position and velocity variables in a computation helper.

**Important:** Verify WebGL 2 floating-point color-buffer support and filtering requirements before initializing the GPU path. Do not assume that WebGL 2 automatically guarantees every float render-target configuration.

For a one-week project, Three.js `GPUComputationRenderer` from the examples package is a reasonable implementation helper. Import it from `three/addons/misc/GPUComputationRenderer.js` (the addon path provided by the installed Three.js package). Define separate computation variables for position and velocity and declare their dependencies so each update can read the previous position and velocity state. The helper manages render-target ping-pong; it does not replace the need to write and understand the GLSL update logic. If using it, document it as a helper abstraction and explain the shader update logic.

### 6.6 CpuParticleFallback

**Responsibility:** Keep the project usable when GPU simulation prerequisites fail.

- Use a smaller particle count.
- Update positions using a bounded delta time.
- Use a `BufferGeometry` position attribute.
- Mark the attribute for update only when necessary.
- Keep the same public ParticleSystem API.
- Clearly report the reduced simulation mode in the UI.

The fallback is not expected to match the GPU particle count or performance.

### 6.7 StarField

**Responsibility:** Create a repeatable star distribution.

- Generate positions using a seeded random generator.
- Use `THREE.BufferGeometry` and `THREE.Points`.
- Keep star count bounded by quality settings.
- Optionally vary size, color, and brightness.
- Rebuild only when the seed or relevant preset changes.

### 6.8 Nebula

**Responsibility:** Render a procedural cloud-like visual.

For the initial implementation, create at least one clearly visible nebula using a shader on one or more large planes/shells with layered value noise or simplex-style noise (fBm-style layering is suitable). Full volumetric ray marching is not required. The nebula is part of the must-have release scope, not merely optional polish.

Expose a small set of uniforms:
- Time.
- Seed.
- Density.
- Scale.
- Palette controls.
- Opacity/intensity.

### 6.9 LensingEffect

**Responsibility:** Apply a visual distortion around the black hole.

Required first implementation:
- Provide a visible screen-space distortion around the black-hole image.
- If practical, render the scene to a texture and use a post-processing shader to sample it with a radial offset around a configured screen-space center.
- Scale the offset using a lensing-strength parameter and distance from the center.
- Clamp or fade the distortion near the effect boundary.
- If a full post-processing pass becomes too costly for the schedule, use a simpler convincing distortion approximation, but keep it visible, controllable, and honestly labeled.

An advanced multi-pass effect or more physically informed lensing model is optional; a visible approximation is mandatory.

This is a screen-space artistic approximation. It is not a complete light-path integration through curved spacetime.

## 7. GPU particle simulation design

### 7.1 Conceptual pipeline

```mermaid
flowchart TB
    Init[Initialize particle positions and velocities]
    TexA[State texture A]
    TexB[State texture B]
    Update[Simulation shader update]
    Swap[Swap read/write targets]
    Render[Particle render shader]
    Screen[Rendered scene]

    Init --> TexA
    TexA --> Update
    Update --> TexB
    TexB --> Swap
    Swap --> Update
    TexB --> Render
    Render --> Screen
```

At each simulation step:
1. Bind the current state texture as input.
2. Bind the alternate render target as output.
3. Execute the update shader.
4. Swap read and write targets.
5. Render particles by sampling the latest state texture.

### 7.2 Gravity-inspired force

For particle position `p` and black-hole center `c`:

```glsl
vec3 direction = c - p;
float distanceSquared = dot(direction, direction);
float softenedDistanceSquared = max(distanceSquared, softening * softening);

vec3 acceleration =
    normalize(direction) * gravityStrength / softenedDistanceSquared;
```

This is a simplified artistic force model. A more numerically stable form may use:

```glsl
vec3 acceleration =
    direction * gravityStrength /
    pow(distanceSquared + softening * softening, 1.5);
```

Then integrate using a clamped time step:

```glsl
velocity += acceleration * deltaTime;
position += velocity * deltaTime;
```

The exact scaling must be tuned for the chosen scene coordinate system. Apply velocity damping or speed limits if needed.

### 7.3 Orbital initialization

Particles should not all begin at rest. Initialize them with tangential velocity around the central object:

- Choose a radius within a defined annulus.
- Choose a random angular position.
- Place the particle in the disk plane with slight vertical variation.
- Give it tangential velocity.
- Add small variation to avoid perfectly uniform rings.

This creates an interesting orbital distribution immediately.

### 7.4 Numerical safeguards

- Clamp `deltaTime`.
- Use gravitational softening.
- Bound maximum velocity.
- Define a minimum radius or respawn region.
- Respawn particles that escape the simulation bounds if appropriate.
- Keep simulation parameters within safe ranges.
- Test extreme slider values.

## 8. Black-hole shader design

### 8.1 Accretion disk

Use a plane or annular geometry oriented around the black-hole center. Pass UV coordinates to the fragment shader.

Possible shader ingredients:
- Polar/radial coordinates.
- Angular rotation over time.
- Layered procedural noise.
- Radial brightness falloff.
- Hot inner-disk color and cooler outer-disk color.
- Emissive output.
- Alpha fade at inner and outer boundaries.

A conceptual color blend:

```glsl
float radius = length(uv - 0.5);
float angle = atan(uv.y - 0.5, uv.x - 0.5);

float animatedAngle = angle - time * rotationSpeed;
float turbulence = proceduralNoise(vec2(animatedAngle * scale, radius * scale));

vec3 color = mix(innerColor, outerColor, radialGradient);
color *= intensity * turbulence;
```

This is pseudocode for the design. Final UV mapping depends on the chosen disk geometry and shader.

### 8.2 Event horizon and glow

- Render the event horizon as a dark central silhouette.
- Use emissive geometry or a shader ring for the surrounding glow.
- Avoid excessive bloom that washes out the disk.
- Keep the visual center aligned with the lensing effect's configured center.

### 8.3 Lensing approximation

A screen-space shader can offset the sampled background coordinate radially toward the black-hole center. The offset should depend on distance from the center, with a controlled maximum to avoid extreme artifacts.

Document the effect as **screen-space gravitational-lensing approximation** in the technical panel.

## 9. Procedural generation design

### 9.1 Seeded random generator

Use a deterministic seeded pseudo-random function for star positions and preset variation. The same seed must produce the same generated arrangement.

Do not use `Math.random()` directly for data that needs to be reproduced by a seed unless it is wrapped by a seeded generator.

### 9.2 Universe presets

Suggested initial presets:

| Preset | Visual direction | Parameter changes |
|---|---|---|
| Event Horizon | Warm black hole and dense disk | Warm disk palette, stronger disk intensity |
| Deep Nebula | Blue/purple cloud field | Higher nebula density, cooler palette |
| Stellar Drift | Wide star field and dispersed particles | Lower nebula density, broader star distribution |

Presets should be data objects, not separate hard-coded scenes.

Example shape:

```js
export const presets = {
  eventHorizon: {
    seed: 11,
    gravityStrength: 0.85,
    diskRotationSpeed: 1.0,
    diskIntensity: 1.2,
    nebulaDensity: 0.25,
  },
};
```

## 10. State and parameter management

### 10.1 State ownership

React owns user-facing parameter values and panel visibility. The graphics engine owns mutable Three.js objects and per-frame values.

Suggested state categories:

| State | Owner | Update frequency |
|---|---|---|
| Gravity strength | React/app state | On user change |
| Disk rotation speed | React/app state | On user change |
| Particle count preset | React/app state | On user change |
| Nebula seed | React/app state | On preset/regenerate |
| Active panel | React UI | On user action |
| Camera position | Camera Manager | Per interaction/frame |
| Particle positions/velocities | GPU/particle subsystem | Every simulation step |
| Shader time | Scene Manager/subsystem | Every frame |
| Pointer coordinates | Input handler/ref | On pointer movement |

### 10.2 Default parameters

Keep defaults in one module. Validate or clamp values before forwarding them to shaders.

```js
export const DEFAULT_PARAMETERS = {
  gravityStrength: 0.85,
  diskRotationSpeed: 1.0,
  diskIntensity: 1.0,
  lensingStrength: 0.5,
  particleCount: 10000,
  particleSpeed: 1.0,
  particleSize: 1.0,
  nebulaDensity: 0.5,
  nebulaScale: 1.0,
  nebulaSeed: 1,
  quality: "balanced",
};
```

### 10.3 Subsystem contract

Subsystems should follow a common lifecycle where practical:

```ts
interface GraphicsSubsystem {
  initialize(context, parameters): void | Promise<void>;
  update(deltaTime, elapsedTime): void;
  setParameters(parameters): void;
  reset?(): void;
  dispose(): void;
}
```

The exact implementation can use JavaScript rather than TypeScript, but the contract should remain consistent.

## 11. Rendering and performance strategy

### 11.1 Quality profiles

| Setting | Performance | Balanced | Quality |
|---|---|---|---|
| Particle count | Low | Medium | High, hardware-tested |
| Device pixel ratio | Capped low | Moderate cap | Higher cap |
| Bloom | Off/low | Optional | On |
| Nebula detail | Low | Medium | High |
| Lensing resolution | Reduced | Medium | Full render resolution |

Do not assume a fixed high particle count is suitable for every GPU. Benchmark the target machine.

### 11.2 Performance rules

- Cap `renderer.setPixelRatio()` rather than blindly using the full device pixel ratio.
- Avoid React state updates inside the animation loop.
- Reuse geometry, materials, vectors, and temporary objects.
- Avoid rebuilding procedural geometry unless its seed/configuration changes.
- Keep post-processing optional.
- Dispose of textures, render targets, geometries, and materials.
- Monitor frame time during development.
- Use a lower render-target resolution for expensive effects if needed.

### 11.3 Capability detection

At initialization:
1. Confirm WebGL 2 context creation.
2. Query required extensions and limits, including `EXT_color_buffer_float` when using floating-point color attachments.
3. Verify the actual chosen texture format, framebuffer completeness, and any filtering requirements. Extension presence alone should not be treated as proof that the exact configuration works.
4. Initialize GPU particle simulation only after checks pass.
5. Otherwise initialize the CPU fallback.
6. Display the selected mode in the UI.

Particle counts are quality-profile targets, not universal guarantees. Start conservatively, benchmark on the presentation machine, and lower the count automatically or through the selected profile when frame time becomes unacceptable.

Do not treat the existence of WebGL 2 as proof that all floating-point render-target operations are available.

## 12. Resource lifecycle and error handling

### 12.1 Resource ownership

Every subsystem must dispose of resources it creates:
- Geometries.
- Materials.
- Textures.
- Render targets.
- Post-processing passes.
- Event listeners.
- Controls.
- Animation callbacks or frame-loop registrations.

SceneManager owns the renderer and shared scene-level resources. A subsystem owns its internal resources.

### 12.2 React lifecycle

The canvas component should:
- Create the SceneManager once per mount.
- Initialize it with the container element.
- Store the manager in a ref.
- Forward parameter changes through a controlled effect or coordinator method.
- Dispose it during unmount.
- Avoid renderer creation during ordinary React renders.

There must be exactly one owner of the render loop: SceneManager. Prefer `renderer.setAnimationLoop(callback)` and stop it with `renderer.setAnimationLoop(null)` during disposal. React components and individual subsystems must not start their own competing animation loops. Subsystems expose `update(deltaTime, elapsedTime)` and are called by SceneManager from that one loop.

### 12.3 Failure modes

| Failure | Required behavior |
|---|---|
| WebGL 2 unavailable | Show compatibility message |
| GPU particle initialization fails | Switch to CPU/reduced mode |
| Shader compilation fails | Log useful development detail and show a controlled error state |
| Resize event occurs | Resize renderer and camera |
| Component unmounts | Dispose resources and listeners |
| Extreme parameter input | Clamp to valid range |

## 13. Testing strategy

### 13.1 Manual tests

- Initial load.
- Camera orbit, zoom, and pan.
- Window resize.
- Black-hole shader animation.
- Parameter updates.
- Particle reset.
- GPU and fallback modes.
- Preset switching.
- Presentation mode.
- Scene cleanup and remount.
- Quality settings.

### 13.2 Visual regression checklist

Capture reference screenshots for:
- Default universe.
- Black-hole close-up.
- Dense particle orbit.
- Each universe preset.
- Presentation mode.

The purpose is to notice regressions in composition, color, and shader behavior. Pixel-perfect automated comparison is not required for the first week.

### 13.3 Performance checks

Record:
- Approximate frame rate or frame time.
- Particle count.
- Quality profile.
- Whether GPU or CPU simulation is active.
- Browser and graphics hardware used for the final demonstration.

## 14. Seven-day implementation sequence

| Day | Architecture work | Exit condition |
|---|---|---|
| 1 | App shell, SceneManager, camera, star field | Navigable universe renders |
| 2 | BlackHoleSystem and disk shader | Animated black hole looks convincing |
| 3 | ParticleSystem and GPU update path | Particles respond to gravity; fallback works |
| 4 | Nebula and seeded presets | Procedural scene variation works |
| 5 | Parameter integration and controls | UI controls reliably change the scene |
| 6 | Lensing approximation, polish, quality scaling | Stable integrated application |
| 7 | Testing, performance tuning, presentation | Demonstration-ready build |

**Integration rule:** Each day ends with a working application. Do not allow a subsystem to remain isolated until the final integration day.

## 15. Design decisions and rationale

| Decision | Choice | Rationale |
|---|---|---|
| Main renderer | Three.js / WebGL 2 | Strong graphics features with browser compatibility |
| UI | React | Clear component and state organization |
| Scene integration | Direct Three.js lifecycle | Keeps render loop and resource ownership explicit |
| GPU simulation | Separate position/velocity variables with ping-pong render targets / GPUComputationRenderer | Achievable GPU particle update technique with explicit state ownership |
| Fallback | CPU BufferGeometry simulation | Graceful behavior on unsupported hardware |
| Lensing | Screen-space approximation | Visually effective within the time limit |
| Nebula | Procedural shader on planes/shells | More achievable than full volumetric ray marching |
| Backend | None | No server-side functionality is required |
| WebGPU | Deferred | Avoids compatibility and schedule risk |

## 16. Technical explanation the student should be prepared to give

By the end of the project, the student should be able to explain:

1. How the scene, camera, projection, and renderer work together.
2. The difference between vertex and fragment shaders.
3. How UV coordinates are used to shade the accretion disk.
4. How procedural noise creates nebula patterns.
5. How a texture can store particle state.
6. Why ping-pong render targets are used for GPU simulation.
7. How the simplified gravitational force changes particle motion.
8. Why time-step clamping and gravitational softening are needed.
9. How the screen-space lensing approximation distorts the rendered image.
10. What the implementation does not model physically.

---

**Revision 1.1:** Makes direct Three.js/no R3F the explicit baseline; specifies separate position and velocity GPU state; clarifies float-target capability checks, mandatory procedural nebula and lensing approximation, hardware-dependent particle counts, and single render-loop ownership.

**Architecture baseline:** Keep the first implementation modular but not over-engineered. Implement only the abstractions needed by the current milestone. The architecture should make the seven-day project easier to finish, test, and explain—not become a project of its own.
