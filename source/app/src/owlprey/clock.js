// One day in a mountain meadow, from midnight to midnight. Each blade of grass is one photograph of a vole and stands at
// the time of day at which a camera took it. So the meadow grows tall when the voles are out.
import { H, tip, fmt } from '../chart.js';
import { LZ, img } from '../data.js';
import { alive, canvas, words, clamp, headRoom, calm, rng } from '../kit.js';
import { A } from '../tool.js';
import { sun, blade, rgb, landscape } from './light.js';
import { HALO, density, layer, leaf, shaded as inLight } from './paint.js';

const DAY = 1440,
  // the hours in which owls with GPS tags moved most in the breeding season of 2022, in minutes after midnight
  OWLS = [
    [205, 285, '3:25 to 4:45 am'],
    [1210, 1335, '8:10 to 10:15 pm'],
  ],
  // sunrise and sunset in late June
  RISE = 338,
  SET = 1222,
  REAL = 992, // the photograph from the report was taken at 4:32 pm
  // the other animals on the cameras, in the order of their rows: name in the data, on the row, for one, of the picture
  ROWS = [
    ['weasel', 'Short-tailed weasels', 'short-tailed weasel', 'weasel'],
    ['chipmunk', 'A chipmunk', 'chipmunk', 'chipmunk'],
    ['skunk', 'Striped skunks', 'striped skunk', 'skunk'],
    ['deer mouse', 'Deer mice', 'deer mouse', 'mouse'],
    ['gray fox', 'Gray foxes', 'gray fox', 'fox'],
  ];
const hourName = h => (h % 24 === 0 ? 'midnight' : h === 12 ? 'noon' : `${h % 12} ${h < 12 ? 'am' : 'pm'}`);
const upper = s => s[0].toUpperCase() + s.slice(1);
const clock = m => {
  const h = Math.floor(m / 60) % 24;
  return `${h % 12 || 12}:${String(Math.floor(m % 60)).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};
const many = (n, one, more = one + 's') => `${n ? fmt(n) : 'no'} ${n === 1 ? one : more}`;
// dots that would cover each other move apart around their middle, so that every one of them can be counted
const apart = (list, gap, W) => {
  const groups = [];
  for (const a of list) {
    let q = { n: 1, mid: a };
    while (groups.length && q.mid - groups.at(-1).mid < ((q.n + groups.at(-1).n) * gap) / 2) {
      const o = groups.pop();
      q = { n: o.n + q.n, mid: (o.n * o.mid + q.n * q.mid) / (o.n + q.n) };
    }
    groups.push(q);
  }
  return groups.flatMap(({ n, mid }) => {
    const from = clamp(mid - ((n - 1) * gap) / 2, gap / 2, W - (n - 0.5) * gap);
    return Array.from({ length: n }, (_, i) => from + i * gap);
  });
};
// what else happens in each hour of the day
const STORY = [
  'Deep night. A few voles still come to feed, and gray foxes pass the cameras.',
  'The quiet middle of the night. Hardly a vole comes to feed.',
  'The quiet middle of the night. A gray fox passes.',
  'Owls that carried GPS tags began their early rush at about 3:25 am.',
  'Tagged owls stayed on the move until about 4:45 am, just before the voles’ morning rush.',
  'The sun rises at about 5:40 am, and the voles’ morning rush begins.',
  'Soft light and cool air: breakfast in the meadow.',
  'Voles keep feeding while the trees still throw long shadows.',
  'The most visits of the morning. Most tagged owls now rested in their day roosts.',
  'The sun climbs, and the morning rush is over. A weasel comes by.',
  'The day grows warm, and visits grow rare.',
  'In summer, montane voles avoid the heat of the day.',
  'Hardly a vole shows itself. These cameras sense heat, so warm ground may also hide a small animal from them.',
  'The sun stands at its highest, and hardly a vole shows itself.',
  'Hot ground, short shadows, and hardly a vole.',
  'Shadows grow longer, and the first voles return.',
  'More voles return. One camera read 104 °F at 4:32 on a June afternoon.',
  'The evening rush begins.',
  'The evening rush. The forest throws its shade across the grass.',
  'The most visits of the whole day, an hour before sunset.',
  'Voles still feed at sunset, about 8:20 pm. Tagged owls took off at about the same time.',
  'Night falls. Tagged owls stayed on the move until about 10:15 pm.',
  'Deer mice and striped skunks take over the night.',
  'Deep night. A few voles still come to feed, along with a deer mouse and a skunk.',
];

export function owlClock() {
  const open = alive(),
    S = LZ('owlprey'),
    P = LZ('owlpics'),
    came = new Array(DAY).fill(0);
  S.visits.forEach(([m]) => came[m]++);
  const during = (list, a, b) => list.slice(a, b).reduce((s, v) => s + v, 0),
    hours = list => Array.from({ length: 24 }, (_, h) => during(list, h * 60, h * 60 + 60)),
    photos = hours(S.photos),
    visits = hours(came),
    total = during(S.photos, 0, DAY),
    best = S.visits.reduce((a, b) => (b[2] > a[2] ? b : a)),
    share = (list, a, b) => Math.round((during(list, a * 60, b * 60) / during(list, 0, DAY)) * 100);
  // a smooth line through the counts of the day, 1 at its highest
  const smooth = (list, wide) => {
    const k = Array.from({ length: wide * 6 + 1 }, (_, i) => Math.exp(-(((i - wide * 3) / wide) ** 2) / 2)),
      o = list.map((_, m) => k.reduce((s, v, i) => s + v * list[(m + i - wide * 3 + DAY) % DAY], 0)),
      most = Math.max(...o);
    return o.map(v => v / most);
  };
  const tall = { photos: smooth(S.photos, 13), visits: smooth(came, 16) },
    most = view => Math.max(...tall[view].slice(0, DAY * 0.62));
  // the blades, and the stalks for the visits: minute, share of the full height, lean, brightness, front or back
  const r = rng(4242),
    grown = (m, more) => ({
      m: clamp(m + r(), 0, DAY),
      h: 0.28 + 0.72 * r() ** 0.7,
      lean: r() - 0.44,
      shine: 0.42 + r() * 0.72,
      back: r(),
      ...more,
    }),
    byDepth = (a, b) => a.back - b.back,
    blades = S.photos.flatMap((n, m) => Array.from({ length: n }, () => grown(m))).sort(byDepth),
    stalks = S.visits.map(([m, n, s]) => grown(m, { n, s })).sort(byDepth);
  // a few voles sit where most visits were
  const line = S.visits.map(([m]) => m),
    voles = Array.from({ length: 9 }, (_, i) => ({
      m: line[Math.floor(((i + 0.5) / 9) * line.length)],
      flip: r() < 0.5,
      at: r() * 7,
    }));

  let g = null,
    pics = null,
    beasts = {},
    view = 'photos',
    hour = -1, // the hour under the slider, -1 for the whole day
    over = -1, // the ten minutes under the pointer
    box = null,
    running = false;
  const grow = { photos: calm() ? 1 : 0, visits: 0, others: 0 }; // how far each view has come up, from 0 to 1
  const lay = (W, Hh) => {
    const head = headRoom(),
      base = Hh - 38,
      above = { photos: W < 700 ? 60 : 44, visits: W < 700 ? 116 : 62 }, // the seed heads reach above their stalks
      room = v => Math.min((base - 20) * 0.82, (base - head - above[v]) / most(v));
    return { slim: W < 700, head, base, high: { photos: room('photos'), visits: room('visits') } };
  };
  const at = (m, W) => (m / DAY) * W;

  // ---------- layers that are painted once for each size of the window
  let layers = {};
  const light = Array.from({ length: 97 }, (_, i) => blade(i / 4)),
    lit = m => light[Math.round((m / DAY) * 96)];
  const grass = (x, list, W, p) => {
    for (const q of list) {
      const [foot, top] = lit(q.m),
        h = Math.max(8, tall.photos[Math.floor(q.m) % DAY] * p.high.photos * q.h),
        k = 0.45 + 0.55 * q.back;
      leaf(
        x,
        at(q.m, W),
        p.base + 5 * q.back,
        h,
        (p.slim ? 1.3 : 2.3) * (0.6 + 0.7 * q.back),
        q.lean * (6 + Math.min(h, 120) * (p.slim ? 0.16 : 0.32)),
        rgb(foot.map(v => v * k)),
        rgb(top.map(v => v * k * q.shine)),
      );
    }
  };
  // a stalk for each visit. The more photographs in it, the larger the head of seeds
  const heads = (x, W, p) => {
    for (const q of stalks) {
      const [foot, top] = lit(q.m),
        h = Math.max(16, tall.visits[Math.floor(q.m) % DAY] * p.high.visits * q.h),
        a = at(q.m, W),
        b = p.base + 5 * q.back,
        bend = q.lean * (6 + Math.min(h, 120) * 0.24),
        size = (p.slim ? 0.75 : 1) * (1.7 + Math.sqrt(q.n) * 0.72);
      leaf(x, a, b, h, p.slim ? 1.3 : 2, bend, rgb(foot), rgb(top.map(v => v * 0.75)));
      x.save();
      x.translate(a + bend, b - h);
      x.rotate(clamp(bend / 50, -0.6, 0.6));
      const c = x.createLinearGradient(-size, 0, size, 0);
      c.addColorStop(0, rgb(top.map(v => v * 1.1 * (0.7 + 0.3 * q.shine))));
      c.addColorStop(1, rgb(top.map((v, i) => v * [0.66, 0.5, 0.36][i])));
      x.fillStyle = c;
      x.strokeStyle = 'rgba(8,14,16,.55)';
      x.lineWidth = 0.7;
      x.beginPath();
      x.ellipse(0, -size * 1.1, size * 0.66, size * 1.75, 0, 0, 7);
      x.fill();
      x.stroke();
      x.restore();
    }
  };
  const shaded = (pic, m) => inLight(pic, sun(m / 60));
  const paint = (W, Hh) => {
    const p = lay(W, Hh),
      d = density(),
      key = [W, Hh, p.head, d].join();
    if (layers.key === key) return layers;
    const land = layers.land && layers.size === `${W},${Hh}` ? layers.land : null;
    layers = {
      key,
      p,
      size: `${W},${Hh}`,
      land: land || (pics && landscape(pics, W, Hh, p.slim ? 0.62 : 0.6, d)),
      far: layer(W, Hh, d, x => grass(x, blades.slice(0, blades.length / 2), W, p)),
      near: layer(W, Hh, d, x => grass(x, blades.slice(blades.length / 2), W, p)),
      heads: layer(W, Hh, d, x => heads(x, W, p)),
    };
    return layers;
  };
  // Grass comes up from the left to the right. Then a light wind moves it: the higher, the more
  const rise = (x, sheet, W, Hh, p, k, wind) => {
    if (k <= 0) return;
    const d = sheet.width / W;
    if (k >= 1) {
      x.save();
      x.transform(1, 0, -wind, 1, wind * p.base, 0);
      x.drawImage(sheet, 0, 0, W, Hh);
      x.restore();
      return;
    }
    const n = 120,
      foot = p.base + 6;
    for (let i = 0; i < n; i++) {
      const s = clamp(k * 2.1 - (i / n) * 1.1, 0, 1),
        up = 1 - (1 - s) ** 3,
        a = Math.round((i / n) * W * d) / d,
        w = Math.round(((i + 1) / n) * W * d) / d - a;
      if (up > 0) x.drawImage(sheet, a * d, 0, w * d, foot * d, a, foot * (1 - up), w, foot * up);
    }
  };

  // ---------- the picture
  const draw = (x, W, Hh, t) => {
    const { p, land, far, near, heads: ears } = paint(W, Hh),
      still = calm(),
      wind = still ? 0 : Math.sin(t * 0.9) * 0.009 + Math.sin(t * 2.3) * 0.004,
      dim = 1 - 0.8 * grow.others;
    x.clearRect(0, 0, W, Hh);
    if (land) x.drawImage(land, 0, 0, W, Hh);
    // moonlight marks the hours in which owls fly
    x.globalCompositeOperation = 'lighter';
    for (const [a, b] of OWLS) {
      const l = at(a, W),
        w = at(b - a, W),
        soft = w * 0.5,
        c = x.createLinearGradient(l - soft, 0, l + w + soft, 0);
      for (let i = 0; i <= 8; i++)
        c.addColorStop(i / 8, `rgba(150,184,255,${(0.2 * Math.sin((i / 8) * Math.PI) ** 1.5).toFixed(3)})`);
      x.fillStyle = c;
      x.fillRect(l - soft, 0, w + soft * 2, p.base);
    }
    x.globalCompositeOperation = 'source-over';
    x.globalAlpha = dim;
    rise(x, far, W, Hh, p, grow.photos, wind);
    x.globalAlpha = dim;
    rise(x, near, W, Hh, p, grow.photos, wind * 1.35);
    rise(x, ears, W, Hh, p, grow.visits, wind * 1.35);
    x.globalAlpha = 1;
    if (beasts.vole && grow.others < 1) {
      const w = p.slim ? 36 : 62,
        h = (w * beasts.vole.naturalHeight) / beasts.vole.naturalWidth;
      for (const q of voles) {
        const up = clamp(Math.max(grow.photos, grow.visits) * 2.1 - (q.m / DAY) * 1.1, 0, 1) * (1 - grow.others),
          nod = still ? 0 : Math.max(0, Math.sin(t * 5 + q.at)) * 0.7;
        if (!up) continue;
        x.save();
        x.globalAlpha = up;
        x.translate(at(q.m, W), p.base + 7 + (1 - up) * h);
        if (q.flip) x.scale(-1, 1);
        x.rotate(nod * 0.02);
        x.drawImage((q.pic ||= shaded(beasts.vole, q.m)), -w / 2, -h, w, h);
        x.restore();
      }
    }
    // the ground, with the hours on it
    const soil = x.createLinearGradient(0, p.base - 4, 0, Hh);
    soil.addColorStop(0, 'rgba(9,13,11,0)');
    soil.addColorStop(0.3, 'rgba(9,13,11,.82)');
    soil.addColorStop(1, 'rgba(9,13,11,.95)');
    x.fillStyle = soil;
    x.fillRect(0, p.base - 4, W, Hh - p.base + 4);
    if (hour >= 0) {
      const c = x.createLinearGradient(0, 0, 0, p.base);
      c.addColorStop(0, 'rgba(255,255,255,.02)');
      c.addColorStop(1, 'rgba(255,255,255,.26)');
      x.fillStyle = c;
      x.fillRect(at(hour * 60, W), 0, W / 24, p.base + 4);
      x.fillStyle = '#ffd56b';
      x.fillRect(at(hour * 60, W), p.base + 3, W / 24, 3);
    }
    if (over >= 0) {
      x.fillStyle = 'rgba(255,255,255,.28)';
      x.fillRect(at(over, W), p.head, at(10, W), p.base - p.head + 4);
    }
    if (grow.others > 0) guests(x, W, p);
    owls(x, W, p, t);
    if (grow.others < 1) shares(x, W, p);
    axis(x, W, Hh, p);
    place();
  };
  const axis = (x, W, Hh, p) => {
    for (let h = 0; h <= 24; h++) {
      const long = h % (p.slim ? 6 : 3) === 0;
      x.fillStyle = `rgba(255,255,255,${long ? 0.75 : 0.35})`;
      x.fillRect(clamp(at(h * 60, W) - 0.5, 0, W - 1), p.base + 6, 1, long ? 7 : 4);
      if (!long) continue;
      words(x, h % 24 === 0 && p.slim ? '12 am' : upper(hourName(h)), clamp(at(h * 60, W), 6, W - 6), Hh - 7, {
        s: 15,
        a: h === 0 ? 'left' : h === 24 ? 'right' : 'center',
        c: '#e6eef0',
      });
    }
    for (const m of [RISE, SET]) {
      x.fillStyle = '#ffc25c';
      x.beginPath();
      x.arc(at(m, W), p.base + 6, p.slim ? 4 : 6, Math.PI, 0);
      x.fill();
    }
  };
  // how much of the day's photographs stands in the morning, at noon and in the evening
  const shares = (x, W, p) => {
    if (p.slim || hour >= 0 || grow[view] < 1) return;
    const list = view === 'visits' ? came : S.photos,
      what = view === 'visits' ? 'of visits' : 'of photos';
    for (const [a, b] of [
      [5, 9],
      [10, 16],
      [17, 21],
    ]) {
      const top = Math.max(...tall[view].slice(a * 60, b * 60)) * p.high[view],
        lift = a === 10 ? 46 : a === 17 && view === 'visits' ? 68 : 28, // the seed heads of the evening stand highest
        roof = a === 17 && W > 1200 ? 72 : p.head + 16, // on a wide window the evening lies beside the headline
        y = Math.max(roof, p.base - top - lift),
        mid = at((a + b) * 30, W) + (a === 17 ? -34 : a === 5 && W <= 1200 ? 14 : 0); // clear of the owls
      words(x, `${share(list, a, b)}% ${what}`, mid, y, { s: 19, w: 700, a: 'center', c: '#fff', halo: HALO });
      words(x, `${a === 5 ? '5 to 9 am' : a === 10 ? '10 am to 4 pm' : '5 to 9 pm'}`, mid, y + 18, {
        s: 15,
        a: 'center',
        c: '#e9f1f0',
        halo: HALO,
      });
    }
  };
  // ---------- the owls glide in before dawn and at dusk
  const owls = (x, W, p, t) => {
    const o = beasts.owl;
    if (!o) return;
    OWLS.forEach(([from, to, when], i) => {
      const w = p.slim ? 92 : 168,
        h = (w * o.naturalHeight) / o.naturalWidth,
        turn = calm() ? 0 : Math.sin(t * 0.32 + i * 2),
        mid = clamp(at((from + to) / 2, W), w * 0.42, W - w * 0.42),
        a = mid + turn * (p.slim ? 7 : 22) + (i ? (p.slim ? -2 : 12) : 0),
        // the left owl stays below the headline
        top = i && !p.slim ? 84 : p.head + 38,
        b = top + h / 2 + (calm() ? 0 : Math.sin(t * 0.7 + i) * 6);
      x.save();
      x.translate(a, b);
      x.rotate(turn * 0.05);
      x.scale(1, calm() ? 1 : 1 + 0.035 * Math.sin(t * 1.7 + i));
      x.drawImage((o['shade' + i] ||= shaded(o, i ? 1240 : 270)), -w / 2, -h / 2, w, h);
      x.restore();
      words(x, 'Owls on the move', mid, top - 16, { s: 15, w: 700, a: 'center', c: '#d3e1ff', halo: HALO });
      words(x, when, mid, top + 2, { s: 15, a: 'center', c: '#d3e1ff', halo: HALO });
    });
  };
  // ---------- the other visitors, each kind in its own row
  let marks = [];
  const guests = (x, W, p) => {
    const from = p.head + (p.slim ? 104 : 30),
      gap = (p.base - from) / ROWS.length;
    marks = [];
    const c = x.createLinearGradient(0, from - 24, 0, from + 30);
    c.addColorStop(0, 'rgba(8,14,20,0)');
    c.addColorStop(1, 'rgba(8,14,20,.46)');
    x.globalAlpha = grow.others;
    x.fillStyle = c;
    x.fillRect(0, from - 24, W, p.base - from + 30);
    x.globalAlpha = 1;
    ROWS.forEach(([kind, name, , file], i) => {
      const y = from + gap * (i + 0.84),
        pic = beasts[file],
        list = S.others.filter(q => q[0] === kind).sort((a, b) => a[1] - b[1]),
        k = clamp(grow.others * 1.8 - i * 0.16, 0, 1),
        h = p.slim ? (kind === 'gray fox' ? 32 : 27) : Math.min(gap * (kind === 'gray fox' ? 0.86 : 0.7), 46),
        w = pic ? (h * pic.naturalWidth) / pic.naturalHeight : 0;
      if (!k) return;
      x.globalAlpha = k;
      x.fillStyle = 'rgba(255,255,255,.35)';
      x.fillRect(0, y, W, 1);
      const r = p.slim ? 3.5 : 4.5,
        dots = apart(
          list.map(q => at(q[1], W)),
          2 * r + 1,
          W,
        );
      let last = -1e9; // visits close to each other share one picture of the animal
      list.forEach(([, m, n], j) => {
        const a = dots[j];
        marks.push({ kind, m, n, a, y, size: Math.max(12, h * 0.6) });
        if (pic && a - last > w * 0.7) {
          x.drawImage(pic, clamp(a - w / 2, 0, W - w), y - h + 2, w, h);
          last = a;
        }
      });
      list.forEach(([, m], j) => {
        x.fillStyle = hour >= 0 && Math.floor(m / 60) === hour ? '#ffd56b' : '#fff';
        x.strokeStyle = 'rgba(6,10,16,.8)';
        x.lineWidth = 2;
        x.beginPath();
        x.arc(dots[j], y + 1, r, 0, 7);
        x.stroke();
        x.fill();
      });
      // the name stands in the middle of the day, where no animal of the night is in its way, and on a phone above them all
      const noon = kind === 'weasel' && !p.slim ? 13.2 : 12;
      words(x, `${name}, ${many(list.length, 'visit')}`, at(noon * 60, W), y - (p.slim ? 35 : gap * 0.2), {
        s: p.slim ? 15 : 17,
        a: 'center',
        c: '#fff',
        halo: HALO,
      });
      x.globalAlpha = 1;
    });
  };

  A.room(420);
  A.tall(560);
  A.pane(h => {
    g = canvas(h, draw, {
      'aria-label':
        'A mountain meadow from midnight to midnight. The grass stands tallest where cameras took the most photos of voles: from 5 to 9 am and from 5 to 9 pm.',
    });
    box = H('div', { class: 'ob-told op-photo' }, h);
    box.hidden = true;
  }, 'opener');
  Promise.all(
    [Object.entries(P.meadow), Object.entries(P.animals)].map(list =>
      Promise.all(list.map(async ([k, src]) => [k, await img(src)])).then(Object.fromEntries),
    ),
  ).then(([meadow, animals]) => {
    if (!open()) return;
    pics = meadow;
    beasts = animals;
    layers = {};
    g.redraw();
    run();
  });

  // ---------- the words over the picture
  const SAY = {
    photos: [
      'Voles have two rush hours a day, and so do owls',
      `Each blade of grass is one of ${fmt(total)} vole photos, standing at the time of day it was taken.`,
    ],
    visits: [
      `${fmt(S.visits.length)} visits tell the same story`,
      `Each stalk is one visit. Larger seed heads mean more photos: up to ${best[1]}, in a visit of ${Math.round(best[2] / 60)} minutes.`,
    ],
    others: [
      'A different crowd works the night',
      'After dark, the same cameras saw deer mice, skunks, and foxes. Weasels came by daylight.',
    ],
  };
  const watched = 'three Yosemite meadows, not named here to protect the owls, from May 28 to July 26, 2024',
    tagged = 'Owl hours: five tagged owls in 2022 (Pérez and others 2026).',
    NOTE = {
      photos: `Illustrated meadow. Motion-sensing cameras above baited wax blocks watched ${watched}. One camera took a third of the photos. ${tagged} Hourly counts are this project’s calculation.`,
      visits: `Illustrated meadow. Photos less than a minute apart count as one visit: this project’s calculation. Motion-sensing cameras above baited wax blocks watched ${watched}. ${tagged}`,
      others: `Illustrated animals. Each white dot is one visit: photos less than a minute apart. Motion-sensing cameras above baited wax blocks watched ${watched}. ${tagged}`,
    };
  const tell = () => {
    A.note(NOTE[view]);
    if (hour < 0) return A.read(...SAY[view]);
    const span = `${upper(hourName(hour))} to ${hourName(hour + 1)}`,
      guest = S.others.filter(q => Math.floor(q[1] / 60) === hour).map(q => q[0]);
    if (view !== 'others')
      return A.read(`${span}: ${many(photos[hour], 'photo')}, ${many(visits[hour], 'visit')}`, STORY[hour]);
    const kinds = ROWS.filter(q => guest.includes(q[0])).map(q =>
      many(guest.filter(k => k === q[0]).length, `visit by a ${q[2]}`, `visits by a ${q[2]}`),
    );
    A.read(`${span}: ${kinds.length ? kinds.join(', ') : 'no other visitors'}`, STORY[hour]);
  };
  // the grass moves as long as the picture is open. For readers who prefer less motion it only comes up and stands still
  let last = 0;
  const step = now => {
    if (!open()) return;
    const k = calm() ? 1 : Math.min(0.05, (now - last) / 1000);
    last = now;
    let busy = !calm();
    for (const v of ['photos', 'visits', 'others']) {
      const goal = v === view || (view === 'others' && v === 'photos') ? 1 : 0;
      if (grow[v] === goal) continue;
      grow[v] = goal > grow[v] ? Math.min(1, grow[v] + k * (v === 'others' ? 1 : 0.5)) : Math.max(0, grow[v] - k * 2.4);
      busy = true;
    }
    g.redraw();
    running = busy;
    if (busy) requestAnimationFrame(step);
  };
  const run = () => {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(step);
  };
  A.seg(
    [
      ['photos', 'Every photo'],
      ['visits', 'Every visit'],
      ['others', 'Other visitors'],
    ],
    view,
    v => {
      view = v;
      shut();
      tell();
      run();
    },
  );
  // ---------- one of the photographs itself, beside its blade of grass
  const shut = () => {
    box.hidden = true;
    look.textContent = 'See a real photo';
  };
  const place = () => {
    if (box.hidden) return;
    const p = lay(g.W, g.H),
      w = box.offsetWidth,
      h = box.offsetHeight;
    box.style.left = clamp(at(REAL, g.W) - w - 26, 8, Math.max(8, g.W - w - 8)) + 'px';
    box.style.top = clamp(p.head + 2, 8, Math.max(8, p.base - h + 8)) + 'px'; // between the headline and the hours
  };
  const look = A.btn('See a real photo', () => {
    if (!box.hidden) return shut();
    box.textContent = '';
    const i = H(
      'img',
      { src: P.photo, alt: 'A brown vole on a small mat in green meadow grass, gnawing a pink wax block' },
      box,
    );
    i.addEventListener('load', () => g.redraw());
    H('strong', {}, box, 'June 4, 2024, 4:32 pm');
    H('p', {}, box, 'A vole gnaws baited wax, seen from the camera on a stake above it.');
    H('span', {}, box, 'Photo: NPS / Jessica Blois');
    box.hidden = false;
    look.textContent = 'Close the photo';
    g.redraw();
  });
  A.slider({
    min: 0,
    max: 24,
    v: 0,
    label: 'Time of day',
    play: 1500,
    ticks: ['Whole day', ...Array.from({ length: 24 }, (_, h) => upper(hourName(h)))],
    on: v => {
      hour = v - 1;
      tell();
      g.redraw();
    },
  });
  A.legend([
    { c: '#a9cf5c', l: 'Photos of voles' },
    { c: '#a9c2ff', l: 'Hours when tagged owls moved most' },
    { c: '#ffc25c', l: 'Half suns: sunrise and sunset' },
  ]);
  A.table(
    ['Hour', 'Photos of voles', 'Visits by voles', 'Visits by other animals'],
    photos.map((n, h) => [
      `${upper(hourName(h))} to ${hourName(h + 1)}`,
      n,
      visits[h],
      S.others.filter(q => Math.floor(q[1] / 60) === h).length,
    ]),
    'the photos by hour',
  );
  tell();
  // ---------- what stands under the pointer
  g.cv.addEventListener('pointermove', e => {
    const [px, py] = g.pos(e),
      p = lay(g.W, g.H);
    if (view === 'others') {
      const q = marks.find(q => Math.abs(q.a - px) < q.size && py < q.y + 8 && py > q.y - q.size * 2.2);
      over = -1;
      return tip(q ? e : null, q && [upper(ROWS.find(k => k[0] === q.kind)[2]), clock(q.m), many(q.n, 'photo')]);
    }
    const m = clamp(Math.floor(((px / g.W) * DAY) / 10) * 10, 0, DAY - 10);
    if (py < p.head || py > p.base + 8) {
      over = -1;
      tip(null);
    } else {
      over = m;
      tip(e, [
        `${clock(m)} to ${clock(m + 10)}`,
        [fmt(during(S.photos, m, m + 10)), 'photos of voles'],
        [fmt(during(came, m, m + 10)), 'visits by voles'],
      ]);
    }
    if (calm()) g.redraw();
  });
  g.cv.addEventListener('pointerleave', () => {
    over = -1;
    tip(null);
    if (calm()) g.redraw();
  });
  run();
}
