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
import { sourceOf } from './sources.js';

export const FACTS = {
  ...LAND,
  ...NIGHT,
  ...LIFE,
  ...KEY,
  ...HUMAN,
  ...HISTORY,
  ...PARK_HISTORY,
  ...TIME,
  ...CRAFT,
  ...VILLAGE,
  ...FIREFALL,
};

// one entry for each fact. id is the page and the number of the fact on it, for example bear.f12
export const LIST = Object.entries(FACTS).flatMap(([page, c]) => {
  let n = 0;
  return c.facts.flatMap(([heading, facts]) =>
    facts.map(([text, more, keys]) => ({
      id: `${page}.f${++n}`,
      page,
      heading,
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
