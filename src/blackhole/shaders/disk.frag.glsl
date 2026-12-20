varying vec2 vUv;

uniform float uTime;
uniform float uRotationSpeed;
uniform float uIntensity;

// ----------------------------------------
// Hash function: produces pseudo-random values
// ----------------------------------------
float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}

// ----------------------------------------
// Smooth procedural value noise
// ----------------------------------------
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

// ----------------------------------------
// Fractal Brownian Motion
// Combines multiple noise frequencies
// ----------------------------------------
float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;

    for (int i = 0; i < 5; i++) {
        value += noise(p) * amplitude;
        p *= 2.0;
        amplitude *= 0.5;
    }

    return value;
}

void main() {
    // Convert UV coordinates into centered coordinates.
    vec2 centeredUV = vUv - 0.5;

    float radius = length(centeredUV) * 2.0;
    float angle = atan(centeredUV.y, centeredUV.x);

    // Animate the angular coordinate.
    float animatedAngle =
        angle - uTime * uRotationSpeed * 0.35;

    // Build a polar coordinate system.
    vec2 polarUV = vec2(
        animatedAngle * 2.5,
        radius * 9.0
    );

    // Layer procedural turbulence.
    float turbulence = fbm(
        polarUV + vec2(0.0, uTime * 0.25)
    );

    float fineDetail = noise(
        polarUV * 3.0 + vec2(uTime * 0.4, 0.0)
    );

    // Combine the noise layers.
    float pattern = turbulence * 0.75
                  + fineDetail * 0.25;

    // Radial intensity profile.
    float innerFade = smoothstep(0.30, 0.43, radius);
    float outerFade = 1.0 - smoothstep(0.85, 1.0, radius);

    float radialMask = innerFade * outerFade;

    // Brightness variation.
    float brightness = mix(0.45, 1.5, pattern);

    // Hot inner region, orange middle, reddish outer region.
    vec3 innerColor = vec3(1.0, 0.95, 0.65);
    vec3 middleColor = vec3(1.0, 0.35, 0.06);
    vec3 outerColor = vec3(0.55, 0.04, 0.015);

    float colorMix = smoothstep(0.35, 0.75, radius);

    vec3 color = mix(
        innerColor,
        middleColor,
        colorMix
    );

    color = mix(
        color,
        outerColor,
        smoothstep(0.72, 1.0, radius)
    );

    // Add turbulent brightness.
    color *= brightness * uIntensity;

    // Slightly vary brightness around the disk.
    float streaks = 0.85 + 0.15 * sin(
        animatedAngle * 12.0 + turbulence * 8.0
    );

    color *= streaks;

    float alpha = radialMask * (0.75 + pattern * 0.25);

    if (alpha < 0.01) {
        discard;
    }

    gl_FragColor = vec4(color, alpha);
}
