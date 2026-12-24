// The card about one tree: a photo, its marks, its range, and a way to the other pictures
import { H } from '../chart.js';
import { LZ } from '../data.js';
import { env } from '../kit.js';
import { data, about } from './zones.js';
import { MARKS } from './marks.js';

let box = null;
export function card(host, k, close) {
  if (box) box.remove();
  box = null;
  if (!k) return;
  const { A } = env,
    t = data().sp[k],
    m = MARKS[k],
    photo = LZ('sp').sp.find(q => q.s === t.s || q.s === m.also);
  box = H('div', { class: 'treecard' + (photo ? '' : ' bare'), role: 'dialog', 'aria-label': t.n }, host);
  if (photo) {
    const f = H('figure', {}, box);
    H('img', { src: photo.p, alt: t.n }, f);
    H('figcaption', {}, f, `Photo: ${photo.by}, ${photo.l}`);
  }
  const w = H('div', {}, box);
  H('h3', {}, w, t.n);
  H('em', {}, w, t.s);
  H('p', {}, w, m.look);
  const rows = H('dl', {}, w),
    add = (a, b) => b && (H('dt', {}, rows, a), H('dd', {}, rows, b));
  add(few(k) ? 'Met' : 'Mostly at', range(k));
  add('Height', m.tall);
  add(m.scale ? 'Leaves' : 'Needles', m.leaf);
  add(m.fruit || 'Cones', m.cone);
  const b = H('div', { class: 'row' }, box);
  H('button', { type: 'button', class: 'btn main' }, b, 'Compare its range').addEventListener('click', () => {
    env.tree = k;
    A.go('forest.3');
  });
  H('button', { type: 'button', class: 'btn' }, b, 'Close').addEventListener('click', close);
}
// Where most of a tree stands, in words. A few trees were met too seldom to say “mostly”: few(k) tells which.
export const few = k => data().sp[k].c < 8 && k !== 'seq';
export function range(k) {
  const { q, c, aq } = data().sp[k];
  if (k === 'seq') return `${about(aq[0])} to ${about(aq[4])} feet, in three groves`;
  if (c === 1) return `near ${about(q[0])} feet, on only one field plot`;
  if (c < 8) return `at ${about(q[0])} to ${about(q[6])} feet, on only ${c} field plots`;
  return `${about(q[2])} to ${about(q[4])} feet`;
}
