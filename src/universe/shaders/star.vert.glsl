uniform float uPixelRatio;

attribute float aSize;

varying vec3 vColor;
varying float vAlpha;

void main() {
    vColor = color;
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    float distanceToCamera = max(-viewPosition.z, 1.0);
    gl_PointSize = aSize * uPixelRatio * (260.0 / distanceToCamera);
    gl_PointSize = clamp(gl_PointSize, 1.0, 7.0);
    gl_Position = projectionMatrix * viewPosition;
    vAlpha = 0.65 + aSize * 0.25;
}