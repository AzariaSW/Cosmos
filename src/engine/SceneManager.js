import * as THREE from "three";

import { UNIVERSE_PRESETS } from "../universe/UniversePresets.js";
import { CameraManager } from "./CameraManager.js";
import { StarField } from "../universe/StarField.js";
import { BlackHoleSystem } from "../blackhole/BlackHoleSystem.js";
import { ParticleSystem } from "../particles/ParticleSystem.js";
import { Nebula } from "../universe/Nebula.js";
import { LensingEffect } from "./LensingEffect.js";

export class SceneManager {
  constructor(container, onPerformanceUpdate) {
    this.container = container;
    this.clock = new THREE.Timer();
    this.isDisposed = false;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#02030a");
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 500);
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.qualityProfile = "balanced";
    this.requestedParticleCount = 10000;
    this.qualityParticleCap = 10000;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.0));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.className = "cosmos-canvas";
    this.renderer.domElement.setAttribute(
      "aria-label",
      "Interactive three-dimensional universe",
    );
    this.renderer.info.autoReset = false;

    container.appendChild(this.renderer.domElement);

    this.cameraManager = new CameraManager(this.camera, this.renderer);
    this.starField = new StarField({
      count: 7000,
      seed: 42,
      pixelRatio: this.renderer.getPixelRatio(),
    });
    this.starField.addTo(this.scene);
    this.nebula = new Nebula(this.scene);
    this.blackHole = new BlackHoleSystem(this.scene);
    this.lensing = new LensingEffect(this.renderer);
    this.elapsedTime = 0;
    this.particles = new ParticleSystem(this.renderer, this.scene, {
      gravityStrength: 0.85,
      particleSpeed: 1.0,
      particleCount: 10000,
      particleSize: 1.0,
      seed: 1,
    });
    this.activePreset = null;
    this.applyPreset("deepNebula");
    this.handleResize = this.handleResize.bind(this);
    this.animate = this.animate.bind(this);
    this.onPerformanceUpdate = onPerformanceUpdate;
    this.performanceMonitor = {
      lastReportTime: performance.now(),
      frames: 0,
      frameTime: 0,
      updateTime: 0,
      renderTime: 0,
    };

    window.addEventListener("resize", this.handleResize);
    this.handleResize();
    this.renderer.setAnimationLoop(this.animate);
  }

  animate() {
    if (this.isDisposed) return;

    const frameStart = performance.now();

    this.clock.update();

    const deltaTime = Math.min(this.clock.getDelta(), 0.05);

    this.elapsedTime += deltaTime;

    const updateStart = performance.now();

    this.starField.update(deltaTime);
    this.nebula.update(deltaTime);
    this.blackHole.update(deltaTime, this.elapsedTime);
    this.particles.update(deltaTime);
    this.cameraManager.update();

    const updateTime = performance.now() - updateStart;

    this.renderer.info.reset();

    const renderStart = performance.now();

    this.lensing.render(
      this.scene,
      this.camera,
      this.blackHole.getFocusPoint(),
    );

    const renderTime = performance.now() - renderStart;
    const frameTime = performance.now() - frameStart;
    const monitor = this.performanceMonitor;

    monitor.frames += 1;
    monitor.frameTime += frameTime;
    monitor.updateTime += updateTime;
    monitor.renderTime += renderTime;

    const now = performance.now();
    const elapsed = now - monitor.lastReportTime;

    if (elapsed >= 500) {
      const frames = monitor.frames;
      const elapsedSeconds = elapsed / 1000;

      this.onPerformanceUpdate?.({
        fps: frames / elapsedSeconds,
        frameMs: monitor.frameTime / frames,
        updateMs: monitor.updateTime / frames,
        renderMs: monitor.renderTime / frames,
        drawCalls: this.renderer.info.render.calls,
        triangles: this.renderer.info.render.triangles,
        particleMode: this.particles.getMode(),
        particleCount: this.particles.getParticleCount(),
        quality: this.qualityProfile,
      });

      monitor.lastReportTime = now;
      monitor.frames = 0;
      monitor.frameTime = 0;
      monitor.updateTime = 0;
      monitor.renderTime = 0;
    }
  }

  handleResize() {
    if (this.isDisposed) return;

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    if (!width || !height) return;

    this.renderer.setSize(width, height);
    this.cameraManager.resize(width / height);
    this.lensing?.resize();
  }

  resetCamera() {
    this.cameraManager.resetView();
  }

  setCameraPreset(presetName) {
    return this.cameraManager.setPreset(presetName);
  }

  dispose() {
    if (this.isDisposed) return;

    this.isDisposed = true;
    this.renderer.setAnimationLoop(null);

    window.removeEventListener("resize", this.handleResize);

    this.cameraManager.dispose();
    this.starField.dispose();
    this.nebula?.dispose();
    this.blackHole?.dispose();
    this.particles?.dispose();
    this.lensing?.dispose();
    this.renderer.dispose();

    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }

  setZoomSensitivity(value) {
    this.cameraManager.setZoomSensitivity(value);
  }

  setRotationSensitivity(value) {
    this.cameraManager.setRotationSensitivity(value);
  }

  setPanSensitivity(value) {
    this.cameraManager.setPanSensitivity(value);
  }

  setDiskRotationSpeed(value) {
    this.blackHole.setParameters({
      rotationSpeed: value,
    });
  }

  setDiskIntensity(value) {
    this.blackHole.setParameters({
      intensity: value,
    });
  }

  setGravityStrength(value) {
    this.particles.setParameters({
      gravityStrength: value,
    });
  }

  setParticleSpeed(value) {
    this.particles.setParameters({
      particleSpeed: value,
    });
  }

  setParticleSize(value) {
    this.particles.setParameters({
      particleSize: value,
    });
  }

  setParticleCount(value) {
    const count = Math.floor(Number(value));

    if (!Number.isFinite(count) || count < 1) {
      return false;
    }

    this.requestedParticleCount = count;

    const effectiveCount = Math.min(
      this.requestedParticleCount,
      this.qualityParticleCap,
    );

    this.particles.setParticleCount(effectiveCount);

    return true;
  }

  getRequestedParticleCount() {
    return this.requestedParticleCount;
  }

  getActiveParticleCount() {
    return this.particles.getParticleCount();
  }

  getParticleMode() {
    return this.particles.getMode();
  }

  resetParticles() {
    this.particles.reset();
  }

  setNebulaParameters(parameters) {
    this.nebula.setParameters(parameters);
  }

  applyPreset(presetId) {
    const preset = UNIVERSE_PRESETS[presetId];

    if (!preset) {
      console.warn(`COSMOS: Unknown universe preset "${presetId}".`);
      return false;
    }

    this.starField.setSeed(preset.seed);

    this.nebula.setParameters({
      ...preset.nebula,
      seed: preset.seed,
    });

    this.blackHole.setParameters({
      rotationSpeed: preset.blackHole.rotationSpeed,
      intensity: preset.blackHole.intensity,
    });

    this.particles.setParameters({
      gravityStrength: preset.particles.gravityStrength,
      particleSpeed: preset.particles.particleSpeed,
      particleSize: preset.particles.particleSize,
    });
    this.activePreset = presetId;

    return true;
  }

  getActivePreset() {
    return this.activePreset;
  }

  setUniverseSeed(seed) {
    const normalizedSeed = Math.floor(Number(seed));

    if (!Number.isFinite(normalizedSeed)) {
      return false;
    }

    this.starField.setSeed(normalizedSeed);
    this.nebula.setParameters({
      seed: normalizedSeed,
    });
    this.activePreset = null;

    return true;
  }

  setRenderQuality(profile) {
    const profiles = {
      performance: {
        pixelRatio: 0.7,
        particleCount: 2500,
      },

      balanced: {
        pixelRatio: 1.0,
        particleCount: 10000,
      },

      high: {
        pixelRatio: 1.25,
        particleCount: 25000,
      },
    };

    const settings = profiles[profile];

    if (!settings) {
      return false;
    }

    const devicePixelRatio = window.devicePixelRatio || 1;
    const pixelRatio = Math.min(devicePixelRatio * settings.pixelRatio, 2.0);
    
    this.renderer.setPixelRatio(pixelRatio);
    this.particles.setPixelRatio(pixelRatio);
    this.starField.setPixelRatio(pixelRatio);
    this.renderer.setSize(
      this.container.clientWidth,
      this.container.clientHeight,
    );
    this.lensing?.resize();
    this.requestedParticleCount = settings.particleCount;
    this.qualityParticleCap = settings.particleCount;
    this.particles.setParticleCount(settings.particleCount);
    this.qualityProfile = profile;

    return true;
  }
  getRenderQuality() {
    return this.qualityProfile;
  }

  getRenderPixelRatio() {
    return this.renderer.getPixelRatio();
  }

  setLensingStrength(value) {
    this.lensing.setStrength(value);
  }

  getLensingStrength() {
    return this.lensing.getStrength();
  }
}
