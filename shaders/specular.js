/**
 * Outside medium IOR: air.
 *
 * @private
 */
const OUTSIDE_IOR = /* wgsl */ `
const OUTSIDE_IOR: f32 = 1.0;
`;

/**
 * IOR.
 *
 * @private
 */
const getIor = /* wgsl */ `
fn getIor(data: ptr<function, PBRData>, ior: f32) {
  data.ior = ior;
}
`;

/**
 * F0 and F90 from the IOR, for both dielectric and metallic materials.
 *
 * @private
 */
const getSpecularFromIor = /* wgsl */ `
fn getSpecularFromIor(data: ptr<function, PBRData>) {
  data.f0 = mix(
    vec3f(pow((data.ior - OUTSIDE_IOR) / (data.ior + OUTSIDE_IOR), 2.0)),
    data.baseColor,
    data.metallic
  );
  data.f90 = vec3f(1.0);
}
`;

/**
 * F0 and F90 from the IOR, specular strength and color tint.
 *
 * https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Khronos/KHR_materials_specular#implementation
 *
 * - `dielectricSpecularF0 = min(((ior - outside_ior) / (ior + outside_ior))^2 *
 *   specularColorFactor * specularColorTexture.rgb, float3(1.0)) *
 *   specularFactor * specularTexture.a`
 * - `dielectricSpecularF90 = specularFactor * specularTexture.a`
 *
 * @private
 */
const applySpecular = /* wgsl */ `
fn applySpecular(data: ptr<function, PBRData>, specularStrength: f32, specularColorTint: vec3f) {
  data.f0 = mix(
    min(
      vec3f(pow((data.ior - OUTSIDE_IOR) / (data.ior + OUTSIDE_IOR), 2.0)) * specularColorTint,
      vec3f(1.0)
    ) * specularStrength,
    data.baseColor,
    data.metallic
  );
  data.f90 = mix(vec3f(specularStrength), vec3f(1.0), data.metallic);
}
`;

/**
 * Specular from factors only.
 *
 * @private
 */
const getSpecular = /* wgsl */ `
fn getSpecular(data: ptr<function, PBRData>, specular: f32, specularColor: vec3f) {
  applySpecular(data, specular, specularColor);
}
`;

/**
 * Specular with `specularTex` only (no `specularColorTex`).
 *
 * The strength is sampled from its alpha channel, the color stays the raw
 * factor. Its RGB channels are unused: a pre-ratification draft of the
 * extension stored specular color there, and sampling them tints f0 with data
 * the final spec reserves for `specularColorTex`.
 *
 * @private
 */
const getSpecularStrengthTextured = /* wgsl */ `
fn getSpecularStrengthTextured(
  data: ptr<function, PBRData>,
  specular: f32,
  specularColor: vec3f,
  specularTex: texture_2d<f32>,
  specularTexSampler: sampler,
  specularTexCoordIndex: i32,
  specularTexCoordTransform: mat3x3f
) {
  let texCoordSpecular = getTextureCoordinatesTransformed(*data, specularTexCoordIndex, specularTexCoordTransform);
  applySpecular(data, specular * textureSample(specularTex, specularTexSampler, texCoordSpecular).w, specularColor);
}
`;

/**
 * Specular with `specularColorTex` only (no `specularTex`).
 *
 * The color factor is tinted by the texture's RGB, the strength stays the raw
 * factor.
 *
 * @private
 */
const getSpecularColorTextured = /* wgsl */ `
fn getSpecularColorTextured(
  data: ptr<function, PBRData>,
  specular: f32,
  specularColor: vec3f,
  specularColorTex: texture_2d<f32>,
  specularColorTexSampler: sampler,
  specularColorTexCoordIndex: i32,
  specularColorTexCoordTransform: mat3x3f
) {
  let texCoordSpecularColor = getTextureCoordinatesTransformed(*data, specularColorTexCoordIndex, specularColorTexCoordTransform);
  applySpecular(data, specular, specularColor * textureSample(specularColorTex, specularColorTexSampler, texCoordSpecularColor).xyz);
}
`;

/**
 * Specular with both `specularTex` and `specularColorTex`.
 *
 * @private
 */
const getSpecularTextured = /* wgsl */ `
fn getSpecularTextured(
  data: ptr<function, PBRData>,
  specular: f32,
  specularColor: vec3f,
  specularTex: texture_2d<f32>,
  specularTexSampler: sampler,
  specularTexCoordIndex: i32,
  specularTexCoordTransform: mat3x3f,
  specularColorTex: texture_2d<f32>,
  specularColorTexSampler: sampler,
  specularColorTexCoordIndex: i32,
  specularColorTexCoordTransform: mat3x3f
) {
  let texCoordSpecular = getTextureCoordinatesTransformed(*data, specularTexCoordIndex, specularTexCoordTransform);
  let specularStrength = specular * textureSample(specularTex, specularTexSampler, texCoordSpecular).w;

  let texCoordSpecularColor = getTextureCoordinatesTransformed(*data, specularColorTexCoordIndex, specularColorTexCoordTransform);
  let tintedSpecularColor = specularColor * textureSample(specularColorTex, specularColorTexSampler, texCoordSpecularColor).xyz;

  applySpecular(data, specularStrength, tintedSpecularColor);
}
`;

/**
 * Specular
 *
 * `specularColor` is expected linear, `specularColorTex` as an `*-srgb` texture
 * (linear when sampled) and `specularTex` linear, with the strength in A.
 *
 * Pass `texCoordTransform` as the identity matrix when no texture coordinate
 * transform is in use for a given texture slot.
 *
 * Requires `textureCoordinates`.
 *
 * @type {string}
 * @alias module:shaders.specular
 */
export default /* wgsl */ `
${OUTSIDE_IOR}
${getIor}
${getSpecularFromIor}
${applySpecular}
${getSpecular}
${getSpecularStrengthTextured}
${getSpecularColorTextured}
${getSpecularTextured}
`;
