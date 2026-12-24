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
  springs: solid(springs, '82 mapped springs', 'In 2022, Yosemite National Park located more than 80 additional springs missing from the map.'),
  forest37: solid(
    forest37,
    'Ponderosa pine forest shrank by more than a third',
    'Between the 1930s vegetation map and the 1997 map.',
  ),
  falcon_land: solid(
    falconland,
    'Fifteen of the 21 known pairs nest in Yosemite Valley',
    '2025 counts from Yosemite National Park.',
  ),
  rules: solid(
    rules,
    'Wilderness camping and campfires are allowed on 58% of the park',
    'Camping without wood fires is allowed on another 18%. Every overnight wilderness stay requires a wilderness permit.',
  ),
};
