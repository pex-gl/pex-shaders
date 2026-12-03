/**
 * Dither
 *
 * Triangular ±1 LSB noise, so the rounding error stops following the signal and
 * smooth gradients stop banding. Apply to the encoded value about to be
 * written, where the steps are even. `levels` is the target's `2^bits - 1` (255
 * for 8-bit). `frame` offsets the pattern so it averages out over time; pass 0
 * for a static one.
 *
 * Requires `math.saturate` and `noise.interleavedGradient`.
 *
 * @type {string}
 * @alias module:shaders.dither
 */
export default /* wgsl */ `
fn dither(color: vec3f, fragCoord: vec2f, frame: f32, levels: f32) -> vec3f {
  let uniformNoise = interleavedGradientNoise(fragCoord + 5.588238 * frame) * 2.0 - 1.0;
  // Inverse CDF of the triangular distribution: one sample per pixel.
  let triangularNoise = sign(uniformNoise) * (1.0 - sqrt(1.0 - abs(uniformNoise)));
  // Faded out near 0 and 1, where the clamped half would lift blacks and dull whites.
  let amplitude = saturateVec3(min(color, 1.0 - color) * levels);
  return color + triangularNoise * amplitude / levels;
}
`;
