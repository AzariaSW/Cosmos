
import * as THREE from 'three';

function createRandom(seed) {
  let value = seed >>> 0;

  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export class StarField {
  constructor({
    count = 7000,
    seed = 42,
    innerRadius = 55,
    outerRadius = 190,
  } = {}) {
    this.geometry = new THREE.BufferGeometry();

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const random = createRandom(seed);

    const colorPalette = [
      new THREE.Color('#a9c9ff'),
      new THREE.Color('#ffffff'),
      new THREE.Color('#ffd6a5'),
      new THREE.Color('#c8b6ff'),
    ];

    for (let i = 0; i < count; i++) {
      const theta = random() * Math.PI * 2;
      const phi = Math.acos(2 * random() - 1);

      const radius = Math.cbrt(
        random() *
          (outerRadius ** 3 - innerRadius ** 3) +
          innerRadius ** 3,
      );

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const color =
        colorPalette[
          Math.floor(random() * colorPalette.length)
        ];

      const brightness = 0.55 + random() * 0.45;

      colors[i * 3] = color.r * brightness;
      colors[i * 3 + 1] = color.g * brightness;
      colors[i * 3 + 2] = color.b * brightness;
    }

    this.geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3),
    );

    this.geometry.setAttribute(
      'color',
      new THREE.BufferAttribute(colors, 3),
    );

    this.material = new THREE.PointsMaterial({
      size: 0.75,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });

    this.points = new THREE.Points(
      this.geometry,
      this.material,
    );
  }

  addTo(scene) {
    scene.add(this.points);
  }

  update(deltaTime) {
    this.points.rotation.y += deltaTime * 0.003;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}
