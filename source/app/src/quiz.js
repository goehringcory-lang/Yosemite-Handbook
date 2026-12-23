// One question at a time, with the answer explained before the next one.
// Q: {k: small line above, t: question, p: more words, pic: {u,alt,cap}, o: [answers, each a line of text or a picture {u,alt}], a: right index, list of indexes, or nothing for a free choice, r(host,i): what to show after a choice}
import { H } from './chart.js';
export const mixed = n => {
  const o = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [o[i], o[j]] = [o[j], o[i]];
  }
  return o;
};
export function quiz(host, Q, o = {}) {
  // o.got: how each question went. Pass the same array again to carry on a round that was left half done.
  let got = o.got || [],
    i = got.length;
  const box = H('div', { class: 'qz' }, host);
  const dots = () => {
    const d = H(
      'div',
      { class: 'qz-d', role: 'img', 'aria-label': `Question ${Math.min(i + 1, Q.length)} of ${Q.length}` },
      box,
    );
    Q.forEach((_, j) =>
      H(
        'i',
        {
          class:
            (j === i ? 'on ' : '') + (got[j] === true ? 'ok' : got[j] === false ? 'no' : got[j] != null ? 'was' : ''),
        },
        d,
      ),
    );
    return d;
  };
  const ask = () => {
    const q = Q[i],
      right = q.a == null ? null : [].concat(q.a),
      pics = typeof q.o[0] === 'object';
    box.textContent = '';
    box.className = 'qz' + (q.pic ? ' haspic' : '') + (pics ? ' picks' : '');
    host.scrollTop = 0;
    dots();
    if (q.pic) {
      const f = H('figure', { class: 'qz-f' }, box);
      H('img', { src: q.pic.u, alt: q.pic.alt || '' }, f);
      q.pic.cap && H('figcaption', {}, f, q.pic.cap);
    }
    const m = H('div', { class: 'qz-m' }, box);
    q.k && H('strong', { class: 'qz-k' }, m, q.k);
    H('h3', {}, m, q.t);
    q.p && H('p', {}, m, q.p);
    const l = H('div', { class: 'qz-o' }, m),
      r = H('div', { class: 'qz-r', 'aria-live': 'polite' }, m),
      B = [];
    (o.keep || q.keep ? q.o.map((_, j) => j) : mixed(q.o.length)).forEach((j, n) => {
      const b = H('button', { type: 'button' }, l);
      B[j] = b;
      if (pics) {
        H('img', { src: q.o[j].u, alt: `Picture ${n + 1}` }, b);
        H('span', {}, b, q.o[j].alt);
      } else b.textContent = q.o[j];
      b.addEventListener('click', () => pick(j));
    });
    const pick = j => {
      if (got[i] != null) return;
      const ok = right ? right.includes(j) : null;
      got[i] = ok ?? 'pick' + j;
      l.classList.add('done');
      B.forEach((b, n) => {
        b.disabled = true;
        if (right && right.includes(n)) b.classList.add('ok');
        else if (n === j && ok === false) b.classList.add('no');
        if (n === j) b.classList.add('my');
      });
      box.querySelector('.qz-d').remove();
      box.prepend(dots());
      o.pick && o.pick(i, ok);
      if (right) H('strong', { class: 'qz-v' }, r, ok ? o.yes || 'Yes.' : o.no || 'Not this time.');
      q.r && q.r(r, j);
      const n = H(
        'button',
        { type: 'button', class: 'btn main' },
        r,
        i < Q.length - 1 ? 'Next' : o.last || 'See how you did',
      );
      n.addEventListener('click', () => {
        i++;
        i < Q.length ? ask() : end();
      });
      n.focus({ preventScroll: true });
      requestAnimationFrame(() => r.scrollIntoView({ block: 'nearest' }));
    };
    o.on && o.on(i);
  };
  const end = () => {
    box.textContent = '';
    box.className = 'qz';
    host.scrollTop = 0;
    dots();
    const m = H('div', { class: 'qz-m' }, box),
      n = got.filter(g => g === true).length;
    (
      o.end ||
      ((h, n, t) => {
        H('strong', { class: 'qz-k' }, h, `${n} of ${t}`);
      })
    )(m, n, Q.length, got);
    const b = H('button', { type: 'button', class: 'btn' + (o.again ? ' main' : '') }, m, o.againText || 'Start again');
    b.addEventListener('click', () => {
      if (o.again) return o.again();
      i = 0;
      got = [];
      ask();
    });
  };
  ask();
  return {
    jump(j) {
      i = j;
      got.length = Math.min(got.length, j);
      ask();
    },
  };
}
