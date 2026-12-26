// The menu of the great gray owl. The same small animals line up in four ways: below the owl at one true scale, in groups
// of the same weight, as shares of the owls' food, and in the plots in which crews found them.
import { tip } from '../chart.js';
import { LZ, img } from '../data.js';
import { alive, canvas, words, clamp, headRoom, calm, rng } from '../kit.js';
import { A } from '../tool.js';
import { HALO, density, layer, leaf } from './paint.js';

// long: centimeters from edge to edge of the animal's picture. g: grams, the middle between the lightest and the heaviest
// animal of Grinnell and Storer (1924); shrew: Digital Atlas of Idaho and Animal Diversity Web
const KINDS = {
  gopher: {
    name: 'Mountain pocket gopher',
    short: 'Pocket gopher',
    long: 20.5,
    g: 124,
    span: '90 to 158 grams',
    size: '5 to 6 inches, and a tail of 2½ inches',
    more: 'Most active about sundown and early in the morning',
  },
  vole: {
    name: 'Montane vole',
    short: 'Montane vole',
    long: 16.7,
    g: 56,
    span: '38 to 75 grams',
    size: '4½ to 5½ inches, and a tail of 1½ to 2 inches',
    more: 'Out by day and by night, on paths beneath the grass',
  },
  mouse: {
    name: 'Deer mouse',
    short: 'Deer mouse',
    long: 16.1,
    g: 17,
    span: '13 to 21 grams',
    size: 'a tail of 2 to 3 inches',
    more: 'Strictly a creature of the night',
  },
  shrew: {
    name: 'Shrew',
    short: 'Shrew',
    long: 11.6,
    g: 6,
    span: 'about 6 grams',
    size: '4 to 4½ inches with its tail',
    more: 'A hunter itself, of insects and worms',
  },
};
const FEET = 0.6, // centimeters of the pictures that lie below the ground
  WINGS = 150, // centimeters from wingtip to wingtip
  // as many of each as weigh the same as one gopher: kind, how many in each row from the back to the front, centimeters
  // from one to the next, centimeters from row to row
  MEAL = [
    ['gopher', [1], 0, 0],
    ['vole', [1, 1], 0, 5],
    ['mouse', [2, 2, 3], 10.5, 3.7],
    ['shrew', [4, 4, 4, 4, 4], 8, 2.6],
  ],
  // parts of the prey's weight in owl pellets, and how 20 animals show them
  DIET = [
    { place: 'Yosemite', say: 'about 62% gophers, 33% voles', herd: [12, 7, 1] },
    { place: 'California', say: '81.5% gophers, 13.8% voles', herd: [16, 3, 1] },
    { place: 'Northeastern Oregon', say: '67% gophers, 27% voles', herd: [13, 6, 1] },
  ],
  // the survey in Yosemite: plots with the animal, of 8. unknown: plots in which nobody searched for it
  PLOTS = [
    { land: 'Forest', kind: 'gopher', n: 7, say: 'gophers in 7 of 8 plots' },
    { land: 'Forest', kind: 'vole', n: 0, say: 'no voles in the traps' },
    { land: 'Meadow', kind: 'gopher', n: 3, unknown: 2, say: 'gophers in 3 of 8 plots' },
    { land: 'Meadow', kind: 'vole', n: 4, say: 'voles in 4 of 8 plots' },
  ];
// gophers, voles, and one mouse for all other prey
const herdOf = ([a, b, c]) => [...Array(a).fill('gopher'), ...Array(b).fill('vole'), ...Array(c).fill('mouse')];
const ease = k => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);

export function owlMenu() {
  const open = alive(),
    P = LZ('owlpics');
  let g = null,
    pics = null,
    beasts = {},
    view = 'scale',
    herd = [], // the animals: kind, from, to
    owl = null, // the owl: from, to
    began = -1e9, // when the last move began
    key = '',
    running = false;
  const GO = 1500; // milliseconds for one move
  const lay = (W, H) => {
    const slim = W < 700;
    return { W, H, slim, head: headRoom(), ground: H - (slim ? 62 : 56) };
  };

  // ---------- where everything stands in each view. x: middle of the animal, y: its feet, s: pixels for each centimeter
  const tall = () => (WINGS * beasts.owl.naturalHeight) / beasts.owl.naturalWidth; // the owl in centimeters
  const rows = (list, cols, pitch, gap, s, left, y) =>
    list.map((k, i) => ({
      k,
      x: left + ((i % cols) * pitch + KINDS[k].long / 2) * s,
      y: y - (Math.ceil(list.length / cols) - 1 - Math.floor(i / cols)) * gap * s,
      s,
    }));
  const PLACE = {
    scale({ W, slim, head, ground }) {
      const top = slim ? head + 6 : 8,
        s = Math.min((ground - (slim ? 44 : 46) - top) / tall(), ((slim ? 1.3 : 0.62) * W) / WINGS),
        air = ground - top - tall() * s; // between the talons and the ground, if the owl flew as high as it can
      return {
        owl: { x: W * (slim ? 0.5 : 0.7), y: ground - air * (slim ? 0.8 : 0.4), s, a: 1 },
        list: Object.keys(KINDS).map((k, i) => ({
          k,
          x: W * (slim ? 0.13 + 0.247 * i : [0.1, 0.33, 0.6, 0.87][i]),
          y: ground,
          s,
        })),
      };
    },
    meal({ W, slim, head, ground }) {
      const wide = ([k, line, pitch]) => (Math.max(...line) - 1) * pitch + KINDS[k].long,
        sum = MEAL.reduce((v, q) => v + wide(q), 0),
        s = slim ? (W - 24) / (wide(MEAL[2]) + wide(MEAL[3]) + 5) : (W - 90) / (sum + 40),
        gap = (W - 90 - sum * s) / 3,
        list = [],
        marks = [];
      let left = 45;
      MEAL.forEach((q, i) => {
        const [k, line, pitch, up] = q,
          w = wide(q) * s,
          x = slim ? (i % 2 ? W - 12 - wide(MEAL[3]) * s * 0.5 : 12 + wide(MEAL[2]) * s * 0.5) : left + w / 2,
          y = slim && i < 2 ? ground - 188 : ground;
        line.forEach((n, row) => {
          for (let j = 0; j < n; j++)
            list.push({ k, x: x + (j - (n - 1) / 2) * pitch * s, y: y - (line.length - 1 - row) * up * s, s });
        });
        marks.push({
          k,
          n: line.reduce((v, n) => v + n, 0),
          x,
          y,
          top: y - ((line.length - 1) * up + (k === 'mouse' || k === 'shrew' ? 4.4 : 6.2)) * s,
          right: x + (w + gap) / 2,
        });
        left += w + gap;
      });
      return { owl: { x: W * 0.8, y: head + (slim ? -40 : 58), s: slim ? s * 0.8 : s, a: slim ? 0 : 1 }, list, marks };
    },
    diet({ W, H, slim, head }) {
      const cols = slim ? 7 : 4,
        pitch = 15.4,
        span = (cols - 1) * pitch + KINDS.gopher.long,
        w = slim ? W - 20 : (W - 90 - 2 * 44) / 3,
        s = Math.min(w / span, slim ? 9 : (H - head - 92) / (4 * 7.4 + 7)),
        list = [],
        marks = [];
      DIET.forEach((q, i) => {
        const n = Math.ceil(20 / cols),
          block = slim ? (H - head - 6) / 3 : 0,
          left = slim ? 10 : 45 + i * (w + 44) + (w - span * s) / 2,
          y = slim ? head + block * (i + 1) - 12 : H - 30;
        list.push(...rows(herdOf(q.herd), cols, pitch, 7.4, s, left, y));
        marks.push({ ...q, x: slim ? 10 : 45 + i * (w + 44), w, top: y - ((n - 1) * 7.4 + 6.4) * s });
      });
      return { owl: null, list, marks };
    },
    home({ W, H, slim, head }) {
      const high = (H - head - (slim ? 10 : 16)) / 4,
        cols = slim ? 4 : 8,
        from = slim ? 6 : 246,
        step = (W - from - (slim ? 6 : 24)) / cols,
        s = Math.min((step * 0.86) / 20.5, (high * (slim ? 0.33 : 0.62)) / 6),
        list = [],
        marks = [],
        slots = [];
      PLOTS.forEach((q, i) => {
        const y0 = head + high * (i + 1) - (slim ? 7 : 14);
        marks.push({ ...q, y: slim ? head + high * i + 17 : y0 });
        for (let j = 0; j < 8; j++) {
          const x = from + step * ((j % cols) + 0.5),
            y = slim && j < 4 ? y0 - high * 0.4 : y0,
            full = j < q.n;
          slots.push({ x, y, w: step * 0.84, land: q.land, full, unknown: q.unknown && j >= 8 - q.unknown });
          if (full) list.push({ k: q.kind, x, y, s });
        }
      });
      return { owl: null, list, marks, slots };
    },
  };
  let set = null; // what the view shows, for the window as it is
  const now = () => performance.now();
  const step = i => {
    const k = calm() ? 1 : clamp((now() - began) / GO, 0, 1);
    return ease(clamp(k * 1.4 - 0.4 * (i / Math.max(1, herd.length - 1)), 0, 1));
  };
  const mix = (f, t, k) => ({
    x: f.x + (t.x - f.x) * k,
    y: f.y + (t.y - f.y) * k,
    s: f.s * (t.s / f.s) ** k,
    a: (f.a ?? 1) + ((t.a ?? 1) - (f.a ?? 1)) * k,
  });
  // everyone walks to a new place. Those who are not needed any more walk to one of their kind and are gone
  const line = p => {
    const was = herd.map((q, i) => ({ k: q.k, ...mix(q.f, q.t, step(i)) })).filter(q => q.a > 0.1),
      bird = owl && mix(owl.f, owl.t, step(0));
    set = PLACE[view](p);
    herd = Object.keys(KINDS).flatMap(k => {
      const a = was.filter(q => q.k === k),
        b = set.list.filter(q => q.k === k),
        gone = q => ({ ...q, a: 0 });
      return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => ({
        k,
        f: a[i] || gone(a.length ? a[i % a.length] : b[i]),
        t: b[i] || gone(b.length ? b[i % b.length] : a[i]),
      }));
    });
    const to = set.owl || { x: p.W * 0.8, y: -20, s: bird ? bird.s : 6, a: 0 };
    owl = { f: bird || { ...to, y: to.y - 160, x: to.x + 260, a: 0 }, t: to };
    began = now();
  };

  // ---------- what is painted once: the meadow at dusk, and the grass in front
  let back = null,
    front = null;
  const dusk = (W, H) =>
    layer(W, H, density(), x => {
      const c = x.createLinearGradient(0, 0, 0, H * 0.62);
      c.addColorStop(0, '#0d1a36');
      c.addColorStop(0.45, '#33456f');
      c.addColorStop(0.78, '#a8706a');
      c.addColorStop(1, '#f2b46c');
      x.fillStyle = c;
      x.fillRect(0, 0, W, H);
      const one = pics.lowsun,
        fit = Math.max(W / one.naturalWidth, H / one.naturalHeight),
        w = one.naturalWidth * fit,
        h = one.naturalHeight * fit,
        cut = layer(W, H, density(), z => {
          z.drawImage(one, (W - w) / 2, H - h, w, h);
          z.globalCompositeOperation = 'destination-in';
          z.drawImage(pics.mask, (W - w) / 2, H - h, w, h);
        });
      x.drawImage(cut, 0, 0, W, H);
      const s = x.createLinearGradient(0, H * 0.6, 0, H);
      s.addColorStop(0, 'rgba(8,14,14,.05)');
      s.addColorStop(1, 'rgba(8,14,12,.86)');
      x.fillStyle = s;
      x.fillRect(0, 0, W, H);
    });
  const blades = p => {
    const r = rng(91),
      sheet = (from, to, dark) =>
        layer(p.W, p.H, density(), x => {
          for (let i = 0; i < p.W * 1.5; i++) {
            const a = r() * p.W,
              h = from + (to - from) * r() ** 2,
              v = (0.5 + r() * 0.6) * dark;
            leaf(
              x,
              a,
              p.ground + 5 + r() * 5,
              h,
              2.4,
              (r() - 0.5) * h * 0.7,
              `rgb(${20 * v},${34 * v},${14 * v})`,
              `rgb(${140 * v},${142 * v},${62 * v})`,
            );
          }
        });
    return { behind: sheet(14, 44, 0.8), before: sheet(4, 13, 1.1) };
  };
  const shade = layer(64, 16, 1, x => {
    x.scale(1, 0.25);
    const c = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    c.addColorStop(0, 'rgba(0,0,0,.62)');
    c.addColorStop(0.6, 'rgba(0,0,0,.3)');
    c.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = c;
    x.fillRect(0, 0, 64, 64);
  });

  // ---------- the picture
  let seen = []; // the animals as they stand now, for the pointer
  const calmness = { scale: 1, meal: 1, diet: 0, home: 0 }; // 1 where the animals stand in the grass
  let grassy = 1;
  const draw = (x, W, H, t) => {
    const p = lay(W, H);
    x.clearRect(0, 0, W, H);
    if (!pics) return;
    const size = [W, H, p.head, density()].join();
    if (key !== size) {
      if (!back || back.width !== Math.round(W * density()) || back.height !== Math.round(H * density()))
        back = dusk(W, H);
      front = blades(p);
      const first = !key;
      key = size;
      line(p);
      if (!first) began = -1e9; // a new size of the window is no reason to walk
    }
    const still = calm(),
      k = still ? 1 : clamp((now() - began) / GO, 0, 1),
      late = still ? 1 : clamp((now() - began - GO * 0.72) / 450, 0, 1);
    grassy += (calmness[view] - grassy) * (still ? 1 : 0.09);
    x.drawImage(back, 0, 0, W, H);
    if (grassy < 0.99) {
      x.fillStyle = `rgba(8,13,20,${0.5 * (1 - grassy)})`;
      x.fillRect(0, 0, W, H);
    }
    // the owl
    const o = mix(owl.f, owl.t, ease(k));
    if (o.a > 0.02) {
      const w = WINGS * o.s,
        h = tall() * o.s,
        swing = still ? 0 : Math.sin(t * 0.8);
      x.save();
      x.globalAlpha = o.a;
      x.translate(o.x, o.y - h / 2 + swing * 4);
      x.rotate(swing * 0.008 + (1 - ease(k)) * 0.05);
      x.drawImage(beasts.owl, -w / 2, -h / 2, w, h);
      x.restore();
    }
    // darkness behind the headline
    if (!p.slim) {
      const c = x.createLinearGradient(0, 0, Math.min(W * 0.66, 900), 0);
      c.addColorStop(0, 'rgba(9,16,32,.82)');
      c.addColorStop(0.62, 'rgba(9,16,32,.62)');
      c.addColorStop(1, 'rgba(9,16,32,0)');
      const down = layer(1, p.head + 40, 1, z => {
        const v = z.createLinearGradient(0, 0, 0, p.head + 40);
        v.addColorStop(0, '#000');
        v.addColorStop(0.7, 'rgba(0,0,0,.8)');
        v.addColorStop(1, 'rgba(0,0,0,0)');
        z.fillStyle = v;
        z.fillRect(0, 0, 1, p.head + 40);
      });
      veil(x, c, down, W, p.head + 40);
    }
    if (grassy > 0.02) {
      x.globalAlpha = grassy;
      x.drawImage(front.behind, 0, 0, W, H);
      x.globalAlpha = 1;
    }
    if (set.slots) plots(x, late);
    // the animals, those in the back first
    seen = herd
      .map((q, i) => ({
        k: q.k,
        i,
        step: step(i),
        far: Math.hypot(q.t.x - q.f.x, q.t.y - q.f.y),
        ...mix(q.f, q.t, step(i)),
      }))
      .filter(q => q.a > 0.02)
      .sort((a, b) => a.y - b.y || b.x - a.x);
    for (const q of seen) {
      const pic = beasts[q.k],
        w = KINDS[q.k].long * q.s,
        h = (w * pic.naturalHeight) / pic.naturalWidth,
        go = q.step > 0 && q.step < 1 && q.far > 6,
        hop = go ? Math.abs(Math.sin(q.step * Math.PI * 4)) * Math.min(12, q.far * 0.06) : 0;
      q.w = w;
      q.h = h;
      x.globalAlpha = q.a;
      x.drawImage(shade, q.x - w * 0.42, q.y - w * 0.035, w * 0.84, w * 0.085);
      x.save();
      x.translate(q.x, q.y + FEET * q.s - hop);
      if (go) x.rotate(Math.sin(q.step * Math.PI * 8) * 0.05);
      x.drawImage(pic, -w / 2, -h, w, h);
      x.restore();
    }
    x.globalAlpha = 1;
    if (grassy > 0.02) {
      x.globalAlpha = grassy;
      x.drawImage(front.before, 0, 0, W, H);
      const s = x.createLinearGradient(0, p.ground - 2, 0, p.ground + 22);
      s.addColorStop(0, 'rgba(8,12,10,0)');
      s.addColorStop(1, 'rgba(8,12,10,.86)');
      x.fillStyle = s;
      x.fillRect(0, p.ground - 2, W, H - p.ground + 2);
    }
    x.globalAlpha = late;
    SIGNS[view](x, p, set.marks);
    x.globalAlpha = 1;
  };
  // the headline's shadow: a gradient to the right, cut by one downward
  let cover = null;
  const veil = (x, c, down, W, h) => {
    cover ||= document.createElement('canvas');
    cover.width = W;
    cover.height = h;
    const z = cover.getContext('2d');
    z.fillStyle = c;
    z.fillRect(0, 0, W, h);
    z.globalCompositeOperation = 'destination-in';
    z.drawImage(down, 0, 0, 1, h, 0, 0, W, h);
    x.drawImage(cover, 0, 0);
  };
  // the plots of the survey as patches of ground
  const plots = (x, k) => {
    for (const q of set.slots) {
      const c = q.land === 'Meadow' ? '148,190,92' : '196,150,104';
      x.globalAlpha = k;
      x.fillStyle = `rgba(${c},${q.unknown ? 0 : q.full ? 0.5 : 0.16})`;
      x.strokeStyle = `rgba(${c},${q.full ? 0.95 : 0.7})`;
      x.lineWidth = 1.5;
      x.setLineDash(q.unknown ? [4, 4] : []);
      x.beginPath();
      x.ellipse(q.x, q.y + 1, q.w / 2, q.w * 0.075, 0, 0, 7);
      x.fill();
      x.stroke();
      x.setLineDash([]);
      if (q.unknown) words(x, 'not searched', q.x, q.y - 9, { s: 15, a: 'center', c: '#dfe8e6', halo: HALO });
    }
    x.globalAlpha = 1;
  };
  // ---------- the words in the picture
  const name = { a: 'center', halo: HALO };
  const SIGNS = {
    scale(x, p) {
      set.list.forEach(({ k, x: at }) => {
        const q = KINDS[k];
        words(x, p.slim ? q.short : q.name, at, p.H - (p.slim ? 34 : 31), {
          ...name,
          s: p.slim ? 15 : 17,
          w: 700,
          c: '#fff',
          wide: p.slim ? 88 : 0,
        });
        if (!p.slim) words(x, q.span, at, p.H - 11, { ...name, s: 15, c: '#dfe8e6' });
      });
      if (p.slim) return;
      const o = set.owl;
      words(x, 'Great gray owl', o.x + WINGS * o.s * 0.33, o.y - tall() * o.s * 0.2, {
        ...name,
        s: 17,
        w: 700,
        c: '#ffe6a8',
      });
      words(x, '5 feet from wingtip to wingtip', o.x + WINGS * o.s * 0.33, o.y - tall() * o.s * 0.2 + 19, {
        ...name,
        s: 15,
        c: '#ffe6a8',
      });
    },
    meal(x, p, marks) {
      marks.forEach((q, i) => {
        const { short, g: grams } = KINDS[q.k],
          many = { gopher: 'pocket gopher', vole: 'montane voles', mouse: 'deer mice', shrew: 'shrews' }[q.k];
        words(x, String(q.n), q.x, q.top - 10, { ...name, s: p.slim ? 30 : 40, w: 700, c: '#ffe6a8' });
        words(x, many, q.x, q.y + (p.slim ? 24 : 27), { ...name, s: p.slim ? 16 : 18, w: 700, c: '#fff' });
        words(
          x,
          `${short === 'Shrew' ? 'about ' : ''}${grams} grams${i ? ' each' : ''}`,
          q.x,
          q.y + (p.slim ? 42 : 47),
          { ...name, s: 15, c: '#dfe8e6' },
        );
        if (!p.slim && i < 3) words(x, '=', q.right, p.ground - 30, { ...name, s: 40, w: 700, c: '#fff' });
      });
    },
    diet(x, p, marks) {
      for (const q of marks) {
        const at = q.x + (p.slim ? 0 : q.w / 2),
          a = p.slim ? 'left' : 'center';
        if (p.slim) {
          words(x, q.place, at, q.top - 8, { s: 17, w: 700, c: '#fff', halo: HALO });
          words(x, q.say, p.W - 10, q.top - 8, { s: 15, a: 'right', c: '#ffe6a8', halo: HALO });
        } else {
          words(x, q.place, at, q.top - 32, { s: 21, w: 700, a, c: '#fff', halo: HALO });
          words(x, q.say, at, q.top - 10, { s: 17, a, c: '#ffe6a8', halo: HALO });
        }
      }
    },
    home(x, p, marks) {
      for (const q of marks) {
        if (p.slim) {
          words(x, `${q.land}: ${q.say}`, 10, q.y, { s: 16, w: 700, c: '#fff', halo: HALO });
        } else {
          words(x, q.land, 34, q.y - 20, { s: 19, w: 700, c: '#fff', halo: HALO });
          words(x, q.say, 34, q.y, { s: 16, c: q.kind === 'vole' ? '#d5e8a8' : '#ffdcae', halo: HALO });
        }
      }
    },
  };

  A.room(440);
  A.tall(560);
  A.pane(h => {
    g = canvas(h, draw, {
      'aria-label':
        'A great gray owl spreads its wings over the four small animals it eats, all at one scale: pocket gopher, montane vole, deer mouse, and shrew.',
    });
  }, 'opener');
  Promise.all(
    [Object.entries(P.meadow), Object.entries(P.animals)].map(list =>
      Promise.all(
        list
          .filter(([k]) => k in KINDS || ['owl', 'lowsun', 'mask'].includes(k))
          .map(async ([k, src]) => [k, await img(src)]),
      ).then(Object.fromEntries),
    ),
  ).then(([meadow, animals]) => {
    if (!open()) return;
    pics = meadow;
    beasts = animals;
    g.redraw();
    run();
  });

  // ---------- the words over and below the picture
  const SAY = {
    scale: [
      'Five feet of wings, five inches of vole',
      'All to scale. By weight, voles and gophers are about 90% of the owl’s food.',
    ],
    meal: [
      'One gopher feeds an owl as well as 20 shrews',
      'Each group weighs about 124 grams (4.4 ounces). A captive owl ate about 90 grams a day.',
    ],
    diet: [
      'By weight, gophers lead the menu',
      'Each animal stands for 5% of the prey weight that scientists found in owl pellets.',
    ],
    home: [
      'Gophers at the forest edge, voles in the meadow',
      'Crews searched 16 plots in 2023 and 2024. An animal stands in each plot where they found its kind.',
    ],
  };
  const NOTE = {
    scale:
      'Illustrated animals at one scale. The wings span 150 centimeters (5 feet); two owls measured in Yosemite in 1915 spanned 4½ feet. Weights and lengths: Joseph Grinnell and Tracy Storer, 1924. Weight of the shrew: Digital Atlas of Idaho. Share of the diet, in California: Wu and others 2016.',
    meal: 'Illustrated animals at one scale. Weights are the middle of the range in Grinnell and Storer, 1924; for the shrew, about 6 grams. The numbers of animals are rounded: this project’s calculation. Daily food of a captive owl: Bull and Duncan 1993.',
    diet: 'Prey weight in pellets, the bundles of fur and bone that owls cough up. Yosemite: Reid 1989; the split between gophers and voles is this project’s estimate from two published figures. California: Winter 1986. Oregon: Bull and Henjum 1990. A mouse stands for all other prey. Pellets near nests can hold larger prey, which parents carry to their young.',
    home: 'Yosemite survey, 2023 and 2024: 8 plots in meadows and 8 in the forest beside them, each 70 by 30 meters. Voles: animals in live traps. Cameras also photographed voles 5 times in forest plots, always at the meadow’s edge. Gophers: fresh digging, in meadow plots only on the side toward the forest. The meadows are not named, to protect the owls.',
  };
  const tell = () => {
    A.read(...SAY[view]);
    A.note(NOTE[view]);
  };
  const loop = () => {
    if (!open()) return;
    g.redraw();
    running = !calm();
    if (running) requestAnimationFrame(loop);
  };
  const run = () => {
    if (running) return;
    running = true;
    requestAnimationFrame(loop);
  };
  A.seg(
    [
      ['scale', 'True scale'],
      ['meal', 'Same weight'],
      ['diet', 'Owl pellets'],
      ['home', 'Where they live'],
    ],
    view,
    v => {
      view = v;
      tip(null);
      tell();
      key = key && key + ' '; // the headline may take another height
      if (pics) {
        const p = lay(g.W, g.H);
        key = [g.W, g.H, p.head, density()].join();
        front = blades(p);
        line(p);
      }
      run();
    },
  );
  A.table(
    [
      'Prey',
      'Weight of one (grams)',
      'As heavy as one gopher',
      'Share of prey weight, Yosemite',
      'California',
      'Northeastern Oregon',
      'Found in forest plots',
      'Found in meadow plots',
    ],
    [
      ['Pocket gopher', '90 to 158', 1, 'about 62%', '81.5%', '67%', '7 of 8', '3 of 8'],
      ['Montane vole', '38 to 75', 'about 2', 'about 33%', '13.8%', '27%', '0 of 8', '4 of 8'],
      ['Deer mouse', '13 to 21', 'about 7', null, null, null, null, null],
      ['Shrew', 'about 6', 'about 20', null, null, null, null, null],
      ['All other prey', null, null, '5.4%', '4.7%', '6%', null, null],
    ],
    'the numbers for each animal',
  );
  tell();
  // ---------- what stands under the pointer
  g.cv.addEventListener('pointermove', e => {
    const [px, py] = g.pos(e),
      q = [...seen]
        .reverse()
        .find(q => q.a > 0.5 && Math.abs(q.x - px) < q.w / 2 && py < q.y + 8 && py > q.y - q.h - 4);
    if (!q) return tip(null);
    const { name: full, span, size, more } = KINDS[q.k];
    tip(e, [full, `Weight: ${span}`, `Length: ${size}`, more]);
  });
  g.cv.addEventListener('pointerleave', () => tip(null));
  run();
}
