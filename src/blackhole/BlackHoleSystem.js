import * as THREE from "three";
import { AccretionDisk } from "./AccretionDisk.js";

export class BlackHoleSystem {
  constructor(scene, parameters = {}) {
    this.scene = scene;

    this.group = new THREE.Group();
    this.group.name = "BlackHoleSystem";

    const glowGeometry = new THREE.RingGeometry(2.0, 8.2, 256, 8);

    glowGeometry.rotateX(-Math.PI / 2);

    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0xff4b12,
      transparent: true,
      opacity: 0.07,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });

    this.glow = new THREE.Mesh(glowGeometry, glowMaterial);

    this.glow.name = "AccretionGlow";
    this.glow.renderOrder = 0;

    this.group.add(this.glow);

    const horizonGeometry = new THREE.SphereGeometry(2.05, 64, 64);

    const horizonMaterial = new THREE.MeshBasicMaterial({
      color: 0x000000,
    });

    this.eventHorizon = new THREE.Mesh(horizonGeometry, horizonMaterial);

    this.eventHorizon.name = "EventHorizon";
    this.eventHorizon.renderOrder = 2;

    this.accretionDisk = new AccretionDisk(parameters);

    this.group.add(this.accretionDisk.mesh);
    this.group.add(this.eventHorizon);

    this.scene.add(this.group);
  }

  update(deltaTime, elapsedTime) {
    this.accretionDisk.update(deltaTime, elapsedTime);
  }

  setParameters(parameters) {
    this.accretionDisk.setParameters(parameters);
  }

  getFocusPoint() {
    return this.group.position;
  }

  dispose() {
    this.accretionDisk.dispose();

    this.eventHorizon.geometry.dispose();
    this.eventHorizon.material.dispose();
    this.glow.geometry.dispose();
    this.glow.material.dispose();

    this.scene.remove(this.group);
  }
}
