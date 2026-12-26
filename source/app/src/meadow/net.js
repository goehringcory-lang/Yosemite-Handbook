// “What the net caught”: one dot for every insect and spider in 48 net samples from Yosemite's wetlands.
// The dots fly in a cloud, sort into kinds round a photograph of one of them, or gather into the 48 samples.
// d_meadow.json, net: groups, total (how many of each), families (the largest in each group), and samples:
// [f fen or m wet meadow, elevation in feet, day, how many kinds, how many animals of each group]
import { fmt } from '../chart.js';
import { LZ, img } from '../data.js';
import { alive, calm, canvas, clamp, headRoom, rng, words } from '../kit.js';
import { credit } from '../meet.js';
import { A } from '../tool.js';
import { HALO, haze, place } from './common.js';
import { NAMES, caught } from './life_text.js';

const COLOR = {
  leafhoppers: '#a6d84a',
  planthoppers: '#e0a552',
  aphids: '#ef8fa8',
  bugs: '#ff7a52',
  flies: '#79c4f2',
  spiders: '#f6ecd2',
  beetles: '#c09bf0',
  wasps: '#ffdc4a',
  others: '#9fb0a8',
};
const FAMILY = {
  Cicadellidae: 'leafhoppers',
  Delphacidae: 'delphacid planthoppers',
  Aphididae: 'aphids',
  Miridae: 'plant bugs',
  Nabidae: 'damsel bugs',
  Psyllidae: 'jumping plant lice',
  Lygaeidae: 'seed bugs',
  Scutelleridae: 'shield-backed bugs',
  Cercopidae: 'spittlebugs',
  Drosophilidae: 'vinegar flies',
  Muscidae: 'house flies and kin',
  Ephydridae: 'shore flies',
  Chloropidae: 'grass flies',
  Lonchopteridae: 'spear-winged flies',
  Sphaeroceridae: 'lesser dung flies',
  Araneidae: 'orbweavers',
  Thomisidae: 'crab spiders',
  Tetragnathidae: 'long-jawed spiders',
  Linyphiidae: 'sheetweb spiders',
  Theridiidae: 'cobweb spiders',
  Lycosidae: 'wolf spiders',
  Mordellidae: 'tumbling flower beetles',
  Anthicidae: 'antlike flower beetles',
  Latridiidae: 'minute scavenger beetles',
  Phalacridae: 'shining flower beetles',
  Staphylinidae: 'rove beetles',
  Chrysomelidae: 'leaf beetles',
  Braconidae: 'braconid wasps',
  Ichneumonidae: 'ichneumon wasps',
  Pteromalidae: 'pteromalid wasps',
  Formicidae: 'ants',
  Diapriidae: 'diapriid wasps',
  Tenthredinidae: 'sawflies',
  Lepidoptera: 'butterflies and moths',
  Orthoptera: 'grasshoppers',
  Sarcoptiformes: 'mites',
  Trichoptera: 'caddisflies',
  Neuroptera: 'green lacewings',
  Thysanoptera: 'thrips',
};
const DAY = d =>
  new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
const yearDay = d => (Date.parse(d + 'T12:00:00Z') - Date.parse(d.slice(0, 4) + '-01-01T12:00:00Z')) / 864e5 + 1;

// on a phone: which kinds share a row
const ROWS = [
  ['leafhoppers', 'planthoppers'],
  ['flies', 'spiders', 'aphids'],
  ['beetles', 'wasps', 'bugs', 'others'],
];
const SHORT = { wasps: 'Wasps, ants', bugs: 'Other bugs', others: 'The rest' };
// a long name takes two lines
const split = t => {
  const gaps = [...t.matchAll(/ /g)]
    .map(m => m.index)
    .sort((a, b) => Math.abs(a - t.length / 2) - Math.abs(b - t.length / 2));
  return t.length < 13 || !gaps.length ? [t] : [t.slice(0, gaps[0]), t.slice(gaps[0] + 1)];
};

let look = 'kind';

export function net() {
  const here = alive(),
    { net: N } = LZ('meadow'),
    P = LZ('meadowpics'),
    all = caught({ net: N }),
    G = N.groups,
    art = {},
    by = k => credit(P.bugphotos[k], '', true); // who took the photograph of a kind
  // ---------- the animals: which group and which sample each one belongs to
  const group = new Uint8Array(all),
    sample = new Uint8Array(all),
    ax = new Float32Array(all), // where each dot is, where it comes from, and where it goes
    ay = new Float32Array(all),
    fx = new Float32Array(all),
    fy = new Float32Array(all),
    tx = new Float32Array(all),
    ty = new Float32Array(all),
    late = new Float32Array(all),
    r = rng(77);
  {
    let i = 0;
    G.forEach((_, k) =>
      N.samples.forEach((q, s) => {
        for (let n = 0; n < q[4][k]; n++, i++) ((group[i] = k), (sample[i] = s), (late[i] = r()));
      }),
    );
  }
  let g,
    size = 1.4, // of a dot
    circles = [], // [x, y, radius, inner radius, index] of what the dots gather round
    chosen = -1,
    t0 = 0,
    raf = 0,
    sized = '';
  A.tall(600);
  A.room(440);
  A.pane(host => {
    g = canvas(host, paint, {});
  }, 'meadow');
  const seg = A.seg(
    [
      ['cloud', 'The whole catch'],
      ['kind', 'By kind'],
      ['net', 'By sample'],
    ],
    look,
    v => {
      look = v;
      chosen = -1;
      go();
    },
  );
  A.on(() => cancelAnimationFrame(raf));
  g.cv.style.cursor = 'pointer';
  g.cv.addEventListener('click', e => {
    const [px, py] = g.pos(e),
      i = circles.findIndex(c => Math.hypot(px - c[0], py - c[1]) < Math.max(c[2] + 4, 18));
    if (i < 0) return;
    chosen = chosen === i ? -1 : i;
    write();
    g.redraw();
  });
  const load = (k, src) =>
    img(src).then(i => {
      art[k] = i;
      if (here()) g.redraw();
    });
  load('back', P.dry);
  Object.entries(P.bugphotos).forEach(([k, q]) => load(k, q.u));

  // ---------- where the dots go
  // circles that do not touch: each one is pushed out of the others and back into the frame
  function settle(C, W, top, foot, gap) {
    for (let n = 0; n < 420; n++) {
      const soft = n < 300 ? 0.5 : 1;
      for (let i = 0; i < C.length; i++)
        for (let j = i + 1; j < C.length; j++) {
          const a = C[i],
            b = C[j],
            dx = b.x - a.x || 0.01,
            dy = b.y - a.y || 0.01,
            d = Math.hypot(dx, dy),
            over = a.r + b.r + gap - d;
          if (over <= 0) continue;
          const wa = b.r / (a.r + b.r),
            k = (over * soft) / d;
          a.x -= dx * k * wa;
          a.y -= dy * k * wa;
          b.x += dx * k * (1 - wa);
          b.y += dy * k * (1 - wa);
        }
      C.forEach(c => {
        if (n < 300) ((c.x += (c.x0 - c.x) * 0.03), (c.y += (c.y0 - c.y) * 0.012));
        c.x = clamp(c.x, c.r + 8, W - c.r - 8);
        c.y = clamp(c.y, top + c.r, foot - c.r);
      });
    }
    return C;
  }
  // The dots lie in rings like the seeds of a sunflower, from the inner radius outward. cell: how much room each one gets
  const seeds = (n, inner, cell) => Math.sqrt((n * cell) / Math.PI + inner * inner);
  // The kinds stand in a row from the largest to the smallest, on a phone in three rows, all with their names on one line
  function parade(W, h, top, small) {
    const rows = small ? ROWS : [ROWS.flat().sort((a, b) => N.total[G.indexOf(b)] - N.total[G.indexOf(a)])],
      under = small ? 37 : 60, // for the name and the number
      gap = small ? 10 : 14,
      C = [];
    let cell = 40;
    const ring = k => {
        const n = N.total[G.indexOf(k)],
          inner = clamp(Math.sqrt((n * cell) / Math.PI) * 0.62, small ? 15 : 21, 200);
        return { n, inner, r: Math.max(inner + 4, seeds(n, inner, cell)) };
      },
      slot = (k, q) =>
        Math.max(
          q.r * 2,
          small ? (SHORT[k] || NAMES[k]).length * 7.4 : 6.1 * Math.max(...split(NAMES[k]).map(t => t.length)) + 15,
        ),
      fits = () =>
        rows.every(R => R.reduce((a, k) => a + slot(k, ring(k)) + gap, gap) <= W) &&
        rows.reduce((a, R) => a + Math.max(...R.map(k => ring(k).r)) * 2 + under + (small ? 4 : 0), 0) <= h - top - 4;
    while (!fits() && cell > 0.6) cell *= 0.97;
    let y = small ? top : h - 4 - Math.max(...rows[0].map(k => ring(k).r)) * 2 - under;
    rows.forEach(R => {
      const tall = Math.max(...R.map(k => ring(k).r)) * 2,
        long = R.reduce((a, k) => a + slot(k, ring(k)), 0),
        free = (W - long) / (R.length + 1);
      let x = free;
      R.forEach(k => {
        const q = ring(k),
          wide = slot(k, q);
        C[G.indexOf(k)] = { ...q, x: x + wide / 2, y: y + tall - q.r, foot: y + tall };
        x += wide + free;
      });
      y += tall + under + (small ? 4 : 0);
    });
    return { C, cell };
  }
  // The samples lie from left to right by their day of the year, as close to it as their size allows
  function samples(W, h, top, small) {
    const many = N.samples.map(q => q[4].reduce((a, b) => a + b)),
      days = N.samples.map(q => yearDay(q[2])),
      first = Math.min(...days),
      last = Math.max(...days);
    let cell = ((W - 16) * (h - top - 8) * 0.4) / all,
      C;
    for (let tries = 0; tries < 12; tries++) {
      C = many.map((n, i) => {
        const x0 = 40 + ((days[i] - first) / (last - first)) * (W - 80),
          y0 = top + (h - top - 26) * (0.5 + 0.34 * Math.sin(i * 2.4));
        // the empty sample needs room for its word
        return { x: x0, y: y0, x0, y0, r: n ? Math.max(4, seeds(n, 0, cell)) : 24, inner: 0, n };
      });
      settle(C, W, top, h - 26, small ? 1.5 : 4);
      if (!C.some((a, i) => C.some((b, j) => j > i && Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r - 2))) break;
      cell *= 0.88;
    }
    return { C, cell };
  }
  function plan(W, h) {
    const top = Math.min(headRoom() + 4, h * 0.34),
      small = W < 620;
    circles = [];
    if (look === 'cloud') {
      for (let i = 0; i < all; i++) {
        // a cloud that is thickest over the plants
        const u = r() * W,
          v = (r() + r() + r()) / 3;
        tx[i] = u;
        ty[i] = top * 0.6 + (h - top * 0.6) * (0.1 + 0.95 * v);
      }
      size = small ? 1.1 : 1.5;
      return;
    }
    const kinds = look === 'kind',
      { C, cell } = kinds ? parade(W, h, top, small) : samples(W, h, top, small);
    size = clamp(Math.sqrt(cell) * 0.4, 0.55, 1.9);
    circles = C.map((c, i) => [c.x, c.y, c.r, c.inner, i]);
    const put = new Uint32Array(C.length);
    for (let i = 0; i < all; i++) {
      const k = kinds ? group[i] : sample[i],
        c = C[k],
        n = put[k]++,
        q = Math.sqrt(((n + 0.5) * cell) / Math.PI + c.inner * c.inner),
        a = n * 2.399963;
      tx[i] = c.x + q * Math.cos(a);
      ty[i] = c.y + q * Math.sin(a);
    }
  }
  function go() {
    if (!g.W) return;
    fx.set(ax);
    fy.set(ay);
    write(); // first, because the dots leave room for the headline
    plan(g.W, g.H);
    sized = g.W + ' ' + g.H;
    t0 = performance.now();
    if (calm()) {
      // no flight: every dot is where it belongs at once
      ax.set(tx);
      ay.set(ty);
      t0 -= 1e5;
    }
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(tick);
  }
  const LONG = 1700;
  function tick(now) {
    g.redraw();
    if (now - t0 < LONG + 900 || (look === 'cloud' && !calm())) raf = requestAnimationFrame(tick);
  }

  // ---------- drawing
  function paint(x, W, h) {
    if (!W) return;
    if (sized !== W + ' ' + h) {
      // the first time the dots start as a cloud
      const first = !sized;
      if (first) for (let i = 0; i < all; i++) ((ax[i] = r() * W), (ay[i] = h * (0.25 + 0.75 * r())));
      sized = W + ' ' + h;
      requestAnimationFrame(() => here() && go());
      if (!first) return;
    }
    backdrop(x, W, h);
    const t = performance.now() - t0,
      moving = t < LONG + 900,
      s = size;
    if (look !== 'cloud') photos(x, W, h);
    let color = -1;
    for (let i = 0; i < all; i++) {
      if (moving) {
        const u = clamp((t - late[i] * 850) / LONG, 0, 1),
          e = u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2,
          bow = Math.sin(e * Math.PI) * 26 * (late[i] - 0.5);
        ax[i] = fx[i] + (tx[i] - fx[i]) * e + bow;
        ay[i] = fy[i] + (ty[i] - fy[i]) * e - Math.abs(bow) * 0.7;
      }
      if (group[i] !== color) {
        color = group[i];
        x.fillStyle = COLOR[G[color]];
      }
      let px = ax[i],
        py = ay[i];
      if (look === 'cloud' && !calm()) {
        const w = t / 1000;
        px += Math.sin(w * (0.7 + late[i]) + i) * 9 + Math.sin(w * 2.7 + i * 1.7) * 3;
        py += Math.cos(w * (0.9 + late[i] * 0.8) + i * 2.1) * 7 + Math.sin(w * 3.1 + i) * 2;
      }
      if (chosen >= 0 && (look === 'kind' ? group[i] : sample[i]) !== chosen) x.globalAlpha = 0.25;
      else x.globalAlpha = 1;
      x.fillRect(px - s, py - s, s * 2, s * 2);
    }
    x.globalAlpha = 1;
    if (look === 'net') {
      season(x, W, h);
    }
    if (look !== 'cloud') names(x, W, h, clamp((t - LONG * 0.8) / 500, 0, 1));
  }
  // behind the cloud the evening meadow is sharp, behind the sorted dots it is out of focus and dark
  let back = null,
    sharp = look === 'cloud' ? 1 : 0;
  function backdrop(x, W, h) {
    if (!art.back) {
      x.fillStyle = '#10180f';
      x.fillRect(0, 0, W, h);
      return;
    }
    if (!back || back.width !== Math.ceil(W) || back.height !== Math.ceil(h)) back = haze(art.back, W, h, 0.7);
    const to = look === 'cloud' ? 1 : 0;
    sharp = calm() || Math.abs(to - sharp) < 0.03 ? to : sharp + (to - sharp) * 0.06;
    x.drawImage(back, 0, 0, W, h);
    if (!sharp) return;
    const pw = art.back.naturalWidth,
      part = art.back.naturalHeight * 0.565,
      s = Math.max(W / pw, h / part);
    x.globalAlpha = sharp;
    x.drawImage(art.back, (pw - W / s) / 2, part - h / s, W / s, h / s, 0, 0, W, h);
    x.fillStyle = 'rgba(8, 14, 11, 0.38)';
    x.fillRect(0, 0, W, h);
    x.globalAlpha = 1;
  }
  // in the middle of each kind: one of them
  function photos(x) {
    if (look !== 'kind') return;
    circles.forEach(([cx, cy, , inner, i]) => {
      const p = art[G[i]];
      if (!p) return;
      const q = inner - 3;
      x.save();
      x.globalAlpha = chosen >= 0 && chosen !== i ? 0.45 : 1;
      x.beginPath();
      x.arc(cx, cy, q, 0, 7);
      x.clip();
      x.drawImage(p, cx - q, cy - q, q * 2, q * 2);
      x.restore();
    });
  }
  function names(x, W, h, alpha) {
    if (alpha <= 0) return;
    x.globalAlpha = alpha;
    const small = W < 620;
    if (look === 'kind')
      circles.forEach(([cx, cy, rr, , i]) => {
        const o = { a: 'center', halo: HALO, c: '#fff' };
        x.globalAlpha = alpha * (chosen >= 0 && chosen !== i ? 0.45 : 1);
        const lines = small ? [SHORT[G[i]] || NAMES[G[i]]] : split(NAMES[G[i]]),
          s = small ? 15 : 18;
        words(x, fmt(N.total[i]), cx, cy + rr + s, { ...o, s, w: 650, c: COLOR[G[i]] });
        lines.forEach((t, n) => words(x, t, cx, cy + rr + s * (2.05 + n * 1.08), { ...o, s, w: 650 }));
      });
    else {
      const most = N.samples.reduce((a, q, i) => (circles[i][2] > circles[a][2] ? i : a), 0),
        none = N.samples.findIndex(q => !q[3]);
      x.strokeStyle = '#fff';
      x.lineWidth = 1.5;
      const e = circles[none];
      x.beginPath();
      x.arc(e[0], e[1], 7, 0, 7);
      x.stroke();
      const say = (i, t, a, dy) =>
        words(x, t, circles[i][0], circles[i][1] + dy, { a, s: small ? 15 : 17, w: 650, halo: HALO, c: '#fff' });
      if (chosen < 0) {
        say(most, fmt(N.samples[most][4].reduce((a, b) => a + b)), 'center', 6);
        say(none, 'none', 'center', -12);
      } else {
        const c = circles[chosen];
        x.beginPath();
        x.arc(c[0], c[1], c[2] + 5, 0, 7);
        x.stroke();
      }
    }
    x.globalAlpha = 1;
  }
  // the months under the 48 samples
  function season(x, W, h) {
    const days = N.samples.map(q => yearDay(q[2])),
      a = Math.min(...days),
      b = Math.max(...days);
    [
      ['June', 152],
      ['July', 182],
      ['August', 213],
      ['September', 244],
      ['', 274],
    ].forEach(([m, d], i, L) => {
      const at = v => 40 + ((v - a) / (b - a)) * (W - 80),
        l = Math.max(at(d), 4);
      if (!m) return;
      const to = Math.min(at(L[i + 1][1]), W - 4);
      x.fillStyle = 'rgba(255,255,255,0.35)';
      x.fillRect(l + 2, h - 22, to - l - 4, 1.5);
      words(x, m, (l + to) / 2, h - 5, { a: 'center', s: 15, c: '#fff', halo: HALO });
    });
  }

  // ---------- the words
  const share = n => {
    const p = (n / all) * 100;
    return p < 1 ? 'less than 1%' : `${Math.round(p)}%`;
  };
  function write() {
    if (look === 'kind' && chosen >= 0) {
      const k = G[chosen],
        n = N.total[chosen],
        f = N.families[k].slice(0, 4);
      A.read(
        `${NAMES[k]}: ${fmt(n)}, ${share(n)} of the catch`,
        f.length > 1 ? `Most common: ${f.map(q => `${FAMILY[q[0]]} (${fmt(q[1])})`).join(', ')}.` : SAY[k] || '',
      );
    } else if (look === 'net' && chosen >= 0) {
      const [t, ft, d, kinds, by] = N.samples[chosen],
        n = by.reduce((a, b) => a + b),
        top = by.indexOf(Math.max(...by));
      A.read(
        n ? `${fmt(n)} animals of ${kinds} kinds in one sample` : 'Nothing at all in one sample',
        `${place(t, ft)}, ${DAY(d)}.${n ? ` Mostly ${NAMES[G[top]].toLowerCase()}.` : ''}`,
      );
    } else if (look === 'net')
      A.read(
        'The same net, 48 times: from none to 3,676',
        'Each cluster is one sample, placed by its day of the year. Half of the samples held between 111 and 365 animals.',
      );
    else if (look === 'kind')
      A.read(`${fmt(all)} small animals, sorted by kind`, 'Every dot is one animal. Select a cluster for more.');
    else
      A.read(
        `${fmt(all)} insects and spiders from ${N.samples.length} net samples`,
        'Every dot is one animal that a crew caught and a specialist named.',
      );
    A.note(
      look === 'net'
        ? 'Dots have the colors of their kind. Weather, season, and place differ from sample to sample.'
        : look === 'cloud'
          ? 'Net samples from 16 Yosemite wetlands, 2015 to 2020.'
          : chosen >= 0
            ? `${by(G[chosen])}. It shows an animal of the same kind, not one from the samples.`
            : 'Samples from 16 Yosemite wetlands, 2015 to 2020. The photos show animals of the same kinds, not those in the nets. The table names the photographers.',
    );
    A.legend(look === 'kind' ? [] : G.map(k => ({ c: COLOR[k], l: NAMES[k] })));
    A.table(
      ['Kind', 'Animals', 'Most common families', 'Photograph'],
      G.map((k, i) => [
        NAMES[k],
        N.total[i],
        N.families[k].map(q => `${FAMILY[q[0]]} ${fmt(q[1])}`).join(', '),
        by(k).replace('Photo: ', ''),
      ]),
      'the counts',
    );
    g.cv.setAttribute(
      'aria-label',
      `${fmt(all)} dots, one for each animal. ${G.map((k, i) => `${NAMES[k]} ${fmt(N.total[i])}`).join(', ')}.`,
    );
  }
  const SAY = {
    leafhoppers: 'They pierce leaves and drink the sap. Their long hind legs carry a comb of spines.',
    planthoppers: 'Close relatives of leafhoppers. A spur on the hind leg gives them away.',
    aphids: 'Soft-bodied sap drinkers that live in crowds on stems.',
  };
  write();
}
