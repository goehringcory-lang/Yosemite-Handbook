// "Up the Nose": El Capitan drawn from the laser survey, with the places of the first ascent on it.
// The shape of the cliff is measured. Its light, color and trees are drawn, and the line of the route is approximate.
// Heights and dates follow Warren Harding's account in the American Alpine Journal (1959).
import { H } from '../chart.js';
import { LZ, img } from '../data.js';
import { calm, clamp, canvas, words as label } from '../kit.js';
import { A } from '../tool.js';
import { photoBeside } from './common.js';
import { CLIMB_SOURCES } from './sources.js';

const FOOT = 826, // rows of the drawing where the route starts and ends
  TOP = 100,
  FEET = 2900,
  Y = ft => FOOT - (ft / FEET) * (FOOT - TOP);
// the line of the route on the drawing, from the foot to the top
const LINE = [
  [508, 826], [503, 790], [505, 760], [515, 726], [541, 700], [568, 677], [576, 652], [567, 602], [580, 576],
  [579, 526], [582, 476], [588, 432], [590, 413], [561, 405], [566, 380], [590, 350], [598, 320], [598, 290],
  [599, 250], [597, 215], [596, 190], [599, 150], [599, 100],
];
const pointAt = ft => {
  const y = Y(ft);
  for (let i = 1; i < LINE.length; i++) {
    const [a, b] = [LINE[i - 1], LINE[i]];
    if (y >= b[1] - 0.01) {
      const t = a[1] === b[1] ? 1 : (a[1] - y) / (a[1] - b[1]);
      return [a[0] + (b[0] - a[0]) * t, y];
    }
  }
  return LINE[LINE.length - 1];
};

export const PLACES = [
  {
    ft: 0,
    t: 'The start',
    when: 'July 4, 1957',
    p: 'The Nose is the great prow where El Capitan’s two main faces meet. Warren Harding, Mark Powell and Bill Feuerer started up it on July 4, 1957, fixing ropes behind them so that they could go down and come back.',
  },
  {
    ft: 550,
    t: 'Sickle Ledge',
    tab: 'Sickle',
    when: 'July 1957',
    p: 'A curved ledge shaped like a sickle. The first team made a camp here on their third day.',
  },
  {
    ft: 900,
    t: 'Stoveleg Cracks',
    tab: 'Stovelegs',
    when: 'Summer 1957',
    p: 'Straight cracks two to three inches wide. Pitons made from the legs of old stoves fitted them. By the end they were too battered to hold, and the team went down, 150 feet short of the tower above, leaving ropes in place.',
  },
  {
    ft: 1200,
    t: 'Dolt Tower',
    when: 'Spring 1958',
    p: 'A ledge named for Bill “Dolt” Feuerer, who built a wheeled cart to haul gear up to it. The team carried a winch up here.',
  },
  {
    ft: 1500,
    t: 'El Cap Towers',
    tab: 'Towers',
    when: 'May 1958',
    p: 'The goal of the first push. The team reached these pinnacles ten months after they started.',
    real: ['cl_tf_pratt', 'El Cap Tower, 1960'],
  },
  {
    ft: 1650,
    t: 'Boot Flake',
    when: 'Spring 1958',
    p: 'A flake of rock shaped like a boot. It was the high point when the spring of 1958 ended.',
    real: ['cl_bootflake', 'The real one'],
  },
  {
    ft: 1700,
    t: 'The King Swing',
    tab: 'King Swing',
    when: 'A pendulum',
    p: 'To reach the next crack, a climber hangs on the rope and runs back and forth across the wall until a hand can grab it. Swings like this made the first team climb about 3,400 feet on a wall 2,900 feet high.',
  },
  {
    ft: 2000,
    t: 'The Great Roof',
    tab: 'Great Roof',
    when: '1958 and 1993',
    p: 'A huge overhang that the first team dreaded. They went around its right side and found it easier than they had feared. In 1993 Lynn Hill climbed it free on the first try of that climb.',
    real: ['cl_greatroof', 'The real one'],
  },
  {
    ft: 2400,
    t: 'Camp VI',
    when: 'November 1958',
    p: 'A ledge below the last hard pitches. The first team sat out a storm here on their final push.',
    real: ['cl_tf_diamond', 'Camp VI, 1960'],
  },
  {
    ft: 2500,
    t: 'Changing Corners',
    tab: 'Corners',
    when: '1993',
    p: 'A tiny, smooth corner, the hardest part of climbing the Nose free. Hill practiced it for three days and then freed it, with a move that turns the whole body around.',
  },
  {
    ft: 2800,
    t: 'The last overhang',
    tab: 'Overhang',
    when: 'November 11 and 12, 1958',
    p: 'Ninety feet of rock that leans out. Harding drilled bolt after bolt all night, 28 of them, and pulled over the top at 6 in the morning.',
  },
  {
    ft: 2900,
    t: 'The top',
    when: 'November 12, 1958',
    p: 'The first ascent took 45 days of climbing, spread over 18 months. The second team, in 1960, needed about a week. The fastest time today is 1 hour, 58 minutes and 7 seconds.',
  },
];
const feet = n => n.toLocaleString('en-US') + ' ft';

export function nose() {
  const wall = LZ('climb').wall,
    say = H('span', { class: 'al-n', 'aria-live': 'polite' });
  let at = -1,
    zoomed = false,
    ft = 0, // where the climber is drawn now
    zoom = 1,
    move = null,
    g,
    area,
    box,
    strip,
    back,
    on,
    real, // the photograph in the corner
    map = null, // drawing pixels to screen pixels, from the last frame
    cliff = null; // the drawing, once it is there

  A.pane(host => {
    const v = H('div', { class: 'v al' }, host);
    area = H('div', { class: 'al-pic cl-nose' }, v);
    strip = H('div', { class: 'al-strip', role: 'group', 'aria-label': 'Places on the route' }, v);
    box = H('div', { class: 't al-t cl-tbl' }, host);
    PLACES.forEach((p, i) => {
      const b = H('button', { type: 'button', 'aria-label': `${p.t}, about ${feet(p.ft)} up` }, strip);
      H('i', { class: 'long', 'aria-hidden': 'true' }, b, feet(p.ft));
      H('b', {}, b, p.tab || p.t);
      b.addEventListener('click', () => set(i));
    });
  }, 'duo story');
  g = canvas(area, draw, { 'aria-label': 'El Capitan from the south, with the route of the Nose marked on it' });
  real = photoBeside(area, 'high');
  img(wall.u).then(i => {
    cliff = i;
    g.redraw();
  });
  g.cv.style.cursor = 'pointer';
  g.cv.addEventListener('click', pick);
  back = A.btn('Back', () => set(at - 1));
  on = A.btn('Climb higher', () => set(at + 1), true);
  on.after(say);
  A.note('A drawing from a laser survey of El Capitan. The line of the route is approximate. Tap a dot, or climb.');
  A.keys(e => {
    const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
    if (!by || !PLACES[at + by]) return false;
    e.preventDefault();
    set(at + by);
    return true;
  });
  A.table(
    ['Place', 'About how high (feet)', 'When', 'What happened'],
    PLACES.map(p => [p.t, p.ft, p.when, p.p]),
    'the places',
  );

  function write() {
    const p = PLACES[at];
    box.textContent = '';
    H('p', { class: 'al-when' }, box, p.when);
    H('h3', {}, box, p.t);
    H('p', {}, box, p.p);
    H('p', { class: 'cl-ft' }, box, p.ft ? `About ${p.ft.toLocaleString('en-US')} feet up` : 'At the foot of the wall');
    const b = H('button', { type: 'button', class: 'btn' }, box, zoomed ? 'See the whole wall' : 'Look closer');
    b.addEventListener('click', () => {
      zoomed = !zoomed;
      real.close();
      write();
      glide();
    });
    const s = H('p', { class: 'al-cr' }, box, 'Drawn from the 2019 laser survey (USGS 3DEP). Heights and dates: ');
    H('a', { href: CLIMB_SOURCES.harding59[1], target: '_blank', rel: 'noopener' }, s, 'Harding’s account');
    s.append('.');
  }
  function set(i) {
    if (i < 0 || i >= PLACES.length || i === at) return;
    const first = at < 0;
    at = i;
    real.show(...(PLACES[i].real || []));
    write();
    box.scrollTop = 0;
    say.textContent = `${i + 1} of ${PLACES.length}`;
    back.disabled = !i;
    on.disabled = i === PLACES.length - 1;
    [...strip.children].forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    const b = strip.children[i];
    strip.scrollTo({
      left: b.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2,
      behavior: calm() || first ? 'auto' : 'smooth',
    });
    glide(first);
  }
  function glide(now) {
    const to = { ft: PLACES[at].ft, zoom: zoomed ? 2.3 : 1 };
    if (now || calm()) {
      ({ ft, zoom } = to);
      move = null;
      g.stop();
      return g.redraw();
    }
    move = { from: { ft, zoom }, to, t0: performance.now() };
    g.run();
  }
  function pick(e) {
    if (!map) return;
    const [x, y] = g.pos(e);
    let best = -1,
      d = 30;
    PLACES.forEach((p, i) => {
      const [u, v] = pointAt(p.ft),
        k = Math.hypot(map.X(u) - x, map.Y(v) - y);
      if (k < d) {
        d = k;
        best = i;
      }
    });
    if (best >= 0) set(best);
  }

  // where the drawing lies on the screen: all of the wall, or close around one place
  function view(W, Hh) {
    const base = Math.min(Math.max(W / wall.w, Hh / wall.h), Hh / 790),
      k = (zoom - 1) / 1.3,
      p = pointAt(ft),
      cx = 600 + (p[0] - 600) * clamp(k, 0, 1),
      cy = 455 + (p[1] - 455) * clamp(k, 0, 1),
      s = base * zoom;
    let ox = W / 2 - cx * s,
      oy = Hh / 2 - cy * s;
    ox = wall.w * s >= W ? clamp(ox, W - wall.w * s, 0) : (W - wall.w * s) / 2;
    oy = wall.h * s >= Hh ? clamp(oy, Hh - wall.h * s, 0) : Hh - wall.h * s;
    return { s, ox, oy, X: u => ox + u * s, Y: v => oy + v * s };
  }
  function draw(x, W, Hh) {
    if (move) {
      const u = Math.min(1, (performance.now() - move.t0) / 800),
        e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
      ft = move.from.ft + (move.to.ft - move.from.ft) * e;
      zoom = move.from.zoom + (move.to.zoom - move.from.zoom) * e;
      if (u >= 1) {
        move = null;
        g.stop();
      }
    }
    const m = (map = view(W, Hh)),
      sky = x.createLinearGradient(0, 0, 0, Hh);
    sky.addColorStop(0, '#8fb8d8');
    sky.addColorStop(1, '#dbe8ee');
    x.fillStyle = sky;
    x.fillRect(0, 0, W, Hh);
    // beyond the edges of the drawing: forest below, sky above
    x.fillStyle = '#2f4633';
    x.fillRect(0, m.Y(wall.h) - 1, W, Hh);
    if (cliff) x.drawImage(cliff, m.ox, m.oy, wall.w * m.s, wall.h * m.s);

    const line = (from, to) => {
      x.beginPath();
      let first = true;
      const put = ([u, v]) => (first ? (x.moveTo(m.X(u), m.Y(v)), (first = false)) : x.lineTo(m.X(u), m.Y(v)));
      put(pointAt(from));
      LINE.forEach(q => {
        if (q[1] < Y(from) && q[1] > Y(to)) put(q);
      });
      put(pointAt(to));
      x.stroke();
    };
    x.lineJoin = 'round';
    x.lineCap = 'round';
    // what is still to climb
    x.setLineDash([7, 6]);
    x.strokeStyle = 'rgba(20,28,30,.55)';
    x.lineWidth = 4.5;
    line(ft, FEET);
    x.strokeStyle = '#fff';
    x.lineWidth = 2;
    line(ft, FEET);
    x.setLineDash([]);
    // what has been climbed
    x.strokeStyle = 'rgba(20,28,30,.45)';
    x.lineWidth = 6;
    line(0, ft);
    x.strokeStyle = '#e0632f';
    x.lineWidth = 3.5;
    line(0, ft);
    // the pendulum of the King Swing
    x.setLineDash([3, 4]);
    x.strokeStyle = '#fff';
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(m.X(590), m.Y(413));
    x.quadraticCurveTo(m.X(578), m.Y(450), m.X(561), m.Y(405));
    x.stroke();
    x.setLineDash([]);

    PLACES.forEach((p, i) => {
      const [u, v] = pointAt(p.ft),
        here = i === at;
      x.beginPath();
      x.arc(m.X(u), m.Y(v), here ? 7 : 4.5, 0, 7);
      x.fillStyle = here ? '#ffd34d' : '#fff';
      x.fill();
      x.lineWidth = 2;
      x.strokeStyle = '#14201f';
      x.stroke();
    });

    // the climber, and the name of the place
    const [u, v] = pointAt(ft),
      a = m.X(u),
      b = m.Y(v),
      size = 17 * Math.max(1, zoom * 0.7);
    climber(x, a - size * 0.45, b - size * 0.1, size);
    const p = PLACES[at];
    if (p && !move) {
      const right = a < W * 0.6,
        tx = a + (right ? 16 : -16),
        ty = Math.min(b - 2, Hh - 26);
      label(x, p.t, tx, ty, { s: 19, w: 700, a: right ? 'left' : 'right', c: '#111b1c', halo: '#f3f1ea' });
      label(x, p.ft ? 'about ' + feet(p.ft) : 'the foot of the wall', tx, ty + 19, {
        s: 15,
        w: 600,
        a: right ? 'left' : 'right',
        c: '#111b1c',
        halo: '#f3f1ea',
      });
    }
    // a ruler of heights at the left, when the whole wall is shown
    if (zoom < 1.05) {
      [0, 1000, 2000, 2900].forEach(h => {
        const y = m.Y(Y(h));
        x.strokeStyle = 'rgba(255,255,255,.85)';
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(8, y);
        x.lineTo(26, y);
        x.stroke();
        label(x, feet(h), 30, y + 5, { s: 14, w: 600, c: '#fff', halo: 'rgba(20,32,31,.7)' });
      });
    }
    // at the foot on a wide screen; in the sky on a phone, where the name of the start needs the foot
    const wide = W >= 520;
    label(x, 'Drawing from a laser survey', wide ? W - 10 : W / 2, wide ? Hh - 10 : 20, {
      s: 15,
      w: 600,
      a: wide ? 'right' : 'center',
      c: '#fff',
      halo: 'rgba(20,32,31,.65)',
    });
  }

  set(0);
}

// a small figure on the rock, one arm reaching up
function climber(x, a, b, s) {
  const limb = (...p) => {
    x.beginPath();
    p.forEach(([u, v], i) => (i ? x.lineTo(a + u * s, b + v * s) : x.moveTo(a + u * s, b + v * s)));
    x.stroke();
  };
  x.lineCap = 'round';
  x.strokeStyle = '#111b1c';
  [s * 0.2, s * 0.1].forEach((w, pass) => {
    x.strokeStyle = pass ? '#c2410c' : '#fff';
    x.lineWidth = w + (pass ? 0 : s * 0.02);
    limb([-0.05, -0.45], [-0.3, -0.62], [-0.2, -1]);
    limb([0.05, -0.45], [0.32, -0.36], [0.38, -0.66]);
    limb([0, -0.45], [0, -0.02]);
    limb([-0.02, 0], [-0.28, 0.2], [-0.16, 0.52]);
    limb([0.02, 0], [0.28, 0.1], [0.24, 0.42]);
  });
  x.fillStyle = '#c2410c';
  x.beginPath();
  x.arc(a, b - s * 0.7, s * 0.17, 0, 7);
  x.fill();
}
