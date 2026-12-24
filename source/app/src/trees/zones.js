// What the tree pictures share: the numbers behind them, the names, the five zones and the places on the way up.
import { LZ } from '../data.js';
import { clamp } from '../kit.js';

export const LOW = 1500, // feet; the field plots start here
  HIGH = 12500;

// name, first foot, last foot, color, how it looks from outside, what to know, where to see it and how sure it is
export const ZONES = [
  {
    id: 'foothill',
    name: 'Foothill woodland',
    from: LOW,
    to: 3000,
    color: '#b98a2f',
    text: 'Oaks and gray pine stand far apart in golden grass, built to go months without rain.',
    more: 'See it around El Portal and down the Merced canyon. It covers less than 1% of the park.',
  },
  {
    id: 'lower',
    name: 'Lower montane forest',
    from: 3000,
    to: 6000,
    color: '#6d9140',
    text: 'Tall conifers begin here: ponderosa pine, incense-cedar, and California black oak, with sugar pine and white fir higher up.',
    more: 'See it in Yosemite Valley and Wawona. Crews recorded 26 tree species here, more than in any other zone.',
  },
  {
    id: 'upper',
    name: 'Upper montane forest',
    from: 6000,
    to: 8000,
    color: '#3a7f5b',
    text: 'Deep-snow forest: white fir gives way to red fir near 7,000 feet, and Jeffrey pine occupies warm, rocky ground.',
    more: 'See it along Glacier Point Road and along Tioga Road to White Wolf.',
  },
  {
    id: 'subalpine',
    name: 'Subalpine forest',
    from: 8000,
    to: 10800,
    color: '#4580a8',
    text: 'Lodgepole pine dominates the flats and mountain hemlock fills snowy basins. Above about 10,000 feet, whitebark pine takes over.',
    more: 'See it at Tenaya Lake, Tuolumne Meadows, and Tioga Pass.',
  },
  {
    id: 'alpine',
    name: 'Alpine',
    from: 10800,
    to: HIGH,
    color: '#8f82bd',
    text: 'Too cold for a forest. Wind and flying ice press the last whitebark pines into mats.',
    more: 'The highest trees in the field plots: three whitebark pines at 12,000 feet, none as tall as a person.',
  },
];
export const zoneAt = e => ZONES.find(z => e < z.to) || ZONES.at(-1);

// places to pass on the way up (heights: USGS)
export const PLACES = [
  ['El Portal', 1920],
  ['Hetch Hetchy', 3800],
  ['Yosemite Valley', 4000],
  ['Tunnel View', 4400],
  ['Hodgdon Meadow', 4760],
  ['Merced Grove', 5500],
  ['Mariposa Grove', 5900],
  ['Crane Flat', 6140],
  ['Wawona Point', 6810],
  ['Glacier Point', 7214],
  ['White Wolf', 7880],
  ['Tenaya Lake', 8150],
  ['Tuolumne Meadows', 8600],
  ['Top of Half Dome', 8840],
  ['May Lake', 9320],
  ['Cathedral Pass', 9710],
  ['Tioga Pass', 9945],
  ['Gaylor Lakes', 10340],
  ['Mono Pass', 10610],
  ['Donohue Pass', 11070],
  ['Vogelsang Peak', 11500],
  ['Donohue Peak', 12010],
];

// ---------- the numbers
export const data = () => LZ('trees');
// a value from one of the tables that has a number for every 250 feet
export const at = (list, e) => {
  const [first, step] = data().b,
    i = clamp((e - first) / step, 0, list.length - 1),
    j = Math.floor(i);
  return list[j] + (i - j) * ((list[j + 1] ?? list[j]) - list[j]);
};
export const nameOf = k => data().sp[k].n;
// the name inside a sentence
export const soft = k => {
  const n = nameOf(k);
  return /^(Jeffrey|Douglas|California|Sierra|Pacific)/.test(n) ? n : n[0].toLowerCase() + n.slice(1);
};
export const feet = v => Math.round(v).toLocaleString('en-US');
export const about = (v, to = 100) => feet(Math.round(v / to) * to);

// what leads on ten average acres at this height: [tree, acres], the most common first and open ground last
export function tenAcres(e) {
  const d = data(),
    rows = Object.keys(d.land).map(k => [k, at(d.land[k], e) / 10]),
    all = rows.reduce((sum, r) => sum + r[1], 0);
  rows.push(['open', Math.max(0, 10 - all)]);
  const whole = rows.map(r => ({ k: r[0], n: Math.floor(r[1]), rest: r[1] - Math.floor(r[1]) }));
  let left = 10 - whole.reduce((sum, r) => sum + r.n, 0);
  for (const r of [...whole].sort((a, b) => b.rest - a.rest)) if (left-- > 0) r.n++;
  return whole
    .filter(r => r.n)
    .sort((a, b) => (a.k === 'open') - (b.k === 'open') || b.n - a.n)
    .map(r => [r.k, r.n]);
}

// ---------- drawing: how tall each tree is shown, in feet, from a young one to a big old one
const TALL = {
  ilo: [18, 42], blu: [20, 46], vlo: [38, 74], buc: [13, 26], gra: [42, 74], kno: [18, 42], bay: [18, 34], clo: [24, 54],
  ald: [28, 48], blo: [45, 76], pon: [95, 165], dfi: [90, 160], ced: [65, 133], sug: [120, 195], dog: [16, 34], seq: [210, 270],
  wfi: [80, 148], pin: [13, 24], jef: [80, 152], asp: [28, 62], rfi: [95, 175], jun: [15, 38], wwp: [58, 108], lod: [48, 100],
  hem: [42, 92], wbp: [18, 38], mat: [2.5, 4.5], map: [32, 68], cot: [50, 92], nut: [16, 42],
};
export const tallness = (k, e, u) => {
  const [a, b] = TALL[k];
  let h = a + (b - a) * u;
  if (k === 'lod') h *= clamp(1 - (e - 9000) / 3200, 0.3, 1);
  if (k === 'wbp') h *= clamp(1 - (e - 9700) / 2400, 0.22, 1);
  if (k === 'hem' || k === 'wwp') h *= clamp(1 - (e - 9300) / 3000, 0.3, 1);
  if (k === 'jef') h *= clamp(1 - (e - 7600) / 3200, 0.4, 1);
  if (k === 'mat') h *= clamp(1 - (e - 11200) / 2600, 0.55, 1);
  return h;
};
