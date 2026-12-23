// Old light: every star stands at the year in which its light left, beside what happened in Yosemite in that year.
import { fmt } from '../chart.js';
import { env, canvas, clamp, css, words, MONTH } from '../kit.js';
import { EVENTS } from '../history/events.js';
import { sky } from './dome.js';
import { at, moment, sidereal } from './ephemeris.js';

const FIRST = 1775;

export async function oldLight() {
  const { A } = env,
    year = clamp(new Date().getFullYear(), 2026, 2060);
  let box, g;
  A.pane(host => (box = host), 'game oldlight');
  const d = await sky();
  if (!box.isConnected || !box.classList.contains('oldlight')) return;
  const deg = 180 / Math.PI,
    // the month in which a star stands highest at 9 in the evening
    start = sidereal(moment(at(2027, 0, 15, 21)), d.spots.valley.lon),
    month = ra => Math.round(((ra - start + 720) % 360) / 30) % 12,
    stars = [];
  d.names.forEach((name, i) => {
    if (!name) return;
    const [ra, dec] = [Math.atan2(d.spin[i * 3 + 1], d.spin[i * 3]) * deg, Math.asin(d.spin[i * 3 + 2]) * deg];
    if (d.mag[i] < 3.05 && dec > -40 && year - name[1] > FIRST)
      stars.push({ name: name[0], far: name[1], y: year - name[1], mag: d.mag[i], color: d.color[i], ra, dec });
  });
  const events = EVENTS.filter(e => e.y > FIRST && e.y <= year);
  let now = 1984,
    m = {},
    over = null; // the star under the mouse
  const best = y =>
      stars.reduce((a, b) => (Math.abs(b.y - y) + b.mag * 0.25 < Math.abs(a.y - y) + a.mag * 0.25 ? b : a)),
    event = y => events.reduce((a, b) => (Math.abs(b.y - y) < Math.abs(a.y - y) ? b : a));

  function draw(x, W, H) {
    const narrow = W < 560;
    m = { l: 18, r: 18, t: narrow ? 118 : 84, line: H - (narrow ? 118 : 104) };
    const X = y => m.l + ((y - FIRST) / (year - FIRST)) * (W - m.l - m.r),
      Y = v => m.t + 26 + ((v + 1.5) / 4.6) * (m.line - m.t - 60),
      back = x.createLinearGradient(0, 0, 0, m.line);
    m.X = X;
    m.Y = Y;
    back.addColorStop(0, '#070c1c');
    back.addColorStop(1, '#16243c');
    x.fillStyle = back;
    x.fillRect(0, 0, W, m.line);
    x.fillStyle = css('--panel');
    x.fillRect(0, m.line, W, H - m.line);
    // the year that is chosen
    const star = over || best(now),
      a = X(now);
    x.fillStyle = 'rgba(255,211,96,.13)';
    x.fillRect(a - 7, 0, 14, m.line);
    x.fillStyle = '#ffd34d';
    x.fillRect(a - 1, 0, 2, m.line + 14);
    words(x, 'brighter', m.l, m.t + 18, { s: 15, w: 500, c: '#9db4cc' });
    words(x, 'fainter', m.l, m.line - 12, { s: 15, w: 500, c: '#9db4cc' });
    const size = s => clamp(6.4 - s.mag * 1.25, 2.2, 8),
      // no name may cover another name or another star
      boxes = stars.map(s => [X(s.y) - size(s), Y(s.mag) - size(s), X(s.y) + size(s), Y(s.mag) + size(s), s]);
    stars
      .slice()
      .sort((p, q) => (q === star) - (p === star) || p.mag - q.mag)
      .forEach(s => {
        const p = X(s.y),
          q = Y(s.mag),
          r = size(s);
        x.fillStyle = `rgb(${s.color.map(Math.round)})`;
        x.beginPath();
        x.arc(p, q, r, 0, 7);
        x.fill();
        const main = s === star;
        if (main) {
          x.strokeStyle = '#ffd34d';
          x.lineWidth = 2.4;
          x.beginPath();
          x.arc(p, q, r + 7, 0, 7);
          x.stroke();
        }
        if (!main && s.mag > (narrow ? 0.2 : 1.9)) return;
        x.font = "600 15px 'Source Sans 3', sans-serif";
        const w = x.measureText(s.name).width * (main ? 1.3 : 1),
          gap = r + (main ? 12 : 7),
          sides = [
            { left: false, b: [p + gap, q - 13, p + gap + w, q + 9] },
            { left: true, b: [p - gap - w, q - 13, p - gap, q + 9] },
          ].filter(({ b }) => b[0] > 4 && b[2] < W - 4),
          free = ({ b }) => !boxes.some(t => t[4] !== s && b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]),
          // the star of the year always gets its name
          spot = sides.find(free) || (main && sides[0]);
        if (!spot) return;
        const { left, b } = spot;
        boxes.push(b);
        words(x, s.name, left ? p - gap : p + gap, q + 5, {
          s: main ? 19 : 15,
          w: main ? 650 : 500,
          a: left ? 'right' : 'left',
          c: main ? '#ffd34d' : '#dfe8f4',
          halo: '#0b1226',
        });
      });
    // what happened in Yosemite
    const near = event(now),
      ink = css('--ink');
    events.forEach(e => {
      x.fillStyle = e === near ? '#e07b2c' : css('--mut');
      x.beginPath();
      x.arc(X(e.y), m.line + 14, e === near ? 7 : 3.6, 0, 7);
      x.fill();
    });
    for (let y = 1800; y <= 2000; y += narrow ? 100 : 50)
      words(x, String(y), X(y), H - 12, { s: 15, w: 500, a: 'center', c: css('--mut') });
    const text = `${Math.floor(near.y)}: ${near.t}`,
      p = X(near.y);
    x.font = "600 17px 'Source Sans 3', sans-serif";
    const parts = [''];
    text.split(' ').forEach(w => {
      const line = parts.at(-1) ? parts.at(-1) + ' ' + w : w;
      if (x.measureText(line).width > W - 40) parts.push(w);
      else parts[parts.length - 1] = line;
    });
    parts.slice(0, 2).forEach((line, i) => {
      const w = x.measureText(line).width;
      words(x, line, clamp(p, m.l + w / 2, W - m.r - w / 2), m.line + 44 + i * 21, {
        s: 17,
        w: 600,
        a: 'center',
        c: ink,
      });
    });
  }
  g = canvas(box, draw, { 'aria-label': 'Stars, placed at the year in which their light left', tabindex: 0 });
  function read() {
    const s = over || best(now),
      when = month(s.ra);
    A.read(
      `${s.name}: its light left in about ${Math.round(s.y)}`,
      `${Math.round(s.far)} light-years away. ${s.dec > 60 ? 'You can see it all year, in the north.' : `Look for it on evenings around ${MONTH[when]}.`}`,
    );
    g.redraw();
  }
  const pointed = e => {
    const [a, b] = g.pos(e);
    if (b > m.line) return null;
    return (
      stars
        .map(s => [Math.hypot(m.X(s.y) - a, m.Y(s.mag) - b), s])
        .sort((p, q) => p[0] - q[0])
        .find(q => q[0] < 20)?.[1] || null
    );
  };
  let held = false;
  const slide = A.slider({
    k: 'year',
    label: 'The year you were born, or any other',
    min: FIRST + 2,
    max: year - 8,
    v: now,
    f: String,
    on: v => {
      now = v;
      over = null;
      if (g) read();
    },
  });
  const pull = e =>
    slide(clamp(Math.round(FIRST + ((g.pos(e)[0] - m.l) / (g.W - m.l - m.r)) * (year - FIRST)), FIRST + 2, year - 8));
  g.cv.addEventListener('pointerdown', e => {
    held = true;
    g.cv.setPointerCapture(e.pointerId);
    const s = pointed(e);
    if (s) {
      slide(Math.round(s.y));
      over = s;
      read();
    } else pull(e);
  });
  g.cv.addEventListener('pointermove', e => {
    if (held && e.buttons) return pull(e);
    const s = e.pointerType === 'mouse' ? pointed(e) : null;
    if (s !== over) {
      over = s;
      read();
    }
  });
  g.cv.addEventListener('pointerup', () => (held = false));
  A.note(
    `Each star stands at the year in which the light that you see tonight left it. Distances come from the Hipparcos satellite and are good to a few percent. ${stars.length} stars are shown, all of them bright enough for the bare eye.`,
  );
  A.table(
    ['Light left about', 'Star', 'Light-years', 'Best on evenings around', 'Yosemite at that time'],
    stars
      .slice()
      .sort((a, b) => b.y - a.y)
      .map(s => {
        const e = event(s.y);
        return [
          String(Math.round(s.y)),
          s.name,
          fmt(Math.round(s.far)),
          s.dec > 60 ? 'all year' : MONTH[month(s.ra)],
          Math.abs(e.y - s.y) < 2.5 ? `${Math.floor(e.y)}: ${e.t}` : '',
        ];
      }),
    'all stars and years',
  );
  read();
}
