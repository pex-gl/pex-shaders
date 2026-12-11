/**
 * Blend modes
 *
 * Separable blend modes of a `source` colour over a `backdrop`, per channel.
 *
 * Values are taken as given: the caller picks the space. Normal, add, subtract,
 * multiply, lighten, darken and difference work on linear light at any range;
 * screen, overlay, soft light and hard light are defined on 0–1 values, so they
 * expect display-encoded ones. Above 1, they stay continuous and keep
 * highlights: screen falls back to `max`, which hard light inherits, and
 * overlay and soft light keep the backdrop.
 *
 * Reference Implementation: https://www.w3.org/TR/compositing-1/#blending
 *
 * - `blendSubtract`: clamped at zero.
 * - `blendSoftLight`: the W3C formula, not Photoshop's.
 *
 * @type {string}
 * @alias module:shaders.blend
 */
export default /* wgsl */ `
fn blendNormal(backdrop: vec3f, source: vec3f) -> vec3f {
  return source;
}

fn blendAdd(backdrop: vec3f, source: vec3f) -> vec3f {
  return backdrop + source;
}

fn blendSubtract(backdrop: vec3f, source: vec3f) -> vec3f {
  return max(backdrop - source, vec3f(0.0));
}

fn blendMultiply(backdrop: vec3f, source: vec3f) -> vec3f {
  return backdrop * source;
}

fn blendScreen(backdrop: vec3f, source: vec3f) -> vec3f {
  return select(
    max(backdrop, source),
    1.0 - (1.0 - backdrop) * (1.0 - source),
    (backdrop <= vec3f(1.0)) & (source <= vec3f(1.0))
  );
}

fn blendHardLight(backdrop: vec3f, source: vec3f) -> vec3f {
  return select(
    blendScreen(backdrop, 2.0 * source - 1.0),
    blendMultiply(backdrop, 2.0 * source),
    source <= vec3f(0.5)
  );
}

fn blendOverlay(backdrop: vec3f, source: vec3f) -> vec3f {
  return select(
    blendHardLight(source, backdrop),
    backdrop,
    backdrop > vec3f(1.0)
  );
}

fn blendSoftLight(backdrop: vec3f, source: vec3f) -> vec3f {
  let d = select(
    sqrt(backdrop),
    ((16.0 * backdrop - 12.0) * backdrop + 4.0) * backdrop,
    backdrop <= vec3f(0.25)
  );
  let blended = select(
    backdrop + (2.0 * source - 1.0) * (d - backdrop),
    backdrop - (1.0 - 2.0 * source) * backdrop * (1.0 - backdrop),
    source <= vec3f(0.5)
  );
  return select(blended, backdrop, backdrop > vec3f(1.0));
}

fn blendLighten(backdrop: vec3f, source: vec3f) -> vec3f {
  return max(backdrop, source);
}

fn blendDarken(backdrop: vec3f, source: vec3f) -> vec3f {
  return min(backdrop, source);
}

fn blendDifference(backdrop: vec3f, source: vec3f) -> vec3f {
  return abs(backdrop - source);
}
`;
