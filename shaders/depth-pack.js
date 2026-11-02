/**
 * Depth pack
 *
 * Packs a [0, 1] depth into RGBA8.
 * http://spidergl.org/example.php?id=6
 *
 * @type {string}
 * @alias module:shaders.depthPack
 */
export default /* wgsl */ `
fn packDepth(depth: f32) -> vec4f {
  let bit_shift = vec4f(256.0 * 256.0 * 256.0, 256.0 * 256.0, 256.0, 1.0);
  let bit_mask = vec4f(0.0, 1.0 / 256.0, 1.0 / 256.0, 1.0 / 256.0);
  var res = fract(depth * bit_shift);
  res -= res.xxyz * bit_mask;
  return res;
}
`;
