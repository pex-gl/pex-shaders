/**
 * Point light
 *
 * `compare` is the receiver's distance to the light normalized by `far`, as the
 * shadow cube map stores normalized radial distance. `depthBiasNormalized` is
 * relative to `far` too, so it scales with the scene.
 *
 * Requires `direct`.
 *
 * @type {string}
 * @alias module:shaders.lightPoint
 */
export default /* wgsl */ `
fn EvaluatePointLight(
  data: ptr<function, PBRData>,
  light: SceneLight,
  fragCoord: vec2f
) {
  let positionToLightWorld = data.positionWorld - light.position;

  var illuminated = 1.0;
  if (light.castShadows != 0u) {
    let compare = length(positionToLightWorld) / light.far - light.depthBiasNormalized;

    illuminated = sampleShadowMapCube(
      light.shadowBucket,
      light.shadowLayer,
      light.shadowMapSize,
      positionToLightWorld,
      compare,
      light.radius,
      light.far,
      fragCoord
    );
  }

  if (illuminated > 0.0) {
    let attenuation = getDistanceAttenuation(positionToLightWorld, light.invSqrFalloff);

    var l: Light;
    l.l = -normalize(positionToLightWorld);
    l.color = light.color;
    l.attenuation = attenuation;
    getSurfaceShading(data, l, illuminated);
  }
}
`;
