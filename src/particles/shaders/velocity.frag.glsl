uniform float uDeltaTime;
uniform float uGravityStrength;
uniform float uSoftening;
uniform float uMaxSpeed;
uniform float uParticleSpeed;

void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;

    vec3 position = texture2D(texturePosition, uv).xyz;
    vec3 velocity = texture2D(textureVelocity, uv).xyz;

    vec3 direction = -position;

    float distanceSquared = dot(direction, direction);
    float softenedDistance = distanceSquared + uSoftening * uSoftening;

    vec3 acceleration = direction * uGravityStrength
        / pow(softenedDistance, 1.5);

    velocity += acceleration * uDeltaTime * uParticleSpeed;

    float speed = length(velocity);

    if (speed > uMaxSpeed) {
        velocity = normalize(velocity) * uMaxSpeed;
    }

    gl_FragColor = vec4(velocity, 1.0);
}
