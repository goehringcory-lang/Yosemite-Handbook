// What a species card of a tree shows beside its photo: a drawing of the grown tree with a ranger for scale, its leaf
// and its cone beside a ruler, and its range of elevation in the colors of the five zones.
import { H } from '../chart.js';
import { data, tallness, nameOf, zoneAt, about, ZONES, LOW, HIGH } from './zones.js';
import { stamp, roomOf } from './draw.js';
import { ranger } from './ranger.js';
import { SPEC, lay } from './specimen.js';
import { range, few } from './card.js';

const PAPER = '#f6f0e2',
  INK = '#5c5038';
// the elevation where nine in ten of the trees were met, or all of them where there were only a few
const ends = k => {
  const { q, c, aq } = data().sp[k];
  return k === 'seq' ? [aq[0], aq[4]] : c < 8 ? [q[0], q[6]] : [q[2], q[4]];
};

// the drawing itself. On a closed card its shape is given; on an open one it is only as high as the tree needs.
function paint(cv, k, small) {
  const W = cv.clientWidth,
    dpr = Math.min(2, devicePixelRatio || 1),
    [low, high] = ends(k),
    grown = Math.round(tallness(k, (low + high) / 2, 0.85) / 5) * 5,
    room = roomOf(k) * 0.94, // the width of the tree for each pixel of its height
    top = small ? 6 : 12,
    foot = small ? 8 : 30,
    most = small ? W * 0.75 - top - foot : Math.min(260, W * 0.7);
  if (!W) return;
  // a wide crown gets more of the picture
  const size = Math.min(most, ((room > 0.8 ? 0.58 : 0.44) * W - 4) / room),
    a = 4 + (size * room) / 2,
    ruler = Math.max(a + size * room * 0.49, W * 0.42),
    [wide, tall] = SPEC[k],
    left = ruler + (small ? 0 : 34),
    u = Math.min(most / tall, (W - left - 6) / wide),
    Hh = small ? W * 0.75 : Math.max(size, tall * u) + top + foot,
    floor = Hh - foot;
  cv.width = W * dpr;
  cv.height = Hh * dpr;
  if (!small) cv.style.height = Hh + 'px';
  const x = cv.getContext('2d');
  x.scale(dpr, dpr);
  x.fillStyle = PAPER;
  x.fillRect(0, 0, W, Hh);
  // the tree, and a ranger who is six feet tall
  stamp(x, k, a, floor, size, { dpr });
  ranger(x, a + Math.min(size * room * 0.36, size * 0.3) + 3, floor, Math.max(4, (size * 6.2) / grown), 0.5, -1);
  // leaf and cone, with a ruler in inches that is no longer than they are
  lay(x, SPEC[k], left + (W - left) / 2, floor, u);
  x.strokeStyle = '#d9ceb4';
  x.beginPath();
  x.moveTo(6, floor + 0.5);
  x.lineTo(W - 6, floor + 0.5);
  x.stroke();
  if (small) return;
  const step = [0.5, 1, 2, 5, 10].find(s => s * u >= 28);
  x.strokeStyle = '#8a7b5c';
  x.fillStyle = INK;
  x.font = "600 15px 'Source Sans 3',sans-serif";
  x.beginPath();
  for (let v = 0; v <= tall + step * 0.2; v += step) {
    const b = Math.round(floor - v * u) + 0.5;
    x.moveTo(ruler, b);
    x.lineTo(ruler + 7, b);
    if (v) x.fillText((v === 0.5 ? '½' : v) + (v === step ? ' in' : ''), ruler + 10, b + 5);
  }
  x.stroke();
  x.textAlign = 'center';
  x.fillText(`${grown} feet`, Math.max(a, 34), Hh - 9);
}

// small: the picture on a closed card that has no photo
export function plate(parent, k, small) {
  const cv = H('canvas', { class: small ? 'plate small' : 'plate', role: 'img', 'aria-label': `Drawing of ${nameOf(k)}: the tree, its leaf and its cone or fruit` }, parent);
  let done = 0;
  const watch = new ResizeObserver(() => {
    if (!cv.isConnected) return watch.disconnect();
    if (cv.clientWidth === done) return;
    done = cv.clientWidth;
    paint(cv, k, small);
  });
  watch.observe(cv);
  return cv;
}

// the drawings on an open card: one for each tree that the card is about
export function drawings(parent, keys) {
  keys.forEach(k => {
    plate(parent, k);
    if (keys.length > 1) H('figcaption', {}, parent, nameOf(k));
  });
  H('figcaption', {}, parent, 'Drawn for this handbook. The ranger is six feet tall.');
}

const pos = e => (100 * (Math.min(HIGH, Math.max(LOW, e)) - LOW)) / (HIGH - LOW);
export function strip(parent, keys) {
  keys.forEach(k => {
    const [low, high] = ends(k),
      zone = zoneAt((low + high) / 2).name.toLowerCase();
    const w = H('div', { class: 'estrip' }, parent);
    H('span', {}, w, keys.length > 1 ? `${nameOf(k)}: ${range(k)}` : `${few(k) ? 'Met' : 'Mostly'} ${range(k)}`);
    const bar = H('div', { class: 'bands', role: 'img', 'aria-label': `From ${about(low)} to ${about(high)} feet, in the ${zone}` }, w);
    ZONES.forEach(z => H('i', { style: `flex:${z.to - z.from};background:${z.color}` }, bar));
    H('u', { style: `left:0;width:${pos(low)}%` }, bar);
    H('u', { style: `left:${pos(high)}%;right:0` }, bar);
    H('b', { style: `left:${pos(low)}%;width:${Math.max(1.5, pos(high) - pos(low))}%` }, bar);
  });
  const key = H('div', { class: 'ekey', 'aria-hidden': 'true' }, parent);
  ZONES.forEach(z => H('span', { style: `flex:${z.to - z.from}` }, key, z.name.replace(/ (woodland|forest)$/, '').replace(' montane', '')));
}
