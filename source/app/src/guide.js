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
import { FIREFALL_PAGE } from './firefall/page.js';
import { TIMELINE } from './history/timeline.js';
import { HISTORY_PAGES } from './history/pages.js';
import { TOOLS, LOOK_IDS, PROGRAM_IDS } from './learn.js';
import { ECOLOGY_PAGE } from './ecology/page.js';
import { SEQ_PAGES } from './sequoia/pages.js';
import { STOPS } from './stops.js';
import { FACTS } from './facts/index.js';
import { GROUP } from './facts/tools.js';

// [the name on the tab, the name at the top of the page], where they differ from the chapter files
const NAMES = {
  ice: ['Ice', 'Ice and glaciers'],
  climate: ['Weather', 'Weather and climate'],
  rivers: ['Rivers', 'Rivers and waterfalls'],
  air: ['Air and sound', 'Air and sound'],
  forest: ['Trees', 'Trees of Yosemite'],
  plants: ['Plants', 'Plants and meadows'],
  small: ['Reptiles and insects', 'Reptiles, butterflies, and other small animals'],
  water: ['Fish and frogs', 'Lakes, fish, and frogs'],
  links: ['Ecology', 'Ecology'],
  sequoia: ['The tree', 'Giant sequoia'],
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
    s: c.s.map((s, i) => ({ ...s, t: f.scenes ? f.scenes[i] : s.t })),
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
  ...HISTORY_PAGES,
  ...TIM,
  SMALL,
  CLIMBING,
  CRAFT_PAGE,
  VILLAGE_PAGE,
  FIREFALL_PAGE,
  ECOLOGY_PAGE,
  ...SEQ_PAGES,
].forEach(c => (by[c.id] = subject(c)));
TOOLS.forEach(c => (by[c.id] = c));
by.timeline = { ...TIMELINE, ...FACTS.timeline };

// the sections that open with one large picture
const HERO = { life: 'living', astro: 'sky_live' };
export const GR = [
  ['land', 'Geology and climate', 'making rock ice rockfall climate snow rivers air'.split(' ')],
  ['life', 'Living park', 'fire forest plants birds mammals small water links'.split(' ')],
  [
    'key',
    'Key species',
    'bear deer bighorn fisher pika bats falcon owl nutcracker dipper frog oak snowplant'.split(' '),
  ],
  ['seq', 'Sequoias', 'sequoia seq_clark seq_emblem seq_cone seq_fire seq_groves seq_future'.split(' ')],
  ['astro', 'Astronomy', ['night', ...ASTRO_IDS]],
  [
    'human',
    'Cultural history',
    (
      'timeline first battalion grant muir park army club borders hetch mather ' +
      'rangers roads pictures oldvillage firefall climbing names minds people'
    ).split(' '),
  ],
  ['time', 'Time machine', 'sat oldmap lidar line'.split(' ')],
  ['look', 'Look it up', LOOK_IDS],
  ['prog', 'Program development', ['craft', ...PROGRAM_IDS]],
].map(([id, nav, ch]) => ({ id, nav, ch, hero: HERO[id], ...GROUP[id] }));
GR.forEach(g => g.ch.forEach(id => (by[id].g = g.id)));

// Sections that were joined to another one. An old address still opens the right section.
export const JOINED = { parklife: 'human' };
export const ALL = GR.flatMap(g => g.ch.map(id => by[id]));
export const get = id => by[id];
// the pages that are about one subject of the park (the tools are not)
export const STORY = ALL.filter(c => c.tell);
