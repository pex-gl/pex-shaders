/**
 * Normal map applied to the view-space normal `N`.
 *
 * Without tangents, `normalMap.y` is flipped so the result matches glTF's
 * right-handed orientation.
 *
 * @private
 */
const getNormalMapped = /* wgsl */ `
fn getNormalMapped(
  data: PBRData,
  N: vec3f,
  tex: texture_2d<f32>,
  texSampler: sampler,
  textureScale: f32,
  texCoordIndex: i32,
  texCoordTransform: mat3x3f,
  frontFacing: bool
) -> vec3f {
  let texCoord = getTextureCoordinatesTransformed(data, texCoordIndex, texCoordTransform);

  var normalMap = textureSample(tex, texSampler, texCoord).xyz * 2.0 - 1.0;
  normalMap = vec3f(normalMap.xy * textureScale, normalMap.z);
  normalMap = normalize(normalMap);

  if (USE_TANGENTS) {
    let bitangent = cross(N, data.tangentView.xyz) * sign(data.tangentView.w);
    let TBN = mat3x3f(data.tangentView.xyz, bitangent, N);
    return normalize(TBN * normalMap);
  }

  normalMap = vec3f(normalMap.xy * select(-1.0, 1.0, frontFacing), normalMap.z);
  normalMap.y *= -1.0;
  return perturb(normalMap, N, -data.positionView, texCoord);
}
`;

/**
 * Geometric normal, left as is.
 *
 * @private
 */
const getNormal = /* wgsl */ `
fn getNormal(data: ptr<function, PBRData>) {}
`;

/**
 * Normal from a normal map.
 *
 * @private
 */
const getNormalTextured = /* wgsl */ `
fn getNormalTextured(
  data: ptr<function, PBRData>,
  tex: texture_2d<f32>,
  texSampler: sampler,
  textureScale: f32,
  texCoordIndex: i32,
  texCoordTransform: mat3x3f,
  frontFacing: bool
) {
  data.normalView = getNormalMapped(*data, normalize(data.normalView), tex, texSampler, textureScale, texCoordIndex, texCoordTransform, frontFacing);
  data.normalWorld = normalize((data.inverseViewMatrix * vec4f(data.normalView, 0.0)).xyz);
}
`;

/**
 * Normal
 *
 * Pass `texCoordTransform` as the identity matrix when no texture coordinate
 * transform is in use.
 *
 * Requires `normalPerturb` and `textureCoordinates`.
 * Overrides `USE_TANGENTS`.
 *
 * @type {string}
 * @alias module:shaders.normal
 */
export default /* wgsl */ `
${getNormalMapped}
${getNormal}
${getNormalTextured}
`;
