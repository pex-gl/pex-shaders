/**
 * Directional light
 *
 * `shadowPos` applies the normal-offset bias in world space before projection,
 * so it doesn't depend on the camera. An orthographic frustum's height doesn't
 * depend on distance: `texelWorldSize` is `2 / projectionMatrix[1][1]` over the
 * map size.
 *
 * `lightUV` flips y: clip space y points up, texture v points down.
 *
 * `dzDuv` is computed before the `castShadows` branch: the receiver-plane bias
 * uses screen-space derivatives, which need uniform control flow.
 *
 * Requires `direct` and `shadowing`.
 *
 * @type {string}
 * @alias module:shaders.lightDirectional
 */
export default /* wgsl */ `
fn EvaluateDirectionalLight(
  data: ptr<function, PBRData>,
  light: SceneLight,
  positionWorld: vec3f,
  fragCoord: vec2f
) {
  let NdotL = dot(data.normalWorld, -light.direction);
  let texelWorldSize = 2.0 / (abs(light.projectionMatrix[1][1]) * light.shadowMapSize.y);
  let shadowPos = normalOffsetBias(positionWorld, data.normalWorld, NdotL, texelWorldSize);

  let lightViewPosition = light.viewMatrix * vec4f(shadowPos, 1.0);
  let lightDeviceCoordsPosition = light.projectionMatrix * lightViewPosition;
  let lightDeviceCoordsPositionNormalized = lightDeviceCoordsPosition.xyz / lightDeviceCoordsPosition.w;
  let lightUV = vec2f(
    lightDeviceCoordsPositionNormalized.x * 0.5 + 0.5,
    0.5 - lightDeviceCoordsPositionNormalized.y * 0.5,
  );
  let dzDuv = depthGradient(lightUV, lightDeviceCoordsPositionNormalized.z);

  var illuminated = 1.0;
  if (light.castShadows != 0u) {
    illuminated = sampleShadowMap2D(
      light.shadowBucket,
      light.shadowLayer,
      light.shadowMapSize,
      lightUV,
      lightDeviceCoordsPositionNormalized.z,
      light.near,
      light.far,
      light.radiusUV,
      dzDuv,
      true,
      fragCoord
    );
  }

  if (illuminated > 0.0) {
    var l: Light;
    l.l = -light.direction;
    l.color = light.color;
    l.attenuation = 1.0;
    getSurfaceShading(data, l, illuminated);
  }
}
`;
