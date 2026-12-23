// The line under a piece of text that says where it comes from, and how a picture makes room for its words.
import { H } from '../chart.js';
import { A } from '../tool.js';
import { SOURCES } from '../facts/sources.js';

export function sources(parent, keys, first) {
  const s = H('p', { class: 'lksrc' }, parent);
  if (first) H('span', {}, s, first + ' ');
  keys.split(' ').forEach((key, i) => {
    const [label, url] = SOURCES[key];
    if (i) s.append('; ');
    url ? H('a', { href: url, target: '_blank', rel: 'noopener' }, s, label) : H('span', {}, s, label);
  });
  return s;
}

// On a phone or a tablet the picture grows to fit what is written in it, so that only the page scrolls.
// It does nothing on a wide screen, where the words scroll beside the picture.
export function grow(h) {
  const last = h.lastElementChild;
  if (innerWidth <= 900 && last) A.tall(Math.ceil(h.offsetTop + last.offsetTop + last.offsetHeight + 14));
}
