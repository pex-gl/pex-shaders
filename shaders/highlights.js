/**
 * Highlights
 *
 * Filter values above 1 without letting them dominate the average, which would
 * leave the edge of a highlight jagged. Compress, filter, then expand.
 *
 * Based on:
 *
 * - "Tone Mapping", Brian Karis: tone map, average, then invert.
 *   https://graphicrants.blogspot.com/2013/12/tone-mapping.html
 * - "Optimized Reversible Tonemapper for Resolve", Timothy Lottes: scale by the
 *   largest channel, so the weight doesn't depend on hue.
 *   https://gpuopen.com/learn/optimized-reversible-tonemapper-for-resolve/
 *
 * Modified to leave values up to 1 as is, so they filter as in SDR: the same
 * `x / (1 + x)` curve only applies to the part above 1, `1 + (x - 1) / x`, which
 * tends to 2. `reversibleToneMap` is the original, over the whole range.
 *
 * Requires `math.max3` and `math.saturate`.
 *
 * @type {string}
 * @alias module:shaders.highlights
 */
export default /* wgsl */ `
fn compressHighlights(color: vec4f) -> vec4f {
  let peak = max3(color.rgb);
  if (peak <= 1.0) {
    return color;
  }
  return vec4f(color.rgb * (2.0 - 1.0 / peak) / peak, color.a);
}

fn expandHighlights(color: vec4f) -> vec4f {
  let peak = max3(color.rgb);
  if (peak <= 1.0) {
    return color;
  }
  return vec4f(color.rgb / (peak * max(2.0 - peak, 1.0 / MEDIUMP_FLT_MAX)), color.a);
}

// Bilinear by hand: a sampler would filter before the compression. Returns a
// compressed color.
fn sampleCompressedHighlights(tex: texture_2d<f32>, texCoord: vec2f) -> vec4f {
  let last = vec2i(textureDimensions(tex)) - 1;
  let coord = texCoord * vec2f(textureDimensions(tex)) - 0.5;
  let origin = vec2i(floor(coord));
  let weight = fract(coord);

  let topLeft = textureLoad(tex, clamp(origin, vec2i(0), last), 0);
  let topRight = textureLoad(tex, clamp(origin + vec2i(1, 0), vec2i(0), last), 0);
  let bottomLeft = textureLoad(tex, clamp(origin + vec2i(0, 1), vec2i(0), last), 0);
  let bottomRight = textureLoad(tex, clamp(origin + vec2i(1, 1), vec2i(0), last), 0);

  return mix(
    mix(compressHighlights(topLeft), compressHighlights(topRight), weight.x),
    mix(compressHighlights(bottomLeft), compressHighlights(bottomRight), weight.x),
    weight.y
  );
}
`;
