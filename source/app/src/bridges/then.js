// “Bridges and floods”: 160 years of bridges in photographs, and one chart. The photographs are in d_bridges.json, album.
import { LZ } from '../data.js';
import { album } from '../history/album.js';
import { CARDS, FLOODS } from './then_text.js';

// The album looks for its photographs in the files "pics" and "thumb", so they are lent to those in the browser, once
let lent = false;
function lend() {
  if (lent) return;
  const d = LZ('bridges');
  Object.assign(LZ('pics').pics, d.album);
  Object.entries(d.thumbs).forEach(([key, small]) => (LZ('thumb')['pics.' + key] = small));
  lent = true;
}

const SAY =
  'Bar chart of the height of the Merced River at Pohono Bridge in its five largest floods: ' +
  FLOODS.map(([when, feet]) => `${when}, ${feet} feet`).join('; ') +
  '. Flood stage is 10 feet.';

export function then() {
  lend();
  album(
    CARDS.map(c => ({ ...c, show: c.photo ? ['pics', c.photo] : ['draw', heights, SAY] })),
    { note: 'Tap a picture to look closer.' },
  );
}

// How high the river stood in each flood, as bars. small: the picture on the strip, without words
function heights(x, W, h, seconds, small) {
  const slim = W < 560,
    size = slim ? 15 : 18,
    say = (text, a, b, o = {}) => {
      x.font = `${o.w || 500} ${size}px 'Source Sans 3',sans-serif`;
      x.textAlign = o.a || 'left';
      x.fillStyle = o.c || '#fff';
      x.fillText(text, a, b);
    };
  x.font = `500 ${size}px 'Source Sans 3',sans-serif`;
  const names = small ? 0 : Math.max(...FLOODS.map(f => x.measureText(f[0]).width)) + 14,
    left = small ? 16 : 4 + names,
    right = W - (small ? 16 : slim ? 42 : 60),
    top = small ? 14 : slim ? 62 : 76,
    low = small ? h - 32 : h - 12,
    step = (low - top) / FLOODS.length,
    thick = Math.min(24, step * 0.56),
    at = feet => left + ((right - left) * feet) / 24;
  if (!small) say(slim ? 'River height at Pohono Bridge (feet)' : 'Height of the river at Pohono Bridge, in feet', 4, size + 2, { w: 650 });
  FLOODS.forEach(([when, feet], i) => {
    const b = top + step * (i + 0.5);
    x.fillStyle = '#4fa3d9';
    x.beginPath();
    x.roundRect(left, b - thick / 2, at(feet) - left, thick, [0, 4, 4, 0]);
    x.fill();
    if (small) return;
    say(when, left - 12, b + size * 0.34, { a: 'right' });
    say(feet.toFixed(1), at(feet) + 8, b + size * 0.34, { w: 650 });
  });
  if (small) return;
  x.strokeStyle = '#fff';
  x.lineWidth = 1.5;
  x.setLineDash([6, 4]);
  x.beginPath();
  x.moveTo(at(10), top - 6);
  x.lineTo(at(10), low);
  x.stroke();
  x.setLineDash([]);
  const line = 'Flood stage, 10 feet: the river leaves its banks',
    fits = at(10) + x.measureText(line).width < W - 8;
  say(fits ? line : 'Flood stage, 10 feet', at(10), top - 14, { a: slim ? 'center' : 'left', c: '#cfdcd8' });
}
