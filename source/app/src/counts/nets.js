// A season at the banding stations: draw birds out of the nets of 2025 and see how long it takes until the order is right.
import { H, fmt } from '../chart.js';
import { env, canvas, calm, clamp, words } from '../kit.js';
import { songbird } from './birds.js';
import { panel } from './common.js';

// name, birds caught in 2025, how to draw it
const KINDS = [
  ['Oregon Junco', 381, { back: '#7a5a44', belly: '#e9e3da', head: '#3b3a3c', wing: '#5f4a3b' }],
  ['Song Sparrow', 372, { back: '#8a6a4c', belly: '#e6dcc9', wing: '#6e5139', cap: '#7a4f33', streak: '#5d4330' }],
  ['Lesser Goldfinch', 324, { back: '#5f6a35', belly: '#f0cf3f', wing: '#23252a', cap: '#1d1f22', bar: '#ffffff' }],
  ['MacGillivray’s Warbler', 250, { back: '#6d7430', belly: '#e9cf49', head: '#6f7c86', wing: '#666c33' }],
  ['Orange-crowned Warbler', 170, { back: '#8a8740', belly: '#cfc26a', head: '#9a9560' }],
  ['Northern Yellow Warbler', 112, { back: '#d9b52e', belly: '#f3d64b', wing: '#a88d26' }],
  ['Lincoln’s Sparrow', 104, { back: '#8b7556', belly: '#ddd2bd', head: '#9a917d', cap: '#7a4b30', streak: '#54412f' }],
  ['Purple Finch', 76, { back: '#8d4a55', belly: '#e6c9c6', head: '#b4445a', wing: '#6a4540' }],
  ['Audubon’s Warbler', 70, { back: '#5d6d7e', belly: '#e5e6e2', wing: '#3f4c5a', cap: '#e4c23c', bib: '#f0cf3f' }],
  ['Spotted Towhee', 61, { back: '#1f2022', belly: '#a9512a', head: '#1c1c1e', wing: '#242426', bar: '#ffffff' }],
]; // prettier-ignore
const ALL = 2667,
  REST = ALL - KINDS.reduce((sum, k) => sum + k[1], 0),
  OTHER = { back: '#8f938f', belly: '#dfe0db', wing: '#71756f' };

export function nets() {
  const { A } = env;
  A.tall(640);
  let bag = [],
    out = 0,
    count = [],
    last = [],
    rows = [],
    g,
    timer = 0;

  // all birds of the season, in a random order
  function shuffle() {
    bag = [];
    KINDS.forEach((k, i) => bag.push(...Array(k[1]).fill(i)));
    bag.push(...Array(REST).fill(KINDS.length));
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    out = 0;
    count = Array(KINDS.length + 1).fill(0);
    last = [];
  }

  function open(n) {
    const now = bag.slice(out, out + n);
    now.forEach(k => count[k]++);
    out += now.length;
    last = now.slice(-12).map((k, i) => ({ k, at: i, t: Math.random(), u: Math.random(), flip: Math.random() > 0.5 }));
    show();
  }

  function show() {
    const most = Math.max(6, ...count.slice(0, KINDS.length)),
      lead = Math.max(...count.slice(0, KINDS.length)),
      first = KINDS.filter((k, i) => count[i] === lead);
    rows.forEach(([bar, number], i) => {
      bar.style.width = `${(count[i] / most) * 100}%`;
      number.textContent = fmt(count[i]);
    });
    if (!out) A.read('The nets are open', 'It is an hour after sunrise. Check the nets and see who is in them.');
    else if (out >= ALL)
      A.read('The whole season: 2,667 birds', 'These are the real numbers of 2025. The junco wins, by nine birds. All other kinds together make 747.'); // prettier-ignore
    else
      A.read(
        `${fmt(out)} bird${out === 1 ? '' : 's'} so far`,
        first.length > 1 || !lead
          ? 'Two or more kinds share the first place.'
          : `The ${first[0][0]} leads with ${fmt(lead)}. ${first[0] === KINDS[0] ? 'Will it stay in front?' : 'At the end of the real season it was the junco.'}`,
      );
    if (g) g.redraw();
  }

  function draw(x, W, Hh) {
    const sky = x.createLinearGradient(0, 0, 0, Hh);
    sky.addColorStop(0, '#f3c9a2');
    sky.addColorStop(0.55, '#dfe3cf');
    sky.addColorStop(1, '#8aa36f');
    x.fillStyle = sky;
    x.fillRect(0, 0, W, Hh);
    // willows behind the net
    for (let k = 0; k < 26; k++) {
      const a = ((k * 0.618) % 1) * W,
        s = Hh * (0.16 + ((k * 0.37) % 1) * 0.16);
      x.fillStyle = ['#6d8a55', '#5d7a4c', '#7c975f'][k % 3];
      x.beginPath();
      x.ellipse(a, Hh * 0.82, s * 0.5, s, 0, 0, 7);
      x.fill();
    }
    x.fillStyle = '#a9b76f';
    x.fillRect(0, Hh * 0.86, W, Hh * 0.14);
    const l = W * 0.06,
      r = W * 0.94,
      bottom = Hh * 0.86,
      top = Math.min(Math.max(Hh * 0.14, panel().bottom + 18), bottom - 90);
    // the net: fine threads in four long pockets
    x.strokeStyle = 'rgba(40,44,40,.22)';
    x.lineWidth = 0.7;
    x.beginPath();
    for (let a = l; a <= r; a += 7) {
      x.moveTo(a, top);
      x.lineTo(a, bottom);
    }
    for (let b = top; b <= bottom; b += 7) {
      x.moveTo(l, b);
      x.lineTo(r, b);
    }
    x.stroke();
    x.strokeStyle = 'rgba(40,44,40,.75)';
    x.lineWidth = 1.6;
    const row = (bottom - top) / 3;
    for (let k = 0; k < 4; k++) {
      x.beginPath();
      x.moveTo(l, top + row * k);
      x.quadraticCurveTo(W / 2, top + row * k + 9, r, top + row * k);
      x.stroke();
    }
    x.fillStyle = '#6a5d4a';
    [l, r].forEach(a => x.fillRect(a - 3, top - 14, 6, bottom - top + 40));
    // the birds of the last check
    const s = clamp(Math.min(W / 6.2, row * 0.86), 26, 92);
    last.forEach(({ k, at, t, u, flip }) => {
      const a = l + (r - l) * ((at % 4) + 0.5 + (u - 0.5) * 0.36) * 0.25,
        b = top + row * (Math.floor(at / 4) + 1) + 3;
      songbird(x, a, b, s, k < KINDS.length ? KINDS[k][2] : OTHER, { flip, turn: (t - 0.5) * 0.5 });
    });
    if (!out) words(x, 'Nobody yet', W / 2, Hh * 0.5, { s: 24, w: 700, a: 'center', c: '#3a4438' });
  }

  A.pane(host => {
    const v = H('div', { class: 'v netv' }, host),
      t = H('div', { class: 't nett' }, host);
    const list = H('ol', { class: 'netl' }, t);
    rows = [...KINDS.map(k => k[0]), 'All other kinds'].map((name, i) => {
      const li = H('li', { class: i === KINDS.length ? 'rest' : '' }, list),
        pic = H('canvas', { width: 64, height: 52, 'aria-hidden': 'true' }, li),
        look = i < KINDS.length ? KINDS[i][2] : OTHER,
        p = pic.getContext('2d');
      songbird(p, 32, 49, 44, look);
      H('span', {}, li, name);
      const bar = i < KINDS.length ? H('i', {}, H('b', {}, li)) : H('em', {}, li);
      return [bar, H('output', {}, li)];
    });
    g = canvas(v, draw, { 'aria-label': 'A fine net between two poles in a meadow at sunrise, with the birds of the last check' }); // prettier-ignore
  }, 'duo');
  const stop = () => {
    cancelAnimationFrame(timer);
    timer = 0;
  };
  A.on(stop);
  A.btn('Check the nets', () => (stop(), open(12)), true);
  A.btn('One good morning', () => (stop(), open(90)));
  A.btn('The whole season', () => {
    stop();
    if (calm()) return open(ALL);
    const step = () => {
      open(Math.max(6, Math.round(ALL / 110)));
      if (out < ALL) timer = requestAnimationFrame(step);
    };
    step();
  });
  A.btn('Start again', () => {
    stop();
    shuffle();
    show();
  });
  A.note(
    'All 2,667 birds that the crews caught in the park in 2025 are in this net. Only their order is made up, and it is new every time. The real nets stand in mountain meadows from May to August.',
  );
  A.table(
    ['Kind', 'Caught in 2025', 'Share of all birds'],
    [...KINDS.map(k => [k[0], k[1]]), ['All other kinds', REST]].map(([n, v]) => [n, v, `${((v / ALL) * 100).toFixed(1)}%`]), // prettier-ignore
    'the counts',
  );
  shuffle();
  show();
}
