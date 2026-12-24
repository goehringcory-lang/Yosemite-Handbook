// Shared pieces for the hands-on scenes: canvas, sound, timelines, wheels, silhouettes
import { S, H } from './chart.js';
import { LZ } from './data.js';
let A;
export const env = {};
export const kit = (a, d, t) => {
  A = env.A = a;
  env.D = d;
  env.TR = t;
};
// colors for a drawing come from the picture area, which is dark on most pages while the page around it is light
const stage = document.querySelector('#stage');
export const css = v => getComputedStyle(stage).getPropertyValue(v).trim();
export const dark = () => stage.dataset.theme === 'dark';
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const rng = s => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
export const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTH = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
// For a scene that waits for something: ask alive() at its start, and call what it gives after the wait. False means
// that the reader has moved on, and nothing may be changed any more.
export const alive = () => {
  let here = true;
  A.on(() => (here = false));
  return () => here;
};
// how far down the headline over the picture reaches
export const headRoom = () => {
  const r = document.getElementById('read');
  return r && !r.hidden ? r.offsetTop + r.offsetHeight + 8 : 10;
};
// Where the headline's own words lie over a canvas, on the opening picture of a section also its name, and the button for
// the numbers: boxes of left, top, right, bottom. A short title takes less room than the sentence below it. Names in a
// picture keep away from them. more: a selector for other things that lie over this canvas
export const covered = (canvas, more = '') => {
  const at = canvas.getBoundingClientRect(),
    line = document.createRange();
  return [
    ...document.querySelectorAll(
      '#bar:has(.over), #read:not([hidden]) > *, #tblbtn:not([hidden])' + (more && ', ' + more),
    ),
  ].map(e => {
    line.selectNodeContents(e);
    const b = (e.matches('#bar, #read > *') ? line : e).getBoundingClientRect();
    return [b.left - at.left, b.top - at.top, b.right - at.left, b.bottom - at.top];
  });
};
export const meets = (a, boxes) => boxes.some(b => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]);
// a canvas that fills its host, redraws on resize and theme change, and stops when the scene closes
export function canvas(host, draw, a = {}) {
  const cv = H('canvas', { class: 'full', role: 'img', ...a }, host),
    x = cv.getContext('2d');
  let raf = 0,
    on = false,
    t0 = performance.now();
  const g = {
    cv,
    x,
    W: 0,
    H: 0,
    redraw() {
      x.save();
      draw(x, g.W, g.H, (performance.now() - t0) / 1000);
      x.restore();
    },
    run() {
      if (on) return;
      on = true;
      const f = () => {
        if (!on) return;
        g.redraw();
        raf = requestAnimationFrame(f);
      };
      raf = requestAnimationFrame(f);
    },
    stop() {
      on = false;
      cancelAnimationFrame(raf);
    },
    pos(e) {
      const b = cv.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top];
    },
  };
  const size = () => {
    const w = host.clientWidth,
      h = host.clientHeight,
      d = Math.min(2, devicePixelRatio || 1);
    if (!w || !h) return;
    cv.width = w * d;
    cv.height = h * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    g.W = w;
    g.H = h;
    g.redraw();
  };
  const ro = new ResizeObserver(size);
  ro.observe(host);
  const th = () => g.redraw();
  addEventListener('yg-theme', th);
  A.on(() => {
    g.stop();
    ro.disconnect();
    removeEventListener('yg-theme', th);
  });
  g.W = host.clientWidth;
  g.H = host.clientHeight;
  requestAnimationFrame(size);
  return g;
}
export const disc = (x, a, b, r, c) => {
  x.fillStyle = c;
  x.beginPath();
  x.arc(a, b, r, 0, 7);
  x.fill();
};
export const oval = (x, a, b, rx, ry, c, t = 0) => {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(a, b, rx, ry, t, 0, 7);
  x.fill();
};
// A name whose place is in the picture stands there in full: at the edge it is moved in.
const inward = (x, t, a, align) => {
  const m = x.getTransform(),
    from = -m.e / m.a,
    to = from + x.canvas.width / m.a,
    w = x.measureText(t).width,
    left = a - (align === 'right' ? w : align === 'center' ? w / 2 : 0);
  if (m.b || !(a >= from && a <= to) || w > to - from - 8) return a;
  return a + clamp(left, from + 4, to - 4 - w) - left;
};
// breaks a sentence into lines that are no wider than w
const inLines = (x, t, w) => {
  const lines = [];
  for (const k of t.split(' ')) {
    const longer = lines.length ? lines.at(-1) + ' ' + k : k;
    if (lines.length && x.measureText(longer).width <= w) lines[lines.length - 1] = longer;
    else lines.push(k);
  }
  return lines;
};
// words on a canvas. o: s size, w weight, f font, a and b alignment, c color, halo, wide (break the lines at this width)
export function words(x, t, a, b, o = {}) {
  const size = o.s || 16;
  x.font = `${o.w || 600} ${size}px ${o.f || "'Source Sans 3',sans-serif"}`;
  x.textAlign = o.a || 'left';
  x.textBaseline = o.b || 'alphabetic';
  (o.wide ? inLines(x, String(t), o.wide) : [t]).forEach((line, i) => {
    const at = inward(x, line, a, o.a),
      y = b + i * size * 1.25;
    if (o.halo) {
      x.lineWidth = 4;
      x.lineJoin = 'round';
      x.strokeStyle = o.halo;
      x.strokeText(line, at, y);
    }
    x.fillStyle = o.c || css('--ink');
    x.fillText(line, at, y);
  });
}
export function wrap(x, t, a, b, w, lh) {
  const lines = inLines(x, t, w);
  lines.forEach((line, i) => x.fillText(line, a, b + i * lh));
  return b + lines.length * lh;
}
// smooth closed outline through points in a 100-unit box
const sm = P => {
  let d = '';
  const n = P.length,
    m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const s = m(P[n - 1], P[0]);
  d += `M${s}`;
  for (let i = 0; i < n; i++) {
    const e = m(P[i], P[(i + 1) % n]);
    d += `Q${P[i]} ${e}`;
  }
  return d + 'Z';
};
const poly = P => 'M' + P.map(p => p.join(' ')).join('L') + 'Z';
export const SH = {
  deer: [
    sm([
      [4, 31],
      [9, 25],
      [15, 19],
      [20, 18],
      [24, 24],
      [29, 36],
      [37, 43],
      [50, 45],
      [62, 43],
      [74, 43],
      [82, 47],
      [83, 54],
      [80, 62],
      [72, 67],
      [60, 66],
      [48, 66],
      [38, 65],
      [31, 58],
      [26, 48],
      [21, 38],
      [15, 36],
      [8, 35],
    ]),
    sm([
      [17, 20],
      [17, 12],
      [21, 5],
      [24, 10],
      [22, 19],
    ]),
    poly([
      [33, 60],
      [41, 62],
      [40, 78],
      [39.5, 97],
      [36, 97],
      [36, 78],
    ]),
    poly([
      [41, 62],
      [46, 62],
      [45.5, 78],
      [46, 97],
      [42.6, 97],
      [42, 78],
    ]),
    poly([
      [72, 60],
      [82, 54],
      [80, 68],
      [77, 76],
      [79, 97],
      [75.4, 97],
      [73, 77],
    ]),
    poly([
      [64, 62],
      [73, 62],
      [71, 76],
      [72, 97],
      [68.6, 97],
      [67, 77],
    ]),
    sm([
      [81, 46],
      [86, 50],
      [85, 57],
      [81, 55],
    ]),
  ],
  rack: 'M20 18C14 12 13 6 15 0M17 10C12 9 9 6 8 2M21 17C24 11 28 7 27 -1M25 9C30 9 32 5 32 2',
  horse: [
    sm([
      [3, 27],
      [6, 20],
      [13, 14],
      [20, 13],
      [25, 20],
      [31, 31],
      [41, 40],
      [56, 42],
      [72, 39],
      [84, 41],
      [90, 49],
      [88, 59],
      [78, 65],
      [60, 65],
      [42, 65],
      [33, 61],
      [27, 49],
      [21, 36],
      [14, 31],
      [6, 33],
    ]),
    poly([
      [16, 15],
      [17, 5],
      [22, 13],
    ]),
    poly([
      [32, 59],
      [41, 63],
      [39.5, 79],
      [40.5, 97],
      [35.5, 97],
      [35.5, 79],
    ]),
    poly([
      [42, 62],
      [48, 63],
      [47.5, 79],
      [51, 97],
      [46, 97],
      [43.5, 79],
    ]),
    poly([
      [74, 61],
      [84, 57],
      [83, 71],
      [80, 80],
      [83.5, 97],
      [78.5, 97],
      [75.5, 79],
    ]),
    poly([
      [66, 63],
      [74, 63],
      [73, 77],
      [75.5, 97],
      [70.5, 97],
      [68, 79],
    ]),
    sm([
      [87, 43],
      [95, 49],
      [97, 64],
      [92, 76],
      [89.5, 62],
    ]),
  ],
  bear: [
    sm([
      [3, 55],
      [6, 50],
      [13, 46],
      [19, 38],
      [27, 35],
      [37, 30],
      [48, 26],
      [60, 29],
      [73, 31],
      [84, 37],
      [91, 48],
      [91, 62],
      [86, 72],
      [72, 72],
      [58, 72],
      [44, 72],
      [34, 68],
      [26, 62],
      [17, 61],
      [9, 60],
    ]),
    sm([
      [19, 40],
      [18, 33],
      [23, 30],
      [27, 34],
      [25, 39],
    ]),
    poly([
      [31, 62],
      [45, 64],
      [44, 80],
      [44, 95],
      [32, 95],
      [31, 91],
      [35, 90],
      [34, 78],
    ]),
    poly([
      [45, 66],
      [56, 68],
      [54, 82],
      [54, 95],
      [44, 95],
      [44, 91],
      [47, 90],
    ]),
    poly([
      [78, 60],
      [91, 56],
      [91, 76],
      [93, 95],
      [81, 95],
      [80, 91],
      [83, 90],
      [81, 78],
    ]),
    poly([
      [67, 66],
      [79, 66],
      [77, 82],
      [78, 95],
      [67, 95],
      [66, 91],
      [70, 90],
    ]),
  ],
  bat: sm([
    [50, 34],
    [53, 28],
    [56, 34],
    [62, 33],
    [74, 22],
    [98, 26],
    [90, 38],
    [86, 50],
    [78, 46],
    [72, 54],
    [64, 50],
    [56, 60],
    [50, 66],
    [44, 60],
    [36, 50],
    [28, 54],
    [22, 46],
    [14, 50],
    [10, 38],
    [2, 26],
    [26, 22],
    [38, 33],
    [44, 34],
    [47, 28],
  ]),
  dive: sm([
    [50, 100],
    [57, 88],
    [63, 70],
    [66, 50],
    [62, 28],
    [56, 12],
    [54, 0],
    [50, 4],
    [46, 0],
    [44, 12],
    [38, 28],
    [34, 50],
    [37, 70],
    [43, 88],
  ]),
  bird: sm([
    [2, 40],
    [18, 34],
    [34, 38],
    [46, 46],
    [50, 50],
    [54, 46],
    [66, 38],
    [82, 34],
    [98, 40],
    [80, 42],
    [66, 50],
    [56, 58],
    [50, 66],
    [44, 58],
    [34, 50],
    [20, 42],
  ]),
  dipper: [
    sm([
      [14, 34],
      [20, 24],
      [30, 20],
      [40, 24],
      [50, 36],
      [66, 46],
      [84, 54],
      [98, 62],
      [82, 64],
      [66, 74],
      [48, 78],
      [32, 72],
      [24, 58],
      [22, 44],
    ]),
    poly([
      [17, 30],
      [2, 33],
      [17, 37],
    ]),
  ],
  acorn: [
    sm([
      [24, 42],
      [50, 40],
      [76, 42],
      [74, 62],
      [62, 82],
      [50, 96],
      [38, 82],
      [26, 62],
    ]),
    sm([
      [18, 40],
      [24, 26],
      [40, 18],
      [50, 17],
      [60, 18],
      [76, 26],
      [82, 40],
      [66, 45],
      [50, 46],
      [34, 45],
    ]),
    poly([
      [47, 18],
      [48, 6],
      [53, 5],
      [54, 18],
    ]),
  ],
  jar: [
    sm([
      [24, 30],
      [50, 28],
      [76, 30],
      [80, 40],
      [80, 86],
      [74, 94],
      [50, 95],
      [26, 94],
      [20, 86],
      [20, 40],
    ]),
    poly([
      [24, 12],
      [76, 12],
      [76, 26],
      [24, 26],
    ]),
  ],
  bag: [
    sm([
      [22, 30],
      [50, 34],
      [78, 30],
      [86, 60],
      [84, 92],
      [50, 96],
      [16, 92],
      [14, 60],
    ]),
    poly([
      [24, 10],
      [76, 10],
      [70, 28],
      [30, 28],
    ]),
  ],
  berry: [
    sm([
      [50, 18],
      [74, 24],
      [86, 46],
      [82, 72],
      [62, 88],
      [38, 88],
      [18, 72],
      [14, 46],
      [26, 24],
    ]),
    poly([
      [40, 22],
      [50, 30],
      [60, 22],
      [56, 34],
      [66, 40],
      [54, 40],
      [50, 50],
      [46, 40],
      [34, 40],
      [44, 34],
    ]),
  ],
  cooler: [
    poly([
      [8, 34],
      [92, 34],
      [88, 90],
      [12, 90],
    ]),
    poly([
      [4, 18],
      [96, 18],
      [96, 32],
      [4, 32],
    ]),
    poly([
      [38, 10],
      [62, 10],
      [62, 18],
      [58, 18],
      [58, 14],
      [42, 14],
      [42, 18],
      [38, 18],
    ]),
  ],
};
const P2 = new Map();
const p2 = d => {
  let p = P2.get(d);
  if (!p) P2.set(d, (p = new Path2D(d)));
  return p;
};
// draw a silhouette: left, top, width (100 units), optional flip and turn
export function shape(x, k, a, b, w, c, o = {}) {
  const s = w / 100;
  x.save();
  x.translate(a, b);
  if (o.turn) {
    x.translate(w / 2, w / 2);
    x.rotate(o.turn);
    x.translate(-w / 2, -w / 2);
  }
  if (o.flip) {
    x.translate(w, 0);
    x.scale(-1, 1);
  }
  x.scale(s, s);
  x.fillStyle = c;
  [].concat(SH[k]).forEach((d, i) => {
    if (o.c2 && i) x.fillStyle = o.c2;
    x.fill(p2(d));
  });
  if (o.rack) {
    x.strokeStyle = c;
    x.lineWidth = 2.4;
    x.lineCap = 'round';
    x.stroke(p2(SH.rack));
  }
  x.restore();
}
export const icon = (k, c1, c2, w = 34) => {
  const s = S('svg', { viewBox: '0 0 100 100', width: w, height: w, 'aria-hidden': 'true' });
  [].concat(SH[k]).forEach((d, i) => S('path', { d, fill: i ? c2 : c1 }, s));
  return s;
};
// ---------- sound: made in the browser, only after a tap
let ac;
export const audio = () => {
  ac = ac || new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') ac.resume();
  return ac;
};
export function noise(sec = 2) {
  const c = audio(),
    b = c.createBuffer(1, c.sampleRate * sec, c.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
export function river(gain = 0.25) {
  const c = audio(),
    s = c.createBufferSource(),
    l = c.createBiquadFilter(),
    l2 = c.createBiquadFilter(),
    g = c.createGain();
  s.buffer = noise(3);
  s.loop = true;
  l.type = l2.type = 'lowpass';
  l.frequency.value = 420;
  l2.frequency.value = 1500;
  g.gain.value = 0;
  g.gain.linearRampToValueAtTime(gain, c.currentTime + 0.4);
  s.connect(l).connect(l2).connect(g).connect(c.destination);
  s.start();
  return {
    g,
    stop() {
      g.gain.cancelScheduledValues(c.currentTime);
      g.gain.setTargetAtTime(0, c.currentTime, 0.08);
      s.stop(c.currentTime + 0.5);
    },
  };
}
export function chirp(f0, f1, dur = 0.05, gain = 0.2, pan = 0, at = 0) {
  const c = audio(),
    o = c.createOscillator(),
    g = c.createGain(),
    t = c.currentTime + at;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + Math.min(0.008, dur / 4));
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  let e = o.connect(g);
  if (pan && c.createStereoPanner) {
    const p = c.createStereoPanner();
    p.pan.value = pan;
    e = e.connect(p);
  }
  e.connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}
// ---------- a stepped timeline: events on a line, one large card. ev: [year,label,title,text,colour?,link?]
export function steps(o) {
  let i = o.at ?? 0;
  A.pane(h => {
    h.classList.add('steps');
    const top = H('div', { class: 'st-top' }, h),
      card = H('div', { class: 'st-card', 'aria-live': 'polite' }, h),
      line = H('div', { class: 'st-line' }, h);
    const E = o.ev,
      a = o.from ?? E[0][0],
      b = o.to ?? E.at(-1)[0];
    (o.bands || []).forEach(([y0, y1, l, c], k) => {
      const d = H(
        'div',
        {
          class: 'st-band',
          style: `left:${((y0 - a) / (b - a)) * 100}%;width:${((y1 - y0) / (b - a)) * 100}%;background:${c};top:${8 + k * 30}px`,
        },
        line,
      );
      const q = H('span', {}, d, l);
      requestAnimationFrame(() => {
        if (q.offsetWidth + 14 > d.offsetWidth) d.classList.add('out');
      });
    });
    const by = 8 + (o.bands || []).length * 30;
    const ax = H('div', { class: 'st-ax', style: `top:${by + 16}px` }, line);
    line.style.height = by + 52 + 'px';
    const D = E.map((e, k) => {
      const q = H(
        'button',
        {
          type: 'button',
          class: 'st-dot',
          style: `left:${((e[0] - a) / (b - a)) * 100}%;top:${by + 16}px`,
          'aria-label': `${e[1]}: ${e[2]}`,
        },
        line,
      );
      q.addEventListener('click', () => {
        set(k);
        sync(k);
      });
      return q;
    });
    H('b', { class: 'st-a' }, line, o.fl || String(a));
    H('b', { class: 'st-b' }, line, o.tl || String(b));
    // on a phone the picture grows with its longest step, so that nobody has to scroll inside it
    let high = 0;
    const grow = () => {
      const need = card.scrollHeight + line.offsetHeight + 42; // 42: the space around them
      if (innerWidth > 900 || need <= high) return;
      A.tall((high = need));
    };
    let sync = () => {};
    const set = k => {
      i = k;
      D.forEach((d, j) => {
        d.classList.toggle('on', j === k);
        d.classList.toggle('was', j < k);
      });
      const e = E[k];
      card.textContent = '';
      const t = H('div', { class: 'st-tx' }, card);
      H('strong', { class: 'st-y' }, t, e[1]);
      H('h3', {}, t, e[2]);
      H('p', {}, t, e[3]);
      if (e[5]) {
        const n = H('button', { type: 'button', class: 'btn' }, t, e[6] || 'Read more');
        n.addEventListener('click', () => A.go(e[5]));
      }
      if (o.side) {
        const s = H('div', { class: 'st-side' }, card);
        o.side(s, k, e);
        s.querySelectorAll('img').forEach(p => p.addEventListener('load', grow));
      }
      grow();
    };
    A.slider({
      min: 0,
      max: E.length - 1,
      v: i,
      label: o.label || 'Step through',
      play: o.play || 2600,
      ticks: E.map(e => e[1]),
      on: v => set(v),
    });
    sync = k => {
      const r = document.querySelector('#ctl .sld input');
      if (r) {
        r.value = k;
        r.dispatchEvent(new Event('input'));
      }
    };
  });
  A.table(
    ['When', 'What', 'Details'],
    o.ev.map(e => [e[1], e[2], e[3]]),
  );
}
// ---------- a year wheel. seg: [startMonth(0-12), endMonth, title, text, colour]
export function wheel(o) {
  let k = o.at ?? 0;
  A.tall(640); // on a phone the words stand under the wheel
  A.chart(h => {
    h.textContent = '';
    h.classList.add('wh');
    const W = h.clientWidth,
      Hh = h.clientHeight,
      wide = W > 620,
      R = wide ? Math.max(110, Math.min(Hh * 0.47, W * 0.235, 290)) : Math.max(84, Math.min(Hh * 0.27, (W - 64) / 2)),
      bx = H('div', { class: 'wh-s' }, h),
      z = R * 2 + 58,
      s = S('svg', { width: z, height: z, viewBox: `${-z / 2} ${-z / 2} ${z} ${z}`, class: 'cht' }, bx),
      an = m => ((m / 12) * 2 - 0.5) * Math.PI,
      P = (r, m) => [r * Math.cos(an(m)), r * Math.sin(an(m))];
    MO.forEach((m, i) => {
      const [x, y] = P(R + 17, i + 0.5);
      S('text', { x, y: y + 5, 'text-anchor': 'middle' }, s, R > 150 ? m : m[0]);
    });
    o.seg.forEach((g, i) => {
      const [a, b] = [g[0] + 0.05, g[1] - 0.05],
        r0 = R * 0.52,
        lg = b - a > 6 ? 1 : 0,
        p1 = P(R, a),
        p2 = P(R, b),
        p3 = P(r0, b),
        p4 = P(r0, a);
      const e = S(
        'path',
        {
          d: `M${p1}A${R} ${R} 0 ${lg} 1 ${p2}L${p3}A${r0} ${r0} 0 ${lg} 0 ${p4}Z`,
          fill: g[4],
          opacity: i === k ? 1 : 0.42,
          class: 'nd',
          tabindex: 0,
          role: 'button',
          'aria-label': g[2],
        },
        s,
      );
      const f = () => {
        k = i;
        A.redraw();
      };
      e.addEventListener('click', f);
      e.addEventListener('keydown', v => {
        if (v.key === 'Enter' || v.key === ' ') {
          v.preventDefault();
          f();
        }
      });
      const [x, y] = P(R * 0.76, (a + b) / 2);
      S('text', { x, y: y + 5, 'text-anchor': 'middle', class: 'on', 'pointer-events': 'none' }, s, g[5] || g[2]);
    });
    S('text', { x: 0, y: -4, 'text-anchor': 'middle', class: 'big2' }, s, o.c || '');
    S('text', { x: 0, y: 20, 'text-anchor': 'middle' }, s, o.c2 || '');
    const t = H('div', { class: 'wh-t' }, h),
      g = o.seg[k];
    H('strong', { class: 'st-y' }, t, g[2]);
    [].concat(g[3]).forEach(p => H('p', {}, t, p));
    const n = H('button', { type: 'button', class: 'btn' }, t, 'Next season');
    if (o.next) n.textContent = o.next;
    n.addEventListener('click', () => {
      k = (k + 1) % o.seg.length;
      A.redraw();
    });
  });
  A.table(
    ['From', 'To', 'What', 'Details'],
    o.seg.map(g => [
      MONTH[Math.floor(g[0]) % 12],
      MONTH[Math.floor(g[1] - 0.01) % 12],
      g[2],
      [].concat(g[3]).join(' '),
    ]),
  );
}
// play a canvas game with a mouse, a finger or the arrow keys and Enter
export function aim(g, { move, pick, step = 14 }) {
  const c = g.cv;
  let p = null;
  c.tabIndex = 0;
  const at = q => {
    p = [clamp(q[0], 0, g.W), clamp(q[1], 0, g.H)];
    move && move(p);
  };
  c.addEventListener('pointermove', e => at(g.pos(e)));
  c.addEventListener('click', e => {
    at(g.pos(e));
    pick && pick(p);
  });
  c.addEventListener('keydown', e => {
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    p = p || [g.W / 2, g.H / 2];
    if (k) {
      e.preventDefault();
      at([p[0] + k[0] * step, p[1] + k[1] * step]);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick && pick(p);
    }
  });
}
// a small bighorn sheep, w wide, standing on (a,b)
export function sheep(x, a, b, w, c = '#b08d63', flip, al = 1) {
  const k = w / 20;
  x.save();
  x.globalAlpha *= al;
  x.translate(a, b);
  if (flip) x.scale(-1, 1);
  x.scale(k, k);
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(0, -9, 7.4, 4.2, 0, 0, 7);
  x.fill();
  x.fillRect(-6.4, -7, 1.8, 7);
  x.fillRect(-3.4, -7, 1.7, 7);
  x.fillRect(2.6, -7, 1.7, 7);
  x.fillRect(5, -7, 1.8, 7);
  x.beginPath();
  x.moveTo(4.5, -11.5);
  x.lineTo(8.4, -16);
  x.lineTo(12.4, -14.2);
  x.lineTo(12, -12.4);
  x.lineTo(9, -11.6);
  x.lineTo(7, -7.5);
  x.fill();
  x.strokeStyle = '#6d5236';
  x.lineWidth = 1.7;
  x.beginPath();
  x.arc(7.2, -14.4, 2.5, -0.9, 3.6, true);
  x.stroke();
  x.fillStyle = '#fff';
  x.beginPath();
  x.ellipse(-7, -9.4, 1.7, 2.4, 0, 0, 7);
  x.fill();
  x.restore();
}
// what stands beside the words in a timeline: a picture, a quotation or a number
export const fig = (s, k, cap) => {
  const p = LZ('pics').pics[k],
    f = H('figure', {}, s);
  H('img', { src: p.u, alt: p.t }, f);
  H('figcaption', {}, f, cap || `${p.t}, ${p.a || p.s}, ${p.d}`);
};
export const quote = (s, t, by) => {
  const q = H('blockquote', {}, s, `“${t}”`);
  H('small', {}, q, by);
};
export const num = (s, a, b) => {
  const d = H('div', { class: 'st-num' }, s);
  H('strong', {}, d, a);
  H('span', {}, d, b);
};
