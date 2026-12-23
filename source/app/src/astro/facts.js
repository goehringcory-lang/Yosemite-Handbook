// The facts and introductions of the astronomy pages, gathered for the handbook's own lists. It imports only the
// words, so that the fact list can load it without loading any page or picture.
import { PART1 } from './facts1.js';
import { PART2 } from './facts2.js';
import { PART3, NIGHT_INTRO } from './facts3.js';

export const ASTRO = { ...PART1, ...PART2, ...PART3 };

// the introductions, with the sources that stand behind them
const FROM = {
  skyseasons: 'astIau skycalc',
  skynorth: 'astDipper astUmg astPolaris skycalc',
  skyspring: 'astArcturus astSpica astVirgo astM13',
  skysummer: 'astVegaNasa astAltair astDeneb astRift skycalc',
  skydraco: 'astThuban astPrecess astTheoi',
  skyfall: 'astAndNasa astAlgol skycalc',
  skymeteors: 'astMeteor astMeteorHigh astPerseid astImo skycalc',
  skyplanets: 'astTwinkle skycalc astMoonPhase astEclipse27',
  skystories: 'astDipper astSaptarishi astQixi astEmu astAndes',
  skydeep: 'astLightyear astSun astStars astVoyager',
  skyprogram: 'astPon astTwilight skycalc',
};
export const ASTRO_INTRO = {
  ...Object.fromEntries(Object.entries(FROM).map(([id, src]) => [id, { text: ASTRO[id].intro, src }])),
  night: { text: NIGHT_INTRO, src: 'stargaze night adapt falchi' },
};
