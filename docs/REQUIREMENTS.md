# COSMOS — Software Requirements Specification (SRS)

**Project:** COSMOS — Interactive Universe Laboratory  
**Document:** Software Requirements Specification  
**Version:** 1.0  
**Status:** Baseline for the seven-day implementation  
**Target platform:** Modern desktop web browsers  
**Primary rendering API:** WebGL 2 through Three.js  
**Project type:** Interactive computer-graphics web application

---

## 1. Purpose

COSMOS is an interactive, browser-based computer-graphics application that presents a procedurally generated space environment containing a black hole, an animated accretion disk, stars, nebula-like structures, and GPU-driven particles.

The application is intended as a computer graphics class project. It must be visually compelling while also demonstrating identifiable graphics techniques and algorithms. Users should be able to explore the scene, change simulation parameters, and observe the visual results immediately.

This document defines what the application must do, the constraints under which it will be built, and the criteria used to decide whether the project is complete. The companion **COSMOS Architecture and Design** document describes how the requirements are intended to be implemented.

## 2. Product vision and goals

### 2.1 Vision

Present a small interactive universe laboratory in which the user can explore a visually rich cosmic scene and experiment with simplified gravitational and procedural graphics effects.

### 2.2 Primary goals

1. Render a navigable 3D space environment in a web browser.
2. Render a visually convincing black hole and animated accretion disk using custom shader work.
3. Simulate a large collection of particles with GPU-assisted updates where supported.
4. Make particle behavior respond to a central gravitational object and user-adjustable parameters.
5. Generate procedural star and nebula variations from a seed.
6. Provide an intuitive control interface that changes the scene in real time.
7. Explain the graphics techniques through concise in-app technical information.
8. Remain stable and presentable within a one-week development schedule.

### 2.3 Non-goals for the initial release

The first release is a graphics demonstration, not a scientific astrophysics simulator. The following are explicitly outside the required scope:

- Full general-relativistic ray tracing or physically exact gravitational lensing.
- Scientifically accurate accretion-disk fluid dynamics.
- A complete volumetric fluid simulation.
- A persistent user account, cloud backend, or database.
- Multiplayer or shared universes.
- Mobile-first optimization.
- Arbitrary construction of complex 3D objects.
- A physically accurate galaxy formation model.

Visual approximations must be described honestly in the UI and presentation.

## 3. Users and usage context

### 3.1 Primary user

A student or instructor operating the application on a desktop or laptop with a modern browser and a graphics-capable GPU.

### 3.2 Main usage scenarios

- Open the application and view the default universe.
- Rotate, pan, and zoom around the central black hole.
- Change gravitational strength and observe particle trajectories.
- Adjust particle count, speed, and visual intensity.
- Change the procedural universe seed or select a preset.
- Toggle optional visual effects to compare rendering results.
- Enter a clean cinematic/presentation mode.
- Read a short explanation of the graphics techniques being demonstrated.

## 4. Scope and release priorities

### 4.1 Must-have (release acceptance scope)

- React/Vite application shell.
- Three.js WebGL 2 scene.
- Responsive canvas and orbit-style camera controls.
- Procedural star field.
- At least one visible procedural nebula-like structure.
- Black-hole visual with event-horizon representation.
- Animated procedural accretion-disk shader.
- A visible screen-space gravitational-lensing/distortion approximation. It must be labeled as an artistic approximation, not physically accurate general-relativistic ray tracing.
- Particle system with gravity-inspired attraction/orbit behavior.
- GPU particle update path on supported hardware, using separate position and velocity state (for example, separate textures/variables in a ping-pong computation).
- A reduced CPU fallback or graceful reduced-quality mode if GPU simulation prerequisites are unavailable.
- Controls for the main simulation parameters.
- At least three repeatable universe presets or seed-based generation.
- Basic performance/quality setting.
- Reset-to-default behavior.
- Basic technical information panel.
- No critical runtime errors in the target browser.

### 4.2 Should-have (implement if the must-have scope is stable)

- Particle trails.
- Mouse interaction that attracts or repels particles.
- Additional gravitational objects.
- Cinematic camera transitions.
- Full-screen presentation mode.
- Optional bloom/glow post-processing.
- More nebula variation and animation.
- Screenshot/export of the current view, if time permits.

### 4.3 Could-have / future work

- WebGPU compute implementation.
- Advanced volumetric nebula rendering.
- More physically based gravitational lensing.
- Multiple interacting black holes.
- Save/load custom scenes.
- Audio-reactive visualization.
- Full-screen shader-based fractal or fluid side mode.

## 5. Functional requirements

Requirement IDs are used in the traceability matrix in Section 11.

### 5.1 Application and scene lifecycle

**FR-001 — Application launch**  
The application shall load into a usable default universe without requiring user registration.

**FR-002 — Scene initialization**  
The application shall initialize the renderer, scene, camera, lighting/environment objects, and controls in a defined lifecycle.

**FR-003 — Responsive rendering**  
The render canvas shall update its dimensions and camera aspect ratio when the browser viewport changes.

**FR-004 — Animation lifecycle**  
The application shall run a controlled animation loop and stop or clean up animation resources when the scene is disposed or replaced.

**FR-005 — Reset**  
The user shall be able to restore the default scene parameters and camera state.

### 5.2 Camera and navigation

**FR-006 — Orbit navigation**  
The user shall be able to orbit around the main scene using pointer or mouse input.

**FR-007 — Zoom**  
The user shall be able to zoom in and out within safe minimum and maximum distances.

**FR-008 — Pan**  
The user shall be able to pan the camera where supported by the selected controls.

**FR-009 — Camera presets**  
The application should provide a small number of useful views, such as overview, black-hole close-up, and wide-universe view.

**FR-010 — Presentation mode**  
The user should be able to hide most interface panels to present the graphics in a clean full-screen view.

### 5.3 Black-hole visual system

**FR-011 — Event horizon representation**  
The scene shall display a dark central region representing the event horizon.

**FR-012 — Accretion disk**  
The scene shall display a disk-shaped structure around the central object.

**FR-013 — Disk animation**  
The disk shall animate continuously, with a controllable rotation speed.

**FR-014 — Procedural disk appearance**  
The disk shall use a custom shader or procedural material to create non-uniform color, brightness, and/or turbulent detail rather than relying only on a static image.

**FR-015 — Gravitational distortion**  
The application shall provide a visual approximation of gravitational lensing or screen-space distortion around the black hole. The interface and documentation shall identify it as an approximation.

**FR-016 — Adjustable black-hole parameters**  
The user shall be able to adjust at minimum gravitational strength and disk rotation speed. Additional visual parameters may include disk intensity, disk color preset, and lensing strength.

### 5.4 Particle simulation

**FR-017 — Particle rendering**  
The application shall render a configurable collection of particles around the central object.

**FR-018 — Particle motion**  
Particles shall move over time using a gravity-inspired force model and/or orbital initialization.

**FR-019 — Gravitational parameter**  
The user shall be able to change the gravitational strength and see the change reflected in subsequent particle motion.

**FR-020 — Particle quantity**  
The user shall be able to select from a small set of supported particle-count quality levels. Available counts must be bounded by the selected quality profile and tested hardware capability; the UI must not promise a fixed maximum on every device.

**FR-021 — Particle appearance**  
Particles shall have configurable visual size and/or intensity, with a coherent color treatment.

**FR-022 — GPU update path**  
On compatible hardware, particle state updates shall be performed using a GPU-based method such as ping-pong render targets or Three.js GPUComputationRenderer. Position and velocity must be represented as distinct simulation state values (for example, separate GPU variables/textures), even if a helper manages the render targets.

**FR-023 — Fallback behavior**  
If required floating-point render-target capabilities are unavailable or GPU initialization fails, the application shall use a reduced CPU particle mode or a clearly indicated reduced-quality mode instead of failing completely.

**FR-024 — Stable numerical behavior**  
The simulation shall use a bounded time step and softened gravitational force or equivalent safeguards to reduce unstable particle acceleration near the central object.

**FR-025 — Particle reset**  
The user shall be able to reset particle positions and velocities without reloading the page.

**FR-026 — Optional pointer force**  
If implemented, pointer attraction/repulsion shall be toggleable and shall not prevent camera navigation.

### 5.5 Procedural universe and nebula

**FR-027 — Procedural star field**  
Stars shall be generated algorithmically rather than requiring a large pre-authored star image.

**FR-028 — Repeatable generation**  
A seed or preset shall allow the user to reproduce a procedural arrangement.

**FR-029 — Nebula appearance**  
The application shall render at least one clearly visible procedural nebula-like structure using shader noise, layered procedural shapes, or another generated technique. A simple layered shader on a plane or shell is sufficient; full volumetric ray marching is not required.

**FR-030 — Nebula controls**  
The user should be able to adjust a small number of nebula parameters such as density, scale, color palette, or animation speed.

**FR-031 — Universe presets**  
The application shall provide at least three named presets that produce meaningfully different visual configurations.

### 5.6 User interface and feedback

**FR-032 — Main interface**  
The application shall provide a clear main interface with the 3D scene as the primary visual focus.

**FR-033 — Parameter controls**  
Controls shall expose the principal parameters without requiring code edits.

**FR-034 — Immediate feedback**  
Changes to controls shall update the scene promptly and visibly.

**FR-035 — Parameter grouping**  
Controls shall be grouped by subsystem, for example Black Hole, Particles, Universe, and Display.

**FR-036 — Technical information**  
The application shall provide concise explanations of the main graphics techniques, including shaders, procedural generation, particle simulation, and the lensing approximation.

**FR-037 — Simulation status**  
The interface should indicate when the simulation is active and should display a helpful warning if a reduced fallback mode is being used.

**FR-038 — Accessible labels**  
Interactive controls shall have visible or programmatic labels and usable keyboard focus where practical.

### 5.7 Quality and presentation

**FR-039 — Quality settings**  
The user shall be able to select at least a performance-oriented and a quality-oriented rendering configuration, or the application shall select a safe default automatically.

**FR-040 — Visual consistency**  
The interface shall use a consistent visual style and avoid obstructing the central graphics.

**FR-041 — Error handling**  
The application shall handle WebGL initialization failure with a clear message rather than an unexplained blank canvas.

## 6. Non-functional requirements

### 6.1 Performance

**NFR-001** The application should target smooth interaction on a typical modern student laptop with an integrated or discrete GPU.

**NFR-002** The default particle count shall be selected based on measured performance, not on an arbitrary maximum.

**NFR-003** Expensive effects such as bloom and lensing shall be optional or quality-scalable.

**NFR-004** The render loop shall avoid unnecessary React state updates every frame. High-frequency graphics updates shall remain in the rendering layer.

**NFR-005** The application shall avoid creating new geometries, materials, or GPU resources every animation frame.

### 6.2 Compatibility

**NFR-006** The primary target shall be a current desktop version of Chrome, Edge, or Firefox with WebGL 2 support.

**NFR-007** WebGPU shall not be a required dependency for the initial release.

**NFR-008** The application shall detect relevant graphics capability before enabling GPU simulation features.

### 6.3 Reliability and maintainability

**NFR-009** Rendering, simulation, UI, and procedural generation responsibilities shall be separated into modules.

**NFR-010** Shader source shall be stored in clearly named files and documented with comments for non-obvious calculations.

**NFR-011** Scene resources shall be disposed when no longer needed to reduce GPU memory leaks.

**NFR-012** Important simulation parameters shall have centralized defaults and sensible minimum/maximum bounds.

### 6.4 Usability

**NFR-013** A first-time user shall be able to discover basic camera navigation and the main controls without reading external documentation.

**NFR-014** Controls shall use meaningful names and units or clearly state when values are artistic, normalized parameters rather than physical units.

**NFR-015** The application shall provide a reset action.

## 7. Data and parameter definitions

The initial release is client-side and does not require persistent storage. Parameters may be held in application state and reset to defaults.

Suggested initial parameter model (values are starting points and must be tuned after visual testing):

| Parameter | Suggested default | Range / choices | Meaning |
|---|:---:|:---:|---|
| `gravityStrength` | 0.85 | 0.0–2.0 | Artistic scale for gravitational acceleration |
| `diskRotationSpeed` | 1.0 | 0.0–3.0 | Accretion disk animation multiplier |
| `diskIntensity` | 1.0 | 0.2–2.0 | Disk emissive brightness |
| `lensingStrength` | 0.5 | 0.0–1.0 | Screen-space distortion amount |
| `particleCount` | 10000 | 2500/10000/25000 | Selected simulation scale; hardware dependent |
| `particleSpeed` | 1.0 | 0.1–2.0 | Motion multiplier |
| `particleSize` | 1.0 | 0.5–2.0 | Visual point-size multiplier |
| `nebulaDensity` | 0.5 | 0.0–1.0 | Nebula visibility/density |
| `nebulaScale` | 1.0 | 0.5–3.0 | Procedural feature scale |
| `nebulaSeed` | 1 | Integer | Reproducible procedural variation |
| `quality` | `balanced` | `performance`/`balanced`/`quality` | Rendering quality profile |

These values are normalized artistic controls unless a feature explicitly documents a physical unit. Do not label them as real-world mass, distance, or gravitational constants.

## 8. User interaction flows

### 8.1 First launch

1. User opens the application.
2. Application checks WebGL 2 availability and relevant capabilities.
3. Application initializes the default universe.
4. A brief loading state is shown while shaders and scene resources initialize.
5. User sees the main scene and a short navigation hint.
6. User can orbit/zoom and open subsystem controls.

### 8.2 Change gravitational strength

1. User opens the Particle or Black Hole controls.
2. User changes the gravity-strength control.
3. The UI state updates.
4. The simulation layer receives the new parameter.
5. Particle trajectories change over subsequent frames.
6. The user can reset the particle simulation to compare behavior.

### 8.3 Change universe preset

1. User selects a preset.
2. The application updates the procedural seed and relevant visual parameters.
3. The procedural star/nebula configuration regenerates.
4. The camera remains usable and the application does not reload.

### 8.4 Enter presentation mode

1. User activates presentation mode.
2. Secondary panels and non-essential labels are hidden.
3. The 3D scene expands to the available viewport.
4. User can exit presentation mode to restore controls.

## 9. Validation and acceptance criteria

The project is considered ready for presentation when all mandatory criteria below pass.

| ID | Acceptance test | Expected result |
|---|---|---|
| AT-001 | Open the application in a supported desktop browser | Default scene loads without critical errors |
| AT-002 | Rotate and zoom the camera | Camera responds smoothly and stays within limits |
| AT-003 | Resize the browser | Canvas and camera update correctly |
| AT-004 | Observe the black hole | Event-horizon region and animated disk are visible |
| AT-005 | Change disk speed | Disk animation speed visibly changes |
| AT-006 | Change lensing strength | Distortion effect visibly changes or can be disabled |
| AT-007 | Change gravity strength | Particle movement changes in a repeatable way |
| AT-008 | Change particle quality/count | Particle density changes without breaking the scene |
| AT-009 | Reset particles | Particle distribution returns to its initial state |
| AT-010 | Change universe preset/seed | Star and/or nebula arrangement changes |
| AT-011 | Change quality mode | Rendering cost or effect quality changes appropriately |
| AT-012 | Disable GPU simulation capability or force fallback | Application remains usable in reduced mode |
| AT-013 | Enter and exit presentation mode | Panels hide and return correctly |
| AT-014 | Use reset controls | Parameters and camera return to defined defaults |
| AT-015 | Open technical information | Explanations accurately describe implemented techniques |

### Definition of done

- All must-have functional requirements are implemented or an explicitly documented, agreed substitute is used.
- No known critical crash or blank-canvas issue remains on the presentation machine.
- Main controls have been tested.
- Performance has been checked on the actual demonstration hardware.
- The project can be started from the documented commands.
- The student can explain the main rendering pipeline and at least three implemented graphics techniques.

## 10. Risks and mitigation

| Risk | Impact | Mitigation |
|---|---|---|
| GPU float render targets unsupported | GPU particle simulation cannot initialize | Detect capabilities; provide CPU/reduced fallback |
| Shader compilation errors | Blank or incomplete scene | Build and test one shader at a time; show useful errors in development |
| Too much scope | Incomplete final project | Protect must-have scope; defer future features |
| Poor performance | Unsmooth presentation | Adaptive particle count, reduced resolution, optional post-processing |
| Lensing effect takes too long | Delays core features | Implement a simple screen-space distortion approximation; defer advanced ray tracing |
| Integration conflicts | Subsystems fail when combined | Define stable subsystem APIs and integrate continuously |
| Visual polish consumes development time | Core simulation remains unfinished | Complete functional milestones before final polish |
| Presentation hardware differs | Demo fails on the day | Test on the actual machine and keep a recorded backup |

## 11. Requirement traceability

| Requirement group | Architecture subsystem |
|---|---|
| FR-001–FR-005 | Application shell and Scene Manager |
| FR-006–FR-010 | Camera Manager and UI |
| FR-011–FR-016 | Black Hole subsystem and shader pipeline |
| FR-017–FR-026 | Particle Simulation subsystem |
| FR-027–FR-031 | Procedural Universe subsystem |
| FR-032–FR-038 | React UI and state/parameter store |
| FR-039–FR-041 | Renderer capability manager, quality manager, and error handling |
| NFR-001–NFR-005 | Rendering and simulation architecture |
| NFR-006–NFR-008 | Capability detection and fallback strategy |
| NFR-009–NFR-015 | Module boundaries, lifecycle, and UI design |

## 12. Assumptions and open decisions

1. The application is primarily demonstrated on a desktop/laptop.
2. A modern browser with WebGL 2 is available.
3. The project does not require a backend or network service.
4. Exact particle counts and shader complexity will be tuned after testing the target machine.
5. The initial graphics are scientifically inspired visualizations, not validated astrophysical simulations.
6. If a library or helper is used for GPU computation, the student must still understand and be able to explain the update process and force model.

---

**Revision 1.1:** Clarifies the must-have nebula, mandatory lensing approximation, separate GPU particle state, and hardware-dependent particle-count limits.

**Baseline rule:** If a proposed feature threatens the completion of a must-have requirement, defer the proposed feature. A smaller, complete, explainable graphics application is preferable to a larger unfinished one.
