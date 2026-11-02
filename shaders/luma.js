/**
 * ITU-R BT.601
 *
 * Assumes linear color
 *
 * @type {string}
 * @alias module:shaders.luma
 */
export default /* wgsl */ `
fn luma(color: vec3f) -> f32 {
  return dot(color, vec3f(0.299, 0.587, 0.114));
}
`;
