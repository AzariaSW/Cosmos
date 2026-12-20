import * as THREE from "three";

import diskVertexShader from "./shaders/disk.vert.glsl?raw";
import diskFragmentShader from "./shaders/disk.frag.glsl?raw";

export class AccretionDisk {
  constructor(parameters = {}) {
    this.parameters = {
      rotationSpeed: parameters.rotationSpeed ?? 1.0,
      intensity: parameters.intensity ?? 1.0,
    };

    const innerRadius = 2.3;
    const outerRadius = 7.5;

    const geometry = new THREE.RingGeometry(innerRadius, outerRadius, 256, 8);

    geometry.rotateX(-Math.PI / 2);

    this.material = new THREE.ShaderMaterial({
      vertexShader: diskVertexShader,
      fragmentShader: diskFragmentShader,

      uniforms: {
        uTime: { value: 0 },
        uRotationSpeed: {
          value: this.parameters.rotationSpeed,
        },
        uIntensity: {
          value: this.parameters.intensity,
        },
      },

      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });

    this.mesh = new THREE.Mesh(geometry, this.material);

    this.mesh.renderOrder = 1;
  }

  update(deltaTime, elapsedTime) {
    this.material.uniforms.uTime.value = elapsedTime;
  }

  setParameters(parameters = {}) {
    if (parameters.rotationSpeed !== undefined) {
      this.parameters.rotationSpeed = parameters.rotationSpeed;

      this.material.uniforms.uRotationSpeed.value = parameters.rotationSpeed;
    }

    if (parameters.intensity !== undefined) {
      this.parameters.intensity = parameters.intensity;

      this.material.uniforms.uIntensity.value = parameters.intensity;
    }
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}
