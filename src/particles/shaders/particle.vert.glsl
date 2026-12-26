uniform sampler2D uPositionTexture;
uniform float uPointSize;
uniform float uPixelRatio;

attribute vec2 reference;

varying float vDistance;
varying float vParticleVariation;

float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}

void main() {
    vec3 particlePosition = texture2D(uPositionTexture, reference).xyz;
    vec4 viewPosition = modelViewMatrix * vec4(particlePosition, 1.0);
    
    vDistance = -viewPosition.z;
    vParticleVariation = hash(reference * 1000.0);

    gl_Position = projectionMatrix * viewPosition;
    float sizeVariation = mix(
        0.75,
        1.3,
        vParticleVariation
    );

    gl_PointSize = uPointSize * uPixelRatio * sizeVariation * (30.0 / max(vDistance, 1.0));
    gl_PointSize = clamp(gl_PointSize, 1.0, 12.0);
}