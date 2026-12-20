import { useEffect, useRef } from "react";
import { SceneManager } from "../engine/SceneManager.js";

export default function SimulationCanvas({ onReady }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    let manager;

    try {
      manager = new SceneManager(container);
      onReady?.(manager);
    } catch (error) {
      console.error("COSMOS scene initialization failed:", error);
    }

    return () => {
      onReady?.(null);
      manager?.dispose();
    };
  }, [onReady]);

  return <div ref={containerRef} className="simulation-container" />;
}
