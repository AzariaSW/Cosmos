import { useCallback, useRef, useState } from "react";
import { Star} from "lucide-react";

import SimulationCanvas from "./components/SimulationCanvas.jsx";
import ControlPanel from "./components/ControlPanel.jsx";

function App() {
  const sceneManager = useRef(null);

  const [zoomSensitivity, setZoomSensitivity] = useState(2);
  const [rotationSensitivity, setRotationSensitivity] = useState(1);
  const [panSensitivity, setPanSensitivity] = useState(1);
  const [diskRotationSpeed, setDiskRotationSpeed] = useState(1);
  const [diskIntensity, setDiskIntensity] = useState(1);
  const [gravityStrength, setGravityStrength] = useState(0.85);
  const [particleSpeed, setParticleSpeed] = useState(1.0);
  const [particleSize, setParticleSize] = useState(1.0);
  const [particleCount, setParticleCount] = useState("10000");
  const [particleMode, setParticleMode] = useState("checking");

  const handleSceneReady = useCallback((manager) => {
    if (!manager) {
      console.error("COSMOS: SceneManager was not initialized.");
      return;
    }

    sceneManager.current = manager;
    setParticleMode(manager.getParticleMode());
  }, []);

  const resetCamera = () => {
    sceneManager.current?.resetCamera();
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

  const handleParticleCountChange = (event) => {
    const count = event.target.value;

    setParticleCount(count);

    sceneManager.current?.setParticleCount(Number(count));

    if (sceneManager.current) {
      setParticleMode(sceneManager.current.getParticleMode());
    }
  };

  const handleParticleReset = () => {
    sceneManager.current?.resetParticles();
  };

  return (
    <main className="app-shell">
      <SimulationCanvas onReady={handleSceneReady} />

      <header className="topbar">
        <a className="brand" href="#home" aria-label="COSMOS home">
          <span className="brand-mark"><Star size={19}/></span>
          <span>COSMOS</span>
          <span className="brand-divider" />
          <span className="brand-subtitle">UNIVERSE LABORATORY</span>
        </a>

        <div className="system-status">
          <span className="status-dot" />
          SYSTEM ONLINE
        </div>
      </header>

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

      <ControlPanel
        tabs={{
          blackhole: (
            <div className="control-section">
              <h3>BLACK HOLE</h3>

              <div className="zoom-settings">
                <div className="zoom-label">
                  <span>DISK ROTATION</span>
                  <span>{diskRotationSpeed.toFixed(1)}×</span>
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
                  <span>{diskIntensity.toFixed(1)}×</span>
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
                  onChange={(event) => handleGravityChange(event.target.value)}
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
                  <span>PARTICLE COUNT</span>
                </div>

                <select
                  value={particleCount}
                  onChange={handleParticleCountChange}
                >
                  <option value="2500">2,500</option>
                  <option value="10000">10,000</option>
                  <option value="25000">25,000</option>
                </select>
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

                <span className="panel-icon">⌖</span>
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
                  <span>{rotationSensitivity.toFixed(1)}×</span>
                </div>

                <input
                  type="range"
                  min="0.2"
                  max="3"
                  step="0.1"
                  value={rotationSensitivity}
                  onChange={(event) => handleRotationChange(event.target.value)}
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
                  <span>{panSensitivity.toFixed(1)}×</span>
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
                  <span>{zoomSensitivity.toFixed(1)}×</span>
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
                <span>↺</span>
                Reset camera
              </button>
            </section>
          ),

          universe: (
            <p className="empty-controls">
              Universe generation controls will be added in Day 4.
            </p>
          ),

          display: (
            <p className="empty-controls">
              Rendering quality and visual effects will be added later.
            </p>
          ),
        }}
      />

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
    </main>
  );
}

export default App;
