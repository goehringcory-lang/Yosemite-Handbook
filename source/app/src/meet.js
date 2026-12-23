// "Meet" scenes: a full photograph with points to tap, and a strip with its season and height (or three facts for protected animals)
import { H, S, fmt } from './chart.js';
import { LZ } from './data.js';
import { get } from './guide.js';
import { env, clamp, MO, css } from './kit.js';
const WEST = new Set(
  'frog falcon falcon2 owl fisher bighorn bighorn2 nutcracker nutcracker2 pika haypile lion dipper bat bat2'.split(' '),
);
export const credit = (p, k, plain) =>
  `Photo: ${p.by} (${p.lic === 'CC0' || p.lic === 'PD' ? 'public domain' : p.lic.replace('-', ' ') + ' 4.0'})${p.out ? '. Photographed outside the park' : WEST.has(k) && !plain ? '. May have been taken elsewhere in the West' : ''}`;
export function strip(st, sp) {
  st.textContent = '';
  const a = H('div', { class: 'mt-b' }, st);
  H('b', {}, a, 'When people photograph it here');
  const mx = Math.max(...sp.m),
    g = H('div', { class: 'mt-m' }, a);
  sp.m.forEach((v, i) => {
    const d = H('span', { title: `${MO[i]}: ${v} photographs` }, g);
    H('i', { style: `height:${Math.max(2, (v / mx) * 44)}px` }, d);
    H('small', {}, d, MO[i][0]);
  });
  const b = H('div', { class: 'mt-b' }, st);
  H('b', {}, b, 'How high on the mountain');
  const w = H('div', { class: 'mt-e' }, b),
    X = f => clamp(((f - 1800) / (13000 - 1800)) * 100, 0, 100);
  H('i', { style: `left:${X(sp.e[0])}%;width:${Math.max(1.5, X(sp.e[2]) - X(sp.e[0]))}%` }, w);
  H('u', { style: `left:${X(sp.e[1])}%` }, w);
  [4000, 7000, 10000].forEach(f => H('small', { style: `left:${X(f)}%` }, w, fmt(f) + ' ft'));
  H(
    'span',
    { class: 'dim' },
    b,
    `Most between ${fmt(sp.e[0])} and ${fmt(sp.e[2])} feet, from ${fmt(sp.c)} photographs`,
  );
}
export function meet(id) {
  const c = get(id),
    P = LZ('pics').hero,
    ALLSP = LZ('sp').sp;
  let k = 0;
  env.A.pane(h => {
    const ph = H('div', { class: 'mt-ph' }, h),
      bg = H('img', { class: 'mt-bg', alt: '', 'aria-hidden': 'true' }, ph),
      im = H('img', { class: 'mt-im' }, ph),
      dl = H('div', {}, ph),
      card = H('div', { class: 'mt-c', 'aria-live': 'polite', hidden: '' }, ph),
      th = H('div', { class: 'mt-t' }, ph),
      cr = H('small', { class: 'mt-cr' }, ph),
      st = H('div', { class: 'mt-s' }, h);
    let sel = -1;
    const lay = () => {
      const p = P[c.pics[k]],
        sp = c.spots[c.pics[k]] || [],
        W = ph.clientWidth,
        Hh = ph.clientHeight;
      if (!W || !Hh) return;
      const xs = sp.map(s => s[0] / 100),
        ys = sp.map(s => s[1] / 100),
        r = (a, n) => Math.max(0.05, Math.max(...a) - Math.min(...a)) * n;
      const cover = Math.max(W / p.w, Hh / p.h),
        fit = Math.min(W / p.w, Hh / p.h);
      let s = cover;
      if (sp.length) s = clamp(Math.min(cover, (0.74 * Hh) / r(ys, p.h), (0.8 * W) / r(xs, p.w)), fit, cover);
      const w = p.w * s,
        hh = p.h * s,
        mid = a => (a.length ? (Math.max(...a) + Math.min(...a)) / 2 : 0.5),
        x = w <= W ? (W - w) / 2 : clamp(W / 2 - mid(xs) * w, W - w, 0),
        y = hh <= Hh ? (Hh - hh) / 2 : clamp(Hh * 0.52 - mid(ys) * hh, Hh - hh, 0);
      im.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${hh}px`;
      bg.hidden = w >= W - 1 && hh >= Hh - 1;
      [...dl.children].forEach((d, i) => {
        const px = x + (sp[i][0] / 100) * w,
          py = y + (sp[i][1] / 100) * hh;
        d.style.left = px + 'px';
        d.style.top = py + 'px';
        d.classList.toggle('on', i === sel);
        if (i === sel) {
          const cw = Math.min(320, W - 24),
            ch = card.offsetHeight || 120;
          card.style.width = cw + 'px';
          let cx = px + 26,
            cy = py - ch / 2;
          if (cx + cw > W - 12) cx = px - 26 - cw;
          if (cx < 12) {
            cx = clamp(px - cw / 2, 12, W - cw - 12);
            cy = py + 26;
            if (cy + ch > Hh - 12) cy = py - 26 - ch;
          }
          card.style.left = cx + 'px';
          card.style.top = clamp(cy, 12, Hh - ch - 12) + 'px';
        }
      });
    };
    const pick = i => {
      sel = sel === i ? -1 : i;
      const sp = c.spots[c.pics[k]];
      card.hidden = sel < 0;
      if (sel >= 0) {
        card.textContent = '';
        H('strong', {}, card, sp[sel][2]);
        H('p', {}, card, sp[sel][3]);
      }
      lay();
    };
    const set = i => {
      k = i;
      sel = -1;
      card.hidden = true;
      const p = P[c.pics[k]];
      im.src = bg.src = p.u;
      im.alt = `${c.name}, photograph`;
      cr.textContent = credit(p, c.pics[k]);
      dl.textContent = '';
      (c.spots[c.pics[k]] || []).forEach((s, j) => {
        const d = H('button', { type: 'button', class: 'mt-dot', 'aria-label': s[2] }, dl);
        d.addEventListener('click', () => pick(j));
      });
      [...th.children].forEach((t, j) => t.setAttribute('aria-pressed', j === k));
      const sp = !c.facts && (ALLSP.find(s => s.s === p.sci) || ALLSP.find(s => s.s === c.sp));
      if (sp) strip(st, sp);
      else {
        st.textContent = '';
        c.facts.forEach(f => {
          const d = H('div', { class: 'mt-f' }, st);
          H('strong', {}, d, f[0]);
          H('span', {}, d, f[1]);
        });
      }
      lay();
    };
    if (c.pics.length > 1)
      c.pics.forEach((q, j) => {
        const b = H('button', { type: 'button', 'aria-label': `Photograph ${j + 1}` }, th);
        H('img', { src: P[q].u, alt: '' }, b);
        b.addEventListener('click', () => set(j));
      });
    set(0);
    const ro = new ResizeObserver(lay);
    ro.observe(ph);
    env.A.on(() => ro.disconnect());
  }, 'meet');
  env.A.note(c.sci + (c.facts ? '. Places and dates are left out for this animal on purpose.' : ''));
}
