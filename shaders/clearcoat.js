/**
 * Clearcoat from the factor.
 *
 * @private
 */
const getClearcoat = /* wgsl */ `
fn getClearcoat(data: ptr<function, PBRData>, clearcoat: f32) {
  data.clearcoat = clearcoat;
}
`;

/**
 * Clearcoat from the factor and texture, and its roughness too with
 * `USE_CLEARCOAT_ROUGHNESS_FROM_MAIN_TEXTURE`.
 *
 * @private
 */
const getClearcoatTextured = /* wgsl */ `
fn getClearcoatTextured(
  data: ptr<function, PBRData>,
  clearcoat: f32,
  clearcoatRoughness: f32,
  tex: texture_2d<f32>,
  texSampler: sampler,
  texCoordIndex: i32,
  texCoordTransform: mat3x3f
) {
  let texCoord = getTextureCoordinatesTransformed(*data, texCoordIndex, texCoordTransform);
  let texelColor = textureSample(tex, texSampler, texCoord);

  data.clearcoat = clearcoat * texelColor.x;

  if (USE_CLEARCOAT_ROUGHNESS_FROM_MAIN_TEXTURE) {
    data.clearcoatRoughness = clearcoatRoughness * texelColor.y;
  }
}
`;

/**
 * Clearcoat roughness from the factor, unless it comes from the clearcoat
 * texture.
 *
 * @private
 */
const getClearcoatRoughness = /* wgsl */ `
fn getClearcoatRoughness(data: ptr<function, PBRData>, clearcoatRoughness: f32) {
  if (!USE_CLEARCOAT_ROUGHNESS_FROM_MAIN_TEXTURE) {
    data.clearcoatRoughness = clearcoatRoughness;
  }
}
`;

/**
 * Clearcoat roughness from the factor and texture.
 *
 * @private
 */
const getClearcoatRoughnessTextured = /* wgsl */ `
fn getClearcoatRoughnessTextured(
  data: ptr<function, PBRData>,
  clearcoatRoughness: f32,
  tex: texture_2d<f32>,
  texSampler: sampler,
  texCoordIndex: i32,
  texCoordTransform: mat3x3f
) {
  let texCoord = getTextureCoordinatesTransformed(*data, texCoordIndex, texCoordTransform);
  data.clearcoatRoughness = clearcoatRoughness * textureSample(tex, texSampler, texCoord).y;
}
`;

/**
 * Clearcoat normal from a normal map.
 *
 * Without tangents, `normalMap.y` is flipped so `normalView` matches glTF's
 * right-handed orientation.
 *
 * @private
 */
const getClearcoatNormalTextured = /* wgsl */ `
fn getClearcoatNormalTextured(
  data: ptr<function, PBRData>,
  tex: texture_2d<f32>,
  texSampler: sampler,
  textureScale: f32,
  texCoordIndex: i32,
  texCoordTransform: mat3x3f,
  frontFacing: bool
) {
  let texCoord = getTextureCoordinatesTransformed(*data, texCoordIndex, texCoordTransform);

  var normalMap = textureSample(tex, texSampler, texCoord).xyz * 2.0 - 1.0;
  normalMap = vec3f(normalMap.xy * textureScale, normalMap.z);
  normalMap = normalize(normalMap);

  let N = normalize(data.normalView);

  var normalView: vec3f;

  if (USE_TANGENTS) {
    let bitangent = cross(N, data.tangentView.xyz) * sign(data.tangentView.w);
    let TBN = mat3x3f(data.tangentView.xyz, bitangent, N);
    normalView = normalize(TBN * normalMap);
  } else {
    normalMap = vec3f(normalMap.xy * select(-1.0, 1.0, frontFacing), normalMap.z);
    normalMap.y *= -1.0;
    normalView = perturb(normalMap, N, -data.positionView, texCoord);
  }

  data.clearcoatNormal = normalize((data.inverseViewMatrix * vec4f(normalView, 0.0)).xyz);
}
`;

/**
 * Clearcoat normal from the geometric normal.
 *
 * `geometricNormalView` is the un-perturbed geometric normal (world/view
 * varying), distinct from `data.normalView`, which may already carry the base
 * normal map perturbation.
 *
 * @private
 */
const getClearcoatNormal = /* wgsl */ `
fn getClearcoatNormal(data: ptr<function, PBRData>, geometricNormalView: vec3f) {
  data.clearcoatNormal = normalize((data.inverseViewMatrix * vec4f(normalize(geometricNormalView), 0.0)).xyz);
}
`;

/**
 * Base layer F0 under the clearcoat (IOR = 1.5, F0 = 0.04).
 *
 * The material is no longer in contact with air, so a new IOR is calculated for
 * the clearcoat and material interface.
 *
 * @private
 */
const f0ClearcoatToSurface = /* wgsl */ `
fn f0ClearcoatToSurface(f0: vec3f) -> vec3f {
  return saturateVec3(f0 * (f0 * (0.941892 - 0.263008 * f0) + 0.346479) - 0.0285998);
}
`;

/**
 * Clearcoat
 *
 * Textures are expected linear: clearcoat in R, roughness in G.
 *
 * Requires `math.saturate`, `normalPerturb` and `textureCoordinates`.
 * Overrides `USE_CLEARCOAT_ROUGHNESS_FROM_MAIN_TEXTURE` and `USE_TANGENTS`.
 *
 * @type {string}
 * @alias module:shaders.clearcoat
 */
export default /* wgsl */ `
${getClearcoat}
${getClearcoatTextured}
${getClearcoatRoughness}
${getClearcoatRoughnessTextured}
${getClearcoatNormalTextured}
${getClearcoatNormal}
${f0ClearcoatToSurface}
`;
