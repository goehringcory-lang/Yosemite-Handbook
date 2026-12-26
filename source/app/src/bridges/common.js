// Shared pieces of the page about bridges
import { H } from '../chart.js';
import { LZ } from '../data.js';
import { sourceOf } from '../facts/sources.js';
import { el } from '../picture.js';
import { A } from '../tool.js';

const LIBRARY = 'Historic American Engineering Record, National Park Service; Library of Congress',
  ARCHIVE = 'National Park Service, Yosemite National Park Archives',
  record = item => `https://www.loc.gov/item/${item}/`,
  original = (box, url) => H('a', { href: url, target: '_blank', rel: 'noopener' }, box, 'Original');

// a short list of [name, words]
export const rows = (box, list) => {
  const d = H('dl', { class: 'al-rows br-rows' }, box);
  list.forEach(([name, text]) => {
    H('dt', {}, d, name);
    H('dd', {}, d, text);
  });
};

// The note below a picture: what it shows, then where the photograph and the drawing laid over it come from.
// item: the number of the record
export const notePair = (text, item, drawn) => {
  A.note(`${text} Photograph: Brian C. Grogan. Drawing: ${drawn}, 1991. ${LIBRARY}. `);
  original(el.note, record(item));
};

// A photograph of d_bridges.json: { u, alt, by, from, page, when, cap }. It stands in photos or in the album. pair: the
// picture itself is the one that the drawing of this bridge lies on
export const photoOf = key => {
  const { pairs, photos, album } = LZ('bridges'),
    q = photos[key],
    a = album[key];
  if (q) return { ...q, u: q.u || pairs[q.pair].photo, from: q.item ? LIBRARY : ARCHIVE, page: q.page || record(q.item) };
  return a && { ...a, by: `${a.a}, ${a.d}`, from: a.s };
};
// who took it and where it is kept, at the end of the words in box
export const creditPhoto = (box, q) => {
  box.append(`${q.by.startsWith('Photographer') ? '' : 'Photograph: '}${q.by}. ${q.from}. `);
  original(box, q.page);
};

// The note below a picture: what it shows, then the sources of the words beside it, by their keys in facts/sources.js
export const noteSources = (text, keys) => {
  A.note(`${text} Sources: `);
  keys.map(sourceOf).forEach(([name, url], i) => {
    if (i) el.note.append('; ');
    H('a', { href: url, target: '_blank', rel: 'noopener' }, el.note, name);
  });
};
