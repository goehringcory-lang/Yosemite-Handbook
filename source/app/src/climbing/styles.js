// “Styles of climbing”: a climber for each style on Yosemite granite. The button “Slip” shows what catches a fall.
// The pictures are 3D renderings (scripts/climbing/styles/). d_styles.json holds for each style
//   plate       the place without its climber, 2000 x 1000
//   sheet       the climber, the rope, and their shadows at every moment, side by side in one picture
//   up, fall    where each moment lies on the sheet and in the place: [x, y, width, height, left, top]; f: their scale
//   marks       where the gear is, as parts of the picture; catch: the mark of what stops the fall; feet: how far it is
//   see         what should be in sight from left to right, where the picture is wide enough
// They show the ideas. They are not instruction in how to climb.
import { H } from '../chart.js';
import { LZ, img } from '../data.js';
import { sourceOf } from '../facts/sources.js';
import { alive, calm, canvas, clamp, words as label } from '../kit.js';
import { A, btn, para } from '../tool.js';
import { photoBeside } from './common.js';
import { openPhoto } from './frost.js';
import { ASK, SOLO, STYLES } from './styles_text.js';

const WHITE = '#fff',
  HALO = 'rgba(9, 18, 20, 0.72)',
  GOLD = '#ffd34d';
// a climber reaches up, stays, comes back, and rests: seconds for each
const REACH = [1.5, 1.2, 1.5, 1.8],
  ROUND = REACH.reduce((a, b) => a + b);
const FALL = 1100; // milliseconds from the slip to the stop

const styleOf = id => STYLES.find(q => q.id === id);
let view = 'all';
// opens the picture with one style, from the section below it
export function openStyle(id) {
  view = id;
  A.go('climbing.2');
}

export function styles() {
  const here = alive(),
    D = LZ('styles'),
    art = {}; // the pictures that have arrived
  let one, // the canvas with a single style
    box,
    real,
    slip, // the button
    ask = 'rope', // the open question of “Which style is it?”, or its answer
    let_go = 0,
    caught = false,
    raf = 0,
    last = 0;
  const t0 = performance.now(),
    panels = {},
    pane = A.pane(host => {
      const v = H('div', { class: 'v' }, host);
      one = canvas(v, (x, W, h) => single(x, W, h), {});
      real = photoBeside(v);
      four(H('div', { class: 'cs-four' }, host));
      box = H('div', { class: 't al-t' }, host);
    }, 'duo story');
  const seg = A.seg([['all', 'All four'], ...STYLES.map(q => [q.id, q.name])], view, go);
  seg.classList.add('cl-seg');
  slip = A.btn('Slip', () => (let_go ? again() : fall()), true);
  const guess = A.btn('Which is it?', () => go('ask'));
  A.on(() => cancelAnimationFrame(raf));
  STYLES.forEach(({ id }) =>
    Promise.all([img(D[id].plate), img(D[id].sheet)]).then(([plate, sheet]) => {
      art[id] = { plate, sheet };
      if (here()) redraw();
    }),
  );
  open();
  if (!calm()) raf = requestAnimationFrame(tick);

  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (now - last < 30) return;
    last = now;
    redraw();
  }
  function redraw() {
    if (styleOf(view)) one.redraw();
    else Object.values(panels).forEach(g => g.redraw());
  }

  // ---------- the words
  function go(to) {
    view = to;
    open();
  }
  function open() {
    let_go = 0;
    caught = false;
    ask = 'rope';
    const q = styleOf(view);
    // a panel or an answer can open a style, too
    [...seg.children].forEach((b, i) => b.setAttribute('aria-pressed', (i ? STYLES[i - 1].id : 'all') === view));
    guess.setAttribute('aria-pressed', view === 'ask');
    pane.classList.toggle('cs-all', view === 'all');
    pane.classList.toggle('cs-ask', view === 'ask');
    pane.classList.remove('cs-fell');
    real.show(...((q && q.real) || []));
    slip.hidden = !q;
    A.note(
      (view === 'all' ? 'Select a climber to look closer. ' : '') +
        '3D rendering that shows the ideas, not climbing instruction.',
    );
    slip.textContent = 'Slip';
    if (q)
      one.cv.setAttribute(
        'aria-label',
        `Illustration of ${q.name.toLowerCase()} climbing. ${q.line}.`.replace('bouldering climbing', 'bouldering'),
      );
    write();
    redraw();
  }
  function fall() {
    real.close();
    pane.classList.add('cs-fell');
    const now = (let_go = performance.now() - (calm() ? FALL * 2 : 0));
    slip.textContent = 'Climb again';
    setTimeout(() => here() && let_go === now && stop(), calm() ? 0 : FALL + 150);
    redraw();
  }
  function stop() {
    caught = true;
    write();
    redraw();
  }
  function again() {
    pane.classList.remove('cs-fell');
    let_go = 0;
    caught = false;
    slip.textContent = 'Slip';
    write();
    redraw();
  }
  function write() {
    box.textContent = '';
    const q = styleOf(view);
    if (view === 'ask') return question();
    if (!q) return;
    para(box, q.when, 'al-when');
    H('h3', {}, box, q.id === 'boulder' ? q.name : q.name + ' climbing');
    if (caught) {
      const r = para(box, '', 'cl-res holds');
      r.setAttribute('role', 'status');
      H('strong', {}, r, q.slip[0]);
      r.append(q.slip[1]);
    } else q.p.forEach(t => para(box, t));
    const l = para(box, '');
    H('strong', {}, l, 'From the ground: ');
    l.append(q.look);
    const [words, to] = q.more;
    btn(box, words, () => (to.startsWith('cl_') ? openPhoto(to) : A.go(to)));
    credit((caught && q.slipSrc) || q.src);
  }
  function credit(keys) {
    const s = para(box, keys.length > 1 ? 'Sources: ' : 'Source: ', 'al-cr');
    keys.map(sourceOf).forEach(([name, url], i) => {
      if (i) s.append('; ');
      H('a', { href: url, target: '_blank', rel: 'noopener' }, s, name);
    });
  }
  // two or three questions that lead to the name of the style
  function question() {
    const q = ASK[ask];
    para(box, 'Look up from the ground', 'al-when');
    if (q) {
      H('h3', {}, box, q.q);
      const w = H('div', { class: 'cs-a' }, box);
      q.a.forEach(([words, to]) =>
        btn(w, words, () => {
          ask = to;
          write();
          redraw();
          box.querySelector('h3').focus();
        }),
      );
      box.querySelector('h3').tabIndex = -1;
      if (ask === 'rope') para(box, 'Answer two or three questions about a climber to find the name of the style.');
    } else {
      const found = styleOf(ask.slice(1)),
        s = found || SOLO;
      H(
        'h3',
        { tabindex: -1 },
        box,
        found
          ? `This is ${found.id === 'boulder' ? 'bouldering' : found.name.toLowerCase() + ' climbing'}.`
          : 'This is free soloing.',
      );
      para(box, found ? found.p[0] : s.p);
      if (found) btn(box, 'See it up close', () => go(found.id));
      else btn(box, s.more[0], () => A.go(s.more[1]));
      credit(s.src);
    }
    if (ask !== 'rope')
      btn(box, 'Start again', () => {
        ask = 'rope';
        write();
        redraw();
      });
  }

  // ---------- the pictures
  // four climbers side by side. Each is a button that opens its style
  function four(host) {
    H('p', { class: 'cs-free' }, host, 'Free climbing: only hands and feet move the climber up');
    H('p', { class: 'cs-aid' }, host, 'Aid: the gear does, too');
    STYLES.forEach((q, i) => {
      const b = H('button', { type: 'button', class: 'cs-p' }, host);
      panels[q.id] = canvas(b, (x, W, h) => panel(x, W, h, q, i), { 'aria-hidden': 'true', role: 'presentation' });
      const w = H('span', { class: 'cs-w' }, b);
      H('small', {}, w, q.id === 'aid' ? 'Aid climbing' : 'Free climbing');
      H('strong', {}, w, q.name);
      H('span', {}, w, q.line);
      H('span', {}, w, `A fall is caught by ${q.net.replace(/^(The|Pads|A) /, m => m.toLowerCase())}`);
      b.addEventListener('click', () => go(q.id));
    });
  }
  function panel(x, W, h, q, i) {
    const out = view === 'ask' && !possible(q.id);
    paint(x, W, h, q, reach(i * 1.7));
    if (out) {
      x.fillStyle = 'rgba(12, 22, 24, 0.80)';
      x.fillRect(0, 0, W, h);
    }
    const b = panels[q.id] && panels[q.id].cv.parentNode;
    if (b) b.classList.toggle('out', out);
  }
  function possible(id) {
    return ASK[ask] ? ASK[ask].left.includes(id) : ask === '=' + id;
  }

  // where the climber is in the round of reaching up and coming back: 0 to 1
  function reach(late = 0) {
    if (calm()) return 0;
    let t = ((performance.now() - t0) / 1000 + late) % ROUND;
    if (t < REACH[3]) return 0;
    t -= REACH[3];
    if (t < REACH[0]) return t / REACH[0];
    t -= REACH[0];
    if (t < REACH[1]) return 1;
    return Math.max(0, 1 - (t - REACH[1]) / REACH[2]);
  }
  // The place, and over it the climber at one moment. k: 0 to 1 through the moments of `part`.
  // Gives a function that turns a place in the picture into a place on the canvas.
  function paint(x, W, h, q, k, part = 'up') {
    const d = D[q.id],
      a = art[q.id],
      s = Math.max(W / d.w, h / d.h),
      [from, to] = d.see,
      middle = (to - from) * d.w * s <= W ? (from + to) / 2 : d.marks.start[0],
      left = clamp(W / 2 - middle * d.w * s, W - d.w * s, 0),
      top = (h - d.h * s) / 2;
    x.fillStyle = '#5c676a';
    x.fillRect(0, 0, W, h);
    if (a) {
      x.drawImage(a.plate, left, top, d.w * s, d.h * s);
      const list = d[part],
        at = clamp(k, 0, 1) * (list.length - 1),
        i = Math.floor(at),
        mix = at - i;
      // between two moments one of them is whole and the other comes or goes
      const [first, second, part2] = mix < 0.5 ? [i, i + 1, mix * 2] : [i + 1, i, 2 - mix * 2];
      moment(first, 1);
      if (part2 > 0.03 && list[second]) moment(second, part2);
      function moment(n, alpha) {
        const [sx, sy, w, hh, l, t] = list[n];
        x.globalAlpha = alpha;
        x.drawImage(a.sheet, sx, sy, w, hh, left + (l / d.f) * s, top + (t / d.f) * s, (w / d.f) * s, (hh / d.f) * s);
        x.globalAlpha = 1;
      }
    }
    return ([u, v]) => [left + u * d.w * s, top + v * d.h * s];
  }
  function single(x, W, h) {
    const q = styleOf(view);
    if (!q || !W) return;
    const d = D[q.id],
      u = let_go ? (performance.now() - let_go) / FALL : -1,
      at = paint(x, W, h, q, u < 0 ? reach() : u, u < 0 ? 'up' : 'fall');
    label(x, 'Illustration', 12, h - 12, { s: 15, c: WHITE, halo: HALO });
    if (u < 0)
      q.gear.forEach(([place, name, side, away]) => {
        const [px, py] = at(d.marks[place]);
        // on a phone the lower corners belong to the word “Illustration” and to the photograph
        const low = W < 520 ? h - (side === 'left' ? 40 : 118) : h;
        tag(x, name, [px, py], side, away * h, Math.min(py, low));
      });
    if (!caught) return;
    // what caught the climber, and how far it was
    const [cx, cy] = at(d.marks[d.catch]);
    x.strokeStyle = GOLD;
    x.lineWidth = 3;
    x.beginPath();
    x.arc(cx, cy, 15, 0, 7);
    x.stroke();
    const [sx, sy] = at(d.marks.start),
      ey = at(d.marks.end)[1],
      sg = q.ruler === 'left' ? -1 : 1,
      rx = clamp(sx + sg * h * 0.24, 60, W - 60);
    x.setLineDash([5, 5]);
    x.lineWidth = 2;
    x.strokeStyle = WHITE;
    x.beginPath();
    [sy, ey].forEach(y => {
      x.moveTo(rx - 14, y);
      x.lineTo(rx + 14, y);
    });
    x.stroke();
    x.setLineDash([]);
    x.beginPath();
    x.moveTo(rx, sy);
    x.lineTo(rx, ey - 2);
    x.moveTo(rx - 7, ey - 12);
    x.lineTo(rx, ey - 2);
    x.lineTo(rx + 7, ey - 12);
    x.stroke();
    const how = { s: 17, w: 650, c: WHITE, halo: HALO };
    if (W < 520) label(x, `about ${d.feet} feet`, rx, sy - 10, { ...how, a: 'center' });
    else label(x, `about ${d.feet} feet`, rx + sg * 14, (sy + ey) / 2 + 5, { ...how, a: sg < 0 ? 'right' : 'left' });
  }
  // the name of a piece of gear beside it, with a line to the place
  function tag(x, name, [px, py], side, away, ey) {
    const sg = side === 'left' ? -1 : 1,
      ex = px + sg * away;
    x.strokeStyle = WHITE;
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(px + sg * 6, py);
    x.lineTo(ex, ey);
    x.stroke();
    x.beginPath();
    x.arc(px, py, 4.5, 0, 7);
    x.fillStyle = WHITE;
    x.fill();
    label(x, name, ex + sg * 6, ey + 6, { s: 17, w: 650, a: side === 'left' ? 'right' : 'left', c: WHITE, halo: HALO });
  }
}
