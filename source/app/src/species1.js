// Hands-on scenes for bear, sequoia, frog, falcon and owl
import { H, S, frame, mark, fmt, hoverX } from './chart.js';
import {
  env,
  canvas,
  css,
  dark,
  calm,
  clamp,
  headRoom,
  rng,
  disc,
  oval,
  words,
  wrap,
  shape,
  SH,
  icon,
  steps,
  audio,
  noise,
  chirp,
} from './kit.js';
import { meet } from './meet.js';
const A = new Proxy({}, { get: (_, k) => env.A[k] });
const p2 = k => {
  const p = new Path2D();
  [].concat(SH[k]).forEach(d => p.addPath(new Path2D(d)));
  return p;
};
const ftin = v => `${Math.floor(v / 12)} ft ${v % 12} in`;
const HIT = {
  y: [2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
  i: [120, 165, 76, 38, 38, 24, 22, 38, 54, 38, 32, 34, 34],
  h: [16, 25, 39, 27, 27, 15, 22, 14, 26, 12, 17, 21, 28],
};
export const S1 = {
  bear_meet: () => meet('bear'),
  sequoia_meet: () => meet('sequoia'),
  // ---- build a bear's October day
  bear_cal() {
    const F = [
        ['acorn', 'Acorns', 'one pound', 1755, '#8a5a2b', '#5f3d1d'],
        ['berry', 'Blueberries', 'one pound', 259, '#4a62a8', '#4a62a8'],
        ['bag', 'Trail mix', 'one pound', 2096, '#b4552d', '#7c3a1e'],
        ['jar', 'Peanut butter', 'one jar', 2708, '#a9702c', '#c9952f'],
      ],
      G = 20000;
    let L = [],
      g,
      at = 0;
    const sum = () => L.reduce((a, i) => a + F[i][3], 0);
    A.pane(h => {
      const l = H('div', { class: 'bc-l' }, h),
        r = H('div', { class: 'bc-r' }, h),
        bear = p2('bear');
      g = canvas(
        l,
        (x, W, Hh) => {
          const t = sum(),
            w = Math.min(W * 0.86, (Hh - 150) * 1.12, 620),
            x0 = (W - w) / 2,
            ty = Math.max(88, Hh * 0.46 - w * 0.42),
            k = w / 100,
            tg = clamp(t / G, 0, 1);
          if (Math.abs(at - tg) < 0.002) at = tg;
          else {
            at += (tg - at) * (calm() ? 1 : 0.12);
            requestAnimationFrame(() => g.redraw());
          }
          x.save();
          x.translate(x0, ty);
          x.scale(k, k);
          x.fillStyle = dark() ? '#4a5f5b' : '#d9e0de';
          x.fill(bear);
          x.clip(bear);
          const y = 96 - at * 72;
          const gr = x.createLinearGradient(0, 96, 0, 24);
          gr.addColorStop(0, '#7a4a1f');
          gr.addColorStop(1, '#c27a34');
          x.fillStyle = gr;
          x.fillRect(0, y, 100, 100 - y);
          x.restore();
          oval(x, x0 + w * 0.5, ty + w * 0.955, w * 0.46, w * 0.02, dark() ? '#0c1413' : '#d3dad7');
          // everything eaten so far, laid out on the ground
          const sz = L.length > 60 ? 20 : L.length > 28 ? 26 : 34,
            per = Math.max(6, Math.floor((W - 30) / (sz + 3))),
            y1 = ty + w * 1.0 + 8;
          L.forEach((i, j) =>
            shape(x, F[i][0], 15 + (j % per) * (sz + 3), y1 + Math.floor(j / per) * (sz + 3), sz, F[i][4], {
              c2: F[i][5],
            }),
          );
        },
        { 'aria-label': 'American black bear silhouette that fills as you add food' },
      );
      H('h3', {}, r, 'Feed the bear');
      const say = () => {
        const t = sum(),
          i = L.at(-1);
        A.read(
          `${fmt(t)} of 20,000 calories`,
          t >= G
            ? 'Full for today. Tomorrow the search starts again.'
            : L.length
              ? `${F[i][1]}: ${fmt(F[i][3])} calories for ${F[i][2]}, ${((F[i][3] / G) * 100).toFixed(0)}% of the day`
              : 'Choose what this bear eats',
        );
        res.hidden = t < G;
        g.redraw();
      };
      F.forEach((f, i) => {
        const b = H('button', { type: 'button', class: 'food' }, r);
        b.append(icon(f[0], f[4], f[5], 40));
        const s = H('span', {}, b);
        H('strong', {}, s, f[1]);
        H('small', {}, s, f[2]);
        H('em', {}, b, '+' + fmt(f[3]));
        b.addEventListener('click', () => {
          if (sum() >= G) return;
          L.push(i);
          say();
        });
      });
      const res = H(
        'p',
        { class: 'say', hidden: '' },
        r,
        'One day’s energy equals 11 pounds of acorns, 77 pounds of blueberries, 10 pounds of trail mix, or 7 jars of peanut butter. Which would you seek?',
      );
      const c = H('button', { type: 'button', class: 'btn' }, r, 'Start over');
      c.addEventListener('click', () => {
        L = [];
        say();
      });
      say();
    }, 'bcal game');
    A.note(
      'Calorie counts reflect human nutrition values from USDA food tables, using raw, shelled acorns. A bear’s actual intake may differ.',
    );
    A.table(
      ['Food', 'Amount', 'Calories', 'To reach 20,000'],
      F.map(f => [f[1], f[2], f[3], (G / f[3]).toFixed(1)]),
    );
  },
  bear_inc() {
    A.tall(500);
    let m = 'a';
    A.seg(
      [
        ['a', '2013 to 2025'],
        ['b', 'Include 1998'],
      ],
      m,
      v => {
        m = v;
        A.redraw();
      },
    );
    A.chart(h => {
      h.textContent = '';
      h.classList.add('two');
      const ps = [H('div', { class: 'pane' }, h), H('div', { class: 'pane' }, h)],
        b = m === 'b';
      [
        [HIT.i, 'Bear incidents: break-ins, food theft, and damage', '--c1', b ? 1700 : 180],
        [HIT.h, 'Bears reported struck by vehicles', '--c2', b ? 1700 : 45],
      ].forEach(([v, l, c, mx], j) => {
        const f = frame(ps[j], {
            x: [b ? 1997 : 2012.4, 2025.6],
            y: [0, mx],
            xt: b ? [1998, 2013, 2019, 2025] : HIT.y,
            yl: l,
            m: { t: 34 },
          }),
          w = Math.min(54, ((f.W - f.m.l - f.m.r) / (b ? 28 : 13)) * 0.68);
        const bar = (y, q, t) => {
          mark(
            S(
              'rect',
              { x: f.X(y) - w / 2, y: f.Y(q), width: w, height: Math.max(1.5, f.Y(0) - f.Y(q)), rx: 3, fill: css(c) },
              f.g,
            ),
            [String(y), [t || q, j ? 'bears struck' : 'incidents']],
          );
          if (!b || y === 1998 || y === 2025)
            S('text', { x: f.X(y), y: f.Y(q) - 7, 'text-anchor': 'middle', class: 'dl' }, f.g, t || q);
        };
        if (b) {
          if (!j) bar(1998, 1600, 'about 1,600');
          const gap = [j ? '1998 to 2012:' : '1999 to 2012:', 'not in source table'],
            lines = f.X(2013) - f.X(1998) < 280 ? gap : [gap.join(' ')];
          lines.forEach((text, i) =>
            S('text', { x: f.X(2005.5), y: f.Y(mx * 0.45) + (i - (lines.length - 1)) * 19, 'text-anchor': 'middle' }, f.g, text),
          );
        }
        HIT.y.forEach((y, i) => bar(y, v[i]));
      });
    });
    A.read(
      m === 'a' ? '34 incidents and 28 bears struck by vehicles in 2025' : '',
      'Two bear-safety challenges that once differed dramatically in scale',
    );
    A.note('Counts come from Yosemite National Park’s bear statistics page. Unreported vehicle strikes are not included.');
    A.table(
      ['Year', 'Incidents', 'Bears struck by vehicles'],
      [[1998, 'about 1,600', null], ...HIT.y.map((y, i) => [y, HIT.i[i], HIT.h[i]])],
    );
  },
  seq_meet: () => meet('sequoia'),
  // ---- how many people to circle the tree
  seq_hug() {
    let v = 66,
      m = 't',
      g;
    const C = 96.5,
      COL = ['#d9773f', '#4a9bd4', '#e0b03c', '#7a5bb5', '#3f9f74', '#d2566f'];
    A.pane(h => {
      g = canvas(
        h,
        (x, W, Hh) => {
          const n = C / (v / 12),
            dk = dark();
          x.clearRect(0, 0, W, Hh);
          if (m === 't') {
            const R = Math.min(W * 0.36, (Hh - 120) * 0.4, 300),
              cx = W / 2,
              cy = Hh / 2 + 34,
              ft = R / 15.36,
              r = rng(7);
            disc(x, cx, cy, R, '#6b3a27');
            disc(x, cx, cy, R - 1.7 * ft, '#e2bd93');
            disc(x, cx, cy, R - 2.5 * ft, '#a65a3c');
            for (let i = 0; i < 70; i++) {
              x.strokeStyle = `rgba(70,28,16,${0.1 + 0.22 * r()})`;
              x.lineWidth = 0.5 + r() * 1.4;
              x.beginPath();
              const q = (R - 2.6 * ft) * Math.sqrt((i + 0.5) / 70);
              x.ellipse(cx, cy, q * (1 + 0.012 * (r() - 0.5)), q * (1 + 0.012 * (r() - 0.5)), r() * 3, 0, 7);
              x.stroke();
            }
            // people, hand to hand, seen from above
            const st = v / 12 / 15.36,
              rr = R + 1.05 * ft;
            let a = -Math.PI / 2;
            for (let i = 0; i < Math.ceil(n - 1e-6); i++) {
              const part = Math.min(1, n - i),
                a1 = a + st * part * (15.36 / 16.41) * (16.41 / 15.36);
              const c = COL[i % 6];
              x.globalAlpha = part < 1 ? 0.5 : 1;
              x.strokeStyle = c;
              x.lineWidth = Math.max(3, 0.42 * ft);
              x.lineCap = 'round';
              x.beginPath();
              x.arc(cx, cy, rr, a + 0.012, a1 - 0.012);
              x.stroke();
              const mid = (a + a1) / 2,
                px = cx + Math.cos(mid) * (rr + 0.35 * ft),
                py = cy + Math.sin(mid) * (rr + 0.35 * ft);
              if (part > 0.45) {
                x.save();
                x.translate(px, py);
                x.rotate(mid + Math.PI / 2);
                oval(x, 0, 0, 0.95 * ft, 0.55 * ft, c);
                disc(x, 0, -0.12 * ft, 0.42 * ft, '#5a3b28');
                x.restore();
              }
              x.globalAlpha = 1;
              a = a1;
            }
            words(x, (Math.round(n * 2) / 2).toString().replace('.5', '½'), cx, cy + 8, {
              s: Math.max(40, R * 0.42),
              w: 700,
              a: 'center',
              c: '#fff',
              f: "'National Park',sans-serif",
            });
            words(x, 'of you', cx, cy + R * 0.16 + 18, { s: 20, a: 'center', c: '#fff' });
            x.strokeStyle = css('--mut');
            x.lineWidth = 2;
            const bx = 20,
              by = Hh - 24;
            x.beginPath();
            x.moveTo(bx, by);
            x.lineTo(bx + 10 * ft, by);
            x.moveTo(bx, by - 5);
            x.lineTo(bx, by + 5);
            x.moveTo(bx + 10 * ft, by - 5);
            x.lineTo(bx + 10 * ft, by + 5);
            x.stroke();
            words(x, '10 feet', bx, by - 10, { s: 15, c: css('--mut') });
          } else {
            const k = (Hh - 150) / 212,
              gy = Hh - 34,
              cx = W * 0.44;
            oval(x, W / 2, gy + 4, W * 0.46, 9, dk ? '#1f2c28' : '#d6ddd2');
            const r = rng(5),
              bk = x.createLinearGradient(cx - 16 * k, 0, cx + 16 * k, 0);
            bk.addColorStop(0, '#8a4b31');
            bk.addColorStop(0.45, '#b9694a');
            bk.addColorStop(1, '#6b3525');
            x.fillStyle = bk;
            x.beginPath();
            x.moveTo(cx - 17 * k, gy);
            x.bezierCurveTo(cx - 13 * k, gy - 9 * k, cx - 11.5 * k, gy - 30 * k, cx - 9.5 * k, gy - 70 * k);
            x.lineTo(cx - 6 * k, gy - 150 * k);
            x.lineTo(cx - 1.6 * k, gy - 204 * k);
            x.lineTo(cx + 2 * k, gy - 204 * k);
            x.lineTo(cx + 6.4 * k, gy - 150 * k);
            x.lineTo(cx + 9.6 * k, gy - 70 * k);
            x.bezierCurveTo(cx + 11.6 * k, gy - 30 * k, cx + 13 * k, gy - 9 * k, cx + 17 * k, gy);
            x.fill();
            x.strokeStyle = '#8a4b31';
            x.lineCap = 'round';
            [
              [92, -1, 30, 14],
              [118, 1, 26, 16],
              [140, -1, 20, 12],
              [150, 1, 18, 16],
              [170, -1, 14, 12],
            ].forEach(([y, d, l, u]) => {
              x.lineWidth = (y === 92 ? 6.4 : 4) * k * 0.7;
              x.beginPath();
              x.moveTo(cx + d * 5 * k, gy - y * k);
              x.quadraticCurveTo(cx + d * (l * 0.7) * k, gy - (y - 3) * k, cx + d * l * k, gy - (y + u) * k);
              x.stroke();
            });
            for (let i = 0; i < 190; i++) {
              const y = 96 + r() * 112,
                w = (y > 188 ? 7 : y > 150 ? 20 : 27) * (1 - Math.abs(y - 150) / 170),
                d = (r() * 2 - 1) * w;
              oval(
                x,
                cx + d * k,
                gy - y * k,
                (2.4 + r() * 3.4) * k,
                (1.7 + r() * 2.2) * k,
                ['#2f5d39', '#3d7046', '#4d8453', '#26502f'][i % 4],
                r() * 3,
              );
            }
            x.fillStyle = '#1b120e';
            x.beginPath();
            x.moveTo(cx - 3 * k, gy);
            x.quadraticCurveTo(cx - 1 * k, gy - 26 * k, cx + 1.4 * k, gy - 34 * k);
            x.quadraticCurveTo(cx + 3 * k, gy - 20 * k, cx + 4.5 * k, gy);
            x.fill();
            const man = (a, hh, c) => {
              disc(x, a, gy - hh * k * 0.91, hh * k * 0.085, c);
              x.fillStyle = c;
              x.beginPath();
              x.roundRect(a - hh * k * 0.12, gy - hh * k * 0.8, hh * k * 0.24, hh * k * 0.8, hh * k * 0.06);
              x.fill();
            };
            man(cx + 27 * k, v / 12, css('--c2'));
            words(x, 'You', cx + 27 * k, gy - (v / 12 + 4) * k - 4, { s: 16, a: 'center' });
            // a school bus for comparison
            const X = cx + 52 * k;
            if (X + 40 * k < W - 10) {
              x.fillStyle = '#e0a526';
              x.beginPath();
              x.roundRect(X, gy - 10.5 * k, 40 * k, 8.6 * k, 2 * k);
              x.fill();
              x.fillStyle = '#22302f';
              for (let i = 0; i < 7; i++) x.fillRect(X + (3 + i * 5) * k, gy - 9 * k, 3.6 * k, 2.6 * k);
              disc(x, X + 8 * k, gy - 1.7 * k, 1.7 * k, '#22302f');
              disc(x, X + 31 * k, gy - 1.7 * k, 1.7 * k, '#22302f');
              words(x, 'A 40-foot bus', X, gy - 13 * k - 4, { s: 16 });
            }
            x.strokeStyle = css('--mut');
            x.lineWidth = 1.5;
            const q = cx - 46 * k;
            x.beginPath();
            x.moveTo(q, gy);
            x.lineTo(q, gy - 209 * k);
            x.moveTo(q - 6, gy - 209 * k);
            x.lineTo(q + 6, gy - 209 * k);
            x.moveTo(q - 6, gy);
            x.lineTo(q + 6, gy);
            x.stroke();
            words(x, '209 feet', q - 10, gy - 104 * k, { s: 18, a: 'right', w: 650 });
          }
        },
        { 'aria-label': 'The trunk of the Grizzly Giant with people around it, to scale' },
      );
    });
    A.seg(
      [
        ['t', 'From above'],
        ['s', 'From the side'],
      ],
      m,
      k => {
        m = k;
        g.redraw();
        A.note(
          k === 't'
            ? 'The trunk cross-section, people, and scale bar are drawn to the same scale.'
            : 'Heights and base width are drawn to scale; the branches are illustrated.',
        );
      },
    );
    A.slider({
      min: 42,
      max: 84,
      v,
      label: 'Your height',
      f: ftin,
      on: q => {
        v = q;
        const n = C / (v / 12);
        A.read(
          `${(Math.round(n * 2) / 2).toString().replace('.5', '½')} people your size`,
          'to encircle the base of the Grizzly Giant, fingertip to fingertip',
        );
        g && g.redraw();
      },
    });
    A.note('The trunk cross-section, people, and scale bar are drawn to the same scale.');
  },
  // ---- history written on a tree
  seq_rings() {
    const AGE = 2995,
      NOW = 2026,
      RIN = 153;
    const E = [
      [
        2022,
        '2022',
        'The Washburn Fire reaches the grove',
        'Fire crews set up sprinklers around the tree’s base. Every mature giant sequoia in the grove survived.',
      ],
      [
        1970,
        '1970s',
        'Prescribed fire returns to the grove',
        'For about 80 years fire suppression kept fire out, and almost no young giant sequoias took root.',
      ],
      [
        1890,
        '1890',
        'Yosemite becomes a national park',
        'In a trunk this massive, 136 annual rings span only a few inches.',
      ],
      [
        1864,
        '1864',
        'President Lincoln signs the Yosemite Grant',
        'Yosemite Valley and Mariposa Grove are set aside “for public use, resort, and recreation.”',
      ],
      [
        1776,
        '1776',
        'The Declaration of Independence',
        'The entire history of the United States lies outside this ring.',
      ],
      [1492, '1492', 'Columbus crosses the Atlantic', 'The tree is already about 2,460 years old.'],
      [1347, '1347', 'The Black Death reaches Europe', ''],
      [1066, '1066', 'William of Normandy conquers England', ''],
      [800, '800', 'Charlemagne is crowned in Rome', ''],
      [476, '476', 'The last Western Roman emperor is deposed', ''],
      [79, '79', 'Mount Vesuvius buries Pompeii', ''],
      [-43, '44 BC', 'Julius Caesar is assassinated', ''],
      [-220, '221 BC', 'China unites under its first emperor', ''],
      [-489, '490 BC', 'The Battle of Marathon', ''],
      [
        -752,
        '753 BC',
        'Traditional founding of Rome',
        'A hilltop village begins while this tree is already more than two centuries old.',
      ],
      [
        -968,
        'About 970 BC',
        'A seed lands on bare ground',
        'Plus or minus 250 years. Native American people already lived in Yosemite Valley, near where Wahhoga village stands today.',
      ],
    ];
    let i = 0,
      rr = null,
      g,
      hov = null;
    const rad = y => Math.sqrt(clamp((AGE - (NOW - y)) / AGE, 0, 1));
    A.tall(520);
    A.pane(h => {
      let base = null,
        bk = '';
      g = canvas(
        h,
        (x, W, Hh) => {
          x.clearRect(0, 0, W, Hh);
          // on a phone the words stand under the wood: the year, two lines of title and three of text
          const nar = W < 640,
            top = nar ? headRoom() + 12 : 0,
            R = nar ? clamp((Hh - top - 180) / 2, 50, W * 0.42) : Math.min(W * 0.33, (Hh - 60) * 0.47),
            cx = nar ? W / 2 : R + 26,
            cy = nar ? top + R : Hh / 2 + (Hh > 560 ? 24 : 36);
          // the wood is drawn once for each size
          const key = [W, Hh, R].join();
          if (bk !== key) {
            bk = key;
            const d = Math.min(2, devicePixelRatio || 1),
              q = Math.ceil(R * 2 + 20);
            base = document.createElement('canvas');
            base.width = base.height = q * d;
            const b = base.getContext('2d');
            b.scale(d, d);
            const o = q / 2,
              r = rng(11);
            disc(b, o, o, R + 7, '#5b3222');
            disc(b, o, o, R, '#e4c39b');
            disc(b, o, o, R * 0.965, '#b56a48');
            for (let k = 0; k < 260; k++) {
              const u = Math.sqrt((k + r() * 0.8) / 260);
              b.strokeStyle = `rgba(62,22,12,${0.07 + 0.2 * r() * r() + (k % 26 === 0 ? 0.18 : 0)})`;
              b.lineWidth = 0.4 + r() * 1.1;
              b.beginPath();
              b.ellipse(o, o, R * u * (1 + 0.006 * (r() - 0.5)), R * u * (1 + 0.006 * (r() - 0.5)), r() * 3, 0, 7);
              b.stroke();
            }
            b.fillStyle = 'rgba(30,14,8,.55)';
            for (let k = 0; k < 7; k++) {
              const a = r() * 6.28,
                u = 0.25 + r() * 0.68,
                w = 0.12 + r() * 0.16;
              b.beginPath();
              b.arc(o, o, R * u, a, a + w);
              b.arc(o, o, R * (u + 0.012), a + w, a, true);
              b.fill();
            }
            base._q = q;
          }
          x.drawImage(base, cx - base._q / 2, cy - base._q / 2, base._q, base._q);
          const t = rad(E[i][0]);
          if (rr == null || calm()) rr = t;
          else if (Math.abs(rr - t) > 0.0008) {
            rr += (t - rr) * 0.14;
            requestAnimationFrame(() => g.redraw());
          } else rr = t;
          // what grew since then is veiled
          x.fillStyle = dark() ? 'rgba(20,32,31,.52)' : 'rgba(251,252,251,.55)';
          x.beginPath();
          x.arc(cx, cy, R + 8, 0, 7);
          x.arc(cx, cy, R * rr, 0, 7, true);
          x.fill();
          x.strokeStyle = '#ffd34d';
          x.lineWidth = 3;
          x.beginPath();
          x.arc(cx, cy, Math.max(3, R * rr), 0, 7);
          x.stroke();
          E.forEach((e, k) => {
            const a = -Math.PI / 2 + 0.5 + k * 0.11,
              q = R * rad(e[0]);
            disc(
              x,
              cx + Math.cos(a) * q,
              cy + Math.sin(a) * q,
              k === i ? 7 : 4,
              k === i ? '#ffd34d' : 'rgba(255,255,255,.75)',
            );
          });
          const e = E[i],
            ago = NOW - e[0],
            inch = RIN * (1 - rad(e[0])),
            tx = nar ? 18 : cx + R + 44,
            tw = W - tx - 24;
          let y = nar ? cy + R + 34 : Math.max(112, cy - 90);
          words(x, e[1], tx, y + 8, { s: nar ? 32 : 52, w: 700, f: "'National Park',sans-serif", c: css('--hi') });
          y += nar ? 34 : 46;
          x.font = `650 ${nar ? 20 : 22}px 'National Park',sans-serif`;
          x.fillStyle = css('--ink');
          y = wrap(x, e[2], tx, y, tw, nar ? 24 : 27) + 4;
          x.font = "500 17px 'Source Sans 3',sans-serif";
          x.fillStyle = css('--mut');
          if (e[3]) y = wrap(x, e[3], tx, y, tw, 23) + 6;
          x.fillStyle = css('--ink');
          if (!nar || !e[3])
            wrap(
              x,
              inch > 150
                ? 'This is the center of the tree.'
                : `${fmt(ago)} rings from today, ${inch < 0.75 ? 'less than an inch' : `about ${Math.round(inch)} ${Math.round(inch) === 1 ? 'inch' : 'inches'}`} in from the bark.`,
              tx,
              y,
              tw,
              23,
            );
        },
        { 'aria-label': 'A slice through a giant sequoia with dates marked on its rings' },
      );
    });
    A.slider({
      min: 0,
      max: E.length - 1,
      v: 0,
      label: 'Walk toward the center',
      play: 2400,
      ticks: E.map(e => e[1]),
      on: v => {
        i = v;
        g && g.redraw();
      },
    });
    A.read('Cross-section of the Grizzly Giant', 'About 2,995 years from the outer bark to the first ring');
    A.note(
      'An illustration, not an actual core sample. It assumes a steady growth rate based on the trunk’s width about 5 feet above ground. The germination date could vary by 250 years.',
    );
    A.table(
      ['When', 'What', 'Years ago'],
      E.map(e => [e[1], e[2], NOW - e[0]]),
    );
  },
  // ---- what fire does for a seed
  seq_fire() {
    const K = {
      n: ['No fire', 0, '0 seedlings per hectare'],
      l: ['Low-severity fire', 46, '18,500 per hectare'],
      h: ['High-severity hot spot', 248, 'more than 99,000 per hectare'],
    };
    let k = 'n',
      t0 = 0,
      g;
    A.pane(h => {
      g = canvas(
        h,
        (x, W, Hh) => {
          const T = calm() ? 9 : (performance.now() - t0) / 1000,
            r = rng(3),
            n = K[k][1],
            fire = k !== 'n',
            dk = k === 'h';
          const hz = Hh * 0.4;
          const sky = x.createLinearGradient(0, 0, 0, hz);
          const open = fire && T > 2 ? 1 : 0;
          sky.addColorStop(0, k === 'h' && open ? '#bcd6d2' : '#4b6a57');
          sky.addColorStop(1, k === 'h' && open ? '#e4e9d2' : k === 'l' && open ? '#a9bf96' : '#6d8a68');
          x.fillStyle = sky;
          x.fillRect(0, 0, W, hz + 4);
          // trunks behind
          for (let i = 0; i < 15; i++) {
            const q = i % 5 === 2,
              w = q ? W * 0.075 : W * (0.01 + 0.012 * r()),
              a = (W * (i + 0.2 + r() * 0.5)) / 15;
            if (k === 'h' && open && !q && i % 3) continue;
            const c = q ? (fire && T > 1.4 ? ['#3a231b', '#a55a3c'] : ['#8f4c33', '#a55a3c']) : ['#3d4a3a', '#4a5846'];
            const gd = x.createLinearGradient(0, hz, 0, 0);
            gd.addColorStop(0, c[0]);
            gd.addColorStop(q ? 0.55 : 1, c[1]);
            x.fillStyle = gd;
            x.beginPath();
            x.moveTo(a - w * 0.66, hz + 6);
            x.quadraticCurveTo(a - w * 0.5, hz * 0.8, a - w * 0.42, 0);
            x.lineTo(a + w * 0.42, 0);
            x.quadraticCurveTo(a + w * 0.5, hz * 0.8, a + w * 0.66, hz + 6);
            x.fill();
          }
          if (open) {
            const bm = x.createLinearGradient(W * 0.3, 0, W * 0.55, Hh);
            bm.addColorStop(0, `rgba(255,244,196,${k === 'h' ? 0.5 : 0.28})`);
            bm.addColorStop(1, 'rgba(255,244,196,0)');
            x.fillStyle = bm;
            x.beginPath();
            x.moveTo(W * 0.36, 0);
            x.lineTo(W * 0.62, 0);
            x.lineTo(W * (k === 'h' ? 1 : 0.86), Hh);
            x.lineTo(W * 0.12, Hh);
            x.fill();
          }
          // ground: needles, then ash where the flames have passed
          x.fillStyle = '#8a6a45';
          x.fillRect(0, hz, W, Hh - hz);
          const fx = fire ? clamp((T - 0.1) / 2.3, 0, 1) * W * 1.12 : 0;
          for (let i = 0; i < 1500; i++) {
            const v = r(),
              y = hz + (Hh - hz) * v * v,
              u = r() * W,
              s = 2 + 10 * v;
            x.strokeStyle = ['#6f5233', '#a78255', '#5c4329', '#bd9767'][i % 4];
            x.lineWidth = 0.7 + v;
            x.beginPath();
            x.moveTo(u, y);
            x.lineTo(u + s * (r() - 0.3), y + s * 0.3 * (r() - 0.5));
            x.stroke();
          }
          if (fx > 0) {
            x.save();
            x.beginPath();
            x.rect(0, hz, Math.max(0, fx - 20), Hh - hz);
            x.clip();
            const ash = x.createLinearGradient(0, hz, 0, Hh);
            ash.addColorStop(0, k === 'h' ? '#8d8a82' : '#5b5148');
            ash.addColorStop(1, k === 'h' ? '#b9b5aa' : '#6b5f52');
            x.globalAlpha = k === 'h' ? 0.96 : 0.8;
            x.fillStyle = ash;
            x.fillRect(0, hz, W, Hh);
            x.globalAlpha = 1;
            for (let i = 0; i < 420; i++) {
              const v = r(),
                y = hz + (Hh - hz) * v * v;
              oval(x, r() * W, y, 2 + 7 * v, 1 + 2.4 * v, ['rgba(30,26,24,.5)', 'rgba(220,216,206,.35)'][i % 2]);
            }
            x.restore();
          }
          if (fire && T < 2.6 && !calm()) {
            for (let i = 0; i < 46; i++) {
              const v = i / 46,
                y = hz + (Hh - hz) * v * v,
                a = fx - 30 * Math.sin(i * 2.1) - 18,
                q = (16 + 70 * v) * (k === 'h' ? 1.7 : 0.8) * (0.7 + 0.5 * Math.sin(T * 13 + i * 1.7));
              if (a > W + 20) continue;
              const gg = x.createLinearGradient(0, y, 0, y - q);
              gg.addColorStop(0, 'rgba(255,196,64,.95)');
              gg.addColorStop(0.5, 'rgba(247,118,32,.8)');
              gg.addColorStop(1, 'rgba(214,60,20,0)');
              x.fillStyle = gg;
              x.beginPath();
              x.moveTo(a - q * 0.2, y);
              x.quadraticCurveTo(a - q * 0.12, y - q * 0.55, a + q * 0.06, y - q);
              x.quadraticCurveTo(a + q * 0.22, y - q * 0.4, a + q * 0.2, y);
              x.fill();
            }
          }
          // seeds drift down from the cones
          if (T > 1.8 && T < 6 && !calm())
            for (let i = 0; i < (fire ? 90 : 14); i++) {
              const d = r() * 2.4,
                p = (T - 1.8 - d) / 1.7;
              const u = r() * W,
                ye = hz + (Hh - hz) * r();
              if (p < 0 || p > 1) continue;
              oval(x, u + Math.sin(p * 9 + i) * 12, p * ye, 4, 1.8, '#d8b98a', p * 7 + i);
            }
          // seedlings, sorted so near ones overlap far ones
          const P = [];
          const r2 = rng(21);
          for (let i = 0; i < n; i++) {
            const v = 0.05 + 0.93 * r2();
            P.push([r2() * 0.94 + 0.03, v * v * 0.96 + 0.03, r2(), 3.4 + r2() * 2.2]);
          }
          P.sort((a, b) => a[1] - b[1]);
          P.forEach(p => {
            const gsc = clamp((T - p[3]) / 1.1, 0, 1);
            if (!gsc) return;
            const q = Math.sqrt(p[1]),
              s = (7 + 34 * q) * (0.7 + 0.6 * p[2]) * gsc,
              a = p[0] * W,
              y = hz + (Hh - hz) * p[1];
            x.strokeStyle = '#5d7f3a';
            x.lineWidth = Math.max(1, s * 0.07);
            x.beginPath();
            x.moveTo(a, y);
            x.lineTo(a, y - s * 0.62);
            x.stroke();
            for (let j = 0; j < 5; j++) {
              const t = -Math.PI * (0.12 + 0.19 * j);
              x.strokeStyle = j % 2 ? '#6fa347' : '#88bd55';
              x.lineWidth = Math.max(1.2, s * 0.1);
              x.beginPath();
              x.moveTo(a, y - s * 0.6);
              x.lineTo(a + Math.cos(t) * s * 0.42, y - s * 0.6 + Math.sin(t) * s * 0.42);
              x.stroke();
            }
          });
          if (T < 6.4 && !calm()) requestAnimationFrame(() => g.redraw());
        },
        { 'aria-label': 'A patch of forest floor under giant sequoias' },
      );
    });
    const go = v => {
      k = v;
      t0 = performance.now();
      g.redraw();
      A.read(
        v === 'n' ? '0 seedlings here' : `${K[v][1]} seedlings here`,
        `${K[v][0]}: ${K[v][2]} across a patch about 16 feet wide`,
      );
    };
    A.seg(
      Object.entries(K).map(([a, b]) => [a, b[0]]),
      k,
      go,
    );
    A.btn('Replay', () => go(k));
    go('n');
    A.note(
      'Seedling counts come from a US Forest Service review of recently burned giant sequoia groves. Most seedlings will not survive to maturity. This scene is computer-generated.',
    );
    A.table(
      ['Burn severity', 'Seedlings per hectare', 'In a 5-by-5-meter patch'],
      [
        ['Not burned', 0, 0],
        ['Lower severity', 18500, 46],
        ['Hot spot', 99000, 248],
      ],
    );
  },
  // ---- one lake, with and without trout
  frog_meet: () => meet('frog'),
  frog_lake() {
    const K = {
      t: ['With trout', 2, 'nonnative trout remain in the lake'],
      a: ['One year later', 29, 'after crews began removing trout with gill nets'],
      b: ['Three years later', 206, 'after trout removal began'],
      n: ['Never stocked', 142, 'a naturally fishless lake'],
    };
    let k = 't',
      g,
      F = [],
      fish = 1,
      sp = 0,
      snd = false,
      R = [],
      mv = null;
    A.pane(h => {
      const shore = (W, Hh) => {
        const cx = W / 2,
          cy = Hh * 0.55,
          rx = Math.min(W * 0.42, 520),
          ry = Math.min(Hh * 0.35, 300),
          o = [];
        for (let i = 0; i < 240; i++) {
          const a = (i / 240) * Math.PI * 2,
            q = 1 + 0.07 * Math.sin(3 * a + 1) + 0.045 * Math.sin(5 * a) + 0.025 * Math.sin(9 * a + 2);
          o.push([cx + rx * q * Math.cos(a), cy + ry * q * Math.sin(a)]);
        }
        return o;
      };
      let SHR = [],
        sk = '';
      const deal = () => {
        const r = rng(17),
          n = K[k][1];
        while (F.length < n) F.push({ u: 0, j: 0, w: 0, s: 0 });
        F.length = n;
        const q = rng(29);
        F.forEach(f => {
          f.u = q();
          f.j = q();
          f.d = 0;
        });
      };
      deal();
      g = canvas(
        h,
        (x, W, Hh) => {
          if (sk !== W + 'x' + Hh) {
            sk = W + 'x' + Hh;
            SHR = shore(W, Hh);
          }
          const T = performance.now() / 1000;
          x.fillStyle = '#8d9a6b';
          x.fillRect(0, 0, W, Hh);
          const r = rng(9);
          for (let i = 0; i < 900; i++) {
            const a = r() * W,
              b = r() * Hh;
            x.fillStyle = ['#9aa877', '#7f8c5f', '#a9ad84', '#86946a'][i % 4];
            x.fillRect(a, b, 2 + r() * 7, 1 + r() * 2);
          }
          for (let i = 0; i < 46; i++) {
            oval(x, r() * W, r() * Hh, 6 + r() * 22, 4 + r() * 12, ['#c9c6bb', '#b5b2a6', '#d8d5ca'][i % 3], r() * 3);
          }
          const P = new Path2D();
          SHR.forEach((p, i) => (i ? P.lineTo(...p) : P.moveTo(...p)));
          P.closePath();
          x.lineWidth = 16;
          x.strokeStyle = '#c4bd9c';
          x.lineJoin = 'round';
          x.stroke(P);
          const gd = x.createRadialGradient(W / 2, Hh * 0.55, 10, W / 2, Hh * 0.55, Math.min(W * 0.44, 520));
          gd.addColorStop(0, '#1d4a63');
          gd.addColorStop(0.7, '#2f6f86');
          gd.addColorStop(1, '#6fa3a4');
          x.fillStyle = gd;
          x.fill(P);
          x.save();
          x.clip(P);
          x.strokeStyle = 'rgba(255,255,255,.10)';
          x.lineWidth = 1.4;
          for (let i = 0; i < 34; i++) {
            const y = Hh * 0.18 + i * Hh * 0.022,
              a = (i * 137) % W;
            x.beginPath();
            x.moveTo(a, y);
            x.lineTo(a + 50 + ((i * 31) % 90), y + Math.sin(T * 0.6 + i) * 1.5);
            x.stroke();
          }
          if (k === 't') {
            for (let i = 0; i < 11; i++) {
              const a = T * (0.1 + 0.02 * (i % 4)) * (i % 2 ? 1 : -1) + i * 2.2,
                q = 0.32 + 0.055 * i,
                fx = W / 2 + Math.cos(a) * Math.min(W * 0.42, 520) * q,
                fy = Hh * 0.55 + Math.sin(a) * Math.min(Hh * 0.35, 300) * q;
              x.save();
              x.translate(fx, fy);
              x.rotate(a + (i % 2 ? Math.PI / 2 : -Math.PI / 2) + Math.sin(T * 5 + i) * 0.09);
              oval(x, 0, 0, 17, 4.6, '#39545a');
              x.fillStyle = '#39545a';
              x.beginPath();
              x.moveTo(-15, 0);
              x.lineTo(-25, -6);
              x.lineTo(-22, 0);
              x.lineTo(-25, 6);
              x.fill();
              oval(x, 3, -0.6, 9, 1.5, '#b5695f');
              x.restore();
            }
          }
          x.restore();
          F.forEach((f, i) => {
            const t = Math.floor(f.u * 240) % 240,
              [px, py] = SHR[t],
              cx = W / 2,
              cy = Hh * 0.55,
              d = Math.hypot(px - cx, py - cy) || 1,
              ux = (cx - px) / d,
              uy = (cy - py) / d;
            const out = -4 + f.j * 12;
            let a = px + ux * out,
              b = py + uy * out;
            f.x = a;
            f.y = b;
            if (f.w > T) {
              return;
            }
            const s = 5.6;
            oval(x, a, b, s, s * 0.78, '#7a7434', Math.atan2(uy, ux));
            disc(x, a + ux * s * 0.6 - uy * 2.4, b + uy * s * 0.6 + ux * 2.4, 1.5, '#f2d35a');
            disc(x, a + ux * s * 0.6 + uy * 2.4, b + uy * s * 0.6 - ux * 2.4, 1.5, '#f2d35a');
          });
          R = R.filter(q => T - q[2] < 1.2);
          R.forEach(q => {
            const e = T - q[2];
            x.strokeStyle = `rgba(255,255,255,${0.85 * (1 - e / 1.2)})`;
            x.lineWidth = 2;
            for (let j = 0; j < 2; j++) {
              x.beginPath();
              x.ellipse(
                q[0],
                q[1],
                4 + (e * 26 - j * 8 > 0 ? e * 26 - j * 8 : 0),
                3 + (e * 18 - j * 6 > 0 ? e * 18 - j * 6 : 0),
                0,
                0,
                7,
              );
              x.stroke();
            }
          });
          if (mv) {
            x.strokeStyle = '#fff';
            x.lineWidth = 2;
            x.setLineDash([4, 4]);
            x.beginPath();
            x.arc(mv[0], mv[1], 30, 0, 7);
            x.stroke();
            x.setLineDash([]);
          }
        },
        { 'aria-label': 'A small mountain lake seen from above, with frogs along the shore', tabindex: 0 },
      );
      const walk = e => {
        mv = g.pos(e);
        const T = performance.now() / 1000;
        F.forEach(f => {
          if (f.w > T || Math.hypot(f.x - mv[0], f.y - mv[1]) > 30) return;
          f.w = T + 3 + Math.random() * 3;
          const d = Math.hypot(g.W / 2 - f.x, g.H * 0.55 - f.y) || 1,
            a = f.x + ((g.W / 2 - f.x) / d) * 22,
            b = f.y + ((g.H * 0.55 - f.y) / d) * 22;
          R.push([a, b, T]);
          sp++;
          if (snd) chirp(240 + Math.random() * 160, 90, 0.09, 0.22, (f.x / g.W - 0.5) * 1.6);
        });
        say();
      };
      g.cv.addEventListener('pointermove', walk);
      g.cv.addEventListener('pointerdown', walk);
      g.cv.addEventListener('pointerleave', () => {
        mv = null;
      });
      g.run();
    }, 'game');
    const say = () =>
      A.read(`${K[k][1]} frogs on 300 meters of shore`, `${K[k][0]}: ${K[k][2]}. Splashes you caused: ${sp}`);
    A.seg(
      Object.entries(K).map(([a, b]) => [a, b[0]]),
      k,
      v => {
        k = v;
        sp = 0;
        const r = rng(29);
        F = [];
        for (let i = 0; i < K[k][1]; i++) F.push({ u: r(), j: r(), w: 0 });
        say();
      },
    );
    A.btn('Sound on', b => {
      snd = !snd;
      if (snd) audio();
      b.textContent = snd ? 'Sound off' : 'Sound on';
    });
    say();
    A.note(
      'Move along the shoreline and listen for splashes. The lake is illustrative, while frog densities per 10 meters of shore are measured: 0.08 with trout, 0.97 after one year, 6.85 after three years, and 4.73 in lakes never stocked (Vredenburg 2004).',
    );
    A.table(
      ['Lake', 'Frogs per 10 meters of shore', 'On 300 meters'],
      [
        ['With trout', 0.08, 2],
        ['One year after removal began', 0.97, 29],
        ['Three years after', 6.85, 206],
        ['Never stocked', 4.73, 142],
      ],
    );
  },
  frog_two() {
    const c = () => [css('--c2'), css('--c4')];
    steps({
      label: 'Year',
      at: 0,
      from: 1950,
      to: 2030,
      bands: [
        [2005, 2019, 'Bullfrogs removed', 'var(--c2)'],
        [2016, 2026.4, 'Native frogs released', 'var(--c4)'],
      ],
      ev: [
        [
          1955,
          '1955',
          'An invasive predator arrives',
          'Nonnative American bullfrogs from the eastern United States appear in the reflecting pond near The Ahwahnee. Bullfrogs eat almost anything they can swallow, including native frogs.',
        ],
        [
          2005,
          '2005',
          'Removal begins',
          'A crew of one or two begins removing bullfrogs, netting eggs and tadpoles by day and capturing adults with bright lights at night. In total, crews remove more than 8,000 bullfrogs.',
        ],
        [
          2012,
          '2012',
          'The last eggs',
          'A single bullfrog can lay thousands of eggs at once. Crews find the last egg mass in Yosemite Valley this year.',
        ],
        [2013, '2013', 'The last tadpole', 'Rather than declaring victory early, crews continue searching for six more years.'],
        [
          2016,
          '2016',
          'California red-legged frogs return',
          'Biologists release the first California red-legged frogs in Yosemite Valley. The San Francisco Zoo raised them from eggs, safely away from predators.',
        ],
        [
          2019,
          '2019',
          'The last bullfrog',
          'Crews record the last adult bullfrog in Yosemite Valley. That same year, biologists find eggs laid by reintroduced red-legged frogs.',
        ],
        [
          2026,
          'May 7, 2026',
          'Frog number 10,000',
          'Biologists release the ten-thousandth California red-legged frog near Yosemite Falls. Several generations now live in Yosemite Valley.',
        ],
      ],
    });
    A.note('Sources: US Fish and Wildlife Service and California Department of Fish and Wildlife, May 2026.');
  },
  // ---- a race with gravity
  falcon_meet: () => meet('falcon'),
  falcon_drop() {
    const D0 = 914.4,
      V = [
        ['Falcon', 100, '#c2700f'],
        ['Skydiver', 60, '#4a9bd4'],
        ['Raindrop', 9, '#8fd0e8'],
      ];
    const y = (v, t) => ((v * v) / 9.81) * Math.log(Math.cosh(Math.min(300, (9.81 * t) / v))),
      sp = (v, t) => v * Math.tanh((9.81 * t) / v),
      tend = V.map(q => (q[1] / 9.81) * Math.acosh(Math.exp(Math.min(700, (D0 * 9.81) / q[1] / q[1]))));
    tend[2] = D0 / 9 + (9 / 9.81) * Math.log(2);
    let t = 0,
      on = false,
      last = 0,
      rate = 1,
      g;
    A.pane(h => {
      g = canvas(
        h,
        (x, W, Hh) => {
          const now = performance.now();
          if (on) {
            t += ((now - last) / 1000) * rate;
            last = now;
            if (t >= tend[2]) {
              t = tend[2];
              on = false;
            }
          }
          const top = Math.max(132, Hh * 0.2) + (W < 900 ? 66 : 0), // below a headline as wide as the picture
            bot = Hh - 46,
            Y = m => top + ((bot - top) * m) / D0;
          const sky = x.createLinearGradient(0, 0, 0, Hh);
          sky.addColorStop(0, '#7fb0d6');
          sky.addColorStop(1, '#d8e6e4');
          x.fillStyle = sky;
          x.fillRect(0, 0, W, Hh);
          // the wall, with a quiet texture
          const wx = W * 0.34,
            r = rng(4);
          x.fillStyle = '#c9c2b4';
          x.beginPath();
          x.moveTo(0, top - 10);
          x.lineTo(wx - 26, top - 16);
          x.quadraticCurveTo(wx, top - 10, wx + 2, top + 8);
          for (let i = 0; i <= 14; i++) x.lineTo(wx + (r() - 0.5) * 16 + i * 1.6, top + 8 + ((bot - top - 8) * i) / 14);
          x.lineTo(0, bot);
          x.fill();
          for (let i = 0; i < 46; i++) {
            x.strokeStyle = `rgba(${i % 3 ? '92,84,76' : '60,58,58'},${0.08 + r() * 0.16})`;
            x.lineWidth = 2 + r() * 7;
            const a = r() * wx * 0.94,
              b = top + r() * (bot - top) * 0.6;
            x.beginPath();
            x.moveTo(a, b);
            x.bezierCurveTo(a + 8, b + 60, a - 6, b + 120, a + 4, Math.min(bot, b + 80 + r() * 260));
            x.stroke();
          }
          for (let i = 0; i < 26; i++) {
            const a = (i / 26) * W,
              q = 16 + r() * 24;
            x.fillStyle = ['#3c5a41', '#49694c', '#2f4b37'][i % 3];
            x.beginPath();
            x.moveTo(a - q * 0.32, bot + 4);
            x.lineTo(a, bot - q);
            x.lineTo(a + q * 0.32, bot + 4);
            x.fill();
          }
          x.fillStyle = '#5b7550';
          x.fillRect(0, bot, W, Hh - bot);
          [0, 1000, 2000, 3000].forEach(f => {
            const yy = Y((3000 - f) * 0.3048);
            x.strokeStyle = 'rgba(24,40,43,.28)';
            x.lineWidth = 1;
            x.setLineDash([3, 5]);
            x.beginPath();
            x.moveTo(wx + 20, yy);
            x.lineTo(W - 8, yy);
            x.stroke();
            x.setLineDash([]);
            words(x, f ? fmt(f) + ' ft' : 'Ground', 12, yy + (f ? 5 : 20), { s: 15, c: f ? '#2b3436' : '#fff' });
          });
          V.forEach((q, i) => {
            const cx = wx + (W - wx) * (0.2 + 0.29 * i),
              d = t >= tend[i] ? D0 : Math.min(D0, y(q[1], t)),
              py = Y(d),
              v = t >= tend[i] ? 0 : sp(q[1], t);
            const done = t >= tend[i];
            x.strokeStyle = q[2];
            x.globalAlpha = 0.35;
            x.lineWidth = 3;
            x.beginPath();
            x.moveTo(cx, top);
            x.lineTo(cx, py);
            x.stroke();
            x.globalAlpha = 1;
            if (i === 0)
              shape(
                x,
                t > 0.4 && !done ? 'dive' : 'bird',
                cx - (t > 0.4 && !done ? 16 : 26),
                py - (t > 0.4 && !done ? 30 : 26),
                t > 0.4 && !done ? 32 : 52,
                '#3b4450',
              );
            else if (i === 1) {
              x.save();
              x.translate(cx, py - 8);
              x.strokeStyle = '#b03f2e';
              x.lineWidth = 5;
              x.lineCap = 'round';
              x.beginPath();
              x.moveTo(-10, 0);
              x.lineTo(10, 0);
              x.moveTo(-8, -1);
              x.lineTo(-15, -9);
              x.moveTo(8, -1);
              x.lineTo(15, -9);
              x.moveTo(-9, 0);
              x.lineTo(-17, -5);
              x.stroke();
              disc(x, 12, -2, 4, '#2b3436');
              x.restore();
            } else {
              disc(x, cx, py - 6, 5, '#2f7fb0');
              x.beginPath();
              x.moveTo(cx - 4.4, py - 8);
              x.lineTo(cx, py - 19);
              x.lineTo(cx + 4.4, py - 8);
              x.fill();
            }
            const tight = (W - wx) * 0.29 < 92; // three columns on a phone
            words(x, q[0], cx, top - 58, { s: tight ? 16 : 18, w: 700, a: 'center', c: '#18282b' });
            words(x, done ? `${Math.round(tend[i])} ${tight ? 'sec' : 'seconds'}` : `${Math.round(v * 2.23694)} mph`, cx, top - 36, {
              s: tight ? 16 : 17,
              a: 'center',
              c: done ? '#8a3b06' : '#18282b',
              w: done ? 700 : 500,
            });
          });
        },
        { 'aria-label': 'A peregrine falcon, a skydiver, and a raindrop falling past a 3,000-foot cliff' },
      );
      g.run();
    });
    const say = () => {};
    const b = A.btn(
      'Drop all three',
      () => {
        t = 0;
        rate = 1;
        last = performance.now();
        on = true;
        f.disabled = false;
      },
      true,
    );
    const f = A.btn('Speed up the raindrop', () => {
      rate = 10;
    });
    A.btn('Jump to the end', () => {
      t = tend[2];
      on = false;
    });
    A.on(() => {
      on = false;
    });
    A.read('3,000 feet, three ways to fall', 'Speeds run in real time. Count along out loud.');
    A.note(
      'A modeled descent with air resistance using terminal speeds of 224 mph for a 1-kilogram peregrine falcon in a stoop, 134 mph for a skydiver in a flat posture, and 20 mph for a large raindrop. No falcon has been timed on this cliff.',
    );
    A.table(
      ['Falling', 'Top speed, mph', 'Seconds for 3,000 feet'],
      V.map((q, i) => [q[0], Math.round(q[1] * 2.237), +tend[i].toFixed(1)]),
    );
  },
  // ---- hunting by ear
  owl_meet: () => meet('owl'),
  owl_vole() {
    let g,
      ow = [0.5, 0.5],
      vo = [0.3, 0.4],
      on = false,
      ctx,
      nd,
      res = [],
      rev = null,
      next = 0,
      lev = [0, 0],
      raf = 0,
      done = false;
    const W0 = 60,
      H0 = 36; // feet across and deep
    const place = () => {
      vo = [0.12 + Math.random() * 0.76, 0.2 + Math.random() * 0.66];
    };
    place();
    const start = () => {
      ctx = audio();
      const s = ctx.createBufferSource(),
        b = ctx.createBiquadFilter(),
        lp = ctx.createBiquadFilter(),
        gn = ctx.createGain(),
        p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      s.buffer = noise(2);
      s.loop = true;
      b.type = 'bandpass';
      b.frequency.value = 1500;
      b.Q.value = 0.8;
      lp.type = 'lowpass';
      lp.frequency.value = 3000;
      gn.gain.value = 0;
      const e = s.connect(b).connect(lp).connect(gn);
      p ? e.connect(p).connect(ctx.destination) : e.connect(ctx.destination);
      s.start();
      nd = { s, gn, p, b };
      on = true;
      next = 0;
    };
    const stop = () => {
      if (nd) {
        try {
          nd.s.stop();
        } catch (e) {}
        nd = null;
      }
      on = false;
    };
    A.on(stop);
    const tick = () => {
      const dx = (vo[0] - ow[0]) * W0,
        dy = (vo[1] - ow[1]) * H0,
        d = Math.hypot(dx, dy),
        loud = 1 / (1 + (d / 7) ** 2),
        pan = clamp(dx / 14, -1, 1);
      const T = performance.now() / 1000;
      const scr = Math.sin(T * 23) + Math.sin(T * 41.3) + Math.sin(T * 7.1) > -0.2 && T % 2.2 < 1.35 ? 1 : 0.05;
      lev = [loud * scr * (pan > 0 ? 1 - pan * 0.85 : 1), loud * scr * (pan < 0 ? 1 + pan * 0.85 : 1)];
      if (nd) {
        nd.gn.gain.setTargetAtTime(
          rev ? 0 : 0.05 + loud * scr * 1.5 * (loud * scr > 0.02 ? 1 : 0),
          ctx.currentTime,
          0.02,
        );
        if (nd.p) nd.p.pan.setTargetAtTime(pan, ctx.currentTime, 0.03);
        nd.b.frequency.setTargetAtTime(1200 + 700 * Math.sin(T * 9), ctx.currentTime, 0.03);
      }
    };
    const plunge = () => {
      if (done) return;
      if (rev) {
        rev = null;
        place();
        say();
        return;
      }
      const d = Math.hypot((vo[0] - ow[0]) * W0, (vo[1] - ow[1]) * H0);
      rev = { o: [...ow], d };
      res.push(d);
      if (res.length >= 5) done = true;
      say();
    };
    const say = () => {
      const a = res.reduce((p, q) => p + q, 0) / res.length;
      if (done)
        A.read(
          `Five plunges: ${a.toFixed(1)} feet off on average`,
          `${res.filter(d => d < 2).length} of 5 would have caught the vole. An owl’s feet open to about the width of your hand.`,
        );
      else if (rev)
        A.read(
          rev.d < 2 ? 'Caught it' : `${rev.d.toFixed(1)} feet away`,
          rev.d < 2 ? 'Click again for the next vole.' : 'The vole ran. Click again for the next one.',
        );
      else
        A.read(
          res.length ? `Vole ${res.length + 1} of 5` : 'A vole is moving under the snow',
          'Move over the meadow and listen. Click where you think it is.',
        );
    };
    A.pane(h => {
      g = canvas(
        h,
        (x, W, Hh) => {
          tick();
          const T = performance.now() / 1000,
            sky = x.createLinearGradient(0, 0, 0, Hh);
          sky.addColorStop(0, '#2b3d55');
          sky.addColorStop(1, '#8fa6bd');
          x.fillStyle = sky;
          x.fillRect(0, 0, W, Hh);
          const r = rng(6);
          for (let i = 0; i < 120; i++) {
            const a = r() * W,
              b = Hh * 0.12 + r() * Hh * 0.88,
              q = 20 + r() * 80;
            x.strokeStyle = `rgba(${i % 2 ? '214,226,238' : '70,92,120'},${0.05 + r() * 0.12})`;
            x.lineWidth = 1 + r() * 3;
            x.beginPath();
            x.moveTo(a, b);
            x.quadraticCurveTo(a + q * 0.5, b - 5, a + q, b + 3);
            x.stroke();
          }
          for (let i = 0; i < 30; i++) {
            const a = (i / 30) * W + r() * 14,
              q = 34 + r() * 52;
            x.fillStyle = i % 2 ? '#16232f' : '#1d2d3a';
            x.beginPath();
            x.moveTo(a - q * 0.28, Hh * 0.12);
            x.lineTo(a, Hh * 0.12 - q);
            x.lineTo(a + q * 0.28, Hh * 0.12);
            x.fill();
          }
          const px = ow[0] * W,
            py = ow[1] * Hh;
          if (!rev) {
            oval(x, px + 14, py + 22, 54, 13, 'rgba(14,24,36,.35)');
            shape(x, 'bird', px - 56, py - 52 - Math.abs(Math.sin(T * 2.2)) * 4, 112, '#5a5f66', {});
            oval(x, px, py - 2, 15, 15, '#83898f');
            oval(x, px, py - 2, 10, 11, '#a7acaf');
            disc(x, px - 4, py - 4, 2.2, '#e8c83c');
            disc(x, px + 4, py - 4, 2.2, '#e8c83c');
          } else {
            const vx = vo[0] * W,
              vy = vo[1] * Hh,
              ox = rev.o[0] * W,
              oy = rev.o[1] * Hh;
            oval(x, ox, oy, 30, 19, '#4a6079');
            oval(x, ox, oy + 3, 23, 13, '#2e4258');
            x.strokeStyle = '#dfe9f2';
            x.lineWidth = 3;
            for (let i = 0; i < 9; i++) {
              const a = (i / 9) * 6.28;
              x.beginPath();
              x.moveTo(ox + Math.cos(a) * 32, oy + Math.sin(a) * 20);
              x.lineTo(ox + Math.cos(a) * 44, oy + Math.sin(a) * 28);
              x.stroke();
            }
            x.strokeStyle = '#ffd34d';
            x.setLineDash([5, 5]);
            x.lineWidth = 2.5;
            x.beginPath();
            x.moveTo(ox, oy);
            x.lineTo(vx, vy);
            x.stroke();
            x.setLineDash([]);
            oval(x, vx, vy, 13, 8, '#6b4a33');
            disc(x, vx + 11, vy - 2, 5, '#7d583d');
            disc(x, vx + 13, vy - 3, 1.3, '#0c0c0c');
            x.strokeStyle = '#6b4a33';
            x.lineWidth = 2;
            x.beginPath();
            x.moveTo(vx - 12, vy + 2);
            x.lineTo(vx - 24, vy + 6);
            x.stroke();
            words(x, 'Vole', vx, vy - 16, { a: 'center', c: '#fff', s: 17 });
          }
          // two ears, as bars
          const bw = Math.min(150, W * 0.24),
            by = Hh - 34;
          [
            ['Left ear', 18, lev[0]],
            ['Right ear', W - 18 - bw, lev[1]],
          ].forEach(([l, a, v]) => {
            x.fillStyle = 'rgba(12,22,34,.55)';
            x.fillRect(a, by, bw, 14);
            x.fillStyle = '#ffd34d';
            const w = rev ? 0 : clamp(v * 1.25, 0, 1) * bw;
            x.fillRect(l[0] === 'L' ? a + bw - w : a, by, w, 14);
            words(x, l, a + (l[0] === 'L' ? 0 : bw), by - 7, { s: 15, c: '#fff', a: l[0] === 'L' ? 'left' : 'right' });
          });
        },
        {
          'aria-label': 'A snow-covered meadow from an owl’s perspective. Use the arrow keys to move and Enter to plunge.',
          tabindex: 0,
        },
      );
      const mv = e => {
        if (rev) return;
        const [a, b] = g.pos(e);
        ow = [clamp(a / g.W, 0.02, 0.98), clamp(b / g.H, 0.14, 0.97)];
      };
      g.cv.addEventListener('pointermove', mv);
      g.cv.addEventListener('click', e => {
        mv(e);
        plunge();
      });
      g.cv.addEventListener('keydown', e => {
        const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (k) {
          e.preventDefault();
          if (!rev) ow = [clamp(ow[0] + k[0] * 0.025, 0.02, 0.98), clamp(ow[1] + k[1] * 0.035, 0.14, 0.97)];
        }
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          plunge();
        }
      });
      g.run();
    }, 'game');
    A.btn(
      'Turn the sound on',
      b => {
        if (on) {
          stop();
          b.textContent = 'Turn the sound on';
        } else {
          start();
          b.textContent = 'Turn the sound off';
        }
      },
      true,
    );
    A.btn('Start again', () => {
      res = [];
      rev = null;
      done = false;
      place();
      say();
    });
    say();
    A.note(
      'This computer-generated sound filters out frequencies above 3,000 hertz, mimicking deep snow. Real great gray owls in the study hovered for up to 10 seconds before plunging. The bars show sound intensity in each ear.',
    );
  },
  owl_mirage() {
    let u = 70,
      hh = 2,
      g;
    const N = 1.16,
      dep = 2; // snow depth, feet
    const solve = (X, Hf) => {
      let a = 0,
        b = X;
      for (let i = 0; i < 60; i++) {
        const s = (a + b) / 2,
          ss = s / Math.hypot(s, dep),
          sa = (X - s) / Math.hypot(X - s, Hf);
        N * ss < sa ? (a = s) : (b = s);
      }
      return (a + b) / 2;
    };
    const err = (X, Hf) => {
      if (X < 0.001) return 0;
      const s = solve(X, Hf);
      return ((Math.atan2(X - s, Hf) - Math.atan2(X, Hf + dep)) * 180) / Math.PI;
    };
    A.pane(h => {
      g = canvas(
        h,
        (x, W, Hh) => {
          const Hf = hh * dep,
            X = (u / 100) * Math.max(9, Hf * 1.9),
            s = solve(X, Hf),
            e = err(X, Hf),
            seem = X - ((X - s) * (Hf + dep)) / Hf;
          const k = Math.min((Hh - 150) / (Hf + dep + 1.2), (W - 120) / (Math.max(9, Hf * 1.9) + 2)),
            gy = Hh - 26 - dep * k,
            vx = W * 0.16,
            P = (a, b) => [vx + a * k, gy - b * k];
          const sky = x.createLinearGradient(0, 0, 0, gy);
          sky.addColorStop(0, '#30445c');
          sky.addColorStop(1, '#93a9bf');
          x.fillStyle = sky;
          x.fillRect(0, 0, W, gy);
          const sn = x.createLinearGradient(0, gy, 0, Hh);
          sn.addColorStop(0, '#f1f6fa');
          sn.addColorStop(1, '#cfdbe6');
          x.fillStyle = sn;
          x.fillRect(0, gy, W, Hh - gy);
          x.fillStyle = '#7b6547';
          x.fillRect(0, Hh - 26, W, 26);
          const L = (a, b, c, w, d) => {
            x.strokeStyle = c;
            x.lineWidth = w;
            x.setLineDash(d || []);
            x.lineCap = 'round';
            x.beginPath();
            x.moveTo(...a);
            x.lineTo(...b);
            x.stroke();
            x.setLineDash([]);
          };
          const V = P(0, -dep),
            O = P(X, Hf),
            I = P(s, 0),
            G = P(seem, -dep);
          for (let i = 1; i < 7; i++) {
            x.strokeStyle = 'rgba(122,72,20,.16)';
            x.lineWidth = 2;
            x.beginPath();
            x.arc(V[0], V[1] - 6, i * dep * k * 0.16, Math.PI, 0);
            x.stroke();
          }
          L(I, G, '#c2410c', 2.5, [7, 6]);
          L(V, I, '#1f6fa8', 4);
          L(I, O, '#1f6fa8', 4);
          const vole = (p, c, a) => {
            x.globalAlpha = a;
            oval(x, p[0], p[1] - 7, 15, 8, c);
            disc(x, p[0] + 13, p[1] - 9, 5.5, c);
            x.strokeStyle = c;
            x.lineWidth = 2;
            x.beginPath();
            x.moveTo(p[0] - 14, p[1] - 5);
            x.lineTo(p[0] - 27, p[1] - 2);
            x.stroke();
            x.globalAlpha = 1;
          };
          if (Math.abs(G[0] - V[0]) > 6) vole(G, '#c2410c', 0.55);
          vole(V, '#4a3323', 1);
          shape(x, 'bird', O[0] - 48, O[1] - 50, 96, '#3f454c');
          disc(x, O[0], O[1], 10, '#8f959a');
          words(x, 'The vole', V[0], Hh - 7, { s: 16, a: 'center', c: '#fff' });
          const off = Math.abs(seem) * 12;
          if (Math.abs(G[0] - V[0]) > 76)
            words(x, 'Seems to be here', G[0], Hh - 7, { s: 16, a: 'center', c: '#ffd9c2' });
          words(x, 'Snow, two feet deep', W - 14, gy + 24, { s: 15, a: 'right', c: '#3a4a57' });
          words(x, 'Air', W - 14, gy - 12, { s: 15, a: 'right', c: '#fff' });
          A.read(
            u < 2 ? 'No error: straight above' : `${e.toFixed(1)} degrees off`,
            u < 2
              ? 'Sound waves travel straight up. This is where the owl hovers.'
              : `From this angle, the vole seems about ${Math.round(off)} inch${Math.round(off) === 1 ? '' : 'es'} from its actual position`,
          );
        },
        { 'aria-label': 'How sound bends as it leaves the snow' },
      );
    });
    A.slider({
      min: 0,
      max: 100,
      v: 70,
      label: 'Fly to a spot right above the vole',
      f: v => (v < 2 ? 'above' : ''),
      play: 0,
      on: v => {
        u = v;
        g && g.redraw();
      },
    });
    A.slider({
      k: 'h',
      min: 1.5,
      max: 20,
      step: 0.5,
      v: 2,
      label: 'Owl’s height',
      f: v => Math.round(v * dep) + ' ft',
      on: v => {
        hh = v;
        g && g.redraw();
      },
    });
    A.legend([
      { c: '#1f6fa8', l: 'Actual path of sound' },
      { c: '#c2410c', l: 'Apparent source direction' },
    ]);
    A.note(
      'Modeled from acoustic refraction measured in snow near Winnipeg, Manitoba, in 2022 (refractive index 1.16). Researchers observed owls flying in at an angle, then hovering directly overhead.',
    );
  },
};
