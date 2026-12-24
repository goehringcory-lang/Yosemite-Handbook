// Hands-on scenes for deer and lion, dipper, bats and snow plant
import { H, S, frame, mark, fmt, tip } from './chart.js';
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
  aim,
  audio,
  noise,
  river,
  chirp,
  MO,
} from './kit.js';
import { meet } from './meet.js';
import { LZ } from './data.js';
import { LB } from './stages.js';
const A = new Proxy({}, { get: (_, k) => env.A[k] });
const BATS = [
  ['Spotted bat', 10.0],
  ['Western mastiff bat', 10.4],
  ['Hoary bat', 20.1],
  ['Townsend’s big-eared bat', 23.4],
  ['Fringed myotis', 24.5],
  ['Mexican free-tailed bat', 25.5],
  ['Silver-haired bat', 26.5],
  ['Pallid bat', 28.0],
  ['Big brown bat', 28.2],
  ['Long-eared myotis', 34.3],
  ['Western red bat', 38.9],
  ['Little brown bat', 40.8],
  ['Long-legged myotis', 41.6],
  ['Small-footed myotis', 44.3],
  ['Canyon bat', 45.9],
  ['California myotis', 49.1],
  ['Yuma myotis', 49.2],
];
export const BLOOM = [
  ['Cercis occidentalis', 'Western redbud'],
  ['Calochortus venustus', 'Butterfly mariposa lily'],
  ['Lupinus stiversii', 'Harlequin lupine'],
  ['Cornus nuttallii', 'Pacific dogwood'],
  ['Sarcodes sanguinea', 'Snow plant'],
  ['Rhododendron occidentale', 'Western azalea'],
  ['Aquilegia formosa', 'Crimson columbine'],
  ['Penstemon newberryi', 'Mountain pride'],
  ['Calochortus leichtlinii', 'Leichtlin’s mariposa lily'],
  ['Phyllodoce breweri', 'Red mountain heather'],
  ['Castilleja lemmonii', 'Lemmon’s paintbrush'],
  ['Epilobium canum', 'California fuchsia'],
  ['Gentiana newberryi', 'Alpine gentian'],
  ['Hulsea algida', 'Alpine gold'],
];
export const S3 = {
  deer_meet: () => meet('deer'),
  // ---- judge a distance by eye
  deer_dist() {
    const K = {
      d: [
        'Deer: 25 feet',
        'deer',
        25,
        5.4,
        4.7,
        [74, 112],
        'Hold up a fist at arm’s length. If it covers the deer’s body, you are far enough.',
        10,
      ],
      b: [
        'Bear: 150 feet',
        'bear',
        150,
        5.2,
        3.3,
        [330, 470],
        'Hold up a thumb at arm’s length. If it covers the whole bear, you are far enough.',
        1.9,
      ],
    };
    let k = 'd',
      far = 90,
      v = 0,
      st = 'walk',
      log = [],
      g;
    const bt = {};
    const D = () => {
      const near = K[k][2] * 0.32;
      return far * Math.pow(near / far, v / 100);
    };
    const go = q => {
      k = q;
      const [a, b] = K[k][5];
      far = a + Math.random() * (b - a);
      v = 0;
      st = 'walk';
      sl(0);
      say();
    };
    const say = () => {
      const d = D(),
        lim = K[k][2];
      bt.s.hidden = st !== 'walk';
      bt.n.hidden = st === 'walk';
      if (st === 'walk')
        A.read(
          k === 'd' ? 'Walk up to the deer. Stop at 25 feet.' : 'Walk up to the bear. Stop at 150 feet.',
          'Slide to walk. Press the button when you think you are at the safe line.',
        );
      else {
        const r = Math.round(d);
        A.read(
          `You stopped at ${r} feet`,
          d < lim * 0.94
            ? `Too close by ${Math.round(lim - d)} feet. ${k === 'd' ? 'Those hooves are sharp.' : 'A bear can cover that in about two seconds.'}`
            : d > lim * 1.5
              ? 'Farther than you needed to be. The animal does not mind.'
              : 'That is a good eye. Do it again to be sure it was not luck.',
        );
      }
      g && g.redraw();
    };
    const sl = x =>
      A.slider({
        min: 0,
        max: 100,
        v: x,
        label: 'Walk closer',
        f: () => '',
        on: q => {
          if (st !== 'walk') return;
          v = q;
          g && g.redraw();
        },
      });
    A.seg(
      [
        ['d', K.d[0]],
        ['b', K.b[0]],
      ],
      k,
      go,
    );
    A.pane(h => {
      g = canvas(
        h,
        (x, W, Hh) => {
          const d = D(),
            [, sh, lim, len, tall, , trick, ang] = K[k],
            hz = Hh * 0.47,
            F = Math.max(W * 0.95, 620),
            eye = 5.3,
            Y = z => hz + (F * eye) / z;
          const sky = x.createLinearGradient(0, 0, 0, hz);
          sky.addColorStop(0, '#7fb3da');
          sky.addColorStop(1, '#e8efe6');
          x.fillStyle = sky;
          x.fillRect(0, 0, W, hz);
          const r = rng(3);
          x.fillStyle = '#8ea3a2';
          x.beginPath();
          x.moveTo(0, hz);
          for (let i = 0; i <= 20; i++) x.lineTo((i / 20) * W, hz - Hh * (0.1 + 0.13 * r()));
          x.lineTo(W, hz);
          x.fill();
          for (let i = 0; i < 54; i++) {
            const a = (i / 54) * W + r() * 10,
              q = Hh * (0.05 + 0.12 * r());
            x.fillStyle = ['#3b5a45', '#4a6b50', '#2f4b3a'][i % 3];
            x.beginPath();
            x.moveTo(a - q * 0.2, hz + 3);
            x.lineTo(a, hz - q);
            x.lineTo(a + q * 0.2, hz + 3);
            x.fill();
          }
          const gr = x.createLinearGradient(0, hz, 0, Hh);
          gr.addColorStop(0, '#a9b26d');
          gr.addColorStop(1, '#73893f');
          x.fillStyle = gr;
          x.fillRect(0, hz, W, Hh - hz);
          // grass tufts fixed to the ground, so walking feels like walking
          const walked = far - d,
            q = rng(99);
          for (let i = 0; i < 520; i++) {
            const z0 = 6 + q() * (far + 60),
              lx = (q() - 0.5) * 150,
              z = z0 - walked;
            if (z < 4.2) continue;
            const px = W / 2 + (F * lx) / z,
              py = Y(z);
            if (px < -30 || px > W + 30 || py > Hh + 30) continue;
            const s = (F * 0.9) / z;
            x.strokeStyle = ['#5f7836', '#8a9a4c', '#b3ad62'][i % 3];
            x.lineWidth = Math.max(0.7, s * 0.05);
            for (let j = -1; j < 2; j++) {
              x.beginPath();
              x.moveTo(px, py);
              x.quadraticCurveTo(px + j * s * 0.15, py - s * 0.5, px + j * s * 0.35, py - s * (0.7 + 0.2 * j * j));
              x.stroke();
            }
          }
          const w = (F * len) / d,
            fy = Y(d);
          oval(x, W / 2, fy, w * 0.5, w * 0.045, 'rgba(30,40,20,.35)');
          const alert = d < lim * 1.25;
          if (sh === 'deer') shape(x, 'deer', W / 2 - w * 0.5, fy - w * 0.97, w, '#8a6543', { rack: false });
          else shape(x, 'bear', W / 2 - w * 0.5, fy - w * 0.955, w, '#5b3a22', {});
          if (alert && st === 'walk')
            words(
              x,
              sh === 'deer' ? 'It has stopped chewing.' : 'It has lifted its nose.',
              W / 2,
              Math.max(hz * 0.62, fy - w * 1.05 - 14),
              { s: 17, a: 'center', c: '#18282b', halo: 'rgba(255,255,255,.8)' },
            );
          if (st !== 'walk') {
            // the hand held up before the animal: its width and its middle
            const tw = 2 * F * Math.tan(((ang / 2) * Math.PI) / 180),
              cy = fy - w * (sh === 'deer' ? 0.44 : 0.5);
            const zl = d - lim; // the safe line lies on the ground, lim feet from the animal
            if (zl > 4) {
              const y = Y(zl),
                text = `Safe line: ${lim} feet from the animal`;
              x.font = "600 17px 'Source Sans 3',sans-serif";
              // on a phone the hand would cover these words, so they stand below it
              const over = cy - tw * (ang < 3 ? 0.8 : 0.36),
                under = cy + tw * (ang < 3 ? 1.8 : 0.36),
                behind = 18 + x.measureText(text).width > W / 2 - tw / 2 - 6 && y > over && y - 26 < under;
              x.strokeStyle = '#ffd34d';
              x.lineWidth = 5;
              x.beginPath();
              x.moveTo(0, y);
              x.lineTo(W, y);
              x.stroke();
              words(x, text, 18, behind ? Math.max(under, y) + 22 : y - 10, {
                s: 17,
                c: '#fff',
                halo: 'rgba(24,40,20,.75)',
              });
            }
            x.save();
            x.globalAlpha = 0.78;
            x.fillStyle = '#d8a47e';
            x.strokeStyle = '#7c4f33';
            x.lineWidth = 2;
            if (ang < 3) {
              const th = tw * 2.6;
              x.beginPath();
              x.roundRect(W / 2 - tw / 2, cy - tw * 0.8, tw, th, tw * 0.5);
              x.fill();
              x.stroke();
              x.fillStyle = '#f1cdb2';
              x.beginPath();
              x.roundRect(W / 2 - tw * 0.32, cy - tw * 0.62, tw * 0.64, tw * 0.8, tw * 0.3);
              x.fill();
            } else {
              for (let j = 0; j < 4; j++) {
                x.beginPath();
                x.roundRect(W / 2 - tw / 2 + (j * tw) / 4, cy - tw * 0.36, tw / 4, tw * 0.72, tw * 0.1);
                x.fill();
                x.stroke();
              }
              x.beginPath();
              x.roundRect(W / 2 - tw * 0.42, cy + tw * 0.02, tw * 0.6, tw * 0.24, tw * 0.1);
              x.fill();
              x.stroke();
            }
            x.restore();
            // these words stand in front of the hand
            if (zl <= 4)
              words(
                x,
                d < lim ? `The safe line is ${Math.round(lim - d)} feet behind you` : 'You are on the safe line',
                18,
                Hh - 18,
                { s: 17, c: '#fff', halo: 'rgba(24,40,20,.75)' },
              );
            words(x, trick, W / 2, Math.max(118, headRoom() + 16, hz * 0.42), {
              s: 17,
              wide: W - 32,
              a: 'center',
              c: '#18282b',
              halo: 'rgba(255,255,255,.85)',
            });
          }
        },
        { 'aria-label': 'A meadow with an animal ahead of you' },
      );
    }, 'game');
    bt.s = A.btn(
      'Stop here',
      () => {
        st = 'done';
        log.push(Math.round(D()));
        say();
      },
      true,
    );
    bt.n = A.btn('Try again', () => go(k), true);
    go('d');
    A.note(
      'This view is drawn to scale at eye level. National Park Service regulations require staying at least 25 feet from deer and most wildlife and 150 feet from bears. The fist and thumb estimates reflect our own calculations for an average hand.',
    );
  },
  // ---- cause and effect
  deer_web() {
    A.room(430);
    A.tall(440);
    const N = {
        lion: ['Mountain lion', 15, 20],
        deer: ['Mule deer', 47, 17],
        fire: ['Prescribed fire', 86, 18],
        young: ['Young oaks', 70, 46],
        acorn: ['Acorns', 46, 64],
        bird: ['Woodpeckers', 76, 86],
        bear: ['Bears', 24, 88],
        people: ['People who gather', 12, 56],
      },
      E = [
        ['lion', 'deer'],
        ['deer', 'young'],
        ['fire', 'young'],
        ['young', 'acorn'],
        ['acorn', 'bird'],
        ['acorn', 'bear'],
        ['acorn', 'people'],
        ['people', 'fire'],
      ];
    const R = {
      b: [
        'Pay bounties on lions',
        [
          ['lion', -1, 'From 1907 to 1963, California paid bounties on mountain lions.'],
          ['deer', 1, 'With fewer predators, more mule deer survive.'],
          ['young', -1, 'Deer browse heavily on young oak shoots, so fewer seedlings survive their first years.'],
          ['acorn', -1, 'An oak needs about 20 years to bear acorns; the gap appears a generation later.'],
          ['bird', -1, 'Acorn woodpeckers have fewer acorns to store.'],
          ['bear', -1, 'Black bears lose their richest autumn food source.'],
        ],
      ],
      c: [
        'Protect seedlings with cages',
        [
          ['young', 1, 'Two out of three seedlings survive, instead of one in fourteen.'],
          ['acorn', 1, 'About 20 years later, the first acorns drop.'],
          ['bird', 1, 'An acorn woodpecker family can overwinter.'],
          ['bear', 1, 'Bears find natural food in the forest instead of breaking into vehicles.'],
          ['people', 1, 'Families can harvest acorns here again.'],
        ],
      ],
      f: [
        'Restore prescribed fire',
        [
          ['fire', 1, 'Trained crews apply low-intensity fire under carefully planned conditions.'],
          ['young', 1, 'Flames thin competing conifers and clear the forest floor.'],
          ['acorn', 1, 'Sunlit oaks produce more acorns, and cleared ground makes harvesting easier.'],
          ['people', 1, 'Indigenous peoples tended Yosemite’s oak groves this way for centuries.'],
        ],
      ],
    };
    let k = 'b',
      n = 1,
      t = null;
    const stop = () => {
      clearInterval(t);
      t = null;
    };
    A.on(stop);
    const run = q => {
      k = q;
      n = 1;
      stop();
      A.redraw();
      t = setInterval(
        () => {
          if (n >= R[k][1].length) return stop();
          n++;
          A.redraw();
        },
        calm() ? 900 : 1700,
      );
    };
    A.seg(
      Object.entries(R).map(([a, b]) => [a, b[0]]),
      k,
      run,
    );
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
            'aria-label': 'How one change passes from animal to plant to animal',
          },
          h,
        ),
        rad = clamp(W / 22, 24, 38),
        // the lowest circles stand at 88, with a name under each
        P = q => [(N[q][1] / 100) * W, rad * 1.2 + 4 + ((N[q][2] - 17) / 71) * (Hh - rad * 2.4 - 30)],
        L = R[k][1].slice(0, n),
        on = Object.fromEntries(L.map(q => [q[0], q[1]])),
        last = L.at(-1)[0];
      E.forEach(([a, b]) => {
        const [p, q] = [P(a), P(b)],
          live = on[a] != null && on[b] != null,
          d = Math.hypot(q[0] - p[0], q[1] - p[1]),
          u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d],
          e = [q[0] - u[0] * (rad + 9), q[1] - u[1] * (rad + 9)],
          st = [p[0] + u[0] * (rad + 3), p[1] + u[1] * (rad + 3)];
        S(
          'line',
          {
            x1: st[0],
            y1: st[1],
            x2: e[0],
            y2: e[1],
            stroke: live ? css('--c2') : css('--mut'),
            'stroke-width': live ? 4 : 1.6,
            opacity: live ? 1 : 0.35,
          },
          s,
        );
        S(
          'path',
          {
            d: `M${e[0] + u[0] * 6} ${e[1] + u[1] * 6}L${e[0] - u[0] * 7 - u[1] * 6} ${e[1] - u[1] * 7 + u[0] * 6}L${e[0] - u[0] * 7 + u[1] * 6} ${e[1] - u[1] * 7 - u[0] * 6}Z`,
            fill: live ? css('--c2') : css('--mut'),
            opacity: live ? 1 : 0.4,
          },
          s,
        );
      });
      for (const q in N) {
        const [a, b] = P(q),
          o = on[q],
          g = S('g', {}, s);
        S(
          'circle',
          {
            cx: a,
            cy: b,
            r: rad * (o > 0 ? 1.16 : o < 0 ? 0.8 : 1),
            fill: o > 0 ? css('--c4') : o < 0 ? css('--c2') : css('--soft'),
            stroke: q === last ? css('--ink') : css('--line'),
            'stroke-width': q === last ? 3 : 1.5,
          },
          g,
        );
        S(
          'text',
          {
            x: a,
            y: b + 7,
            'text-anchor': 'middle',
            class: 'big2',
            style: `font-size:${Math.max(15, Math.round(rad * 0.58))}px;${o ? 'fill:#fff' : ''}`,
          },
          g,
          o > 0 ? 'more' : o < 0 ? 'fewer' : '',
        );
        S(
          'text',
          { x: clamp(a, 52, W - 56), y: b + rad * 1.16 + 18, 'text-anchor': 'middle', class: 'dl halo' },
          g,
          N[q][0],
        );
      }
      const l = L.at(-1);
      A.read(`${l[1] > 0 ? 'More' : 'Fewer'}: ${N[l[0]][0].toLowerCase()}`, l[2]);
    });
    run('b');
    A.note(
      'Arrows show the direction of ecological effects, not their strength. Scientists still debate how strongly mountain lions regulate deer populations.',
    );
    A.table(
      ['You do this', 'What changes', 'Why'],
      Object.values(R).flatMap(q => q[1].map(z => [q[0], `${N[z[0]][0]}: ${z[1] > 0 ? 'more' : 'fewer'}`, z[2]])),
    );
  },
  dip_meet: () => meet('dipper'),
  // ---- find the pitch that a river leaves empty
  dip_pitch() {
    let f = 900,
      rv = null,
      g,
      tm = null;
    const lvl = q => 62 - 26 * Math.log10(Math.max(1, q / 180)),
      mine = 36,
      X0 = 150,
      X1 = 9000;
    const stop = () => {
      if (rv) {
        rv.stop();
        rv = null;
      }
    };
    A.on(() => {
      stop();
      clearTimeout(tm);
    });
    let singing = 0;
    const sing = () => {
      audio();
      for (let i = 0; i < 5; i++) chirp(f * (1 + 0.06 * (i % 2)), f * (1.12 - 0.09 * (i % 3)), 0.11, 0.1, 0, i * 0.17);
      singing = performance.now();
      const l = () => {
        g.redraw();
        if (performance.now() - singing < 1000) tm = setTimeout(l, 40);
      };
      l();
    };
    A.pane(h => {
      g = canvas(
        h,
        (x, W, Hh) => {
          const m = { l: 18, r: 18, t: Math.max(112, Hh * 0.18), b: 52 },
            X = q => m.l + (Math.log(q / X0) / Math.log(X1 / X0)) * (W - m.l - m.r),
            Y = v => Hh - m.b - (v / 70) * (Hh - m.t - m.b),
            T = performance.now() / 1000;
          x.fillStyle = dark() ? '#0f1c22' : '#eaf2f5';
          x.fillRect(0, 0, W, Hh);
          x.fillStyle = dark() ? 'rgba(63,159,116,.28)' : 'rgba(47,138,95,.18)';
          x.fillRect(X(4000), m.t - 8, X(6500) - X(4000), Hh - m.b - m.t + 8);
          words(x, 'Where dippers sing', (X(4000) + X(6500)) / 2, m.t + 14, { s: 16, a: 'center' });
          // the river, loud and low
          const gr = x.createLinearGradient(0, m.t, 0, Hh);
          gr.addColorStop(0, '#5fa9cc');
          gr.addColorStop(1, '#1f5f82');
          x.fillStyle = gr;
          x.beginPath();
          x.moveTo(m.l, Hh - m.b);
          for (let i = 0; i <= 200; i++) {
            const q = X0 * Math.pow(X1 / X0, i / 200),
              w = rv ? Math.sin(i * 1.7 + T * 9) * 1.5 + Math.sin(i * 0.6 - T * 6) * 1.6 : Math.sin(i * 1.7) * 1.2;
            x.lineTo(X(q), Y(Math.max(0, lvl(q) + w)));
          }
          x.lineTo(W - m.r, Hh - m.b);
          x.fill();
          words(x, 'The river', X(230), Y(18), { s: 22, c: '#fff', w: 700 });
          const a = X(f),
            b = Y(mine),
            clear = mine - lvl(f),
            pulse = performance.now() - singing < 1000 ? 1 + 0.25 * Math.sin(T * 40) : 1;
          x.strokeStyle = clear > 0 ? css('--c2') : '#9aa8ad';
          x.lineWidth = 9 * pulse;
          x.lineCap = 'round';
          x.beginPath();
          x.moveTo(a, Hh - m.b);
          x.lineTo(a, b);
          x.stroke();
          disc(x, a, b, 12 * pulse, clear > 0 ? css('--c2') : '#9aa8ad');
          shape(x, 'dipper', clamp(a - 44, 4, W - 94), b - 84, 88, clear > 0 ? css('--ink') : css('--mut'));
          [
            [200, '200'],
            [500, '500'],
            [1000, '1,000'],
            [2000, '2,000'],
            [5000, '5,000'],
          ].forEach(([q, l]) => words(x, l, X(q), Hh - m.b + 21, { s: 15, a: 'center', c: css('--mut'), w: 400 }));
          words(x, 'Pitch, in hertz. Low on the left, high on the right.', W / 2, Hh - 10, {
            s: 15,
            a: 'center',
            c: css('--mut'),
            w: 400,
          });
        },
        { 'aria-label': 'The loudness of a river at each pitch, and your song' },
      );
    });
    const say = () => {
      const c = mine - lvl(f);
      A.read(
        c > 9 ? 'Heard, loud and clear' : c > 2 ? 'Just above the river' : c > -2 ? 'Almost' : 'Lost in the roar',
        `${fmt(Math.round(f / 10) * 10)} hertz${f < 300 ? ', like a low hum' : f < 900 ? ', about where people talk' : f < 2600 ? ', a high whistle' : f >= 4000 && f <= 6500 ? ', where a dipper sings' : f > 6500 ? '. Higher than it needs to be' : ', nearly there'}`,
      );
    };
    A.slider({
      min: 0,
      max: 100,
      v: 38,
      label: 'Your pitch',
      f: () => fmt(Math.round(f / 10) * 10) + ' Hz',
      on: v => {
        f = X0 * 1.4 * Math.pow(8400 / (X0 * 1.4), v / 100);
        say();
        g && g.redraw();
      },
    });
    const loop = () => {
      if (!rv) return;
      g.redraw();
      tm = setTimeout(loop, 60);
    };
    A.btn('Start the river', b => {
      if (rv) {
        stop();
        b.textContent = 'Start the river';
      } else {
        rv = river(0.3);
        b.textContent = 'Stop the river';
        loop();
      }
    });
    A.btn('Sing', sing, true);
    A.note(
      'Start the river, then test different pitches. Without audio, watch whether your note rises above the water’s noise profile. The river curve represents typical rushing water rather than a recording; the green band reflects measurements from the European dipper.',
    );
  },
  // ---- hold your breath
  dip_dive() {
    let g,
      dn = 0,
      un = false,
      n = 0,
      cnt = 0,
      dive = 0,
      msg = '',
      bugs = [],
      pos = 0.16,
      air = 1;
    const LIM = 15;
    const bt = {};
    const say = () => {
      if (dive >= 5 && !un) {
        A.read(`${n} insects in five dives`, 'A dipper does this all day, all winter, in water close to freezing.');
        return;
      }
      A.read(
        un ? `${((performance.now() - dn) / 1000).toFixed(1)} seconds under` : msg || 'Ready?',
        un
          ? `${cnt} insects so far. Come up before 15 seconds.`
          : `Dive ${Math.min(5, dive + 1)} of 5. Hold the button, or the space bar, and hold your own breath too.`,
      );
    };
    const down = () => {
        if (un || dive >= 5) return;
        un = true;
        dn = performance.now();
        cnt = 0;
        pos = 0.14;
        const r = Math.random;
        bugs = [...Array(9).keys()].map(i => ({ u: 0.24 + i * 0.083 + r() * 0.02, got: false }));
        say();
      },
      up = late => {
        if (!un) return;
        un = false;
        const s = (performance.now() - dn) / 1000;
        dive++;
        if (late) {
          msg = 'Too long under. It came up with nothing';
        } else {
          n += cnt;
          msg = `${s.toFixed(1)} seconds, ${cnt} insect${cnt === 1 ? '' : 's'}`;
        }
        say();
      };
    A.pane(h => {
      g = canvas(
        h,
        (x, W, Hh) => {
          const T = performance.now() / 1000,
            sf = Hh * 0.34,
            bed = Hh - 84;
          if (un) {
            const s = (performance.now() - dn) / 1000;
            pos = Math.min(0.95, 0.14 + s * 0.056);
            bugs.forEach(b => {
              if (!b.got && pos > b.u) {
                b.got = true;
                cnt++;
              }
            });
            say();
            if (s > LIM) up(true);
          }
          air += ((un ? 0 : 1) - air) * 0.16;
          const sky = x.createLinearGradient(0, 0, 0, sf);
          sky.addColorStop(0, '#b7cfd6');
          sky.addColorStop(1, '#e2e9e4');
          x.fillStyle = sky;
          x.fillRect(0, 0, W, sf + 9);
          x.fillStyle = '#cfd8d8';
          x.beginPath();
          x.moveTo(0, sf + 9);
          for (let i = 0; i <= 12; i++) x.lineTo((i / 12) * W, sf - 18 - ((i * 53) % 40));
          x.lineTo(W, sf + 9);
          x.fill();
          const wt = x.createLinearGradient(0, sf, 0, Hh);
          wt.addColorStop(0, '#5c9fae');
          wt.addColorStop(1, '#1c4a59');
          x.fillStyle = wt;
          x.beginPath();
          x.moveTo(0, Hh);
          for (let i = 0; i <= 60; i++)
            x.lineTo((i / 60) * W, sf + Math.sin(i * 0.8 - T * 3) * 4 + Math.sin(i * 0.3 - T * 1.7) * 3);
          x.lineTo(W, Hh);
          x.fill();
          x.strokeStyle = 'rgba(255,255,255,.75)';
          x.lineWidth = 2.5;
          x.beginPath();
          for (let i = 0; i <= 60; i++) {
            const a = (i / 60) * W,
              b = sf + Math.sin(i * 0.8 - T * 3) * 4 + Math.sin(i * 0.3 - T * 1.7) * 3;
            i ? x.lineTo(a, b) : x.moveTo(a, b);
          }
          x.stroke();
          x.strokeStyle = 'rgba(255,255,255,.14)';
          x.lineWidth = 2;
          for (let i = 0; i < 24; i++) {
            const a = ((i * 97 + T * (90 + (i % 5) * 26)) % (W + 160)) - 80,
              b = sf + 26 + ((i * 61) % Math.max(40, bed - sf - 50));
            x.beginPath();
            x.moveTo(a, b);
            x.lineTo(a + 46, b + 1);
            x.stroke();
          }
          const r = rng(4);
          for (let i = 0; i < 46; i++)
            oval(
              x,
              r() * W,
              bed + 8 + r() * 44,
              18 + r() * 44,
              10 + r() * 18,
              ['#6f7d78', '#8a938a', '#56645f', '#a19c88'][i % 4],
            );
          bugs.forEach(b => {
            if (b.got) return;
            const a = b.u * W;
            x.strokeStyle = '#e9d8a0';
            x.lineWidth = 2;
            oval(x, a, bed + 1, 7, 3, '#c9b26a');
            for (let j = -1; j < 2; j++) {
              x.beginPath();
              x.moveTo(a + j * 4, bed);
              x.lineTo(a + j * 6, bed - 6);
              x.stroke();
            }
          });
          const bw = clamp(W * 0.11, 64, 104),
            bx = pos * W - bw * 0.6,
            by = (bed - bw * 0.74) * (1 - air) + (sf - bw * 0.8) * air;
          x.save();
          if (!un && air > 0.6) x.translate(0, Math.abs(Math.sin(T * 3.4)) * -5);
          shape(x, 'dipper', bx, by, bw, '#3f464b', { flip: true });
          if (un || air < 0.8) {
            oval(x, bx + bw * 0.42, by + bw * 0.44, bw * 0.34, bw * 0.12, '#565f65', -0.5 + Math.sin(T * 9) * 0.5);
          }
          disc(x, bx + bw * 0.73, by + bw * 0.3, 2.6, '#fff');
          if (!un) {
            oval(x, bx + bw * 0.45, by + bw * 0.8, bw * 0.55, bw * 0.09, '#7d857f');
          }
          x.restore();
          if (un)
            for (let i = 0; i < 14; i++) {
              const u = (T * 1.1 + i * 0.23) % 1.4;
              disc(
                x,
                bx + bw * 0.7 + Math.sin(i * 5 + T * 3) * 10,
                by + bw * 0.2 - u * 70,
                1.5 + (i % 4),
                'rgba(255,255,255,.7)',
              );
            }
          const s = un ? (performance.now() - dn) / 1000 : 0;
          x.fillStyle = 'rgba(9,24,30,.78)';
          x.fillRect(0, Hh - 46, W, 46);
          x.fillStyle = 'rgba(255,255,255,.18)';
          x.fillRect(16, Hh - 20, W - 32, 10);
          x.fillStyle = s > 12 ? '#e0632f' : '#ffd34d';
          x.fillRect(16, Hh - 20, (W - 32) * clamp(s / LIM, 0, 1), 10);
          W > 560 && words(x, 'Time under water', 16, Hh - 27, { s: 15, c: '#fff' });
          words(x, '5 seconds', 16 + (W - 32) / 3, Hh - 27, { s: 15, c: '#fff', a: 'center' });
          words(x, '15', W - 18, Hh - 27, { s: 15, c: '#fff', a: 'right' });
        },
        { 'aria-label': 'A dipper walking along the bottom of a river', tabindex: 0 },
      );
      g.run();
      g.cv.addEventListener('pointerdown', e => {
        e.preventDefault();
        down();
      });
      const ku = e => {
        if (e.key === ' ' || e.key === 'Enter') up();
      };
      addEventListener('pointerup', ku2);
      addEventListener('keyup', ku);
      function ku2() {
        up();
      }
      A.on(() => {
        removeEventListener('pointerup', ku2);
        removeEventListener('keyup', ku);
      });
      g.cv.addEventListener('keydown', e => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          down();
        }
      });
    }, 'game');
    const b = A.btn('Hold to dive', () => {}, true);
    b.addEventListener('pointerdown', down);
    b.addEventListener('keydown', e => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down();
    });
    A.btn('Start over', () => {
      n = 0;
      dive = 0;
      msg = '';
      un = false;
      say();
    });
    say();
    A.note('Wild American dipper dives typically last 5 to 15 seconds. Insect counts here are illustrative.');
  },
  bat_meet: () => meet('bats'),
  bat_ears() {
    A.tall(500);
    let top = 16,
      g,
      osc = null,
      sel = -1;
    const stop = () => {
      if (osc) {
        try {
          osc.o.stop();
        } catch (e) {}
        osc = null;
      }
    };
    A.on(stop);
    const X = (W, k) => 24 + (Math.log(k / 7) / Math.log(60 / 7)) * (W - 48);
    const call = i => {
      const f = BATS[i][1] * 100;
      sel = i;
      audio();
      for (let q = 0; q < 3; q++) chirp(f * (BATS[i][1] < 12 ? 1.25 : 1.9), f, 0.06, 0.28, 0, 0.05 + q * 0.75);
      A.read(
        BATS[i][0],
        `Its actual frequency is about ${fmt(BATS[i][1] * 1000)} hertz, played ten times lower and slower here.`,
      );
      g.redraw();
    };
    A.pane(h => {
      g = canvas(
        h,
        (x, W, Hh) => {
          const sky = x.createLinearGradient(0, 0, 0, Hh);
          sky.addColorStop(0, '#0c1526');
          sky.addColorStop(1, '#2b3a55');
          x.fillStyle = sky;
          x.fillRect(0, 0, W, Hh);
          const r = rng(9);
          for (let i = 0; i < 130; i++)
            disc(x, r() * W, r() * Hh * 0.8, r() * 1.3, `rgba(255,255,255,${0.25 + 0.5 * r()})`);
          const tx = X(W, top);
          const gl = x.createLinearGradient(0, 0, tx, 0);
          gl.addColorStop(0, 'rgba(255,211,77,.28)');
          gl.addColorStop(1, 'rgba(255,211,77,.12)');
          x.fillStyle = gl;
          x.fillRect(0, 0, tx, Hh);
          x.strokeStyle = '#ffd34d';
          x.lineWidth = 3;
          x.beginPath();
          x.moveTo(tx, 0);
          x.lineTo(tx, Hh);
          x.stroke();
          // on a phone the part that can be heard may be too narrow for its name
          if (tx > 112) words(x, 'You can hear', tx - 10, Hh - 44, { a: 'right', s: 17, c: '#ffe7a0' });
          else if (tx > 74) words(x, 'You can hear', tx - 10, Hh - 65, { a: 'right', s: 17, c: '#ffe7a0', wide: 64 });
          words(x, 'Silent to you', Math.max(tx, 0) + 10, Hh - 44, { s: 17, c: '#c9d6ea' });
          x.fillStyle = '#0a1220';
          x.fillRect(0, Hh - 34, W, 34);
          [8, 10, 15, 20, 30, 40, 50].forEach(k =>
            words(x, k + 'k', X(W, k), Hh - 12, { a: 'center', s: 15, c: '#c9d6ea', w: 500 }),
          );
          // bats stacked in lanes so names never sit on top of each other
          const y0 = Math.max(118, Hh * 0.2),
            lane = (Hh - 70 - y0) / 17;
          g.B = BATS.map((b, i) => {
            const a = X(W, b[1]),
              yy = y0 + lane * (i + 0.5),
              on = i === sel,
              hear = b[1] <= top,
              lift = i ? 0 : Math.max(0, 17 - lane), // in a low window the first two names would touch
              sz = on ? 50 : 34;
            shape(x, 'bat', a - sz / 2, yy - sz * 0.46, sz, on ? '#ffd34d' : hear ? '#ffe7a0' : '#93a6c4');
            const rt = a > W * 0.55;
            if (lane > 14.5 || on || (hear && sel < 0))
              words(x, b[0], rt ? a - sz * 0.58 : a + sz * 0.58, yy + 5 - lift, {
                s: W < 560 ? 15 : 16,
                a: rt ? 'right' : 'left',
                c: on ? '#ffd34d' : '#e8eefb',
                w: on ? 700 : 500,
              });
            return [a, yy];
          });
        },
        {
          'aria-label':
            'Seventeen bats placed by the pitch of their calls. Use the up and down arrows and Enter to play them.',
          tabindex: 0,
        },
      );
      g.cv.addEventListener('click', e => {
        const p = g.pos(e);
        let b = -1,
          m = 1e9;
        g.B.forEach((q, i) => {
          const d = Math.abs(q[1] - p[1]);
          if (d < m) {
            m = d;
            b = i;
          }
        });
        if (b >= 0 && m < 30) call(b);
      });
      g.cv.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          sel = clamp(sel + (e.key === 'ArrowDown' ? 1 : -1), 0, 16);
          g.redraw();
        }
        if ((e.key === 'Enter' || e.key === ' ') && sel >= 0) {
          e.preventDefault();
          call(sel);
        }
      });
    }, 'game');
    A.slider({
      min: 6,
      max: 20,
      step: 0.25,
      v: 16,
      label: 'Top of your hearing',
      f: v => fmt(v * 1000) + ' Hz',
      on: v => {
        top = v;
        if (osc) osc.o.frequency.setTargetAtTime(v * 1000, osc.c.currentTime, 0.02);
        const n = BATS.filter(b => b[1] <= v).length;
        A.read(
          `You could hear ${n} of the 17`,
          n
            ? `${BATS.filter(b => b[1] <= v)
                .map(b => b[0].toLowerCase())
                .join(' and ')}, if it flew close`
            : 'The whole night would be silent to you',
        );
        g && g.redraw();
      },
    });
    A.btn(
      'Play a test tone',
      b => {
        if (osc) {
          stop();
          b.textContent = 'Play a test tone';
          return;
        }
        const c = audio(),
          o = c.createOscillator(),
          q = c.createGain();
        o.frequency.value = top * 1000;
        q.gain.value = 0;
        q.gain.linearRampToValueAtTime(0.05, c.currentTime + 0.2);
        o.connect(q).connect(c.destination);
        o.start();
        osc = { o, c };
        b.textContent = 'Stop the tone';
      },
      true,
    );
    A.btn('Play all 17, low to high', () => {
      let i = 0;
      const f = () => {
        if (i > 16) return;
        call(i++);
        t = setTimeout(f, 900);
      };
      let t;
      A.on(() => clearTimeout(t));
      f();
    });
    A.note(
      'Start the tone at low volume, then slide upward until the sound fades out. Tap any bat to hear a synthesized call based on its published frequency, slowed ten times. Many device speakers roll off above 15,000 hertz.',
    );
  },
  // ---- see with sound
  bat_echo() {
    let g,
      b = [0.5, 0.6],
      W0 = [],
      moth = { x: 0.3, y: 0.35, a: 0 },
      calls = 0,
      got = 0,
      snd = true,
      lit = 0,
      T0 = performance.now(),
      need = 3,
      end = false,
      trees = [
        [0.12, 0.9, 0.05],
        [0.86, 0.95, 0.06],
        [0.68, 0.12, 0.035],
        [0.3, 0.08, 0.03],
      ],
      flash = [];
    const say = () =>
      A.read(
        end ? `Three moths, ${calls} calls` : got ? `${got} caught` : 'A moth is flying in the dark',
        end
          ? `It took ${((end - T0) / 1000).toFixed(0)} seconds. A real bat speeds up at the end, to 100 calls a second or more.`
          : `${calls} calls so far. Click, or press the space bar, to call. Move onto the moth to catch it.`,
      );
    const call = () => {
      if (end) return;
      calls++;
      W0.push({ x: b[0] * g.W, y: b[1] * g.H, t: performance.now(), m: false, tr: new Set() });
      if (snd) chirp(5200, 2600, 0.045, 0.12);
      say();
    };
    A.pane(h => {
      g = canvas(
        h,
        (x, W, Hh) => {
          const now = performance.now(),
            T = now / 1000,
            V = 620;
          moth.a += (Math.sin(T * 2.3) + Math.sin(T * 3.7 + 1)) * 0.05;
          moth.x += Math.cos(moth.a) * 0.0016;
          moth.y += Math.sin(moth.a) * 0.0021;
          if (moth.x < 0.08 || moth.x > 0.92) moth.a = Math.PI - moth.a;
          if (moth.y < 0.24 || moth.y > 0.86) moth.a = -moth.a;
          moth.x = clamp(moth.x, 0.07, 0.93);
          moth.y = clamp(moth.y, 0.22, 0.88);
          const mx = moth.x * W,
            my = moth.y * Hh;
          const sky = x.createLinearGradient(0, 0, 0, Hh);
          sky.addColorStop(0, '#05080f');
          sky.addColorStop(1, '#0d1626');
          x.fillStyle = sky;
          x.fillRect(0, 0, W, Hh);
          W0 = W0.filter(q => now - q.t < 1700);
          W0.forEach(q => {
            const R = ((now - q.t) / 1000) * V,
              al = clamp(1 - R / 900, 0, 1);
            x.strokeStyle = `rgba(120,190,255,${0.55 * al})`;
            x.lineWidth = 2.5;
            x.beginPath();
            x.arc(q.x, q.y, R, 0, 7);
            x.stroke();
            if (!q.m && R > Math.hypot(mx - q.x, my - q.y)) {
              q.m = { x: mx, y: my, t: now };
              flash.push({ x: mx, y: my, t: now, m: 1 });
              if (snd) {
                const d = Math.hypot(mx - q.x, my - q.y);
                chirp(
                  4200,
                  3000,
                  0.03,
                  clamp(0.14 * (1 - d / 900), 0.01, 0.14),
                  clamp((mx - q.x) / 300, -1, 1),
                  (d / V) * 0.6,
                );
              }
            }
            trees.forEach((t, i) => {
              if (!q.tr.has(i) && R > Math.hypot(t[0] * W - q.x, t[1] * Hh - q.y)) {
                q.tr.add(i);
                flash.push({ x: t[0] * W, y: t[1] * Hh, t: now, r: t[2] * W });
              }
            });
            if (q.m) {
              const e = ((now - q.m.t) / 1000) * V,
                a2 = clamp(1 - e / 500, 0, 1);
              x.strokeStyle = `rgba(255,211,77,${0.8 * a2})`;
              x.lineWidth = 2;
              x.beginPath();
              x.arc(q.m.x, q.m.y, e, 0, 7);
              x.stroke();
            }
          });
          flash = flash.filter(f => now - f.t < 900);
          flash.forEach(f => {
            const a = 1 - (now - f.t) / 900;
            if (f.m) {
              x.save();
              x.globalAlpha = a;
              x.translate(f.x, f.y);
              oval(x, 0, 0, 4, 9, '#ffe7a0');
              oval(x, -10, -3, 10, 7, '#e9c667', 0.5);
              oval(x, 10, -3, 10, 7, '#e9c667', -0.5);
              x.restore();
            } else {
              x.save();
              x.globalAlpha = a * 0.5;
              disc(x, f.x, f.y, f.r, '#5c7a9c');
              x.restore();
            }
          });
          const bx = b[0] * W,
            by = b[1] * Hh;
          shape(x, 'bat', bx - 34, by - 31 + Math.sin(T * 20) * 3, 68, '#8ea2bf');
          if (!end && Math.hypot(mx - bx, my - by) < 28) {
            got++;
            flash.push({ x: mx, y: my, t: now, m: 1 });
            if (snd) for (let i = 0; i < 12; i++) chirp(4200 - i * 150, 2400 - i * 90, 0.02, 0.1, 0, i * 0.022);
            moth = { x: 0.12 + Math.random() * 0.76, y: 0.26 + Math.random() * 0.56, a: Math.random() * 6 };
            if (got >= need) end = now;
            say();
          }
        },
        {
          'aria-label': 'A dark sky. You are the bat. Move with the arrow keys and call with the space bar.',
          tabindex: 0,
        },
      );
      g.cv.addEventListener('pointermove', e => {
        const p = g.pos(e);
        b = [p[0] / g.W, p[1] / g.H];
      });
      g.cv.addEventListener('pointerdown', e => {
        const p = g.pos(e);
        b = [p[0] / g.W, p[1] / g.H];
        call();
      });
      g.cv.addEventListener('keydown', e => {
        const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (k) {
          e.preventDefault();
          b = [clamp(b[0] + k[0] * 0.02, 0, 1), clamp(b[1] + k[1] * 0.03, 0, 1)];
        }
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          call();
        }
      });
      g.run();
    }, 'game');
    A.btn('Call', call, true);
    A.btn('Turn the sound off', q => {
      snd = !snd;
      q.textContent = snd ? 'Turn the sound off' : 'Turn the sound on';
    });
    A.btn('Start again', () => {
      calls = 0;
      got = 0;
      end = false;
      T0 = performance.now();
      say();
    });
    say();
    A.legend([
      { c: '#78beff', l: 'Your call going out' },
      { c: '#ffd34d', l: 'The echo coming back' },
    ]);
    A.note(
      'Sound waves travel about 500 times slower here so you can watch them move. The moth appears only where an echo strikes it, after it has already flown on.',
    );
  },
  snow_meet: () => meet('snowplant'),
  // ---- the season climbs
  snow_climb() {
    const { TR, D } = env,
      SP = LZ('sp'),
      B = BLOOM.filter(b => SP.dots[b[0]]);
    let k = B.some(b => b[0] === 'Lupinus stiversii') ? 'Lupinus stiversii' : B[0][0],
      d = 140;
    env.A.map();
    TR.set({ view: 'park', relief: 0.35, labels: LB.park });
    TR.view([33, 46, 92, 215, 40]);
    const COL = {
      'Cercis occidentalis': '#e0559b',
      'Cornus nuttallii': '#f3f0dc',
      'Sarcodes sanguinea': '#ff3b30',
      'Aquilegia formosa': '#ff6b3d',
      'Hulsea algida': '#ffd23f',
      'Epilobium canum': '#ff5a2b',
      'Gentiana newberryi': '#7fb4ff',
      'Penstemon newberryi': '#ff5f9e',
      'Lupinus stiversii': '#ff7fc2',
      'Castilleja lemmonii': '#d85ad0',
      'Phyllodoce breweri': '#ff6f91',
      'Calochortus leichtlinii': '#fff1b8',
      'Calochortus venustus': '#ffe0a6',
      'Rhododendron occidentale': '#ffc9a8',
    };
    const near = () => {
      const q = SP.dots[k],
        o = [];
      for (let i = 0; i < q.length; i += 2) {
        const e = Math.abs(q[i] - d);
        if (Math.min(e, 365 - e) <= 10) o.push(q[i + 1]);
      }
      return o.sort((a, b) => a - b);
    };
    const day = v =>
      new Date(Date.UTC(2025, 0, v)).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
    const inset = h => {
      h.textContent = '';
      const q = SP.dots[k],
        f = frame(h, {
          x: [1, 365],
          y: [2000, 13000],
          xt: [1, 91, 182, 274],
          xf: v => ({ 1: 'Jan', 91: 'Apr', 182: 'Jul', 274: 'Oct' })[v],
          yt: [4000, 8000, 12000],
          m: { l: 56, r: 8, t: 24, b: 26 },
          yl: 'Elevation (feet) of each photograph',
        });
      S(
        'rect',
        {
          x: f.X(d - 10),
          y: f.m.t,
          width: Math.max(4, f.X(d + 10) - f.X(d - 10)),
          height: f.H - f.m.t - f.m.b,
          fill: css('--c2'),
          opacity: 0.25,
        },
        f.g,
      );
      let p = '';
      for (let i = 0; i < q.length; i += 2) p += `M${f.X(q[i]).toFixed(1)} ${f.Y(q[i + 1]).toFixed(1)}h.01`;
      S(
        'path',
        { d: p, stroke: css('--ink'), 'stroke-width': 3.4, 'stroke-linecap': 'round', opacity: 0.55, fill: 'none' },
        f.g,
      );
    };
    const go = () => {
      const o = near(),
        n = B.find(b => b[0] === k)[1],
        c = COL[k] || '#ff7fc2';
      if (o.length < 4) {
        TR.bands([]);
        A.read(
          `Around ${day(d)}`,
          o.length
            ? `Only ${o.length} photograph${o.length > 1 ? 's' : ''} of ${n.toLowerCase()} in these three weeks`
            : `No photographs of ${n.toLowerCase()} in these three weeks`,
        );
      } else {
        const lo = o[Math.floor(o.length * 0.1)],
          hi = o[Math.min(o.length - 1, Math.ceil(o.length * 0.9) - 1)],
          r = v => Math.round(v / 100) * 100;
        TR.bands([[Math.max(1800, lo - 60), hi + 60, c, 0.86]]);
        A.read(
          `Around ${day(d)}: ${fmt(r(lo))} to ${fmt(r(hi))} feet`,
          `${n}, from ${o.length} photographs in three weeks`,
        );
      }
      A.inset(inset);
    };
    A.select(
      'Flower',
      B.map(b => [b[0], b[1]]),
      k,
      v => {
        k = v;
        const q = SP.dots[k],
          t = [];
        for (let i = 0; i < q.length; i += 2) t.push(q[i]);
        t.sort((a, b) => a - b);
        d = Math.round(t[Math.floor(t.length * 0.12)] / 7) * 7 + 1;
        sl();
      },
    );
    const sl = () =>
      A.slider({
        min: 57,
        max: 302,
        step: 7,
        v: clamp(Math.round((d - 57) / 7) * 7 + 57, 57, 302),
        label: 'Week',
        play: 420,
        f: v =>
          new Date(Date.UTC(2025, 0, v)).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            timeZone: 'UTC',
          }),
        on: v => {
          d = v;
          go();
        },
      });
    sl();
    A.legend([]);
    A.note(
      'The band spans the middle four-fifths of observations. Because visitors photograph what they can reach, roads, mountain passes, and weekends also shape the pattern.',
    );
    A.table(
      ['Wildflower', 'Photographs', 'Median date', 'Median elevation (feet)'],
      B.map(b => {
        const q = SP.dots[b[0]],
          a = [],
          e = [];
        for (let i = 0; i < q.length; i += 2) {
          a.push(q[i]);
          e.push(q[i + 1]);
        }
        a.sort((m, n) => m - n);
        e.sort((m, n) => m - n);
        return [b[1], a.length, day(a[a.length >> 1]), e[e.length >> 1]];
      }),
    );
  },
  snow_trade() {
    let off = null,
      g;
    const TX = {
      null: [
        'The tree pays for everyone',
        'Gold dots show sugars made from sunlight in the tree’s needles. Blue dots show water and minerals delivered by the fungus. Remove one partner to see what happens.',
      ],
      tree: [
        'Without the tree, nobody eats',
        'Without needles, photosynthesis stops. The fungus starves, and the snow plant starves with it.',
      ],
      fungus: [
        'Without the fungus, the line is cut',
        'The snow plant loses its connection to the tree’s sugars. The conifer survives, but absorbs water and minerals less efficiently.',
      ],
      snow: [
        'Without the snow plant, the trade goes on',
        'The tree and its mycorrhizal fungus continue exchanging nutrients. As far as researchers have shown, neither suffers.',
      ],
    };
    A.pane(h => {
      g = canvas(
        h,
        (x, W, Hh) => {
          const T = performance.now() / 1000,
            gy = Hh * 0.6,
            tx = W * 0.27,
            sx = W * 0.72,
            al = q =>
              off === q ? 0.12 : off === 'tree' && q !== 'tree' ? 0.35 : off === 'fungus' && q === 'snow' ? 0.35 : 1;
          const sky = x.createLinearGradient(0, 0, 0, gy);
          sky.addColorStop(0, '#a8cbd6');
          sky.addColorStop(1, '#e8eddb');
          x.fillStyle = sky;
          x.fillRect(0, 0, W, gy);
          const so = x.createLinearGradient(0, gy, 0, Hh);
          so.addColorStop(0, '#6d5138');
          so.addColorStop(1, '#3a2a1d');
          x.fillStyle = so;
          x.fillRect(0, gy, W, Hh - gy);
          x.fillStyle = '#8e6d49';
          x.fillRect(0, gy - 5, W, 10);
          const r = rng(5);
          for (let i = 0; i < 240; i++)
            oval(x, r() * W, gy + 12 + r() * (Hh - gy), 1 + r() * 4, 1 + r() * 2.6, 'rgba(210,180,140,.22)');
          // sunlight
          x.globalAlpha = al('tree');
          for (let i = 0; i < 5; i++) {
            x.strokeStyle = 'rgba(255,205,70,.55)';
            x.lineWidth = 5;
            x.beginPath();
            x.moveTo(tx - 190 + i * 46, 0);
            x.lineTo(tx - 110 + i * 46, gy * 0.4);
            x.stroke();
          }
          // the fir
          const th = gy * 0.97,
            tw = Math.min(W * 0.3, th * 0.62);
          x.fillStyle = '#6b4a34';
          x.beginPath();
          x.moveTo(tx - tw * 0.09, gy);
          x.lineTo(tx - tw * 0.03, gy - th * 0.6);
          x.lineTo(tx + tw * 0.03, gy - th * 0.6);
          x.lineTo(tx + tw * 0.09, gy);
          x.fill();
          for (let i = 0; i < 9; i++) {
            const u = i / 9,
              w = tw * (0.1 + 0.42 * u),
              y = gy - th * (1 - u * 0.74);
            x.fillStyle = i % 2 ? '#2f5b45' : '#386a50';
            x.beginPath();
            x.moveTo(tx, y - th * 0.05);
            x.quadraticCurveTo(tx + w * 0.6, y + th * 0.05, tx + w, y + th * 0.1);
            x.quadraticCurveTo(tx, y + th * 0.075, tx - w, y + th * 0.1);
            x.quadraticCurveTo(tx - w * 0.6, y + th * 0.05, tx, y - th * 0.05);
            x.fill();
          }
          const root = (a, b, c, d, e, f, w) => {
            x.strokeStyle = '#8a6243';
            x.lineWidth = w;
            x.lineCap = 'round';
            x.beginPath();
            x.moveTo(a, b);
            x.bezierCurveTo(c, d, c, d, e, f);
            x.stroke();
          };
          root(tx, gy, tx + W * 0.05, gy + (Hh - gy) * 0.35, tx + W * 0.17, gy + (Hh - gy) * 0.42, 9);
          root(tx, gy, tx - W * 0.05, gy + (Hh - gy) * 0.4, tx - W * 0.16, gy + (Hh - gy) * 0.36, 8);
          root(tx, gy, tx + W * 0.01, gy + (Hh - gy) * 0.5, tx + W * 0.05, gy + (Hh - gy) * 0.78, 7);
          // fungus threads from root tips to the snow plant
          const A0 = [tx + W * 0.17, gy + (Hh - gy) * 0.42],
            B0 = [sx, gy + (Hh - gy) * 0.34],
            pt = (u, k) => {
              const cx = (A0[0] + B0[0]) / 2,
                cy = gy + (Hh - gy) * (0.6 + 0.1 * k),
                v = 1 - u;
              return [v * v * A0[0] + 2 * v * u * cx + u * u * B0[0], v * v * A0[1] + 2 * v * u * cy + u * u * B0[1]];
            };
          x.globalAlpha = al('fungus');
          for (let k = -2; k < 4; k++) {
            x.strokeStyle = `rgba(240,232,210,${0.85 - 0.1 * Math.abs(k)})`;
            x.lineWidth = 2.4;
            x.beginPath();
            for (let i = 0; i <= 40; i++) {
              const p = pt(i / 40, k),
                w = Math.sin(i * 0.9 + k * 2) * 3;
              i ? x.lineTo(p[0], p[1] + w) : x.moveTo(p[0], p[1]);
            }
            x.stroke();
          }
          for (let k = 0; k < 26; k++) {
            const u = r(),
              p = pt(u, r() * 4 - 1.5),
              a = r() * 6;
            x.strokeStyle = 'rgba(240,232,210,.5)';
            x.lineWidth = 1.3;
            x.beginPath();
            x.moveTo(...p);
            x.lineTo(p[0] + Math.cos(a) * 24, p[1] + Math.sin(a) * 24);
            x.stroke();
          }
          x.globalAlpha = 1;
          // the snow plant
          x.globalAlpha = al('snow');
          const sh = Math.min(gy * 0.52, W * 0.24);
          x.strokeStyle = '#e9c1a8';
          x.lineWidth = 7;
          x.beginPath();
          x.moveTo(sx, gy);
          x.lineTo(sx, B0[1]);
          x.stroke();
          oval(x, sx, B0[1], 26, 16, '#e9c1a8');
          x.fillStyle = '#c4141c';
          x.beginPath();
          x.moveTo(sx - sh * 0.12, gy + 3);
          x.bezierCurveTo(sx - sh * 0.15, gy - sh * 0.6, sx - sh * 0.07, gy - sh, sx, gy - sh * 1.02);
          x.bezierCurveTo(sx + sh * 0.07, gy - sh, sx + sh * 0.15, gy - sh * 0.6, sx + sh * 0.12, gy + 3);
          x.fill();
          for (let i = 0; i < 22; i++) {
            const u = i / 22,
              a = Math.sin(i * 2.4) * sh * 0.135 * (1.1 - 0.35 * u),
              y = gy - sh * (0.12 + 0.82 * u);
            oval(x, sx + a, y, sh * 0.058, sh * 0.075, i % 2 ? '#e4252c' : '#f1434a', a * 0.02);
            oval(x, sx + a, y + sh * 0.05, sh * 0.026, sh * 0.02, '#7d0c12');
          }
          x.globalAlpha = 1;
          // traffic
          const ok = off === null || off === 'snow',
            flow = (f, n, sp, c, rr) => {
              for (let i = 0; i < n; i++) {
                const u = (T * sp + i / n) % 1,
                  p = f(u);
                if (p) disc(x, p[0], p[1], rr, c);
              }
            };
          if (off !== 'tree') {
            flow(u => [tx + Math.sin(u * 9) * 5, gy - th * 0.55 * (1 - u)], 8, 0.16, '#ffd23f', 5);
            if (off !== 'fungus')
              flow(
                u => {
                  const v = 1 - u;
                  return [
                    v * v * tx + 2 * v * u * (tx + W * 0.06) + u * u * A0[0],
                    v * v * gy + 2 * v * u * (gy + (Hh - gy) * 0.36) + u * u * A0[1],
                  ];
                },
                7,
                0.2,
                '#ffd23f',
                5,
              );
            if (off !== 'fungus')
              flow(
                u => {
                  const p = pt(u * 0.55, 1.4);
                  return u < 0.98 ? p : null;
                },
                5,
                0.17,
                '#ffd23f',
                4.5,
              );
            if (off === null) {
              flow(u => pt(u, 0), 11, 0.12, '#ffd23f', 5);
              flow(u => [sx, B0[1] + (gy - sh * 0.6 - B0[1]) * u], 5, 0.22, '#ffd23f', 5);
            }
            if (off !== 'fungus') flow(u => pt(0.62 - u * 0.62, 2.6), 9, 0.13, '#58b4e8', 4.5);
            if (off !== 'fungus')
              flow(
                u => {
                  const v = 1 - u;
                  return [
                    v * v * A0[0] + 2 * v * u * (tx + W * 0.06) + u * u * tx,
                    v * v * A0[1] + 2 * v * u * (gy + (Hh - gy) * 0.36) + u * u * (gy - 40),
                  ];
                },
                5,
                0.15,
                '#58b4e8',
                4.5,
              );
          }
          const lb = (t, a, b, q) =>
            words(x, t, a, b, {
              s: 18,
              w: 700,
              a: 'center',
              c: off === q ? '#c9c9c0' : '#fff',
              halo: 'rgba(24,30,20,.7)',
            });
          lb(off === 'tree' ? 'No tree' : 'Fir or pine', tx, gy + 30, 'tree');
          lb(off === 'fungus' ? 'No fungus' : 'Fungus in the soil', W * 0.5, Hh - 18, 'fungus');
          lb(
            off === 'snow' ? 'No snow plant' : 'Snow plant',
            sx + (W > 640 ? sh * 0.18 + 62 : 0),
            W > 640 ? gy - sh * 0.5 : gy + (Hh - gy) * 0.52,
            'snow',
          );
        },
        { 'aria-label': 'A fir tree, a fungus, and a snow plant exchanging sugar and water underground' },
      );
      calm() ? g.redraw() : g.run();
    });
    A.seg(
      [
        [null, 'All three'],
        ['tree', 'Take away the tree'],
        ['fungus', 'Take away the fungus'],
        ['snow', 'Take away the snow plant'],
      ],
      null,
      v => {
        off = v;
        A.read(...TX[v]);
        g.redraw();
      },
    );
    A.read(...TX[null]);
    A.legend([
      { c: '#ffd23f', l: 'Sugar' },
      { c: '#58b4e8', l: 'Water and minerals' },
    ]);
    A.note('A schematic diagram, not to scale. Real fungal threads (hyphae) are finer than a human hair.');
  },
};
