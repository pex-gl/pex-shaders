/**
 * Gamut
 *
 * Conversions between linear RGB of different primaries, all with a D65 white:
 * sRGB (ITU-R BT.709), Display P3 (SMPTE EG 432-1) and Rec. 2020 (ITU-R
 * BT.2020). Colors outside of the target gamut get negative components.
 *
 * @type {string}
 * @alias module:shaders.gamut
 */
export default /* wgsl */ `
fn linearSrgbToLinearP3(color: vec3f) -> vec3f {
  return mat3x3f(
    0.8224619687, 0.0331941989, 0.0170826307,
    0.1775380313, 0.9668058011, 0.0723974407,
    0.0, 0.0, 0.9105199286
  ) * color;
}
fn linearP3ToLinearSrgb(color: vec3f) -> vec3f {
  return mat3x3f(
    1.2249401763, -0.0420569547, -0.0196375546,
    -0.2249401763, 1.0420569547, -0.0786360456,
    0.0, 0.0, 1.0982736001
  ) * color;
}

fn linearSrgbToLinearRec2020(color: vec3f) -> vec3f {
  return mat3x3f(
    0.6274038959, 0.0690972894, 0.0163914389,
    0.3292830384, 0.9195403951, 0.0880133079,
    0.0433130657, 0.0113623156, 0.8955952532
  ) * color;
}
fn linearRec2020ToLinearSrgb(color: vec3f) -> vec3f {
  return mat3x3f(
    1.6604910021, -0.1245504745, -0.0181507634,
    -0.5876411388, 1.1328998971, -0.1005788980,
    -0.0728498633, -0.0083494226, 1.1187296614
  ) * color;
}

fn linearP3ToLinearRec2020(color: vec3f) -> vec3f {
  return mat3x3f(
    0.7538330343, 0.0457438490, -0.0012103403,
    0.1985973691, 0.9417772198, 0.0176017173,
    0.0475695966, 0.0124789313, 0.9836086230
  ) * color;
}
fn linearRec2020ToLinearP3(color: vec3f) -> vec3f {
  return mat3x3f(
    1.3435782526, -0.0652974528, 0.0028217873,
    -0.2821796705, 1.0757879158, -0.0195984945,
    -0.0613985821, -0.0104904631, 1.0167767073
  ) * color;
}
`;
