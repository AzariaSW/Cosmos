uniform vec3 uParticleColor;
uniform float uParticleOpacity;

varying float vDistance;

void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);

    float distanceFromCenter = length(centered);

    float alpha = 1.0 - smoothstep(
        0.15,
        0.5,
        distanceFromCenter
    );

    alpha *= uParticleOpacity;

    if (alpha < 0.01) {
        discard;
    }

    vec3 color = uParticleColor;

    // Slightly fade distant particles.
    color *= 1.0 - smoothstep(20.0, 60.0, vDistance) * 0.45;

    gl_FragColor = vec4(color, alpha);
}
