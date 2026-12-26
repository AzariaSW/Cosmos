import { useCallback, useEffect, useRef, useState } from "react";
import {
  Star,
  Maximize2,
  Minimize2,
  RotateCcw,
  RotateCw,
  LocateFixed,
} from "lucide-react";

import { UNIVERSE_PRESETS } from "./universe/UniversePresets.js";
import SimulationCanvas from "./components/SimulationCanvas.jsx";
import ControlPanel from "./components/ControlPanel.jsx";

function App() {
  const sceneManager = useRef(null);

  const [isPresentationMode, setIsPresentationMode] = useState(false);
  const [zoomSensitivity, setZoomSensitivity] = useState(2);
  const [rotationSensitivity, setRotationSensitivity] = useState(1);
  const [panSensitivity, setPanSensitivity] = useState(1);
  const [diskRotationSpeed, setDiskRotationSpeed] = useState(0.7);
  const [diskIntensity, setDiskIntensity] = useState(0.9);
  const [gravityStrength, setGravityStrength] = useState(0.65);
  const [particleSpeed, setParticleSpeed] = useState(0.8);
  const [particleSize, setParticleSize] = useState(1.0);
  const [particleMode, setParticleMode] = useState("checking");
  const [activePreset, setActivePreset] = useState("deepNebula");
  const [activeCameraPreset, setActiveCameraPreset] = useState("overview");
  const [universeSeed, setUniverseSeed] = useState("42");
  const [lensingStrength, setLensingStrength] = useState(0.75);
  const [nebulaSettings, setNebulaSettings] = useState({
    density: 0.62,
    scale: 1.2,
    speed: 0.7,
    opacity: 0.58,
  });
  const [renderQuality, setRenderQuality] = useState("balanced");
  const [renderPixelRatio, setRenderPixelRatio] = useState(1);
  const [activeParticleCount, setActiveParticleCount] = useState(10000);
  const [performanceStats, setPerformanceStats] = useState(null);

  const handleSceneReady = useCallback((manager) => {
    if (!manager) {
      return;
    }

    sceneManager.current = manager;
    setParticleMode(manager.getParticleMode());
    setRenderQuality(manager.getRenderQuality());
    setRenderPixelRatio(manager.getRenderPixelRatio());
    setLensingStrength(manager.getLensingStrength());
    setActiveParticleCount(manager.getActiveParticleCount());
  }, []);

  const resetCamera = () => {
    sceneManager.current?.resetCamera();
    setActiveCameraPreset("overview");
  };

  const handleZoomChange = (value) => {
    const sensitivity = Number(value);

    setZoomSensitivity(sensitivity);
    sceneManager.current?.setZoomSensitivity(sensitivity);
  };

  const handleRotationChange = (value) => {
    const sensitivity = Number(value);

    setRotationSensitivity(sensitivity);
    sceneManager.current?.setRotationSensitivity(sensitivity);
  };

  const handlePanChange = (value) => {
    const sensitivity = Number(value);

    setPanSensitivity(sensitivity);
    sceneManager.current?.setPanSensitivity(sensitivity);
  };

  const handleDiskRotationChange = (value) => {
    const speed = Number(value);

    setDiskRotationSpeed(speed);
    sceneManager.current?.setDiskRotationSpeed(speed);
  };

  const handleDiskIntensityChange = (value) => {
    const intensity = Number(value);

    setDiskIntensity(intensity);
    sceneManager.current?.setDiskIntensity(intensity);
  };

  const handleGravityChange = (value) => {
    const gravity = Number(value);

    setGravityStrength(gravity);
    sceneManager.current?.setGravityStrength(gravity);
  };

  const handleParticleSpeedChange = (value) => {
    const speed = Number(value);

    setParticleSpeed(speed);
    sceneManager.current?.setParticleSpeed(speed);
  };

  const handleParticleSizeChange = (value) => {
    const size = Number(value);

    setParticleSize(size);
    sceneManager.current?.setParticleSize(size);
  };

  const handleParticleReset = () => {
    sceneManager.current?.resetParticles();
  };

  const handlePresetChange = (presetId) => {
    const preset = UNIVERSE_PRESETS[presetId];
    const manager = sceneManager.current;

    if (!preset || !manager) return;

    const applied = manager.applyPreset(presetId);

    if (!applied) return;

    setActivePreset(presetId);
    setUniverseSeed(String(preset.seed));
    setNebulaSettings({
      density: preset.nebula.density,
      scale: preset.nebula.scale,
      speed: preset.nebula.speed,
      opacity: preset.nebula.opacity,
    });
    setDiskRotationSpeed(preset.blackHole.rotationSpeed);
    setDiskIntensity(preset.blackHole.intensity);
    setGravityStrength(preset.particles.gravityStrength);
    setParticleSpeed(preset.particles.particleSpeed);
    setParticleSize(preset.particles.particleSize);
    setActiveParticleCount(manager.getActiveParticleCount());
  };

  const handleSeedChange = (value) => {
    setUniverseSeed(value);
  };

  const handleRegenerateUniverse = () => {
    const seed = Number(universeSeed);

    if (!Number.isInteger(seed) || seed < 0 || seed > 999999999) {
      return;
    }

    const applied = sceneManager.current?.setUniverseSeed(seed);

    if (applied) {
      setActivePreset(null);
    }
  };

  const handleNebulaChange = (parameter, value) => {
    const numericValue = Number(value);

    setNebulaSettings((current) => ({
      ...current,
      [parameter]: numericValue,
    }));

    sceneManager.current?.setNebulaParameters({
      [parameter]: numericValue,
    });

    setActivePreset(null);
  };

  const handleCameraPresetChange = (presetName) => {
    const applied = sceneManager.current?.setCameraPreset(presetName);

    if (applied) {
      setActiveCameraPreset(presetName);
    }
  };

  const handleRenderQualityChange = (profile) => {
    const manager = sceneManager.current;

    if (!manager) return;

    const applied = manager.setRenderQuality(profile);

    if (!applied) return;

    setRenderQuality(profile);
    setRenderPixelRatio(manager.getRenderPixelRatio());
    setActiveParticleCount(manager.getActiveParticleCount());
  };

  const handleLensingChange = (value) => {
    const strength = Number(value);

    sceneManager.current?.setLensingStrength(strength);
    setLensingStrength(strength);
  };

  const handlePerformanceUpdate = useCallback((stats) => {
    setPerformanceStats(stats);
  }, []);

  const handleResetAll = () => {
    const manager = sceneManager.current;
    const preset = UNIVERSE_PRESETS.deepNebula;

    if (!manager) return;

    const applied = manager.applyPreset("deepNebula");

    if (!applied) return;

    manager.resetParticles();
    manager.resetCamera();
    manager.setZoomSensitivity(2);
    manager.setRotationSensitivity(1);
    manager.setPanSensitivity(1);
    manager.setRenderQuality("balanced");
    manager.setLensingStrength(0.75);

    setActivePreset("deepNebula");
    setUniverseSeed(String(preset.seed));
    setDiskRotationSpeed(preset.blackHole.rotationSpeed);
    setDiskIntensity(preset.blackHole.intensity);
    setGravityStrength(preset.particles.gravityStrength);
    setParticleSpeed(preset.particles.particleSpeed);
    setParticleSize(preset.particles.particleSize);
    setNebulaSettings({
      density: preset.nebula.density,
      scale: preset.nebula.scale,
      speed: preset.nebula.speed,
      opacity: preset.nebula.opacity,
    });
    setZoomSensitivity(2);
    setRotationSensitivity(1);
    setPanSensitivity(1);
    setParticleMode(manager.getParticleMode());
    setActiveCameraPreset("overview");
    setRenderQuality("balanced");
    setRenderPixelRatio(manager.getRenderPixelRatio());
    setLensingStrength(0.75);
    setActiveParticleCount(manager.getActiveParticleCount());
  };

  const togglePresentationMode = () => {
    setIsPresentationMode((current) => !current);
  };

  const exitPresentationMode = () => {
    setIsPresentationMode(false);
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsPresentationMode(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <main
      className={`app-shell ${isPresentationMode ? "presentation-mode" : ""}`}
    >
      <SimulationCanvas
        onReady={handleSceneReady}
        onPerformanceUpdate={handlePerformanceUpdate}
      />

      {isPresentationMode && (
        <button
          type="button"
          className="presentation-exit"
          onClick={exitPresentationMode}
        >
          <Minimize2 size={16} />
          <span>EXIT PRESENTATION</span>
          <kbd>ESC</kbd>
        </button>
      )}

      {!isPresentationMode && (
        <header className="topbar">
          <a className="brand" href="#home" aria-label="COSMOS home">
            <span className="brand-mark">
              <Star size={19} />
            </span>
            <span>COSMOS</span>
            <span className="brand-divider" />
            <span className="brand-subtitle">UNIVERSE LABORATORY</span>
          </a>

          <button
            type="button"
            className="presentation-toggle"
            onClick={togglePresentationMode}
            aria-label="Enter presentation mode"
          >
            <Maximize2 size={15} />
            <span>PRESENT</span>
          </button>

          <div className="system-status">
            <span className="status-dot" />
            SYSTEM ONLINE
          </div>
        </header>
      )}
      {!isPresentationMode && (
        <section className="intro-panel">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            INTERACTIVE SPACE ENVIRONMENT
          </div>

          <h1>
            Explore the
            <br />
            <span>unknown.</span>
          </h1>

          <p>A procedural universe built with real-time computer graphics.</p>
        </section>
      )}

      {!isPresentationMode && (
        <ControlPanel
          tabs={{
            blackhole: (
              <div className="control-section">
                <h3>BLACK HOLE</h3>

                <div className="zoom-settings">
                  <div className="zoom-label">
                    <span>DISK ROTATION</span>
                    <span>{diskRotationSpeed.toFixed(1)}X</span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="3"
                    step="0.1"
                    value={diskRotationSpeed}
                    onChange={(event) =>
                      handleDiskRotationChange(event.target.value)
                    }
                  />

                  <div className="zoom-range-labels">
                    <span>STILL</span>
                    <span>FAST</span>
                  </div>
                </div>

                <div className="zoom-settings">
                  <div className="zoom-label">
                    <span>DISK INTENSITY</span>
                    <span>{diskIntensity.toFixed(1)}X</span>
                  </div>

                  <input
                    type="range"
                    min="0.2"
                    max="2.5"
                    step="0.1"
                    value={diskIntensity}
                    onChange={(event) =>
                      handleDiskIntensityChange(event.target.value)
                    }
                  />

                  <div className="zoom-range-labels">
                    <span>DIM</span>
                    <span>BRIGHT</span>
                  </div>
                </div>

                <div className="zoom-settings">
                  <div className="zoom-label">
                    <span>GRAVITATIONAL LENSING</span>
                    <span>{lensingStrength.toFixed(2)}</span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="2"
                    step="0.05"
                    value={lensingStrength}
                    onChange={(e) => handleLensingChange(e.target.value)}
                  />
                </div>
              </div>
            ),

            particles: (
              <section className="control-section">
                <div className="section-heading">
                  <span className="section-indicator" />
                  <span>PARTICLE SIMULATION</span>
                </div>

                <div className="zoom-settings">
                  <div className="zoom-label">
                    <span>GRAVITY STRENGTH</span>
                    <span>{gravityStrength.toFixed(2)}</span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="2"
                    step="0.05"
                    value={gravityStrength}
                    onChange={(event) =>
                      handleGravityChange(event.target.value)
                    }
                  />

                  <div className="zoom-range-labels">
                    <span>WEAK</span>
                    <span>STRONG</span>
                  </div>
                </div>

                <div className="zoom-settings">
                  <div className="zoom-label">
                    <span>PARTICLE SPEED</span>
                    <span>{particleSpeed.toFixed(2)}</span>
                  </div>

                  <input
                    type="range"
                    min="0.1"
                    max="2"
                    step="0.1"
                    value={particleSpeed}
                    onChange={(event) =>
                      handleParticleSpeedChange(event.target.value)
                    }
                  />

                  <div className="zoom-range-labels">
                    <span>SLOW</span>
                    <span>FAST</span>
                  </div>
                </div>

                <div className="zoom-settings">
                  <div className="zoom-label">
                    <span>PARTICLE SIZE</span>
                    <span>{particleSize.toFixed(1)}</span>
                  </div>

                  <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.1"
                    value={particleSize}
                    onChange={(event) =>
                      handleParticleSizeChange(event.target.value)
                    }
                  />
                </div>

                <div className="zoom-settings">
                  <div className="zoom-label">
                    <span>ACTIVE PARTICLES</span>
                    <span>{activeParticleCount.toLocaleString()}</span>
                  </div>

                  <div className="zoom-range-labels">
                    <span>MANAGED BY RENDERING QUALITY</span>
                  </div>
                </div>

                <div className="zoom-settings">
                  <div className="zoom-label">
                    <span>SIMULATION MODE</span>
                    <span>{particleMode.toUpperCase()}</span>
                  </div>

                  <div className="zoom-range-labels">
                    <span>
                      {particleMode === "gpu"
                        ? "GPU ACCELERATED"
                        : particleMode === "cpu"
                          ? "REDUCED CPU MODE"
                          : "INITIALIZING"}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="reset-button"
                  onClick={handleParticleReset}
                >
                  RESET PARTICLES
                </button>
              </section>
            ),

            navigation: (
              <section>
                <div className="panel-heading">
                  <div>
                    <span className="panel-kicker">NAVIGATION</span>
                    <h2>Camera controls</h2>
                  </div>

                  <span className="panel-icon">
                    <LocateFixed />
                  </span>
                </div>

                <div className="section-heading">
                  <span className="section-indicator" />
                  <span>CAMERA PRESETS</span>
                </div>

                <div className="camera-presets">
                  <button
                    type="button"
                    className="reset-button"
                    onClick={() => handleCameraPresetChange("overview")}
                    aria-pressed={activeCameraPreset === "overview"}
                  >
                    OVERVIEW
                  </button>

                  <button
                    type="button"
                    className="reset-button"
                    onClick={() => handleCameraPresetChange("closeUp")}
                    aria-pressed={activeCameraPreset === "closeUp"}
                  >
                    BLACK HOLE CLOSE-UP
                  </button>

                  <button
                    type="button"
                    className="reset-button"
                    onClick={() => handleCameraPresetChange("wide")}
                    aria-pressed={activeCameraPreset === "wide"}
                  >
                    WIDE UNIVERSE
                  </button>
                </div>
                <div className="control-row">
                  <span className="control-key">DRAG</span>
                  <span>Rotate view</span>
                </div>

                <div className="control-row">
                  <span className="control-key">SCROLL</span>
                  <span>Zoom in / out</span>
                </div>

                <div className="zoom-settings">
                  <div className="zoom-label">
                    <span>ROTATION SENSITIVITY</span>
                    <span>{rotationSensitivity.toFixed(1)}X</span>
                  </div>

                  <input
                    type="range"
                    min="0.2"
                    max="3"
                    step="0.1"
                    value={rotationSensitivity}
                    onChange={(event) =>
                      handleRotationChange(event.target.value)
                    }
                    aria-label="Rotation sensitivity"
                  />

                  <div className="zoom-range-labels">
                    <span>PRECISE</span>
                    <span>FAST</span>
                  </div>
                </div>

                <div className="control-row">
                  <span className="control-key">RIGHT DRAG</span>
                  <span>Pan camera</span>
                </div>

                <div className="zoom-settings">
                  <div className="zoom-label">
                    <span>PAN SENSITIVITY</span>
                    <span>{panSensitivity.toFixed(1)}X</span>
                  </div>

                  <input
                    type="range"
                    min="0.2"
                    max="3"
                    step="0.1"
                    value={panSensitivity}
                    onChange={(event) => handlePanChange(event.target.value)}
                    aria-label="Pan sensitivity"
                  />

                  <div className="zoom-range-labels">
                    <span>PRECISE</span>
                    <span>FAST</span>
                  </div>
                </div>

                <div className="zoom-settings">
                  <div className="zoom-label">
                    <span>ZOOM SENSITIVITY</span>
                    <span>{zoomSensitivity.toFixed(1)}X</span>
                  </div>

                  <input
                    type="range"
                    min="0.5"
                    max="5"
                    step="0.1"
                    value={zoomSensitivity}
                    onChange={(event) => handleZoomChange(event.target.value)}
                    aria-label="Zoom sensitivity"
                  />

                  <div className="zoom-range-labels">
                    <span>PRECISE</span>
                    <span>FAST</span>
                  </div>
                </div>

                <button
                  className="reset-button"
                  type="button"
                  onClick={resetCamera}
                >
                  <span>
                    <RotateCcw />
                  </span>
                  Reset camera
                </button>

                <button
                  className="reset-button"
                  type="button"
                  onClick={handleResetAll}
                >
                  <span>
                    <RotateCw />
                  </span>
                  Reset entire simulation
                </button>
              </section>
            ),

            universe: (
              <section className="control-section">
                <div className="section-heading">
                  <span className="section-indicator" />
                  <span>UNIVERSE GENERATION</span>
                </div>

                <div className="zoom-settings">
                  <div className="zoom-label">
                    <span>UNIVERSE PRESET</span>
                  </div>

                  <select
                    value={activePreset ?? ""}
                    onChange={(event) => handlePresetChange(event.target.value)}
                  >
                    <option value="deepNebula">Deep Nebula</option>
                    <option value="eventHorizon">Event Horizon</option>
                    <option value="stellarDrift">Stellar Drift</option>
                    <option value="" disabled>
                      Custom configuration
                    </option>
                  </select>

                  <p className="preset-description">
                    {activePreset
                      ? UNIVERSE_PRESETS[activePreset].description
                      : "Custom universe generated from your selected seed."}
                  </p>
                </div>

                <div className="zoom-settings">
                  <div className="zoom-label">
                    <span>GENERATION SEED</span>
                  </div>

                  <input
                    type="number"
                    min="0"
                    max="999999999"
                    step="1"
                    value={universeSeed}
                    onChange={(event) => handleSeedChange(event.target.value)}
                  />

                  <div className="zoom-range-labels">
                    <span>SAME SEED = SAME ARRANGEMENT</span>
                  </div>
                </div>

                <div className="section-heading">
                  <span className="section-indicator" />
                  <span>NEBULA PARAMETERS</span>
                </div>

                <div className="zoom-settings">
                  <div className="zoom-label">
                    <span>NEBULA DENSITY</span>
                    <span>{nebulaSettings.density.toFixed(2)}</span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={nebulaSettings.density}
                    onChange={(event) =>
                      handleNebulaChange("density", event.target.value)
                    }
                  />

                  <div className="zoom-range-labels">
                    <span>THIN</span>
                    <span>DENSE</span>
                  </div>
                </div>

                <div className="zoom-settings">
                  <div className="zoom-label">
                    <span>NEBULA SCALE</span>
                    <span>{nebulaSettings.scale.toFixed(2)}X</span>
                  </div>

                  <input
                    type="range"
                    min="0.5"
                    max="3"
                    step="0.05"
                    value={nebulaSettings.scale}
                    onChange={(event) =>
                      handleNebulaChange("scale", event.target.value)
                    }
                  />

                  <div className="zoom-range-labels">
                    <span>LARGE CLOUDS</span>
                    <span>FINE CLOUDS</span>
                  </div>
                </div>

                <div className="zoom-settings">
                  <div className="zoom-label">
                    <span>ANIMATION SPEED</span>
                    <span>{nebulaSettings.speed.toFixed(2)}X</span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="3"
                    step="0.05"
                    value={nebulaSettings.speed}
                    onChange={(event) =>
                      handleNebulaChange("speed", event.target.value)
                    }
                  />

                  <div className="zoom-range-labels">
                    <span>STILL</span>
                    <span>FAST</span>
                  </div>
                </div>

                <div className="zoom-settings">
                  <div className="zoom-label">
                    <span>NEBULA OPACITY</span>
                    <span>{nebulaSettings.opacity.toFixed(2)}</span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={nebulaSettings.opacity}
                    onChange={(event) =>
                      handleNebulaChange("opacity", event.target.value)
                    }
                  />

                  <div className="zoom-range-labels">
                    <span>TRANSPARENT</span>
                    <span>VISIBLE</span>
                  </div>
                </div>

                <button
                  type="button"
                  className="reset-button"
                  onClick={handleRegenerateUniverse}
                >
                  GENERATE UNIVERSE
                </button>
              </section>
            ),

            info: (
              <section className="control-section technical-info">
                <div className="section-heading">
                  <span className="section-indicator" />
                  <span>HOW COSMOS WORKS</span>
                </div>

                <div className="technical-card">
                  <h3>Rendering Engine</h3>
                  <p>
                    COSMOS uses Three.js, built on WebGL, to render and animate
                    a real-time three-dimensional universe.
                  </p>
                </div>

                <div className="technical-card">
                  <h3>Procedural Star Generation</h3>
                  <p>
                    Stars are generated algorithmically using seeded random
                    numbers. Reusing a seed reproduces the same star
                    arrangement.
                  </p>
                </div>

                <div className="technical-card">
                  <h3>Accretion Disk Shader</h3>
                  <p>
                    Custom GLSL vertex and fragment shaders create the black
                    hole's glowing, rotating accretion disk.
                  </p>
                </div>

                <div className="technical-card">
                  <h3>Procedural Nebula</h3>
                  <p>
                    A fragment shader uses procedural noise and layered patterns
                    to create animated nebula-like clouds.
                  </p>
                </div>

                <div className="technical-card">
                  <h3>Particle Simulation</h3>
                  <p>
                    Particles respond to a gravity-inspired simulation. COSMOS
                    uses GPU computation when available and falls back to a CPU
                    implementation when necessary.
                  </p>
                  <div className="technical-status">
                    <span>ACTIVE MODE</span>
                    <strong>{particleMode.toUpperCase()}</strong>
                  </div>
                </div>

                <div className="technical-card">
                  <h3>Universe Configuration</h3>
                  <p>
                    Presets combine a seed with configurable black hole,
                    particle, and nebula parameters.
                  </p>
                  <div className="technical-status">
                    <span>ACTIVE PRESET</span>
                    <strong>
                      {activePreset
                        ? UNIVERSE_PRESETS[activePreset].name.toUpperCase()
                        : "CUSTOM"}
                    </strong>
                  </div>
                  <div className="technical-status">
                    <span>GENERATION SEED</span>
                    <strong>{universeSeed || "—"}</strong>
                  </div>
                </div>

                <p className="technical-disclaimer">
                  COSMOS is an interactive computer graphics demonstration, not
                  a scientific astrophysics simulator. Its visual effects and
                  gravity-inspired behavior are artistic approximations.
                </p>
              </section>
            ),

            display: (
              <section className="control-section">
                <div className="section-heading">
                  <span className="section-indicator" />
                  <span>RENDERING QUALITY</span>
                </div>

                <p className="display-description">
                  Adjust rendering resolution to balance visual clarity and GPU
                  performance.
                </p>

                <div className="quality-options">
                  {[
                    {
                      id: "performance",
                      label: "PERFORMANCE",
                      description:
                        "Reduced resolution · Up to 2,500 GPU particles",
                    },
                    {
                      id: "balanced",
                      label: "BALANCED",
                      description:
                        "Balanced quality · Up to 10,000 GPU particles",
                    },
                    {
                      id: "high",
                      label: "HIGH",
                      description:
                        "Sharper rendering · Up to 25,000 GPU particles",
                    },
                  ].map((profile) => (
                    <button
                      key={profile.id}
                      type="button"
                      className={`quality-option ${
                        renderQuality === profile.id ? "selected" : ""
                      }`}
                      onClick={() => handleRenderQualityChange(profile.id)}
                      aria-pressed={renderQuality === profile.id}
                    >
                      <span className="quality-option-heading">
                        <span>{profile.label}</span>
                        {renderQuality === profile.id && (
                          <span className="quality-selected">ACTIVE</span>
                        )}
                      </span>
                      <span className="quality-option-description">
                        {profile.description}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="technical-status">
                  <span>RENDER PIXEL RATIO</span>
                  <strong>{renderPixelRatio.toFixed(2)}X</strong>
                </div>

                <p className="display-note">
                  Higher pixel ratios render more pixels and may reduce
                  performance on less powerful graphics hardware.
                </p>

                <div className="technical-status">
                  <span>ACTIVE PARTICLES</span>
                  <strong>{activeParticleCount.toLocaleString()}</strong>
                </div>

                <p className="display-note">
                  Rendering quality determines the particle target. GPU mode
                  supports up to 25,000 particles, while CPU fallback is limited
                  to 2,500.
                </p>

                <div className="performance-monitor">
                  <div className="section-heading">
                    <span className="section-indicator" />
                    <span>LIVE PERFORMANCE</span>
                  </div>

                  <div className="performance-grid">
                    <div className="performance-metric">
                      <span>FPS</span>
                      <strong>
                        {performanceStats
                          ? Math.round(performanceStats.fps)
                          : "--"}
                      </strong>
                    </div>

                    <div className="performance-metric">
                      <span>FRAME TIME</span>
                      <strong>
                        {performanceStats
                          ? `${performanceStats.frameMs.toFixed(2)} ms`
                          : "--"}
                      </strong>
                    </div>

                    <div className="performance-metric">
                      <span>UPDATE</span>
                      <strong>
                        {performanceStats
                          ? `${performanceStats.updateMs.toFixed(2)} ms`
                          : "--"}
                      </strong>
                    </div>

                    <div className="performance-metric">
                      <span>RENDER</span>
                      <strong>
                        {performanceStats
                          ? `${performanceStats.renderMs.toFixed(2)} ms`
                          : "--"}
                      </strong>
                    </div>

                    <div className="performance-metric">
                      <span>DRAW CALLS</span>
                      <strong>{performanceStats?.drawCalls ?? "--"}</strong>
                    </div>

                    <div className="performance-metric">
                      <span>TRIANGLES</span>
                      <strong>
                        {performanceStats
                          ? performanceStats.triangles.toLocaleString()
                          : "--"}
                      </strong>
                    </div>
                  </div>

                  <p className="display-note">
                    Measurements are averaged over approximately 0.5 seconds.
                    Update and render timings measure CPU-side frame work, not
                    actual GPU execution time.
                  </p>
                </div>
              </section>
            ),
          }}
        />
      )}

      {!isPresentationMode && (
        <footer className="bottom-bar">
          <div className="bottom-label">
            <span className="bottom-indicator" />
            PROCEDURAL STAR FIELD
          </div>

          <div className="bottom-center">
            REAL-TIME RENDERING <span>·</span> WEBGL
          </div>

          <div className="bottom-version">
            COSMOS <span>01.00</span>
          </div>
        </footer>
      )}
    </main>
  );
}

export default App;
