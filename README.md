# pex-shaders

[![npm version](https://img.shields.io/npm/v/pex-shaders)](https://www.npmjs.com/package/pex-shaders)
[![stability-stable](https://img.shields.io/badge/stability-stable-green.svg)](https://www.npmjs.com/package/pex-shaders)
[![npm minzipped size](https://img.shields.io/bundlephobia/minzip/pex-shaders)](https://bundlephobia.com/package/pex-shaders)
[![dependencies](https://img.shields.io/librariesio/release/npm/pex-shaders)](https://github.com/pex-gl/pex-shaders/blob/main/package.json)
[![types](https://img.shields.io/npm/types/pex-shaders)](https://github.com/microsoft/TypeScript)
[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-fa6673.svg)](https://conventionalcommits.org)
[![styled with prettier](https://img.shields.io/badge/styled_with-Prettier-f8bc45.svg?logo=prettier)](https://github.com/prettier/prettier)
[![linted with eslint](https://img.shields.io/badge/linted_with-ES_Lint-4B32C3.svg?logo=eslint)](https://github.com/eslint/eslint)
[![license](https://img.shields.io/github/license/pex-gl/pex-shaders)](https://github.com/pex-gl/pex-shaders/blob/main/LICENSE.md)

Shader library and manipulation for [PEX](https://pex.gl).

![](https://raw.githubusercontent.com/pex-gl/pex-shaders/main/screenshot.gif)

## Installation

```bash
npm install pex-shaders
```

## Usage

```js
import { shaders, toneMap } from "pex-shaders";

const code = /* wgsl */ `
${toneMap.AGX}
${shaders.encodeDecode}
${shaders.vignette}

@group(0) @binding(0) var uTexture: texture_2d<f32>;
@group(0) @binding(1) var uSampler: sampler;

@fragment
fn fragmentMain(@location(0) uv: vec2f) -> @location(0) vec4f {
  var color = textureSample(uTexture, uSampler, uv).rgb;
  color = agx(color);
  color = vignette(color, uv, 0.8, 0.5);
  return encode(vec4f(color, 1.0), SRGB);
}
`;

const module = device.createShaderModule({ code });
```

## API

- Shaders are WGSL source strings to concatenate into a shader module. Namespaces (`gtao`, `depthOfField`, `smaa`…) group the parts of a multi-pass technique: include only the ones a pass needs.
- Shaders declare no bindings: textures and samplers are function parameters, so the composing shader owns its bind group layout.
- Dependencies are not included: each shader lists what it requires (eg. "Requires `depthRead`"). Include each one once, as WGSL rejects duplicate declarations.
- Feature flags and quality settings are `override` constants with defaults (eg. `SHADOW_QUALITY`, `FXAA_EDGE_THRESHOLD_MIN`), set through the pipeline stage `constants`.
- Material and light shaders work on `PBRData` and `SceneLight` structs, and shadow lookups call `sampleShadowMap2D`/`sampleShadowMapCube`: all are provided by the composing material shader (see [pex-renderer](https://github.com/pex-gl/pex-renderer)).
- WGSL has no function overloading: typed variants are suffixed (eg. `toLinearVec3`, `glslModF32`).
- `toneMap` and `smaa` re-export [wgsl-tone-map](https://www.npmjs.com/package/wgsl-tone-map) and [wgsl-smaa](https://www.npmjs.com/package/wgsl-smaa).

<!-- api-start -->

## Modules

<dl>
<dt><a href="#module_pex-shaders">pex-shaders</a></dt>
<dd></dd>
<dt><a href="#module_shaders">shaders</a></dt>
<dd></dd>
</dl>

<a name="module_pex-shaders"></a>

## pex-shaders

- [pex-shaders](#module_pex-shaders)
  - [.shaders](#module_pex-shaders.shaders) : [<code>shaders</code>](#module_shaders)
  - [.toneMap](#module_pex-shaders.toneMap) : <code>object</code>
  - [.smaa](#module_pex-shaders.smaa) : <code>object</code>

<a name="module_pex-shaders.shaders"></a>

### pex-shaders.shaders : [<code>shaders</code>](#module_shaders)

Various shaders to be inserted in main shaders

**Kind**: static property of [<code>pex-shaders</code>](#module_pex-shaders)
<a name="module_pex-shaders.toneMap"></a>

### pex-shaders.toneMap : <code>object</code>

Re-export tone mapping functions

**Kind**: static property of [<code>pex-shaders</code>](#module_pex-shaders)
**See**: [https://www.npmjs.com/package/wgsl-tone-map](https://www.npmjs.com/package/wgsl-tone-map)
<a name="module_pex-shaders.smaa"></a>

### pex-shaders.smaa : <code>object</code>

Re-export SMAA functions and textures

**Kind**: static property of [<code>pex-shaders</code>](#module_pex-shaders)
**See**: [https://www.npmjs.com/package/wgsl-smaa](https://www.npmjs.com/package/wgsl-smaa)
<a name="module_shaders"></a>

## shaders

- [shaders](#module_shaders)
  - [.alpha](#module_shaders.alpha) : <code>string</code>
  - [.average](#module_shaders.average) : <code>string</code>
  - [.baseColor](#module_shaders.baseColor) : <code>string</code>
  - [.blend](#module_shaders.blend) : <code>string</code>
  - [.blurBilateral](#module_shaders.blurBilateral) : <code>string</code>
  - [.blurGaussian](#module_shaders.blurGaussian) : <code>string</code>
  - [.brdf](#module_shaders.brdf) : <code>string</code>
  - [.clearcoat](#module_shaders.clearcoat) : <code>string</code>
  - [.colorCorrection](#module_shaders.colorCorrection) : <code>string</code>
  - [.depthPack](#module_shaders.depthPack) : <code>string</code>
  - [.depthPosition](#module_shaders.depthPosition) : <code>string</code>
  - [.depthPyramid](#module_shaders.depthPyramid) : <code>string</code>
  - [.depthRead](#module_shaders.depthRead) : <code>string</code>
  - [.depthUnpack](#module_shaders.depthUnpack) : <code>string</code>
  - [.direct](#module_shaders.direct) : <code>string</code>
  - [.dither](#module_shaders.dither) : <code>string</code>
  - [.downsample](#module_shaders.downsample) : <code>string</code>
  - [.emissive](#module_shaders.emissive) : <code>string</code>
  - [.encodeDecode](#module_shaders.encodeDecode) : <code>string</code>
  - [.envMapEquirect](#module_shaders.envMapEquirect) : <code>string</code>
  - [.filmGrain](#module_shaders.filmGrain) : <code>string</code>
  - [.fog](#module_shaders.fog) : <code>string</code>
  - [.fxaa](#module_shaders.fxaa) : <code>string</code>
  - [.gamut](#module_shaders.gamut) : <code>string</code>
  - [.highlights](#module_shaders.highlights) : <code>string</code>
  - [.indirect](#module_shaders.indirect) : <code>string</code>
  - [.lightAmbient](#module_shaders.lightAmbient) : <code>string</code>
  - [.lightArea](#module_shaders.lightArea) : <code>string</code>
  - [.lightDirectional](#module_shaders.lightDirectional) : <code>string</code>
  - [.lightPoint](#module_shaders.lightPoint) : <code>string</code>
  - [.lightSpot](#module_shaders.lightSpot) : <code>string</code>
  - [.luma](#module_shaders.luma) : <code>string</code>
  - [.luminance](#module_shaders.luminance) : <code>string</code>
  - [.lut](#module_shaders.lut) : <code>string</code>
  - [.metallicRoughness](#module_shaders.metallicRoughness) : <code>string</code>
  - [.motionBlur](#module_shaders.motionBlur) : <code>string</code>
  - [.normalPerturb](#module_shaders.normalPerturb) : <code>string</code>
  - [.normal](#module_shaders.normal) : <code>string</code>
  - [.reversibleToneMap](#module_shaders.reversibleToneMap) : <code>string</code>
  - [.sao](#module_shaders.sao) : <code>string</code>
  - [.shadowing](#module_shaders.shadowing) : <code>string</code>
  - [.sharpen](#module_shaders.sharpen) : <code>string</code>
  - [.sheenColor](#module_shaders.sheenColor) : <code>string</code>
  - [.sky](#module_shaders.sky) : <code>string</code>
  - [.specularAntiAliasing](#module_shaders.specularAntiAliasing) : <code>string</code>
  - [.specularGlossiness](#module_shaders.specularGlossiness) : <code>string</code>
  - [.specular](#module_shaders.specular) : <code>string</code>
  - [.taa](#module_shaders.taa) : <code>string</code>
  - [.textureCoordinates](#module_shaders.textureCoordinates) : <code>string</code>
  - [.threshold](#module_shaders.threshold) : <code>string</code>
  - [.transmission](#module_shaders.transmission) : <code>string</code>
  - [.upsample](#module_shaders.upsample) : <code>string</code>
  - [.vignette](#module_shaders.vignette) : <code>string</code>

<a name="module_shaders.alpha"></a>

### shaders.alpha : <code>string</code>

Alpha test

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.average"></a>

### shaders.average : <code>string</code>

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.baseColor"></a>

### shaders.baseColor : <code>string</code>

Base color

`baseColor` and `vColor` are expected sRGB-encoded (decoded here), `tex` as
an `*-srgb` texture (linear when sampled).

Pass `vColor` as `vec4f(1.0)` and `texCoordTransform` as the identity matrix
when vertex colors / texture coordinate transforms are not in use.

Requires `encodeDecode` and `textureCoordinates`. Overrides `DEPTH_PASS_ONLY`
and `DEPTH_PRE_PASS_ONLY`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.blend"></a>

### shaders.blend : <code>string</code>

Blend modes

Separable blend modes of a `source` colour over a `backdrop`, per channel.

Values are taken as given: the caller picks the space. Normal, add, subtract,
multiply, lighten, darken and difference work on linear light at any range;
screen, overlay, soft light and hard light are defined on 0–1 values, so they
expect display-encoded ones. Above 1, they stay continuous and keep
highlights: screen falls back to `max`, which hard light inherits, and
overlay and soft light keep the backdrop.

Reference Implementation: https://www.w3.org/TR/compositing-1/#blending

- `blendSubtract`: clamped at zero.
- `blendSoftLight`: the W3C formula, not Photoshop's.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.blurBilateral"></a>

### shaders.blurBilateral : <code>string</code>

Bilateral blur

Depth-aware blur: samples are weighted down as their linear depth diverges
from the center depth, so the blur doesn't bleed across depth discontinuities
(e.g. SSAO around silhouette edges).

One separable pass along `axis`, reaching `radius` pixels either side over
nine taps, as McGuire12 2.4 has it.

Taps run from `-BILATERAL_BLUR_TAP_EXTENT` to `+BILATERAL_BLUR_TAP_EXTENT` in
steps of two, and the weights are expressed in those units. The caller's
pixel radius is mapped onto them, so the tap count stays the shader's
business: the outermost tap lands on `radius`, and `stride` follows from it.

`BILATERAL_BLUR_GAUSSIAN` and `BILATERAL_BLUR_BASE` are McGuire12's own
spatial weights: a stddev-2 Gaussian, plus a 0.3 floor on every tap except
the centre. The profile that leaves is nearly flat, and deliberately so —
underweighting the centre is what makes nine taps average like ~8.6
independent samples where a plain Gaussian over the same reach manages ~4.8,
and variance is what the pass exists to remove. Edges are the range term's
business, not the spatial one's.

The range term in `weight` falls off with the linear depth difference, so the
blur stops at a silhouette instead of dragging occlusion over it.

Requires `depthRead`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.blurGaussian"></a>

### shaders.blurGaussian : <code>string</code>

Gaussian blur

One separable pass: run it along x, then along y.

Each bilinear tap reads two adjacent texels at their weight-centred offset,
so a radius of `r` texels costs `r + 1` fetches instead of `2r + 1`. Weights
are computed per tap rather than tabulated, so `sigma` and `radius` are plain
uniforms.

Pairs are formed from the texel at or left of `uv`, not around it: when the
output is smaller than `tex`, `uv` falls between texels, and fixed pair
offsets then land each tap at the wrong fraction and comb the kernel.

Texels outside `tex` get no weight, rather than repeating the edge as a
clamped sampler would: once the kernel is wider than the texture, clamping
makes the edge dominate, and the result drifts from the mean.

Reference Implementations:

- https://www.rastergrid.com/blog/2010/09/efficient-gaussian-blur-with-linear-sampling/
- Knutsson and Westin, "Normalized and Differential Convolution", 1993.
- `direction`: one texel of `tex` along the blur axis, in UV.
- `radius`: texels either side. `3 * sigma` keeps 99.7% of the weight.
- `premultiply`: weight colour by alpha before it is summed. Colour then
  doesn't bleed out of transparent texels: un-premultiply once, after the
  last pass.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.brdf"></a>

### shaders.brdf : <code>string</code>

BRDF

Distribution, visibility, Fresnel and diffuse terms for the base, clearcoat
and sheen layers, plus the split-sum DFG fit and multiscatter energy
compensation.

Requires `math.PI` and `math.saturate`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.clearcoat"></a>

### shaders.clearcoat : <code>string</code>

Clearcoat

Textures are expected linear: clearcoat in R, roughness in G.

Requires `math.saturate`, `normal` and `textureCoordinates`. Overrides
`USE_CLEARCOAT_ROUGHNESS_FROM_MAIN_TEXTURE`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.colorCorrection"></a>

### shaders.colorCorrection : <code>string</code>

Color correction

Brightness, contrast, saturation and hue adjustments.

https://github.com/CesiumGS/cesium/blob/master/Source/Shaders/Builtin/Functions

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.depthPack"></a>

### shaders.depthPack : <code>string</code>

Depth pack

Packs a [0, 1] depth into RGBA8. http://spidergl.org/example.php?id=6

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.depthPosition"></a>

### shaders.depthPosition : <code>string</code>

Position from depth

View space position of a raw depth buffer sample, unprojected through the
inverse projection: holds for perspective, orthographic, zoom and view
offsets. https://mynameismjp.wordpress.com/2010/09/05/position-from-depth-3/

`ndc` flips y: `texCoord` runs downwards, both as fragCoord over the viewport
and as the fullscreen pass' texCoord0, where NDC runs up.

An infinite far plane's background unprojects to a direction (w = 0): placed
at `DEPTH_MAX` along it rather than divided by zero.

Requires `depthRead`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.depthPyramid"></a>

### shaders.depthPyramid : <code>string</code>

Depth pyramid

The linear view-space depth pyramid both screen-space AO estimators sample:
one compute dispatch turning the hardware depth buffer into a mip chain, so a
tap far from its pixel reads a coarse level that is still in cache.

Levels 1..3 reduce through workgroup memory, which is why this is a compute
pass rather than one fullscreen pass per level: the whole chain costs a
single read of the depth buffer.

The reduction filter is the one thing the two estimators disagree on, so it
is an override rather than two copies of the reduction:

- Rotated grid subsampling picks one of each quad's four depths instead of
  combining them, so every level holds a value that was actually in the
  scene. McGuire12 table 1 compares five filters and recommends it.
- The weighted mean biases towards the closest of the four, so a mip keeps a
  thin occluder rather than averaging it into the surface behind it. XeGTAO's
  own choice, and GTAO's falloff parameters are tuned against it.

Paper:
https://research.nvidia.com/sites/default/files/pubs/2012-06_Scalable-Ambient-Obscurance/McGuire12SAO.pdf

Requires `depthRead` and `math.saturate`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.depthRead"></a>

### shaders.depthRead : <code>string</code>

Depth read

Linearize a [0, 1] clip-space depth (zero-to-one convention, near at 0) to a
positive eye-space distance.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.depthUnpack"></a>

### shaders.depthUnpack : <code>string</code>

Depth unpack

Unpacks a [0, 1] depth stored in RGBA8 by `depthPack`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.direct"></a>

### shaders.direct : <code>string</code>

Direct lighting

Requires `brdf`, `encodeDecode`, `math.saturate` and `transmission`.
Overrides `USE_SHEEN`, `USE_CLEARCOAT`, `USE_NORMAL_TEXTURE`,
`USE_CLEARCOAT_NORMAL_TEXTURE`, `USE_DIFFUSE_TRANSMISSION`, `USE_VOLUME` and
`USE_TRANSMISSION`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.dither"></a>

### shaders.dither : <code>string</code>

Dither

Triangular ±1 LSB noise, so the rounding error stops following the signal and
smooth gradients stop banding. Apply to the encoded value about to be
written, where the steps are even. `levels` is the target's `2^bits - 1` (255
for 8-bit). `frame` offsets the pattern so it averages out over time; pass 0
for a static one.

Requires `math.saturate` and `noise.interleavedGradient`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.downsample"></a>

### shaders.downsample : <code>string</code>

Downsample

Neighbor UVs are taken as parameters rather than recomputed from a base UV
and texel size: the composing pipeline computes and interpolates them in the
vertex stage (free via rasterization) instead of paying for the add/multiply
per tap in the fragment stage.

Reference Implementation: https://github.com/keijiro/KinoBloom

- `downsampleBox`: 4x4 box filter plus the center tap (5 taps,
  center-weighted).
- `downsampleBoxAntiFlicker`: 4x4 box filter + Karis's luma weighted average
  anti-flicker filter (using max component brightness instead of luma).

Requires `math.max3`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.emissive"></a>

### shaders.emissive : <code>string</code>

Emissive

`emissive` and `vColor` are expected sRGB-encoded (decoded here), `tex` as an
`*-srgb` texture (linear when sampled).

Pass `vColor` as `vec4f(1.0)` and `texCoordTransform` as the identity matrix
when vertex colors / texture coordinate transforms are not in use.

Requires `encodeDecode` and `textureCoordinates`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.encodeDecode"></a>

### shaders.encodeDecode : <code>string</code>

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.envMapEquirect"></a>

### shaders.envMapEquirect : <code>string</code>

Based on http://http.developer.nvidia.com/GPUGems/gpugems_ch17.html and
http://gl.ict.usc.edu/Data/HighResProbes/

FlipEnvMap:

- -1.0 for left handed coorinate system oriented texture (usual case)
- 1.0 for right handed coorinate system oriented texture

Returns UVs for a WebGPU top-origin texture (pixel 0,0 at the top): the +Y
direction maps to v = 0 via acos(wcNormal.y).

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.filmGrain"></a>

### shaders.filmGrain : <code>string</code>

Film grain

Reference Implementations:

- https://devlog-martinsh.blogspot.com/2013/05/image-imperfections-and-film-grain-post.html
- https://www.shadertoy.com/view/4sSXDW

`FILM_GRAIN_QUALITY`: 0 = Random, 1 = Large Film Grain Lottes, 2 = Upitis
with periodic simplex noise.

`luma` is expected in [0, 1]. The result isn't clipped: `color` can hold
values above 1, and dark ones can end up negative.

Requires `math.random`, `noise.common` and `noise.perlin`. Overrides
`FILM_GRAIN_QUALITY`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.fog"></a>

### shaders.fog : <code>string</code>

Fog

Adapted from Iñigo Quilez article: https://iquilezles.org/articles/fog/

`sunColor` and `fogColor` are expected sRGB-encoded (decoded here).

`insColor` is capped to `maxOpacity` so a background at any distance,
infinity included, can show through rather than turn into the fog colour.

Requires `encodeDecode` and `math.saturate`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.fxaa"></a>

### shaders.fxaa : <code>string</code>

FXAA

Paper:

- https://developer.download.nvidia.com/assets/gamedev/files/sdk/11/FXAA_WhitePaper.pdf

Reference Implementations:

- https://blog.simonrodriguez.fr/articles/2016/07/implementing_fxaa.html
- https://gist.github.com/kosua20/0c506b81b3812ac900048059d2383126

Updates: Damien Seguin (2023-10)

`FXAA_EDGE_THRESHOLD_MIN`/`FXAA_EDGE_THRESHOLD_MAX` defaults match "High"
quality.

Requires a `readLumaTexture(tex, texSampler, uv) -> f32` function from the
composing shader.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.gamut"></a>

### shaders.gamut : <code>string</code>

Gamut

Conversions between linear RGB of different primaries, all with a D65 white:
sRGB (ITU-R BT.709), Display P3 (SMPTE EG 432-1) and Rec. 2020 (ITU-R
BT.2020). Colors outside of the target gamut get negative components.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.highlights"></a>

### shaders.highlights : <code>string</code>

Highlights

Filter values above 1 without letting them dominate the average, which would
leave the edge of a highlight jagged. Compress, filter, then expand.

Based on:

- "Tone Mapping", Brian Karis: tone map, average, then invert.
  https://graphicrants.blogspot.com/2013/12/tone-mapping.html
- "Optimized Reversible Tonemapper for Resolve", Timothy Lottes: scale by the
  largest channel, so the weight doesn't depend on hue.
  https://gpuopen.com/learn/optimized-reversible-tonemapper-for-resolve/

Modified to leave values up to 1 as is, so they filter as in SDR: the same `x
/ (1 + x)` curve only applies to the part above 1, `1 + (x - 1) / x`, which
tends to 2. `reversibleToneMap` is the original, over the whole range.

Requires `math.max3` and `math.saturate`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.indirect"></a>

### shaders.indirect : <code>string</code>

Indirect lighting

Requires `brdf`, `math.PI`, `math.saturate`, `transmission`,
`ambientOcclusion.multiBounce` and `ambientOcclusion.specular`. Overrides
`USE_CLEARCOAT`, `USE_NORMAL_TEXTURE`, `USE_CLEARCOAT_NORMAL_TEXTURE`,
`USE_SHEEN`, `USE_DISPERSION`, `USE_DIFFUSE_TRANSMISSION` and `USE_VOLUME`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.lightAmbient"></a>

### shaders.lightAmbient : <code>string</code>

Ambient light

`light.color.w` is luminance (cd/m²), matching the image based lighting it
stands in for: an environment of uniform luminance L irradiates a surface
with πL, and the Lambertian 1/π cancels it back to L.

Requires `encodeDecode`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.lightArea"></a>

### shaders.lightArea : <code>string</code>

Area light

Real-Time Polygonal-Light Shading with Linearly Transformed Cosines. Eric
Heitz, Jonathan Dupuy, Stephen Hill and David Neubelt. ACM Transactions on
Graphics (Proceedings of ACM SIGGRAPH 2016) 35(4), 2016. Project page:
https://eheitzresearch.wordpress.com/415-2/

`lightUV` flips y: clip space y points up, texture v points down.

`dzDuv` is computed before the `castShadows` branch: the receiver-plane bias
uses screen-space derivatives, which need uniform control flow.

`light.color.w` is luminance (cd/m²), derived by pex-renderer from the
light's luminous power. The linearly transformed cosines integrate against an
emitter of unit luminance, so it scales both lobes: `spec` already carries
the split-sum DFG from the LUT, `diff` is the form factor.

Requires `encodeDecode`, `math.random`, `math.saturate` and `shadowing`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.lightDirectional"></a>

### shaders.lightDirectional : <code>string</code>

Directional light

`shadowPos` applies the normal-offset bias in world space before projection,
so it doesn't depend on the camera. An orthographic frustum's height doesn't
depend on distance: `texelWorldSize` is `2 / projectionMatrix[1][1]` over the
map size.

`lightUV` flips y: clip space y points up, texture v points down.

`dzDuv` is computed before the `castShadows` branch: the receiver-plane bias
uses screen-space derivatives, which need uniform control flow.

Requires `direct` and `shadowing`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.lightPoint"></a>

### shaders.lightPoint : <code>string</code>

Point light

`compare` is the receiver's distance to the light normalized by `far`, as the
shadow cube map stores normalized radial distance. `depthBiasNormalized` is
relative to `far` too, so it scales with the scene.

Requires `direct`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.lightSpot"></a>

### shaders.lightSpot : <code>string</code>

Spot light

`shadowPos` applies the normal-offset bias in world space before projection,
so it doesn't depend on the camera. `texelWorldSize` is the perspective
frustum width at the receiver over the map size: `2 * receiverDist *
tan(halfFovY) / size`, with `tan(halfFovY) = 1 / projectionMatrix[1][1]`.

`lightUV` flips y: clip space y points up, texture v points down.

`dzDuv` is computed before the `castShadows` branch: the receiver-plane bias
uses screen-space derivatives, which need uniform control flow.

Requires `direct` and `shadowing`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.luma"></a>

### shaders.luma : <code>string</code>

ITU-R BT.601

Assumes linear color

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.luminance"></a>

### shaders.luminance : <code>string</code>

ITU-R BT.709-2

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.lut"></a>

### shaders.lut : <code>string</code>

LUT

Color grading through a 64³ lookup table laid out as 8×8 tiles of 64×64 in a
square `lookupTable` texture of `lutSize` pixels (512).

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.metallicRoughness"></a>

### shaders.metallicRoughness : <code>string</code>

Metallic roughness

`tex` is expected linear: metallic in B and roughness in G for the combined
texture, R for the separate ones.

`MIN_ROUGHNESS` avoids a division by zero in 1/a² and limits specular
aliasing. It could be 0.045 with single precision (fp32). Source:
Google/Filament/Overview/4.8.3.3 Roughness remapping and clamping, 07/2019

Requires `textureCoordinates`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.motionBlur"></a>

### shaders.motionBlur : <code>string</code>

Motion blur reconstruction filter

Tile-based scatter-as-gather: the velocity buffer is reduced to a coarse grid
of dominant motions, each tile takes the largest motion that could reach it
from its neighbours, and every pixel then gathers colour along that motion
weighting each sample by whether it plausibly smeared over the pixel.

Paper: Guertin, McGuire & Nowrouzezahrai, "A Fast and Stable Feature-Aware
Motion Blur Filter", High Performance Graphics 2014 — Appendix A.
https://casual-effects.com/research/Guertin2014MotionBlur/

It builds on the tile framework of McGuire, Hennessy, Bukowski & Osman, "A
Reconstruction Filter for Plausible Motion Blur" (I3D 2012), and differs from
it in the four places that matter: samples alternate between the tile's
dominant motion and the pixel's own so a tile whose neighbours disagree does
not smear in a direction nothing there is moving; the centre sample is
weighted and normalised by the sample count rather than special-cased, which
is what stops thin features ghosting; the depth comparison is relative rather
than scaled by a scene-dependent constant; and diagonal tiles are only
considered when their motion actually points inwards.

`MotionBlurParams`:

- `tileSize`: tile size in pixels, and so also the longest motion the filter
  can see: the neighbourhood pass reaches exactly one tile out, and motion
  longer than that arrives from a tile nobody looked at.
- `intensity`: fraction of the frame the shutter is open, applied to the
  frame's motion.
- `centerWeightBias`: bias on the centre sample's weight, the paper's gamma.
  Higher keeps more of the unblurred pixel.
- `directionBlend`: how quickly sampling swings from across the motion to along
  it as a pixel's own motion grows, the paper's zeta.
- `jitterScale`: baseline jitter in pixels, the paper's xi, divided by the
  sample count so noise falls as sampling rises without banding taking its
  place.
- `tileBlend`: how far from a tile border the neighbouring tile's motion starts
  being borrowed, the paper's rho. Trades banding at tile edges for noise.

Updates: Damien Seguin (2026-08)

Requires `math.saturate` and `depthRead`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.normalPerturb"></a>

### shaders.normalPerturb : <code>string</code>

Tangent-less normal perturbation

Base technique: Christian Schüler, http://www.thetenthplanet.de/archives/1180

`Ng` solves against the flat per-pixel geometric normal — the cross(dp1, dp2)
"GetFaceNormal" trick, see https://shaderlabs.org/wiki/Shader_Tricks —
instead of the smooth shading normal N: on curved/low-poly geometry the two
diverge (worse at oblique angles), skewing the solved T/B — see the "hard
edges" case here:
https://bgolus.medium.com/normal-mapping-for-a-triplanar-shader-10bf39dca05a
N still becomes the output frame's normal column, so shading itself stays
smooth.

`dp1`/`dp2` and `duv1`/`duv2` are the pixel triangle's edge vectors, `T`/`B`
solve the linear system, and `invmax` makes the frame scale-invariant.
`dp2`/`duv2` negate `dpdy` so screen y points up, as the frame assumes.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.normal"></a>

### shaders.normal : <code>string</code>

Normal

Pass `texCoordTransform` as the identity matrix when no texture coordinate
transform is in use.

Requires `normalPerturb` and `textureCoordinates`. Overrides `USE_TANGENTS`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.reversibleToneMap"></a>

### shaders.reversibleToneMap : <code>string</code>

Reversible Tone Map

Reference Implementations:

- "Optimized Reversible Tonemapper for Resolve", Timothy Lottes:
  https://gpuopen.com/learn/optimized-reversible-tonemapper-for-resolve/

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.sao"></a>

### shaders.sao : <code>string</code>

SAO (Scalable Ambient Obscurance)

Paper:
https://research.nvidia.com/sites/default/files/pubs/2012-06_Scalable-Ambient-Obscurance/McGuire12SAO.pdf
(https://casual-effects.com/research/McGuire2012SAO/index.html)

Reference Implementation: G3D's AmbientOcclusion_AO.pix / _minify.pix.

Updates: Marcin Ignac (2017-05-08) and Damien Seguin (2023-10, 2026-09)

`SAOParams`:

- `projInfo`: the four terms that invert the projection, scaled by clip w: `(2
/ (w * P00), -2 / (h * P11), (P20 - P30 - 1) / P00, (1 + P21 - P31) /
P11)`.
- `clipW`: clip w = `clipW.x * viewDepth + clipW.y`: the depth under a
  perspective projection, 1 under an orthographic one, where the reference
  assumes the former.
- `projScale`: height in pixels of a 1m object at unit clip w: `0.5 * h * P11`.
- `intensity`: darkening factor.
- `radius`: world-space AO radius in scene units (r), e.g. 1.0m.
- `bias`: bias to avoid AO in smooth corners, e.g. 0.01m.

Expects a depth pyramid built with rotated grid subsampling
(`DEPTH_PYRAMID_ROTATED_GRID`): the taps reconstruct through its inverse.

Requires `depthPyramid`, `depthRead`, `math.saturate` and `math.TWO_PI`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.shadowing"></a>

### shaders.shadowing : <code>string</code>

Shadowing

Depth textures sampled with a comparison sampler (2D) for hardware PCF, or a
regular sampler (cube, manual compare). Slope-scaled depth bias is applied by
the shadow pass rasterizer, not here. Includes PCF and PCSS.

`compare` is the receiver's clip-space [0, 1] depth in the light projection
for `getShadow`, and its normalized radial distance for `getPunctualShadow`.
Outside the shadow frustum (uv or `compare` beyond [0, 1]) there is no
occluder information: both treat the receiver as lit.

`normalOffsetBias` shifts the shadow lookup off the receiver along its world
normal by a few shadow texels before projecting into the light.
`texelWorldSize` is one shadow texel in world units at the receiver. Needing
no screen-space derivatives, it stays valid where the _camera_ grazes the
receiver, which is where the receiver-plane bias degenerates and acne
appears. The offset grows as the _light_ direction gets tangent, as there's a
larger depth slope to hide.

Requires `depthRead`, `math.TWO_PI` and `noise.interleavedGradient`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.sharpen"></a>

### shaders.sharpen : <code>string</code>

RCAS (Robust Contrast Adaptive Sharpening)

The sharpening pass from AMD FidelityFX Super Resolution 1.0, which is CAS
reduced to what is safe to run after a resolve: no scaling, and a limiter
derived from the local range so it cannot ring.

Reference:
https://github.com/GPUOpen-Effects/FidelityFX-FSR/blob/master/ffx-fsr/ffx_fsr1.h

Takes its five taps as parameters rather than sampling: the limiter assumes a
roughly [0, 1] signal, so a caller working in HDR has to normalise before it
reaches here and undo that after.

`rcas` takes the cross around the pixel being sharpened:

      b
    d e f
      h

`sharpness` scales the lobe, 0 leaving the centre tap untouched and 1 giving
the reference's strongest setting — it stands in for FSR's `exp2(-stops)`,
which covers the same range from the other direction.

- `RCAS_LIMIT`: the strongest lobe the filter is allowed to reach, from the
  reference. Past it the negative surrounding weights overshoot into visible
  ringing.
- `RCAS_EPSILON`: guards the two reciprocals, which are 0/0 on a fully black or
  fully white neighbourhood.
- `hitMin`/`hitMax`: how far the centre could move before it leaves the range
  its neighbours describe — towards black and towards white respectively.
  Both are per channel, because a channel that is already at an extreme is
  the one that would ring first.
- `lobe`: the tightest channel of `lobeRGB` governs, so colour cannot drift
  where one channel still has room and another does not.
- A negative lobe on the neighbours is what sharpens; the reciprocal in the
  result renormalises so a flat neighbourhood comes back unchanged.

Updates: Damien Seguin (2026-08)

Requires `math.max3`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.sheenColor"></a>

### shaders.sheenColor : <code>string</code>

Sheen color

`sheenColor` is expected sRGB-encoded (decoded here), `tex` as an `*-srgb`
texture (linear when sampled) for the color, with the roughness in its
alpha.

Requires `encodeDecode`, `math.max3` and `textureCoordinates`. Overrides
`USE_SHEEN_ROUGHNESS_FROM_MAIN_TEXTURE`, `DEPTH_PASS_ONLY` and
`DEPTH_PRE_PASS_ONLY`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.sky"></a>

### shaders.sky : <code>string</code>

Sky

Based on "A Practical Analytic Model for Daylight" aka The Preetham Model,
the de facto standard analytic skydome model

Paper:
https://www.researchgate.net/publication/220720443_A_Practical_Analytic_Model_for_Daylight

Reference Implementation:

- First implemented by Simon Wallner
  http://www.simonwallner.at/projects/atmospheric-scattering
- Improved by Martins Upitis
  http://blenderartists.org/forum/showthread.php?245954-preethams-sky-impementation-HDR
- Three.js integration by zz85 http://twitter.com/blurspline

Updates: Marcin Ignac http://twitter.com/marcinignac (2015-09) and Damien
Seguin (2023-10)

`cutoffAngle` and `steepness` are an earth shadow hack. `MieConst` and
`totalRayleighConst` are the Mie and Rayleigh coefficients for the primaries.
`rayleighZenithLength` and `mieZenithLength` are the optical length at zenith
for molecules.

`zenithAngle` is cut off at 90° to avoid a singularity in `divider`.

Requires `math.PI` and `math.saturate`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.specularAntiAliasing"></a>

### shaders.specularAntiAliasing : <code>string</code>

Specular anti-aliasing

Widens roughness by the normal's variance across the pixel, so highlights
narrower than a pixel stop flickering.

Reference Implementations:

- Kaplanyan, Hill, Patney and Lefohn, "Filtering Distributions of Normals for
  Shading Antialiasing", HPG 2016.
- Tokuyoshi and Kaplanyan, "Improved Geometric Specular Antialiasing", I3D 2019.
- https://github.com/google/filament/blob/main/shaders/src/surface_lighting.fs

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.specularGlossiness"></a>

### shaders.specularGlossiness : <code>string</code>

Specular glossiness

`diffuse`, `specular` and `vColor` are expected sRGB-encoded (decoded here).
The diffuse texture is expected as an `*-srgb` texture, the
specular-glossiness texture as an `*-srgb` texture for its RGB (specular),
with its alpha (glossiness) linear.

Pass `vColor` as `vec4f(1.0)` when vertex colors are not in use.

Requires `encodeDecode`, `math.saturate` and `textureCoordinates`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.specular"></a>

### shaders.specular : <code>string</code>

Specular

`specularColor` is expected linear, `specularColorTex` as an `*-srgb` texture
(linear when sampled) and `specularTex` linear, with the strength in A.

Pass `texCoordTransform` as the identity matrix when no texture coordinate
transform is in use for a given texture slot.

Requires `textureCoordinates`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.taa"></a>

### shaders.taa : <code>string</code>

TAA (Temporal Antialiasing)

Accumulates a jittered sequence of frames into one converged image,
reprojecting the previous result through this frame's depth so a moving
camera keeps what it already resolved.

Synthesised from the techniques that make it hold up rather than from one
reference: Karis' tonemapped blend space, reconstruction-filtered current
sample, rounded min/max neighbourhood and history clipping ("High Quality
Temporal Supersampling", SIGGRAPH 2014), Salvi's variance clipping ("An
Excursion in Temporal Supersampling", GDC 2016) widening it where the
neighbourhood understates the real range, and bicubic history resampling.

The two halves of the blend have to describe the same thing for the sequence
to converge: the history is an estimate at the pixel centre, so the current
frame is reconstructed onto the pixel centre before it is mixed in rather
than being taken as the one jittered sample stored there.

`TAAParams`:

- `inverseViewProjectionMatrix`, `previousViewProjectionMatrix`: both
  unjittered. The jitter says where geometry was rasterized this frame, not
  where a world point maps, and reprojecting with it would read the history
  at the offset instead of at the surface.
- `inverseProjectionMatrix`: view depth for the disocclusion test, whatever the
  projection.
- `blendFactor`: weight given to the current frame, before anything raises it
  per pixel. The reciprocal is roughly how many frames the estimate averages
  over, so 0.1 converges over ~10.
- `varianceGamma`: half-width of the clipping box, in standard deviations of
  the neighbourhood. Below ~1 the history is clipped so hard it stops
  accumulating; above ~1.5 ghosting starts to survive.
- `historyValid`: 0 when there is no history worth blending: the first frame
  for a camera, and the first after a resize reallocated the history
  texture.
- `disocclusionTolerance`: how far the depth recorded at a reprojected position
  may differ from the one this surface would have had there, as a fraction of
  that depth, before the two are taken to be different surfaces. 0 disables
  the test.
- `depthOffset`: added to every read of what the scene pass wrote — depth,
  motion vectors. Those are on the jittered raster grid, where a pixel holds
  the surface half a pixel away and a different one each frame; the history
  and this pass's output are on pixel centres. Without it the depth this
  frame recorded and the depth last frame recorded describe different
  surfaces, and the disocclusion test reads that as a disocclusion — every
  frame, wherever depth changes fast, which is exactly where the history is
  worth keeping.

Updates: Damien Seguin (2026-08)

Requires `luminance` and `depthRead`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.textureCoordinates"></a>

### shaders.textureCoordinates : <code>string</code>

Texture coordinates

Overrides `USE_TEXCOORD_1`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.threshold"></a>

### shaders.threshold : <code>string</code>

Threshold

A bright pass on an already brightness-scored color: callers compute exposure
and pick a brightness metric (luma/luminance/average) themselves, since those
already exist as standalone shaders.

Kino/Unity's quadratic soft knee. What passes is the amount _above_ the
threshold, not the whole color scaled by how far above it sits, so a value
crossing the threshold enters from zero instead of arriving at full
brightness. `softKnee` is the half-width of the ramp as a fraction of the
threshold; 0 is a hard cutoff, 0.5 a wide fade. The epsilon in `knee` keeps
the reciprocal finite at `softKnee` 0, which is what makes that case a hard
cutoff rather than a division by zero.

The knee matters most where content sits at the threshold: without it a value
wobbling by a few percent — a temporal resolve leaves a residual, a thin
line's coverage changes, a circle of confusion is unsteady — swings the whole
cutoff and reads as flicker.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.transmission"></a>

### shaders.transmission : <code>string</code>

Transmission

Transmission, volume and diffuse transmission inputs, and the bicubic
sampling of the captured framebuffer.

Textures are expected linear (transmission in R, thickness in G, diffuse
transmission in A), except the diffuse transmission color texture, expected
as an `*-srgb` texture (linear when sampled). `attenuationColor` and
`diffuseTransmissionColor` are expected linear.

Requires `math.saturate` and `textureCoordinates`. Overrides `USE_VOLUME`.

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.upsample"></a>

### shaders.upsample : <code>string</code>

Upsample

Neighbor UVs are taken as parameters rather than recomputed from a base UV
and texel size: the composing pipeline computes and interpolates them in the
vertex stage (free via rasterization) instead of paying for the add/multiply
per tap in the fragment stage.

Reference Implementation: https://github.com/keijiro/KinoBloom

- `upsampleBilinear`: 4-tap bilinear upsampler.
- `upsampleTent`: 9-tap bilinear upsampler (tent filter).

**Kind**: static property of [<code>shaders</code>](#module_shaders)
<a name="module_shaders.vignette"></a>

### shaders.vignette : <code>string</code>

Vignette

**Kind**: static property of [<code>shaders</code>](#module_shaders)

<!-- api-end -->

## License

MIT. See [license file](https://github.com/pex-gl/pex-shaders/blob/main/LICENSE.md).
