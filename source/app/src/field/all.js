// The opening of “Plants and animals”: the tree of life (life/tree.js), and every species card of the handbook in groups.
// When a branch, a group, a tag or a word is chosen, only the cards that fit are left, and their leaves on the tree stay
// bright. An address such as key.birds opens one group, and one such as key.carnivora one branch.
import { H, fmt } from '../chart.js';
import { get } from '../guide.js';
import { env } from '../kit.js';
import { A, para, btn } from '../tool.js';
import { art } from '../wall.js';
import { ROOT, bareNamed, lifeTree, branchNamed, branchOf, cardsUnder, slugOf, speciesUnder } from '../life/tree.js';
import { FIELD } from './index.js';
import { chips, filters, nothing, pageName, photoOf, shelf } from './cards.js';

// The groups: address, name, the card whose photograph stands for it, the page that holds its cards, which parts of
// that page, one line about it, and a shorter name where the first one is long
export const KINDS = [
  [
    'mammals',
    'Mammals',
    'Coyote',
    'mammals',
    /./,
    'About 90 mammal species live in Yosemite, including 17 species of bats.',
  ],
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

const NAMED = new Map(EVERY.map(k => [k.n, k]));

// middle: puts something between the tree and the cards. first: the group or the branch to open with
export function allSpecies(p, middle, first) {
  const s = H('div', { class: 'sp-all' }, p),
    top = H('div', { class: 'sp-top', id: 'tree' }, s),
    pick = filters(top, EVERY, draw),
    tree = lifeTree(top, NAMED, { pick: choose, open: show }),
    nav = H('div', { class: 'sp-nav' }, s),
    kinds = chips(nav, 'Group', [['', 'All'], ...KINDS.map(q => [q.id, q.short])], v => choose(v)),
    row = shelf(false);
  middle(s);
  const body = H('section', { class: 'species', id: 'species' }, s);
  let kind = '', // a group
    branch = null; // or a branch of the tree

  function draw() {
    const all = !kind && !branch && !pick.chosen(),
      under = branch && cardsUnder(branch),
      left = new Set(),
      short = all && innerWidth <= 700; // on a phone a taste of each group
    let n = 0;
    s.classList.toggle('chosen', !all);
    body.textContent = '';
    row.clear();
    // what fits of each group: [the group, its parts, all its cards], and first the group where the word fits best
    const fitting = KINDS.filter(q => !kind || q.id === kind)
      .map(q => [
        q,
        q.groups
          .map(g => [g.g, pick.fit(q.page, g.cards, `${q.name} ${g.g}`).filter(k => !under || under.has(k.n))])
          .filter(g => g[1].length),
      ])
      .filter(([, parts]) => parts.length)
      .map(([q, parts]) => [q, parts, parts.flatMap(g => g[1])]);
    by(fitting, ([, , cards]) => Math.min(...cards.map(pick.match))).forEach(([q, parts, found]) => {
      n += found.length;
      found.forEach(k => left.add(k.n));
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
    pick.count(n);
    const word = pick.word(),
      more = word && !kind ? bareNamed(word).filter(l => !branch || inside(l, branch)) : [];
    if (more.length) others(more, word);
    else if (!n && branch && !pick.chosen())
      para(
        body,
        `No card yet. The tree of life above shows ${fmt(speciesUnder(branch))} species of this group.`,
        'dim',
      );
    else if (!n) nothing(body);
    // a group stands for its whole branch where the branch holds little else, such as the mammals
    const root = kind && branchOf([...left]),
      whole =
        root && root !== ROOT && [...cardsUnder(root)].filter(c => left.has(c)).length > cardsUnder(root).size * 0.85;
    tree.light(all ? null : left, l =>
      word ? more.includes(l) : pick.chosen() ? false : branch ? true : whole && inside(l, root),
    );
  }
  const inside = (l, n) => l.from >= n.from && l.to <= n.to;
  // species without a card whose name holds the word
  function others(list, word) {
    const el = H('div', { class: 'sp-kind sp-bare' }, body);
    H('h2', {}, H('div', { class: 'sp-head' }, el), 'Species without a card');
    para(
      el,
      `${fmt(list.length)} more on the tree of life ${list.length > 1 ? 'have' : 'has'} “${word}” in the name.`,
      'dim',
    );
    const row = H('div', { class: 'bar' }, el);
    list.slice(0, 60).forEach(l => btn(row, l.name || l.latin, () => tree.show(l)));
    if (list.length > 60) para(el, `The first 60 are listed. A longer word finds fewer.`, 'dim');
  }
  // v: a group, a branch of the tree, or '' for everything
  function choose(v, stay) {
    const node = typeof v === 'object' ? v : null;
    branch = node && node !== ROOT ? node : null;
    kind = node ? '' : v;
    kinds.mark(kind || (branch ? null : ''));
    if (!node) tree.go(kind ? branchOf(KINDS.find(q => q.id === kind).cards.map(k => k.n)) : ROOT, stay);
    draw();
    if (stay) return;
    A.address('key' + (branch ? '.' + slugOf(branch) : kind && '.' + kind));
    if (!node) top.scrollIntoView();
  }
  // a species that was pressed on the tree
  function show(k) {
    pick.clear();
    draw();
    row.open(k.n)?.scrollIntoView({ block: 'center' });
  }
  const start = first && branchNamed(first);
  if (KINDS.some(q => q.id === first) || !start) choose(KINDS.some(q => q.id === first) ? first : '', true);
  else {
    tree.go(start, true);
    choose(start, true);
  }

  // the row of groups hangs over the cards when the tree has gone up
  const seen = new IntersectionObserver(([e]) => nav.classList.toggle('on', !e.isIntersecting), {
    rootMargin: '-100px 0px 0px',
  });
  seen.observe(tree.box);
  A.on(() => seen.disconnect());
}
