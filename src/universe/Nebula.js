import * as THREE from "three";
import nebulaFragmentShader from "./shaders/nebula.frag.glsl?raw";
import { createSeededRandom } from "./SeededRandom.js";

const VOLUME_SIZE = 32;

const DEFAULT_PARAMETERS = {
  density: 0.55,
  scale: 1.0,
  speed: 1.0,
  opacity: 0.75,
  seed: 1,
};

function smoothstep(edge0, edge1, value) {
  const t = THREE.MathUtils.clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function sampleNoise(data, size, x, y, z) {
  const px = THREE.MathUtils.euclideanModulo(x, 1) * size;
  const py = THREE.MathUtils.euclideanModulo(y, 1) * size;
  const pz = THREE.MathUtils.euclideanModulo(z, 1) * size;

  const x0 = Math.floor(px);
  const y0 = Math.floor(py);
  const z0 = Math.floor(pz);

  const x1 = (x0 + 1) % size;
  const y1 = (y0 + 1) % size;
  const z1 = (z0 + 1) % size;

  const fx = px - x0;
  const fy = py - y0;
  const fz = pz - z0;

  const at = (ix, iy, iz) => data[iz * size * size + iy * size + ix] / 255;

  const c00 = THREE.MathUtils.lerp(at(x0, y0, z0), at(x1, y0, z0), fx);
  const c10 = THREE.MathUtils.lerp(at(x0, y1, z0), at(x1, y1, z0), fx);
  const c01 = THREE.MathUtils.lerp(at(x0, y0, z1), at(x1, y0, z1), fx);
  const c11 = THREE.MathUtils.lerp(at(x0, y1, z1), at(x1, y1, z1), fx);
  const c0 = THREE.MathUtils.lerp(c00, c10, fy);
  const c1 = THREE.MathUtils.lerp(c01, c11, fy);

  return THREE.MathUtils.lerp(c0, c1, fz);
}

function generateDensityVolume(seed) {
  const size = VOLUME_SIZE;
  const random = createSeededRandom(seed);
  const noiseData = new Uint8Array(size ** 3);

  for (let i = 0; i < noiseData.length; i++) {
    noiseData[i] = Math.floor(random() * 256);
  }

  const densityData = new Uint8Array(size ** 3);

  for (let z = 0; z < size; z++) {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const px = x / size;
        const py = y / size;
        const pz = z / size;

        const wx = sampleNoise(
          noiseData,
          size,
          px * 2 + 0.17,
          py * 2 + 0.43,
          pz * 2 + 0.71,
        );

        const wy = sampleNoise(
          noiseData,
          size,
          px * 2 + 0.51,
          py * 2 + 0.83,
          pz * 2 + 0.29,
        );

        const wz = sampleNoise(
          noiseData,
          size,
          px * 2 + 0.73,
          py * 2 + 0.11,
          pz * 2 + 0.37,
        );

        const sx = px + (wx - 0.5) * 0.12;
        const sy = py + (wy - 0.5) * 0.12;
        const sz = pz + (wz - 0.5) * 0.12;

        let field = 0;
        let amplitude = 0.55;
        let frequency = 1;

        for (let octave = 0; octave < 3; octave++) {
          field +=
            sampleNoise(
              noiseData,
              size,
              sx * frequency,
              sy * frequency,
              sz * frequency,
            ) * amplitude;

          frequency *= 2;
          amplitude *= 0.5;
        }

        const nx = (px - 0.5) * 2;
        const ny = (py - 0.5) * 2;
        const nz = (pz - 0.5) * 2;

        const distance = Math.sqrt(nx * nx + ny * ny * 1.15 + nz * nz);
        const edgeNoise = wx * 0.5 + wy * 0.3 + wz * 0.2;
        const boundary = 0.7 + (edgeNoise - 0.5) * 0.55;
        const envelope =
          1.0 - smoothstep(boundary - 0.13, boundary + 0.12, distance);
        const broadDensity = smoothstep(0.25, 0.72, field);
        const wisps = smoothstep(0.48, 0.78, field);
        const layeredField = field * 0.45 + broadDensity * 0.35 + wisps * 0.2;
        const core = 1.0 - smoothstep(0.0, 0.85, distance);
        const finalDensity = layeredField * envelope * (0.85 + core * 0.15);
        const index = z * size * size + y * size + x;

        densityData[index] = Math.round(
          THREE.MathUtils.clamp(finalDensity, 0, 1) * 255,
        );
      }
    }
  }

  const texture = new THREE.Data3DTexture(densityData, size, size, size);

  texture.format = THREE.RedFormat;
  texture.type = THREE.UnsignedByteType;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.wrapR = THREE.ClampToEdgeWrapping;
  texture.unpackAlignment = 1;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;

  return texture;
}

export class Nebula {
  constructor(scene, parameters = {}) {
    this.parameters = {
      ...DEFAULT_PARAMETERS,
      ...parameters,
    };

    this.cameraLocalPosition = new THREE.Vector3();
    this.densityTexture = generateDensityVolume(this.parameters.seed);
    this.parameters._generatedSeed = this.parameters.seed;
    this.material = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,

      uniforms: {
        uDensityTexture: {
          value: this.densityTexture,
        },

        uTime: { value: 0 },
        uDensity: { value: this.parameters.density },
        uScale: { value: this.parameters.scale },
        uSpeed: { value: this.parameters.speed },
        uOpacity: { value: this.parameters.opacity },

        uCameraLocal: {
          value: new THREE.Vector3(),
        },

        uColorA: { value: new THREE.Color("#17245c") },
        uColorB: { value: new THREE.Color("#6540a8") },
        uColorC: { value: new THREE.Color("#42a5c8") },
      },

      vertexShader: [
        "out vec3 vLocalPosition;",
        "",
        "void main() {",
        "    vLocalPosition = position;",
        "",
        "    gl_Position = projectionMatrix",
        "        * modelViewMatrix",
        "        * vec4(position, 1.0);",
        "}",
      ].join("\n"),

      fragmentShader: nebulaFragmentShader,

      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.FrontSide,
      blending: THREE.NormalBlending,
      toneMapped: false,
    });

    this.geometry = new THREE.BoxGeometry(1, 1, 1);

    this.mesh = new THREE.Mesh(this.geometry, this.material);

    this.mesh.name = "ProceduralNebulaVolume";
    this.mesh.position.set(6, 1, -42);
    this.mesh.scale.set(64, 36, 25);
    this.mesh.renderOrder = -1;

    this.mesh.onBeforeRender = (_renderer, _scene, camera) => {
      this.cameraLocalPosition.copy(camera.position);

      this.mesh.worldToLocal(this.cameraLocalPosition);

      this.material.uniforms.uCameraLocal.value.copy(this.cameraLocalPosition);
    };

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

    if (parameters.colors) {
      const [a, b, c] = parameters.colors;

      if (a) uniforms.uColorA.value.set(a);
      if (b) uniforms.uColorB.value.set(b);
      if (c) uniforms.uColorC.value.set(c);
    }

    if (parameters.seed !== undefined) {
      const seed = Math.floor(Number(parameters.seed));

      if (Number.isFinite(seed) && seed !== this.parameters._generatedSeed) {
        this.densityTexture.dispose();

        this.densityTexture = generateDensityVolume(seed);

        uniforms.uDensityTexture.value = this.densityTexture;

        this.parameters._generatedSeed = seed;
      }
    }
  }

  dispose() {
    this.mesh.onBeforeRender = null;

    this.geometry.dispose();
    this.material.dispose();
    this.densityTexture.dispose();
  }
}
