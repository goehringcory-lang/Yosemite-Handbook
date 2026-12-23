// Below the facts on the page about running a sky program: a plan for each season, the two runs of show,
// the close and the field kit.
import { H } from '../chart.js';
import { get } from '../guide.js';
import { A, para, btn } from '../tool.js';
import { LONG, SHORT, fill } from './outline.js';

// [name, months, what is up, planets and Moon in 2027, a path through the sky, what makes it hard, pages]
export const PLANS = [
  [
    'Spring into early summer',
    'May and June',
    'The Big Dipper is nearly overhead. Leo stands high in the southwest, Arcturus high in the east and Spica in the south. Vega shows late in the evening over the eastern side.',
    'Jupiter and Mars share the western sky in Leo, and around May 14 Mars passes a little over one degree from Regulus. The darkest evenings run from about April 28 to May 9 and May 28 to June 7. The Moon is full on May 20 and June 18.',
    'Begin with the Big Dipper and use its bowl to find north. Its handle leads you to Arcturus and on to Spica. Swing west for Leo and the two planets, and finish low in the northeast, where Vega is arriving with summer behind it.',
    'In June true darkness waits until after ten, so fill the first hour with bright stars and planets and hold the faint sights back.',
    'skynorth skyspring skyplanets',
  ],
  [
    'Summer',
    'July and August',
    'The Summer Triangle climbs from the east to overhead. Hercules is high. Antares is low in the south. Once it is fully dark the Milky Way runs through the Triangle.',
    'Jupiter is lost in the western glow by mid-July and Mars fades out, so no bright planet is in the August evening. The darkest evenings run from about June 26 to July 6, July 26 to August 5, and August 24 to September 3. At the Perseid peak on August 12 the Moon is mostly lit and sets about half past two.',
    'North first, with the Dipper and Polaris. Then work across the top of the sky: Arcturus, the half circle of the Northern Crown, the four stars of Hercules and on to the three corners of the Summer Triangle. Drop south for Antares. Save the Milky Way until it is fully dark.',
    'From the school field the south wall hides the Teapot on July evenings, and the Scorpion’s stinger never clears it. Smoke and haze are common late in summer, so work overhead. Lying still gets cold.',
    'skysummer skydraco skymeteors',
  ],
  [
    'Fall',
    'September and October',
    'The Summer Triangle is still high, tipping west. Cassiopeia climbs in the northeast, the Great Square in the east, and the Andromeda Galaxy is well placed. The Big Dipper is very low.',
    'Saturn rises in the east about half past nine at the start of September and around sunset by mid-October, and is at its best around October 17. The darkest evenings run from about September 23 to October 2 and October 22 to November 1. The Moon is full on September 15 and October 15.',
    'Open with the Triangle straight above, then run your light along the Milky Way until it reaches the W of Cassiopeia. Use the W to find Polaris, turn east for Saturn and save the Andromeda Galaxy for the finish.',
    'Dark comes early and the nights turn cold. The Dipper drops behind the walls, so find north with Cassiopeia. From the middle of the school field Polaris itself can hide behind the north wall.',
    'skyfall skyplanets skydeep',
  ],
];

const GENERIC = {
  one: 'The first stars: the Big Dipper and Polaris, or Cassiopeia in fall. How to find north.',
  sky: 'The season’s path through the sky, from the plans above. Keep the Little Dipper for a darkness check.',
  pair: 'The weaver and the herdsman in the Summer Triangle, or early in the season the planets in Leo.',
  big: 'Arcturus shows a star growing old, Antares one near its end, and the dark clouds in the Milky Way are where new ones form.',
};
const WALKS = [
  ['The 90 minutes', LONG],
  ['The 60-minute version', SHORT],
];
const CLOSE = [
  'Before we head back, one last look. Travelers have steered by these stars, farmers have planted by them and children all over the world have heard stories about them. Tonight you joined that very long line of people looking up.',
  'None of this needs a ticket or a telescope. Wherever home is, step outside some clear night, switch off the porch light and wait. The sky will come back to you.',
];
const KIT = [
  'Green laser, checked that afternoon and kept warm inside your jacket',
  'Fresh spare batteries for it',
  'Headlamp with a red setting, and a white flashlight that stays off unless something is wrong',
  'Charged phone or radio',
  'A first aid kit',
  'More clothing than you think you need: the guide stands still the longest',
  'Water',
  'A softball or other marker for the Sun in the solar system model',
  'A note of tonight’s Moon, planets, Space Station passes and anything unusual',
  'A daylight walk over the field first, looking for holes, sprinkler heads and stray lights',
];

export function programBelow(p) {
  const s = H('section', { id: 'seasons' }, p);
  H('h2', {}, s, 'Spring, summer and fall');
  para(s, 'Three starting plans for the Valley in 2027. Change them for the Moon, the weather and your group.', 'dim');
  const w = H('div', { class: 'seasons' }, s);
  PLANS.forEach(([name, months, up, moon, path, hard, pages]) => {
    const c = H('article', {}, w);
    H('h3', {}, c, name);
    para(c, months, 'when');
    [
      ['What is up', up],
      ['Planets and the Moon', moon],
      ['A path through the sky', path],
      ['What makes it hard', hard],
    ].forEach(([k, v]) => {
      H('h4', {}, c, k);
      para(c, v);
    });
    const b = H('div', { class: 'links' }, c);
    pages.split(' ').forEach(id => btn(b, get(id).nav, () => A.go(id)));
  });

  const r = H('section', { id: 'runs' }, p);
  H('h2', {}, r, 'The evening, stop by stop');
  para(r, 'Minutes from the start. The planner above puts clock times on these for any date.', 'dim');
  const two = H('div', { class: 'runs' }, r);
  WALKS.forEach(([name, rows]) => {
    const d = H('div', {}, two);
    H('h3', {}, d, name);
    const l = H('ol', {}, d);
    rows.forEach(([min, place, text], i) => {
      const li = H('li', {}, l);
      H('time', {}, li, i + 1 < rows.length ? `${min} to ${rows[i + 1][0]}` : `${min}`);
      const x = H('div', {}, li);
      H('b', {}, x, place);
      para(x, fill(text, GENERIC));
    });
  });

  const c = H('section', { id: 'close' }, p);
  H('h2', {}, c, 'Words to close with');
  para(c, 'Say the walking directions and safety words first. Leave a long quiet. Then something like this, softly:', 'dim');
  const q = H('blockquote', { class: 'closing' }, c);
  CLOSE.forEach(t => para(q, t));
  para(c, 'Change it until it sounds like you. Add a line of poetry if you love one, then lead the group back.', 'dim');

  const k = H('section', { id: 'kit' }, p);
  H('h2', {}, k, 'The field kit');
  const u = H('ul', { class: 'kit' }, k);
  KIT.forEach(t => H('li', {}, u, t));
}
