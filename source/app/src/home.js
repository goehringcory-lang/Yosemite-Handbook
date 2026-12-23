// The front page, and the opening page of each group of tabs.
import { H, fmt } from './chart.js';
import { GR, get } from './guide.js';
import { env, calm } from './kit.js';
import { el } from './picture.js';
import { A, para, btn, heading } from './tool.js';
import { HOME } from './facts/tools.js';
import { OVERVIEW } from './facts/overviews.js';
import { LIST, factNamed } from './facts/index.js';
import { factCard, glance, jump, overview, section, tips } from './page.js';
import { wall } from './wall.js';
import { name, line } from './name.json';
import { allSpecies, KINDS } from './field/all.js';
import { dragline } from './history/dragline.js';

const shuffled = L =>
  L.map(v => [Math.random(), v])
    .sort((a, b) => a[0] - b[0])
    .map(v => v[1]);

// six facts at a time, with a button for others
function someFacts(p, title, all, n = 6) {
  const s = section(p, title, 'some', 'facts'),
    w = H('div', { class: 'grid3', 'aria-live': 'polite' }, s);
  let rest = [];
  const draw = () => {
    if (rest.length < n) rest = [...rest, ...shuffled(all.filter(f => !rest.includes(f)))];
    w.textContent = '';
    rest.splice(0, n).forEach(f => factCard(w, f, { from: true }));
  };
  draw();
  const b = H('div', { class: 'bar' }, s);
  if (all.length > n) btn(b, 'Show other facts', draw, true);
  btn(b, `See all ${fmt(LIST.length)} facts`, () => A.go('facts'));
  return s;
}

export function home({ panel, below, band, find }) {
  const o = H('div', { class: 'over' }, el.bar);
  H('h1', { class: 'hero' }, o, name);
  para(o, line, 'under');
  const down = H('button', { type: 'button', class: 'down' }, panel, 'The park in numbers, facts and stories');
  const t = H('div', { class: 'ptop' }, panel);
  down.addEventListener('click', () => t.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }));
  para(t, HOME.what, 'lede');
  const i = H(
    'input',
    {
      type: 'search',
      class: 'bigfind',
      placeholder: 'Search: bears, Half Dome, snow, 1997',
      'aria-label': 'Search the handbook',
    },
    o,
  );
  i.addEventListener('input', () => {
    find(i.value);
    i.value = '';
  });
  i.addEventListener('keydown', e => e.key === 'Enter' && find(''));
  H('h2', {}, t, 'Yosemite at a glance');
  glance(t, HOME.glance);

  someFacts(below, 'Facts to start with', HOME.top.map(factNamed));
  const s = section(below, 'Choose a subject', 'subjects');
  const w = H('div', { class: 'subj' }, s);
  GR.forEach(g => {
    const d = H('div', {}, w),
      h = H('h3', {}, d);
    H('button', { type: 'button', class: 'plain' }, h, g.nav).addEventListener('click', () => A.go(g.id));
    para(d, g.what);
    const links = (list, name, to) => {
      const l = H('div', { class: 'links' }, d);
      list.forEach(v => btn(l, name(v), () => A.go(to(v))));
    };
    // the groups of species first, and then the pages about one of them
    if (g.id === 'key')
      links(
        KINDS,
        q => q.short,
        q => 'key.' + q.id,
      );
    links(
      g.ch,
      id => get(id).nav,
      id => id,
    );
  });
  const m = new Date().getMonth() + 1,
    notes = env.D.notes.n.filter(q => q[0] === m);
  if (notes.length) {
    const q = notes[new Date().getDate() % notes.length],
      a = H('article', { class: 'nbk' }, section(below, 'This month in the ranger notebook'));
    H('h3', {}, a, `${q[3]} (${q[2]})`);
    para(a, q[4]);
    para(a, q[5], 'cite');
    btn(a, 'Open this day in history', () => A.go('day'));
  }
  const f = H('div', { class: 'pn' }, below);
  btn(f, 'About this handbook, its data and its limits', () => A.go('about'));
  tips(band, { nav: 'Yosemite', tips: HOME.tips });
}

// The opening page of a group: a picture for every page in it, an overview, then a few facts. rest: what an address
// such as time.battalion (a date) or key.birds (a group of species) asks for
export function group(g, { below, band, rest }) {
  const words = p => overview(p, OVERVIEW[g.id]);
  if (g.id === 'key') {
    jump(heading(below, g), [
      ['Overview', '#overview'],
      ['Facts to start with', '#facts'],
      ['Tips for programs', '#tips'],
    ]);
    allSpecies(below, words, rest);
  } else {
    const w = H('div', { class: 'wallp' }, below);
    // a section that opens with a large picture has its name over that picture
    if (g.hero) {
      const o = H('div', { class: 'over' }, el.bar);
      H('h1', { class: 'hero' }, o, g.title || g.nav);
      para(o, g.what, 'under');
    }
    wall(w, g, A, env.D);
    if (g.id === 'time') dragline(w, rest); // the Time machine page opens with its line of dates
    words(below);
  }
  if (g.top)
    someFacts(below, 'Facts to start with', [
      ...g.top.map(factNamed),
      ...LIST.filter(f => g.ch.includes(f.page) && !f.card && !g.top.some(t => factNamed(t) === f)),
    ]);
  tips(band, { nav: g.nav, tips: g.tips });
}
