/**
 * Specular anti-aliasing
 *
 * Widens roughness by the normal's variance across the pixel, so highlights
 * narrower than a pixel stop flickering.
 *
 * Reference Implementations:
 *
 * - Kaplanyan, Hill, Patney and Lefohn, "Filtering Distributions of Normals for
 *   Shading Antialiasing", HPG 2016.
 * - Tokuyoshi and Kaplanyan, "Improved Geometric Specular Antialiasing", I3D
 *   2019.
 * - https://github.com/google/filament/blob/main/shaders/src/surface_lighting.fs
 *
 * @type {string}
 * @alias module:shaders.specularAntiAliasing
 */
export default /* wgsl */ `
fn computeKernelRoughness(worldNormal: vec3f, variance: f32, threshold: f32) -> f32 {
  let du = dpdx(worldNormal);
  let dv = dpdy(worldNormal);
  return min(2.0 * variance * (dot(du, du) + dot(dv, dv)), threshold);
}

fn normalFiltering(kernelRoughness: f32, perceptualRoughness: f32) -> f32 {
  let roughness = perceptualRoughness * perceptualRoughness;
  return sqrt(sqrt(saturate(roughness * roughness + kernelRoughness)));
}
`;
