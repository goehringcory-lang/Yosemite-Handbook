// The film "How Yosemite formed", and a magma chamber to fill by hand.
// The pictures of the film were made in Blender (scripts/making/). This file plays it, lets the reader pull it back and
// forth on its timeline or on the picture itself, and lays the names of things over it.
import { H } from '../chart.js';
import { env } from '../kit.js';
import { LZ, file, net } from '../data.js';
import { CHAPTERS, LENGTH, chapterAt, time, at, ageInWords, clamp } from './story.js';
import { chamber } from './chamber.js';

const OPENING = at('repeat', 0.62), // the second that is shown before anyone presses Play
  WIDE = 16 / 9; // the shape of the film
// a color for each chapter: water, plate, hot rock, cold rock, worn land, river, ice, forest
const TONES = {
  sea: '#2f6f8f',
  plate: '#3c4f52',
  first: '#b8501c',
  repeat: '#d06a1a',
  quiet: '#6f6a66',
  worn: '#8a6d4b',
  tilt: '#74553a',
  river: '#2c7a74',
  ice: '#4f86ad',
  today: '#4a7a3a',
};
const WEB = location.protocol.startsWith('http'); // the website keeps a sharper film in files of its own
const ages = c => [c.clock[0][1], c.clock.at(-1)[1]];
// the sides on which a name can stand beside its place, best one first
const SIDES = {
  up: ['up', 'down', 'right', 'left'],
  down: ['down', 'up', 'right', 'left'],
  left: ['left', 'right', 'up', 'down'],
  right: ['right', 'left', 'up', 'down'],
};
const GAP = 25; // from a place to its name, in pixels

function film() {
  const { A } = env,
    F = LZ('film'),
    live = document.querySelector('#read');
  let t = OPENING, // the second that the reader asked for
    seen = -1, // the second of the picture on the screen
    due = false, // the reader's wish is still waiting, because the browser is busy with the one before it
    playing = false,
    touched = false,
    open = true,
    own = '', // the address of the film inside this browser, where the handbook is one file
    shown = '',
    size = [1, 1, 0, 0], // how large the film is drawn, and where its upper left corner lies
    free = { l: 0, r: 0, t: 0, b: 0, no: [0, 0, 0, 0] }; // the part of the film on which names can stand
  const parts = {};
  A.room(470); // the words and the timeline stand on the picture, so it has to be high

  A.pane(host => {
    const box = H('div', { class: 'vfbox' }, host),
      v = (parts.v = H('video', { playsinline: '', preload: WEB ? 'metadata' : 'auto', poster: F.still }, box));
    v.setAttribute('aria-label', 'Film: how Yosemite formed. The words of each part stand below.');
    v.muted = v.defaultMuted = true;
    v.disablePictureInPicture = true;
    parts.names = H('div', { class: 'vfnames', 'aria-hidden': 'true' }, box);
    F.names.forEach(n => {
      n.e = H('div', { class: 'vfname to-' + n.s, hidden: '' }, parts.names);
      n.box = H('span', {}, n.e);
      H('b', {}, n.box, n.t);
      if (n.u) H('small', {}, n.box, n.u);
    });
    parts.big = H('button', { type: 'button', class: 'filmplay' }, box, 'Play the film');
    parts.hint = H('p', { class: 'filmhint' }, box, 'Or pull the picture sideways');
    parts.big.addEventListener('click', () => {
      set(0);
      play(true);
    });
    v.addEventListener('loadedmetadata', () => touched && seek());
    v.addEventListener('seeked', () => {
      seen = v.currentTime;
      if (due) seek();
      else label();
      if (playing && v.paused) start(); // it ran out before it was sent back
    });
    v.addEventListener('pause', () => playing && !v.seeking && !due && play(false));
    // a film that breaks down on the way: go on with the next one on the list
    v.addEventListener('error', () => {
      if (!v.error || !open) return;
      [...v.children].find(q => q.src === v.currentSrc)?.remove();
      if (!v.children.length) return lost();
      play(false);
      v.load();
    });
    // on a slow connection the handbook says that something is still on its way
    const wait = () => {
      if (!WEB || parts.late) return;
      net.watch(new Promise(done => (parts.late = done)));
      const come = () => {
        parts.late?.();
        parts.late = null;
      };
      ['playing', 'canplay', 'seeked', 'pause', 'emptied'].forEach(e => v.addEventListener(e, come, { once: true }));
    };
    ['waiting', 'seeking'].forEach(e => v.addEventListener(e, wait));
    // press the picture to stop or go on, pull it sideways to move through time
    let from = null;
    v.addEventListener('pointerdown', e => {
      from = { x: e.clientX, t, id: e.pointerId, was: playing, far: false };
    });
    v.addEventListener('pointermove', e => {
      if (!from) return;
      if (!from.far && Math.abs(e.clientX - from.x) > 5) {
        from.far = true;
        from.t = t;
        play(false);
        v.setPointerCapture(from.id);
      }
      if (from.far) set(from.t + ((e.clientX - from.x) / host.clientWidth) * 0.4 * LENGTH);
    });
    v.addEventListener('pointerup', () => {
      if (from && !from.far && touched) play(!from.was);
      from = null;
    });
    v.addEventListener('pointercancel', () => (from = null));
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    A.on(() => ro.disconnect());
  }, 'game vf');
  controls();
  text();
  A.keys(e => {
    if (e.key !== ' ' || e.target.closest('button, a')) return false;
    e.preventDefault();
    play(!playing);
    return true;
  });
  load();

  // ---------- the film itself
  async function load() {
    const list = WEB ? [...F.large] : [];
    if (F.small.startsWith('data:')) {
      const film = await file(F.small);
      if (!open) return;
      own = URL.createObjectURL(new Blob([film], { type: F.type }));
      list.push([own, F.type]);
    }
    list.push([F.small, F.type]); // in the one file: the same film once more, for browsers that cannot read it the other way
    const can = list.filter(q => parts.v.canPlayType(q[1]));
    if (!can.length) return lost();
    can.forEach(([src, type]) => H('source', { src, type }, parts.v));
    parts.v.lastChild.addEventListener('error', lost); // the browser has tried them all
    parts.v.load();
    if (playing) start(); // someone pressed Play before the film was here
  }
  function lost() {
    if (!open || parts.lost) return;
    play(false);
    touch();
    parts.v.replaceChildren();
    parts.v.load(); // back to the still picture
    parts.lost = H(
      'p',
      { class: 'filmhint' },
      parts.v.parentNode,
      'The film cannot be shown here. Pull the timeline to read its ten parts.',
    );
  }
  A.on(() => {
    open = playing = false;
    parts.v.pause();
    parts.v.replaceChildren();
    parts.v.load();
    if (own) URL.revokeObjectURL(own);
    live.setAttribute('aria-live', 'polite');
  });
  // the newest wish wins: while the browser still looks for one second, it is not sent to the next
  function seek() {
    const v = parts.v;
    due = v.readyState < 1 || v.seeking;
    if (due) return;
    if (Math.abs(v.currentTime - t) > 0.02) v.currentTime = Math.min(t, (v.duration || LENGTH) - 0.02);
    else {
      seen = v.currentTime;
      label();
    }
  }
  function set(s) {
    touch();
    t = clamp(s, 0, LENGTH);
    text();
    seek();
  }
  function touch() {
    if (touched) return;
    touched = true;
    parts.v.preload = 'auto';
    parts.big.remove();
    parts.hint.remove();
  }
  function play(on) {
    const v = parts.v;
    if (on && parts.lost) return;
    if (on && (!touched || t >= LENGTH - 0.1)) set(0);
    playing = on;
    parts.play.textContent = on ? 'Pause' : 'Play';
    parts.play.classList.toggle('on', on);
    live.setAttribute('aria-live', on ? 'off' : 'polite'); // a voice need not read out every passing year
    if (!on) return v.pause();
    start();
    requestAnimationFrame(run);
  }
  function start() {
    const go = parts.v.play();
    if (go) go.catch(e => open && e.name === 'NotAllowedError' && play(false));
  }
  function run() {
    if (!playing || !open) return;
    const v = parts.v;
    if (v.readyState && !v.seeking && !due) {
      t = seen = v.currentTime;
      text();
      label();
      if (v.ended || t >= LENGTH - 0.03) return play(false);
    }
    requestAnimationFrame(run);
  }

  // ---------- the names on the film
  function fit() {
    const W = parts.names.clientWidth,
      Hh = parts.names.clientHeight;
    if (!W || !Hh) return;
    size = frame(Math.max(0, seen), W, Hh);
    parts.v.style.objectPosition = `${size[0] > W ? (-size[2] / (size[0] - W)) * 100 : 50}% 50%`;
    if (seen >= 0) label(true);
  }
  // how large the film is drawn at one second, and where its upper left corner lies: on a phone its sides are cut off
  function frame(s, W, Hh) {
    const w = Math.max(W, Hh * WIDE),
      h = w / WIDE;
    return [w, h, -clamp(focus(s) * w - W / 2, 0, w - W), (Hh - h) / 2];
  }
  function focus(s) {
    const i = F.focus.findIndex(q => q[0] >= s);
    if (i < 1) return F.focus.at(i)[1];
    const [a, b] = [F.focus[i - 1], F.focus[i]];
    return a[1] + ((b[1] - a[1]) * (s - a[0])) / (b[0] - a[0]);
  }
  // the part of the film that the headline, the timeline, and the button for the table leave free
  function measure() {
    const W = parts.names.clientWidth,
      Hh = parts.names.clientHeight;
    if (!W || !Hh) return;
    const q = parts.names.getBoundingClientRect(),
      r = live.getBoundingClientRect(),
      b = document.querySelector('#tblbtn').getBoundingClientRect(),
      beside = r.left < q.left - 40; // the words stand beside the film, not on it
    free = {
      l: beside ? Math.max(8, r.right - q.left + 10) : 8,
      r: W - 8,
      t: beside ? 8 : r.bottom - q.top + 6,
      b: Math.min(Hh, parts.rib.getBoundingClientRect().top - q.top) - 8,
      no: [b.left - q.left - 6, b.top - q.top - 6, b.right - q.left + 6, b.bottom - q.top + 6],
    };
    // each name takes the first side on which it stays in the free part nearly all of its time
    F.names.forEach(n => {
      n.e.hidden = false;
      n.w = n.box.offsetWidth;
      n.h = n.box.offsetHeight;
      n.e.hidden = true;
      let best = -1;
      SIDES[n.s].forEach(side => {
        let good = 0;
        for (let i = 0; i < n.p.length; i += 2) {
          const s = Math.min(n.b, n.a + (i / 2) * F.step);
          if (room(n, side, spot(n, s, frame(s, W, Hh)))) good++;
        }
        if (best < 0 || (best < 0.85 * (n.p.length / 2) && good > best)) [best, n.side] = [good, side];
      });
      n.e.className = 'vfname to-' + n.side;
    });
    fit();
  }
  // where the place of a name lies at one second
  function spot(n, s, [w, h, x0, y0]) {
    const k = Math.min(n.p.length / 2 - 1.001, (s - n.a) / F.step),
      i = Math.floor(k),
      f = k - i,
      p = j => (n.p[2 * i + j] * (1 - f) + n.p[2 * i + 2 + j] * f) / 1000;
    return [x0 + p(0) * w, y0 + p(1) * h];
  }
  // the box that a name would fill on one side of its place, or null if something else stands there
  function room(n, side, [x, y]) {
    if (x < Math.max(5, free.l - 20) || x > free.r || y < 5 || y > free.b) return null;
    let l = side === 'left' ? x - GAP - n.w : side === 'right' ? x + GAP : x - n.w / 2;
    if (side === 'up' || side === 'down')
      l += clamp(free.l - l, 0, n.w / 2 - 14) - clamp(l + n.w - free.r, 0, n.w / 2 - 14);
    const t = side === 'up' ? y - GAP - n.h : side === 'down' ? y + GAP : y - n.h / 2,
      o = [l, t, l + n.w, t + n.h];
    return l < free.l - 1 || o[2] > free.r + 1 || t < free.t || o[3] > free.b || meet(o, free.no) ? null : o;
  }
  const meet = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  function label(fitted) {
    if (!fitted && size[0] > parts.names.clientWidth + 1) return fit(); // on a phone the film slides sideways behind its frame
    const taken = [];
    F.names.forEach(n => {
      const on = touched && !parts.lost && seen >= n.a && seen <= n.b;
      if (n.e.hidden === on) n.e.hidden = !on;
      if (!on) return;
      const [x, y] = spot(n, seen, size),
        o = room(n, n.side, [x, y]),
        ok = o && !taken.some(q => meet(o, q));
      n.e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      n.e.style.opacity = ok ? clamp(Math.min((seen - n.a) * 3, (n.b - seen) * 3)).toFixed(2) : 0;
      if (!ok) return;
      taken.push(o);
      n.box.style.left = (o[0] - x).toFixed(1) + 'px';
      n.box.style.top = (o[1] - y).toFixed(1) + 'px';
    });
  }

  // ---------- the timeline and the words
  function controls() {
    parts.words = H('div', { class: 'vfwords' });
    const ctl = A.btn('Play', () => play(!playing), true).parentNode;
    parts.play = ctl.lastChild;
    parts.play.classList.add('vfplay');
    ctl.prepend(parts.words);
    const jump = by => {
      const i = CHAPTERS.indexOf(chapterAt(t)) + by;
      play(false);
      set(CHAPTERS[clamp(i, 0, CHAPTERS.length - 1)].from + 0.05);
    };
    A.btn('Back', () => jump(t - chapterAt(t).from > 1.5 ? 0 : -1));
    A.btn('Next', () => jump(1));
    // the timeline: a part for each chapter, with the browser's own slider on top of it
    const rib = (parts.rib = H('div', { class: 'rib' }, ctl)),
      row = H('div', { class: 'ribs', 'aria-hidden': 'true' }, rib);
    CHAPTERS.forEach(c =>
      H('b', {}, H('i', { style: `flex:${c.long} 0 0;background:${TONES[c.id]}`, 'data-c': c.id }, row), c.name),
    );
    parts.dim = H('u', { 'aria-hidden': 'true' }, rib);
    parts.range = H('input', { type: 'range', min: 0, max: LENGTH * 10, step: 1, 'aria-label': 'Time' }, rib);
    parts.range.addEventListener('input', () => {
      play(false);
      set(parts.range.value / 10);
    });
    parts.row = row;
    // the same chapters as long as they really were
    const real = H('div', { class: 'real' }, ctl);
    H('span', {}, real, 'As long as it really took');
    const bar = H('div', { class: 'reals', role: 'img', 'aria-label': 'The same ten parts at true scale' }, real);
    CHAPTERS.forEach(c => {
      const [a, b] = ages(c);
      H('i', { style: `flex:${a - b} 0 0;background:${TONES[c.id]}` }, bar);
    });
    parts.mark = H('u', {}, bar);
    // words: all of them lie on top of each other, so that nothing moves when they change
    const words = (id, text, sure) => {
      const d = H('div', { 'data-c': id }, parts.words);
      H('p', {}, d, text);
      H('p', { class: 'dim' }, d, sure);
    };
    words(
      'open',
      'An ocean plate sinks. Magma rises and cools into granite. Mountains wear away, the range tilts, and rivers and glaciers carve Yosemite Valley.',
      'This film is an interpretive reconstruction, built from measured terrain, rock ages, and published studies.',
    );
    CHAPTERS.forEach(c => words(c.id, c.text, c.sure));
    A.table(
      ['When', 'What happened', 'How sure'],
      CHAPTERS.map(c => {
        const [a, b] = ages(c);
        return [
          b ? `${ageInWords(a)} to ${ageInWords(b).toLowerCase()}` : `${ageInWords(a)} to today`,
          `${c.title}. ${c.text}`,
          c.sure,
        ];
      }),
      'the ten parts',
    );
  }
  function text() {
    const c = chapterAt(t),
      age = ageInWords(time(t)),
      id = touched ? c.id : 'open',
      now = touched ? age + id : id;
    parts.range.value = Math.round(t * 10);
    parts.range.setAttribute('aria-valuetext', `${age}. ${c.title}`);
    parts.dim.style.left = (t / LENGTH) * 100 + '%';
    parts.mark.style.left = clamp((500 - time(t)) / 500) * 100 + '%';
    if (shown === now) return;
    if (touched) A.read(age, c.title);
    else A.read('500 million years', 'in two minutes');
    if (!shown.endsWith(id))
      [...parts.row.children, ...parts.words.children].forEach(e => e.classList.toggle('on', e.dataset.c === id));
    if (!shown.endsWith(id)) requestAnimationFrame(() => open && measure());
    shown = now;
  }
}

export const MS = { making_film: film, making_chamber: chamber };
