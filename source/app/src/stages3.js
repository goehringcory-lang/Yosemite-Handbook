// Scenes for the two newest pages: "Reptiles and insects" and "Climbing".
import { H, S, frame, mark, rowName, fmt } from './chart.js';
import { LZ } from './data.js';
import { canvas, css, dark, disc, words, MO, MONTH } from './kit.js';
import { A, para } from './tool.js';
import { bars } from './stages.js';
import { strip } from './meet.js';

// ---------- small animals: a photograph and one fact for each
const KINDS = [
  ['r', 'Reptiles', s => /Sceloporus|Crotalus|Plestiodon|Thamnophis|Elgaria|Aspidoscelis|Pituophis|Charina/.test(s.s)],
  ['a', 'Newts and frogs', s => /Taricha|Pseudacris|Lithobates/.test(s.s)],
  [
    'b',
    'Butterflies and moths',
    s =>
      /Adelpha|Nymphalis|Papilio|Parnassius|Celastrina|Agriades|Argynnis|Euphydryas|Lycaena|Danaus|Limenitis|Vanessa|Hyles|Lophocampa/.test(
        s.s,
      ),
  ],
  [
    'i',
    'Beetles, bees and others',
    s =>
      /Hippodamia|Chrysochus|Trichodes|Chalcophora|Monochamus|Bombus|Xylocopa|Camponotus|Aquarius|Libellula|Sympetrum|Trimerotropis|Uroctonus|Phidippus/.test(
        s.s,
      ),
  ],
];
const inKind = k => LZ('sp').sp.filter(s => (s.g === 'h' || s.g === 'i') && KINDS.find(q => q[0] === k)[2](s));
const licence = s => (s.l === 'CC0' ? 'public domain' : s.l.replace('-', ' ') + ' 4.0');
let kind = 'r';
const kindSwitch = draw =>
  A.seg(
    KINDS.map(q => [q[0], q[1]]),
    kind,
    v => {
      kind = v;
      draw();
    },
  );
function meetSmall() {
  let host;
  const draw = () => {
    const L = inKind(kind);
    host.textContent = '';
    const d = H('div', { class: 'duo' }, host),
      v = H('div', { class: 'v spv' }, d),
      t = H('div', { class: 't', 'aria-live': 'polite' }, d),
      row = H('div', { class: 'gth' }, host);
    const set = i => {
      const s = L[i];
      v.textContent = t.textContent = '';
      H('img', { src: s.p, alt: '', 'aria-hidden': 'true', class: 'sp-bg' }, v);
      H('img', { src: s.p, alt: s.n, class: 'sp-im' }, v);
      H('small', { class: 'mt-cr' }, v, `Photo: ${s.by} (${licence(s)})`);
      H('h3', {}, t, s.n);
      para(t, s.s, 'sci');
      para(t, s.t);
      strip(H('div', { class: 'mt-s one' }, t), s);
      [...row.children].forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    };
    L.forEach((s, i) => {
      const b = H('button', { type: 'button', 'aria-label': s.n, title: s.n }, row);
      H('img', { src: s.p, alt: '' }, b);
      b.addEventListener('click', () => set(i));
    });
    set(0);
  };
  kindSwitch(() => draw());
  A.pane(h => {
    host = h;
    draw();
  }, 'kindsp');
  A.note(
    'Pictures and records are shared by people on iNaturalist. They show when people look, and not how many animals there are.',
  );
}

// ---------- the months in which people photograph each one
function whenSmall() {
  kindSwitch(() => {
    A.redraw();
    table();
  });
  const rows = () =>
    inKind(kind)
      .map(s => ({ s, max: Math.max(...s.m) }))
      .sort((a, b) => a.s.m.indexOf(a.max) - b.s.m.indexOf(b.max) || b.s.c - a.s.c);
  const table = () =>
    A.table(
      ['Animal', ...MO],
      rows().map(({ s }) => [s.n, ...s.m]),
    );
  A.tall(560);
  A.chart(h => {
    const L = rows(),
      narrow = h.clientWidth < 620,
      left = narrow ? 128 : 220,
      f = frame(h, { x: [0, 12], y: [0, L.length], noX: true, noY: true, m: { l: left, r: 6, t: 26, b: 4 } }),
      cw = f.X(1) - f.X(0),
      rh = Math.min(40, (f.H - f.m.t - f.m.b) / L.length);
    MO.forEach((m, i) =>
      S('text', { x: f.X(i + 0.5), y: f.m.t - 9, 'text-anchor': 'middle' }, f.g, cw > 34 ? m : m[0]),
    );
    L.forEach(({ s, max }, r) => {
      const y = f.m.t + r * rh;
      rowName(f.g, left - 10, y + rh / 2, s.n);
      s.m.forEach((n, i) => {
        const c = S(
          'rect',
          {
            x: f.X(i) + 1,
            y: y + 1,
            width: cw - 2,
            height: rh - 2,
            rx: 4,
            fill: n ? `color-mix(in srgb,var(--c4) ${Math.round(12 + 88 * (n / max))}%,var(--panel))` : 'var(--soft)',
          },
          f.g,
        );
        mark(c, [`${s.n}, ${MONTH[i]}`, `${n} of ${fmt(s.c)} photographs`]);
      });
    });
  });
  A.read('When to look', 'The darkest month is the one with the most photographs.');
  A.note('Each row is shaded against its own best month. From photographs that people shared on iNaturalist.');
  table();
}

// ---------- how many kinds of each group live here
const GROUPS = [
  ['Flowering plants', 1500, 'about 1,500', 'plant'],
  ['Lichens', 500, 'probably over 500', 'plant'],
  ['Birds', 262, '262', 'animal'],
  ['Butterflies', 100, '100, on the count since 2011', 'small'],
  ['Mammals', 90, 'about 90', 'animal'],
  ['Trees', 35, '35', 'plant'],
  ['Reptiles', 22, '22', 'small'],
  ['Amphibians', 12, '12', 'small'],
  ['Native fish', 6, '6', 'animal'],
];
function kinds() {
  const color = { plant: 'var(--c4)', animal: 'var(--c1)', small: 'var(--c2)' };
  A.chart(h => {
    const narrow = h.clientWidth < 620;
    bars(
      h,
      GROUPS.map(([n, v, l, k]) => [
        n,
        v,
        color[k],
        [n, l + ' kinds'],
        narrow ? l.split(', ')[0].replace('probably ', '') : l,
      ]),
      { max: 1500, l: narrow ? 118 : 150, r: narrow ? 96 : 120 },
    );
  });
  A.read('Insects are not on this chart', 'Nobody has counted all the kinds that live in the park.');
  A.legend([
    { c: color.small, l: 'Small animals on this page' },
    { c: color.animal, l: 'Other animals' },
    { c: color.plant, l: 'Plants and lichens' },
  ]);
  A.note(
    'Numbers from National Park Service pages. California has about 30,000 kinds of insects, spiders and their relatives.',
  );
  A.table(
    ['Group', 'Kinds'],
    GROUPS.map(g => [g[0], g[2]]),
  );
}

// ---------- six climbs of the Nose on El Capitan, side by side
const WALL = 2900; // feet
const TEAMS = [
  { y: 1958, h: 45 * 24, t: '45 days', who: 'Warren Harding, Wayne Merry and George Whitmore' },
  { y: 1960, h: 7 * 24, t: '7 days', who: 'Royal Robbins, Joe Fitschen, Chuck Pratt and Tom Frost' },
  { y: 1975, h: 17.75, t: '17 h 45 min', who: 'Jim Bridwell, John Long and Billy Westbay' },
  { y: 1992, h: 4 + 22 / 60, t: '4 h 22 min', who: 'Peter Croft and Hans Florine' },
  { y: 2002, h: 2 + 48 / 60 + 55 / 3600, t: '2 h 48 min', who: 'Hans Florine and Yuji Hirayama' },
  { y: 2018, h: 1 + 58 / 60 + 7 / 3600, t: '1 h 58 min', who: 'Alex Honnold and Tommy Caldwell' },
];
const person = (x, a, b, s, c) => {
  // seen from behind, one arm up
  x.strokeStyle = c;
  x.lineWidth = s * 0.17;
  x.lineCap = 'round';
  const limb = (...p) => {
    x.beginPath();
    p.forEach(([u, v], i) => (i ? x.lineTo(a + u * s, b + v * s) : x.moveTo(a + u * s, b + v * s)));
    x.stroke();
  };
  limb([-0.05, -0.5], [-0.3, -0.75], [-0.22, -1.1]);
  limb([0.05, -0.5], [0.34, -0.42], [0.42, -0.72]);
  limb([-0.05, 0], [-0.32, 0.22], [-0.2, 0.58]);
  limb([0.05, 0], [0.32, 0.1], [0.3, 0.46]);
  x.lineWidth = s * 0.34;
  limb([0, -0.45], [0, -0.02]);
  disc(x, a, b - s * 0.78, s * 0.19, '#d9552b');
};
const cracks = (x, W, top, base) => {
  // a few fixed lines, so that the wall reads as rock
  let k = 7;
  const r = () => ((k = (k * 16807) % 2147483647) - 1) / 2147483646;
  x.strokeStyle = dark() ? 'rgba(0,0,0,.32)' : 'rgba(80,72,60,.26)';
  for (let i = 0; i < 26; i++) {
    let a = r() * W,
      b = top + r() * (base - top) * 0.8;
    x.lineWidth = 1 + r() * 1.6;
    x.beginPath();
    x.moveTo(a, b);
    for (let j = 0; j < 5; j++) x.lineTo((a += (r() - 0.5) * 26), (b += 14 + r() * 34));
    x.stroke();
  }
};
let scale = 'day';
function race() {
  let at = 0,
    g;
  const draw = (x, W, Hh) => {
    const night = dark(),
      pad = W < 560 ? 6 : 26,
      base = Hh - (W < 560 ? 74 : 86),
      top = 96,
      lane = (W - pad * 2) / TEAMS.length,
      Y = v => base - (base - top) * v;
    let s = x.createLinearGradient(0, 0, 0, base);
    s.addColorStop(0, night ? '#142535' : '#a9cbe2');
    s.addColorStop(1, night ? '#24384a' : '#e3eef2');
    x.fillStyle = s;
    x.fillRect(0, 0, W, Hh);
    s = x.createLinearGradient(0, top, 0, base);
    s.addColorStop(0, night ? '#777066' : '#e0d8ca');
    s.addColorStop(1, night ? '#4f4a43' : '#b9ae9b');
    x.fillStyle = s;
    x.beginPath();
    x.moveTo(0, base);
    x.lineTo(0, top + 16);
    [0.08, 0.2, 0.36, 0.5, 0.68, 0.84, 1].forEach((k, i) => x.lineTo(W * k, top - 6 + [6, -2, 4, -4, 0, 6, 14][i]));
    x.lineTo(W, base);
    x.fill();
    cracks(x, W, top, base);
    x.fillStyle = night ? '#1d3326' : '#51774f';
    x.fillRect(0, base, W, 7);
    TEAMS.forEach((q, i) => {
      const a = pad + lane * (i + 0.5),
        v = Math.min(1, at / q.h),
        done = v >= 1;
      x.setLineDash([5, 6]);
      x.strokeStyle = night ? 'rgba(255,255,255,.4)' : 'rgba(40,34,26,.42)';
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(a, base);
      x.lineTo(a, top);
      x.stroke();
      x.setLineDash([]);
      x.strokeStyle = '#d9552b';
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(a, base);
      x.lineTo(a, Y(v));
      x.stroke();
      const size = Math.min(26, Math.max(17, lane * 0.2));
      person(x, a, Y(v) - (done ? size * 0.6 : 0), size, night ? '#f4efe4' : '#1c2b2e');
      const label = (t, y, o) => words(x, t, a, y, { a: 'center', ...o });
      if (done) label('On top', top - 34, { s: 16, w: 650, halo: night ? '#142535' : '#c3dbe9' });
      else if (at)
        label(`${fmt(Math.round((v * WALL) / 10) * 10)} ft`, Math.max(top + 14, Y(v) - size * 1.5), {
          s: 16,
          w: 650,
          halo: night ? '#4f4a43' : '#e8e1d4',
        });
      label(String(q.y), base + 34, {
        s: W < 560 ? 18 : 24,
        w: 700,
        f: "'National Park',sans-serif",
        c: night ? '#fff' : '#18282b',
      });
      const words2 = W < 560 ? q.t.replace(' h ', ':').replace(' min', '') : q.t;
      label(words2, base + 57, { s: W < 560 ? 15 : 17, w: 500, c: night ? '#dfe7e4' : '#2b3d40' });
    });
  };
  const say = v => {
    at = v;
    const up = TEAMS.filter(q => at >= q.h).length,
      d = Math.floor(at / 24),
      time =
        scale === 'day'
          ? at
            ? `After ${at === 1 ? '1 hour' : `${at} hours`}`
            : 'Everybody starts together'
          : at
            ? `After ${d === 1 ? '1 day' : `${d} days`}`
            : 'Everybody starts together';
    A.read(time, up ? `${up} of 6 teams ${up === 1 ? 'is' : 'are'} on top.` : 'Press Play, or move the slider.');
    if (g) g.redraw();
  };
  const slider = () => {
    const day = scale === 'day';
    A.slider({
      min: 0,
      max: day ? 24 : 45 * 24,
      step: day ? 0.25 : 12,
      v: 0,
      label: 'Time',
      play: day ? 90 : 90,
      f: v => (day ? `${v} h` : `${Math.floor(v / 24)} days`),
      on: say,
    });
  };
  A.seg(
    [
      ['day', 'The first 24 hours'],
      ['all', 'All 45 days'],
    ],
    scale,
    v => {
      scale = v;
      slider();
    },
  );
  A.pane(h => {
    g = canvas(h, draw, { 'aria-label': 'Six teams climb the Nose of El Capitan, each at its own average speed' });
  }, 'plain');
  slider();
  A.note(
    'A drawing, not a film: each team climbs at its own average speed. In 1958 the 45 days of climbing were spread over 18 months.',
  );
  A.table(
    ['Year', 'Time', 'Climbers'],
    TEAMS.map(q => [q.y, q.t, q.who]),
  );
}

// ---------- the fastest time, year by year
// year, hours, who
const hm = (h, m = 0, s = 0) => h + m / 60 + s / 3600;
const FASTEST = [
  [1975, hm(17, 45), 'Jim Bridwell, John Long and Billy Westbay'],
  [1990, hm(6, 40), 'Peter Croft and Dave Schultz'],
  [1991, hm(4, 48), 'Peter Croft and Dave Schultz'],
  [1992, hm(4, 22), 'Peter Croft and Hans Florine'],
  [2001, hm(3, 24, 4), 'Dean Potter and Timmy O’Neill'],
  [2002, hm(2, 48, 55), 'Hans Florine and Yuji Hirayama'],
  [2007, hm(2, 45, 45), 'Alexander and Thomas Huber'],
  [2008, hm(2, 37, 5), 'Hans Florine and Yuji Hirayama'],
  [2010, hm(2, 36, 45), 'Dean Potter and Sean Leary'],
  [2012, hm(2, 23, 46), 'Hans Florine and Alex Honnold'],
  [2017, hm(2, 19, 44), 'Brad Gobright and Jim Reynolds'],
  [2018, hm(1, 58, 7), 'Alex Honnold and Tommy Caldwell'],
];
const timeWords = h => {
  const m = Math.floor(h * 60 + 0.001);
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
};
let since = 1975;
function fastest() {
  A.seg(
    [
      [1975, 'Since 1975'],
      [1990, 'Since 1990, closer'],
    ],
    since,
    v => {
      since = v;
      A.redraw();
    },
  );
  A.chart(h => {
    const L = FASTEST.filter(q => q[0] >= since),
      narrow = h.clientWidth < 620,
      max = since === 1975 ? (narrow ? 21 : 18) : 7,
      f = frame(h, {
        x: [since === 1975 ? 1973 : 1989, 2021],
        y: [0, max],
        yl: 'Hours from bottom to top',
        yf: v => v,
        m: { l: 38, r: 22, t: 30, b: 34 },
        label: 'The fastest time on the Nose of El Capitan',
      });
    let d = `M${f.X(L[0][0])} ${f.Y(L[0][1])}`;
    L.slice(1).forEach(q => (d += `H${f.X(q[0])}V${f.Y(q[1])}`));
    S(
      'path',
      { d: d + `H${f.X(2021)}`, fill: 'none', stroke: 'var(--c2)', 'stroke-width': 3, 'stroke-linejoin': 'round' },
      f.g,
    );
    const named = new Set(
      since === 1975
        ? [1975, 1990, narrow || 2002, 2018]
        : narrow
          ? [1990, 2002, 2018]
          : [1990, 1992, 2002, 2012, 2018],
    );
    L.forEach(q => {
      const g = S('g', {}, f.g);
      S('circle', { cx: f.X(q[0]), cy: f.Y(q[1]), r: 14, fill: 'transparent' }, g);
      S(
        'circle',
        { cx: f.X(q[0]), cy: f.Y(q[1]), r: 6, fill: 'var(--c2)', stroke: css('--panel'), 'stroke-width': 2 },
        g,
      );
      if (named.has(q[0])) {
        const last = q[0] === 2018;
        S(
          'text',
          {
            x: f.X(q[0]) + (last ? 4 : 10),
            y: f.Y(q[1]) - 12,
            class: 'dl halo',
            'text-anchor': last ? 'end' : 'start',
          },
          g,
          `${q[0]}: ${timeWords(q[1])}`,
        );
      }
      mark(g, [String(q[0]), [timeWords(q[1]), q[2]]]);
    });
  });
  A.read(
    'From 45 days to under two hours',
    'The first climb in 1958 and the second in 1960, which took 7 days, are far above this chart.',
  );
  A.note(
    'The best time of each year on the Nose. Times are kept by climbers. Lists differ by some minutes, and for 1975 by more than an hour.',
  );
  A.table(
    ['Year', 'Time', 'Climbers'],
    [...TEAMS.slice(0, 2).map(q => [q.y, q.t, q.who]), ...FASTEST.map(q => [q[0], timeWords(q[1]), q[2]])],
  );
}

export const S4 = {
  small_meet: meetSmall,
  small_when: whenSmall,
  small_kinds: kinds,
  climb_race: race,
  climb_time: fastest,
};
