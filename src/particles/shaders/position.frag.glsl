uniform float uDeltaTime;
uniform float uBoundaryRadius;

void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;

    vec3 position = texture2D(texturePosition, uv).xyz;
    vec3 velocity = texture2D(textureVelocity, uv).xyz;

    position += velocity * uDeltaTime;

    float distanceFromCenter = length(position);

    if (distanceFromCenter > uBoundaryRadius) {
        position = normalize(position) * 9.0;
    }

    gl_FragColor = vec4(position, 1.0);
}
