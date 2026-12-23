// The pictures made from government data. Their data are in data/d_*.json, their captions in chapters.js and night/page.js.
import { env } from '../kit.js';
import { A } from '../tool.js';
import { storm } from './storm.js';
import { smoke } from './smoke.js';
import { domefire } from './domefire.js';
import { quakes } from './quakes.js';
import { rings } from './rings.js';
import { heat } from './heat.js';
import { warm } from './warm.js';
import { lights } from './lights.js';

// A picture that stands on the 3D map. Where the browser has no 3D graphics, the map says so by itself, and the headline
// still tells what the picture would have shown
const solid =
  (show, title, more) =>
  (...a) => {
    if (env.TR.scene) return show(...a);
    A.map();
    A.read(title, more);
  };

export const GOV_SCENES = {
  storm: solid(
    storm,
    'Nine fires were found that day',
    '86 flashes of lightning struck the park before breakfast on August 12, 2026.',
  ),
  smoke: solid(
    smoke,
    'Smoke sinks at night and climbs by day',
    'So says the weather model for the Washburn Fire of July 2022.',
  ),
  quakes: solid(quakes, 'West: deep. East: shallow.', '11,033 earthquakes since 1970, 2,619 of them inside the park.'),
  heat: solid(
    heat,
    'Bare ground bakes. Trees and water stay cool.',
    'El Capitan Meadow measured 111 °F and Tenaya Lake 69 °F on the morning of August 30, 2021.',
  ),
  lights: solid(lights, 'An island of darkness', 'The satellite sees no lamp over more than 99% of the park.'),
  domefire,
  rings,
  futures: warm,
};
