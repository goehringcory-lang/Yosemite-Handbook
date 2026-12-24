// The pictures made from the park's own public maps. Their data are in data/d_*.json, their captions in chapters.js,
// species.js and human.js.
import { env } from '../kit.js';
import { A } from '../tool.js';
import { vflood, squeeze } from './flood.js';
import { rfclock } from './rockclock.js';
import { lakeall } from './lakes.js';
import { forest37 } from './forest37.js';
import { springs } from './springs.js';
import { falconland } from './cliffs.js';
import { rules } from './rules.js';

// A picture that stands on the 3D map. Where the browser has no 3D graphics, the map says so by itself, and the headline
// still tells what the picture would have shown
const solid =
  (show, title, more) =>
  (...a) => {
    if (env.TR.scene) return show(...a);
    A.map();
    A.read(title, more);
  };

export const OBS_SCENES = {
  vflood,
  squeeze,
  rfclock,
  lakeall,
  springs: solid(springs, '82 springs on the map', 'In 2022 the park found more than 80 that were missing.'),
  forest37: solid(
    forest37,
    'The ponderosa pine forest shrank by more than a third',
    'Between the map of the 1930s and the map of 1997.',
  ),
  falcon_land: solid(
    falconland,
    'Fifteen of the 21 known pairs live in Yosemite Valley',
    'Numbers of 2025 from the park.',
  ),
  rules: solid(
    rules,
    'On 58% of the park you may sleep out and light a fire',
    'On another 18% you may sleep, but not burn wood. You always need a wilderness permit to stay the night.',
  ),
};
