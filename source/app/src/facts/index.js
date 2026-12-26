// All facts of the guide in one list, with helpers to find one.
import { LAND } from './land.js';
import { NIGHT } from './night.js';
import { LIFE } from './life.js';
import { KEY } from './key.js';
import { HUMAN } from './human.js';
import { TIME } from './time.js';
import { HISTORY } from './history.js';
import { PARK_HISTORY } from './parkhistory.js';
import { CRAFT } from './craft.js';
import { VILLAGE } from './village.js';
import { FIREFALL } from './firefall.js';
import { LIVES } from '../lives/facts.js';
import { BRIDGE_FACTS } from '../bridges/facts.js';
import { FIELD } from '../field/index.js';
import { ECOLOGY } from '../ecology/facts.js';
import { MEADOW_FACTS } from '../meadow/facts.js';
import { SEQ_FACTS } from '../sequoia/facts.js';
import { ASTRO } from '../astro/facts.js';
import { sourceOf } from './sources.js';
import { CLIMBING_FACTS } from '../climbing/facts.js';

export const FACTS = {
  ...ASTRO,
  ...LAND,
  ...NIGHT,
  ...LIFE,
  ...KEY,
  ...HUMAN,
  climbing: CLIMBING_FACTS,
  ...HISTORY,
  ...PARK_HISTORY,
  ...TIME,
  ...CRAFT,
  ...VILLAGE,
  ...FIREFALL,
  ...LIVES,
  ...BRIDGE_FACTS,
  ...ECOLOGY,
  ...MEADOW_FACTS,
  ...SEQ_FACTS,
};
// The facts on the species cards follow the facts of their page, under the name of the species. They are marked, so
// that the list of facts on the page can leave them on the cards.
for (const [page, field] of Object.entries(FIELD)) {
  const more = field.groups
    .flatMap(g => g.cards)
    .filter(k => k.facts.length)
    .map(k => [k.n, k.facts, true]);
  FACTS[page] = { ...FACTS[page], facts: [...FACTS[page].facts, ...more] };
}

// one entry for each fact. id is the page and the number of the fact on it, for example bear.f12
export const LIST = Object.entries(FACTS).flatMap(([page, c]) => {
  let n = 0;
  return c.facts.flatMap(([heading, facts, card]) =>
    facts.map(([text, more, keys]) => ({
      id: `${page}.f${++n}`,
      page,
      heading,
      card,
      text,
      more,
      sources: keys.split(' ').filter(Boolean).map(sourceOf),
    })),
  );
});
const byId = new Map(LIST.map(f => [f.id, f]));
export const factById = id => byId.get(id);
export const factsOf = page => LIST.filter(f => f.page === page);

// a fact named in another file as 'page|first words of the fact'
export const factNamed = ref => {
  const [page, start] = ref.split('|');
  return LIST.find(f => f.page === page && f.text.startsWith(start));
};
