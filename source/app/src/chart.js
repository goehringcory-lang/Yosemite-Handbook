const NS = 'http://www.w3.org/2000/svg';
export const S = (t, a = {}, p, txt) => {
  const e = document.createElementNS(NS, t);
  for (const k in a) a[k] != null && e.setAttribute(k, a[k]);
  if (txt != null) e.textContent = txt;
  p && p.appendChild(e);
  return e;
};
export const H = (t, a = {}, p, txt) => {
  const e = document.createElement(t);
  for (const k in a) {
    if (k === 'on') for (const v in a.on) e.addEventListener(v, a.on[v]);
    else if (a[k] != null) e.setAttribute(k, a[k]);
  }
  if (txt != null) e.textContent = txt;
  p && p.appendChild(e);
  return e;
};
let tipEl;
export function tip(e, rows) {
  if (!tipEl) tipEl = H('div', { class: 'tip', role: 'status' }, document.body);
  if (!rows) {
    tipEl.style.display = 'none';
    return;
  }
  tipEl.textContent = '';
  rows.forEach((r, i) => {
    const d = H('div', { class: i ? '' : 'tt' }, tipEl);
    if (Array.isArray(r)) {
      if (r[2]) H('i', { style: 'background:' + r[2] }, d);
      H('b', {}, d, r[0]);
      d.append(' ' + r[1]);
    } else d.textContent = r;
  });
  tipEl.style.display = 'block';
  const w = tipEl.offsetWidth,
    h = tipEl.offsetHeight;
  let x = e.clientX + 14,
    y = e.clientY + 14;
  if (x + w > innerWidth - 8) x = e.clientX - w - 14;
  if (y + h > innerHeight - 8) y = e.clientY - h - 14;
  tipEl.style.left = Math.max(6, x) + 'px';
  tipEl.style.top = Math.max(6, y) + 'px';
}
export const nice = (a, b, n = 5) => {
  const s = (b - a) / n,
    p = 10 ** Math.floor(Math.log10(s)),
    m = s / p,
    q = (m > 5 ? 10 : m > 2.2 ? 5 : m > 1.2 ? 2 : 1) * p,
    o = [];
  for (let v = Math.ceil(a / q - 1e-9) * q; v <= b + q * 1e-6; v += q) o.push(+v.toFixed(10));
  return o;
};
export const fmt = v =>
  v == null
    ? '–'
    : Math.abs(v) >= 1000
      ? Math.round(v).toLocaleString('en-US')
      : Math.abs(v) >= 100
        ? String(Math.round(v))
        : String(+(+v).toFixed(Math.abs(v) < 10 ? 2 : 1));
// frame with axes. o:{x:[a,b],y:[a,b],xt,yt,xf,yf,yl,m}
export function frame(host, o) {
  host.textContent = '';
  const q = getComputedStyle(host),
    W = Math.max(280, host.clientWidth - parseFloat(q.paddingLeft) - parseFloat(q.paddingRight)),
    Hh = Math.max(96, host.clientHeight - parseFloat(q.paddingTop) - parseFloat(q.paddingBottom)),
    m = Object.assign({ l: 52, r: 18, t: 30, b: 30 }, o.m || {});
  // a title too long for the width takes two lines
  const fit = Math.floor((W - 6) / 7.1),
    cut = o.yl && o.yl.length > fit ? o.yl.lastIndexOf(' ', fit) : 0;
  if (cut > 0) m.t += 16;
  const s = S(
    'svg',
    {
      width: W,
      height: Hh,
      viewBox: `0 0 ${W} ${Hh}`,
      class: 'cht',
      role: 'img',
      'aria-label': o.label || o.yl || 'chart',
    },
    host,
  );
  const X = v => m.l + ((v - o.x[0]) / (o.x[1] - o.x[0])) * (W - m.l - m.r),
    Y = v => Hh - m.b - ((v - o.y[0]) / (o.y[1] - o.y[0])) * (Hh - m.t - m.b);
  const g = S('g', { class: 'ax' }, s);
  if (!o.noY)
    (o.yt || nice(...o.y, Hh > 380 ? 6 : Hh > 170 ? 4 : 2)).forEach(v => {
      S('line', { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), class: v === 0 ? 'zero' : 'grid' }, g);
      S('text', { x: m.l - 8, y: Y(v) + 5, 'text-anchor': 'end' }, g, (o.yf || fmt)(v));
    });
  if (!o.noX) {
    let last = -99;
    (o.xt || nice(...o.x, Math.floor(W / 90))).forEach(v => {
      const x = X(v);
      const l = (o.xf || String)(v);
      if (x - last < l.length * 7.6 + 10) return;
      last = x;
      S('text', { x, y: Hh - m.b + 21, 'text-anchor': 'middle' }, g, l);
    });
  }
  if (o.yl)
    (cut > 0 ? [o.yl.slice(0, cut), o.yl.slice(cut + 1)] : [o.yl]).forEach((q, i) =>
      S('text', { x: 4, y: 17 + i * 18, class: 'yl' }, g, q),
    );
  return { s, X, Y, W, H: Hh, m, g: S('g', {}, s), x: o.x, y: o.y };
}
// the name beside a row, broken into lines that fit the room: 'Main name|smaller line'
export function rowName(p, x, y, t, room = x - 4) {
  const L = [];
  t.split('|').forEach((s, j) => {
    let l = '';
    s.split(' ').forEach(w => {
      if (l && (l + ' ' + w).length * (j ? 6.9 : 7.5) > room) {
        L.push([l, j]);
        l = w;
      } else l = l ? l + ' ' + w : w;
    });
    L.push([l, j]);
  });
  const y0 = y + 5 - (L.length - 1) * 9;
  L.forEach(([l, j], i) => S('text', { x, y: y0 + i * 18, 'text-anchor': 'end', class: j ? '' : 'dl' }, p, l));
}
export const path = P => {
  let d = '',
    pen = 0;
  for (const p of P) {
    if (p[1] == null || isNaN(p[1])) {
      pen = 0;
      continue;
    }
    d += (pen ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1);
    pen = 1;
  }
  return d;
};
export function hoverX(f, xs, cb) {
  const v = S('line', { class: 'cross', y1: f.m.t, y2: f.H - f.m.b, visibility: 'hidden' }, f.s);
  const r = S(
    'rect',
    { x: f.m.l, y: f.m.t, width: f.W - f.m.l - f.m.r, height: f.H - f.m.t - f.m.b, fill: 'transparent', tabindex: 0 },
    f.s,
  );
  let cur = -1;
  const go = (i, e) => {
    cur = i;
    const x = f.X(xs[i]);
    v.setAttribute('x1', x);
    v.setAttribute('x2', x);
    v.setAttribute('visibility', 'visible');
    tip(e, cb(i));
  };
  r.addEventListener('pointermove', e => {
    const b = f.s.getBoundingClientRect(),
      x = ((e.clientX - b.left) * f.W) / b.width;
    let bi = 0,
      bd = 1e9;
    xs.forEach((q, i) => {
      const d = Math.abs(f.X(q) - x);
      if (d < bd) {
        bd = d;
        bi = i;
      }
    });
    go(bi, e);
  });
  const off = () => {
    v.setAttribute('visibility', 'hidden');
    tip(null);
  };
  r.addEventListener('pointerleave', off);
  r.addEventListener('blur', off);
  r.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const i = Math.max(0, Math.min(xs.length - 1, (cur < 0 ? 0 : cur) + (e.key === 'ArrowRight' ? 1 : -1))),
      b = f.s.getBoundingClientRect();
    go(i, { clientX: b.left + f.X(xs[i]), clientY: b.top + f.H * 0.4 });
  });
  return r;
}
export const mark = (el, rows, fn) => {
  el.addEventListener('pointermove', e => tip(e, typeof rows === 'function' ? rows() : rows));
  el.addEventListener('pointerleave', () => tip(null));
  if (fn) {
    el.style.cursor = 'pointer';
    el.addEventListener('click', fn);
  }
  return el;
};
export function linfit(x, y) {
  const n = x.length,
    mx = x.reduce((a, b) => a + b, 0) / n,
    my = y.reduce((a, b) => a + b, 0) / n;
  let sx = 0,
    sy = 0,
    sp = 0;
  for (let i = 0; i < n; i++) {
    sx += (x[i] - mx) ** 2;
    sy += (y[i] - my) ** 2;
    sp += (x[i] - mx) * (y[i] - my);
  }
  const b = sp / sx,
    r = sp / Math.sqrt(sx * sy);
  return { b, a: my - b * mx, r, n };
}
