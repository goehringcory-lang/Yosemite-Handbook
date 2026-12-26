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
import { stands } from './stands.js';
import { campers } from './campers.js';
import { sounds } from './sounds.js';
import { quiet } from './quiet.js';
import { deer } from './deer.js';
import { winters } from './winters.js';
import { wall } from './wall.js';
import { severity } from './severity.js';
import { mosaics } from './mosaics.js';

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
    'Nine fires reported that day',
    '86 lightning flashes struck the park before breakfast on August 12, 2026.',
  ),
  smoke: solid(
    smoke,
    'Smoke sinks at night and climbs by day',
    'Modeled smoke movement during the July 2022 Washburn Fire.',
  ),
  quakes: solid(
    quakes,
    'West: deep. East: shallow.',
    '11,033 earthquakes since 1970, including 2,619 inside the park.',
  ),
  heat: solid(
    heat,
    'Bare ground bakes. Trees and water stay cool.',
    'El Capitan Meadow reached 111 °F while Tenaya Lake measured 69 °F on the morning of August 30, 2021.',
  ),
  lights: solid(
    lights,
    'An island of darkness',
    'Satellites detect no artificial light across more than 99% of the park.',
  ),
  domefire,
  rings,
  futures: warm,
  stands,
  campers,
  sounds,
  quiet: solid(
    quiet,
    'What people add to natural quiet',
    'Across most of the park, vehicles, aircraft, and voices add less than 3 decibels on a summer day.',
  ),
  deer: solid(
    deer,
    'Up in May, down in October',
    'In spring, a typical mule deer migrates 48 miles from its winter range into the high country.',
  ),
  winters: solid(
    winters,
    '18 times the snow, two years apart',
    'Water in the April 2017 snowpack would fill Hetch Hetchy Reservoir 3.3 times; the April 2015 snowpack would fill one-fifth of it.',
  ),
  wall,
  mosaics,
  severity: solid(
    severity,
    '2013: the Rim Fire',
    '80,500 acres in the park: 16% burned at high severity, 24% at moderate, 34% at low.',
  ),
};
