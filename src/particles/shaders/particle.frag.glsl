uniform vec3 uParticleColor;
uniform float uParticleOpacity;

varying float vDistance;
varying float vParticleVariation;

void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float distanceFromCenter = length(centered);
    float core = 1.0 - smoothstep(
        0.0,
        0.18,
        distanceFromCenter
    );
    float glow = exp(-distanceFromCenter * distanceFromCenter * 18.0);
    float alpha = (core * 0.8 + glow * 0.2) * uParticleOpacity;

    if (alpha < 0.01) {
        discard;
    }

    vec3 color = mix(
        uParticleColor,
        vec3(0.85, 0.94, 1.0),
        vParticleVariation * 0.25
    );

    float distanceFade = 1.0 - smoothstep(20.0, 60.0, vDistance) * 0.45;
    color *= distanceFade;

    gl_FragColor = vec4(color, alpha);
}