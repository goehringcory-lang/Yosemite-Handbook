// Hands-on scenes for fisher, bighorn, black oak, nutcracker and pika
import { H, S, frame, mark, fmt } from './chart.js';
import {
  env,
  canvas,
  css,
  dark,
  calm,
  clamp,
  rng,
  disc,
  oval,
  words,
  wrap,
  shape,
  aim,
  sheep,
  MO,
  headRoom,
} from './kit.js';
import { meet } from './meet.js';
import { LB } from './stages.js';
const A = new Proxy({}, { get: (_, k) => env.A[k] });
// a mountain skyline filled to the bottom of the picture
const range = (x, W, Hh, y0, amp, c, seed, n = 14) => {
  const r = rng(seed);
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(0, Hh);
  x.lineTo(0, Hh * y0);
  for (let i = 0; i <= n; i++) x.lineTo((i / n) * W, Hh * (y0 - (r() * 0.8 + (i % 3 === 1 ? 0.35 : 0)) * amp));
  x.lineTo(W, Hh);
  x.closePath();
  x.fill();
};
export const S2 = {
  fisher_meet: () => meet('fisher'),
  fisher_north() {
    const E = [
      [
        'About 1920',
        'Fishers on both sides',
        'Trappers take fishers from the Tuolumne Grove to Chinquapin. Grinnell and Storer call the Pacific fisher “moderately common.”',
        1,
        1,
      ],
      [
        '1940s',
        'Only south of the river',
        'California bans trapping, nearly too late. No fisher is recorded north of the Merced River for most of a century.',
        0,
        1,
      ],
      [
        '2011',
        'A den in the park',
        'Biologists track a radio-collared female to a hollow tree holding kits south of the Merced River.',
        0,
        1,
      ],
      [
        '2017',
        'One crosses',
        'Biologists record a fisher north of the Merced River for the first time in almost a century.',
        2,
        1,
      ],
      [
        '2020',
        'Listed as endangered',
        'Southern Sierra Nevada fishers receive federal Endangered Species Act protection, with 150 to 300 individuals remaining.',
        2,
        1,
      ],
    ];
    const { TR, D } = env;
    env.A.map();
    TR.set({
      view: 'south',
      relief: 0.75,
      labels: [...LB.park.slice(0, 4), ['Merced River', 14, 55.2], ['Crane Flat', 6.9, 47.6]],
    });
    TR.view([28, 55, 78, 180, 44]);
    const riv = D.lines.merced[0],
      pts = [];
    for (let i = 0; i < riv.length; i += 2) pts.push([riv[i] * 25, riv[i + 1] * 25]);
    const line = [[1550, 57.5 * 25], [56 * 25, 56.6 * 25], ...pts, [0, 58 * 25]];
    const go = i => {
      const e = E[i];
      TR.draw(x => {
        const side = (yy, m) => {
          if (!m) return;
          x.beginPath();
          x.moveTo(1550, yy);
          line.forEach(p => x.lineTo(...p));
          x.lineTo(0, yy);
          x.closePath();
          if (m === 1) {
            x.fillStyle = 'rgba(47,138,95,.62)';
            x.fill();
          } else {
            x.save();
            x.clip();
            x.strokeStyle = 'rgba(47,138,95,.8)';
            x.lineWidth = 9;
            for (let k = -2025; k < 1550; k += 62) {
              x.beginPath();
              x.moveTo(k, 0);
              x.lineTo(k + 2025, 2025);
              x.stroke();
            }
            x.restore();
          }
        };
        side(0, e[3]);
        side(2025, e[4]);
        x.strokeStyle = '#6fc3f0';
        x.lineWidth = 9;
        x.lineJoin = 'round';
        x.beginPath();
        line.slice(2).forEach((p, k) => (k ? x.lineTo(...p) : x.moveTo(...p)));
        x.stroke();
      });
      A.read(e[1], e[2]);
    };
    A.slider({ min: 0, max: 4, v: 0, label: 'Year', ticks: E.map(e => e[0]), play: 3200, on: go });
    A.legend([
      { c: '#2f8a5f', l: 'Fishers recorded on this side' },
      { c: 'repeating-linear-gradient(45deg,#2f8a5f 0 3px,transparent 3px 7px)', l: 'A few, just arriving' },
      { c: '#6fc3f0', l: 'Merced River' },
    ]);
    A.note('Shading covers entire sides of the river; no specific fisher locations are shown.');
    A.table(
      ['When', 'What', 'Details'],
      E.map(e => e.slice(0, 3)),
    );
  },
  // ---- one mark for each sheep
  big_meet: () => meet('bighorn'),
  big_count() {
    const E = [
      ['Before 1850', 'More than 1,000', 'Wild bighorn sheep roam the entire crest of the Sierra Nevada.', 1000],
      [
        '1978',
        'About 250',
        'Diseases from domestic sheep and unregulated hunting empty most of the range. Yosemite loses its last native herds by 1914.',
        250,
      ],
      ['1995', 'About 100', 'The population hits its lowest point after a severe winter and mountain lion predation reduce the remaining herds.', 100],
      ['1999', 'About 125', 'Sierra Nevada bighorn sheep receive federal endangered status.', 125],
      [
        '2015',
        'More than 600',
        'Translocations to vacant habitat and predator management help herds recover. Biologists release a dozen sheep into the central park.',
        600,
      ],
      ['2023', 'Fewer than 300', 'One of the deepest snowpacks on record kills more than half of the population.', 290],
      [
        '2025',
        'More than 400',
        'Herds grow again as biologists bolster smaller groups with sheep from stronger herds and relocate mountain lions.',
        400,
      ],
    ];
    let i = 0,
      g,
      al = new Float32Array(1000).fill(1);
    A.pane(h => {
      let P = [],
        key = '';
      g = canvas(
        h,
        (x, W, Hh) => {
          const deep = i === 5,
            sky = x.createLinearGradient(0, 0, 0, Hh);
          sky.addColorStop(0, deep ? '#9aabb8' : '#6ea3cc');
          sky.addColorStop(1, '#dfe6e2');
          x.fillStyle = sky;
          x.fillRect(0, 0, W, Hh);
          range(x, W, Hh, 0.36, 0.16, deep ? '#e6edf2' : '#a9aca8', 4, 16);
          const top = Math.max(118, Hh * 0.3);
          const gd = x.createLinearGradient(0, top, 0, Hh);
          gd.addColorStop(0, deep ? '#f4f8fb' : '#c9c3b4');
          gd.addColorStop(1, deep ? '#dbe5ec' : '#8d9a72');
          x.fillStyle = gd;
          x.beginPath();
          x.moveTo(0, top + 26);
          x.bezierCurveTo(W * 0.3, top - 18, W * 0.65, top + 30, W, top - 6);
          x.lineTo(W, Hh);
          x.lineTo(0, Hh);
          x.fill();
          if (key !== W + 'x' + Hh) {
            key = W + 'x' + Hh;
            const a = W - 24,
              b = Hh - top - 46,
              s = Math.sqrt((a * b) / 1000),
              nx = Math.floor(a / s),
              ny = Math.ceil(1000 / nx),
              r = rng(12);
            P = [];
            for (let k = 0; k < 1000; k++)
              P.push([
                12 + (((k % nx) + 0.5 + (r() - 0.5) * 0.55) * a) / nx,
                top + 44 + ((Math.floor(k / nx) + 0.5 + (r() - 0.5) * 0.45) * b) / ny,
                r() > 0.5,
                r(),
              ]);
            P.s = s;
            P.o = P.map((p, k) => [p[3], k])
              .sort((p, q) => p[0] - q[0])
              .map(p => p[1]);
          }
          const n = E[i][3];
          let mv = false;
          P.o.forEach((k, j) => {
            const t = j < n ? 1 : 0;
            if (calm()) al[k] = t;
            else if (Math.abs(al[k] - t) > 0.02) {
              al[k] += (t - al[k]) * 0.09;
              mv = true;
            } else al[k] = t;
          });
          P.forEach((p, k) => {
            if (al[k] < 0.98) {
              x.fillStyle = deep ? 'rgba(60,80,95,.18)' : 'rgba(40,50,40,.15)';
              x.beginPath();
              x.arc(p[0], p[1] - 2, 1.7, 0, 7);
              x.fill();
            }
            if (al[k] > 0.03) sheep(x, p[0], p[1], P.s * 0.86, '#7a5c39', p[2], al[k]);
          });
          if (mv) requestAnimationFrame(() => g.redraw());
        },
        { 'aria-label': 'One mark for every bighorn sheep in the Sierra Nevada' },
      );
    });
    A.slider({
      min: 0,
      max: 6,
      v: 0,
      label: 'Year',
      play: 3000,
      ticks: E.map(e => e[0]),
      on: v => {
        i = v;
        A.read(E[v][1] + ' sheep', E[v][2]);
        g && g.redraw();
      },
    });
    A.note(
      'Each symbol represents one sheep across the entire Sierra Nevada range, not just Yosemite. The pre-1850 figure is an estimate. Small gray dots mark sheep lost from earlier counts.',
    );
    A.table(
      ['When', 'Sheep', 'What happened'],
      E.map(e => e.slice(0, 3)),
    );
  },
  // ---- a thinking game on real winters with made-up odds
  big_winter() {
    const Y = [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023],
      sn = env.D.snow.TUM,
      swe = y => sn.apr1[y] ?? 0,
      dec = y => {
        const v = sn.cur[y] || [];
        for (let k = 18; k > 8; k--) if (v[k] != null) return v[k];
        return 0;
      };
    let i = 0,
      n = 12,
      st = 'ask',
      ch = null,
      log = [],
      g,
      msg = '';
    const odds = (c, s) => {
      const q = clamp(s / 50, 0, 1),
        hi = 0.95 - 0.55 * q * q,
        lo = 0.86 - 0.22 * q;
      return c === 'h' ? hi : c === 'l' ? lo : (hi + lo) / 2;
    };
    const bt = {};
    const say = () => {
      const y = Y[i];
      if (st === 'ask')
        A.read(
          `December ${y - 1}. Your herd: ${n}`,
          `${fmt(dec(y))} inches of water in the snow so far at Tuolumne Meadows. Where do you spend the winter?`,
        );
      else if (st === 'out') A.read(`Spring ${y}: ${n} alive`, msg);
      else
        A.read(
          n ? `Your herd after eight winters: ${n}` : 'Your herd is gone',
          'The real herd released into the central park in 2015 began with 12 sheep; ten years later, four remained.',
        );
      for (const k of 'hsl') bt[k].hidden = st !== 'ask';
      bt.n.hidden = st !== 'out';
      bt.r.hidden = st !== 'end';
      bt.n.textContent = i < 7 && n ? `Go to December ${Y[i]}` : 'See how it ended';
      g && g.redraw();
    };
    const pick = c => {
      const y = Y[i],
        s = swe(y),
        p = odds(c, s),
        lost = Math.min(n, Math.round(n * (1 - p) + (Math.random() - 0.5) * Math.sqrt(n) * 0.7)),
        live = n - Math.max(0, lost),
        lamb = live > 1 ? Math.round(live * 0.24) : 0;
      msg = `By April 1, the snowpack held ${fmt(s)} inches of water${s > 40 ? ', one of the deepest on record' : s < 10 ? ', a sparse winter' : ''}. ${Math.max(0, lost)} died, and ${lamb} lambs were born.`;
      log.push([y, c, s, n, live + lamb]);
      n = live + lamb;
      ch = c;
      st = 'out';
      say();
    };
    bt.h = A.btn('Stay high', () => pick('h'));
    bt.s = A.btn('Split the herd', () => pick('s'));
    bt.l = A.btn('Go down', () => pick('l'));
    bt.n = A.btn(
      'Next',
      () => {
        if (i < 7 && n) {
          i++;
          st = 'ask';
          ch = null;
        } else st = 'end';
        say();
      },
      true,
    );
    bt.r = A.btn(
      'Play again',
      () => {
        i = 0;
        n = 12;
        st = 'ask';
        ch = null;
        log = [];
        say();
      },
      true,
    );
    A.pane(h => {
      g = canvas(
        h,
        (x, W, Hh) => {
          const y = Y[i],
            s = st === 'ask' ? dec(y) : swe(y),
            q = clamp(s / 50, 0, 1);
          const sky = x.createLinearGradient(0, 0, 0, Hh);
          sky.addColorStop(0, '#8fa3b3');
          sky.addColorStop(1, '#d9e1e5');
          x.fillStyle = sky;
          x.fillRect(0, 0, W, Hh);
          range(x, W, Hh, 0.5, 0.2, '#b9c3c9', 7, 18);
          const pr = [
              [0, 0.34],
              [0.1, 0.3],
              [0.2, 0.29],
              [0.3, 0.33],
              [0.42, 0.46],
              [0.55, 0.62],
              [0.68, 0.76],
              [0.82, 0.82],
              [1, 0.84],
            ],
            Yy = u => {
              for (let k = 1; k < pr.length; k++)
                if (u <= pr[k][0]) {
                  const a = pr[k - 1],
                    b = pr[k],
                    t = (u - a[0]) / (b[0] - a[0]),
                    e = t * t * (3 - 2 * t);
                  return a[1] + (b[1] - a[1]) * e;
                }
              return pr.at(-1)[1];
            };
          const land = (off, c) => {
            x.fillStyle = c;
            x.beginPath();
            x.moveTo(0, Hh);
            for (let k = 0; k <= 80; k++) x.lineTo((k / 80) * W, (Yy(k / 80) - off(k / 80)) * Hh);
            x.lineTo(W, Hh);
            x.fill();
          };
          land(u => q * (0.12 - 0.07 * u) + 0.004, '#fbfdff');
          land(() => 0, '#8b8b80');
          for (let k = 0; k < 9; k++) {
            const a = W * (0.7 + 0.034 * k),
              b = Yy(a / W) * Hh,
              hh = 30 + ((k * 37) % 28);
            x.fillStyle = k % 2 ? '#33513d' : '#43634a';
            x.beginPath();
            x.moveTo(a - hh * 0.28, b + 3);
            x.lineTo(a, b - hh);
            x.lineTo(a + hh * 0.28, b + 3);
            x.fill();
          }
          const hi = ch === 'h' ? n : ch === 'l' ? 0 : Math.ceil(n / 2),
            sz = clamp(W / 26, 22, 36);
          for (let k = 0; k < n; k++) {
            const up = st === 'ask' || ch === 's' ? k < (st === 'ask' ? n : hi) : ch === 'h';
            const j = up ? k : k - (ch === 's' ? hi : 0),
              m = up
                ? Math.max(6, Math.ceil((ch === 's' ? hi : n) / 2))
                : Math.max(5, Math.ceil((ch === 's' ? n - hi : n) / 2));
            const a = up ? W * (0.05 + (0.25 * ((j % m) + 0.5)) / m) : W * (0.5 + (0.2 * ((j % m) + 0.5)) / m),
              row = Math.floor(j / m);
            sheep(
              x,
              a + row * 9,
              (Yy(a / W) - q * (0.12 - (0.07 * a) / W) * 0.55) * Hh + 5 + row * 17,
              sz,
              '#8a6640',
              k % 2,
            );
          }
          if (ch === 'l' || ch === 's')
            for (let k = 0; k < 2; k++) {
              const a = W * (0.79 + 0.08 * k),
                b = Yy(a / W) * Hh + 2;
              x.fillStyle = '#b98a55';
              x.beginPath();
              x.ellipse(a, b - 12, 20, 7, 0, 0, 7);
              x.fill();
              disc(x, a - 20, b - 16, 6.5, '#b98a55');
              x.fillRect(a - 14, b - 10, 4, 11);
              x.fillRect(a + 9, b - 10, 4, 11);
              x.strokeStyle = '#b98a55';
              x.lineWidth = 4;
              x.beginPath();
              x.moveTo(a + 18, b - 14);
              x.quadraticCurveTo(a + 34, b - 8, a + 36, b - 22);
              x.stroke();
            }
          words(x, 'High ridge: wind, scarce food, no mountain lions', 14, Hh * 0.99 - Hh * (1 - 0.94), {
            s: 15,
            c: '#fff',
          });
          words(x, 'Canyon: food and mountain lions', W - 14, Hh - (W < 480 ? 38 : 14), { s: 15, c: '#fff', a: 'right' });
          const lw = Math.min(24, (W - 40) / 30);
          log.forEach((l, k) => {
            const a = W - 22 - (log.length - 1 - k) * (lw + 12);
            x.fillStyle = 'rgba(24,40,43,.5)';
            const hh = Math.min(90, l[4] * 3);
            x.fillRect(a - lw / 2, Hh * 0.44 - hh + 0, lw, hh);
            words(x, String(l[4]), a, Hh * 0.44 - hh - 5, { s: 15, a: 'center', c: '#18282b' });
            words(x, '’' + String(l[0]).slice(2), a, Hh * 0.44 + 16, { s: 15, a: 'center', c: '#18282b', w: 500 });
          });
        },
        { 'aria-label': 'A mountain in winter with your herd of sheep on it' },
      );
    }, 'game');
    say();
    A.note(
      'The winters reflect real snow measurements at Tuolumne Meadows from 2016 to 2023. Survival odds are illustrative to demonstrate the trade-off. Bars track your herd size each spring.',
    );
  },
  // ---- how many holes is that?
  oak_meet: () => meet('oak'),
  oak_granary() {
    const E = [
      [1, 'One hole, one acorn', 'Cut to fit. The bird turns the acorn until it is tight.'],
      [24, '24 holes', 'A family group of acorn woodpeckers drills only a few holes each year; even 24 takes years.'],
      [420, '420 holes', 'One good arm’s reach of a well-used trunk.'],
      [
        2360,
        '2,360 holes',
        'A dead incense cedar, 45 feet tall, in Yosemite Valley. This is Joseph Grinnell’s estimate.',
      ],
      [10500, '10,500 holes', 'One large living ponderosa pine in Yosemite Valley, by Grinnell’s estimate.'],
      [50000, 'About 50,000 holes', 'The largest granary trees recorded anywhere hold about this many.'],
    ];
    let i = 0,
      ln = 0,
      g;
    A.pane(h => {
      g = canvas(
        h,
        (x, W, Hh) => {
          const tg = Math.log(E[i][0]);
          if (calm() || Math.abs(ln - tg) < 0.01) ln = tg;
          else {
            ln += (tg - ln) * 0.1;
            requestAnimationFrame(() => g.redraw());
          }
          const N = Math.exp(ln),
            s = Math.sqrt((W * Hh) / N),
            nx = Math.max(1, Math.round(W / s)),
            sx = W / nx,
            ny = Math.ceil(Hh / s),
            sy = Hh / ny,
            r = rng(31);
          x.fillStyle = '#b98255';
          x.fillRect(0, 0, W, Hh);
          const pl = clamp(s * 3.2, 18, 300);
          for (let a = -pl; a < W + pl; a += pl * 0.72)
            for (let b = -pl; b < Hh + pl * 2; b += pl * 1.5) {
              const w = pl * (0.5 + r() * 0.2),
                q = pl * (1.1 + r() * 0.6);
              x.fillStyle = ['#c58f60', '#b27a4e', '#cf9c6d', '#a87046'][Math.floor(r() * 4)];
              x.beginPath();
              x.roundRect(a + r() * pl * 0.2, b + r() * pl * 0.5, w, q, pl * 0.12);
              x.fill();
            }
          if (s > 7) {
            x.strokeStyle = 'rgba(70,38,20,.35)';
            x.lineWidth = clamp(s * 0.02, 0.6, 3);
            for (let k = 0; k < 60; k++) {
              const a = r() * W,
                b = r() * Hh;
              x.beginPath();
              x.moveTo(a, b);
              x.lineTo(a + (r() - 0.5) * 8, b + 20 + r() * pl);
              x.stroke();
            }
          }
          const r2 = rng(77);
          for (let b = 0; b < ny; b++)
            for (let a = 0; a < nx; a++) {
              const jx = (r2() - 0.5) * 0.42,
                jy = (r2() - 0.5) * 0.42,
                full = r2() < 0.82,
                cx = (a + 0.5 + jx) * sx,
                cy = (b + 0.5 + jy) * sy,
                q = s * 0.3;
              if (s < 7) {
                x.fillStyle = full ? '#4a2a16' : '#20120a';
                x.fillRect(cx - q * 0.7, cy - q * 0.7, q * 1.5, q * 1.5);
                continue;
              }
              if (N < 1.6 && (a || b)) continue;
              oval(x, cx, cy, q * 1.12, q * 1.2, '#3a2011');
              if (!full && N > 1.6) {
                oval(x, cx, cy + q * 0.08, q * 0.92, q * 1.0, '#170c06');
                continue;
              }
              oval(x, cx, cy + q * 0.05, q * 0.95, q * 1.02, '#1a0e07');
              const gr = x.createRadialGradient(cx - q * 0.3, cy - q * 0.35, q * 0.1, cx, cy, q);
              gr.addColorStop(0, '#e2a764');
              gr.addColorStop(0.55, '#b0713a');
              gr.addColorStop(1, '#6b3f1d');
              oval(x, cx, cy + q * 0.06, q * 0.84, q * 0.9, gr);
              if (s > 30) {
                x.strokeStyle = 'rgba(80,44,20,.5)';
                x.lineWidth = s * 0.008;
                for (let k = -2; k < 3; k++) {
                  x.beginPath();
                  x.ellipse(cx, cy + q * 0.06, Math.abs(k) * q * 0.2 + 0.5, q * 0.86, 0, 0, 7);
                  x.stroke();
                }
                disc(x, cx, cy + q * 0.06, q * 0.11, '#4e2c13');
              }
            }
        },
        { 'aria-label': 'Holes drilled by acorn woodpeckers, filled with acorns' },
      );
    });
    A.slider({
      min: 0,
      max: 5,
      v: 0,
      label: 'Step back from the tree',
      play: 2300,
      ticks: ['1', '24', '420', '2,360', '10,500', '50,000'],
      on: v => {
        i = v;
        A.read(E[v][1], E[v][2]);
        g && g.redraw();
      },
    });
    A.note(
      'Every hole shown is counted accurately to match the selected number. Dark holes are empty. The bark is illustrated.',
    );
    A.table(
      ['Holes', 'Where'],
      E.slice(1).map(e => [e[0], e[2]]),
    );
  },
  oak_seed() {
    let v = 0,
      g;
    const ord = (() => {
        const r = rng(5),
          f = () =>
            [...Array(100).keys()]
              .map(k => [r(), k])
              .sort((a, b) => a[0] - b[0])
              .map(q => q[1]);
        return [f(), f()];
      })(),
      rank = ord.map(o => {
        const q = [];
        o.forEach((k, j) => (q[k] = j));
        return q;
      });
    const left = p => [Math.round(100 - 93 * Math.pow(p, 0.72)), Math.round(100 - 33 * Math.pow(p, 0.8))];
    A.tall(430);
    A.pane(h => {
      g = canvas(
        h,
        (x, W, Hh) => {
          const p = v / 100,
            L = left(p),
            nar = W < 620,
            dk = false;
          const sk = x.createLinearGradient(0, 0, 0, Hh);
          sk.addColorStop(0, '#a9cfe0');
          sk.addColorStop(1, '#eef0df');
          x.fillStyle = sk;
          x.fillRect(0, 0, W, Hh);
          const top = nar ? headRoom() : Math.max(116, Hh * 0.24);
          x.fillStyle = '#8fa765';
          x.fillRect(0, top, W, Hh);
          const r = rng(2);
          for (let k = 0; k < 700; k++) {
            x.strokeStyle = ['#7f9a57', '#9fb574', '#b9c08a'][k % 3];
            x.lineWidth = 1;
            const a = r() * W,
              b = top + r() * (Hh - top);
            x.beginPath();
            x.moveTo(a, b);
            x.lineTo(a + 2 * (r() - 0.5), b - 4 - 5 * r());
            x.stroke();
          }
          [0, 1].forEach(s => {
            const bx = nar ? [14, W - 14] : s ? [W / 2 + 12, W - 16] : [16, W / 2 - 12],
              by = nar
                ? s
                  ? [top + (Hh - top) * 0.53 + 20, Hh - 12]
                  : [top + 32, top + (Hh - top) * 0.5]
                : [top + 46, Hh - 22],
              cw = (bx[1] - bx[0]) / 10,
              rh = (by[1] - by[0]) / 10,
              sz = Math.min(cw * 0.5, rh * 1.25);
            words(x, `${L[s]} of 100`, bx[0], by[0] - 14, {
              s: nar ? 21 : 26,
              w: 700,
              c: '#18282b',
              f: "'National Park',sans-serif",
            });
            words(
              x,
              s ? 'with a wire cage' : 'with no cage',
              bx[0] + x.measureText(`${L[s]} of 100`).width + 10,
              by[0] - 14,
              { s: nar ? 16 : 18, c: '#24383b', w: 500 },
            );
            for (let k = 0; k < 100; k++) {
              const q = rank[s][k],
                alive = q >= 100 - L[s],
                rr = Math.floor(k / 10),
                cx = bx[0] + ((k % 10) + 0.5) * cw + (rr % 2 ? cw * 0.12 : -cw * 0.12),
                cy = by[0] + (rr + 1) * rh,
                gr = alive ? 0.6 + 0.5 * p : 0.6;
              if (alive) {
                x.strokeStyle = '#5a3d22';
                x.lineWidth = 1.6;
                x.beginPath();
                x.moveTo(cx, cy);
                x.lineTo(cx, cy - sz * gr * 0.7);
                x.stroke();
                for (const [dx, dy, t] of [
                  [-0.3, -0.62, -0.6],
                  [0.3, -0.68, 0.6],
                  [0, -0.95, 0],
                ])
                  oval(
                    x,
                    cx + dx * sz * gr,
                    cy + dy * sz * gr,
                    sz * gr * 0.15,
                    sz * gr * 0.3,
                    p > 0.55 && p < 0.85 ? '#d9a03a' : '#3f8a4a',
                    t,
                  );
              } else {
                x.strokeStyle = 'rgba(90,66,40,.55)';
                x.lineWidth = 1.4;
                x.beginPath();
                x.moveTo(cx, cy);
                x.lineTo(cx + 2, cy - sz * 0.2);
                x.stroke();
              }
              if (s) {
                x.strokeStyle = 'rgba(70,84,92,.55)';
                x.lineWidth = 1;
                const w = sz * 0.42,
                  t = sz * 1.12;
                x.beginPath();
                x.ellipse(cx, cy, w, w * 0.3, 0, 0, Math.PI);
                for (let j = -2; j <= 2; j++) {
                  x.moveTo(cx + (j * w) / 2.02, cy);
                  x.lineTo(cx + (j * w) / 2.02, cy - t);
                }
                x.moveTo(cx - w, cy - t);
                x.lineTo(cx + w, cy - t);
                x.moveTo(cx - w, cy - t * 0.5);
                x.lineTo(cx + w, cy - t * 0.5);
                x.stroke();
              }
            }
            if (!s && p > 0.03 && p < 0.97) {
              const dw = clamp(cw * 1.9, 60, 120),
                t = (p * 3.2) % 1;
              shape(
                x,
                'deer',
                bx[0] + (bx[1] - bx[0] - dw) * t,
                by[0] + (by[1] - by[0]) * (0.12 + 0.55 * ((Math.floor(p * 3.2) * 0.37) % 1)) - dw * 0.3,
                dw,
                '#7b5a3c',
                { flip: true },
              );
            }
          });
        },
        { 'aria-label': 'One hundred oak seedlings with cages and one hundred without' },
      );
    });
    A.slider({
      min: 0,
      max: 100,
      v: 0,
      label: 'Let the seasons pass',
      play: 60,
      f: p => (p >= 100 ? 'end' : p ? '' : 'start'),
      on: q => {
        v = q;
        const L = left(q / 100);
        A.read(
          q >= 100 ? '67 against 7' : q ? `${L[1]} against ${L[0]}` : '200 seedlings go in the ground',
          q >= 100
            ? 'Results measured by the Tribal-led project at ten sites in Yosemite Valley'
            : 'Drag or press Play. Deer find the open ones first.',
        );
        g && g.redraw();
      },
    });
    A.note('Starting and ending survival counts are measured; the intervening decline is illustrative.');
    A.table(
      ['Seedlings', 'Alive at the end, of 100'],
      [
        ['With a cage', 67],
        ['Without a cage', 7],
      ],
    );
  },
  // ---- a memory test for people
  nut_meet: () => meet('nutcracker'),
  nut_game() {
    let rd = 1,
      st = 'hide',
      C = [],
      G = [],
      g,
      snow = 0,
      cur = null,
      t0 = 0;
    const N = 8,
      bt = {};
    const shift = () => (rd === 2 && (st === 'dig' || st === 'done') ? g.W * 0.055 : 0);
    const LM = [
      ['rock', 0.1, 0.62, 64],
      ['pine', 0.21, 0.5, 120],
      ['log', 0.31, 0.8, 90],
      ['rock2', 0.42, 0.58, 46],
      ['pond', 0.52, 0.78, 110],
      ['snag', 0.62, 0.54, 128],
      ['rock', 0.72, 0.72, 54],
      ['pine', 0.83, 0.6, 100],
      ['rock2', 0.92, 0.82, 60],
    ];
    const found = () => G.filter(d => d.hit >= 0).length;
    const say = () => {
      const m = {
        hide: [
          `Bury ${N - C.length} more`,
          'Click anywhere on the slope. Look around first: what will help you find this again?',
        ],
        winter: ['Winter comes', 'Snow covers everything you did.'],
        dig: [
          `Dig: ${N - G.length} tries left`,
          `${found()} found so far. ${rd === 2 ? 'Take your time.' : 'Where did you put them?'}`,
        ],
        done: [`You found ${found()} of 8`, end()],
      }[st];
      A.read(...m);
      bt.n.hidden = st !== 'done';
      bt.n.textContent = rd === 1 ? 'Play round two' : 'Start over';
    };
    const end = () => {
      if (rd === 1) return 'A Clark’s nutcracker hides thousands of caches and still recovers them nine months later. Now try round two.';
      const s = g.W * 0.055,
        D = G.map(d => {
          let b = null,
            m = 1e9;
          C.forEach(c => {
            const q = Math.hypot(c[0] * g.W - d.x, c[1] * g.H - d.y);
            if (q < m) {
              m = q;
              b = d.x - c[0] * g.W;
            }
          });
          return m < g.W * 0.16 ? b : null;
        }).filter(v => v != null),
        a = D.length ? D.reduce((p, q) => p + q, 0) / D.length : 0;
      const pc = Math.round((a / s) * 100);
      return pc > 35
        ? `While it snowed, every landmark slid to the right. Your digs slid with them, by about ${pc}% as much. The birds did the same.`
        : 'While it snowed, every landmark slid to the right, and you were not fooled much. What did you use instead?';
    };
    const pick = p => {
      const [a, b] = [p[0] / g.W, p[1] / g.H];
      if (st === 'hide') {
        if (b < 0.42 || C.length >= N) return;
        C.push([a, b]);
        if (C.length === N) {
          st = 'winter';
          t0 = performance.now();
          setTimeout(
            () => {
              if (st === 'winter') {
                st = 'dig';
                say();
                g.redraw();
              }
            },
            calm() ? 700 : 3000,
          );
        }
        say();
      } else if (st === 'dig') {
        if (b < 0.42) return;
        let hit = -1,
          m = Math.max(26, g.W * 0.03);
        C.forEach((c, k) => {
          const q = Math.hypot(c[0] * g.W - p[0], c[1] * g.H - p[1]);
          if (q < m && !G.some(d => d.hit === k)) {
            m = q;
            hit = k;
          }
        });
        G.push({ x: p[0], y: p[1], hit });
        if (G.length >= N) st = 'done';
        say();
      }
      g.redraw();
    };
    bt.n = A.btn(
      'Play round two',
      () => {
        rd = rd === 1 ? 2 : 1;
        st = 'hide';
        C = [];
        G = [];
        say();
      },
      true,
    );
    A.pane(h => {
      g = canvas(
        h,
        (x, W, Hh) => {
          const T = (performance.now() - t0) / 1000,
            sn = st === 'hide' ? 0 : st === 'winter' ? clamp(T / 2.4, 0, 1) : 0.0,
            white = st === 'winter' ? sn : st === 'hide' ? 0 : 0.62;
          const sky = x.createLinearGradient(0, 0, 0, Hh * 0.5);
          sky.addColorStop(0, st === 'winter' ? '#8e9aa6' : '#6da6d2');
          sky.addColorStop(1, '#dfe9ea');
          x.fillStyle = sky;
          x.fillRect(0, 0, W, Hh);
          range(x, W, Hh, 0.4, 0.17, '#a8b0b2', 3, 12);
          const gr = x.createLinearGradient(0, Hh * 0.38, 0, Hh);
          gr.addColorStop(0, '#b5ae98');
          gr.addColorStop(1, '#8f8a6c');
          x.fillStyle = gr;
          x.beginPath();
          x.moveTo(0, Hh * 0.42);
          x.bezierCurveTo(W * 0.3, Hh * 0.36, W * 0.6, Hh * 0.46, W, Hh * 0.39);
          x.lineTo(W, Hh);
          x.lineTo(0, Hh);
          x.fill();
          const r = rng(14);
          for (let k = 0; k < 900; k++) {
            const b = 0.44 + r() * 0.56;
            x.fillStyle = ['rgba(120,112,88,.5)', 'rgba(205,198,176,.6)', 'rgba(110,122,82,.45)'][k % 3];
            x.fillRect(r() * W, b * Hh, 1 + r() * 5, 1 + r() * 2);
          }
          if (white) {
            x.fillStyle = `rgba(247,251,254,${white * (st === 'winter' ? 1 : 0.92)})`;
            x.beginPath();
            x.moveTo(0, Hh * 0.42);
            x.bezierCurveTo(W * 0.3, Hh * 0.36, W * 0.6, Hh * 0.46, W, Hh * 0.39);
            x.lineTo(W, Hh);
            x.lineTo(0, Hh);
            x.fill();
            range(x, W, Hh, 0.4, 0.17, `rgba(247,251,254,${white * 0.5})`, 3, 12);
          }
          const sh = shift(),
            ks = clamp(W / 900, 0.5, 1.15);
          LM.forEach(([t, a, b, s], k) => {
            const px = a * W + sh,
              py = b * Hh,
              q = s * ks;
            const cap = (rx, ry, yy) => white && oval(x, px, yy, rx, ry, 'rgba(250,253,255,.95)');
            if (t === 'rock') {
              x.fillStyle = '#8a8880';
              x.beginPath();
              x.moveTo(px - q * 0.6, py);
              x.lineTo(px - q * 0.5, py - q * 0.45);
              x.lineTo(px - q * 0.1, py - q * 0.72);
              x.lineTo(px + q * 0.38, py - q * 0.5);
              x.lineTo(px + q * 0.6, py);
              x.fill();
              x.fillStyle = '#a9a79e';
              x.beginPath();
              x.moveTo(px - q * 0.5, py - q * 0.45);
              x.lineTo(px - q * 0.1, py - q * 0.72);
              x.lineTo(px + q * 0.02, py - q * 0.2);
              x.lineTo(px - q * 0.45, py - q * 0.08);
              x.fill();
              cap(q * 0.26, q * 0.09, py - q * 0.64);
            }
            if (t === 'rock2') {
              oval(x, px, py - q * 0.3, q * 0.62, q * 0.36, '#77756d');
              oval(x, px - q * 0.1, py - q * 0.4, q * 0.42, q * 0.2, '#98968c');
              oval(x, px + q * 0.5, py - q * 0.12, q * 0.26, q * 0.17, '#82807a');
              cap(q * 0.42, q * 0.1, py - q * 0.58);
            }
            if (t === 'log') {
              x.save();
              x.translate(px, py);
              x.rotate(-0.16);
              x.fillStyle = '#8d7a63';
              x.beginPath();
              x.roundRect(-q * 0.7, -q * 0.12, q * 1.4, q * 0.2, q * 0.1);
              x.fill();
              oval(x, q * 0.7, -q * 0.02, q * 0.07, q * 0.1, '#c9b79b');
              x.restore();
            }
            if (t === 'pond') {
              oval(x, px, py, q * 0.75, q * 0.22, white ? '#c3d6e2' : '#4f86a4');
              oval(x, px, py - q * 0.02, q * 0.6, q * 0.15, white ? '#d9e6ee' : '#6fa3bd');
            }
            if (t === 'snag') {
              x.strokeStyle = '#8f8779';
              x.lineCap = 'round';
              x.lineWidth = q * 0.09;
              x.beginPath();
              x.moveTo(px, py);
              x.quadraticCurveTo(px + q * 0.08, py - q * 0.5, px - q * 0.05, py - q);
              x.stroke();
              x.lineWidth = q * 0.04;
              for (const [u, d, l] of [
                [0.45, 1, 0.3],
                [0.62, -1, 0.26],
                [0.78, 1, 0.2],
              ]) {
                x.beginPath();
                x.moveTo(px, py - q * u);
                x.lineTo(px + d * q * l, py - q * (u + 0.12));
                x.stroke();
              }
            }
            if (t === 'pine') {
              x.strokeStyle = '#6b563c';
              x.lineWidth = q * 0.07;
              x.lineCap = 'round';
              for (const d of [-0.18, 0, 0.16]) {
                x.beginPath();
                x.moveTo(px + d * q * 0.3, py);
                x.quadraticCurveTo(px + d * q, py - q * 0.4, px + d * q * 1.6, py - q * 0.72);
                x.stroke();
              }
              const rr = rng(40 + k);
              for (let j = 0; j < 22; j++)
                oval(
                  x,
                  px + (rr() - 0.5) * q * 0.85,
                  py - q * (0.55 + rr() * 0.45),
                  q * 0.13,
                  q * 0.09,
                  ['#3d5c3f', '#4c6e4b', '#5b7d54'][j % 3],
                );
            }
          });
          if (st === 'hide')
            C.forEach(c => {
              disc(x, c[0] * W, c[1] * Hh, 7, '#5f4a2c');
              disc(x, c[0] * W, c[1] * Hh, 4, '#e0b45a');
            });
          if (st === 'winter') {
            const rr = rng(8);
            for (let k = 0; k < 240; k++)
              disc(
                x,
                (rr() * W + T * 40) % W,
                (rr() * Hh + T * (90 + rr() * 120)) % Hh,
                1 + rr() * 2.4,
                'rgba(255,255,255,.9)',
              );
            if (!calm()) requestAnimationFrame(() => g.redraw());
          }
          G.forEach(d => {
            oval(x, d.x, d.y, 14, 9, '#6b5c44');
            if (d.hit >= 0) {
              disc(x, d.x, d.y, 5, '#ffd34d');
            } else {
              x.strokeStyle = '#fff';
              x.lineWidth = 2.4;
              x.beginPath();
              x.moveTo(d.x - 5, d.y - 5);
              x.lineTo(d.x + 5, d.y + 5);
              x.moveTo(d.x + 5, d.y - 5);
              x.lineTo(d.x - 5, d.y + 5);
              x.stroke();
            }
          });
          if (st === 'done')
            C.forEach((c, k) => {
              const px = c[0] * W,
                py = c[1] * Hh;
              x.strokeStyle = '#c2410c';
              x.lineWidth = 3;
              x.beginPath();
              x.arc(px, py, 13, 0, 7);
              x.stroke();
              disc(x, px, py, 4, '#c2410c');
            });
          if (cur && (st === 'hide' || st === 'dig') && cur[1] > Hh * 0.42) {
            x.strokeStyle = '#18282b';
            x.lineWidth = 2;
            x.beginPath();
            x.arc(cur[0], cur[1], 13, 0, 7);
            x.stroke();
          }
        },
        {
          'aria-label': 'A mountain ridge with rocks, trees, and a pond. Use the arrow keys and Enter to bury and dig.',
        },
      );
      aim(g, {
        move: p => {
          cur = p;
          g.redraw();
        },
        pick,
      });
    }, 'game');
    say();
    A.legend([
      { c: '#ffd34d', l: 'Found' },
      { c: '#c2410c', l: 'Where they really were' },
    ]);
    A.note(
      'Based on Stephen Vander Wall’s experiment: when he shifted landmarks around hidden seeds by 8 inches, Clark’s nutcrackers searched off-target by about the same distance.',
    );
  },
  nut_year() {
    const M = [
        'August',
        'September',
        'October',
        'November',
        'December',
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
      ],
      NC = [70, 230, 360, 400, 378, 335, 290, 240, 185, 130, 95, 70],
      TX = [
        'Whitebark pine cones ripen. Clark’s nutcrackers pry them open and begin caching seeds.',
        'Peak harvest: birds tuck four or five seeds per hole on windswept slopes where snow stays thin.',
        'Caching continues. A nutcracker can carry seeds more than seven miles to a promising slope.',
        'Snow blankets the high country. The winter food supply is full.',
        'Nutcrackers dig through snow to retrieve caches buried months earlier.',
        'Midwinter: the birds survive almost entirely on stored pine seeds.',
        'Pairs begin preparing to nest while winter still grips the high country.',
        'Females lay eggs with snow still on the ground, sustained by stored caches.',
        'Chicks hatch and feed on seeds buried the previous autumn.',
        'Fledglings leave the nest and learn to forage.',
        'Snow melts from high slopes. Unclaimed seeds absorb moisture and begin to swell.',
        'New cones mature, while forgotten seeds sprout into young whitebark pines.',
      ];
    let i = 0,
      g;
    const r0 = rng(23),
      P = [...Array(400).keys()].map(k => [r0(), r0(), r0()]).sort((a, b) => a[2] - b[2]);
    A.pane(h => {
      g = canvas(
        h,
        (x, W, Hh) => {
          const sn = [0, 0, 0.08, 0.5, 0.8, 0.95, 1, 0.95, 0.75, 0.45, 0.15, 0][i],
            n = NC[i];
          const sky = x.createLinearGradient(0, 0, 0, Hh * 0.6);
          sky.addColorStop(0, sn > 0.6 ? '#8fb0c9' : '#5f9fd0');
          sky.addColorStop(1, '#e3ebe6');
          x.fillStyle = sky;
          x.fillRect(0, 0, W, Hh);
          range(x, W, Hh, 0.42, 0.2, sn > 0.4 ? '#dfe7ec' : '#a5aaa6', 6, 13);
          const top = u => (0.5 - 0.1 * Math.sin(u * 3.1) + 0.03 * Math.sin(u * 11)) * Hh;
          x.beginPath();
          x.moveTo(0, Hh);
          for (let k = 0; k <= 50; k++) x.lineTo((k / 50) * W, top(k / 50));
          x.lineTo(W, Hh);
          x.closePath();
          const gd = x.createLinearGradient(0, Hh * 0.4, 0, Hh);
          gd.addColorStop(0, '#c2baa4');
          gd.addColorStop(1, '#8b9068');
          x.fillStyle = gd;
          x.fill();
          x.fillStyle = `rgba(249,252,254,${sn * 0.9})`;
          x.fill();
          const q = rng(9);
          for (let k = 0; k < 26; k++) {
            const a = q() * W,
              b = top(a / W) + q() * (Hh - top(a / W)) * 0.9 + 8,
              s = 18 + q() * 22 + (b / Hh) * 18;
            for (let j = 0; j < 7; j++)
              oval(
                x,
                a + (q() - 0.5) * s,
                b - s * (0.3 + q() * 0.5),
                s * 0.24,
                s * 0.17,
                sn > 0.6 ? ['#4e6a58', '#6b8571'][j % 2] : ['#3f6444', '#55784f'][j % 2],
              );
            x.strokeStyle = '#6b563c';
            x.lineWidth = 2;
            x.beginPath();
            x.moveTo(a, b);
            x.lineTo(a, b - s * 0.35);
            x.stroke();
          }
          for (let k = 0; k < n; k++) {
            const left = k < 70,
              p = P[k],
              a = (0.02 + 0.96 * p[0]) * W,
              b = top(a / W) + 14 + (Hh - top(a / W) - 26) * p[1],
              grow = left && (i >= 10 || false);
            if (grow && i === 11) {
              x.strokeStyle = '#3f8a4a';
              x.lineWidth = 2;
              x.beginPath();
              x.moveTo(a, b);
              x.lineTo(a, b - 9);
              x.moveTo(a, b - 7);
              x.lineTo(a - 5, b - 12);
              x.moveTo(a, b - 7);
              x.lineTo(a + 5, b - 12);
              x.moveTo(a, b - 7);
              x.lineTo(a, b - 14);
              x.stroke();
            } else {
              disc(x, a, b, 4.6, '#6b4d1f');
              disc(x, a, b, 3, '#ffc845');
            }
          }
          shape(x, 'bird', W * 0.62, Hh * 0.16, clamp(W * 0.12, 60, 120), '#5d666c', { turn: -0.12 });
        },
        { 'aria-label': 'A mountain slope with seeds hidden in it, month by month' },
      );
    });
    A.slider({
      min: 0,
      max: 11,
      v: 0,
      label: 'Month',
      play: 1700,
      ticks: M,
      on: v => {
        i = v;
        A.read(v === 11 ? '70 forgotten seeds, 70 small trees' : v === 3 ? 'The larder is full' : M[v], TX[v]);
        g && g.redraw();
      },
    });
    A.legend([
      { c: '#ffc845', l: 'A cache of seeds in the ground' },
      { c: '#3f8a4a', l: 'A seed that was never collected' },
    ]);
    A.note('An illustration of the annual cycle; dots do not represent counted birds or seeds.');
  },
  // ---- a day too warm to work
  pika_meet: () => meet('pika'),
  pika_day() {
    let v = 72,
      g;
    const f = h =>
        h <= 15
          ? 0.5 * (1 - Math.cos((Math.PI * (h - 5)) / 10))
          : 1 - 0.65 * 0.5 * (1 - Math.cos((Math.PI * (h - 15)) / 6)),
      T = h => v - 30 + 30 * f(clamp(h, 5, 21)),
      hrs = () => {
        let n = 0;
        for (let h = 5.5; h < 20.5; h += 0.05) if (T(h) < 78) n += 0.05;
        return n;
      };
    const hh = h => (h === 12 ? 'noon' : h < 12 ? h + ' am' : h - 12 + ' pm');
    A.pane(h => {
      g = canvas(
        h,
        (x, W, Hh) => {
          const m = { l: 54, r: 18, t: Math.max(104, Hh * 0.17) },
            cb = Hh * 0.6,
            X = q => m.l + ((q - 5) / 16) * (W - m.l - m.r),
            Y = t => cb - ((t - 35) / (100 - 35)) * (cb - m.t);
          x.fillStyle = css('--panel');
          x.fillRect(0, 0, W, Hh);
          const ink = css('--ink'),
            mut = css('--mut');
          for (let q = 5.5; q < 20.5; q += 0.1) {
            const hot = T(q) >= 78;
            x.fillStyle = hot ? (dark() ? '#5a3320' : '#f4cfae') : dark() ? '#234236' : '#d3e8d6';
            x.fillRect(X(q), m.t, X(q + 0.1) - X(q) + 0.7, cb - m.t);
          }
          [40, 60, 80, 100].forEach(t => {
            x.strokeStyle = css('--line');
            x.lineWidth = 1;
            x.beginPath();
            x.moveTo(m.l, Y(t));
            x.lineTo(W - m.r, Y(t));
            x.stroke();
            words(x, t + '°', m.l - 8, Y(t) + 5, { a: 'right', s: 15, c: mut, w: 400 });
          });
          [6, 9, 12, 15, 18, 21].forEach(q => words(x, hh(q), X(q), cb + 21, { a: 'center', s: 15, c: mut, w: 400 }));
          x.strokeStyle = '#c2410c';
          x.setLineDash([7, 5]);
          x.lineWidth = 2;
          x.beginPath();
          x.moveTo(m.l, Y(78));
          x.lineTo(W - m.r, Y(78));
          x.stroke();
          x.setLineDash([]);
          words(x, '78 °F', W - m.r - 4, Y(78) - 7, { a: 'right', s: 16, c: ink, halo: css('--panel') });
          x.strokeStyle = ink;
          x.lineWidth = 3.5;
          x.lineJoin = 'round';
          x.beginPath();
          for (let q = 5; q <= 21; q += 0.1) q === 5 ? x.moveTo(X(q), Y(T(q))) : x.lineTo(X(q), Y(T(q)));
          x.stroke();
          let a = null;
          for (let q = 5.5; q < 20.5; q += 0.1) {
            const hot = T(q) >= 78;
            if (hot && a == null) a = q;
            if (a != null && (!hot || q > 20.35)) {
              if (q - a > 2.4)
                words(x, 'Too warm. Below ground.', (X(a) + X(q)) / 2, m.t + 22, { a: 'center', s: 16, c: ink });
              a = null;
            }
          }
          words(x, T(7) < 78 ? 'Cutting hay' : '', X(5.3), Y(T(8.8)) - 12, { s: 16, c: ink });
          // the hay pile for a day like this
          const gy = Hh - 18,
            n = hrs(),
            k = n / 15,
            pw = Math.min(W * 0.62, 520) * Math.sqrt(k),
            ph = (gy - cb - 58) * Math.sqrt(k),
            cx = W * 0.52,
            r = rng(3);
          x.fillStyle = dark() ? '#3a403f' : '#b9b6ab';
          for (let i = 0; i < 14; i++)
            oval(
              x,
              (W * (i + 0.5)) / 14 + r() * 12,
              gy + 4,
              W * 0.055,
              11 + r() * 13,
              dark() ? ['#39403f', '#454c4a'][i % 2] : ['#b5b2a7', '#a19e94'][i % 2],
            );
          for (let i = 0; i < 900 * k; i++) {
            const u = ((r() + r() + r()) / 3) * 2 - 1,
              b = r() * (1 - u * u) * ph,
              q = r() * Math.PI;
            x.strokeStyle = ['#9aa04a', '#b8ab58', '#7c8b3f', '#cdbf77', '#a8433a'][Math.floor(r() * 4.12)];
            x.lineWidth = 1.5;
            const px = cx + (u * pw) / 2,
              py = gy - b;
            x.beginPath();
            x.moveTo(px, py);
            x.lineTo(px + Math.cos(q) * 14, py - Math.sin(q) * 5);
            x.stroke();
          }
          const px = Math.max(46, cx - pw / 2 - 58);
          oval(x, px, gy - 13, 22, 14, '#8a7356');
          disc(x, px + 19, gy - 20, 10, '#947c5e');
          disc(x, px + 15, gy - 29, 5.5, '#7a6349');
          disc(x, px + 24, gy - 29, 5.5, '#7a6349');
          disc(x, px + 23, gy - 21, 1.8, '#1a120b');
        },
        { 'aria-label': 'Temperature through a summer day, with the hours when a pika can work' },
      );
    });
    A.slider({
      min: 60,
      max: 96,
      v,
      label: 'Hottest part of the afternoon',
      f: q => q + ' °F',
      on: q => {
        v = q;
        const n = hrs();
        A.read(
          `${n.toFixed(n < 14.9 ? 1 : 0)} hours to work`,
          n > 14.8
            ? 'All day long. This is the cool alpine summer pikas evolved for.'
            : n > 10
              ? 'A long rest at midday. It makes up time early and late.'
              : n > 6
                ? 'Half the day is gone. The haypile grows slowly.'
                : 'It can work only at dawn. This haypile will not last a winter.',
        );
        g && g.redraw();
      },
    });
    A.note(
      'An illustrative temperature curve for a clear July day at 9,000 feet, about 30 degrees warmer by afternoon than at dawn, not a weather record. Haypile size scales directly with cool foraging hours.',
    );
  },
  pika_talus() {
    A.chart(h => {
      h.textContent = '';
      const W = h.clientWidth,
        Hh = h.clientHeight,
        s = S(
          'svg',
          {
            width: W,
            height: Hh,
            viewBox: `0 0 ${W} ${Hh}`,
            class: 'cht',
            role: 'img',
            'aria-label': '44 talus slopes sorted by internal temperature',
          },
          h,
        ),
        G = [
          [32, '--c1', '32 stayed cool', '3 hours or fewer at 75 °F or warmer in any year'],
          [10, '--c2', '10 warmed up at times', 'more than 3 hours at 75 °F, but never 82 °F'],
          [2, '#b3261e', '2 reached 82 °F', 'only these two across all readings'],
        ];
      const nx = W > 560 ? 11 : 8,
        cw = W / nx,
        rows = [Math.ceil(32 / nx), Math.ceil(10 / nx), 1],
        ch = (Hh - 3 * 50) / rows.reduce((a, b) => a + b),
        sz = Math.min(cw * 0.8, ch * 0.9);
      let y = 0;
      G.forEach(([n, c, t, d], gi) => {
        S('text', { x: 2, y: y + 20, class: 'big2' }, s, t);
        S('text', { x: 2, y: y + 41 }, s, d);
        y += 50;
        for (let k = 0; k < n; k++) {
          const a = (k % nx) * cw + cw * 0.06,
            b = y + Math.floor(k / nx) * ch,
            g = S('g', {}, s),
            col = c[0] === '-' ? css(c) : c,
            r = rng(k * 7 + gi * 90 + 3);
          const st = [
            [0.24, 0.78, 0.23, 0.18],
            [0.74, 0.8, 0.24, 0.17],
            [0.5, 0.66, 0.22, 0.17],
            [0.36, 0.44, 0.18, 0.15],
            [0.64, 0.42, 0.17, 0.14],
            [0.5, 0.22, 0.15, 0.12],
          ];
          st.forEach(q =>
            S(
              'ellipse',
              {
                cx: a + (q[0] + (r() - 0.5) * 0.05) * sz,
                cy: b + (q[1] + (r() - 0.5) * 0.04) * sz,
                rx: q[2] * sz,
                ry: q[3] * sz,
                fill: col,
                opacity: 0.62 + 0.38 * r(),
                stroke: css('--panel'),
                'stroke-width': 1.6,
              },
              g,
            ),
          );
          mark(g, [t, d]);
        }
        y += rows[gi] * ch;
      });
    });
    A.read('44 talus slopes', 'Temperature sensors two to three feet deep, northern Sierra Nevada');
    A.note(
      'Wright and Stewart 2018. Sites that lost pikas differed most in outside air temperature, which averaged more than 2 °C (about 4 °F) warmer.',
    );
    A.table(
      ['Talus slopes', 'Internal temperature'],
      [
        [32, '3 hours or fewer at 75 °F or above in any year'],
        [10, 'More than 3 hours, never 82 °F'],
        [2, 'Reached 82 °F'],
      ],
    );
  },
};
