/**
 * Spot light
 *
 * `shadowPos` applies the normal-offset bias in world space before projection,
 * so it doesn't depend on the camera. `texelWorldSize` is the perspective
 * frustum width at the receiver over the map size:
 * `2 * receiverDist * tan(halfFovY) / size`, with
 * `tan(halfFovY) = 1 / projectionMatrix[1][1]`.
 *
 * `lightUV` flips y: clip space y points up, texture v points down.
 *
 * `dzDuv` is computed before the `castShadows` branch: the receiver-plane bias
 * uses screen-space derivatives, which need uniform control flow.
 *
 * Requires `direct` and `shadowing`.
 *
 * @type {string}
 * @alias module:shaders.lightSpot
 */
export default /* wgsl */ `
fn EvaluateSpotLight(
  data: ptr<function, PBRData>,
  light: SceneLight,
  positionWorld: vec3f,
  fragCoord: vec2f
) {
  let L = normalize(light.position - positionWorld);
  let NdotL = dot(data.normalWorld, L);
  let receiverDist = -(light.viewMatrix * vec4f(positionWorld, 1.0)).z;
  let texelWorldSize = 2.0 * max(receiverDist, 0.0) / (abs(light.projectionMatrix[1][1]) * light.shadowMapSize.y);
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
      false,
      fragCoord
    );
  }

  if (illuminated > 0.0) {
    let posToLight = light.position - data.positionWorld;

    var attenuation = getDistanceAttenuation(posToLight, light.invSqrFalloff);

    let cosOuter = cos(light.outerConeAngle);
    let cosInner = cos(light.innerConeAngle);
    let scale = 1.0 / max(1.0 / 1024.0, cosInner - cosOuter);
    let offset = -cosOuter * scale;

    let scaleOffset = vec2f(scale, offset);
    attenuation *= getAngleAttenuation(-light.direction, normalize(posToLight), scaleOffset);

    var l: Light;
    l.l = normalize(posToLight);
    l.color = light.color;
    l.attenuation = attenuation;
    getSurfaceShading(data, l, illuminated);
  }
}
`;
