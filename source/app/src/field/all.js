// The “Key species” page: every species card of the handbook, in groups.
// It opens with a picture for each group, a few words, and then all the cards. When a group, a tag or a word is chosen,
// only the cards that fit are left. An address such as key.birds opens one group.
import { H } from '../chart.js';
import { get } from '../guide.js';
import { env } from '../kit.js';
import { A, para, btn } from '../tool.js';
import { art } from '../wall.js';
import { FIELD } from './index.js';
import { chips, filters, nothing, pageName, photoOf, shelf } from './cards.js';

// The groups: address, name, the card whose photograph stands for it, the page that holds its cards, which parts of
// that page, one line about it, and a shorter name where the first one is long
export const KINDS = [
  ['mammals', 'Mammals', 'Coyote', 'mammals', /./, 'About 90 mammal species live in Yosemite, including 17 species of bats.'],
  ['birds', 'Birds', 'Steller’s Jay', 'birds', /./, 'Observers have recorded 262 bird species in Yosemite.'],
  [
    'amphibians',
    'Amphibians',
    'Yosemite toad',
    'water',
    /^(Frogs|Salamanders)/,
    'Yosemite has 11 native species of frogs, toads, and salamanders, plus the introduced American bullfrog.',
  ],
  [
    'reptiles',
    'Reptiles',
    'Sierra mountain kingsnake',
    'small',
    /^(Snakes|Turtle)/,
    'Yosemite has 22 reptile species: 13 snakes, 8 lizards, and 1 turtle.',
  ],
  [
    'fish',
    'Fish',
    'Rainbow trout',
    'water',
    /fish$/,
    'Six fish species are native, and none lived naturally in the high lakes. People introduced the rest.',
  ],
  [
    'insects',
    'Insects and other small animals',
    'Edith’s checkerspot',
    'small',
    /^(?!Snakes|Turtle)/,
    'No complete count of Yosemite’s insects exists, though 134 butterfly species are on record.',
    'Insects and more',
  ],
  [
    'trees',
    'Trees',
    'Sierra juniper',
    'forest',
    /./,
    'About 35 tree species grow wild here, each within its own elevation range.',
  ],
  [
    'shrubs',
    'Shrubs',
    'Western redbud',
    'plants',
    /^Shrubs/,
    'Shrubs span every zone, from hot foothills to the last low bushes near tree line.',
  ],
  [
    'flowers',
    'Wildflowers',
    'Mariposa lilies',
    'plants',
    /^(Wildflowers|Flowers|Forest plants|Rare)/,
    'Yosemite has about 1,500 species of flowering plants. Locations of rare species are omitted to protect them.',
  ],
  [
    'grasses',
    'Grasses, ferns, mosses, and weeds',
    'Giant chain fern',
    'plants',
    /^(Grasses|Ferns|Mosses|Weeds|Invasive)/,
    'Plants of meadows, shade, and wet ground, along with non-native weeds. In total, 275 plant species in Yosemite are non-native.',
    'Grasses and ferns',
  ],
  [
    'fungi',
    'Fungi and lichens',
    'Wolf lichen',
    'plants',
    /^(Fungi|Lichens)/,
    'A 2013 survey recorded 562 lichen species in Yosemite.',
  ],
].map(([id, name, face, page, mine, line, short = name]) => {
  const groups = FIELD[page].groups.filter(g => mine.test(g.g)),
    cards = groups.flatMap(g => g.cards);
  return { id, name, short, page, line, groups, cards, face: cards.find(k => k.n === face) };
});
const EVERY = KINDS.flatMap(q => q.cards);

// A card with a page of its own is shown large, with the picture and the first number of that page. Where the page is
// about something else as well: another picture, and which number
const LARGE = {
  'Mountain lion': [null, 2],
  'Acorn Woodpecker': ['acornwp', 3],
  'California black oak': ['oakleaf', 0],
  'Whitebark pine': ['whitebark', 5],
};
function large(b, k, facts, a) {
  const page = get(k.page),
    [picture, number] = LARGE[k.n] || [undefined, 0],
    [big, words] = page.glance[number];
  a.classList.add('large');
  b.className = 'tile';
  if (picture === null) H('img', { src: photoOf(k).src, alt: '', loading: 'lazy' }, b);
  else if (picture) art(b, picture, { pics: [picture] }, env.D);
  else art(b, k.page, page, env.D);
  const t = H('span', { class: 'tx' }, b);
  H('strong', {}, t, k.n);
  const line = H('span', {}, t);
  H('b', {}, line, big);
  line.append(' ' + words);
  if (k.t.includes('P')) H('span', { class: 'sp-risk' }, t, 'At risk');
  btn(a, pageName(k.page), () => A.go(k.page));
}
// large ones first, then the other photographs, and last the cards that are only words
const rank = k => (k.page ? 0 : !k.s ? 3 : photoOf(k) || k.el ? 1 : 2);
const by = (list, f) =>
  list
    .map(v => [f(v), v])
    .sort((a, b) => a[0] - b[0])
    .map(v => v[1]);

// middle: puts something between the pictures of the groups and the cards. first: the group to open with
export function allSpecies(p, middle, first) {
  const s = H('div', { class: 'sp-all' }, p),
    top = H('div', { class: 'sp-top' }, s),
    pick = filters(top, EVERY, draw),
    tiles = H('div', { class: 'sp-kinds' }, top),
    nav = H('div', { class: 'sp-nav' }, s),
    kinds = chips(nav, 'Group', [['', 'All'], ...KINDS.map(q => [q.id, q.short])], v => choose(v)),
    row = shelf(false);
  middle(s);
  const body = H('section', { class: 'species', id: 'species' }, s);
  let kind = '';

  const tile = (name, count, picture, f) => {
    const b = H('button', { type: 'button', class: 'tile' }, tiles);
    picture(b);
    const t = H('span', { class: 'tx' }, b);
    H('strong', {}, t, name);
    H('span', {}, t, `${count} cards`);
    b.addEventListener('click', f);
  };
  KINDS.forEach(q =>
    tile(
      q.name,
      q.cards.length,
      b => H('img', { src: photoOf(q.face).src, alt: '' }, b),
      () => choose(q.id),
    ),
  );
  tile(
    'With a full page',
    EVERY.filter(k => k.page).length,
    b => art(b, 'owl', get('owl'), env.D),
    () => {
      pick.choose('F');
      draw();
      top.scrollIntoView();
    },
  );

  function draw() {
    const all = !kind && !pick.chosen(),
      short = all && innerWidth <= 700; // on a phone a taste of each group
    let n = 0;
    s.classList.toggle('chosen', !all);
    body.textContent = '';
    row.clear();
    // what fits of each group: [the group, its parts, all its cards], and first the group where the word fits best
    const fitting = KINDS.filter(q => !kind || q.id === kind)
      .map(q => [q, q.groups.map(g => [g.g, pick.fit(q.page, g.cards, `${q.name} ${g.g}`)]).filter(g => g[1].length)])
      .filter(([, parts]) => parts.length)
      .map(([q, parts]) => [q, parts, parts.flatMap(g => g[1])]);
    by(fitting, ([, , cards]) => Math.min(...cards.map(pick.match))).forEach(([q, parts, found]) => {
      n += found.length;
      const el = H('div', { class: 'sp-kind' }, body),
        head = H('div', { class: 'sp-head' }, el);
      H('h2', {}, head, q.name);
      para(head, `${found.length} card${found.length > 1 ? 's' : ''}`, 'dim');
      para(head, q.line);
      btn(head, pageName(q.page), () => A.go(q.page));
      // a group that was chosen is shown in its parts
      (kind ? parts : [['', found]]).forEach(([name, cards]) => {
        if (name) H('h3', {}, el, name);
        const grid = H('div', { class: 'sp-grid' }, el);
        let room = short ? 12 : Infinity;
        by(cards, k => rank(k) + (pick.match(k) > 1 ? 4 : 0)).forEach(k => {
          // a large card takes the room of four, and only two of them stand in a short list
          const need = k.page ? 4 : 1;
          if (room < need || (short && k.page && room <= 4)) return;
          room -= need;
          row.card(grid, q.page, k, k.page ? large : undefined);
        });
        if (cards.length > grid.children.length)
          btn(el, `Show all ${cards.length}`, () => choose(q.id)).classList.add('sp-more');
      });
    });
    if (!pick.count(n)) nothing(body);
  }
  function choose(v, stay) {
    kind = v;
    kinds.mark(v);
    draw();
    if (stay) return;
    A.address('key' + (v ? '.' + v : ''));
    top.scrollIntoView();
  }
  choose(KINDS.some(q => q.id === first) ? first : '', true);

  // the row of groups comes down when the pictures of the groups have gone up
  const seen = new IntersectionObserver(([e]) => nav.classList.toggle('on', !e.isIntersecting), {
    rootMargin: '-100px 0px 0px',
  });
  seen.observe(tiles);
  A.on(() => seen.disconnect());
}
