import * as THREE from "three";

import { GpuParticleSimulation } from "./GpuParticleSimulation.js";
import { CpuParticleFallback } from "./CpuParticleFallback.js";

import particleVertexShader from "./shaders/particle.vert.glsl?raw";
import particleFragmentShader from "./shaders/particle.frag.glsl?raw";

export class ParticleSystem {
  constructor(renderer, scene, parameters = {}) {
    this.renderer = renderer;
    this.scene = scene;

    this.parameters = {
      gravityStrength: parameters.gravityStrength ?? 0.85,
      particleSpeed: parameters.particleSpeed ?? 1.0,
      particleCount: parameters.particleCount ?? 10000,
      particleSize: parameters.particleSize ?? 1.0,
      seed: parameters.seed ?? 1,
    };

    this.simulation = null;
    this.mode = "uninitialized";

    this.geometry = null;
    this.material = null;
    this.points = null;

    this.initialize();
  }

  initialize() {
    try {
      this.simulation = new GpuParticleSimulation(
        this.renderer,
        this.parameters,
      );

      this.mode = "gpu";

      console.info("COSMOS: GPU particle simulation active.");
    } catch (error) {
      console.warn(
        "COSMOS: GPU simulation unavailable. Using CPU fallback.",
        error,
      );

      this.simulation = new CpuParticleFallback(this.parameters);

      this.mode = "cpu";
    }

    this.createParticleRenderer();
  }

  createParticleRenderer() {
    this.geometry = new THREE.BufferGeometry();

    if (this.mode === "gpu") {
      const count = this.simulation.count;
      const size = this.simulation.size;

      const positions = new Float32Array(count * 3);
      const references = new Float32Array(count * 2);

      for (let i = 0; i < count; i++) {
        const x = i % size;
        const y = Math.floor(i / size);

        references[i * 2] = (x + 0.5) / size;
        references[i * 2 + 1] = (y + 0.5) / size;
      }

      this.geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3),
      );

      this.geometry.setAttribute(
        "reference",
        new THREE.BufferAttribute(references, 2),
      );

      this.material = new THREE.ShaderMaterial({
        uniforms: {
          uPositionTexture: {
            value: this.simulation.getPositionTexture(),
          },
          uPointSize: {
            value: this.parameters.particleSize * 3.0,
          },
          uPixelRatio: {
            value: this.renderer.getPixelRatio(),
          },
          uParticleColor: {
            value: new THREE.Color("#a9d8ff"),
          },
          uParticleOpacity: {
            value: 0.85,
          },
        },

        vertexShader: particleVertexShader,
        fragmentShader: particleFragmentShader,

        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
    } else {
      this.geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(this.simulation.positions, 3),
      );

      this.material = new THREE.PointsMaterial({
        color: "#a9d8ff",
        size: this.parameters.particleSize * 0.08,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
    }

    this.points = new THREE.Points(this.geometry, this.material);

    this.points.name = "CosmosParticles";

    this.scene.add(this.points);
  }

  update(deltaTime) {
    if (!this.simulation) return;

    this.simulation.update(deltaTime);

    if (this.mode === "gpu") {
      this.material.uniforms.uPositionTexture.value =
        this.simulation.getPositionTexture();
    } else {
      const positionAttribute = this.geometry.getAttribute("position");

      positionAttribute.needsUpdate = true;
    }
  }

  setParameters(parameters = {}) {
    this.simulation.setParameters(parameters);

    if (parameters.gravityStrength !== undefined) {
      this.parameters.gravityStrength = parameters.gravityStrength;
    }

    if (parameters.particleSpeed !== undefined) {
      this.parameters.particleSpeed = parameters.particleSpeed;
    }

    if (parameters.particleSize !== undefined) {
      this.parameters.particleSize = parameters.particleSize;

      if (this.mode === "gpu") {
        this.material.uniforms.uPointSize.value = parameters.particleSize * 3.0;
      } else {
        this.material.size = parameters.particleSize * 0.08;
      }
    }
  }

  getMode() {
    return this.mode;
  }

  getParticleCount() {
    return this.mode === "gpu" ? this.simulation.count : this.simulation.count;
  }

  setParticleCount(value) {
    const count = Number(value);

    if (!Number.isFinite(count) || count < 1) return;
    if (count === this.parameters.particleCount) return;

    this.parameters.particleCount = count;

    this.disposeSimulationAndRenderer();
    this.initialize();
  }

  reset(seed = this.parameters.seed) {
    this.parameters.seed = seed;

    this.disposeSimulationAndRenderer();
    this.initialize();
  }

  disposeSimulationAndRenderer() {
    if (this.points) {
      this.scene.remove(this.points);
    }

    this.geometry?.dispose();
    this.material?.dispose();

    this.simulation?.dispose();

    this.geometry = null;
    this.material = null;
    this.points = null;
    this.simulation = null;
  }

  setPixelRatio(value) {
    if (this.mode === "gpu" && this.material) {
      this.material.uniforms.uPixelRatio.value = value;
    }
  }

  dispose() {
    this.disposeSimulationAndRenderer();
    this.mode = "disposed";
  }
}
