import * as THREE from "three";
import { CameraManager } from "./CameraManager.js";
import { StarField } from "../universe/StarField.js";
import { BlackHoleSystem } from "../blackhole/BlackHoleSystem.js";
import { ParticleSystem } from "../particles/ParticleSystem.js";

export class SceneManager {
  constructor(container) {
    this.container = container;
    this.clock = new THREE.Clock();
    this.isDisposed = false;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#02030a");

    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 500);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

    this.renderer.setSize(container.clientWidth, container.clientHeight);

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.renderer.domElement.className = "cosmos-canvas";
    this.renderer.domElement.setAttribute(
      "aria-label",
      "Interactive three-dimensional universe",
    );

    container.appendChild(this.renderer.domElement);

    this.cameraManager = new CameraManager(this.camera, this.renderer);

    this.starField = new StarField({
      count: 7000,
      seed: 42,
    });

    this.starField.addTo(this.scene);

    this.blackHole = new BlackHoleSystem(this.scene);

    this.elapsedTime = 0;

    this.particles = new ParticleSystem(this.renderer, this.scene, {
      gravityStrength: 0.85,
      particleSpeed: 1.0,
      particleCount: 10000,
      particleSize: 1.0,
      seed: 1,
    });

    this.handleResize = this.handleResize.bind(this);
    this.animate = this.animate.bind(this);

    window.addEventListener("resize", this.handleResize);

    this.handleResize();

    this.renderer.setAnimationLoop(this.animate);
  }

  animate() {
    if (this.isDisposed) return;

    const deltaTime = Math.min(this.clock.getDelta(), 0.05);

    this.elapsedTime += deltaTime;
    this.starField.update(deltaTime);
    this.blackHole.update(deltaTime, this.elapsedTime);
    this.particles.update(deltaTime);
    this.cameraManager.update();
    this.renderer.render(this.scene, this.camera);
  }

  handleResize() {
    if (this.isDisposed) return;

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    if (!width || !height) return;

    this.renderer.setSize(width, height);
    this.cameraManager.resize(width / height);
  }

  resetCamera() {
    this.cameraManager.resetView();
  }

  dispose() {
    if (this.isDisposed) return;

    this.isDisposed = true;
    this.renderer.setAnimationLoop(null);

    window.removeEventListener("resize", this.handleResize);

    this.cameraManager.dispose();
    this.starField.dispose();
    this.blackHole?.dispose();
    this.particles?.dispose();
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
    this.particles.setParticleCount(value);
  }

  getParticleMode() {
    return this.particles.getMode();
  }

  resetParticles() {
    this.particles.reset();
  }
}
