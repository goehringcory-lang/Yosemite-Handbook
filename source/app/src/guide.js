// One list of everything in the guide: the groups of tabs, their subject pages, and the tools.
// The words, facts and tips of a page come from the facts folder. The pictures come from the chapter files.
import { CH as BASE } from './chapters.js';
import { SPC } from './species.js';
import { HUM } from './human.js';
import { TIM } from './time.js';
import { MAKING, SMALL, CLIMBING } from './newpages.js';
import { NIGHT_PAGE } from './night/page.js';
import { ASTRO_PAGES, ASTRO_IDS } from './astro/pages.js';
import { CRAFT_PAGE } from './craft/page.js';
import { VILLAGE_PAGE } from './village/page.js';
import { BRIDGES_PAGE } from './bridges/page.js';
import { FIREFALL_PAGE } from './firefall/page.js';
import { TIMELINE } from './history/timeline.js';
import { HISTORY_PAGES } from './history/pages.js';
import { TOOLS, LOOK_IDS, PROGRAM_IDS } from './learn.js';
import { ECOLOGY_PAGE } from './ecology/page.js';
import { MEADOW_PAGE } from './meadow/page.js';
import { SEQ_PAGES } from './sequoia/pages.js';
import { LIVES_PAGE } from './lives/page.js';
import { ARCHIVE_PAGE } from './archive/page.js';
import { ARCHIVE_PICTURES } from './archive/scenes.js';
import { STOPS } from './stops.js';
import { FACTS } from './facts/index.js';
import { GROUP } from './facts/tools.js';

// [the name on the tab, the name at the top of the page], where they differ from the chapter files
const NAMES = {
  ice: ['Ice', 'Ice and glaciers'],
  climate: ['Weather', 'Weather and climate'],
  snow: ['Snow', 'Snow in Yosemite'],
  rivers: ['Rivers', 'Rivers and waterfalls'],
  air: ['Air and sound', 'Air and sound'],
  forest: ['Trees', 'Trees of Yosemite'],
  plants: ['Plants', 'Plants of Yosemite'],
  meadows: ['Meadows', 'Yosemite’s meadows'],
  small: ['Reptiles and insects', 'Reptiles, butterflies, and other small animals'],
  water: ['Fish and frogs', 'Lakes, fish, and frogs'],
  links: ['Ecology', 'Ecology'],
  sequoia: ['Giant sequoia', 'Giant sequoia'],
  first: ['First Peoples', 'Yosemite’s First Peoples'],
  pictures: ['Art and photos', 'Painters and photographers'],
  roads: ['Roads', 'Roads, stagecoaches, and trains'],
  army: ['Soldiers', 'The US Army and the Buffalo Soldiers'],
  names: ['Place names', 'Place names'],
  muir: ['John Muir', 'John Muir'],
  hetch: ['Hetch Hetchy', 'Hetch Hetchy: the valley beneath the water'],
  minds: ['Changing minds', 'Ideas that changed'],
  people: ['Visitors', 'Visitors and hotels'],
  sat: ['From space', 'Yosemite from space'],
  oldmap: ['1890s map', 'The 1890s map'],
  lidar: ['Under the trees', 'The ground beneath the trees'],
  line: ['One long line', 'All of time on one line'],
};

// a subject page: the chapter, with its facts, quick numbers, tips and the plain titles of its pictures
function subject(c) {
  const f = FACTS[c.id],
    [nav, title] = NAMES[c.id] || [c.nav, c.name || c.nav],
    stop = STOPS[c.id] || {},
    tell = c.tool ? null : c.tell || { hook: c.hook, say: f.tips.story, act: f.tips.do, ask: f.tips.ask, door: c.door };
  return {
    ...c,
    kind: 'page',
    nav,
    title,
    what: f.what,
    glance: f.glance,
    tips: f.tips,
    theme: c.theme || f.tips.theme,
    // the last picture on many pages of Cultural history: photographs from the park archives
    s: c.s.map((s, i) => ({ ...s, t: f.scenes ? f.scenes[i] : s.t })).concat(ARCHIVE_PICTURES[c.id] || []),
    tell: stop.act ? { ...tell, act: stop.act } : tell,
    arrive: stop.arrive || c.arrive,
    leave: stop.leave || c.leave,
  };
}
const by = {};
[
  MAKING,
  ...BASE,
  NIGHT_PAGE,
  ...ASTRO_PAGES,
  ...SPC,
  ...HUM,
  LIVES_PAGE,
  ...HISTORY_PAGES,
  ...TIM,
  SMALL,
  MEADOW_PAGE,
  CLIMBING,
  CRAFT_PAGE,
  VILLAGE_PAGE,
  BRIDGES_PAGE,
  FIREFALL_PAGE,
  ECOLOGY_PAGE,
  ...SEQ_PAGES,
].forEach(c => (by[c.id] = subject(c)));
TOOLS.forEach(c => (by[c.id] = c));
by.archive = ARCHIVE_PAGE;
by.timeline = { ...TIMELINE, ...FACTS.timeline };

// The sections, in the order of the tabs: address, name, and the pages in parts, each part with a heading over its tiles.
// hero: a section that opens with one large picture. home: a page that is itself the opening of its section.
// folds: pages that show in the row of tabs only while the first one of them, or one of its own, is open
const SECTIONS = [
  {
    id: 'land',
    nav: 'Geology and climate',
    parts: [
      ['Rock and ice', 'making rock ice rockfall lidar line'],
      ['Weather, water, and fire', 'climate snow rivers air fire sat'],
    ],
  },
  {
    id: 'key',
    nav: 'Plants and animals',
    parts: [
      ['Explore by group', 'mammals birds water small forest plants meadows links'],
      [
        'Species with a page of their own',
        'bear deer bighorn fisher pika bats falcon owl nutcracker dipper frog oak snowplant sequoia',
      ],
      ['More about the giant sequoias', 'seq_clark seq_emblem seq_cone seq_fire seq_groves seq_future'],
    ],
    folds: [
      'mammals bear deer bighorn fisher pika bats',
      'birds falcon owl nutcracker dipper',
      'water frog',
      'small',
      'forest oak',
      'sequoia seq_clark seq_emblem seq_cone seq_fire seq_groves seq_future',
      'plants snowplant',
      'meadows',
      'links',
    ],
  },
  { id: 'astro', nav: 'Astronomy', hero: 'sky_live', parts: [['', ['night', ...ASTRO_IDS].join(' ')]] },
  {
    id: 'human',
    nav: 'Cultural history',
    home: 'timeline',
    parts: [
      ['First Peoples, conflict, and protection', 'first battalion grant muir park army club borders hetch mather'],
      [
        'Life in the park',
        'lives archive rangers roads bridges pictures oldvillage firefall climbing names oldmap minds people',
      ],
    ],
  },
  { id: 'look', nav: 'Look it up', parts: [['', LOOK_IDS.join(' ')]] },
  { id: 'prog', nav: 'Program development', parts: [['', ['craft', ...PROGRAM_IDS].join(' ')]] },
];
// ch: the pages with a tab. pages: these, and the one that opens the section
export const GR = SECTIONS.map(q => {
  const folds = q.folds && q.folds.map(f => f.split(' ')),
    parts = q.parts.map(([title, ids]) => [title, ids.split(' ')]),
    ch = (folds || parts.map(p => p[1])).flat();
  return { ...q, folds, parts, ch, pages: q.home ? [q.home, ...ch] : ch, ...GROUP[q.id] };
});
GR.forEach(g => g.pages.forEach(id => (by[id].g = g.id)));

// Sections that were joined to another one. An old address still opens the right section.
export const JOINED = { parklife: 'human', time: 'land', life: 'key', seq: 'key' };
export const ALL = GR.flatMap(g => g.pages.map(id => by[id]));
export const get = id => by[id];
// the pages that are about one subject of the park (the tools are not)
export const STORY = ALL.filter(c => c.tell);
