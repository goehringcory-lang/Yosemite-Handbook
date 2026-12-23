// Shared pieces of the climbing page.
import { LZ } from '../data.js';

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

export const PAL = {
  rock: ['#d9d3c6', '#b3ac9d', '#8d877a'],
  dark: ['#6e6a62', '#55524c', '#3d3b37'],
  orange: '#e0632f',
  gold: '#ffd34d',
  blue: '#2f7fc1',
};
