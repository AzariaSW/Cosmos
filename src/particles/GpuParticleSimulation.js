import * as THREE from "three";
import { GPUComputationRenderer } from "three/addons/misc/GPUComputationRenderer.js";

import velocityFragmentShader from "./shaders/velocity.frag.glsl?raw";
import positionFragmentShader from "./shaders/position.frag.glsl?raw";

function createRandom(seed) {
  let state = seed >>> 0;

  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export class GpuParticleSimulation {
  constructor(renderer, parameters = {}) {
    this.renderer = renderer;

    this.parameters = {
      gravityStrength: parameters.gravityStrength ?? 0.85,
      particleSpeed: parameters.particleSpeed ?? 1.0,
      particleCount: parameters.particleCount ?? 10000,
      seed: parameters.seed ?? 1,
    };

    this.count = Math.max(1, Math.floor(this.parameters.particleCount));
    this.size = Math.ceil(Math.sqrt(this.count));
    this.compute = null;
    this.positionVariable = null;
    this.velocityVariable = null;
    this.initialPositionTexture = null;
    this.initialVelocityTexture = null;
    this.initialized = false;
    this.initialize();
  }

  initialize() {
    if (!this.renderer.capabilities.isWebGL2) {
      throw new Error("GPU particle simulation requires WebGL 2.");
    }

    if (!this.renderer.extensions.has("EXT_color_buffer_float")) {
      throw new Error("Floating-point color render targets are not supported.");
    }

    this.compute = new GPUComputationRenderer(
      this.size,
      this.size,
      this.renderer,
    );

    this.compute.setDataType(THREE.FloatType);

    this.initialPositionTexture = this.compute.createTexture();
    this.initialVelocityTexture = this.compute.createTexture();

    this.initializeParticleData();

    this.positionVariable = this.compute.addVariable(
      "texturePosition",
      positionFragmentShader,
      this.initialPositionTexture,
    );

    this.velocityVariable = this.compute.addVariable(
      "textureVelocity",
      velocityFragmentShader,
      this.initialVelocityTexture,
    );

    this.compute.setVariableDependencies(this.positionVariable, [
      this.positionVariable,
      this.velocityVariable,
    ]);

    this.compute.setVariableDependencies(this.velocityVariable, [
      this.positionVariable,
      this.velocityVariable,
    ]);

    this.positionVariable.material.uniforms.uDeltaTime = {
      value: 0,
    };

    this.positionVariable.material.uniforms.uBoundaryRadius = {
      value: 45.0,
    };

    this.velocityVariable.material.uniforms.uDeltaTime = {
      value: 0,
    };

    this.velocityVariable.material.uniforms.uGravityStrength = {
      value: this.parameters.gravityStrength,
    };

    this.velocityVariable.material.uniforms.uSoftening = {
      value: 0.8,
    };

    this.velocityVariable.material.uniforms.uMaxSpeed = {
      value: 5.0,
    };

    this.velocityVariable.material.uniforms.uParticleSpeed = {
      value: this.parameters.particleSpeed,
    };

    const error = this.compute.init();

    if (error !== null) {
      throw new Error(`GPU computation initialization failed: ${error}`);
    }

    this.initialized = true;
  }

  initializeParticleData() {
    const random = createRandom(this.parameters.seed);

    const positionData = this.initialPositionTexture.image.data;

    const velocityData = this.initialVelocityTexture.image.data;

    for (let i = 0; i < this.count; i++) {
      const index = i * 4;

      const radius = 3.5 + random() * 7.0;
      const angle = random() * Math.PI * 2;

      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = (random() - 0.5) * 0.5;

      positionData[index] = x;
      positionData[index + 1] = y;
      positionData[index + 2] = z;
      positionData[index + 3] = 1.0;

      const tangentX = -Math.sin(angle);
      const tangentZ = Math.cos(angle);

      const orbitalSpeed = Math.sqrt(this.parameters.gravityStrength / radius);

      const speedVariation = 0.85 + random() * 0.3;

      velocityData[index] = tangentX * orbitalSpeed * speedVariation;

      velocityData[index + 1] = (random() - 0.5) * 0.03;

      velocityData[index + 2] = tangentZ * orbitalSpeed * speedVariation;

      velocityData[index + 3] = 1.0;
    }
  }

  update(deltaTime) {
    if (!this.initialized) return;

    const safeDeltaTime = Math.min(deltaTime, 0.033);

    this.positionVariable.material.uniforms.uDeltaTime.value = safeDeltaTime;

    this.velocityVariable.material.uniforms.uDeltaTime.value = safeDeltaTime;

    this.compute.compute();
  }

  getPositionTexture() {
    if (!this.initialized) return null;

    return this.compute.getCurrentRenderTarget(this.positionVariable).texture;
  }

  setParameters(parameters = {}) {
    if (parameters.gravityStrength !== undefined) {
      this.parameters.gravityStrength = THREE.MathUtils.clamp(
        parameters.gravityStrength,
        0,
        2,
      );

      this.velocityVariable.material.uniforms.uGravityStrength.value =
        this.parameters.gravityStrength;
    }

    if (parameters.particleSpeed !== undefined) {
      this.parameters.particleSpeed = THREE.MathUtils.clamp(
        parameters.particleSpeed,
        0.1,
        2,
      );

      this.velocityVariable.material.uniforms.uParticleSpeed.value =
        this.parameters.particleSpeed;
    }
  }

  dispose() {
    if (this.compute) {
      this.compute.dispose();
    }

    this.initialized = false;
  }
}
