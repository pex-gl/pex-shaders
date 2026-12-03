import { PCF, PCFCube } from "./pcf.js";
import { PCSSCommon, PCSS, PCSSCube } from "./pcss.js";

/**
 * Shadowing
 *
 * Depth textures sampled with a comparison sampler (2D) for hardware PCF, or a
 * regular sampler (cube, manual compare). Slope-scaled depth bias is applied by
 * the shadow pass rasterizer, not here. Includes PCF and PCSS.
 *
 * `compare` is the receiver's clip-space [0, 1] depth in the light projection
 * for `getShadow`, and its normalized radial distance for `getPunctualShadow`.
 * Outside the shadow frustum (uv or `compare` beyond [0, 1]) there is no
 * occluder information: both treat the receiver as lit.
 *
 * `normalOffsetBias` shifts the shadow lookup off the receiver along its world
 * normal by a few shadow texels before projecting into the light.
 * `texelWorldSize` is one shadow texel in world units at the receiver. Needing
 * no screen-space derivatives, it stays valid where the _camera_ grazes the
 * receiver, which is where the receiver-plane bias degenerates and acne
 * appears. The offset grows as the _light_ direction gets tangent, as there's a
 * larger depth slope to hide.
 *
 * Requires `depthRead`, `math.TWO_PI` and `noise.interleavedGradient`.
 *
 * @type {string}
 * @alias module:shaders.shadowing
 */
export default /* wgsl */ `
${PCSSCommon}

override SHADOW_QUALITY: i32 = 3;
override SHADOW_NORMAL_OFFSET: f32 = 2.0;

fn normalOffsetBias(positionWorld: vec3f, normalWorld: vec3f, NdotL: f32, texelWorldSize: f32) -> vec3f {
  let slope = clamp(1.0 - NdotL, 0.0, 1.0);
  return positionWorld + normalWorld * (texelWorldSize * SHADOW_NORMAL_OFFSET * (1.0 + slope));
}

${PCF}
${PCSS}

fn getShadow(
  depths: texture_depth_2d_array,
  depthSampler: sampler_comparison,
  layer: u32,
  size: vec2f,
  uv: vec2f,
  compare: f32,
  near: f32,
  far: f32,
  radiusUV: vec2f,
  dzDuv: vec2f,
  ortho: bool,
  fragCoord: vec2f
) -> f32 {
  var result = 1.0;
  if (SHADOW_QUALITY == 1 || SHADOW_QUALITY == 2) {
    result = texture2DCompare(depths, depthSampler, layer, uv, compare);
  } else if (SHADOW_QUALITY == 3) {
    result = PCF3x3(depths, depthSampler, layer, size, uv, compare);
  } else if (SHADOW_QUALITY == 4) {
    result = PCF5x5(depths, depthSampler, layer, size, uv, compare);
  } else if (SHADOW_QUALITY == 5) {
    result = PCSS(depths, depthSampler, layer, size, uv, compare, near, far, radiusUV, dzDuv, ortho, fragCoord);
  }

  let inBounds =
    uv.x >= 0.0 && uv.y >= 0.0 && uv.x <= 1.0 && uv.y <= 1.0 &&
    compare >= 0.0 && compare <= 1.0;
  return select(1.0, result, inBounds);
}

${PCFCube}
${PCSSCube}

fn getPunctualShadow(
  depths: texture_depth_cube_array,
  depthSampler: sampler,
  layer: u32,
  size: vec2f,
  direction: vec3f,
  compare: f32,
  radius: f32,
  far: f32,
  fragCoord: vec2f
) -> f32 {
  if (SHADOW_QUALITY == 0 || compare >= 1.0) {
    return 1.0;
  }
  if (SHADOW_QUALITY == 1 || SHADOW_QUALITY == 2) {
    return textureCubeCompare(depths, depthSampler, layer, direction, compare);
  }
  if (SHADOW_QUALITY == 3 || SHADOW_QUALITY == 4) {
    return PCFCube(depths, depthSampler, layer, size, direction, compare);
  }
  if (SHADOW_QUALITY == 5) {
    return PCSSCube(depths, depthSampler, layer, direction, compare, radius, far, fragCoord);
  }
  return 1.0;
}
`;
