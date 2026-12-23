// Shared pieces of the climbing page.
import { H } from '../chart.js';
import { LZ } from '../data.js';
import { creditOf } from '../history/visuals.js';

// The climbing pictures live in d_climb.json. The story viewer of the history pages looks for pictures in
// the files "pics" and "thumb", so they are lent to those in the browser, once.
let lent = false;
export function lend() {
  if (lent) return;
  const c = LZ('climb');
  Object.assign(LZ('pics').pics, c.photos);
  Object.assign(LZ('thumb'), c.thumbs);
  lent = true;
}

// the first of these photographs that the data file holds, as a picture for a story card
export const has = id => !!LZ('climb').photos[id];
export const shot = (ids, otherwise) => {
  const id = [].concat(ids).find(has);
  return id ? ['pics', id] : otherwise;
};

// A real photograph to go with a drawing: a small picture in a corner that opens over the whole drawing.
// corner: 'low' or 'high', where the drawing has nothing to read. show(id, words) changes the photograph, show() hides it,
// and close() goes back to the drawing.
export function photoBeside(host, corner = 'low') {
  lend();
  const b = H('button', { type: 'button', class: 'cl-chip ' + corner, hidden: '' }, host),
    small = H('img', { alt: '' }, b),
    label = H('span', {}, b);
  let id = null,
    words = '',
    big = null;
  const close = () => {
    if (big) big.remove();
    big = null;
    b.setAttribute('aria-expanded', 'false');
    label.textContent = words;
  };
  b.addEventListener('click', () => {
    if (big) return close();
    const q = LZ('climb').photos[id];
    big = H('figure', { class: 'cl-real' });
    H('img', { src: q.u, alt: q.alt }, big);
    const c = H('figcaption', {}, big);
    H('strong', {}, c, q.cap);
    const s = H('span', {}, c, creditOf('pics', id) + ' ');
    H('a', { href: q.page, target: '_blank', rel: 'noopener' }, s, 'Original');
    b.before(big);
    b.setAttribute('aria-expanded', 'true');
    label.textContent = 'Back to the drawing';
  });
  return {
    close,
    show(next, text) {
      id = next && has(next) ? next : null;
      words = text || '';
      close();
      b.hidden = !id;
      if (!id) return;
      small.src = LZ('climb').photos[id].u;
      b.title = 'See the photograph';
    },
  };
}

export const PAL = {
  rock: ['#d9d3c6', '#b3ac9d', '#8d877a'],
  dark: ['#6e6a62', '#55524c', '#3d3b37'],
  orange: '#e0632f',
  gold: '#ffd34d',
  blue: '#2f7fc1',
};
