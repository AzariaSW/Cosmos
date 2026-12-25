import * as THREE from "three";
import nebulaFragmentShader from "./shaders/nebula.frag.glsl?raw";

const DEFAULT_PARAMETERS = {
  density: 0.55,
  scale: 1.0,
  speed: 1.0,
  opacity: 0.75,
  seed: 1,
};

export class Nebula {
  constructor(scene, parameters = {}) {
    this.parameters = {
      ...DEFAULT_PARAMETERS,
      ...parameters,
    };

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: this.parameters.seed },
        uDensity: { value: this.parameters.density },
        uScale: { value: this.parameters.scale },
        uSpeed: { value: this.parameters.speed },
        uOpacity: { value: this.parameters.opacity },

        uColorA: { value: new THREE.Color("#17245c") },
        uColorB: { value: new THREE.Color("#6540a8") },
        uColorC: { value: new THREE.Color("#42a5c8") },
      },

      vertexShader: `
                varying vec2 vUv;

                void main() {
                    vUv = uv;

                    gl_Position = projectionMatrix
                        * modelViewMatrix
                        * vec4(position, 1.0);
                }
            `,

      fragmentShader: nebulaFragmentShader,

      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });

    this.geometry = new THREE.PlaneGeometry(90, 55);

    this.mesh = new THREE.Mesh(this.geometry, this.material);

    this.mesh.name = "ProceduralNebula";
    this.mesh.position.set(0, 2, -32);
    this.mesh.renderOrder = -1;

    scene.add(this.mesh);
  }

  update(deltaTime) {
    this.material.uniforms.uTime.value += deltaTime;
  }

  setParameters(parameters = {}) {
    Object.assign(this.parameters, parameters);

    const uniforms = this.material.uniforms;

    if (parameters.density !== undefined) {
      uniforms.uDensity.value = THREE.MathUtils.clamp(parameters.density, 0, 1);
    }

    if (parameters.scale !== undefined) {
      uniforms.uScale.value = THREE.MathUtils.clamp(parameters.scale, 0.5, 3);
    }

    if (parameters.speed !== undefined) {
      uniforms.uSpeed.value = THREE.MathUtils.clamp(parameters.speed, 0, 3);
    }

    if (parameters.opacity !== undefined) {
      uniforms.uOpacity.value = THREE.MathUtils.clamp(parameters.opacity, 0, 1);
    }

    if (parameters.seed !== undefined) {
      uniforms.uSeed.value = Math.floor(parameters.seed);
    }

    if (parameters.colors) {
      const [colorA, colorB, colorC] = parameters.colors;

      if (colorA) uniforms.uColorA.value.set(colorA);
      if (colorB) uniforms.uColorB.value.set(colorB);
      if (colorC) uniforms.uColorC.value.set(colorC);
    }
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}
