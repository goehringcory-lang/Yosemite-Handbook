// What the pictures of the Meadows page share.
import { fmt } from '../chart.js';

export const HALO = 'rgba(8, 14, 11, 0.85)';
export const inches = cm => Math.round(cm / 2.54);
export const kindOf = t => (t === 'f' ? 'Fen' : 'Wet meadow');
// a meadow is told by its type and its rough elevation, never by its name
export const place = (t, feet) => kindOf(t) + (feet ? ` near ${fmt(feet)} feet` : '');

// The evening meadow behind the data, far out of focus. A tiny copy that is drawn large again is soft by itself, and that
// works in every browser. Gives back a canvas of the asked size. dim: how dark, from 0 to 1
export function haze(pic, W, H, dim = 0.66) {
  const make = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) }),
    part = pic.naturalHeight * 0.56, // only what stands above the ground
    s = Math.max(W / pic.naturalWidth, H / part);
  let from = make(W / 26, H / 26);
  const cut = [(pic.naturalWidth - W / s) / 2, part - H / s, W / s, H / s];
  let x = from.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.drawImage(pic, ...cut, 0, 0, from.width, from.height);
  for (const k of [9, 3, 1]) {
    const to = make(W / k, H / k);
    x = to.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(from, 0, 0, to.width, to.height);
    from = to;
  }
  x.fillStyle = `rgba(8, 14, 11, ${dim})`;
  x.fillRect(0, 0, from.width, from.height);
  return from;
}
