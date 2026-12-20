import { useCallback, useRef } from "react";
import SimulationCanvas from "./components/SimulationCanvas.jsx";

function App() {
  const sceneManager = useRef(null);

  const handleSceneReady = useCallback((manager) => {
    sceneManager.current = manager;
  }, []);

  const resetCamera = () => {
    sceneManager.current?.resetCamera();
  };

  return (
    <main className="app-shell">
      <SimulationCanvas onReady={handleSceneReady} />

      <header className="topbar">
        <a className="brand" href="#home" aria-label="COSMOS home">
          <span className="brand-mark">✳</span>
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

      <aside className="control-panel">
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

        <div className="control-row">
          <span className="control-key">RIGHT DRAG</span>
          <span>Pan camera</span>
        </div>

        <button className="reset-button" type="button" onClick={resetCamera}>
          <span>↺</span>
          Reset camera
        </button>
      </aside>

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
