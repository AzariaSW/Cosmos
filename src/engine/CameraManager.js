import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export class CameraManager {
  constructor(camera, renderer) {
    this.camera = camera;

    this.controls = new OrbitControls(this.camera, renderer.domElement);

    this.defaultPosition = new THREE.Vector3(0, 8, 32);
    this.defaultTarget = new THREE.Vector3(0, 0, 0);

    this.controls.target.copy(this.defaultTarget);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;

    this.controls.minDistance = 8;
    this.controls.maxDistance = 180;

    this.controls.rotateSpeed = 1.0;
    this.controls.zoomSpeed = 2.0;
    this.controls.panSpeed = 1.0;

    this.controls.update();
    this.resetView();
  }

  update() {
    this.controls.update();
  }

  resetView() {
    this.camera.position.copy(this.defaultPosition);
    this.controls.target.copy(this.defaultTarget);
    this.controls.update();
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
