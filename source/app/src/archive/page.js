// The page Photo archive: every photograph from the park archives, by subject, with a search. A pressed one opens large.
// An address such as archive.rl14165 opens one photograph, archive.rangers one subject.
import { H, fmt } from '../chart.js';
import { LZ, shown } from '../data.js';
import { A, para, btn } from '../tool.js';
import { chips, nothing } from '../field/cards.js';
import { creditOf } from '../history/visuals.js';
import { SUBJECTS } from './photos.js';

const FIRST = 6, // how many of a subject show before one is chosen
  plain = s => s.toLowerCase().replace(/[’‘]/g, "'"),
  ALL = SUBJECTS.flatMap(s =>
    s.list.map(([key, when, t, p]) => ({ s, key, when, t, p, words: plain([t, when, p, s.nav].join(' ')) })),
  );

// the large view: a photograph, its words, and a way to the next one. pick(i) shows number i of the list it was given
function viewer(host, done) {
  const box = H('dialog', { class: 'arc-v', 'aria-label': 'Photograph' }, host),
    pic = H('div', { class: 'arc-pic' }, box),
    side = H('div', { class: 'arc-t' }, box),
    words = H('div', { class: 'arc-w' }, side),
    bar = H('div', { class: 'arc-bar' }, side),
    back = btn(bar, 'Back', () => pick(at - 1)),
    next = btn(bar, 'Next', () => pick(at + 1), true),
    count = H('span', { class: 'dim', 'aria-live': 'polite' }, bar);
  btn(bar, 'Close', () => box.close());
  let list = [],
    at = 0;
  function pick(i) {
    if (!list[i]) return;
    at = i;
    const c = list[i],
      p = LZ('nps')[c.key],
      im = H('img', { alt: c.t, width: p.w, height: p.h });
    im.src = p.u;
    pic.replaceChildren(im);
    shown(im);
    words.textContent = '';
    if (c.when) para(words, c.when, 'arc-y');
    H('h3', {}, words, c.t);
    para(words, c.p);
    const s = para(words, creditOf('nps', c.key) + ' ', 'arc-c');
    H('a', { href: p.page, target: '_blank', rel: 'noopener' }, s, 'Original');
    if (c.s.page) btn(words, 'More on this subject', () => A.go(c.s.page));
    side.scrollTop = 0;
    count.textContent = `${fmt(i + 1)} of ${fmt(list.length)}`;
    back.disabled = !i;
    next.disabled = i === list.length - 1;
    // a button that has just been switched off would take the arrow keys with it
    if (box.open && (document.activeElement.disabled || !box.contains(document.activeElement))) (next.disabled ? back : next).focus();
    A.address('archive.' + c.key);
  }
  box.addEventListener('click', e => e.target === box && box.close());
  box.addEventListener('keydown', e => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    e.stopPropagation();
    pick(at + by);
  });
  box.addEventListener('close', () => box.isConnected && done(list[at]));
  return (cards, i) => {
    list = cards;
    pick(i);
    if (!box.open) box.showModal();
    (next.disabled ? back : next).focus();
  };
}

function archive(host, arg) {
  const bar = H('div', { class: 'sp-bar' }, host),
    find = H('input', { type: 'search', placeholder: 'Find a name, a place, or a year', 'aria-label': 'Find a photograph' }, bar),
    count = H('p', { class: 'dim', role: 'status' }, bar),
    body = H('div', {}, host),
    tiles = new Map();
  let subject = '';
  const row = chips(bar, 'Subject', [['', 'All'], ...SUBJECTS.map(s => [s.id, s.nav])], id => {
    choose(id);
    A.address('archive' + (id ? '.' + id : ''));
  });
  const open = viewer(host, c => {
    A.address('archive' + (subject ? '.' + subject : ''));
    tiles.get(c.key)?.focus();
  });

  function draw() {
    const word = plain(find.value.trim()),
      found = ALL.filter(c => (!subject || c.s.id === subject) && (!word || word.split(/\s+/).every(w => c.words.includes(w)))),
      few = !word && !subject;
    body.textContent = '';
    tiles.clear();
    SUBJECTS.forEach(s => {
      const own = found.filter(c => c.s === s);
      if (!own.length) return;
      const g = H('section', { class: 'arc-g' }, body),
        grid = (H('h2', {}, g, s.nav), para(g, s.lede, 'lede'), H('div', { class: 'arc-grid' }, g));
      (few ? own.slice(0, FIRST) : own).forEach(c => {
        const b = H('button', { type: 'button', class: 'arc-b' }, grid),
          p = LZ('nps')[c.key];
        // y: how far down the part lies that the small picture has to show
        H(
          'img',
          { src: p.u, alt: '', width: p.w, height: p.h, loading: 'lazy', decoding: 'async', style: `object-position:50% ${p.y}%` },
          b,
        );
        H('strong', {}, b, c.t);
        if (c.when) H('span', {}, b, c.when);
        b.addEventListener('click', () => open(found, found.indexOf(c)));
        tiles.set(c.key, b);
      });
      if (few && own.length > FIRST)
        btn(g, `Show all ${own.length} photographs`, () => {
          choose(s.id);
          A.address('archive.' + s.id);
          host.scrollIntoView({ block: 'start' });
        });
    });
    count.textContent =
      found.length === ALL.length ? `${fmt(ALL.length)} photographs` : `${fmt(found.length)} of ${fmt(ALL.length)} photographs`;
    if (!found.length) nothing(body);
    return found;
  }
  function choose(id) {
    subject = id;
    row.mark(id);
    return draw();
  }
  find.addEventListener('input', draw);

  const asked = ALL.find(c => c.key === arg),
    found = choose(asked ? asked.s.id : SUBJECTS.some(s => s.id === arg) ? arg : '');
  if (asked) open(found, found.indexOf(asked));
}

// for the search box of the handbook
export const PHOTOS = ALL;
export const ARCHIVE_PAGE = {
  id: 'archive',
  kind: 'wide',
  nav: 'Photo archive',
  title: 'Photographs from the park archives',
  wide: archive,
  short: `${ALL.length} historic photographs from the National Park Service, by subject.`,
  words: 'historic photographs photos pictures archive npgallery national park service old images',
  what: `These ${ALL.length} photographs come from the archives and web pages of the National Park Service. They reach from 1859 to 1975 and show the people who lived in, worked in, and visited Yosemite. Select one to see it large with its story and its source.`,
  pict: true,
  tile: b => H('img', { src: LZ('nps').rl02432.u, alt: '', loading: 'lazy', decoding: 'async' }, b),
  tips: {
    fact: 'The first hotel in Yosemite Valley was photographed on June 21, 1859, only four years after the first tourist party arrived.',
    ask: 'Who took this photograph, who asked for it, and what stands just outside the frame?',
    do: 'Take a printed photograph to the place where it was made. Ask the group to find the exact spot where the camera stood, and then to name what has changed and what has not.',
    tricks: [
      'Give people half a minute to look in silence before you say anything about the picture.',
      'Begin with the people in the picture. Say their names when the archive recorded them.',
      'Compare a feeding or petting scene with today’s rules, and explain what the park has learned since then.',
    ],
    care: 'Dates and names come from the archive’s own notes, and some are uncertain. Titles in the archive can hold outdated or offensive terms for Native American people. This handbook does not repeat them, so describe a picture in your own words.',
    school: [
      ['Grade 3', 'History 3.3', 'Place six photographs of Yosemite in order of time and explain the clues that helped.'],
      ['Grade 4', 'History 4.4', 'Compare how visitors traveled to Yosemite in 1900, 1925, and 1950.'],
    ],
  },
};
