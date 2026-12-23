// Spotted owls inside the Rim Fire: the share of their old home sites that still had an owl, from 2015 to 2025.
import { env, canvas, calm, clamp, rng, words } from '../kit.js';
import { spottedOwl } from './birds.js';
import { panel } from './common.js';

// year, sites with an owl in every 100, young owls that were counted (null: we have no number), words
const YEARS = [
  [2015, 93, null, 'Two years after the fire nearly every site still has its owls.'],
  [2016, 79, null, 'The first sites fall silent.'],
  [2017, 71, null, 'The owls that are here nest as well as owls outside the burn. They stay away from places that burned very hot.'],
  [2024, 43, 12, 'Scientists come back after seven years. More than half of the sites are empty. There were more fires in between, and a drought.'],
  [2025, 43, 38, 'It was the best year for young owls in the whole study. But at all 35 sites, burned and unburned, the share has fallen from 89 to 54 in every 100.'],
]; // prettier-ignore

function tree(x, a, b, w, h, c) {
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(a, b - h);
  for (let k = 1; k <= 5; k++) {
    const y = b - h + (h * 0.92 * k) / 5,
      half = (w / 2) * (0.25 + 0.75 * (k / 5));
    x.lineTo(a + half, y);
    x.lineTo(a + half * 0.55, y - 1);
  }
  x.lineTo(a + w * 0.06, b - h * 0.08);
  x.lineTo(a + w * 0.06, b);
  x.lineTo(a - w * 0.06, b);
  x.lineTo(a - w * 0.06, b - h * 0.08);
  for (let k = 5; k >= 1; k--) {
    const y = b - h + (h * 0.92 * k) / 5,
      half = (w / 2) * (0.25 + 0.75 * (k / 5));
    x.lineTo(a - half * 0.55, y - 1);
    x.lineTo(a - half, y);
  }
  x.closePath();
  x.fill();
}

export function burn() {
  const { A } = env,
    // the order in which sites lose their owls is made up
    order = (() => {
      const r = rng(77);
      return [...Array(100).keys()].map(k => [r(), k]).sort((a, b) => a[0] - b[0]).map(p => p[1]); // prettier-ignore
    })(),
    rank = order.reduce((o, k, i) => ((o[k] = i), o), []),
    shown = new Float32Array(100).fill(1);
  let at = 0,
    babies = 0,
    g;
  A.tall(610);

  function draw(x, W, H) {
    const [year, share, young] = YEARS[at],
      phone = W < 760,
      strip = 92,
      ground = H - strip,
      sky = x.createLinearGradient(0, 0, 0, ground);
    sky.addColorStop(0, '#0d1a2b');
    sky.addColorStop(1, '#2b4658');
    x.fillStyle = sky;
    x.fillRect(0, 0, W, ground);
    const stars = rng(3);
    x.fillStyle = '#dfe9f2';
    for (let k = 0; k < 70; k++) {
      x.globalAlpha = 0.25 + stars() * 0.6;
      x.fillRect(stars() * W, stars() * ground * 0.4, 1.6, 1.6);
    }
    x.globalAlpha = 1;
    x.fillStyle = '#f2ecd4';
    x.beginPath();
    x.arc(W - 74, phone ? 78 : 86, phone ? 15 : 24, 0, 7);
    x.fill();
    x.fillStyle = '#16262c';
    x.beginPath();
    x.moveTo(0, ground);
    x.lineTo(0, ground * 0.42);
    x.bezierCurveTo(W * 0.3, ground * 0.3, W * 0.6, ground * 0.5, W, ground * 0.34);
    x.lineTo(W, ground);
    x.fill();

    // a hundred trees, and an owl in front of each site that has one
    const cols = phone ? 10 : 20,
      rows = 100 / cols,
      nursery = phone ? 86 : 46, // room for the young ones at the bottom
      top = phone ? panel().bottom + 34 : Math.max(ground * 0.3, panel().bottom - 26),
      dy = (ground - nursery - top) / rows,
      dx = (W - 16) / cols;
    let moving = false;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const k = r * cols + c,
          near = 0.82 + (0.18 * r) / (rows - 1),
          a = 8 + dx * (c + 0.5 + (r % 2 ? 0.22 : -0.22)),
          b = top + dy * (r + 1),
          h = Math.min(dy * 1.5, dx * 1.9) * near,
          want = rank[k] < share ? 1 : 0;
        if (calm()) shown[k] = want;
        else if (Math.abs(shown[k] - want) > 0.02) {
          shown[k] += (want - shown[k]) * 0.1;
          moving = true;
        } else shown[k] = want;
        tree(x, a, b, dx * 1.02 * near, h, ['#1d3a34', '#203f37', '#1a352f'][k % 3]);
        if (shown[k] > 0.03) {
          const s = clamp(Math.min(dx * 0.62, dy * 0.66), 15, 40);
          x.globalAlpha = shown[k];
          const glow = x.createRadialGradient(a, b - h * 0.36, 1, a, b - h * 0.36, s * 1.05);
          glow.addColorStop(0, 'rgba(255,214,140,.55)');
          glow.addColorStop(1, 'rgba(255,214,140,0)');
          x.fillStyle = glow;
          x.fillRect(a - s * 1.1, b - h * 0.36 - s * 1.1, s * 2.2, s * 2.2);
          spottedOwl(x, a, b - h * 0.36 + s / 2, s);
          x.globalAlpha = 1;
        }
      }
    x.fillStyle = '#101d1f';
    x.fillRect(0, ground - nursery + 4, W, nursery);
    if (young) {
      const n = calm() ? young : Math.min(young, babies + 0.6);
      if (n < young) moving = true;
      babies = n;
      const line = phone ? 19 : 38,
        gap = Math.min((W - 24 - (phone ? 0 : 190)) / line, 27),
        s = Math.min(gap * 1.08, 28);
      for (let k = 0; k < Math.floor(n); k++)
        spottedOwl(x, 14 + (phone ? 0 : 190) + gap * ((k % line) + 0.5), ground - nursery + 34 + Math.floor(k / line) * 26, s, { baby: true }); // prettier-ignore
      if (!phone) words(x, `${young} young owls`, 16, ground - nursery + 30, { s: 19, w: 700, c: '#f4e3bd' });
      else
        words(x, `${young} young owls`, 14, ground - nursery + (young > line ? 80 : 55), {
          s: 16,
          w: 650,
          c: '#f4e3bd',
        });
    } else babies = 0;

    // the same numbers as a line, on a true scale of years
    x.fillStyle = '#16262b';
    x.fillRect(0, ground, W, strip);
    const X = y => (phone ? 30 : 60) + ((y - 2013) / 12) * (W - (phone ? 62 : 130)),
      Y = v => ground + 66 - (v / 100) * 46;
    x.strokeStyle = 'rgba(255,255,255,.28)';
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(X(2013), Y(0) + 0.5);
    x.lineTo(X(2025), Y(0) + 0.5);
    x.stroke();
    x.strokeStyle = '#ffd27a';
    x.lineWidth = 2.5;
    const line = (list, dash) => {
      x.setLineDash(dash);
      x.beginPath();
      list.forEach((p, i) => (i ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1]))));
      x.stroke();
      x.setLineDash([]);
    };
    line(YEARS.slice(0, 3), []);
    line(YEARS.slice(2, 4), [5, 5]);
    line(YEARS.slice(3), []);
    x.fillStyle = '#e07b39';
    x.beginPath();
    x.arc(X(2013), Y(0), 5, 0, 7);
    x.fill();
    words(x, phone ? 'fire' : 'the fire, 2013', X(2013) - (phone ? 16 : 40), Y(0) + 20, {
      s: 15,
      w: 600,
      c: '#f2a26b',
    });
    YEARS.forEach(([y, v], i) => {
      const on = i === at;
      x.fillStyle = on ? '#fff' : '#ffd27a';
      x.beginPath();
      x.arc(X(y), Y(v), on ? 7 : 4.5, 0, 7);
      x.fill();
      const last = i === YEARS.length - 1,
        a = last ? 'right' : 'center',
        clear = on || !phone || ((i === 0 || last) && Math.abs(X(y) - X(year)) > 44); // room for the text on a phone
      if (on || !phone)
        words(x, `${v}%`, X(y) + (last ? 4 : 0), Y(v) - 11, { s: on ? 17 : 15, w: on ? 700 : 500, a, c: on ? '#fff' : '#cfdad4', halo: '#16262b' }); // prettier-ignore
      if (clear) words(x, String(y), X(y) + (last ? 14 : 0), Y(0) + 20, { s: 15, w: on ? 700 : 500, a, c: on ? '#fff' : '#cfdad4' }); // prettier-ignore
    });
    if (moving) requestAnimationFrame(() => g && g.redraw());
  }

  A.pane(h => {
    g = canvas(h, draw, { 'aria-label': 'A forest of one hundred trees at night. An owl sits in front of each tree that stands for an occupied site.' }); // prettier-ignore
  });
  A.slider({
    min: 0,
    max: YEARS.length - 1,
    v: 0,
    label: 'Year',
    play: 2600,
    ticks: YEARS.map(y => String(y[0])),
    on: v => {
      at = v;
      babies = 0;
      const [year, share, , text] = YEARS[v];
      A.read(`${year}: owls at ${share} of every 100 sites`, text);
      if (g) g.redraw();
    },
  });
  A.note(
    'The sites are the old home places of spotted owls inside the Rim Fire of 2013. One tree stands for one of every 100 sites. Nothing here shows where an owl lives. We have the number of young only for 2024 and 2025.',
  );
  A.table(
    ['Year', 'Sites in the burn with an owl', 'Young owls counted at all sites'],
    YEARS.map(y => [String(y[0]), `${y[1]}%`, y[2]]),
    'the counts',
  );
}
