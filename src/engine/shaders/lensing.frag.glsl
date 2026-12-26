uniform sampler2D tDiffuse;
uniform vec2 uCenter;
uniform float uStrength;
uniform float uRadius;
uniform float uAspect;

varying vec2 vUv;

void main() {
    vec2 delta = vUv - uCenter;
    vec2 aspectDelta = delta * vec2(uAspect, 1.0);
    float distanceToCenter = length(aspectDelta);

    float influence = 1.0 - smoothstep(
        0.0,
        uRadius,
        distanceToCenter
    );

    float centerFade = smoothstep(
        0.015,
        0.06,
        distanceToCenter
    );

    vec2 direction = normalize(
        aspectDelta + vec2(0.000001)
    );

    float displacement =
        uStrength * 0.055 * influence * centerFade;

    vec2 sampleOffset =
        direction * displacement / vec2(uAspect, 1.0);

    vec2 sampleUv = clamp(
        vUv + sampleOffset,
        vec2(0.001),
        vec2(0.999)
    );

    gl_FragColor = texture2D(tDiffuse, sampleUv);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}