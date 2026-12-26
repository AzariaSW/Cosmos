export const UNIVERSE_PRESETS = {
  eventHorizon: {
    id: "eventHorizon",
    name: "Event Horizon",
    description:
      "A warm, energetic black hole surrounded by a bright accretion disk.",

    seed: 11,

    blackHole: {
      rotationSpeed: 1.0,
      intensity: 1.5,
    },

    particles: {
      gravityStrength: 0.85,
      particleSpeed: 1.0,
      particleSize: 1.0,
      particleCount: 10000,
    },

    nebula: {
      density: 0.78,
      scale: 1.35,
      speed: 0.7,
      opacity: 0.68,
      colors: ["#101b58", "#6332a0", "#3198cf"],
    },
  },

  deepNebula: {
    id: "deepNebula",
    name: "Deep Nebula",
    description: "A dense blue and purple interstellar cloud field.",

    seed: 42,

    blackHole: {
      rotationSpeed: 0.7,
      intensity: 0.9,
    },

    particles: {
      gravityStrength: 0.65,
      particleSpeed: 0.8,
      particleSize: 1.0,
      particleCount: 10000,
    },

    nebula: {
      density: 0.9,
      scale: 1.2,
      speed: 0.7,
      opacity: 0.9,
      colors: ["#101b58", "#6332a0", "#3198cf"],
    },
  },

  stellarDrift: {
    id: "stellarDrift",
    name: "Stellar Drift",
    description:
      "A wide, relatively quiet star field with dispersed particles.",

    seed: 77,

    blackHole: {
      rotationSpeed: 0.5,
      intensity: 0.75,
    },

    particles: {
      gravityStrength: 0.4,
      particleSpeed: 0.7,
      particleSize: 0.8,
      particleCount: 2500,
    },

    nebula: {
      density: 0.15,
      scale: 0.8,
      speed: 0.3,
      opacity: 0.3,
      colors: ["#122b48", "#285c7c", "#70a9c8"],
    },
  },
};
