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
    'The Big Dipper stands nearly overhead. Leo rides high in the southwest, Arcturus shines high in the east, and Spica glows to the south. Vega rises late in the evening over the eastern rim.',
    'Jupiter and Mars share the western sky in Leo, and around May 14 Mars passes just over one degree from Regulus. The darkest evenings run from about April 28 to May 9 and from May 28 to June 7. The Moon is full on May 20 and June 18.',
    'Begin with the Big Dipper and use its bowl to locate north. Sweep along the handle to Arcturus and on to Spica. Turn west for Leo and the two planets, then finish low in the northeast where Vega announces the coming summer.',
    'In June, full darkness waits until after 10 pm. Fill the opening hour with bright stars and planets, and save fainter sights for later.',
    'skynorth skyspring skyplanets',
  ],
  [
    'Summer',
    'July and August',
    'The Summer Triangle climbs from the east toward the zenith. Hercules stands high, while Antares glows low in the south. Once full darkness arrives, the Milky Way arches directly through the Triangle.',
    'Jupiter slips into western twilight by mid-July and Mars fades out, leaving August evenings without a bright planet. The darkest evenings run from about June 26 to July 6, July 26 to August 5, and August 24 to September 3. At the Perseid peak on August 12, a bright Moon stays up until about 2:30 am.',
    'Start north with the Big Dipper and Polaris. Work across the overhead sky through Arcturus, the curve of the Northern Crown, the keystone of Hercules, and the three stars of the Summer Triangle. Drop south for Antares, and save the Milky Way for full darkness.',
    'From the Yosemite Valley school ball field, the south wall blocks the Teapot on July evenings, and the Scorpion’s stinger never clears the cliffs. Late-summer smoke and haze often dim the horizon, so focus overhead and dress warmly for lying still.',
    'skysummer skydraco skymeteors',
  ],
  [
    'Fall',
    'September and October',
    'The Summer Triangle remains high, tilting west. Cassiopeia climbs in the northeast, the Great Square rises in the east, and the Andromeda Galaxy sits high and clear. The Big Dipper drops low along the northern rim.',
    'Saturn rises in the east around 9:30 pm in early September and near sunset by mid-October, reaching its best viewing around October 17. The darkest evenings run from about September 23 to October 2 and from October 22 to November 1. The Moon is full on September 15 and October 15.',
    'Open with the Summer Triangle overhead, then trace the Milky Way northeast to the W of Cassiopeia. Use Cassiopeia to find Polaris, turn east for Saturn, and close with the Andromeda Galaxy.',
    'Darkness arrives early and valley temperatures drop quickly. As the Big Dipper sinks behind the cliffs, switch to Cassiopeia to point north. From the center of the school ball field, Polaris itself can slip behind the north wall.',
    'skyfall skyplanets skydeep',
  ],
];

const GENERIC = {
  one: 'Greet the first stars: find north using the Big Dipper and Polaris, or Cassiopeia in fall.',
  sky: 'Trace the seasonal path from the plans above, using the Little Dipper to gauge sky darkness.',
  pair: 'Share the story of the weaver and the herdsman in the Summer Triangle, or highlight the planets in Leo early in the season.',
  big: 'Compare aging Arcturus, late-stage Antares, and the dark dust clouds of the Milky Way where new stars are born.',
};
const WALKS = [
  ['The 90-minute program', LONG],
  ['The 60-minute program', SHORT],
];
const CLOSE = [
  'Before we walk back, take one last look up. Travelers have navigated by these stars, farmers have planted by them, and families around the world have shared stories beneath them. Tonight you joined that unbroken human tradition.',
  'Experiencing this sky requires no ticket and no telescope. Wherever you live, step outside on a clear night, turn off the porch light, and wait. The stars will come back to meet you.',
];
const KIT = [
  'Green laser pointer, tested that afternoon and kept warm inside your jacket',
  'Fresh spare batteries for the laser',
  'Headlamp with a red-light mode, plus a white flashlight kept off except in an emergency',
  'Charged phone or park radio',
  'First aid kit',
  'Extra warm layers: the guide stands still longer than anyone else',
  'Drinking water',
  'A softball or similar object to represent the Sun in the scale solar system walk',
  'Quick notes on tonight’s Moon, visible planets, International Space Station passes, and special events',
  'A daylight walk across the viewing field to spot uneven ground, sprinkler heads, and stray lights',
];

export function programBelow(p) {
  const s = H('section', { id: 'seasons' }, p);
  H('h2', {}, s, 'Spring, summer, and fall');
  para(s, 'Three seasonal starting plans for Yosemite Valley in 2027. Adapt them for moonlight, weather, and your group.', 'dim');
  const w = H('div', { class: 'seasons' }, s);
  PLANS.forEach(([name, months, up, moon, path, hard, pages]) => {
    const c = H('article', {}, w);
    H('h3', {}, c, name);
    para(c, months, 'when');
    [
      ['What is visible', up],
      ['Planets and the Moon', moon],
      ['A path through the sky', path],
      ['Field challenges', hard],
    ].forEach(([k, v]) => {
      H('h4', {}, c, k);
      para(c, v);
    });
    const b = H('div', { class: 'links' }, c);
    pages.split(' ').forEach(id => btn(b, get(id).nav, () => A.go(id)));
  });

  const r = H('section', { id: 'runs' }, p);
  H('h2', {}, r, 'The evening, stop by stop');
  para(r, 'Elapsed minutes from the start. Use the planner above to assign clock times for any date.', 'dim');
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
  para(c, 'Share walking directions and safety reminders first. Hold a long pause of silence, then speak softly:', 'dim');
  const q = H('blockquote', { class: 'closing' }, c);
  CLOSE.forEach(t => para(q, t));
  para(c, 'Adapt these words to your own voice, add a favorite line of poetry if it fits, and guide the group back together.', 'dim');

  const k = H('section', { id: 'kit' }, p);
  H('h2', {}, k, 'The field kit');
  const u = H('ul', { class: 'kit' }, k);
  KIT.forEach(t => H('li', {}, u, t));
}
