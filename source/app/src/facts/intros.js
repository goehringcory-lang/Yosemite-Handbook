// The introduction of each subject page, shown before its facts as its Overview.
// One entry for each page, by its id in guide.js: text is a list of paragraphs, and src is a list of keys from
// sources.js, separated by spaces.
import { LONG } from './intros_long.js';
import { ASTRO_INTRO } from '../astro/facts.js';
import { CLIMBING_OVERVIEW } from '../climbing/overview.js';
import { ECOLOGY_INTRO } from '../ecology/intro.js';
import { MEADOW_INTRO } from '../meadow/facts.js';
import { SEQ_INTRO } from '../sequoia/intro.js';
import { FIRE } from './fire.js';
import { BEAR } from './bear.js';
import { TREES_PAGE } from './trees.js';
import { LIVES_INTRO } from '../lives/facts.js';
import { BRIDGE_INTRO } from '../bridges/facts.js';

// these stand on the opening pages of the sections: see overviews.js
const GROUPS = ['land', 'life', 'key', 'human', 'time', 'timeline'];

export const INTRO = {
  ...ASTRO_INTRO,
  ...Object.fromEntries(Object.entries(LONG).filter(([id]) => !GROUPS.includes(id))),
  bear: { text: BEAR.intro },
  links: ECOLOGY_INTRO,
  meadows: MEADOW_INTRO,
  ...SEQ_INTRO,
  fire: FIRE.intro,
  climbing: CLIMBING_OVERVIEW,
  lives: LIVES_INTRO,
  bridges: BRIDGE_INTRO,
  forest: TREES_PAGE.intro,
};
