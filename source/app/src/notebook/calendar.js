// The notebook by date, on the page Rangers: a dot for every note whose writer gives at least the month. The days of the
// year run from left to right, the years from the bottom to the top. Few people wrote before 1910, so those years share a
// low strip at the foot, on a scale of its own.
import { H } from '../chart.js';
import { MO } from '../kit.js';
import { A, para, btn } from '../tool.js';
import { dateOf, face, notesByDay, openButton, pageOf, words } from './notes.js';

// the kinds: name, color, and the pages whose notes belong to it. The last one takes everything else
const KINDS = [
  ['Mammals', 'var(--c2)', 'mammals bear deer bighorn fisher pika bats'],
  ['Birds', 'var(--c1)', 'birds falcon owl nutcracker dipper'],
  ['Small life', 'var(--c3)', 'water frog small'],
  ['Plants', 'var(--c4)', 'forest oak sequoia plants snowplant links'],
  ['Land and people', 'var(--mut)', ''],
];
const kindOf = n => {
  const page = pageOf(n.to).replace(/^seq_.*/, 'sequoia'),
    k = KINDS.findIndex(q => q[2].split(' ').includes(page));
  return k < 0 ? KINDS.length - 1 : k;
};
// the years as parts of the height, from the foot up: [first year, last year, from, to]
const EARLY = [1850, 1890, 0.02, 0.17],
  LATE = [1911, 1982, 0.25, 0.99],
  up = year => {
    const [a, b, from, to] = year < 1900 ? EARLY : LATE;
    return from + ((year - a) / (b - a)) * (to - from);
  };
const YEARS = [1850, 1870, 1890, 1920, 1930, 1940, 1950, 1960, 1970, 1980];

// Dots that would hide each other stand a little apart, up or down: at least 9 pixels where the picture is 740 by 414
const apart = N => {
  N.forEach((n, i) => {
    const free = move => N.slice(0, i).every(m => Math.hypot((m.x - n.x) * 740, (m.y - n.y) * 414 - move) >= 9);
    n.y += ([0, 8, -8, 16, -16].find(free) || 0) / 414;
  });
  return N;
};

export function calendar() {
  const N = apart(
    notesByDay()
      .map(n => ({ ...n, kind: kindOf(n), x: (n.at + 0.5) / 366, y: up(n.year + (n.at / 366) * 0.8) }))
      .sort((a, b) => a.year - b.year || a.at - b.at),
  );
  let only = -1, // the kind that shows, or all of them
    now = N.find(n => n.month === new Date().getMonth() + 1) || N[0],
    sheet;
  const dots = new Map(),
    shown = () => N.filter(n => only < 0 || n.kind === only);
  const show = n => {
    dots.get(now).classList.remove('on');
    dots.get(now).tabIndex = -1;
    now = n;
    dots.get(n).classList.add('on');
    dots.get(n).tabIndex = 0;
    sheet.textContent = '';
    sheet.scrollTop = 0;
    face(sheet, n.writer);
    para(sheet, dateOf(n), 'dim');
    H('h3', {}, sheet, n.title);
    words(sheet, n);
    openButton(sheet, n);
  };
  const step = by => {
    const L = shown(),
      i = L.indexOf(now);
    show(L[(i + by + L.length) % L.length]);
  };
  A.room(470);
  A.tall(820);
  A.pane(h => {
    const v = H('div', { class: 'v plainv' }, h);
    sheet = H('div', { class: 't paper', 'aria-live': 'polite' }, h);
    const p = H('div', { class: 'ntp nb-cal', role: 'group', 'aria-label': 'Notes by day and year' }, v),
      top = year => `top:${((1 - up(year)) * 100).toFixed(2)}%`;
    H('div', { class: 'nb-old', style: `height:${((EARLY[3] + LATE[2]) / 2) * 100}%` }, p);
    YEARS.forEach(y => H('span', { class: 'ny', style: top(y) }, p, String(y)));
    H('span', {}, H('div', { class: 'nb-start', style: top(1922.5) }, p), 'Nature Notes begins, July 1922');
    MO.forEach((m, i) => {
      H('span', { class: 'nm', style: `left:${((i + 0.5) / 12) * 100}%` }, p, m);
      i && H('i', { style: `left:${(i / 12) * 100}%` }, p);
    });
    N.forEach(n => {
      const b = H(
        'button',
        {
          type: 'button',
          tabindex: -1,
          'aria-label': `${dateOf(n)}: ${n.title}`,
          style: `left:${(n.x * 100).toFixed(2)}%;top:${((1 - n.y) * 100).toFixed(2)}%;--k:${KINDS[n.kind][1]}`,
        },
        p,
      );
      b.addEventListener('click', () => show(n));
      b.addEventListener('mouseenter', () => show(n));
      dots.set(n, b);
    });
    // the arrow keys lead from note to note, so that nobody has to pass every dot with the Tab key
    p.addEventListener('keydown', e => {
      const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (!by) return;
      e.preventDefault();
      e.stopPropagation();
      step(by);
      dots.get(now).focus();
    });
    show(now);
  }, 'duo nb-duo');
  const kinds = [[-1, 'All'], ...KINDS.map(([name], i) => [i, name])];
  A.seg(kinds, only, k => {
    only = k;
    N.forEach(n => (dots.get(n).hidden = k >= 0 && n.kind !== k));
    if (k >= 0 && now.kind !== k) show(shown()[0]);
  });
  A.btn('Earlier', () => step(-1));
  A.btn('Later', () => step(1), true);
  A.btn('One from this month', () => {
    const m = new Date().getMonth() + 1,
      L = shown().filter(n => n.month === m);
    if (L.length) show(L[(L.indexOf(now) + 1) % L.length]);
  });
  A.legend(KINDS.map(([l, c]) => ({ l, c })));
  A.note(
    'Where a writer gives only the month, the dot stands on a free day of that month. Dots that would hide each other stand a little apart. Notes without a month are on the cards of species and people, and on the pages of their subjects.',
  );
  A.table(
    ['Month', 'Day', 'Year', 'Title', 'Note', 'Source'],
    N.map(n => [MO[n.month - 1], n.day || '', n.year, n.title, n.text, n.source]),
    'the notes',
  );
}
