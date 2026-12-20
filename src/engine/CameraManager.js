
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export class CameraManager {
  constructor(camera, renderer) {
    this.camera = camera;

    this.controls = new OrbitControls(
      this.camera,
      renderer.domElement,
    );

    this.defaultPosition = new THREE.Vector3(0, 8, 32);
    this.defaultTarget = new THREE.Vector3(0, 0, 0);

    this.controls.target.copy(this.defaultTarget);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;

    this.controls.minDistance = 8;
    this.controls.maxDistance = 180;

    this.controls.rotateSpeed = 0.6;
    this.controls.zoomSpeed = 0.8;
    this.controls.panSpeed = 0.6;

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
}
