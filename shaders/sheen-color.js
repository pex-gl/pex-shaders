/**
 * Sheen color from the factor.
 *
 * @private
 */
const getSheenColor = /* wgsl */ `
fn getSheenColor(data: ptr<function, PBRData>, sheenColor: vec4f) {
  if (!DEPTH_PASS_ONLY && !DEPTH_PRE_PASS_ONLY) {
    data.sheenColor = decode(sheenColor, SRGB).xyz;
  }
}
`;

/**
 * Sheen color from the factor and texture, and its roughness too with
 * `USE_SHEEN_ROUGHNESS_FROM_MAIN_TEXTURE`.
 *
 * @private
 */
const getSheenColorTextured = /* wgsl */ `
fn getSheenColorTextured(
  data: ptr<function, PBRData>,
  sheenColor: vec4f,
  sheenRoughness: f32,
  tex: texture_2d<f32>,
  texSampler: sampler,
  texCoordIndex: i32,
  texCoordTransform: mat3x3f
) {
  let texCoord = getTextureCoordinatesTransformed(*data, texCoordIndex, texCoordTransform);
  let texelColor = textureSample(tex, texSampler, texCoord);

  if (!DEPTH_PASS_ONLY && !DEPTH_PRE_PASS_ONLY) {
    data.sheenColor = decode(sheenColor, SRGB).xyz * texelColor.xyz;
  }

  if (USE_SHEEN_ROUGHNESS_FROM_MAIN_TEXTURE) {
    data.sheenRoughness = sheenRoughness * texelColor.w;
  }
}
`;

/**
 * Sheen roughness from the factor, unless it comes from the sheen color
 * texture.
 *
 * @private
 */
const getSheenRoughness = /* wgsl */ `
fn getSheenRoughness(data: ptr<function, PBRData>, sheenRoughness: f32) {
  if (!USE_SHEEN_ROUGHNESS_FROM_MAIN_TEXTURE) {
    data.sheenRoughness = sheenRoughness;
  }
}
`;

/**
 * Sheen roughness from the factor and texture.
 *
 * @private
 */
const getSheenRoughnessTextured = /* wgsl */ `
fn getSheenRoughnessTextured(
  data: ptr<function, PBRData>,
  sheenRoughness: f32,
  tex: texture_2d<f32>,
  texSampler: sampler,
  texCoordIndex: i32,
  texCoordTransform: mat3x3f
) {
  let texCoord = getTextureCoordinatesTransformed(*data, texCoordIndex, texCoordTransform);
  data.sheenRoughness = sheenRoughness * textureSample(tex, texSampler, texCoord).w;
}
`;

/**
 * Albedo scaling of the base layer under sheen.
 *
 * https://github.com/KhronosGroup/glTF/blob/master/extensions/2.0/Khronos/KHR_materials_sheen/README.md#albedo-scaling-technique
 * https://dassaultsystemes-technology.github.io/EnterprisePBRShadingModel/spec-2021x.md.html#appendix/energycompensation/sheenbrdf
 *
 * `data.sheenAlbedoScaling = 1.0 - max3(data.sheenColor) * E(VdotN)` needs a
 * LUT. The energy reduction from sheen only varies between 0.13 and 0.18 across
 * roughness, so we approximate it as a constant value of 0.157.
 * https://drive.google.com/file/d/1T0D1VSyR4AllqIJTQAraEIzjlb5h4FKH/view?usp=sharing
 *
 * @private
 */
const getSheenAlbedoScaling = /* wgsl */ `
fn getSheenAlbedoScaling(data: ptr<function, PBRData>) {
  data.sheenAlbedoScaling = 1.0 - 0.157 * max3(data.sheenColor);
}
`;

/**
 * Sheen color
 *
 * `sheenColor` is expected sRGB-encoded (decoded here), `tex` as an `*-srgb`
 * texture (linear when sampled) for the color, with the roughness in its
 * alpha.
 *
 * Requires `encodeDecode`, `math.max3` and `textureCoordinates`. Overrides
 * `USE_SHEEN_ROUGHNESS_FROM_MAIN_TEXTURE`, `DEPTH_PASS_ONLY` and
 * `DEPTH_PRE_PASS_ONLY`.
 *
 * @type {string}
 * @alias module:shaders.sheenColor
 */
export default /* wgsl */ `
${getSheenColor}
${getSheenColorTextured}
${getSheenRoughness}
${getSheenRoughnessTextured}
${getSheenAlbedoScaling}
`;
