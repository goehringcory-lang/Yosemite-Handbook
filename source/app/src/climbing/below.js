// Below the picture: the styles of climbing, stories to tell aloud, and the photographs with their credits.
import { H } from '../chart.js';
import { LZ } from '../data.js';
import { lend } from './common.js';
import { CLIMB_SOURCES, OLD } from './sources.js';
import { sourceOf } from '../facts/sources.js';
import { btn } from '../tool.js';
import { injectStyle } from './style.js';
import { openStyle } from './styles.js';
import { DESCRIPTIONS, GRADES, GRADE_SRC } from './styles_text.js';

const SRC = { ...OLD, ...CLIMB_SOURCES };

export const STORIES = [
  {
    id: 'halfdome',
    t: 'The man who drilled up Half Dome',
    when: '1875',
    p: [
      'In the 1860s, California’s state geologist wrote that Half Dome would never be trodden by human foot. Scottish blacksmith George Anderson set to work on its smooth east shoulder anyway: he drilled a hole, drove an iron bolt into the granite, stood on it, and drilled the next.',
      'On October 12, 1875, Anderson waved a flag from the summit. Sally Dutcher followed later that month, becoming the first woman known to reach the top. Today’s seasonal cables still follow Anderson’s route.',
    ],
    ask: 'Would you trust an iron bolt you had hammered into bare granite yourself?',
    src: ['anderson', 'adventurers'],
  },
  {
    id: 'robbins',
    t: 'Royal Robbins and the face of Half Dome',
    when: 'June 1957',
    p: [
      'Look up at the sheer northwest face of Half Dome. In June 1957, Royal Robbins, Jerry Gallwas, and Mike Sherrick spent five days ascending it with custom hard-steel pitons forged by Gallwas.',
      'Waiting at the summit was a rival who had hoped to claim the first ascent himself. Warren Harding had hiked up the backside to shake their hands. That same summer, Harding began working on El Capitan.',
    ],
    ask: 'How would you respond to someone who beat you to a goal you had dreamed about?',
    src: ['nwface', 'harding59'],
  },
  {
    id: 'harding',
    t: 'Warren Harding and the Nose',
    when: '1957 to 1958',
    p: [
      'No one had ever climbed a vertical wall of El Capitan’s scale, so Harding’s team used Himalayan expedition tactics: fixed ropes, wall camps, and weeks of hauling supplies. Onlookers created traffic jams along the valley road, prompting an agreement to stay off the route during summer.',
      'The team returned push after push. On the final night, Harding drilled bolt after bolt up an overhanging headwall and pulled onto the summit at 6 am on November 12, 1958, completing 45 days of climbing spread over 18 months.',
    ],
    ask: 'What challenge have you had to return to again and again before succeeding?',
    src: ['harding59'],
  },
  {
    id: 'style',
    t: 'Harding, Robbins, and climbing ethics',
    when: '1970 to 1971',
    p: [
      'For Harding, reaching the summit mattered most, and bolts were fair tools when cracks ran out. Robbins argued that style mattered as much as the top. In 1970, Harding and Dean Caldwell spent 27 nights on a new El Capitan route and even turned away park rescuers who descended to help them.',
      'Robbins climbed the route next, intending to chop the bolts behind him. After two pitches he stopped, recognizing that the climbing was harder and finer than he had expected. The debate over what climbers leave on the rock continues today.',
    ],
    ask: 'When, if ever, is it acceptable to permanently alter rock in order to climb it?',
    src: ['hardingw', 'dawn71'],
  },
  {
    id: 'hill',
    t: 'Lynn Hill: “It goes, boys!”',
    when: '1993',
    p: [
      'For 35 years, climbers relied on pulling directly on gear to pass the hardest sections of the Nose. In 1993, Lynn Hill climbed the entire route using only her hands and feet, with the rope serving strictly to catch a fall. No climber, man or woman, had accomplished it.',
      'The line people remember is “It goes, boys!”, climbers’ shorthand for “it can be done.” Attributed to Hill, it appeared in a climbing-shoe advertisement that fall. Because no source checked for this handbook verifies where she first spoke it, share it as the phrase that captured the milestone.',
    ],
    ask: 'What have you accomplished after being told it could not be done?',
    src: ['hillw', 'hill94', 'goes'],
  },
  {
    id: 'honnold',
    t: 'Alex Honnold, without a rope',
    when: '2017 and 2018',
    p: [
      'At 5:32 am on June 3, 2017, Alex Honnold stepped onto Freerider wearing climbing shoes and a chalk bag, with no rope. By 9:28 am he stood atop El Capitan.',
      'He had rehearsed the moves on a rope for more than a year beforehand. The following year, Honnold and Tommy Caldwell sped up the Nose in 1 hour, 58 minutes, and 7 seconds. Emphasize what made the solo possible: meticulous preparation, not recklessness.',
    ],
    ask: 'What skill would you rehearse a hundred times before attempting it once for real?',
    src: ['natgeo', 'honnoldw'],
  },
];

const link = (p, key) => {
  const [label, url] = SRC[key];
  return H('a', { href: url, target: '_blank', rel: 'noopener' }, p, label);
};
const section = (p, title, id) => {
  const s = H('section', { class: 'cl-sec', id }, p);
  H('h2', {}, s, title);
  return s;
};

// The styles of climbing in words, and how to read a grade. This section stands above the climbers, because their stories
// use these words.
export function stylesOfClimbing(p) {
  injectStyle();
  const s = section(p, 'The styles of climbing', 'styles');
  H(
    'p',
    { class: 'cs-lede' },
    s,
    'Two questions tell the styles apart: What moves the climber up? What catches a fall? Find the answers from the ground, and the action on the walls begins to make sense.',
  );
  const w = H('div', { class: 'cols' }, s);
  DESCRIPTIONS.forEach(q => {
    const a = H('article', { class: 'fact cl-story' }, w);
    H('p', { class: 'cl-when' }, a, q.when);
    H('h4', {}, a, q.t);
    q.p.forEach(t => H('p', {}, a, t));
    if (q.look) {
      const l = H('p', { class: 'cl-ask' }, a);
      l.append('From the ground: ' + q.look);
    }
    if (q.id) btn(a, 'See it in the picture', () => openStyle(q.id));
    sourcesOf(a, q.src);
  });
  H('h3', {}, s, 'How to read a grade');
  H('p', {}, s, 'Climbers put the difficulty of a route into a short code. The classic route up the Nose of El Capitan reads VI 5.9 C2.');
  const g = H('dl', { class: 'cs-gr' }, s);
  GRADES.forEach(([grade, question, answer]) => {
    const d = H('div', {}, g);
    H('dt', {}, d, grade);
    const t = H('dd', {}, d);
    H('strong', {}, t, question);
    t.append(answer);
  });
  sourcesOf(s, GRADE_SRC);
}
function sourcesOf(parent, keys) {
  const f = H('p', { class: 'fsrc' }, parent);
  keys.map(sourceOf).forEach(([label, url], i) => {
    if (i) f.append('; ');
    H('a', { href: url, target: '_blank', rel: 'noopener' }, f, label);
  });
}

// photographs that are not copied into the handbook: links only
export const ELSEWHERE = [
  ['The Tom Frost Collection on Wikimedia Commons, all of the pictures in full size', CLIMB_SOURCES.frostCollection[1]],
  ['Alex Honnold on Freerider, photographs by Jimmy Chin (National Geographic)', CLIMB_SOURCES.natgeo[1]],
  ['Yosemite Climbing Association: the museum in Mariposa', CLIMB_SOURCES.museum[1]],
];

export function climbingBelow(p) {
  injectStyle();
  const s = section(p, 'Stories to tell', 'stories'),
    w = H('div', { class: 'cols' }, s);
  STORIES.forEach(q => {
    const a = H('article', { class: 'fact cl-story' }, w);
    H('p', { class: 'cl-when' }, a, q.when);
    H('h4', {}, a, q.t);
    q.p.forEach(t => H('p', {}, a, t));
    H('p', { class: 'cl-ask' }, a, 'Ask: ' + q.ask);
    const f = H('p', { class: 'fsrc' }, a);
    q.src.forEach((k, i) => {
      if (i) f.append('; ');
      link(f, k);
    });
  });
  photographs(p);
}

// the photographs of the data file by group, each with who made it, the license and where it came from.
// On a phone the groups are closed, because what comes after them would be far away.
function photographs(p) {
  const list = Object.values(LZ('climb').photos);
  if (!list.length && !ELSEWHERE.length) return;
  lend();
  const s = section(p, 'Photographs', 'photos'),
    groups = {};
  H(
    'p',
    {},
    s,
    'Choose a picture to see it larger. All were made smaller for this handbook, and one is a part of a book page. The title under each picture leads to the original.',
  );
  list.forEach(q => {
    if (!groups[q.g]) {
      const d = H('details', { class: 'cl-set' }, s),
        h = H('summary', {}, d);
      d.open = innerWidth > 900;
      H('h3', {}, h, q.g);
      H('span', {}, h, String(list.filter(o => o.g === q.g).length));
      groups[q.g] = H('div', { class: 'cl-gal' }, d);
    }
    const f = H('figure', {}, groups[q.g]),
      b = H('button', { type: 'button', 'aria-label': 'See larger: ' + q.cap, 'aria-expanded': 'false' }, f),
      im = H('img', { src: q.u, alt: q.alt, loading: 'lazy', width: q.w, height: q.h }, b);
    if (q.at) im.style.objectPosition = q.at;
    b.addEventListener('click', () => b.setAttribute('aria-expanded', f.classList.toggle('big')));
    const c = H('figcaption', {}, f);
    H('strong', {}, c, q.cap);
    const l = H('span', {}, c);
    H('a', { href: q.page, target: '_blank', rel: 'noopener', title: 'The original: ' + q.from }, l, q.t);
    l.append(`. ${[q.a, q.d].filter(Boolean).join(', ')}. `);
    if (q.licUrl) H('a', { class: 'lic', href: q.licUrl, target: '_blank', rel: 'noopener' }, l, q.lic);
    else l.append(q.lic);
  });
  if (ELSEWHERE.length) {
    H('h3', {}, s, 'Photographs elsewhere (linked, not copied)');
    const u = H('ul', {}, s);
    ELSEWHERE.forEach(([label, url]) => H('a', { href: url, target: '_blank', rel: 'noopener' }, H('li', {}, u), label));
  }
}
