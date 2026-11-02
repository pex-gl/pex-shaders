/**
 * Depth unpack
 *
 * Unpacks a [0, 1] depth stored in RGBA8 by `depthPack`.
 *
 * @type {string}
 * @alias module:shaders.depthUnpack
 */
export default /* wgsl */ `
fn unpackDepth(rgba_depth: vec4f) -> f32 {
  let bit_shift = vec4f(1.0 / (256.0 * 256.0 * 256.0), 1.0 / (256.0 * 256.0), 1.0 / 256.0, 1.0);
  return dot(rgba_depth, bit_shift);
}
`;
