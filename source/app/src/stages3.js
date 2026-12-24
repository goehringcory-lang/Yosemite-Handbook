// Scenes for the "Reptiles and insects" page.
import { H, S, frame, mark, rowName, fmt } from './chart.js';
import { LZ } from './data.js';
import { MO, MONTH } from './kit.js';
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
    'Beetles, bees, and others',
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
    'Community scientists shared these photographs and observations on iNaturalist. They reflect when visitors look rather than true abundance.',
  );
}

// ---------- the months in which people photograph each one
function whenSmall() {
  // on a phone long names take two lines
  const room = () => A.tall(Math.max(560, 140 + inKind(kind).length * 37));
  kindSwitch(() => {
    room();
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
  room();
  A.chart(h => {
    const L = rows(),
      narrow = h.clientWidth < 620,
      left = narrow ? 152 : 236,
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
  A.read('When to look', 'The darkest month has the most photographs.');
  A.note('Each row is shaded relative to its peak month, based on iNaturalist observations.');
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
        [n, l + ' species'],
        narrow ? l.split(', ')[0].replace('probably ', '') : l,
      ]),
      { max: 1500, l: narrow ? 118 : 150, r: narrow ? 96 : 120 },
    );
  });
  A.read('Insects are not on this chart', 'No complete count exists for all insect species in the park.');
  A.legend([
    { c: color.small, l: 'Small animals on this page' },
    { c: color.animal, l: 'Other animals' },
    { c: color.plant, l: 'Plants and lichens' },
  ]);
  A.note(
    'Counts come from National Park Service webpages. California supports about 30,000 species of insects, spiders, and their relatives.',
  );
  A.table(
    ['Group', 'Species'],
    GROUPS.map(g => [g[0], g[2]]),
  );
}

export const S4 = {
  small_meet: meetSmall,
  small_when: whenSmall,
  small_kinds: kinds,
};
