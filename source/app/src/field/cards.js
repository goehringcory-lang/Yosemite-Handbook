// The species cards: a row of filters, one card for each kind of animal or plant, and under a pressed card all that is
// known about it. A subject page shows its own cards. The “Key species” tab shows all of them together.
// An address such as mammals.sp-mountain-lion, or one of a fact that stands on a card, opens that card.
// The cards themselves are in the files beside this one.
import { H, fmt } from '../chart.js';
import { LZ } from '../data.js';
import { get } from '../guide.js';
import { credit } from '../meet.js';
import { plate, drawings, strip } from '../trees/plate.js';
import { A, para, btn } from '../tool.js';
import { factsOf } from '../facts/index.js';
import { factCard, section } from '../page.js';
import { FIELD } from './index.js';

const TAGS = { K: 'Key to the park', P: 'At risk', S: 'Mostly in the Sierra', H: 'Part of history', V: 'Visitors ask' };
const fungi = group => /^(Fungi|Lichens)/.test(group);
// the parts of the list of all species: name, the page that holds the cards, and which groups of that page
const KINDS = [
  ['Mammals', 'mammals'],
  ['Birds', 'birds'],
  ['Frogs, salamanders and fish', 'water'],
  ['Reptiles, insects and more', 'small'],
  ['Trees', 'forest'],
  ['Shrubs, flowers and grasses', 'plants', g => !fungi(g)],
  ['Fungi and lichens', 'plants', fungi],
];

export const cardsOf = page => (FIELD[page] ? FIELD[page].groups.flatMap(g => g.cards) : []);
export const countCards = () => Object.keys(FIELD).reduce((n, page) => n + cardsOf(page).length, 0);
export const slug = name =>
  name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// what opens a card, by the addresses that name it. Made anew for each page that is drawn.
let openers = new Map();
export const reveal = h => openers.get(h)?.();

let pictured = null;
function photoOf(k) {
  if (!k.s) return null;
  pictured ||= new Map(LZ('sp').sp.map(q => [q.s, q]));
  const q = pictured.get(k.s) || LZ('field').p[k.s];
  if (!q) return null;
  const by = credit({ by: q.by, lic: q.l }, '', true);
  const far = { 1: 'Taken elsewhere in the West', 2: 'Taken elsewhere in North America' }[q.west];
  return { src: q.p, credit: far ? `${by}. ${far}` : by };
}

function detail(k, facts, close) {
  const d = H('div', { class: 'sp-d' }),
    pic = photoOf(k);
  if (pic || k.el) {
    const f = H('figure', {}, d);
    if (pic) {
      H('img', { src: pic.src, alt: k.n, width: 360, height: 360 }, f);
      H('figcaption', {}, f, pic.credit);
    }
    if (k.el) drawings(f, k.el);
  }
  const t = H('div', {}, d);
  H('h3', {}, t, k.n);
  if (k.s) para(t, k.s, 'sp-sci');
  if (k.t) {
    const tags = H('p', { class: 'sp-tags' }, t);
    [...k.t].forEach(x => H('span', { class: x === 'P' ? 'risk' : null }, tags, TAGS[x]));
  }
  const dl = H('dl', {}, t);
  [
    ['How to know it', k.know],
    ['Where', k.where],
    ['Status', k.st],
    ['Why it matters', k.why],
    ['Our own count (not published)', k.ours?.replace(/^Our count: /, '')],
  ].forEach(([label, text]) => {
    if (!text) return;
    H('dt', {}, dl, label);
    H('dd', {}, dl, text);
    if (label === 'Where' && k.el) {
      H('dt', {}, dl, 'Elevation');
      strip(H('dd', {}, dl), k.el);
    }
  });
  if (k.general) para(t, 'The field mark is general knowledge. We did not check it against a source.', 'dim');
  if (facts.length) {
    const w = H('div', { class: 'sp-facts' }, t);
    facts.forEach(f => factCard(w, f));
  }
  const bar = H('div', { class: 'bar' }, t);
  if (k.page) {
    const { nav, title } = get(k.page);
    btn(bar, `More on the ${/^The /.test(nav) ? title : nav} page`, () => A.go(k.page), true);
  }
  btn(bar, 'Close', close);
  return d;
}

// the facts on the cards of a page, by the name on the card
const factsByName = new Map();
function cardFacts(page) {
  if (!factsByName.has(page)) {
    const mine = new Map();
    factsOf(page).forEach(f => {
      if (!f.card) return;
      if (!mine.has(f.heading)) mine.set(f.heading, []);
      mine.get(f.heading).push(f);
    });
    factsByName.set(page, mine);
  }
  return factsByName.get(page);
}

// A row of filters and the cards under it. sets: [{ label, page, groups }]. One set is shown in full. Several sets are
// shown a few cards at a time, until one kind, a tag or a word is chosen. here: whether the cards belong to the page.
function deck(s, sets, here) {
  const bar = H('div', { class: 'sp-bar' }, s),
    find = H('input', { type: 'search', placeholder: 'Find a name or a word', 'aria-label': 'Find a species' }, bar),
    count = H('p', { class: 'dim', role: 'status' }, bar),
    rows = H('div', { class: 'sp-rows' }, s),
    body = H('div', {}, s),
    all = sets.flatMap(set => set.groups.flatMap(g => g.cards)),
    words = new Map();
  let kind = '',
    tag = '',
    shown = new Map(),
    shut = null;

  const wordsOf = (set, group, k) => {
    if (!words.has(k)) {
      const facts = (cardFacts(set.page).get(k.n) || []).map(f => f.text).join(' ');
      words.set(k, [k.n, k.s, k.know, k.where, k.why, group, set.label, facts].join(' ').toLowerCase());
    }
    return words.get(k);
  };

  function card(grid, set, k) {
    const address = `${set.page}.sp-${slug(k.n)}`,
      facts = cardFacts(set.page).get(k.n) || [],
      a = H('article', { class: k.s ? 'sp' : 'sp topic', id: here ? address : null }, grid),
      b = H('button', { type: 'button', class: 'sp-b', 'aria-expanded': 'false' }, a);
    if (k.s) {
      const pic = photoOf(k);
      if (pic) H('img', { src: pic.src, alt: '', loading: 'lazy', width: 360, height: 360 }, b);
      else if (k.el) plate(b, k.el[0], true);
      else H('span', { class: 'sp-no' }, b, k.s.split(',')[0]);
    }
    H('strong', {}, b, k.n);
    H('span', { class: 'sp-k' }, b, k.know || facts[0]?.text || '');
    if (k.t.includes('P')) H('span', { class: 'sp-risk' }, b, 'At risk');

    let open = null;
    const close = () => {
      if (!open) return;
      open.remove();
      open = shut = null;
      a.classList.remove('open');
      b.setAttribute('aria-expanded', 'false');
    };
    const show = () => {
      if (open) return a;
      shut?.();
      a.classList.add('open');
      b.setAttribute('aria-expanded', 'true');
      open = a.appendChild(detail(k, facts, () => (close(), b.focus())));
      shut = close;
      return a;
    };
    b.addEventListener('click', () => {
      show();
      if (here) A.address(address);
      a.scrollIntoView({ block: 'nearest' });
    });
    shown.set(k.n, show);
  }

  const draw = () => {
    const word = find.value.trim().toLowerCase(),
      few = sets.length > 1 && !kind && !tag && !word;
    let n = 0;
    body.textContent = '';
    shown = new Map();
    shut = null;
    sets.forEach(set => {
      if (kind && set.label !== kind) return;
      const groups = set.groups
        .map(g => ({
          g: g.g,
          cards: g.cards.filter(k => (!tag || k.t.includes(tag)) && (!word || wordsOf(set, g.g, k).includes(word))),
        }))
        .filter(g => g.cards.length);
      const found = groups.flatMap(g => g.cards);
      if (!found.length) return;
      n += found.length;
      const box = H('div', { class: 'sp-kind' }, body);
      if (set.label) H('h3', {}, box, `${set.label} (${found.length})`);
      if (few) {
        // a taste of each kind: cards with a photograph first
        const grid = H('div', { class: 'sp-grid sp-few' }, box);
        [...found.filter(photoOf), ...found.filter(k => !photoOf(k))].slice(0, 6).forEach(k => card(grid, set, k));
        btn(box, `Show all ${found.length}`, () => choose(set.label, tag, true)).classList.add('sp-all');
        return;
      }
      groups.forEach(g => {
        const el = H('div', { class: 'sp-group' }, box);
        H(set.label ? 'h4' : 'h3', {}, el, g.g);
        const grid = H('div', { class: 'sp-grid' }, el);
        g.cards.forEach(k => card(grid, set, k));
      });
    });
    if (!n) para(body, 'Nothing matches. Try a shorter word, or choose All.', 'dim');
    count.textContent = n === all.length ? `${fmt(n)} cards` : `${fmt(n)} of ${fmt(all.length)} cards`;
  };

  const chips = (label, choices, pick) => {
    const row = H('div', { class: 'sp-chips', role: 'group', 'aria-label': label }, rows);
    choices.forEach(([value, text]) => {
      const b = H('button', { type: 'button', 'data-value': value }, row, text);
      b.addEventListener('click', () => pick(value));
    });
    return row;
  };
  const kinds =
      sets.length > 1 && chips('Kind', [['', 'All kinds'], ...sets.map(x => [x.label, x.label])], v => choose(v, tag)),
    tags = chips(
      'Show',
      [['', 'All'], ...Object.entries(TAGS).filter(([key]) => all.some(k => k.t.includes(key)))],
      v => choose(kind, v),
    );
  function choose(nextKind, nextTag, top) {
    kind = nextKind;
    tag = nextTag;
    [
      [kinds, kind],
      [tags, tag],
    ].forEach(([row, on]) => row && [...row.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.value === on)));
    draw();
    if (top) s.scrollIntoView();
  }
  find.addEventListener('input', draw);
  choose('', '');

  return name => {
    find.value = '';
    choose('', '');
    return shown.get(name)?.();
  };
}

// the cards of a subject page, between its overview and its facts
export function species(p, c) {
  const field = FIELD[c.id];
  if (!field) return;
  openers = new Map();
  const s = section(p, field.title, 'species', 'species');
  para(s, field.lede, 'lede');
  const open = deck(s, [{ page: c.id, groups: field.groups }], true);
  cardsOf(c.id).forEach(k => {
    openers.set(`${c.id}.sp-${slug(k.n)}`, () => open(k.n)?.scrollIntoView({ block: 'start' }));
    (cardFacts(c.id).get(k.n) || []).forEach(f => openers.set(f.id, () => open(k.n)));
  });
}

// every card of the handbook in one list, for the “Key species” tab
export function allSpecies(p) {
  const s = section(p, 'Species of Yosemite', 'species', 'species');
  para(
    s,
    'Every plant and animal that this handbook has a card for, from the big ones to the small. Choose a kind, or type a name. Press a card for how to know it, where it lives and facts to use.',
    'lede',
  );
  const sets = KINDS.map(([label, page, mine]) => ({
    label,
    page,
    groups: FIELD[page].groups.filter(g => !mine || mine(g.g)),
  }));
  deck(s, sets, false);
}
