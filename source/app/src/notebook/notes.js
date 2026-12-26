// Old field notes: what early naturalists and travelers wrote, beside the card, the page or the place it is about.
// data/d_notes.json holds one row for each note in "n":
//   [month, day, year, title, the words, where they are printed, what is different today, address, more]
// Month and day are 0 where the writer gives none. An address is a page (rivers) or a card (birds.sp-american-dipper).
// more, which may be missing, can hold
//   c  addresses of all the cards that show the note
//   w  the writer, spelled as on the card of that person
//   u  a link to the printed page
//   s  the sources of "what is different today": keys of facts/sources.js, or [name, link]
//   l  1 where that text tells what happened since then, 2 where it gives the background of the note
//   p  the place: [name, kilometers east, kilometers south], counted as on the 3D map
//   b  1 for a note that its page, and the card of its writer, show first
import { H } from '../chart.js';
import { env, MONTH } from '../kit.js';
import { A, para, btn } from '../tool.js';
import { get } from '../guide.js';
import { sourceLine } from '../page.js';
import { sourceOf } from '../facts/sources.js';
import { FIELD } from '../field/index.js';
import { cardsOf, reveal, slug } from '../field/cards.js';
import { pictureOf } from '../history/visuals.js';

export const pageOf = address => address.split('.')[0];
const byYear = (a, b) => a.year - b.year || a.month - b.month || a.day - b.day;
const add = (map, key, note) => map.set(key, [...(map.get(key) || []), note]);

// ---------- which notes there are, and where they belong
let list = null,
  onCards = null, // the notes of a card, by its address
  cards = null; // the address of a card, by the card
export const notes = () =>
  (list ||= env.D.notes.n.map(([month, day, year, title, text, source, today, to, more = {}], i) => ({
    id: i + 1, // as in the addresses day.n57 and birds.n57
    month,
    day,
    year,
    title,
    text,
    source,
    today,
    label: ['Today', 'Since then', 'Background'][more.l || 0],
    to,
    cards: new Set([to, ...(more.c || [])].filter(a => a.includes('.sp-'))),
    writer: more.w,
    url: more.u,
    sources: more.s || [],
    place: more.p && { name: more.p[0], x: more.p[1], z: more.p[2] },
    first: !!more.b,
  })));

export function notesOn(address) {
  if (!onCards) {
    onCards = new Map();
    [...notes()].sort(byYear).forEach(n => n.cards.forEach(a => add(onCards, a, n)));
  }
  return onCards.get(address) || [];
}
export function notesOfCard(card) {
  cards ||= new Map(Object.keys(FIELD).flatMap(page => cardsOf(page).map(k => [k, `${page}.sp-${slug(k.n)}`])));
  return notesOn(cards.get(card));
}
export const notesBy = writer =>
  notes()
    .filter(n => n.writer === writer)
    .sort((a, b) => b.first - a.first || byYear(a, b));
// the notes of a page: its own, and those on a card that belongs to it, as the card of the pika does to the page Pika
export function notesOfPage(id) {
  const more = new Set(
    Object.keys(FIELD)
      .flatMap(cardsOf)
      .filter(k => k.page === id)
      .flatMap(notesOfCard),
  );
  return notes()
    .filter(n => pageOf(n.to) === id || more.has(n))
    .sort((a, b) => b.first - a.first);
}
export const notesNear = (x, z, km) =>
  notes()
    .filter(n => n.place)
    .map(n => [Math.hypot(n.place.x - x, n.place.z - z), n])
    .filter(([away]) => away < km)
    .sort((a, b) => a[0] - b[0])
    .map(([, n]) => n);
export const notesWithPlace = () =>
  notes()
    .filter(n => n.place)
    .sort(byYear);

// The notes with a month, each with a place in the calendar: at counts the days from January 1, 0 to 365. Where the writer
// names only the month, the note goes to a day of it that is still free, and the notes of a month spread over it
export function notesByDay() {
  const start = m => Math.round((Date.UTC(2024, m - 1, 1) - Date.UTC(2024, 0, 1)) / 864e5),
    all = notes().filter(n => n.month),
    taken = new Map(),
    put = (n, at) => {
      taken.set(at, (taken.get(at) || 0) + 1);
      return { ...n, at };
    },
    out = all.filter(n => n.day).map(n => put(n, start(n.month) + n.day - 1));
  for (let m = 1; m <= 12; m++) {
    const loose = all.filter(n => n.month === m && !n.day),
      days = start(m + 1) - start(m);
    loose.forEach((n, i) => {
      const wish = Math.floor(((i + 0.5) / loose.length) * days),
        near = Array.from({ length: days }, (_, d) => d).sort((a, b) => Math.abs(a - wish) - Math.abs(b - wish)),
        least = Math.min(...near.map(d => taken.get(start(m) + d) || 0));
      out.push(put(n, start(m) + near.find(d => (taken.get(start(m) + d) || 0) === least)));
    });
  }
  return out.sort((a, b) => a.at - b.at || byYear(a, b));
}

// ---------- words about a note
export const dayOf = n => (n.month ? `${MONTH[n.month - 1]}${n.day ? ` ${n.day}` : ''}` : '');
export const dateOf = n => [dayOf(n), n.year].filter(Boolean).join(n.day ? ', ' : ' ');
// where a note can be read by itself: on its day, or on its card or page when the writer gives no month
export const addressOfNote = n => `${n.month ? 'day' : pageOf(n.to)}.n${n.id}`;
const cardName = address => {
  const [page, name] = address.split('.sp-');
  return (FIELD[page] ? cardsOf(page) : []).find(k => slug(k.n) === name)?.n;
};
// a button that leads to the card or the page of a note
export function openButton(parent, n) {
  const card = n.to.includes('.sp-') && cardName(n.to),
    page = get(pageOf(n.to));
  if (card) return btn(parent, `Open the card: ${card}`, () => A.go(n.to));
  if (page) return btn(parent, `Open the page: ${page.nav}`, () => A.go(n.to));
}

// The faces of writers: which picture, the middle of the face in parts of the picture's width, from the left and from the
// top, and how much of the width the circle takes. The whole pictures, with their credits, are on the cards of people
// (Brewer and Greeley: in the albums of the timeline).
const FACES = {
  'John Muir': ['hist', 'm_signed', 0.56, 0.4, 0.66],
  'Enid Michael': ['lives', 'enid-michael', 0.48, 0.25, 0.34],
  'Joseph LeConte': ['hist', 'c_leconte', 0.56, 0.68, 0.72],
  'William H. Brewer': ['hist', 'survey', 0.58, 0.545, 0.17],
  'Carl Sharsmith': ['lives', 'carl-sharsmith', 0.79, 0.25, 0.42],
  'James Hutchings': ['lives', 'james-hutchings', 0.53, 0.35, 0.54],
  'George Meléndez Wright': ['lives', 'george-melendez-wright', 0.55, 0.37, 0.52],
  'Ansel Hall': ['lives', 'ansel-hall', 0.527, 0.39, 0.18],
  'Thomas Starr King': ['hist', 'starrking', 0.49, 0.36, 0.46],
  'Horace Greeley': ['hist', 'greeley', 0.49, 0.5, 0.56],
  'Mary Curry Tresidder': ['lives', 'mary-curry-tresidder', 0.47, 0.22, 0.26],
};
const NO_CARD = ['William H. Brewer', 'Horace Greeley'];
export function face(parent, writer) {
  if (!FACES[writer]) return;
  const [kind, key, x, y, wide] = FACES[writer],
    at = v => `${(50 - (v / wide) * 100).toFixed(1)}%`,
    card = !NO_CARD.includes(writer),
    b = card
      ? H('button', { type: 'button', class: 'nb-f', 'aria-label': `About ${writer}`, title: writer }, parent)
      : H('span', { class: 'nb-f', title: writer }, parent);
  H(
    'img',
    {
      src: pictureOf(kind, key).u,
      alt: card ? '' : writer,
      loading: 'lazy',
      style: `width:${(100 / wide).toFixed(1)}%;left:${at(x)};top:${at(y)}`,
    },
    b,
  );
  if (card) b.addEventListener('click', () => A.go('lives.sp-' + slug(writer)));
}

// ---------- a note on the page
// the words themselves, a line about today, and where they are printed
export function words(parent, n) {
  para(parent, n.text, 'nb-q');
  if (n.today) {
    const p = para(parent, '', 'nb-now');
    H('strong', {}, p, `${n.label}:`);
    p.append(` ${n.today}`);
    if (n.sources.length)
      sourceLine(
        parent,
        n.sources.map(s => (typeof s === 'string' ? sourceOf(s) : s)),
      );
  }
  const c = para(parent, '', 'cite');
  if (n.url) H('a', { href: n.url, target: '_blank', rel: 'noopener' }, c, n.source);
  else c.append(n.source);
}
// One note: the year and the face of the writer, then the words. title: the element for its heading. here: the address of
// the card it stands on, which it then does not offer to open. me: the writer whose own card it stands on. paper: whether
// it lies on paper of its own
export function note(parent, n, { title = 'h3', here, me, paper } = {}) {
  const a = H('article', { class: paper ? 'nb-n nbk' : 'nb-n', 'data-note': n.id }, parent),
    g = H('div', { class: 'nb-g' }, a),
    side = H('div', { class: 'nb-y' }, g),
    t = H('div', { class: 'nb-t' }, g);
  if (n.writer !== me) face(side, n.writer);
  const when = H('p', {}, side);
  H('strong', {}, when, n.year);
  if (n.month) H('span', {}, when, dayOf(n));
  H(title, {}, t, n.title);
  words(t, n);
  if (n.to !== here && cardName(n.to)) openButton(t, n);
  return a;
}
// The first few of a list, and a button for the others. box: where they go, if not into a list of their own
export function someNotes(parent, all, { most = 3, box = H('div', {}, parent), ...how } = {}) {
  all.slice(0, most).forEach(n => note(box, n, how));
  if (all.length <= most) return;
  const b = btn(parent, `Show all ${all.length} notes`, () => {
    b.remove();
    const [next] = all.slice(most).map(n => note(box, n, how));
    next.scrollIntoView({ block: 'nearest' });
  });
  b.classList.add('nb-all');
}
// the notes on a card, on paper of their own under a heading
export function notebook(parent, title, all, how) {
  if (!all.length) return;
  const s = H('section', { class: 'nb nbk' }, parent);
  H('h4', {}, s, title);
  someNotes(s, all, { title: 'h5', ...how });
}
// opens the note of an address such as birds.n57 on the page that is there: its card first, then the longer lists
export function openNote(id) {
  const n = notes()[id - 1],
    find = () => document.querySelector(`#below [data-note="${id}"]`);
  if (!n) return;
  if (n.to.includes('.sp-')) reveal(n.to);
  if (!find()) document.querySelectorAll('#below .nb-all').forEach(b => b.click());
  if (find()) A.show(find());
}
