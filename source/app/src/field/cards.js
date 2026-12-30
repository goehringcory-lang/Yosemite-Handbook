// The species cards: a row of filters, one card for each kind of animal or plant, and under a pressed card all that is
// known about it. A subject page shows its own cards. The opening of “Plants and animals” shows all of them (all.js).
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
import { sightings } from './sightings.js';
import { notebook, notesOfCard } from '../notebook/notes.js';

// the letters in the tags of a card. F is for a card with a page of its own, N for one with old field notes
const TAGS = {
  K: 'Key to the park',
  P: 'At risk',
  S: 'Mostly in the Sierra',
  H: 'Part of history',
  V: 'Visitors ask',
  F: 'Has a full page',
  N: 'Old field notes',
};
const tagsOf = k => k.t + (k.page ? 'F' : '') + (notesOfCard(k).length ? 'N' : '');

export const cardsOf = page => (FIELD[page] ? FIELD[page].groups.flatMap(g => g.cards) : []);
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
// a page with cards of its own (lives/cards.js) hands in what opens them
export const adopt = own => (openers = own);

let pictured = null;
export function photoOf(k) {
  if (!k.s) return null;
  pictured ||= new Map(LZ('sp').sp.map(q => [q.s, q]));
  const q = pictured.get(k.s) || LZ('field').p[k.s];
  if (!q) return null;
  const by = credit({ by: q.by, lic: q.l }, '', true);
  const far = { 1: 'Taken elsewhere in the West', 2: 'Taken elsewhere in North America' }[q.west];
  return { src: q.p, credit: far ? `${by}. ${far}` : by };
}

export const pageName = id => {
  const { nav, title } = get(id);
  return `${/^The /.test(nav) ? title : nav} page`;
};
function detail(k, facts, here, close) {
  const d = H('div', { class: 'sp-d' }),
    pic = photoOf(k);
  // the left side: the photo, the drawings of a tree, and the map of sightings
  const side = H('div', { class: 'sp-side' }, d);
  if (pic || k.el) {
    const f = H('figure', {}, side);
    if (pic) {
      H('img', { src: pic.src, alt: k.n, width: 360, height: 360 }, f);
      H('figcaption', {}, f, pic.credit);
    }
    if (k.el) drawings(f, k.el);
  }
  sightings(side, slug(k.n), k.n);
  if (!side.children.length) side.remove();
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
  // what early naturalists wrote about it (notebook/notes.js)
  notebook(t, 'From the naturalists’ notebook', notesOfCard(k), { here });
  const bar = H('div', { class: 'bar' }, t);
  if (k.page) btn(bar, `More on the ${pageName(k.page)}`, () => A.go(k.page), true);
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

// a row of round buttons, one of them chosen
export function chips(host, label, choices, pick) {
  const row = H('div', { class: 'sp-chips', role: 'group', 'aria-label': label }, host);
  choices.forEach(([value, text]) => {
    const b = H('button', { type: 'button', 'data-value': value }, row, text);
    b.addEventListener('click', () => pick(value));
  });
  return {
    mark(value) {
      [...row.children].forEach(b => {
        const on = b.dataset.value === value;
        b.setAttribute('aria-pressed', on);
        if (on) row.scrollLeft = b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2;
      });
    },
  };
}

// A box for a word, the tags of these cards, and how many of them fit. changed() is called to draw the cards again.
export function filters(host, all, changed) {
  const bar = H('div', { class: 'sp-bar' }, host),
    find = H('input', { type: 'search', placeholder: 'Find a name or a word', 'aria-label': 'Find a species' }, bar),
    count = H('p', { class: 'dim', role: 'status' }, bar),
    words = new Map();
  let tag = '';
  const choose = value => {
      tag = value;
      tags.mark(value);
    },
    tags = chips(
      bar,
      'Show',
      [['', 'All'], ...Object.entries(TAGS).filter(([key]) => all.some(k => tagsOf(k).includes(key)))],
      value => {
        choose(value);
        changed();
      },
    ),
    word = () => find.value.trim().toLowerCase(),
    wordsOf = (page, k, group) => {
      if (!words.has(k)) {
        const facts = (cardFacts(page).get(k.n) || []).map(f => f.text).join(' '),
          old = notesOfCard(k)
            .map(n => `${n.title} ${n.text} ${n.source}`)
            .join(' ');
        words.set(k, [k.n, k.s, k.know, k.where, k.why, group, facts, old].join(' ').toLowerCase());
      }
      return words.get(k);
    };
  choose('');
  find.addEventListener('input', changed);
  return {
    choose,
    chosen: () => !!(tag || word()),
    word: () => (tag ? '' : word()),
    // how well the word fits: 0 in the name of a card with a page of its own, 1 in another name, 2 only in what is said
    match: k => (!word() ? 0 : !k.n.toLowerCase().includes(word()) ? 2 : k.page ? 0 : 1),
    // the cards of a group that fit. group: the words above it, which are searched as well
    fit: (page, cards, group) =>
      cards.filter(k => (!tag || tagsOf(k).includes(tag)) && (!word() || wordsOf(page, k, group).includes(word()))),
    count(n) {
      count.textContent = n === all.length ? `${fmt(n)} cards` : `${fmt(n)} of ${fmt(all.length)} cards`;
      return n;
    },
    clear() {
      find.value = '';
      choose('');
    },
  };
}

// the front of a card: a picture, the name and how to know it
function front(b, k, facts) {
  if (k.s) {
    const pic = photoOf(k);
    if (pic) H('img', { src: pic.src, alt: '', loading: 'lazy', width: 360, height: 360 }, b);
    else if (k.el) plate(b, k.el[0], true);
    else H('span', { class: 'sp-no' }, b, k.s.split(',')[0]);
  }
  H('strong', {}, b, k.n);
  H('span', { class: 'sp-k' }, b, k.know || facts[0]?.text || '');
  if (k.t.includes('P')) H('span', { class: 'sp-risk' }, b, 'At risk');
}

// Puts cards on the page and opens them, one at a time. here: whether each card has an address on this page
export function shelf(here) {
  let cards = new Map(),
    shut = null;
  return {
    clear() {
      cards = new Map();
      shut = null;
    },
    open: name => cards.get(name)?.(),
    card(grid, page, k, draw = front) {
      const address = `${page}.sp-${slug(k.n)}`,
        facts = cardFacts(page).get(k.n) || [],
        a = H('article', { class: k.s ? 'sp' : 'sp topic', id: here ? address : null }, grid),
        b = H('button', { type: 'button', class: 'sp-b', 'aria-expanded': 'false' }, a);
      draw(b, k, facts, a);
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
        open = a.appendChild(detail(k, facts, address, () => (close(), b.focus())));
        shut = close;
        return a;
      };
      b.addEventListener('click', () => {
        show();
        if (here) A.address(address);
        a.scrollIntoView({ block: 'nearest' });
      });
      cards.set(k.n, show);
    },
  };
}
export const nothing = body => para(body, 'Nothing matches. Try a shorter word, or choose All.', 'dim');

// the cards of a subject page, between its overview and its facts
export function species(p, c) {
  const field = FIELD[c.id];
  if (!field) return;
  openers = new Map();
  const s = section(p, field.title, 'species', 'species'),
    all = cardsOf(c.id),
    row = shelf(true);
  para(s, field.lede, 'lede');
  const pick = filters(s, all, draw),
    body = H('div', {}, s);
  function draw() {
    let n = 0;
    body.textContent = '';
    row.clear();
    field.groups.forEach(g => {
      const found = pick.fit(c.id, g.cards, g.g);
      if (!found.length) return;
      n += found.length;
      const el = H('div', { class: 'sp-group' }, body);
      H('h3', {}, el, g.g);
      const grid = H('div', { class: 'sp-grid' }, el);
      found.forEach(k => row.card(grid, c.id, k));
    });
    if (!pick.count(n)) nothing(body);
  }
  draw();
  const open = name => {
    pick.clear();
    draw();
    return row.open(name);
  };
  all.forEach(k => {
    openers.set(`${c.id}.sp-${slug(k.n)}`, () => open(k.n)?.scrollIntoView({ block: 'start' }));
    (cardFacts(c.id).get(k.n) || []).forEach(f => openers.set(f.id, () => open(k.n)));
  });
}
