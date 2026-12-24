// The tree of life: every species card of the handbook as a leaf on one wheel. The rings are the ranks from kingdom to
// species, and the photographs stand around the rim. Press a branch to go down to it, and the middle to go up again.
// Beside the wheel the same way stands in words. The branches come from tree.json (scripts/life/build_tree.py).
import { H } from '../chart.js';
import { canvas, words, calm, clamp, meets } from '../kit.js';
import { A, btn, para } from '../tool.js';
import { pageName, photoOf } from '../field/cards.js';
import TREE from './tree.json';

const RANKS = ['Life', 'Kingdom', 'Phylum', 'Class', 'Order', 'Family', 'Genus', 'Species'];
const LAST = RANKS.length - 1;
const COLOR = { Animalia: '#f2b35b', Plantae: '#7ccf8a', Fungi: '#c79bf2' };
// branches that a page of the handbook is about
const PAGES = {
  Mammalia: 'mammals',
  Aves: 'birds',
  Amphibia: 'water',
  Actinopterygii: 'water',
  Reptilia: 'small',
  Arthropoda: 'small',
  Mollusca: 'small',
  Plantae: 'plants',
  Pinopsida: 'forest',
  Chiroptera: 'bats',
  Fungi: 'plants',
};
const TURN = 2 * Math.PI,
  GAP = 0.5, // the open piece at the top of the wheel, where the names of the rings stand
  FACE = 72, // the size of a small round photograph
  STEP = [0, 1, 1, 1, 1, 2, 1, 2, 3, 2], // for 1, 2, 3 … rows of photographs: how many rows further the next one stands
  TIME = 750; // milliseconds from one branch to the next

// ---------- the tree: each branch knows its leaves, which stand side by side, and its cards
const LEAVES = [];
function grow([latin, name, ...more], depth, up, color) {
  const tip = typeof more[0] === 'string' && more.length === 1;
  const node = { latin, name, depth, up, color: color || COLOR[latin], kids: [], from: LEAVES.length, own: [] };
  if (tip) {
    node.tip = true;
    node.own = [more[0]];
    LEAVES.push(node);
  } else {
    node.line = more[0];
    node.own = more[1];
    node.kids = more[2].map(q => grow(q, depth + 1, node, node.color));
  }
  node.to = LEAVES.length;
  node.cards = new Set([...node.own, ...node.kids.flatMap(k => [...k.cards])]);
  return node;
}
export const ROOT = {
  latin: '',
  name: 'Life in Yosemite',
  line: 'Every plant, animal, and fungus in this handbook, sorted the way scientists sort them: by who is related to whom.',
  depth: 0,
  up: null,
  color: '#dfeaf0',
  own: [],
  from: 0,
};
ROOT.kids = TREE.map(q => grow(q, 1, ROOT));
ROOT.to = LEAVES.length;
ROOT.cards = new Set(ROOT.kids.flatMap(k => [...k.cards]));

const NODES = [];
(function walk(n) {
  NODES.push(n);
  n.kids.forEach(walk);
})(ROOT);
const pathOf = n => (n ? [...pathOf(n.up), n] : []);
export const slugOf = n => n.latin.toLowerCase().replace(/[^a-z]+/g, '-');
export const branchNamed = slug => NODES.find(n => n.depth && !n.tip && slugOf(n) === slug);
// a rank with only one branch below it is passed over: the next choice is further down
const land = n => {
  while (n.kids.length === 1 && !n.kids[0].tip) n = n.kids[0];
  return n;
};
const above = n => {
  let q = n.up;
  while (q && q.up && q.kids.length === 1) q = q.up;
  return q;
};
// the cards of a branch, with those of the passed-over ranks above it
export const cardsUnder = n => {
  let q = n;
  while (q.up && q.up.depth && q.up.kids.length === 1) q = q.up;
  return q.cards;
};
// the smallest branch that holds these cards (a few may stand elsewhere, such as snow algae among the lichens)
export const branchOf = names => {
  let n = ROOT;
  for (;;) {
    const next = n.kids.find(k => !k.tip && names.filter(c => k.cards.has(c)).length > names.length * 0.85);
    if (!next) return n;
    n = next;
  }
};

// all: name of a card → the card. pick(branch): a branch was chosen. open(card): show this card
export function lifeTree(host, all, { pick, open }) {
  const box = H('div', { class: 'tol', 'data-theme': 'dark' }, host),
    wheel = H('div', { class: 'tol-wheel' }, box),
    side = H('div', { class: 'tol-side' }, box),
    tip = H('div', { class: 'tol-tip', hidden: '' }, wheel);
  let here = ROOT, // the branch in the middle
    chosen = null, // the species that was pressed
    lit = null, // the cards that a filter left, or null for all
    over = null, // what the pointer is on
    view = { a: 0, b: LEAVES.length, d: 0, o: 0 }, // the leaves around, the rank in the middle, room for names
    raf = 0,
    spots = []; // the photographs as they were drawn: [x, y, radius, leaf]

  // ---------- the photographs
  const srcOf = new Map(LEAVES.map(l => [l, all.get(l.own[0]) && photoOf(all.get(l.own[0]))?.src]));
  const faces = new Map(), // a small round one for each photograph
    large = new Map(); // and the whole photograph, for when there is room
  const round = im => {
    const c = document.createElement('canvas'),
      x = c.getContext('2d'),
      q = Math.min(im.naturalWidth, im.naturalHeight);
    c.width = c.height = FACE;
    x.arc(FACE / 2, FACE / 2, FACE / 2, 0, TURN);
    x.clip();
    x.imageSmoothingQuality = 'high';
    x.drawImage(im, (im.naturalWidth - q) / 2, (im.naturalHeight - q) / 2, q, q, 0, 0, FACE, FACE);
    return c;
  };
  const load = src =>
    new Promise(done => {
      const im = new Image();
      im.onload = () => done(im);
      im.onerror = () => done(null);
      im.src = src;
    });
  let gone = false;
  A.on(() => {
    gone = true;
    cancelAnimationFrame(raf);
  });
  (async () => {
    const list = [...new Set(srcOf.values())].filter(Boolean);
    for (let i = 0; i < list.length; i += 16) {
      const some = list.slice(i, i + 16),
        ims = await Promise.all(some.map(load));
      if (gone) return;
      ims.forEach((im, k) => im && faces.set(some[k], round(im)));
      if (!raf) g.redraw();
      await new Promise(r => setTimeout(r));
    }
  })();
  const whole = src => {
    if (!large.has(src)) {
      large.set(src, null);
      load(src).then(im => {
        large.set(src, im);
        if (!gone && !raf) g.redraw();
      });
    }
    return large.get(src);
  };

  // ---------- where things stand
  const shape = () => {
    // the names of the species stand outside the wheel, if there are not too many of them for that
    const most = Math.min(g.W, g.H) / 2 - 8,
      R = most + (Math.max(most * 0.6, Math.min(g.W / 2 - 165, g.H / 2 - 34)) - most) * view.o;
    return { cx: g.W / 2, cy: g.H / 2, R, inner: R * 0.17, tree: R * 0.62 };
  };
  const angle = i => -Math.PI / 2 + GAP / 2 + ((i - view.a) / (view.b - view.a)) * (TURN - GAP);
  const ring = (d, s) => s.inner + ((d - view.d) / (LAST - view.d)) * (s.tree - s.inner);
  const at = (n, s) => {
    const a = angle((n.from + n.to) / 2),
      r = Math.max(0, ring(n.depth, s));
    return [s.cx + r * Math.cos(a), s.cy + r * Math.sin(a), a, r];
  };
  const inView = n => n.to > view.a + 0.01 && n.from < view.b - 0.01;
  const bright = n => !lit || [...n.cards].some(c => lit.has(c));

  function draw(x, W, Hh) {
    if (!W) return;
    const s = shape(),
      { cx, cy, R } = s;
    x.clearRect(0, 0, W, Hh);
    const glow = x.createRadialGradient(cx, cy, 0, cx, cy, R * 1.1);
    glow.addColorStop(0, 'rgba(120,170,180,.2)');
    glow.addColorStop(1, 'rgba(120,170,180,0)');
    x.fillStyle = glow;
    x.fillRect(0, 0, W, Hh);

    // the rings
    x.lineWidth = 1;
    x.strokeStyle = 'rgba(223,234,240,.13)';
    for (let d = Math.ceil(view.d + 0.01); d <= LAST; d++) {
      x.beginPath();
      x.arc(cx, cy, ring(d, s), 0, TURN);
      x.stroke();
    }

    // the branches
    const marked = new Set(pathOf(over || chosen));
    const line = (n, wide, color, alpha) => {
      const up = at(n.up, s),
        to = at(n, s);
      if (n.up.depth < view.d - 0.99) return;
      // it leaves the older branch straight outward, and turns between the two rings
      const mid = (Math.max(up[3], s.inner) + to[3]) / 2,
        r0 = Math.max(up[3], s.inner);
      x.beginPath();
      if (n.up.depth <= view.d + 0.01) x.moveTo(cx + r0 * Math.cos(to[2]), cy + r0 * Math.sin(to[2]));
      else x.moveTo(up[0], up[1]);
      const lean = n.up.depth <= view.d + 0.01 ? to[2] : up[2];
      x.bezierCurveTo(
        cx + mid * Math.cos(lean),
        cy + mid * Math.sin(lean),
        cx + mid * Math.cos(to[2]),
        cy + mid * Math.sin(to[2]),
        to[0],
        to[1],
      );
      x.lineWidth = wide;
      x.strokeStyle = color;
      x.globalAlpha = alpha;
      x.stroke();
      x.globalAlpha = 1;
    };
    x.lineCap = 'round';
    const zoom = LEAVES.length / (view.b - view.a),
      thick = n => clamp(0.8 + Math.sqrt(n.to - n.from) * 0.42 * Math.sqrt(zoom), 1, 9);
    NODES.forEach(n => {
      if (n.up && n.depth > view.d + 0.01 && inView(n)) line(n, thick(n), n.color, bright(n) ? 0.75 : 0.12);
    });
    marked.forEach(n => {
      if (n.up && n.depth > view.d + 0.01 && inView(n)) line(n, thick(n) + 1.5, '#fff', 0.95);
    });
    NODES.forEach(n => {
      if (n.tip || n.depth <= view.d + 0.01 || !inView(n) || (n.kids.length < 2 && !marked.has(n))) return;
      const [px, py] = at(n, s);
      x.globalAlpha = bright(n) ? 1 : 0.2;
      x.fillStyle = marked.has(n) ? '#fff' : n.color;
      x.beginPath();
      x.arc(px, py, clamp(thick(n) * 0.9, 2, 7), 0, TURN);
      x.fill();
      x.globalAlpha = 1;
    });

    // the photographs around the rim, in as many rows as they need to stand side by side
    const count = view.b - view.a,
      deep = R - s.tree - 6,
      middle = s.tree + 6 + deep / 2,
      each = ((TURN - GAP) * middle) / count; // room for one leaf
    let rows = 1;
    while (rows < 9 && Math.min(deep / rows, each * rows) < deep / (rows + 1)) rows++;
    const size = Math.min(deep / rows, each * rows * 0.97, 92);
    spots = [];
    const from = Math.max(0, Math.floor(view.a)),
      to = Math.min(LEAVES.length, Math.ceil(view.b));
    for (let i = from; i < to; i++) {
      const l = LEAVES[i],
        a = angle(i + 0.5),
        r = s.tree + 6 + size / 2 + ((i * STEP[rows]) % rows) * (rows > 1 ? (deep - size) / (rows - 1) : 0),
        px = cx + r * Math.cos(a),
        py = cy + r * Math.sin(a),
        on = l === over || l === chosen,
        q = (size / 2) * (on ? 1.25 : 0.94);
      spots.push([px, py, q, l]);
      const src = srcOf.get(l),
        good = bright(l);
      x.globalAlpha = good ? 0.4 : 0.1;
      x.strokeStyle = l.color;
      x.lineWidth = 1;
      x.beginPath();
      const end = ring(l.depth, s); // a leaf that is no single species ends at an earlier ring
      x.moveTo(cx + end * Math.cos(a), cy + end * Math.sin(a));
      x.lineTo(cx + (r - q) * Math.cos(a), cy + (r - q) * Math.sin(a));
      x.stroke();
      x.globalAlpha = good ? 1 : 0.14;
      const im = src && ((q * 2 > 46 && whole(src)) || faces.get(src));
      if (im) {
        x.save();
        x.beginPath();
        x.arc(px, py, q, 0, TURN);
        x.clip();
        const w = im.naturalWidth || FACE,
          h = im.naturalHeight || FACE,
          e = Math.min(w, h);
        x.drawImage(im, (w - e) / 2, (h - e) / 2, e, e, px - q, py - q, q * 2, q * 2);
        x.restore();
      } else {
        x.fillStyle = l.color;
        x.globalAlpha *= 0.45;
        x.beginPath();
        x.arc(px, py, q * 0.8, 0, TURN);
        x.fill();
      }
      x.globalAlpha = 1;
      if (on || q > 11) {
        x.strokeStyle = on ? '#fff' : l.color;
        x.globalAlpha = good ? 1 : 0.2;
        x.lineWidth = on ? 3 : 1.5;
        x.beginPath();
        x.arc(px, py, q, 0, TURN);
        x.stroke();
        x.globalAlpha = 1;
      }
    }
    if (raf) return middleOf(x, s);

    // the names: first those of the rings, then the largest branches, wherever there is room
    const taken = [[cx - s.inner, cy - s.inner, cx + s.inner, cy + s.inner]],
      small = W < 520;
    if (!small)
      for (let d = LAST; d > view.d; d--) {
        const y = cy - ring(d, s) + 5,
          w = 56;
        const b = [cx - w / 2, y - 15, cx + w / 2, y + 4];
        if (meets(b, taken)) continue;
        words(x, RANKS[d], cx, y, {
          s: 15,
          a: 'center',
          w: 500,
          c: 'rgba(223,234,240,.75)',
          halo: 'rgba(14,24,28,.9)',
        });
        taken.push(b);
      }
    const label = (t, px, py, c, strong) => {
      x.font = `600 ${strong ? 17 : 15}px 'Source Sans 3',sans-serif`;
      const w = x.measureText(t).width + 14,
        h = strong ? 26 : 23;
      for (const [dx, dy] of [
        [0, 0],
        [0, -16],
        [0, 16],
        [w / 2 - 8, -18],
        [8 - w / 2, -18],
        [w / 2 - 8, 18],
        [8 - w / 2, 18],
      ]) {
        const l = clamp(px + dx - w / 2, 4, W - w - 4),
          b = [l, clamp(py + dy - h / 2, 4, Hh - h - 4)];
        b.push(b[0] + w, b[1] + h);
        if (Math.abs(l + w / 2 - px - dx) > 40 || meets(b, taken)) continue;
        taken.push([b[0] - 3, b[1] - 3, b[2] + 3, b[3] + 3]);
        x.fillStyle = 'rgba(12,22,26,.86)';
        x.beginPath();
        x.roundRect(b[0], b[1], w, h, 6);
        x.fill();
        words(x, t, b[0] + 7, b[1] + h - 7, { s: strong ? 17 : 15, c });
        return true;
      }
    };
    // a passed-over rank gives its place to the branch below it
    const named = NODES.filter(n => {
      if (n.tip || n.depth <= here.depth || !inView(n) || !bright(n)) return false;
      if (n.name === n.up.name || n.to - n.from < 2) return false;
      return n.kids.length > 1 || n.up === here || !n.kids.length;
    }).sort((a, b) => a.depth - here.depth - (b.depth - here.depth) || b.to - b.from - (a.to - a.from));
    const top = here.depth + 1;
    let room = small ? 9 : 26;
    named.forEach(n => {
      if (room <= 0) return;
      const n2 = n.up === here ? land(n) : n,
        far = n2.depth > n.depth + 1 ? n : n2,
        [px, py] = at(far, s);
      if (n.depth > top && n.to - n.from < (view.b - view.a) / 60) return;
      if (label(n.name || n.latin, px, py, n.color, n.depth === top && !small)) room--;
    });
    if (view.o)
      spots.forEach(([, , , l]) => {
        const a = angle((l.from + l.to) / 2),
          left = Math.cos(a) < 0,
          px = cx + (R + 9) * Math.cos(a),
          py = cy + (R + 16) * Math.sin(a) + 5;
        x.font = "600 15px 'Source Sans 3',sans-serif";
        const wide = x.measureText(l.name).width,
          room = left ? px - 6 : W - px - 6,
          b = left ? [px - wide, py - 14, px, py + 4] : [px, py - 14, px + wide, py + 4];
        if (wide > room || (meets(b, taken) && l !== chosen)) return;
        taken.push(b);
        x.globalAlpha = bright(l) ? 1 : 0.3;
        words(x, l.name, px, py, {
          s: 15,
          a: left ? 'right' : 'left',
          c: l === chosen || l === over ? '#fff' : '#cfdde1',
        });
        x.globalAlpha = 1;
      });
    else if (size > 34)
      spots.forEach(([px, py, q, l]) => {
        if (bright(l)) label(l.name, px, Math.min(py + q + 2, Hh - 14), '#f4f8f8');
      });
    middleOf(x, s);
  }
  function middleOf(x, s) {
    const { cx, cy, inner } = s,
      q = Math.min(inner, 74);
    x.fillStyle = over === here ? 'rgba(52,78,86,.98)' : 'rgba(26,42,48,.96)';
    x.strokeStyle = here.color;
    x.lineWidth = 2;
    x.beginPath();
    x.arc(cx, cy, inner, 0, TURN);
    x.fill();
    x.stroke();
    const t = here.up ? '↑ Up' : 'Life';
    words(x, t, cx, cy + (q > 34 ? -3 : 6), { s: q > 40 ? 20 : 16, a: 'center', c: '#fff' });
    if (q > 34) words(x, count(here), cx, cy + 18, { s: 15, a: 'center', w: 500, c: 'rgba(223,234,240,.85)' });
  }
  const g = canvas(wheel, draw, {
    'aria-label': 'Tree of life with every species in the handbook. The same branches stand as buttons beside it.',
  });

  // ---------- moving to another branch
  function fly(to) {
    cancelAnimationFrame(raf);
    raf = 0;
    if (calm()) {
      view = to;
      return g.redraw();
    }
    const old = view,
      t0 = performance.now();
    const step = now => {
      const t = clamp((now - t0) / TIME, 0, 1),
        e = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2,
        mix = (p, q) => p + (q - p) * e;
      view = t < 1 ? { a: mix(old.a, to.a), b: mix(old.b, to.b), d: mix(old.d, to.d), o: mix(old.o, to.o) } : to;
      raf = t < 1 ? requestAnimationFrame(step) : 0;
      g.redraw();
    };
    raf = requestAnimationFrame(step);
  }
  function go(n, quick) {
    chosen = null;
    here = land(n);
    // the last branches hold species of one kind only: these stand around it
    const to = { a: here.from, b: here.to, d: here.depth, o: here.to - here.from <= 90 && g.W > 520 ? 1 : 0 };
    hover(null);
    if (quick) {
      view = to;
      g.redraw();
    } else fly(to);
    tell();
  }
  function choose(n) {
    if (n.tip) {
      const near = n.up.to - n.up.from > 1 ? n.up : above(n);
      if (near !== here && (here.to - here.from > 24 || !pathOf(n).includes(here))) {
        go(near);
        pick(here);
      }
      chosen = n;
      g.redraw();
      return tell();
    }
    go(n);
    pick(here);
  }

  // ---------- the way down in words
  const count = n => {
    const k = cardsUnder(n).size;
    return `${k} card${k > 1 ? 's' : ''}`;
  };
  function names(b, n) {
    const t = H('span', { class: 'tol-n' }, b);
    H('strong', {}, t, n.name || n.latin);
    if (n.name && n.latin && n.latin !== n.name) H('em', {}, t, n.latin);
  }
  // the photograph that stands for a branch: a species with a page of its own first
  function faceOf(n) {
    const L = LEAVES.slice(n.from, n.to).filter(l => srcOf.get(l));
    return srcOf.get(L.find(l => all.get(l.own[0]).page) || L[0]);
  }
  function tell() {
    side.textContent = '';
    const now = chosen || here,
      way = pathOf(now);
    if (way.length > 1) {
      const up = H('ol', { class: 'tol-way', 'aria-label': 'The branches above' }, side);
      way.slice(0, -1).forEach(n => {
        const b = H('button', { type: 'button', style: `--c:${n.color}` }, H('li', {}, up));
        H('small', {}, b, RANKS[n.depth]);
        names(b, n);
        b.addEventListener('click', () => choose(n));
      });
    }
    const m = H('div', { class: 'tol-now', style: `--c:${now.color}` }, side);
    if (chosen) {
      const card = all.get(chosen.own[0]),
        src = srcOf.get(chosen);
      if (src) H('img', { src, alt: '' }, m);
      H('small', {}, m, RANKS[chosen.depth]);
      H('h2', {}, m, chosen.name);
      H('em', {}, m, chosen.latin);
      if (card.know) para(m, card.know);
      const bar = H('div', { class: 'bar' }, m);
      btn(bar, card.n === chosen.name ? 'Open the card' : `Open the card: ${card.n}`, () => open(card), true);
      if (card.page) btn(bar, pageName(card.page), () => A.go(card.page));
      return;
    }
    if (here.depth) H('small', {}, m, `${RANKS[here.depth]}, ${count(here)}`);
    H('h2', {}, m, here.name || here.latin);
    if (here.name && here.latin && here.latin !== here.name) H('em', {}, m, here.latin);
    if (here.line) para(m, here.line);
    const page = PAGES[here.latin];
    if (page) btn(H('div', { class: 'bar' }, m), pageName(page), () => A.go(page));
    const down = H('ul', { class: 'tol-down', 'aria-label': 'The branches below' }, side);
    // a branch with a single species shows that species at once
    here.kids
      .map(n => (n.to - n.from === 1 ? LEAVES[n.from] : n))
      .sort((a, b) => b.cards.size - a.cards.size)
      .forEach(n => {
        const b = H('button', { type: 'button', style: `--c:${n.color}` }, H('li', {}, down)),
          src = faceOf(n);
        H(src ? 'img' : 'i', src ? { src, alt: '' } : {}, b);
        names(b, n);
        if (!n.tip) H('small', {}, b, String(n.cards.size));
        b.addEventListener('click', () => choose(n));
        b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && hover(n));
        b.addEventListener('pointerleave', () => hover(null));
      });
    side.scrollTop = 0;
  }

  // ---------- the pointer
  function hover(n, px, py) {
    if (n !== over) {
      over = n;
      if (!raf) g.redraw();
    }
    tip.hidden = !n || px === undefined || n === here;
    if (tip.hidden) return;
    tip.textContent = '';
    if (n.tip && srcOf.get(n)) H('img', { src: srcOf.get(n), alt: '' }, tip);
    H('strong', {}, tip, n.name || n.latin);
    if (n.name) H('em', {}, tip, n.latin);
    H('span', {}, tip, n.tip ? RANKS[n.depth] : `${RANKS[n.depth]}, ${count(n)}`);
    const w = tip.offsetWidth,
      h = tip.offsetHeight;
    tip.style.left = clamp(px + 18 + w > g.W ? px - w - 18 : px + 18, 4, g.W - w - 4) + 'px';
    tip.style.top = clamp(py - h / 2, 4, g.H - h - 4) + 'px';
  }
  function under(px, py) {
    const s = shape(),
      r = Math.hypot(px - s.cx, py - s.cy);
    if (r < s.inner) return here;
    const spot = spots.reduce((best, q) => {
      const d = Math.hypot(q[0] - px, q[1] - py) - q[2];
      return d < 3 && (!best || d < best[0]) ? [d, q[3]] : best;
    }, null);
    if (spot) return spot[1];
    if (r > s.tree + 8) return null;
    // in the wheel: the branch that the leaf in this direction belongs to, at the nearest ring
    let a = Math.atan2(py - s.cy, px - s.cx) + Math.PI / 2;
    if (a < 0) a += TURN;
    const i = Math.floor(view.a + ((a - GAP / 2) / (TURN - GAP)) * (view.b - view.a));
    if (i < view.a || i >= view.b) return null;
    const d = clamp(Math.round(view.d + ((r - s.inner) / (s.tree - s.inner)) * (LAST - view.d)), here.depth + 1, LAST);
    let n = LEAVES[i];
    while (n.depth > d) n = n.up;
    return n;
  }
  g.cv.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || raf) return;
    const p = g.pos(e),
      n = under(...p);
    g.cv.style.cursor = n && (n !== here || n.up) ? 'pointer' : '';
    hover(n, ...p);
  });
  g.cv.addEventListener('pointerleave', () => hover(null));
  g.cv.addEventListener('click', e => {
    if (raf) return;
    const n = under(...g.pos(e));
    if (!n) return;
    if (n !== here) choose(n);
    else if (here.up) choose(above(here));
  });
  tell();
  return {
    box,
    go,
    light(names) {
      lit = names;
      if (!raf) g.redraw();
    },
  };
}
