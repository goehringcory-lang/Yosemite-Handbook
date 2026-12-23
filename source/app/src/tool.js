// Small helpers shared by the teaching tools
import { H } from './chart.js';
import { get } from './guide.js';
import { env } from './kit.js';
export const A = new Proxy({}, { get: (_, k) => env.A[k] });
export const para = (p, t, c) => H('p', c ? { class: c } : {}, p, t);
export const btn = (p, l, f, main) => {
  const b = H('button', { type: 'button', class: 'btn' + (main ? ' main' : '') }, p, l);
  b.addEventListener('click', () => f(b));
  return b;
};
// lists and scores kept on this computer
export const saved = (k, d) => {
  try {
    return JSON.parse(A.keep(k) || 'null') ?? d;
  } catch (e) {
    return d;
  }
};
export const save = (k, v) => A.keep(k, JSON.stringify(v));
export const chap = id => get(String(id).split('.')[0]);
export const source = (p, l, u) => {
  const c = para(p, /^See /.test(l) ? '' : 'Source: ', 'cite');
  u ? H('a', { href: u, target: '_blank', rel: 'noopener' }, c, l) : c.append(l);
  return c;
};
