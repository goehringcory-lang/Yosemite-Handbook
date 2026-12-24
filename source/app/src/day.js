// This day: a tear-off calendar, the ranger notebook, and the same date in every year on record
import { H, S, frame, mark, fmt } from './chart.js';
import { LZ, un } from './data.js';
import { env, MONTH } from './kit.js';
import { A, para, chap, btn } from './tool.js';
const doy = (m, d) => Math.round((Date.UTC(2024, m - 1, d) - Date.UTC(2024, 0, 1)) / 864e5),
  dayOf = i => {
    const t = new Date(Date.UTC(2024, 0, 1 + i));
    return [t.getUTCMonth() + 1, t.getUTCDate()];
  };
const today = () => {
    const n = new Date();
    return doy(n.getMonth() + 1, n.getDate());
  },
  named = (m, d) => MONTH[m - 1] + (d ? ' ' + d : '');
// hours between sunrise and sunset on a flat horizon at 37.75 degrees north
const daylight = i => {
  const de = ((23.44 * Math.PI) / 180) * Math.sin((2 * Math.PI * (i - 80)) / 365.25),
    la = (37.75 * Math.PI) / 180,
    c = (Math.sin((-0.833 * Math.PI) / 180) - Math.sin(la) * Math.sin(de)) / (Math.cos(la) * Math.cos(de));
  return (24 / Math.PI) * Math.acos(c);
};
const sun = i => {
  let h = Math.floor(daylight(i)),
    m = Math.round((daylight(i) - h) * 12) * 5;
  if (m === 60) {
    h++;
    m = 0;
  }
  return `About ${h} hours${m ? ` ${m} minutes` : ''} from sunrise to sunset`;
};
// daily records, unpacked once: one row for each year, 366 days in each
let RC = null;
const records = async () => {
  if (RC) return RC;
  const d = LZ('day'),
    [a, b, q] = await Promise.all([un(d.tn), un(d.tx), un(d.q)]);
  return (RC = { ...d, tn: new Int8Array(a.buffer), tx: new Int8Array(b.buffer), q: new Uint16Array(q.buffer) });
};
const every = (R, k, i, none) => {
  const o = [];
  for (let y = 0; y < R.ny; y++) {
    const v = R[k][y * 366 + i];
    if (v !== none) o.push([R.y0 + y, v]);
  }
  return o;
};
const top = (L, s = 1) => L.reduce((a, b) => (s * b[1] > s * a[1] ? b : a));
const middle = L => {
  const v = L.map(q => q[1]).sort((a, b) => a - b);
  return v[v.length >> 1];
};
const deg = v => `${v < 0 ? '−' + -v : v}°`;
let mode = 'heat',
  near = () => {};
export function dayScene(arg) {
  const N = env.D.notes,
    E = [
      ...N.n.map(n => ({ k: 'n', m: n[0], d: n[1], y: n[2], t: n[3], p: n[4], s: n[5], now: n[6], go: n[7] })),
      ...N.h.map(n => ({ k: 'h', m: n[0], d: n[1], y: n[2], t: n[3], go: n[4] })),
    ]
      .map(e => ({ ...e, at: doy(e.m, e.d || 15) }))
      .sort((a, b) => a.at - b.at);
  const pick = /^n(\d+)$/.exec(arg || ''),
    nq = pick && N.n[pick[1] - 1];
  let i = nq ? doy(nq[0], nq[1] || 15) : today(),
    R = RC,
    cal,
    rec;
  const entry = (p, e, date) => {
    const a = H('article', { class: e.k }, p);
    if (date) para(a, date, 'dim');
    H('h3', {}, a, e.k === 'n' ? `${e.t} (${e.y})` : e.y);
    para(a, e.k === 'n' ? e.p : e.t);
    if (e.now) para(a, e.now, 'dim');
    if (e.s) para(a, 'From ' + e.s, 'cite');
    const c = e.go && chap(e.go);
    if (c) btn(a, 'See it: ' + c.nav, () => A.go(e.go));
  };
  const page = () => {
    const [m, d] = dayOf(i);
    near(m);
    const L = E.filter(e => e.m === m && (e.d || 15) === d);
    cal.textContent = '';
    const pg = H('div', { class: 'cal-p' }, cal);
    H('b', {}, pg, MONTH[m - 1]);
    H('strong', {}, pg, d);
    H('span', {}, pg, sun(i));
    const t = H('div', { class: 'cal-t' + (L.length ? '' : ' near'), 'aria-live': 'polite' }, cal);
    if (L.length) return L.forEach(e => entry(t, e, e.d ? '' : 'Sometime in ' + MONTH[m - 1]));
    const a = E.findLast(e => e.at < i) || E.at(-1),
      b = E.find(e => e.at > i) || E[0];
    entry(t, a, 'Just before: ' + named(a.m, a.d));
    entry(t, b, 'Coming up: ' + named(b.m, b.d));
  };
  const chart = () => {
    rec.textContent = '';
    if (!R) return;
    const [m, d] = dayOf(i),
      lo = every(R, 'tn', i, -128),
      hi = every(R, 'tx', i, -128),
      q = every(R, 'q', i, 65535),
      hd = H('div', { class: 'cal-h' }, rec);
    H('h3', {}, hd, `Every ${named(m, d)} on record`);
    const f = H('p', {}, hd),
      fact = (l, v) => {
        const s = H('span', {}, f, l + ' ');
        H('b', {}, s, v);
      };
    const c = top(lo, -1),
      w = top(hi),
      big = top(q),
      low = top(q, -1),
      mid = middle(q),
      [pr, py] = R.pr[i],
      [sn, sm] = R.sg[i];
    if (mode === 'heat') {
      fact('Coldest', `${deg(c[1])}F in ${c[0]}`);
      fact('Warmest', `${deg(w[1])}F in ${w[0]}`);
      if (pr >= 5) fact('Wettest', `${fmt(pr / 100)} inches in ${py}`);
      if (sm >= 40 && sn >= 3) fact('Snow on the ground in', `${sn} of ${sm} years`);
    } else {
      fact('Middle year', `${fmt(mid)} cubic feet a second`);
      fact('Most', `${fmt(big[1])} in ${big[0]}`);
      fact('Least', `${fmt(Math.max(1, low[1]))} in ${low[0]}`);
    }
    const box = H('div', { class: 'cal-g' }, rec),
      X = [1905, 2028],
      xt = [1920, 1940, 1960, 1980, 2000, 2020];
    if (mode === 'heat') {
      const g = frame(box, {
          x: X,
          y: [-12, 114],
          yt: [0, 32, 60, 90],
          yf: v => v + '°',
          xt,
          m: { l: 40, r: 12, t: 10, b: 28 },
          label: `Low and high temperature on ${named(m, d)} in every year`,
        }),
        H1 = new Map(hi),
        bw = Math.max(2, (g.X(2001) - g.X(2000)) * 0.62);
      S('line', { x1: g.m.l, x2: g.W - g.m.r, y1: g.Y(32), y2: g.Y(32), class: 'ref' }, g.g);
      lo.forEach(([y, a]) => {
        const b = H1.get(y);
        if (b == null) return;
        const k = y === c[0] || y === w[0],
          s = S('g', { class: 'nd' }, g.g);
        S(
          'rect',
          {
            x: g.X(y) - bw / 2,
            y: g.Y(b),
            width: bw,
            height: Math.max(1, g.Y(a) - g.Y(b)),
            rx: bw / 2,
            fill: k ? 'var(--mut)' : 'var(--line)',
          },
          s,
        );
        S('circle', { cx: g.X(y), cy: g.Y(a), r: bw * 0.62, fill: 'var(--c1)' }, s);
        S('circle', { cx: g.X(y), cy: g.Y(b), r: bw * 0.62, fill: 'var(--c2)' }, s);
        S(
          'rect',
          { x: g.X(y) - bw * 0.8, y: g.m.t, width: bw * 1.6, height: g.H - g.m.t - g.m.b, fill: 'transparent' },
          s,
        );
        mark(s, [`${named(m, d)}, ${y}`, ['Low', deg(a) + 'F', 'var(--c1)'], ['High', deg(b) + 'F', 'var(--c2)']]);
      });
    } else {
      const lg = v => Math.log10(Math.max(1, v)),
        g = frame(box, {
          x: X,
          y: [-0.08, 4.15],
          yt: [0, 1, 2, 3, 4],
          yf: v => fmt(10 ** v),
          xt,
          m: { l: 58, r: 12, t: 10, b: 28 },
          label: `River flow on ${named(m, d)} in every year`,
        });
      S('line', { x1: g.m.l, x2: g.W - g.m.r, y1: g.Y(lg(mid)), y2: g.Y(lg(mid)), class: 'ref' }, g.g);
      q.forEach(([y, v]) => {
        const k = y === big[0] || y === low[0],
          p = S(
            'circle',
            {
              cx: g.X(y),
              cy: g.Y(lg(v)),
              r: k ? 6.5 : 4.6,
              fill: k ? 'var(--c2)' : 'var(--c1)',
              stroke: 'var(--panel)',
              'stroke-width': 1.5,
              class: 'nd',
            },
            g.g,
          );
        mark(p, [`${named(m, d)}, ${y}`, `${fmt(Math.max(1, v))} cubic feet a second`]);
      });
    }
    A.legend(
      mode === 'heat'
        ? [
            { c: 'var(--c1)', l: 'Low that day' },
            { c: 'var(--c2)', l: 'High that day' },
            { l: 'Dashed line: freezing' },
          ]
        : [
            { c: 'var(--c1)', l: 'Daily river flow, one dot per year' },
            { c: 'var(--c2)', l: 'Highest and lowest' },
            { l: 'Each grid line represents ten times the flow below it' },
          ],
    );
    const T = new Map();
    lo.forEach(([y, v]) => T.set(y, [y, v, null, null]));
    hi.forEach(([y, v]) => {
      const r = T.get(y) || [y, null, null, null];
      r[2] = v;
      T.set(y, r);
    });
    q.forEach(([y, v]) => {
      const r = T.get(y) || [y, null, null, null];
      r[3] = v;
      T.set(y, r);
    });
    A.table(
      ['Year', `Low on ${named(m, d)} (°F)`, 'High (°F)', 'River (cubic feet per second)'],
      [...T.values()].sort((a, b) => a[0] - b[0]),
    );
  };
  A.pane(h => {
    cal = H('div', { class: 'cal' }, h);
    rec = H('div', { class: 'cal-r' }, h);
    page();
  }, 'calp');
  const set = A.slider({
    min: 0,
    max: 365,
    v: i,
    label: 'Day of the year',
    play: 130,
    f: v => {
      const [m, d] = dayOf(v);
      return `${MONTH[m - 1].slice(0, 3)} ${d}`;
    },
    on: v => {
      i = v;
      page();
      chart();
    },
  });
  const hop = s => {
    const a = [...new Set(E.map(e => e.at))];
    set(s > 0 ? (a.find(v => v > i) ?? a[0]) : (a.findLast(v => v < i) ?? a.at(-1)));
  };
  A.btn('Note before', () => hop(-1));
  A.btn('Next note', () => hop(1));
  A.btn('Today', () => set(today()));
  A.seg(
    [
      ['heat', 'Heat and cold'],
      ['river', 'River'],
    ],
    mode,
    v => {
      mode = v;
      chart();
    },
  );
  A.note(
    'Weather data: Yosemite Valley park headquarters, 1907 onward. River data: Happy Isles, 1915 onward. Because stations are read once daily, a date may vary by one day. A few erroneous readings were excluded.',
  );
  records().then(r => {
    R = r;
    if (rec.isConnected) chart();
  });
  const ro = new ResizeObserver(() => requestAnimationFrame(() => rec.isConnected && chart()));
  ro.observe(rec);
  A.on(() => ro.disconnect());
}
export function daySide(p) {
  para(
    p,
    'Yosemite rangers have recorded field observations since 1922. Choose any date to see historical entries, temperature extremes, and Merced River flows on record.',
  );
  para(p, 'Press Play to watch the year unfold. Each dot represents one year on record.');
  const N = env.D.notes,
    l = H('div', { class: 'toc' }, p);
  let was = 0;
  // the list follows the calendar: this month and the next
  near = m => {
    if (m === was || !l.isConnected) return;
    was = m;
    l.textContent = '';
    H('h2', {}, l, `${MONTH[m - 1]} and ${MONTH[m % 12]}`);
    N.n
      .map((n, i) => [n, i])
      .filter(([n]) => [m, (m % 12) + 1].includes(n[0]))
      .sort((a, b) => ((a[0][0] - m + 12) % 12) - ((b[0][0] - m + 12) % 12) || (a[0][1] || 15) - (b[0][1] || 15))
      .forEach(([n, i]) => {
        const b = H('button', { type: 'button' }, l);
        H('strong', {}, b, n[3]);
        H('span', {}, b, `${named(n[0], n[1])}, ${n[2]}`);
        b.addEventListener('click', () => A.go('day.n' + (i + 1)));
      });
  };
  near(new Date().getMonth() + 1);
  para(
    p,
    'Entries summarize historical notes from Yosemite Nature Notes and dated park records. Words in quotation marks are quoted verbatim from the original writers.',
    'dim',
  );
}
