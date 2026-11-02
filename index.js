/** @module pex-shaders */

import * as toneMap from "wgsl-tone-map";
import * as smaa from "wgsl-smaa";

import * as shaders from "./shaders/index.js";

export {
  /**
   * Various shaders to be inserted in main shaders
   *
   * @type {module:shaders}
   */
  shaders,
  /**
   * Re-export tone mapping functions
   *
   * @type {object}
   * @see {@link https://www.npmjs.com/package/wgsl-tone-map}
   */
  toneMap,
  /**
   * Re-export SMAA functions and textures
   *
   * @type {object}
   * @see {@link https://www.npmjs.com/package/wgsl-smaa}
   */
  smaa,
};
