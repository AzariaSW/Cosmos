import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export class CameraManager {
  constructor(camera, renderer) {
    this.camera = camera;
    this.controls = new OrbitControls(this.camera, renderer.domElement);

    this.presets = {
      overview: {
        position: new THREE.Vector3(0, 8, 32),
        target: new THREE.Vector3(0, 0, 0),
      },

      closeUp: {
        position: new THREE.Vector3(0, 5, 15),
        target: new THREE.Vector3(0, 0, 0),
      },

      wide: {
        position: new THREE.Vector3(0, 24, 90),
        target: new THREE.Vector3(0, 0, 0),
      },
    };

    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 180;
    this.controls.rotateSpeed = 1.0;
    this.controls.zoomSpeed = 2.0;
    this.controls.panSpeed = 1.0;

    this.resetView();
  }

  update() {
    this.controls.update();
  }

  setPreset(presetName) {
    const preset = this.presets[presetName];

    if (!preset) {
      console.warn(`COSMOS: Unknown camera preset "${presetName}".`);
      return false;
    }

    this.camera.position.copy(preset.position);
    this.controls.target.copy(preset.target);
    this.controls.update();
    this.activePreset = presetName;

    return true;
  }

  resetView() {
    return this.setPreset("overview");
  }

  resize(aspectRatio) {
    this.camera.aspect = aspectRatio;
    this.camera.updateProjectionMatrix();
  }

  dispose() {
    this.controls.dispose();
  }

  setZoomSensitivity(value) {
    this.controls.zoomSpeed = value;
  }

  setRotationSensitivity(value) {
    this.controls.rotateSpeed = value;
  }

  setPanSensitivity(value) {
    this.controls.panSpeed = value;
  }
}
