uniform sampler2D uPositionTexture;
uniform float uPointSize;
uniform float uPixelRatio;

attribute vec2 reference;

varying float vDistance;

void main() {
    vec3 particlePosition =
        texture2D(uPositionTexture, reference).xyz;

    vec4 viewPosition = modelViewMatrix
        * vec4(particlePosition, 1.0);

    vDistance = -viewPosition.z;

    gl_Position = projectionMatrix * viewPosition;

    gl_PointSize = uPointSize * uPixelRatio
        * (30.0 / max(vDistance, 1.0));

    gl_PointSize = clamp(gl_PointSize, 1.0, 12.0);
}
