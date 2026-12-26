// The same road on 46 June mornings, counted by five people. Every morning is a column of lights that stands on the road at
// sunrise. First the plain numbers, then who was listening.
import { tip } from '../chart.js';
import { mix } from '../counts/common.js';
import { calm, canvas, clamp, env, headRoom, rng, words } from '../kit.js';
import { survey } from './common.js';

const COLORS = ['#ffc857', '#ff9d8a', '#c9f27a', '#8fd8ff', '#f0b0ff'],
  FROM = 1971,
  TO = 2026,
  MOST = 900,
  PLAIN = '#f3f1e8',
  NUMBERS = ['first', 'second', 'third', 'fourth', 'fifth'];

// How to fill a column that is wide and high pixels large: how many birds one light stands for, how many lights stand side by
// side, and how far apart. One bird, unless the lights would run together.
function filling(wide, high) {
  for (const birds of [1, 2, 5, 10]) {
    let best = [0, 1];
    for (let side = 1; side <= 12; side++) {
      const step = Math.min(wide / side, (high * side * birds) / MOST);
      if (step > best[0]) best = [step, side];
    }
    if (best[0] >= 2.3 || birds === 10) return { birds, step: best[0], side: best[1] };
  }
}

export function ears() {
  const { A } = env,
    counts = survey().ears.grove, // year, species, birds, which person
    people = NUMBERS.map((_, i) => {
      const own = counts.filter(c => c[3] === i + 1);
      return {
        mean: own.reduce((a, c) => a + c[2], 0) / own.length,
        most: Math.max(...own.map(c => c[2])),
        from: own[0][0],
        to: own.at(-1)[0],
      };
    });
  A.tall(560);
  A.room(470);
  let told = false,
    shade = 0, // how far the colors have come in
    raf = 0,
    g,
    at,
    one = 0; // how many birds a light stands for

  function draw(x, W, Hh) {
    const phone = W < 620,
      left = phone ? 12 : 30,
      right = W - (phone ? 12 : 30),
      floor = Hh - (phone ? 40 : 46), // the road on which the columns stand
      top = headRoom() + (phone ? 44 : 42),
      slot = (right - left) / (TO - FROM + 1),
      X = year => left + (year - FROM + 0.5) * slot,
      tallest = floor - 6 - top;
    at = { X, slot, floor };
    // half an hour before sunrise
    const sky = x.createLinearGradient(0, 0, 0, floor);
    ['#07101c', '#12233a', '#2b3c58', '#7a5a62', '#c97e58'].forEach((c, i) => sky.addColorStop([0, 0.42, 0.7, 0.9, 1][i], c));
    x.fillStyle = sky;
    x.fillRect(0, 0, W, Hh);
    // two rows of trees behind the road, the far one paler
    const chance = rng(11);
    [
      ['#4a4650', 30, 26],
      ['#16261f', 14, 24],
    ].forEach(([c, least, more]) => {
      x.fillStyle = c;
      x.beginPath();
      for (let a = -10; a < W + 10; a += 4 + chance() * 6) {
        const h = (least + chance() * more) * (phone ? 0.7 : 1);
        x.moveTo(a - h * 0.17, floor);
        x.lineTo(a, floor - h);
        x.lineTo(a + h * 0.17, floor);
      }
      x.fill();
    });
    x.fillStyle = '#101b1a';
    x.fillRect(0, floor - 5, W, Hh - floor + 5);
    x.fillStyle = '#4a5354';
    x.fillRect(0, floor - 4, W, 6);
    // the columns
    const f = filling(slot * 0.86, floor - 6 - top),
      inset = ((f.side - 1) * f.step) / 2;
    counts.forEach(([year, , n, who]) => {
      const a = X(year) - inset;
      x.fillStyle = mix(PLAIN, COLORS[who - 1], shade);
      x.beginPath();
      for (let k = 0; k < Math.round(n / f.birds); k++) {
        const u = a + (k % f.side) * f.step,
          v = floor - 6 - (Math.floor(k / f.side) + 0.5) * f.step;
        x.moveTo(u + f.step * 0.42, v);
        x.arc(u, v, f.step * 0.42, 0, 7);
      }
      x.fill();
    });
    if (one !== f.birds) {
      one = f.birds;
      A.legend([{ c: PLAIN, l: one === 1 ? 'One light is one bird' : `One light is ${one} birds` }]);
    }
    // the averages, and the people who listened
    x.globalAlpha = shade;
    if (shade)
      people.forEach((p, i) => {
        const a = X(p.from) - slot * 0.48,
          b = X(p.to) + slot * 0.48,
          m = (a + b) / 2,
          Y = n => floor - 6 - (n / f.birds / f.side) * f.step,
          y = Y(p.mean),
          high = Y(p.most);
        x.fillStyle = 'rgba(5,10,16,.7)';
        x.fillRect(a, y - 2.5, b - a, 5);
        x.fillStyle = '#fff';
        x.fillRect(a, y - 1, b - a, 2);
        const letters = phone ? 14 : 19,
          tight = b - a < 70, // two summers only: the listener stands above the number, not beside it
          halo = 'rgba(5,10,16,.8)';
        person(x, tight ? m : m - 20, high - (tight ? letters + 10 : 7), phone ? 25 : 34, COLORS[i]);
        words(x, Math.round(p.mean), tight ? m : m - 6, high - 9, { s: letters, w: 750, a: tight ? 'center' : 'left', c: COLORS[i], halo });
      }); // prettier-ignore
    x.globalAlpha = 1;
    // years
    const size = phone ? 13 : 15;
    for (let year = 1975; year <= 2025; year += phone ? 10 : 5)
      words(x, year, X(year), floor + (phone ? 22 : 25), { s: size, w: 600, a: 'center', c: '#cfd8d6' });
    if (!phone) words(x, 'No count', (X(1986) + X(1991)) / 2, floor - 66, { s: 14, a: 'center', c: '#ffe6cf', halo: 'rgba(20,24,30,.75)' });
  } // prettier-ignore

  function show() {
    if (told)
      A.read(
        'Five people counted this road',
        'The average shifts at three of the four handovers. The numbers alone cannot tell a change in the birds from a change of ears.',
      );
    else
      A.read(
        'Did this road lose a quarter of its birds?',
        'An average June morning had 665 birds from 1972 to 1983, and 486 from 2006 to 2025.',
      );
    cancelAnimationFrame(raf);
    if (!g) return;
    if (calm()) {
      shade = +told;
      return g.redraw();
    }
    const start = performance.now(),
      from = shade,
      step = now => {
        shade = clamp(from + ((told ? 1 : -1) * (now - start)) / 700, 0, 1);
        g.redraw();
        if (shade !== +told) raf = requestAnimationFrame(step);
      };
    raf = requestAnimationFrame(step);
  }

  A.pane(host => {
    g = canvas(host, draw, {
      'aria-label':
        'Forty-six columns of lights on a road at sunrise, one for each June count from 1972 to 2025. The columns are tallest in the 1970s and early 1980s',
    });
  });
  const b = A.btn('Show who was counting', () => {
    told = !told;
    b.textContent = told ? 'Hide who was counting' : 'Show who was counting';
    show();
  }, true); // prettier-ignore
  A.note(
    'Each column is one June morning on the road from Crane Flat to Hetch Hetchy, all 50 stops together. The observers’ names are left out. The trend models of the US Geological Survey give each observer a separate baseline and allow for a first year that is still practice. No count took place from 1986 to 1991, in 1996, or in 2020. The sunrise is illustrated.',
  );
  A.table(
    ['Year', 'Birds', 'Species', 'Observer'],
    counts.map(([y, s, n, who]) => [String(y), n, s, `The ${NUMBERS[who - 1]}`]),
  );
  g.cv.addEventListener('pointermove', e => {
    if (!at) return;
    const [a, b] = g.pos(e),
      n = b < at.floor && counts.find(([y]) => Math.abs(at.X(y) - a) < at.slot / 2);
    tip(e, n ? [`June ${n[0]}`, [String(n[2]), 'birds'], [String(n[1]), 'species'], ...(told ? [`The ${NUMBERS[n[3] - 1]} observer`] : [])] : null);
  }); // prettier-ignore
  g.cv.addEventListener('pointerleave', () => tip(null));
  A.on(() => cancelAnimationFrame(raf));
  show();
}

// a person who stands and listens with a hand behind the ear. b: where the feet are
function person(x, a, b, s, color) {
  const limb = (width, ...line) => {
    x.lineWidth = width;
    x.beginPath();
    line.forEach(([p, q], i) => (i ? x.lineTo(p, q) : x.moveTo(p, q)));
    x.stroke();
  };
  x.save();
  x.translate(a, b);
  x.scale(s / 100, s / 100);
  x.lineCap = x.lineJoin = 'round';
  for (const [c, more] of [
    ['rgba(5,10,16,.75)', 9],
    [color, 0],
  ]) {
    x.fillStyle = x.strokeStyle = c;
    x.beginPath();
    x.arc(0, -84, 13 + more / 2, 0, 7);
    x.fill();
    limb(24 + more, [0, -58], [0, -40]);
    limb(11 + more, [-6, -34], [-8, -4]);
    limb(11 + more, [6, -34], [8, -4]);
    limb(8 + more, [9, -62], [30, -68], [19, -85]);
    limb(8 + more, [-10, -62], [-20, -40]);
  }
  x.restore();
}
