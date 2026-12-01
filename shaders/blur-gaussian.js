/**
 * Gaussian blur
 *
 * One separable pass: run it along x, then along y.
 *
 * Each bilinear tap reads two texels at their weight-centred offset, so a
 * radius of `r` texels costs `r + 1` fetches instead of `2r + 1`. Weights are
 * computed per tap rather than tabulated, so `sigma` and `radius` are plain
 * uniforms.
 *
 * Reference Implementation:
 * https://www.rastergrid.com/blog/2010/09/efficient-gaussian-blur-with-linear-sampling/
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
  var color = gaussianBlurTap(tex, texSampler, uv, premultiply);
  var weightSum = 1.0;

  for (var i = 1.0; i <= radius; i += 2.0) {
    let w1 = exp(i * i * falloff);
    let w2 = exp((i + 1.0) * (i + 1.0) * falloff);
    let weight = w1 + w2;
    let offset = direction * (i * w1 + (i + 1.0) * w2) / weight;

    color += (
      gaussianBlurTap(tex, texSampler, uv + offset, premultiply) +
      gaussianBlurTap(tex, texSampler, uv - offset, premultiply)
    ) * weight;
    weightSum += 2.0 * weight;
  }

  return color / weightSum;
}
`;
