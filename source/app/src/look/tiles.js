// Tiles for the opening pages of the sections that are drawn from the records themselves
import { H } from '../chart.js';
import { daily } from './records.js';
import { blocks } from './days.js';
import { LINKS, NODES } from '../ecology/links.js';

const W = 720,
  HIGH = 400;
const sheet = b => {
  const c = H('canvas', { width: W, height: HIGH, 'aria-hidden': 'true' });
  b.prepend(c);
  const x = c.getContext('2d');
  x.fillStyle = '#0a1418';
  x.fillRect(0, 0, W, HIGH);
  return x;
};

export const DRAWN = {
  // every night in the Valley: blue nights froze
  climate(b) {
    const x = sheet(b);
    daily().then(R => {
      x.imageSmoothingEnabled = false;
      x.drawImage(blocks(R, 'low'), 0, 0, W, HIGH);
    });
  },
  // water in the snow at Tuolumne Meadows, one line for each winter
  snow(b, D) {
    const x = sheet(b),
      cur = D.snow.TUM.cur;
    const sky = x.createLinearGradient(0, 0, 0, HIGH);
    sky.addColorStop(0, '#123049');
    sky.addColorStop(1, '#3f7299');
    x.fillStyle = sky;
    x.fillRect(0, 0, W, HIGH);
    Object.values(cur).forEach(list => {
      x.beginPath();
      x.moveTo(0, HIGH);
      list.forEach((v, i) => x.lineTo((i / 60) * W, HIGH - 60 - ((v ?? 0) / 62) * 330));
      x.lineTo(W * 1.3, HIGH);
      x.fillStyle = 'rgba(255,255,255,.055)';
      x.fill();
      x.strokeStyle = 'rgba(255,255,255,.7)';
      x.lineWidth = 1.6;
      x.stroke();
    });
  },
  // ozone on every day since 1995, one row for each year
  air(b, D) {
    const x = sheet(b),
      years = Object.values(D.air.oz),
      high = HIGH / years.length;
    const color = v =>
      v > 85
        ? '#fff0b0'
        : v > 70
          ? '#ffb347'
          : v > 62
            ? '#e0703a'
            : v > 54
              ? '#9c4a4a'
              : v > 40
                ? '#3f4c63'
                : '#24384a';
    years.forEach((days, r) =>
      days.forEach((v, i) => {
        if (v == null) return;
        x.fillStyle = color(v);
        x.fillRect((i / 366) * W, r * high, W / 366 + 0.4, high - 1.5);
      }),
    );
  },
  // the web of the Ecology page
  links(b) {
    const x = sheet(b),
      at = id => [40 + NODES[id][1] * 6.6, 24 + NODES[id][2] * 3.1];
    const glow = x.createRadialGradient(W / 2, HIGH / 2, 20, W / 2, HIGH / 2, W / 2);
    glow.addColorStop(0, '#17414a');
    glow.addColorStop(1, '#0a1418');
    x.fillStyle = glow;
    x.fillRect(0, 0, W, HIGH);
    x.lineWidth = 2;
    LINKS.forEach(([from, to]) => {
      const [a, c] = at(from),
        [d, e] = at(to),
        line = x.createLinearGradient(a, c, d, e);
      line.addColorStop(0, 'rgba(255,190,95,.9)');
      line.addColorStop(1, 'rgba(95,190,235,.75)');
      x.strokeStyle = line;
      x.beginPath();
      x.moveTo(a, c);
      x.quadraticCurveTo((a + d) / 2 + (e - c) * 0.16, (c + e) / 2 - (d - a) * 0.16, d, e);
      x.stroke();
    });
    const many = id => LINKS.filter(l => l[0] === id || l[1] === id).length;
    Object.keys(NODES).forEach(id => {
      x.beginPath();
      x.arc(...at(id), 5 + many(id) * 1.3, 0, 7);
      x.fillStyle = '#fff';
      x.fill();
    });
  },
};
