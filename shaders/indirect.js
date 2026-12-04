/**
 * Prefiltered specular radiance from the native cubemap.
 *
 * Perceptual roughness maps linearly to lod because each mip was prefiltered at
 * `roughness = mip / (numMipLevels - 1)`; trilinear filtering interpolates
 * between levels.
 *
 * @private
 */
const getPrefilteredReflection = /* wgsl */ `
fn getPrefilteredReflection(
  reflected: vec3f,
  roughness: f32,
  prefilteredMap: texture_cube<f32>,
  prefilteredMapSampler: sampler,
  numMipLevels: f32
) -> vec3f {
  let lod = roughness * (numMipLevels - 1.0);
  return textureSampleLevel(prefilteredMap, prefilteredMapSampler, reflected, lod).rgb;
}
`;

/**
 * Diffuse irradiance reconstructed from L2 SH.
 *
 * The coefficients already fold in the cosine-lobe convolution and 1/π (see
 * pex-renderer's reflection probe shader), so it returns diffuse radiance
 * directly. Basis/index order must match the projection.
 *
 * @private
 */
const shIrradiance = /* wgsl */ `
fn shIrradiance(sh: array<vec4f, 9>, n: vec3f) -> vec3f {
  let b = array<f32, 9>(
    0.282095,
    0.488603 * n.y,
    0.488603 * n.z,
    0.488603 * n.x,
    1.092548 * n.x * n.y,
    1.092548 * n.y * n.z,
    0.315392 * (3.0 * n.z * n.z - 1.0),
    1.092548 * n.x * n.z,
    0.546274 * (n.x * n.x - n.y * n.y)
  );
  var result = vec3f(0.0);
  for (var k = 0; k < 9; k++) { result += sh[k].rgb * b[k]; }
  return max(result, vec3f(0.0));
}
`;

/**
 * Clearcoat image based lighting.
 *
 * https://google.github.io/filament/Filament.md.html#lighting/imagebasedlights/clearcoat
 *
 * `clearcoatNoV` is a Fresnel term between two true-world-space vectors, so it
 * stays unrotated; only the environment sample direction is rotated.
 *
 * @private
 */
const evaluateClearcoatIBL = /* wgsl */ `
fn evaluateClearcoatIBL(
  data: PBRData,
  ao: f32,
  rotation: mat3x3f,
  Fd: ptr<function, vec3f>,
  Fr: ptr<function, vec3f>,
  prefilteredMap: texture_cube<f32>,
  prefilteredMapSampler: sampler,
  numMipLevels: f32
) {
  var clearcoatNoV = data.NdotV;
  var clearcoatR = rotation * data.reflectionWorld;
  if (USE_NORMAL_TEXTURE || USE_CLEARCOAT_NORMAL_TEXTURE) {
    clearcoatNoV = abs(dot(data.clearcoatNormal, data.viewWorld)) + FLT_EPS;
    clearcoatR = rotation * reflect(-data.viewWorld, data.clearcoatNormal);
  }
  let Fc = F_SchlickClearcoat(clearcoatNoV) * data.clearcoat;
  let attenuation = 1.0 - Fc;
  // https://github.com/google/filament/commit/6a8e6d45b5c57280898ad064426bc197978e71c5
  // *Fr *= (attenuation * attenuation);
  *Fr *= attenuation;
  *Fr += getPrefilteredReflection(clearcoatR, data.clearcoatRoughness, prefilteredMap, prefilteredMapSampler, numMipLevels) * (ao * Fc);
  *Fd *= attenuation;
}
`;

/**
 * Sheen DFG.
 *
 * Rather than using up a precious sampler to store the LUT of our integral, we
 * instead fit a curve to the data, which is piecewise separated by a sheen
 * roughness of 0.25.
 * https://drive.google.com/file/d/1T0D1VSyR4AllqIJTQAraEIzjlb5h4FKH/view?usp=sharing
 *
 * @private
 */
const IBLSheenBRDF = /* wgsl */ `
fn IBLSheenBRDF(roughness: f32, linearRoughness: f32, NdotV: f32) -> f32 {
  let a = select(-8.48 * linearRoughness + 14.3 * roughness - 9.95, -339.2 * linearRoughness + 161.4 * roughness - 25.9, roughness < 0.25);
  let b = select(1.97 * linearRoughness - 3.27 * roughness + 0.72, 44.0 * linearRoughness - 23.7 * roughness + 3.26, roughness < 0.25);
  let DG = exp(a * NdotV + b) + select(0.1 * (roughness - 0.25), 0.0, roughness < 0.25);
  return saturateF32(DG * (1.0 / PI));
}
`;

/**
 * Sheen image based lighting.
 *
 * https://github.com/google/filament/blob/21ea99a1d934e37d876f15bed5b025ed181bc08f/shaders/src/light_indirect.fs#L394
 *
 * @private
 */
const evaluateSheenIBL = /* wgsl */ `
fn evaluateSheenIBL(
  data: ptr<function, PBRData>,
  ao: f32,
  rotation: mat3x3f,
  Fd: ptr<function, vec3f>,
  Fr: ptr<function, vec3f>,
  prefilteredMap: texture_cube<f32>,
  prefilteredMapSampler: sampler,
  numMipLevels: f32
) {
  // Albedo scaling of the base layer before we layer sheen on top
  *Fd *= data.sheenAlbedoScaling;
  *Fr *= data.sheenAlbedoScaling;

  var reflectance = data.sheenColor * IBLSheenBRDF(data.sheenRoughness, data.sheenLinearRoughness, data.NdotV);
  reflectance *= ao;
  *Fr += reflectance * getPrefilteredReflection(rotation * data.reflectionWorld, data.sheenRoughness, prefilteredMap, prefilteredMapSampler, numMipLevels);
}
`;

/**
 * Transmission sample from the captured framebuffer.
 *
 * Blur width, as a tangent seen from the camera:
 *
 * - The GGX normal lobe is a spherical Gaussian of width `alpha / sqrt(2)`.
 * - Refraction deflects a ray by `ior - 1` times the facet tilt, entering a rough
 *   face and leaving a flat one (Snell's law, small angles). A thin wall is two
 *   uncorrelated rough faces, a prism of their tilt difference: `sqrt(2)`
 *   wider.
 * - The spread opens inside the surface, not at the camera, so seen from the
 *   camera it scales by `k`, the distance behind the cone's apex over the
 *   background's clip w.
 *
 * The capture is a Gaussian pyramid: each level adds a `sigma0` blur at half
 * the previous rate, and variances add, so level N is level 0 blurred by
 * `sigma0 * sqrt((4^N - 1) / 3)` texels.
 *
 * Its alpha holds device depth (`1 - depth` when orthographic), which `k` is
 * affine in, so a level's alpha gives the mean `k` over that level's footprint.
 * One `k` per pixel from a single depth sample jumps at depth edges, and a
 * small highlight crossing one blinks. The footprint depends on `k`: one step
 * from the widest footprint estimates it.
 *
 * `blurScale`: lobe width in texels per unit `alpha`, in units of `sigma0`.
 *
 * `uv` flips y: `fragCoord` comes from `ndc * 0.5 + 0.5` (bottom-origin), the
 * capture is top-origin (written by fragment position).
 *
 * Reference Implementations:
 *
 * - Lobe width, Filament `prepareMipmapSSR`, which measures the angle from the
 *   camera:
 *   https://github.com/google/filament/blob/main/filament/src/PostProcessManager.cpp
 * - Cone footprint growing with distance from its apex: Amanatides, "Ray Tracing
 *   with Cones", SIGGRAPH 1984.
 * - Thin wall as back-to-back rough faces:
 *   https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Khronos/KHR_materials_transmission
 * - https://github.com/KhronosGroup/glTF-Sample-Viewer/blob/6bc1df9c334288fb0d91d2febfddf97ac5dfd045/source/Renderer/shaders/ibl.glsl#L78
 *
 * @private
 */
const getTransmissionSample = /* wgsl */ `
fn getTransmissionLod(sigma: f32) -> f32 {
  return 0.5 * log2(1.0 + 3.0 * sigma * sigma);
}

fn getTransmissionDistanceScale(
  fragCoord: vec2f,
  maxSigma: f32,
  apexDepth: f32,
  captureTexture: texture_2d<f32>,
  captureTextureSampler: sampler,
  projectionMatrix: mat4x4f
) -> f32 {
  let uv = vec2f(fragCoord.x, 1.0 - fragCoord.y);
  let P = projectionMatrix;

  // k = (d - apexDepth) / w at device depth z, with view depth d and clip w
  // solved from z = clip z / clip w, as k0 + k1 * z. Perspective gives
  // 1 - apexDepth / d, orthographic d - apexDepth.
  let determinant = P[2][2] * P[3][3] - P[2][3] * P[3][2];
  var k0 = (P[3][2] - apexDepth * P[2][2]) / determinant;
  var k1 = (apexDepth * P[2][3] - P[3][3]) / determinant;
  // Orthographic captures store 1 - z, for precision.
  if (P[2][3] == 0.0) {
    k0 += k1;
    k1 = -k1;
  }

  let estimatedDepth = textureSampleLevel(captureTexture, captureTextureSampler, uv, getTransmissionLod(maxSigma)).a;
  // Clamped after averaging. Above 1 is orthographic, which has no angle for
  // the spread to open over: capped at a distant background's blur.
  let estimatedK = saturate(k0 + k1 * estimatedDepth);
  let depth = textureSampleLevel(captureTexture, captureTextureSampler, uv, getTransmissionLod(maxSigma * estimatedK)).a;
  return saturate(k0 + k1 * depth);
}

fn getTransmissionSample(
  fragCoord: vec2f,
  roughness: f32,
  ior: f32,
  distanceScale: f32,
  captureTexture: texture_2d<f32>,
  captureTextureSampler: sampler,
  blurScale: f32
) -> vec3f {
  let sigma = abs(ior - 1.0) * roughness * roughness * distanceScale * blurScale;
  let framebufferLod = getTransmissionLod(sigma);
  let uv = vec2f(fragCoord.x, 1.0 - fragCoord.y);
  return textureBicubic(captureTexture, captureTextureSampler, uv, framebufferLod).xyz;
}
`;

/**
 * Volume refraction of the captured framebuffer, with optional dispersion.
 *
 * `Fr` is the single-scattering specular reflectance: transmitted light is what
 * the first interface doesn't reflect.
 *
 * @private
 */
const getIBLVolumeRefraction = /* wgsl */ `
fn getIBLVolumeRefraction(
  data: ptr<function, PBRData>,
  Fr: vec3f,
  captureTexture: texture_2d<f32>,
  captureTextureSampler: sampler,
  captureBlurSigma: f32,
  viewportSize: vec2f,
  modelMatrix: mat4x4f,
  projectionMatrix: mat4x4f,
  viewMatrix: mat4x4f
) -> vec3f {
  var transmittedLight: vec3f;
  var transmissionRayLength: f32;

  // A texel spans 2 / (P[1][1] * height) at unit clip w, so the blur is the
  // same angle at any resolution.
  let blurScale = select(sqrt(2.0), 1.0, USE_VOLUME) * abs(projectionMatrix[1][1]) * viewportSize.y / (2.0 * sqrt(2.0) * captureBlurSigma);

  // Distance scale from the base ior's ray, shared by every dispersion channel:
  // they read nearly the same footprint.
  let baseRayExit = data.positionWorld + getVolumeTransmissionRay(data.normalWorld, data.viewWorld, data.thickness, data.ior, modelMatrix);
  let baseNdcPos = projectionMatrix * viewMatrix * vec4f(baseRayExit, 1.0);
  let baseRefractionCoords = (baseNdcPos.xy / baseNdcPos.w + 1.0) / 2.0;
  // Inside the medium the spread grows by 1 - 1 / ior of the ior - 1 outside:
  // the same footprint as a cone from an apex that far into the volume.
  let surfaceDepth = -(viewMatrix * vec4f(data.positionWorld, 1.0)).z;
  let exitDepth = -(viewMatrix * vec4f(baseRayExit, 1.0)).z;
  let apexDepth = mix(surfaceDepth, exitDepth, 1.0 - 1.0 / data.ior);
  let maxSigma = abs(data.ior - 1.0) * data.refractionRoughness * data.refractionRoughness * blurScale;
  let distanceScale = getTransmissionDistanceScale(baseRefractionCoords, maxSigma, apexDepth, captureTexture, captureTextureSampler, projectionMatrix);

  if (USE_DISPERSION) {
    // Dispersion will spread out the ior values for each r,g,b channel
    let halfSpread = (data.ior - 1.0) * 0.025 * data.dispersion;
    let iors = vec3f(data.ior - halfSpread, data.ior, data.ior + halfSpread);

    for (var i = 0; i < 3; i++) {
      let transmissionRay = getVolumeTransmissionRay(data.normalWorld, data.viewWorld, data.thickness, iors[i], modelMatrix);
      // TODO: taking length of blue ray, ideally we would take the length of the green ray. For now overwriting seems ok
      transmissionRayLength = length(transmissionRay);
      let refractedRayExit = data.positionWorld + transmissionRay;

      // Project refracted vector on the framebuffer, while mapping to normalized device coordinates.
      let ndcPos = projectionMatrix * viewMatrix * vec4f(refractedRayExit, 1.0);
      var refractionCoords = ndcPos.xy / ndcPos.w;
      refractionCoords += 1.0;
      refractionCoords /= 2.0;

      // Sample framebuffer to get pixel the refracted ray hits for this color channel.
      transmittedLight[i] = getTransmissionSample(refractionCoords, data.refractionRoughness, iors[i], distanceScale, captureTexture, captureTextureSampler, blurScale)[i];
    }
  } else {
    let transmissionRay = getVolumeTransmissionRay(data.normalWorld, data.viewWorld, data.thickness, data.ior, modelMatrix);
    transmissionRayLength = length(transmissionRay);
    let refractedRayExit = data.positionWorld + transmissionRay;

    // Project refracted vector on the framebuffer, while mapping to normalized device coordinates.
    let ndcPos = projectionMatrix * viewMatrix * vec4f(refractedRayExit, 1.0);
    var refractionCoords = ndcPos.xy / ndcPos.w;
    refractionCoords += 1.0;
    refractionCoords /= 2.0;

    // Sample framebuffer to get pixel the refracted ray hits.
    transmittedLight = getTransmissionSample(refractionCoords, data.refractionRoughness, data.ior, distanceScale, captureTexture, captureTextureSampler, blurScale);
  }

  let attenuatedColor = applyVolumeAttenuation(transmittedLight.xyz, transmissionRayLength, data.attenuationColor, data.attenuationDistance);

  return (1.0 - Fr) * attenuatedColor * data.diffuseColor;
}
`;

/**
 * Refraction through the surface.
 *
 * Decoupled from the reflection probe so it runs whether or not a probe is
 * present. The single-scattering specular reflectance (Fdez-Agüera `FssEss`) is
 * read from `data` rather than taken from the probe's accumulated indirect
 * specular, so the energy split holds either way.
 *
 * @private
 */
const EvaluateTransmission = /* wgsl */ `
fn EvaluateTransmission(
  data: ptr<function, PBRData>,
  captureTexture: texture_2d<f32>,
  captureTextureSampler: sampler,
  captureBlurSigma: f32,
  viewportSize: vec2f,
  modelMatrix: mat4x4f,
  projectionMatrix: mat4x4f,
  viewMatrix: mat4x4f
) {
  var Ft = getIBLVolumeRefraction(data, data.FssEss, captureTexture, captureTextureSampler, captureBlurSigma, viewportSize, modelMatrix, projectionMatrix, viewMatrix);
  Ft *= data.transmission;
  // Scale the accumulated indirect diffuse (probe + none) by the opaque fraction.
  data.indirectDiffuse *= (1.0 - data.transmission);
  data.transmitted += Ft;
}
`;

/**
 * Light probe image based lighting.
 *
 * `rotation` orients world-space directions into the probe's baked (unrotated)
 * reference frame (see pex-renderer's `getEnvironmentRotation`). Applied only
 * at each environment sample site, so `data.normalWorld`/`reflectionWorld`/
 * `viewWorld` stay true world space for every caller.
 *
 * Multiple-scattering microfacet IBL (Fdez-Agüera 2019): the single- and
 * multiple-scattering terms are derived from the same DFG (`data.dfg`), so
 * rough surfaces recover the energy a single-scatter split-sum would lose.
 * https://www.jcgt.org/published/0008/01/03/paper.pdf
 *
 * `diffuseIrradiance` comes from the bent normal, the average unoccluded
 * direction, so a surface in a crevice gathers from where light reaches it
 * rather than from where it happens to point. Equal to the surface normal when
 * nothing computed one.
 *
 * `specularOcclusion` is derived from the diffuse visibility (see
 * `ambientOcclusion.specular`). A no-op where nothing is occluded.
 *
 * `Fr` is single-scattering only: the multiple-scattering energy (`FmsEms`) is
 * carried by the irradiance term, per the paper's composition (`FssEss *
 * radiance + (FmsEms + kD) * irradiance`). Adding it to `Fr` too returns more
 * energy than the surface received: a furnace test on a metal with f0 = 1 reads
 * 1.55 at roughness 1 instead of 1.0.
 *
 * @private
 */
const EvaluateLightProbe = /* wgsl */ `
fn EvaluateLightProbe(
  data: ptr<function, PBRData>,
  ao: f32,
  rotation: mat3x3f,
  intensity: f32,
  prefilteredMap: texture_cube<f32>,
  prefilteredMapSampler: sampler,
  numMipLevels: f32,
  sh: array<vec4f, 9>
) {
  let FssEss = data.FssEss;
  let Ems = 1.0 - (data.dfg.x + data.dfg.y);
  let Favg = data.f0 + (1.0 - data.f0) / 21.0;
  let FmsEms = Ems * FssEss * Favg / (1.0 - Favg * Ems);
  // Energy left for the diffuse lobe after single + multiple specular scattering.
  let kD = data.diffuseColor * (1.0 - FssEss + FmsEms);

  // diffuse layer
  let rotatedNormalWorld = rotation * data.normalWorld;
  let diffuseIrradiance = shIrradiance(sh, rotation * data.bentNormalWorld);
  var Fd = (FmsEms + kD) * diffuseIrradiance * ao;

  if (USE_DIFFUSE_TRANSMISSION) {
    var diffuseTransmissionIBL = shIrradiance(sh, -rotatedNormalWorld) * data.diffuseTransmissionColor;
    if (USE_VOLUME) {
      diffuseTransmissionIBL = applyVolumeAttenuation(diffuseTransmissionIBL, data.diffuseTransmissionThickness, data.attenuationColor, data.attenuationDistance);
    }
    Fd = mix(Fd, diffuseTransmissionIBL, data.diffuseTransmission);
  }

  let prefilteredRadiance = getPrefilteredReflection(rotation * data.reflectionWorld, data.roughness, prefilteredMap, prefilteredMapSampler, numMipLevels);

  let specularOcclusion = specularAO(data.NdotV, ao, data.linearRoughness);

  var Fr = FssEss * prefilteredRadiance * specularOcclusion;

  // extra ambient occlusion term for the base and subsurface layers
  multiBounceAO(ao, data.diffuseColor, &Fd);
  multiBounceSpecularAO(specularOcclusion, data.f0, &Fr);

  if (USE_SHEEN) {
    evaluateSheenIBL(data, ao, rotation, &Fd, &Fr, prefilteredMap, prefilteredMapSampler, numMipLevels);
  }

  if (USE_CLEARCOAT) {
    evaluateClearcoatIBL(*data, ao, rotation, &Fd, &Fr, prefilteredMap, prefilteredMapSampler, numMipLevels);
  }

  data.indirectDiffuse += Fd * intensity;
  data.indirectSpecular += Fr * intensity;
}
`;

/**
 * Indirect lighting
 *
 * Requires `brdf`, `math.PI`, `math.saturate`, `transmission`,
 * `ambientOcclusion.multiBounce` and `ambientOcclusion.specular`. Overrides
 * `USE_CLEARCOAT`, `USE_NORMAL_TEXTURE`, `USE_CLEARCOAT_NORMAL_TEXTURE`,
 * `USE_SHEEN`, `USE_DISPERSION`, `USE_DIFFUSE_TRANSMISSION` and `USE_VOLUME`.
 *
 * @type {string}
 * @alias module:shaders.indirect
 */
export default /* wgsl */ `
${getPrefilteredReflection}
${shIrradiance}
${evaluateClearcoatIBL}
${IBLSheenBRDF}
${evaluateSheenIBL}
${getTransmissionSample}
${getIBLVolumeRefraction}
${EvaluateTransmission}
${EvaluateLightProbe}
`;
