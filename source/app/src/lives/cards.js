// Cards for people: a row of filters, one card for each person in groups, and under a pressed card the story of the
// person. They look and work like the species cards, and any page can use them:
//   people(host, { page, title, lede, find, groups, portraits, tags })
// tags: letters and names in place of TAGS. A card can have q: [words, who said it and where], shown under its story,
// src: 'source keys', shown as links at its end, and place: ['pics', id, 'name on it'] in place of a portrait.
// groups is a list of { g, lede, cards } as in people.js. An address such as lives.sp-galen-clark opens a card.
import { H, fmt } from '../chart.js';
import { get } from '../guide.js';
import { A, para, btn } from '../tool.js';
import { factsOf } from '../facts/index.js';
import { factCard, section, sourceLine } from '../page.js';
import { sourceOf } from '../facts/sources.js';
import { chips, slug, adopt, nothing } from '../field/cards.js';
import { pictureOf, creditOf } from '../history/visuals.js';
import { notebook, notesBy, notesOn } from '../notebook/notes.js';

// the letters in the tags of a card
export const TAGS = {
  W: 'Women',
  I: 'Came from another country',
  P: 'On the map',
  V: 'Something to see today',
};

// The picture of a person: { src, credit, url, alt, note }. A portrait goes before a picture that the handbook already has.
function pictureFor(k, portraits) {
  const own = portraits[slug(k.n)];
  if (own)
    return {
      src: own.u,
      credit: `${[own.t, own.a, own.d, own.s].filter(Boolean).join('. ')}. ${own.r}`,
      url: own.l,
      alt: own.alt || k.n,
      note: own.note,
      license: own.ru,
      at: own.at,
    };
  // place: a picture of the climb or of a tool stands in while there is no portrait, with its name on it
  const from = k.pic || k.place;
  if (!from) return null;
  const p = pictureOf(...from),
    url = p.page || p.l;
  return {
    src: p.u || p.l,
    credit: creditOf(from[0], from[1]),
    url: /^https/.test(url) ? url : null,
    alt: p.alt || p.t || k.n,
    note: k.pic ? k.note : `${from[2]}. We have no free photograph of ${k.n.replace(/^The /, 'the ')} yet.`,
    label: k.pic ? null : from[2],
    license: p.licUrl,
    at: p.at,
  };
}
// up to two letters that stand on a card without a picture
const initials = name => {
  const words = name
    .replace(/^The /, '')
    .replace(/“.*?”/g, '')
    .split(/ and /)[0]
    .split(/[\s]+/)
    .filter(w => /^[A-Z]/.test(w));
  return words.length > 1 ? words[0][0] + words.at(-1)[0] : words[0][0];
};

function detail(k, pic, facts, names, here, close) {
  const d = H('div', { class: 'sp-d' });
  if (pic) {
    const f = H('figure', {}, d);
    H('img', { src: pic.src, alt: pic.alt, class: 'pp-im' }, f);
    const c = H('figcaption', {}, f);
    if (pic.note) c.append(pic.note + ' ');
    c.append(pic.credit + ' ');
    if (pic.url) H('a', { href: pic.url, target: '_blank', rel: 'noopener' }, c, 'Original');
    if (pic.license) {
      c.append(', ');
      H('a', { href: pic.license, target: '_blank', rel: 'noopener' }, c, 'license');
    }
  }
  const t = H('div', {}, d);
  H('h3', {}, t, k.n);
  para(t, k.y, 'pp-years');
  if (k.t) {
    const tags = H('p', { class: 'sp-tags' }, t);
    [...k.t].forEach(x => H('span', {}, tags, names[x]));
  }
  para(t, k.life, 'pp-life');
  if (k.q) {
    const q = H('blockquote', { class: 'pp-q' }, t);
    H('p', {}, q, k.q[0]);
    H('cite', {}, q, k.q[1]);
  }
  const dl = H('dl', {}, t);
  [
    ['Why it matters', k.why],
    ['Where to find the story today', k.see],
    ['In a program', k.tell],
  ].forEach(([label, text]) => {
    if (!text) return;
    H('dt', {}, dl, label);
    H('dd', {}, dl, text);
  });
  if (facts.length) {
    const w = H('div', { class: 'sp-facts' }, t);
    facts.forEach(f => factCard(w, f));
  }
  // what the person wrote in the field, and what others wrote about them (notebook/notes.js)
  notebook(t, `Notes by ${k.n}`, notesBy(k.n), { me: k.n });
  notebook(t, 'What people wrote at the time', notesOn(here), { here });
  // src: source keys of the story itself (a card may do without)
  if (k.src) {
    sourceLine(t, k.src.split(' ').map(sourceOf));
    t.lastChild.prepend('Sources of this story: ');
  }
  const bar = H('div', { class: 'bar' }, t);
  if (k.page) btn(bar, `More: ${get(k.page).title || get(k.page).nav}`, () => A.go(k.page), true);
  btn(bar, 'Close', close);
  return d;
}

export function people(host, { page, title, lede, find: hint = 'Find a person or a word', groups, portraits = {}, tags = TAGS }) {
  const s = section(host, title, 'species people', 'people'),
    all = groups.flatMap(g => g.cards),
    facts = new Map(all.map(k => [k.n, factsOf(page).filter(f => f.card && f.heading === k.n)])),
    words = new Map(
      groups.flatMap(g =>
        g.cards.map(k => [
          k,
          [k.n, k.y, k.k, k.life, k.why, k.see, k.q?.join(' '), g.g, ...facts.get(k.n).flatMap(f => [f.text, f.more])]
            .join(' ')
            .toLowerCase()
            .replace(/[’‘]/g, "'"),
        ]),
      ),
    ),
    openers = new Map();
  para(s, lede, 'lede');
  const bar = H('div', { class: 'sp-bar' }, s),
    box = H('input', { type: 'search', placeholder: hint, 'aria-label': hint }, bar),
    count = H('p', { class: 'dim', role: 'status' }, bar),
    body = H('div', {}, s);
  let tag = '',
    show = new Map(),
    shut = null;
  const choose = value => {
    tag = value;
    row.mark(value);
  };
  const row = chips(
    bar,
    'Show',
    [['', 'All'], ...Object.entries(tags).filter(([key]) => all.some(k => (k.t || '').includes(key)))],
    value => {
      choose(value);
      draw();
    },
  );

  function card(grid, k) {
    const address = `${page}.sp-${slug(k.n)}`,
      pic = pictureFor(k, portraits),
      a = H('article', { class: 'sp pp', id: address }, grid),
      b = H('button', { type: 'button', class: 'sp-b', 'aria-expanded': 'false' }, a);
    // at: the point that stays in sight when only a part of the picture fits
    if (pic) H('img', { src: pic.src, alt: '', loading: 'lazy', style: pic.at ? `object-position: ${pic.at}` : null }, b);
    else H('span', { class: 'pp-no', 'aria-hidden': 'true' }, b, initials(k.n));
    if (pic?.label) H('span', { class: 'pp-place' }, b, pic.label);
    H('strong', {}, b, k.n);
    H('span', { class: 'pp-y' }, b, k.y);
    H('span', { class: 'sp-k' }, b, k.k);
    let open = null;
    const close = () => {
      if (!open) return;
      open.remove();
      open = shut = null;
      a.classList.remove('open');
      b.setAttribute('aria-expanded', 'false');
    };
    const reveal = () => {
      if (open) return a;
      shut?.();
      a.classList.add('open');
      b.setAttribute('aria-expanded', 'true');
      open = a.appendChild(detail(k, pic, facts.get(k.n), tags, address, () => (close(), b.focus())));
      shut = close;
      return a;
    };
    b.addEventListener('click', () => {
      reveal();
      A.address(address);
      a.scrollIntoView({ block: 'nearest' });
    });
    show.set(k.n, reveal);
  }
  function draw() {
    const word = box.value.trim().toLowerCase().replace(/[’‘]/g, "'");
    let n = 0;
    body.textContent = '';
    show = new Map();
    shut = null;
    groups.forEach(g => {
      const found = g.cards.filter(k => (!tag || (k.t || '').includes(tag)) && (!word || words.get(k).includes(word)));
      if (!found.length) return;
      n += found.length;
      const el = H('div', { class: 'sp-group' }, body);
      H('h3', {}, el, g.g);
      if (g.lede) para(el, g.lede, 'pp-lede');
      const grid = H('div', { class: 'sp-grid' }, el);
      found.forEach(k => card(grid, k));
    });
    count.textContent = n === all.length ? `${fmt(n)} cards` : `${fmt(n)} of ${fmt(all.length)} cards`;
    if (!n) nothing(body);
  }
  box.addEventListener('input', draw);
  choose('');
  draw();
  const open = name => {
    box.value = '';
    choose('');
    draw();
    return show.get(name)();
  };
  all.forEach(k => {
    openers.set(`${page}.sp-${slug(k.n)}`, () => open(k.n).scrollIntoView({ block: 'start' }));
    facts.get(k.n).forEach(f => openers.set(f.id, () => open(k.n)));
  });
  adopt(openers);
}

export { factsOnCards } from './facts_on_cards.js';
