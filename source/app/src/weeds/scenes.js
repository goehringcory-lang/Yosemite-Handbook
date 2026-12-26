// The pictures about weeds on the page Plants and meadows. Their data are in data/d_weeds.json, their words in text.js and
// chapters.js.
import { env } from '../kit.js';
import { A } from '../tool.js';
import { weedmap } from './map.js';
import { weedsock } from './sock.js';
import { weedsummer } from './summer.js';

// A picture that stands on the 3D map. Where the browser has no 3D graphics, the map says so by itself, and the headline
// still tells what the picture would have shown
const solid =
  (show, title, more) =>
  (...a) => {
    if (env.TR.scene) return show(...a);
    A.map();
    A.read(title, more);
  };

export const WEED_SCENES = {
  weedmap: solid(
    weedmap,
    '125 kinds of weeds at 99 places',
    'In the summers of 1998 and 1999, crews searched roads, trails, corrals, campgrounds, and developed areas.',
  ),
  weedsock,
  weedsummer,
};
