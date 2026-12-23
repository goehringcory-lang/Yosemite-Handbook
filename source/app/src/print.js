// Printed sheets: the facts on a page, the tips on a page, and the sheets that the tools make.
import { H } from './chart.js';
import { factsOf } from './facts/index.js';
import { para } from './tool.js';
import { photo } from './wall.js';
import { name } from './name.json';

const card = () => document.querySelector('#card');
let ready = false; // the card holds a sheet that somebody asked for
addEventListener('afterprint', () => {
  ready = false;
  card().textContent = '';
});

// Fill the hidden card and print it.
// fit: keep the words on one letter page (695 by 944 pixels inside the margins) by making the type a little smaller.
// picture: put this photograph on the back, turned sideways when it is wide, to hold up for a group.
export async function sheet(fill, { fit, picture } = {}) {
  const c = card();
  c.textContent = '';
  c.style.removeProperty('--k');
  fill(c);
  if (fit) {
    c.classList.add('fit');
    for (let k = 1; c.scrollHeight > 944 && k > 0.84; ) {
      k -= 0.02;
      c.style.setProperty('--k', k);
    }
    c.classList.remove('fit');
  }
  if (picture) {
    const g = H('figure', { class: picture.w > picture.h ? 'side' : '' }, c),
      w = H('div', {}, g),
      i = H('img', { src: picture.u, alt: '' }, w);
    H('figcaption', {}, w, picture.t);
    await i.decode().catch(() => {});
  }
  ready = true;
  setTimeout(() => window.print(), 60);
}

const numbers = (f, rows) => {
  const g = H('div', { class: 'cg' }, f);
  rows.forEach(([n, label]) => {
    const d = H('div', {}, g);
    H('strong', {}, d, n);
    H('span', {}, d, label);
  });
};

// every fact on the page, with its sources numbered at the end
const facts = c => f => {
  // the facts on the species cards would make the sheet many pages long
  const L = factsOf(c.id).filter(q => !q.card),
    names = [...new Set(L.flatMap(q => q.sources.map(s => s[0])))];
  para(f, `${name}: fact sheet`, 'ck');
  H('h1', {}, f, c.title || c.nav);
  para(f, c.what, 'cth');
  numbers(f, c.glance);
  const w = H('div', { class: 'c2' }, f);
  let heading = '';
  L.forEach(q => {
    if (q.heading !== heading) H('h2', {}, w, (heading = q.heading));
    const p = H('p', { class: 'it' }, w);
    H('b', {}, p, q.text);
    p.append(q.more ? ' ' + q.more : '');
    H('sup', {}, p, q.sources.map(s => names.indexOf(s[0]) + 1).join(','));
  });
  H('h2', {}, f, 'How sure we are');
  const u = H('ul', {}, f);
  c.sure.forEach(([a, b]) => H('li', {}, u, `${a.replace(/:$/, '')}: ${b}`));
  para(f, 'Sources: ' + names.map((n, i) => `${i + 1} ${n}`).join('; ') + '.', 'cs');
  const t = c.tips;
  const b = H('section', { class: 'cst it' }, f);
  H('h2', {}, b, 'For a program or a class');
  [
    ['Open with', t.fact],
    ['Ask', t.ask || (c.tell && c.tell.ask)],
    ['Do', t.do || (c.tell && c.tell.act)],
    ['Take care', t.care],
  ].forEach(([k, v]) => {
    if (!v) return;
    const p = H('p', {}, b);
    H('b', {}, p, k + ': ');
    p.append(v);
  });
};
export const printFacts = c => sheet(facts(c));
// for the browser's own Print command
export const factSheet = c => {
  if (ready) return;
  card().textContent = '';
  facts(c)(card());
};

// the tips on one page, with the picture of the subject on the back
export function printTips(c) {
  const t = c.tips,
    tell = c.tell || {};
  sheet(
    f => {
      para(f, `${name}: tips for programs and classes`, 'ck');
      H('h1', {}, f, c.title || c.nav);
      numbers(f, c.glance.slice(0, 4));
      [
        ['A fact to open with', t.fact],
        ['A question to ask', t.ask || tell.ask],
        ['Something to do together', t.do || tell.act],
        ['A theme to try', t.theme || c.theme],
        ['A good place for it', t.where],
        ['Take care', t.care],
        ['Tricks that help', (t.tricks || []).join(' ')],
        ['A two-minute story', [tell.hook, t.story || tell.say, tell.door].filter(Boolean).join(' ')],
      ].forEach(([k, v]) => {
        if (!v) return;
        H('h2', {}, f, k);
        para(f, v);
      });
      if (t.school) {
        H('h2', {}, f, 'For school groups');
        const u = H('ul', {}, f);
        t.school.forEach(([g, code, what]) => H('li', {}, u, `${g}, ${code}: ${what}`));
      }
      if (c.know) {
        H('h2', {}, f, 'If someone asks how we know');
        para(f, c.know);
      }
    },
    { fit: true, picture: photo(c) },
  );
}
