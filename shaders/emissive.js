/**
 * Emissive
 *
 * `emissive` and `vColor` are expected sRGB-encoded (decoded here), `tex` as an
 * `*-srgb` texture (linear when sampled).
 *
 * Pass `vColor` as `vec4f(1.0)` and `texCoordTransform` as the identity matrix
 * when vertex colors / texture coordinate transforms are not in use.
 *
 * Requires `encodeDecode` and `textureCoordinates`.
 *
 * @type {string}
 * @alias module:shaders.emissive
 */
export default /* wgsl */ `
fn getEmissive(
  data: ptr<function, PBRData>,
  emissive: vec4f,
  emissiveStrength: f32,
  vColor: vec4f
) {
  data.emissive = emissiveStrength * decode(emissive, SRGB).xyz * decode(vColor, SRGB).xyz;
}

fn getEmissiveTextured(
  data: ptr<function, PBRData>,
  emissive: vec4f,
  emissiveStrength: f32,
  tex: texture_2d<f32>,
  texSampler: sampler,
  texCoordIndex: i32,
  texCoordTransform: mat3x3f,
  vColor: vec4f
) {
  let texCoord = getTextureCoordinatesTransformed(*data, texCoordIndex, texCoordTransform);
  data.emissive = textureSample(tex, texSampler, texCoord).xyz
    * emissiveStrength * decode(emissive, SRGB).xyz * decode(vColor, SRGB).xyz;
}
`;
