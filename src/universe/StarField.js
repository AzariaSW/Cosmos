import * as THREE from "three";

import { createSeededRandom } from "./SeededRandom.js";
import starVertexShader from "./shaders/star.vert.glsl?raw";
import starFragmentShader from "./shaders/star.frag.glsl?raw";

export class StarField {
  constructor({
    count = 7000,
    seed = 42,
    innerRadius = 55,
    outerRadius = 190,
    pixelRatio = 1,
  } = {}) {
    this.parameters = {
      count,
      seed,
      innerRadius,
      outerRadius,
    };

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uPixelRatio: {
          value: pixelRatio,
        },
      },

      vertexShader: starVertexShader,
      fragmentShader: starFragmentShader,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });

    this.buildGeometry();
  }

  buildGeometry() {
    const { count, seed, innerRadius, outerRadius } = this.parameters;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const random = createSeededRandom(seed);
    const colorPalette = [
      new THREE.Color("#a9c9ff"),
      new THREE.Color("#ffffff"),
      new THREE.Color("#ffd6a5"),
      new THREE.Color("#c8b6ff"),
    ];

    for (let i = 0; i < count; i++) {
      const theta = random() * Math.PI * 2;
      const phi = Math.acos(2 * random() - 1);
      const radius = Math.cbrt(
        random() * (outerRadius ** 3 - innerRadius ** 3) + innerRadius ** 3,
      );
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const color = colorPalette[Math.floor(random() * colorPalette.length)];
      const brightness = 0.55 + random() * 0.45;

      colors[i * 3] = color.r * brightness;
      colors[i * 3 + 1] = color.g * brightness;
      colors[i * 3 + 2] = color.b * brightness;
      sizes[i] = 0.45 + random() * 0.9;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    this.geometry?.dispose();
    this.geometry = geometry;

    if (this.points) {
      this.points.geometry = geometry;
    } else {
      this.points = new THREE.Points(this.geometry, this.material);
    }

    this.points.name = "ProceduralStarField";
  }

  addTo(scene) {
    scene.add(this.points);
  }

  setSeed(seed) {
    const normalizedSeed = Math.floor(Number(seed));

    if (!Number.isFinite(normalizedSeed)) return;
    if (normalizedSeed === this.parameters.seed) return;

    this.parameters.seed = normalizedSeed;
    this.buildGeometry();
  }

  setPixelRatio(value) {
    this.material.uniforms.uPixelRatio.value = value;
  }

  update(deltaTime) {
    this.points.rotation.y += deltaTime * 0.003;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}
