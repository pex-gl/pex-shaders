/**
 * Gaussian blur
 *
 * One separable pass: run it along x, then along y.
 *
 * Each bilinear tap reads two adjacent texels at their weight-centred offset,
 * so a radius of `r` texels costs `r + 1` fetches instead of `2r + 1`. Weights
 * are computed per tap rather than tabulated, so `sigma` and `radius` are plain
 * uniforms.
 *
 * Pairs are formed from the texel at or left of `uv`, not around it: when the
 * output is smaller than `tex`, `uv` falls between texels, and fixed pair
 * offsets then land each tap at the wrong fraction and comb the kernel.
 *
 * Texels outside `tex` get no weight, rather than repeating the edge as a
 * clamped sampler would: once the kernel is wider than the texture, clamping
 * makes the edge dominate, and the result drifts from the mean.
 *
 * Reference Implementations:
 *
 * - https://www.rastergrid.com/blog/2010/09/efficient-gaussian-blur-with-linear-sampling/
 * - Knutsson and Westin, "Normalized and Differential Convolution", 1993.
 *
 * - `direction`: one texel of `tex` along the blur axis, in UV.
 * - `radius`: texels either side. `3 * sigma` keeps 99.7% of the weight.
 * - `premultiply`: weight colour by alpha before it is summed. Colour then
 *   doesn't bleed out of transparent texels: un-premultiply once, after the
 *   last pass.
 *
 * @type {string}
 * @alias module:shaders.blurGaussian
 */
export default /* wgsl */ `
fn gaussianBlurTap(tex: texture_2d<f32>, texSampler: sampler, uv: vec2f, premultiply: bool) -> vec4f {
  let color = textureSampleLevel(tex, texSampler, uv, 0.0);
  return select(color, vec4f(color.rgb * color.a, color.a), premultiply);
}

fn gaussianBlur(
  tex: texture_2d<f32>,
  texSampler: sampler,
  uv: vec2f,
  direction: vec2f,
  sigma: f32,
  radius: f32,
  premultiply: bool
) -> vec4f {
  let falloff = -0.5 / (sigma * sigma);

  let texelCount = inverseSqrt(dot(direction, direction));
  let position = dot(uv, direction) * texelCount * texelCount;
  // Distance from the texel centre at or left of uv, in texels along the axis.
  let phase = fract(position - 0.5);

  var color = vec4f(0.0);
  var weightSum = 0.0;

  for (var i = -radius; i <= radius; i += 2.0) {
    let x0 = i - phase;
    let x1 = x0 + 1.0;
    let center0 = position + x0;
    let center1 = position + x1;
    let w0 = select(0.0, exp(x0 * x0 * falloff), center0 > 0.0 && center0 < texelCount);
    let w1 = select(0.0, exp(x1 * x1 * falloff), center1 > 0.0 && center1 < texelCount);
    let weight = w0 + w1;
    // Both are zero past a few sigma or outside the texture.
    let offset = x0 + w1 / max(weight, 1e-30);

    color += gaussianBlurTap(tex, texSampler, uv + direction * offset, premultiply) * weight;
    weightSum += weight;
  }

  return color / weightSum;
}
`;
