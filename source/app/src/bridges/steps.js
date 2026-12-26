// “Built in ten steps”: Stoneman Bridge as a 3D model that is built up, and photographs from its building site of 1932.
// One of the two is large and the other one small above the words; they change places when the small one is selected.
// The model was made from the engineers' drawings (scripts/bridges/bridge.py). d_bridges.json, steps, holds
//   site, w, h   the empty building site
//   add          for each step what it adds: a picture, and where it lies on the site: [left, top, width, height]
//   marks        where the named parts are, as parts of the site
// and photos, sA to sJ, the photographs.
import { H } from '../chart.js';
import { LZ, img } from '../data.js';
import { alive, calm, canvas, clamp, words } from '../kit.js';
import { A, para } from '../tool.js';
import { creditPhoto, photoOf } from './common.js';
import { STEPS } from './steps_text.js';

const WHITE = '#fff',
  HALO = 'rgba(8, 18, 22, .85)',
  SEEN = [0.09, 0.9]; // the part of the site, from left to right, that a narrow screen shows

export function steps() {
  const here = alive(),
    D = LZ('bridges').steps,
    art = {};
  let at = 0,
    from = 0, // the step before, while one picture fades into the next
    since = -1e9,
    real = false, // the photograph is the large picture
    g,
    view,
    box,
    raf = 0;
  A.pane(host => {
    view = H('div', { class: 'v br-steps' }, host);
    g = canvas(view, (x, W, h) => draw(x, W, h), {});
    box = H('div', { class: 't al-t' }, host);
  }, 'duo story');
  A.on(() => cancelAnimationFrame(raf));
  const back = A.btn('Back', () => set(at - 1)),
    on = A.btn('Next step', () => set(at + 1), true),
    change = A.btn('Photographs of 1932', swap);
  const set = A.slider({
    min: 0,
    max: STEPS.length - 1,
    v: 0,
    label: 'Step',
    ticks: STEPS.map((q, i) => i + 1),
    play: 3600,
    on: show,
  });
  A.note(
    'The model is a 3D rendering from the engineers’ drawings. Its right side is cut open, and earth, trees, and people are illustrated. The dam that kept the river out of the pits is left out, and the steel bars are fewer and thicker than the real ones.',
  );

  Promise.all([img(D.site), ...STEPS.slice(1).map(q => img(D.add[q.id][0]))]).then(([site, ...rest]) => {
    art.site = site;
    rest.forEach((p, i) => (art[STEPS[i + 1].id] = p));
    if (here()) g.redraw();
  });

  function show(i) {
    if (i !== at) {
      from = at;
      since = performance.now();
    }
    at = i;
    back.disabled = !i;
    on.disabled = i === STEPS.length - 1;
    change.setAttribute('aria-pressed', real);
    const q = STEPS[i],
      p = photoOf('s' + q.id);
    box.textContent = '';
    small(p);
    para(box, `Step ${i + 1} of ${STEPS.length}`, 'al-when');
    H('h3', {}, box, q.t);
    para(box, q.p);
    box.scrollTop = 0;
    large(p);
    g.cv.setAttribute('aria-label', `Model of Stoneman Bridge, step ${i + 1}: ${q.t.toLowerCase()}.`);
    cancelAnimationFrame(raf);
    calm() ? g.redraw() : fade();
  }
  function swap() {
    real = !real;
    show(at);
  }
  // the photograph, over the model
  function large(p) {
    const old = view.querySelectorAll('.br-large');
    if (!real) return old.forEach(f => f.remove());
    const f = H('figure', { class: 'br-large' }, view);
    H('img', { src: p.u, alt: p.alt }, f);
    const c = H('figcaption', {}, f);
    H('strong', {}, c, p.when + '. ');
    c.append(p.cap + ' ');
    creditPhoto(H('small', {}, c), p);
    setTimeout(() => old.forEach(e => e.remove()), calm() ? 0 : 350);
  }
  // the other one of the two, above the words
  function small(p) {
    const f = H('figure', { class: 'br-then' }, box),
      b = H('button', { type: 'button', title: real ? 'Enlarge model' : 'Enlarge photograph' }, f),
      c = H('figcaption', {}, f);
    if (real) {
      const cv = H('canvas', { width: 900, height: 440, role: 'img', 'aria-label': 'The same step on the model' }, b);
      draw(cv.getContext('2d'), 900, 440, true);
      c.append('The same step on the model');
    } else {
      H('img', { src: p.u, alt: p.alt }, b);
      H('strong', {}, c, p.when + '. ');
      c.append('Select to enlarge.');
    }
    b.addEventListener('click', () => {
      swap();
      box.querySelector('button').focus({ preventScroll: true });
    });
  }
  function fade() {
    g.redraw();
    if (performance.now() - since < 500) raf = requestAnimationFrame(fade);
  }

  // The model at the step that is shown; plain: without names, and at once
  function draw(x, W, h, plain) {
    const sky = x.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#16303a');
    sky.addColorStop(1, '#0a1418');
    x.fillStyle = sky;
    x.fillRect(0, 0, W, h);
    if (!art.site) return;
    const slim = W / h < 1.5,
      s = slim ? W / ((SEEN[1] - SEEN[0]) * D.w) : Math.min(W / D.w, (h - 8) / D.h),
      left = slim ? -SEEN[0] * D.w * s : (W - D.w * s) / 2,
      top = Math.max((h - D.h * s) / 2, slim ? 8 : 0),
      k = plain || calm() ? 1 : clamp((performance.now() - since) / 450, 0, 1),
      put = (i, alpha) => {
        if (!i) return;
        const [p, box] = D.add[STEPS[i].id];
        x.globalAlpha = alpha;
        if (p) x.drawImage(art[STEPS[i].id], left + box[0] * s, top + box[1] * s, box[2] * s, box[3] * s);
        x.globalAlpha = 1;
      };
    x.drawImage(art.site, left, top, D.w * s, D.h * s);
    if (k < 1) put(from, from > at ? 1 - k : 1);
    put(at, from > at && k < 1 ? 1 : k);
    if (plain) return;
    x.globalAlpha = k;
    STEPS[at].marks.forEach(m => {
      const [u, v] = D.marks[m[0]];
      tag(x, m, left + u * D.w * s, top + v * D.h * s, W, h);
    });
    x.globalAlpha = 1;
    words(x, 'Illustration', 12, h - 12, { s: 15, c: WHITE, halo: HALO });
  }
  function tag(x, [, name, dx, dy, side = 'center'], px, py, W, h) {
    const slim = W < 560,
      size = slim ? 15 : 18;
    x.font = `650 ${size}px 'Source Sans 3',sans-serif`;
    const w = x.measureText(name).width,
      ey = clamp(py + dy * h * (slim ? 0.62 : 1), size + 8, h - 34),
      ex = clamp(px + dx * h, side === 'left' ? 8 : w / 2 + 8, W - (side === 'left' ? w + 8 : w / 2 + 8));
    x.strokeStyle = WHITE;
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(side === 'left' ? ex - 5 : ex, side === 'left' ? ey - 6 : dy < 0 ? ey + 7 : ey - size);
    x.stroke();
    x.fillStyle = WHITE;
    x.beginPath();
    x.arc(px, py, 4.5, 0, 7);
    x.fill();
    words(x, name, ex, ey, { s: size, w: 650, a: side, c: WHITE, halo: HALO });
  }
}
