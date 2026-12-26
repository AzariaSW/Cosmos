uniform sampler3D uDensityTexture;
uniform float uTime;
uniform float uDensity;
uniform float uScale;
uniform float uSpeed;
uniform float uOpacity;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform vec3 uCameraLocal;

in vec3 vLocalPosition;
out vec4 outColor;

void main() {
    vec3 rayOrigin = uCameraLocal;
    vec3 rayDirection = normalize(vLocalPosition - rayOrigin);
    vec3 inverseDirection = 1.0 / max(abs(rayDirection), vec3(0.0001)) * sign(rayDirection);
    vec3 t0 = (-0.5 - rayOrigin) * inverseDirection;
    vec3 t1 = (0.5 - rayOrigin) * inverseDirection;
    vec3 tMin = min(t0, t1);
    vec3 tMax = max(t0, t1);

    float tNear = max(max(tMin.x, tMin.y), tMin.z);
    float tFar = min(min(tMax.x, tMax.y), tMax.z);
    float tStart = max(tNear, 0.0);

    if (tFar <= tStart) {
        discard;
    }

    float stepSize = (tFar - tStart) / 8.0;
    vec3 accumulatedColor = vec3(0.0);
    float accumulatedAlpha = 0.0;
  
    float animationTime = uTime * uSpeed;
    float angle = animationTime * 0.015;
    float cs = cos(angle);
    float sn = sin(angle);
    mat2 rotation = mat2(cs, -sn, sn, cs);
    vec3 drift = vec3(
        sin(animationTime * 0.17) * 0.018,
        cos(animationTime * 0.13) * 0.012,
        sin(animationTime * 0.11) * 0.015
    );
    float t = tStart + stepSize * 0.5;

    for (int i = 0; i < 8; i++) {
        vec3 p = rayOrigin + rayDirection * t;
        p.xz = rotation * p.xz;
        vec3 sampleUv = p * 0.5 + 0.5;
        sampleUv = (sampleUv - 0.5) * uScale + 0.5;
        sampleUv += drift;

        float field = texture(uDensityTexture, sampleUv).r;
        float threshold = 0.62 - uDensity * 0.28;
        float density = smoothstep(
            threshold,
            threshold + 0.18,
            field
        );

        float densityWeight = mix(0.18, 0.34, density);
        float alpha = density * densityWeight * uOpacity;
        vec3 color = mix(
            uColorA,
            uColorB,
            smoothstep(0.12, 0.65, density)
        );

        float highlight = smoothstep(0.58, 0.88, field);
        color = mix(
            color,
            uColorC,
            highlight * 0.55
        );

        float coreBrightness = smoothstep(0.55, 0.95, density);
        color *= 0.85 + coreBrightness * 0.35;
        accumulatedColor += color * alpha * (1.0 - accumulatedAlpha);
        accumulatedAlpha +=  alpha * (1.0 - accumulatedAlpha);
        t += stepSize;
        if (accumulatedAlpha > 0.90) {
            break;
        }
    }
    
    if (accumulatedAlpha < 0.005) {
        discard;
    }

    outColor = vec4(
        accumulatedColor,
        accumulatedAlpha
    );
}