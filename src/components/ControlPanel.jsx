import { useState } from "react";
import {
  Atom,
  CircleDot,
  Cloud,
  Monitor,
  SlidersHorizontal,
  X,
  Settings2,
  Info,
} from "lucide-react";

const TAB_ITEMS = [
  { id: "blackhole", label: "Black Hole", icon: CircleDot },
  { id: "particles", label: "Particles", icon: Atom },
  { id: "universe", label: "Universe", icon: Cloud },
  { id: "display", label: "Display", icon: Monitor },
  { id: "navigation", label: "Navigation", icon: SlidersHorizontal },
  { id: "info", label: "Technical Info", icon: Info },
];

export default function ControlPanel({ tabs }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("blackhole");

  const activeContent = tabs[activeTab];

  return (
    <>
      <button
        type="button"
        className={`control-toggle ${isOpen ? "active" : ""}`}
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? "Close controls" : "Open controls"}
        aria-expanded={isOpen}
        aria-controls="cosmos-control-drawer"
      >
        {isOpen ? <X size={19} /> : <Settings2 size={19} />}
        <span>{isOpen ? "CLOSE" : "CONTROLS"}</span>
      </button>

      {isOpen && (
        <aside
          id="cosmos-control-drawer"
          className="control-panel"
          aria-label="Universe controls"
        >
          <div className="drawer-header">
            <div>
              <span className="panel-kicker">SIMULATION SETTINGS</span>
              <h2>Control center</h2>
            </div>

            <span className="section-indicator" />
          </div>

          <nav className="control-tabs" aria-label="Control categories">
            {TAB_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={`control-tab ${activeTab === id ? "selected" : ""}`}
                onClick={() => setActiveTab(id)}
                aria-current={activeTab === id ? "page" : undefined}
                title={label}
              >
                <Icon size={17} />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="control-content" key={activeTab}>
            {activeContent ?? (
              <p className="empty-controls">
                Controls for this subsystem will be available soon.
              </p>
            )}
          </div>
        </aside>
      )}
    </>
  );
}
