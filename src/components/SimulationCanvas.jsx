import { useEffect, useRef } from "react";
import { SceneManager } from "../engine/SceneManager.js";

export default function SimulationCanvas({ onReady, onPerformanceUpdate }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    let manager;

    try {
      manager = new SceneManager(container, onPerformanceUpdate);
      onReady?.(manager);
    } catch (error) {
      console.error("COSMOS scene initialization failed:", error);
    }

    return () => {
      manager?.dispose();
    };
  }, [onReady, onPerformanceUpdate]);

  return <div ref={containerRef} className="simulation-container" />;
}
