import * as THREE from "three";

function createRandom(seed) {
  let state = seed >>> 0;

  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export class CpuParticleFallback {
  constructor(parameters = {}) {
    this.parameters = {
      gravityStrength: parameters.gravityStrength ?? 0.85,
      particleSpeed: parameters.particleSpeed ?? 1.0,
      particleCount: Math.min(parameters.particleCount ?? 2500, 2500),
      seed: parameters.seed ?? 1,
    };

    this.count = this.parameters.particleCount;

    this.positions = new Float32Array(this.count * 3);
    this.velocities = new Float32Array(this.count * 3);

    this.initialize();
  }

  initialize() {
    const random = createRandom(this.parameters.seed);

    for (let i = 0; i < this.count; i++) {
      const index = i * 3;

      const radius = 3.5 + random() * 7.0;
      const angle = random() * Math.PI * 2;

      this.positions[index] = Math.cos(angle) * radius;
      this.positions[index + 1] = (random() - 0.5) * 0.5;
      this.positions[index + 2] = Math.sin(angle) * radius;

      const orbitalSpeed = Math.sqrt(this.parameters.gravityStrength / radius);

      const variation = 0.85 + random() * 0.3;

      this.velocities[index] = -Math.sin(angle) * orbitalSpeed * variation;

      this.velocities[index + 1] = (random() - 0.5) * 0.03;

      this.velocities[index + 2] = Math.cos(angle) * orbitalSpeed * variation;
    }
  }

  update(deltaTime) {
    const dt = Math.min(deltaTime, 0.033);

    const gravity = this.parameters.gravityStrength;
    const speedMultiplier = this.parameters.particleSpeed;

    const softening = 0.8;
    const maxSpeed = 5.0;
    const boundaryRadius = 45.0;

    for (let i = 0; i < this.count; i++) {
      const index = i * 3;

      let x = this.positions[index];
      let y = this.positions[index + 1];
      let z = this.positions[index + 2];

      let vx = this.velocities[index];
      let vy = this.velocities[index + 1];
      let vz = this.velocities[index + 2];

      const distanceSquared = x * x + y * y + z * z;

      const softenedDistance = distanceSquared + softening * softening;

      const forceScale = gravity / Math.pow(softenedDistance, 1.5);

      vx += -x * forceScale * dt * speedMultiplier;
      vy += -y * forceScale * dt * speedMultiplier;
      vz += -z * forceScale * dt * speedMultiplier;

      const currentSpeed = Math.sqrt(vx * vx + vy * vy + vz * vz);

      if (currentSpeed > maxSpeed) {
        const scale = maxSpeed / currentSpeed;

        vx *= scale;
        vy *= scale;
        vz *= scale;
      }

      x += vx * dt;
      y += vy * dt;
      z += vz * dt;

      if (Math.sqrt(x * x + y * y + z * z) > boundaryRadius) {
        const angle = Math.atan2(z, x);

        const radius = 9.0;

        x = Math.cos(angle) * radius;
        y = 0;
        z = Math.sin(angle) * radius;
      }

      this.positions[index] = x;
      this.positions[index + 1] = y;
      this.positions[index + 2] = z;

      this.velocities[index] = vx;
      this.velocities[index + 1] = vy;
      this.velocities[index + 2] = vz;
    }
  }

  setParameters(parameters = {}) {
    if (parameters.gravityStrength !== undefined) {
      this.parameters.gravityStrength = THREE.MathUtils.clamp(
        parameters.gravityStrength,
        0,
        2,
      );
    }

    if (parameters.particleSpeed !== undefined) {
      this.parameters.particleSpeed = THREE.MathUtils.clamp(
        parameters.particleSpeed,
        0.1,
        2,
      );
    }
  }

  reset(seed = this.parameters.seed) {
    this.parameters.seed = seed;
    this.initialize();
  }

  dispose() {
    this.positions = null;
    this.velocities = null;
  }
}
