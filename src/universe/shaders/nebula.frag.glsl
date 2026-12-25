uniform float uTime;
uniform float uSeed;
uniform float uDensity;
uniform float uScale;
uniform float uSpeed;
uniform float uOpacity;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;

varying vec2 vUv;

float hash(vec2 p) {
    p += uSeed * 17.13;
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);

    f = f * f * (3.0 - 2.0 * f);

    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));

    return mix(
        mix(a, b, f.x),
        mix(c, d, f.x),
        f.y
    );
}

float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;

    for (int i = 0; i < 5; i++) {
        value += amplitude * noise(p);
        p = p * 2.03 + vec2(13.7, 9.2);
        amplitude *= 0.5;
    }

    return value;
}

void main() {
    vec2 uv = vUv - 0.5;

    uv.x *= 1.55;

    vec2 movement = vec2(
        uTime * uSpeed * 0.025,
        uTime * uSpeed * 0.012
    );

    vec2 p = uv * uScale * 4.0 + movement;

    float broadCloud = fbm(p);
    float fineCloud = fbm(p * 2.1 + vec2(4.7, 8.3));

    float cloud = broadCloud * 0.72 + fineCloud * 0.28;

    float threshold = 0.72 - uDensity * 0.48;
    float mask = smoothstep(threshold, threshold + 0.16, cloud);

    float edgeFade = 1.0 - smoothstep(
        0.28,
        0.72,
        length(uv * vec2(1.0, 1.35))
    );

    mask *= edgeFade;

    vec3 color = mix(uColorA, uColorB, smoothstep(0.28, 0.65, cloud));
    color = mix(color, uColorC, smoothstep(0.62, 0.88, cloud));

   float detail = smoothstep(0.68, 0.92, fineCloud);
    color += uColorC * detail * 0.22;

    float alpha = mask * uOpacity;

    if (alpha < 0.008) {
        discard;
    }

    gl_FragColor = vec4(color, alpha);
}
