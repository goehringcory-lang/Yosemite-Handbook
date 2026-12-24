// Where to stand: a group on a meadow, seen from above. Pull yourself around it and see what changes for the people.
// The Sun stands where it really is over Yosemite Valley at that hour. The view is always at the top of the picture.
import { H } from '../chart.js';
import { env, canvas, calm, clamp, dark, disc, oval, words, MONTH } from '../kit.js';
import { above, at, moment, sun } from '../night/ephemeris.js';

const SPOT = { lat: 37.744, lon: -119.595 },
  RAD = Math.PI / 180,
  YEAR = 2027;
// what people came to see, and in which direction it lies from the meadows in the middle of the Valley
const VIEWS = {
  falls: ['Yosemite Falls', 352, 'north'],
  dome: ['Half Dome', 87, 'east'],
  sentinel: ['Sentinel Rock', 178, 'south'],
};
const HEAR = 35, // feet: farther than this the last row misses words (a rule of thumb)
  GLARE = 40; // degrees: this close to the Sun nobody can look (a rule of thumb)

const angle = (ax, ay, bx, by) =>
  Math.acos(clamp((ax * bx + ay * by) / (Math.hypot(ax, ay) * Math.hypot(bx, by) || 1), -1, 1)) / RAD;
const hour = v => {
  const h = Math.floor(v),
    m = Math.round((v - h) * 60);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};
// people in curved rows, as they gather around somebody who stands in front of the view
const ROWS = { 8: [8], 16: [7, 9], 30: [8, 10, 12] },
  SPREAD = 130 * RAD;
const gather = n =>
  ROWS[n].flatMap((count, row) => {
    const r = Math.max(9 + row * 3.5, (count * 3.1) / SPREAD);
    return Array.from({ length: count }, (_, i) => {
      const a = Math.PI / 2 + (i / (count - 1) - 0.5) * SPREAD;
      return [Math.cos(a) * r, Math.sin(a) * r - 6];
    });
  });

export function stand() {
  const { A } = env;
  let view = 'dome',
    month = 6,
    time = 9,
    group = gather(16),
    me = [-19, 14], // feet, from the middle of the picture
    light = { alt: 0, az: 0 },
    g,
    said,
    f = 6, // pixels a foot
    raf = 0;

  // what the people get out of it when you stand at p
  function judge(p) {
    const cx = group.reduce((s, q) => s + q[0], 0) / group.length,
      cy = group.reduce((s, q) => s + q[1], 0) / group.length,
      face = [cx - p[0], cy - p[1]],
      rel = (light.az - VIEWS[view][1]) * RAD,
      to = [Math.sin(rel), -Math.cos(rel)],
      far = Math.max(...group.map(q => Math.hypot(q[0] - p[0], q[1] - p[1]))),
      near = Math.min(...group.map(q => Math.hypot(q[0] - p[0], q[1] - p[1]))),
      seen = group.map(q => angle(face[0], face[1], q[0] - p[0], q[1] - p[1])),
      behind = seen.filter(d => d > 100).length,
      aside = seen.filter(d => d > 76).length,
      off = angle(p[0] - cx, p[1] - cy, 0, -1),
      up = light.alt > -0.5,
      low = up && light.alt < 48,
      blind = low ? group.filter(q => angle(p[0] - q[0], p[1] - q[1], to[0], to[1]) < GLARE).length : 0,
      mine = low && angle(face[0], face[1], to[0], to[1]) < GLARE;
    return {
      center: [cx, cy],
      sun: to,
      up,
      blind,
      off,
      far,
      rows: [
        [
          !aside && near > 4,
          behind
            ? `${behind === 1 ? 'One person sees' : behind + ' people see'} only your back.`
            : near <= 4
              ? 'You are standing too close to the group. Take a step back.'
              : aside
                ? `${aside === 1 ? 'One person sees' : aside + ' people see'} you only from the side.`
                : 'Everyone can see your face.',
        ],
        [
          far <= HEAR,
          far <= HEAR
            ? 'Everyone can hear you.'
            : `The farthest person is ${Math.round(far)} feet away and misses much of what you say. Move closer.`,
        ],
        [
          off <= 50,
          off <= 28
            ? `${VIEWS[view][0]} is directly behind you.`
            : off <= 50
              ? `Visitors can see both you and ${VIEWS[view][0]}.`
              : off <= 105
                ? `Visitors must turn their heads to see ${VIEWS[view][0]}.`
                : `${VIEWS[view][0]} is behind them, so they will turn away from you.`,
        ],
        [
          blind <= group.length / 4,
          blind > group.length / 4
            ? `The Sun is in their eyes: ${blind} of ${group.length} visitors cannot look toward you.`
            : !up
              ? 'The Sun is below the horizon.'
              : !low
                ? 'The Sun is high enough that it blinds no one.'
                : mine
                  ? 'The Sun is in your eyes instead of theirs, right where it belongs.'
                  : 'The Sun is to the side or behind the group.',
        ],
      ],
    };
  }
  const score = j => j.rows.filter(r => r[0]).length;

  // ---------- the picture
  function scenery(x, W, top) {
    const night = dark(),
      sky = x.createLinearGradient(0, 0, 0, top);
    (night ? ['#16293a', '#2a4250'] : ['#a9d0e2', '#e6efe6']).forEach((c, i) => sky.addColorStop(i, c));
    x.fillStyle = sky;
    x.fillRect(0, 0, W, top);
    const rock = night ? '#56666a' : '#aab3b0',
      shade = night ? '#435256' : '#929d9b',
      wood = night ? '#1f3a30' : '#5b7f62',
      m = W / 2,
      u = top / 100;
    const shape = (c, p) => {
      x.fillStyle = c;
      x.beginPath();
      p.forEach(([a, b], i) => (i ? x.lineTo(m + a * u, top - b * u) : x.moveTo(m + a * u, top - b * u)));
      x.fill();
    };
    shape(shade, [[-400, 0], [-400, 46], [-260, 60], [-150, 38], [-60, 30], [90, 34], [200, 58], [330, 44], [420, 62], [420, 0]]); // prettier-ignore
    if (view === 'dome') {
      shape(rock, [[-70, 0], [-58, 30], [-40, 62], [-22, 80], [0, 88], [16, 84], [24, 74], [27, 30], [48, 14], [70, 0]]); // prettier-ignore
      shape(shade, [[4, 0], [10, 50], [16, 84], [24, 74], [27, 30], [48, 14], [70, 0]]); // prettier-ignore
    } else if (view === 'falls') {
      shape(rock, [[-190, 0], [-180, 66], [-110, 80], [-30, 84], [-6, 78], [8, 78], [40, 88], [120, 78], [190, 60], [200, 0]]); // prettier-ignore
      x.strokeStyle = '#fff';
      x.lineCap = 'round';
      [
        [0, 78, -3, 42, 5],
        [-3, 42, 7, 26, 2.5],
        [7, 26, 6, 8, 5],
      ].forEach(([a, b, c, d, w]) => {
        x.lineWidth = Math.max(1.5, w * u * 0.7);
        x.beginPath();
        x.moveTo(m + a * u, top - b * u);
        x.lineTo(m + c * u, top - d * u);
        x.stroke();
      });
    } else {
      shape(rock, [[-80, 0], [-60, 30], [-38, 44], [-20, 74], [-6, 92], [4, 90], [20, 60], [34, 40], [64, 26], [84, 0]]); // prettier-ignore
      shape(shade, [[2, 0], [0, 50], [4, 90], [20, 60], [34, 40], [64, 26], [84, 0]]); // prettier-ignore
    }
    x.fillStyle = wood;
    for (let a = -10; a < W + 14; a += 13) {
      const h = (12 + 7 * Math.sin(a * 0.31) + 5 * Math.sin(a * 0.83)) * Math.max(0.7, u);
      x.beginPath();
      x.moveTo(a - 9, top + 1);
      x.lineTo(a, top - h);
      x.lineTo(a + 9, top + 1);
      x.fill();
    }
  }
  // a person from above: shoulders, head and nose turned toward (dx, dy)
  function figure(x, a, b, dx, dy, size, coat, skin, hat) {
    x.save();
    x.translate(a, b);
    x.rotate(Math.atan2(dy, dx));
    oval(x, 0, 0, size * 0.55, size, coat);
    disc(x, size * 0.52, 0, size * 0.2, skin);
    disc(x, size * 0.08, 0, size * 0.52, skin);
    if (hat) {
      disc(x, 0, 0, size * 0.78, hat);
      disc(x, 0, 0, size * 0.42, '#8a5b22');
    } else disc(x, -size * 0.06, 0, size * 0.46, '#4a3a30');
    x.restore();
  }
  const COATS = ['#3f7cac', '#7a8f3c', '#8a5a83', '#c2703d', '#4f8f86', '#a34a4a'],
    SKINS = ['#f0c9a4', '#d8a47f', '#a8704a', '#7a4c30', '#e3b58e'];
  function draw(x, W, Hh) {
    if (!g) return;
    const night = dark(),
      top = clamp(Hh * 0.24, 84, 150),
      m = W / 2,
      mid = top + (Hh - top) * 0.52;
    f = Math.min(W / 86, (Hh - top) / 53);
    const X = a => m + a * f,
      Y = b => mid + b * f,
      j = judge(me);
    x.fillStyle = night ? '#1c2f26' : '#d3e0bd';
    x.fillRect(0, top, W, Hh - top);
    // a boardwalk
    x.strokeStyle = night ? '#4b4a3d' : '#c9b48c';
    x.lineWidth = 6 * f;
    x.beginPath();
    x.moveTo(-10, Y(24));
    x.quadraticCurveTo(X(0), Y(18), W + 10, Y(26));
    x.stroke();
    scenery(x, W, top);
    // the Sun, at the edge of the meadow, and the shadows
    const high = clamp(light.alt, 0, 90),
      long = j.up ? Math.min(34, 5.6 / Math.tan(Math.max(7, high) * RAD)) : 0;
    if (j.up) {
      x.strokeStyle = night ? 'rgba(0,0,0,.42)' : 'rgba(40,60,40,.26)';
      x.lineCap = 'round';
      x.lineWidth = 2.3 * f;
      [...group, me].forEach(([a, b]) => {
        x.beginPath();
        x.moveTo(X(a), Y(b));
        x.lineTo(X(a - j.sun[0] * long), Y(b - j.sun[1] * long));
        x.stroke();
      });
      const reach = Math.min(
          (W / 2 - 26) / Math.abs(j.sun[0] || 1e-6),
          (j.sun[1] < 0 ? mid - top * 0.42 : Hh - mid - 26) / Math.abs(j.sun[1] || 1e-6),
        ),
        [sx, sy] = [m + j.sun[0] * reach, mid + j.sun[1] * reach],
        glow = x.createRadialGradient(sx, sy, 4, sx, sy, 90);
      glow.addColorStop(0, 'rgba(255,206,70,.85)');
      glow.addColorStop(1, 'rgba(255,206,70,0)');
      x.fillStyle = glow;
      x.fillRect(sx - 90, sy - 90, 180, 180);
      disc(x, sx, sy, 15, '#ffd23e');
      words(x, 'Sun', sx, sy + 5, { s: 15, w: 700, a: 'center', c: '#3a2c00' });
    }
    // from the people to you
    x.strokeStyle = night ? 'rgba(255,214,120,.24)' : 'rgba(150,96,10,.22)';
    x.lineWidth = 1.2;
    group.forEach(([a, b]) => {
      x.beginPath();
      x.moveTo(X(a), Y(b));
      x.lineTo(X(me[0]), Y(me[1]));
      x.stroke();
    });
    const size = Math.max(8, 1.75 * f);
    group.forEach(([a, b], i) =>
      figure(x, X(a), Y(b), me[0] - a, me[1] - b, size, COATS[(i * 5) % COATS.length], SKINS[(i * 3) % SKINS.length]),
    );
    disc(x, X(me[0]), Y(me[1]), size * 1.9, night ? 'rgba(255,201,77,.25)' : 'rgba(226,150,20,.25)');
    figure(
      x,
      X(me[0]),
      Y(me[1]),
      j.center[0] - me[0],
      j.center[1] - me[1],
      size * 1.15,
      '#5c6b3a',
      '#d8a47f',
      '#c79a4b',
    );
    words(x, 'You', X(me[0]), Y(me[1]) - size * 2.2, {
      s: 17,
      w: 700,
      a: 'center',
      c: night ? '#ffd98a' : '#6b4300',
      halo: night ? '#16241d' : '#e6eed6',
    });
    // north
    const n = -VIEWS[view][1] * RAD,
      [nx, ny] = [34, Hh - 34];
    x.save();
    x.translate(nx, ny);
    x.rotate(n);
    x.fillStyle = night ? '#dfeae4' : '#33443b';
    x.beginPath();
    x.moveTo(0, -17);
    x.lineTo(6, 6);
    x.lineTo(0, 2);
    x.lineTo(-6, 6);
    x.fill();
    x.restore();
    words(x, 'N', nx + Math.sin(n) * 26, ny - Math.cos(n) * 26 + 5, {
      s: 15,
      w: 700,
      a: 'center',
      c: night ? '#dfeae4' : '#33443b',
    });
  }

  // ---------- the words
  function tell() {
    const j = judge(me),
      n = score(j);
    said.textContent = '';
    H('h3', {}, said, n === 4 ? 'A good place to stand' : `${n} of 4`);
    const u = H('ul', { class: 'checks' }, said);
    j.rows.forEach(([good, text]) => {
      const l = H('li', { class: good ? 'good' : 'bad' }, u);
      H('b', {}, l, good ? 'Yes' : 'No');
      H('span', {}, l, text);
    });
    const b = H('button', { type: 'button', class: 'btn' }, said, 'Show me a good place');
    b.addEventListener('click', best);
    H('p', { class: 'dim' }, said, 'Drag yourself around the group, or use the arrow keys, then adjust the hour.');
    g && g.redraw();
  }
  function best() {
    let top = -1,
      to = me;
    for (let a = -40; a <= 40; a += 2)
      for (let b = -23; b <= 22; b += 2) {
        const j = judge([a, b]),
          s = score(j) * 100 - j.off * 0.25 - j.far * 0.35 - j.blind * 3;
        if (s > top) [top, to] = [s, [a, b]];
      }
    const from = me,
      start = performance.now(),
      step = t => {
        const k = calm() ? 1 : clamp((t - start) / 700, 0, 1),
          e = k * k * (3 - 2 * k);
        me = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e];
        tell();
        if (k < 1) raf = requestAnimationFrame(step);
      };
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(step);
  }
  const shine = () => {
    const t = moment(at(YEAR, month, 15, time)),
      p = sun(t);
    light = above(p.ra, p.dec, t, SPOT);
  };
  const put = (a, b) => {
    cancelAnimationFrame(raf);
    me = [clamp(a, -40, 40), clamp(b, -24, 24)];
    tell();
  };

  A.pane(host => {
    const v = H('div', { class: 'v stand' }, host);
    said = H('div', { class: 't', 'aria-live': 'polite' }, host);
    g = canvas(v, draw, {
      'aria-label': 'A group of people on a meadow from above. You are the figure with the hat.',
      tabindex: 0,
    });
  }, 'duo');
  const pull = e => {
    const [a, b] = g.pos(e),
      top = clamp(g.H * 0.24, 84, 150);
    put((a - g.W / 2) / f, (b - (top + (g.H - top) * 0.52)) / f);
  };
  g.cv.addEventListener('pointerdown', e => {
    g.cv.setPointerCapture(e.pointerId);
    pull(e);
  });
  g.cv.addEventListener('pointermove', e => g.cv.hasPointerCapture(e.pointerId) && pull(e));
  g.cv.addEventListener('keydown', e => {
    const by = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
    if (!by) return;
    e.preventDefault();
    e.stopPropagation();
    put(me[0] + by[0], me[1] + by[1]);
  });
  A.on(() => cancelAnimationFrame(raf));

  A.seg(
    Object.entries(VIEWS).map(([key, [name, , side]]) => [key, `${name}, ${side}`]),
    view,
    key => {
      view = key;
      tell();
    },
  );
  A.slider({
    label: 'Hour',
    min: 7,
    max: 19,
    step: 0.25,
    v: time,
    play: calm() ? 400 : 130,
    f: hour,
    on: v => {
      time = v;
      shine();
      tell();
    },
  });
  A.select(
    'Month',
    MONTH.map((m, i) => [i, m]),
    month,
    v => {
      month = +v;
      shine();
      tell();
    },
  );
  A.select(
    'People',
    [8, 16, 30].map(n => [n, String(n)]),
    16,
    v => {
      group = gather(+v);
      tell();
    },
  );
  A.note(
    `The Sun’s position is calculated for the 15th of the month, though valley cliffs can block it earlier. Rules of thumb used here: voices carry up to ${HEAR} feet, and visitors cannot look comfortably within ${GLARE} degrees of a low Sun.`,
  );
}
