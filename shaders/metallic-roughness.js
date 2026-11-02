/**
 * Metallic roughness
 *
 * `tex` is expected linear: metallic in B and roughness in G for the combined
 * texture, R for the separate ones.
 *
 * `MIN_ROUGHNESS` avoids a division by zero in 1/a² and limits specular
 * aliasing. It could be 0.045 with single precision (fp32).
 * Source: Google/Filament/Overview/4.8.3.3 Roughness remapping and clamping,
 * 07/2019
 *
 * Requires `textureCoordinates`.
 *
 * @type {string}
 * @alias module:shaders.metallicRoughness
 */
export default /* wgsl */ `
const MIN_ROUGHNESS: f32 = 0.089;

fn getMetallic(data: ptr<function, PBRData>, metallic: f32) {
  data.metallic = metallic;
}

fn getMetallicTextured(
  data: ptr<function, PBRData>,
  metallic: f32,
  tex: texture_2d<f32>,
  texSampler: sampler,
  texCoordIndex: i32,
  texCoordTransform: mat3x3f
) {
  let texCoord = getTextureCoordinatesTransformed(*data, texCoordIndex, texCoordTransform);
  data.metallic = metallic * textureSample(tex, texSampler, texCoord).x;
}

fn getRoughness(data: ptr<function, PBRData>, roughness: f32) {
  data.roughness = roughness + 0.01;
}

fn getRoughnessTextured(
  data: ptr<function, PBRData>,
  roughness: f32,
  tex: texture_2d<f32>,
  texSampler: sampler,
  texCoordIndex: i32,
  texCoordTransform: mat3x3f
) {
  let texCoord = getTextureCoordinatesTransformed(*data, texCoordIndex, texCoordTransform);
  data.roughness = roughness * textureSample(tex, texSampler, texCoord).x + 0.01;
}

fn getMetallicRoughnessTextured(
  data: ptr<function, PBRData>,
  metallic: f32,
  roughness: f32,
  tex: texture_2d<f32>,
  texSampler: sampler,
  texCoordIndex: i32,
  texCoordTransform: mat3x3f
) {
  let texCoord = getTextureCoordinatesTransformed(*data, texCoordIndex, texCoordTransform);
  let texelColor = textureSample(tex, texSampler, texCoord);
  data.metallic = metallic * texelColor.z;
  data.roughness = roughness * texelColor.y;
}
`;
