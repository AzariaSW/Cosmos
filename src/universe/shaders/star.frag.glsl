varying vec3 vColor;
varying float vAlpha;

void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float radius = length(centered);
    float alpha = 1.0 - smoothstep(0.20, 0.50, radius);
    float core = 1.0 - smoothstep(0.0, 0.18, radius);

    if (alpha < 0.01) {
        discard;
    }

    vec3 finalColor = vColor * (0.85 + core * 0.35);
    gl_FragColor = vec4(finalColor, alpha * vAlpha);
}