import * as THREE from "three";

import vertexShader from "./shaders/lensing.vert.glsl?raw";
import fragmentShader from "./shaders/lensing.frag.glsl?raw";

export class LensingEffect {
  constructor(renderer) {
    this.renderer = renderer;
    this.strength = 0.75;
    this.size = new THREE.Vector2();
    this.renderTarget = new THREE.WebGLRenderTarget(1, 1, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      depthBuffer: true,
      stencilBuffer: false,
    });

    this.renderTarget.texture.generateMipmaps = false;
    this.postScene = new THREE.Scene();
    this.postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        tDiffuse: { value: this.renderTarget.texture },
        uCenter: { value: new THREE.Vector2(0.5, 0.5) },
        uStrength: { value: this.strength },
        uRadius: { value: 0.24 },
        uAspect: { value: 1 },
      },
      depthTest: false,
      depthWrite: false,
      toneMapped: true,
    });

    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material);

    this.postScene.add(this.quad);

    this.resize();
  }

  resize() {
    this.renderer.getDrawingBufferSize(this.size);
    this.renderTarget.setSize(this.size.x, this.size.y);
    this.material.uniforms.uAspect.value =
      this.size.x / Math.max(this.size.y, 1);
  }

  setStrength(value) {
    this.strength = THREE.MathUtils.clamp(value, 0, 2);
    this.material.uniforms.uStrength.value = this.strength;
  }

  getStrength() {
    return this.strength;
  }

  render(scene, camera, focusPoint) {
    this.renderer.setRenderTarget(this.renderTarget);
    this.renderer.clear();
    this.renderer.render(scene, camera);

    const projectedCenter = focusPoint.clone().project(camera);

    this.material.uniforms.uCenter.value.set(
      projectedCenter.x * 0.5 + 0.5,
      projectedCenter.y * 0.5 + 0.5,
    );

    const isVisible = projectedCenter.z >= -1 && projectedCenter.z <= 1;

    this.material.uniforms.uStrength.value = isVisible ? this.strength : 0;
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.postScene, this.postCamera);
  }

  dispose() {
    this.renderTarget.dispose();
    this.quad.geometry.dispose();
    this.material.dispose();
    this.postScene.remove(this.quad);
  }
}
