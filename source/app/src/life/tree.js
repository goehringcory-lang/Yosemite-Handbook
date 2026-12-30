// The tree of life: every species that has a card, and thousands more that people have recorded in Yosemite on iNaturalist,
// as a leaf on one wheel. The rings are the ranks from kingdom to species. A species with a card has its photograph on the
// rim, and one without a card is a dot. Press a group to see all of it, and the middle to go up again: a press on the wheel
// never leads past a group to a single species. Beside the wheel the same way stands in words.
// The branches come from data/d_tree.json (scripts/life/build_tree.py).
import { H, fmt } from '../chart.js';
import { canvas, words, calm, clamp, meets } from '../kit.js';
import { un } from '../data.js';
import { A, btn, para } from '../tool.js';
import { pageName, photoOf } from '../field/cards.js';

const RANKS = ['Life', 'Kingdom', 'Phylum', 'Class', 'Order', 'Family', 'Genus', 'Species'];
const LAST = RANKS.length - 1;
const COLOR = {
  Animalia: '#f2b35b',
  Plantae: '#7ccf8a',
  Fungi: '#c79bf2',
  Protozoa: '#f0d264',
  Bacteria: '#7fc4e8',
  Viruses: '#e58f8f',
};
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
  NAMED = 90, // up to so many species in view, each one has its name beside it
  MEMBERS = 60, // up to so many species in a group, the list beside the wheel names them all
  TIME = 750; // milliseconds from one branch to the next

// ---------- the tree: each branch knows its leaves, which stand side by side, and its cards
// A leaf is a species, or the photograph of a card about a whole group ("face"), such as the willows.
const LEAVES = [],
  NODES = [],
  BEFORE = [0]; // how many leaves with a photograph stand before each leaf
function leaf(node) {
  node.tip = true;
  node.kids = [];
  LEAVES.push(node);
  BEFORE.push(BEFORE.at(-1) + (node.own.length ? 1 : 0));
}
function grow([latin, name, ...more], depth, up, color) {
  const node = { latin, name, depth, up, color: color || COLOR[latin], kids: [], from: LEAVES.length, own: [] };
  NODES.push(node);
  if (typeof more[0] === 'number') {
    [node.number, node.sure, node.also] = more;
    leaf(node);
  } else if (more.length === 1) {
    node.own = [more[0]];
    leaf(node);
  } else {
    const [line, own, kids, face] = more;
    node.line = line;
    node.own = own;
    if (face) {
      node.face = {
        latin,
        name: name || latin,
        depth,
        up: node,
        color: node.color,
        from: node.from,
        own: [face],
        face: true,
      };
      leaf(node.face);
      node.face.to = LEAVES.length;
      node.face.cards = new Set([face]);
      node.face.species = 0;
    }
    node.kids = kids.map(q => grow(q, depth + 1, node, node.color));
  }
  node.to = LEAVES.length;
  node.cards = new Set([...node.own, ...node.kids.flatMap(k => [...k.cards])]);
  node.species = node.tip ? 1 : node.kids.reduce((sum, k) => sum + k.species, 0);
  return node;
}
export const ROOT = {
  latin: '',
  name: 'Life in Yosemite',
  line: 'Every species with a card in this handbook, and thousands more that people have recorded in Yosemite on iNaturalist, sorted the way scientists sort them: by who is related to whom.',
  depth: 0,
  up: null,
  color: '#dfeaf0',
  own: [],
  from: 0,
};
// once, before the first page is drawn
export async function plant(packed) {
  const tree = JSON.parse(new TextDecoder().decode(await un(packed)));
  NODES.push(ROOT);
  ROOT.kids = tree.map(q => grow(q, 1, ROOT));
  ROOT.to = LEAVES.length;
  ROOT.cards = new Set(ROOT.kids.flatMap(k => [...k.cards]));
  ROOT.species = ROOT.kids.reduce((sum, k) => sum + k.species, 0);
}
const bare = l => !l.own.length; // a species without a card
const alone = n => n.to - n.from === 1; // nothing below it but one species
// the card that says something about a species without one of its own
const cardFor = l => {
  if (l.own.length || l.also) return l.own[0] || l.also;
  for (let n = l.up; n; n = n.up) if (n.face) return n.face.own[0];
};
const called = n => n.name || n.latin;
// the species without a card whose name holds this word
export const bareNamed = word =>
  LEAVES.filter(l => bare(l) && (l.name.toLowerCase().includes(word) || l.latin.toLowerCase().includes(word)));
export const speciesUnder = n => n.species;
const pathOf = n => (n ? [...pathOf(n.up), n] : []);
// a rank that has no name yet goes by the name above it
export const slugOf = n => (n.latin || (n.up ? n.up.latin + '-other' : '')).toLowerCase().replace(/[^a-z]+/g, '-');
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
    litTo = null, // how many leaves a filter left bright before each leaf, or null for all
    over = null, // what the pointer is on
    view = sight(ROOT, 0), // the leaves around, the rank in the middle, room for names, the room of a dot beside a photograph
    raf = 0,
    spots = [], // the photographs and large dots as they were drawn: [x, y, radius, leaf]
    signs = []; // the names as they were drawn: [left, top, right, bottom, branch or leaf]

  // ---------- the photographs
  const srcOf = new Map(
    LEAVES.filter(l => !bare(l)).map(l => [l, all.get(l.own[0]) && photoOf(all.get(l.own[0]))?.src]),
  );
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
  // the way around the wheel, measured in photographs: a dot takes less room than a photograph, unless all names fit
  const along = i => {
    const k = clamp(Math.floor(i), 0, LEAVES.length - 1),
      big = BEFORE[k] + (i - k) * (BEFORE[k + 1] - BEFORE[k]);
    return big + (i - big) * view.w;
  };
  const angle = i =>
    -Math.PI / 2 + GAP / 2 + ((along(i) - along(view.a)) / (along(view.b) - along(view.a))) * (TURN - GAP);
  const ring = (d, s) => s.inner + ((d - view.d) / (LAST - view.d)) * (s.tree - s.inner);
  const at = (n, s) => {
    const a = angle((n.from + n.to) / 2),
      r = Math.max(0, ring(n.depth, s));
    return [s.cx + r * Math.cos(a), s.cy + r * Math.sin(a), a, r];
  };
  const inView = n => n.to > view.a + 0.01 && n.from < view.b - 0.01;
  const bright = n => !litTo || litTo[n.to] > litTo[n.from];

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
    const strokes = new Map();
    const line = (n, wide, color, alpha) => {
      const up = at(n.up, s),
        to = at(n, s);
      if (n.up.depth < view.d - 0.99) return;
      // it leaves the older branch straight outward, and turns between the two rings
      const mid = (Math.max(up[3], s.inner) + to[3]) / 2,
        r0 = Math.max(up[3], s.inner);
      // lines of one kind are drawn in one stroke, because there are thousands of them
      const key = `${wide.toFixed(1)} ${color} ${alpha}`;
      if (!strokes.has(key)) strokes.set(key, new Path2D());
      const path = strokes.get(key);
      if (n.up.depth <= view.d + 0.01) path.moveTo(cx + r0 * Math.cos(to[2]), cy + r0 * Math.sin(to[2]));
      else path.moveTo(up[0], up[1]);
      const lean = n.up.depth <= view.d + 0.01 ? to[2] : up[2];
      path.bezierCurveTo(
        cx + mid * Math.cos(lean),
        cy + mid * Math.sin(lean),
        cx + mid * Math.cos(to[2]),
        cy + mid * Math.sin(to[2]),
        to[0],
        to[1],
      );
    };
    const drawn = () => {
      strokes.forEach((path, key) => {
        const [wide, color, alpha] = key.split(' ');
        x.lineWidth = +wide;
        x.strokeStyle = color;
        x.globalAlpha = +alpha;
        x.stroke(path);
      });
      x.globalAlpha = 1;
      strokes.clear();
    };
    x.lineCap = 'round';
    const zoom = LEAVES.length / (view.b - view.a),
      thick = n => clamp(0.6 + Math.sqrt(n.to - n.from) * 0.16 * Math.sqrt(zoom), 1, 9);
    // the group under the pointer, from the middle to the rim
    if (over && !over.tip && over !== here && inView(over)) {
      x.fillStyle = 'rgba(223,234,240,.1)';
      x.beginPath();
      x.arc(cx, cy, R, angle(Math.max(over.from, view.a)), angle(Math.min(over.to, view.b)));
      x.arc(cx, cy, s.inner, angle(Math.min(over.to, view.b)), angle(Math.max(over.from, view.a)), true);
      x.fill();
    }
    NODES.forEach(n => {
      if (n.up && n.depth > view.d + 0.01 && inView(n))
        line(n, thick(n), n.color, bright(n) ? (n.tip && bare(n) ? 0.2 + 0.35 * view.w : 0.7) : 0.1);
    });
    drawn();
    marked.forEach(n => {
      if (n.up && n.depth > view.d + 0.01 && inView(n)) line(n, thick(n) + 1.5, '#fff', 0.95);
    });
    drawn();
    NODES.forEach(n => {
      if (n.tip || n.depth <= view.d + 0.01 || !inView(n) || (n.kids.length < 2 && !marked.has(n))) return;
      const [px, py] = at(n, s);
      x.globalAlpha = bright(n) ? 1 : 0.2;
      x.fillStyle = marked.has(n) ? '#fff' : n.color;
      x.beginPath();
      x.arc(px, py, clamp(thick(n) * 0.9, 1.4, 7), 0, TURN);
      x.fill();
      x.globalAlpha = 1;
    });

    // the photographs around the rim, in as many rows as they need to stand side by side
    const count = along(view.b) - along(view.a),
      deep = R - s.tree - 6,
      middle = s.tree + 6 + deep / 2,
      each = ((TURN - GAP) * middle) / count; // room for one leaf
    let rows = 1;
    while (rows < 9 && Math.min(deep / rows, each * rows) < deep / (rows + 1)) rows++;
    const size = Math.min(deep / rows, each * rows * 0.97, 92);
    spots = [];
    const from = Math.max(0, Math.floor(view.a)),
      to = Math.min(LEAVES.length, Math.ceil(view.b)),
      still = view.o * view.w; // 1 when every species has room for its name
    // the dots: on the ring of the species, or out among the photographs where there is room
    const dot = clamp(each * view.w * 0.45, 1.1, 8),
      far = s.tree + (middle - s.tree) * still,
      dots = new Map();
    for (let i = from; i < to; i++) {
      const l = LEAVES[i];
      if (!bare(l)) continue;
      const a = angle(i + 0.5),
        on = l === over || l === chosen,
        q = on ? Math.max(dot * 1.5, 5) : dot,
        px = cx + far * Math.cos(a),
        py = cy + far * Math.sin(a),
        key = on ? '#fff 1 1' : `${l.color} ${bright(l) ? 1 : 0.2} ${l.sure}`;
      if (!dots.has(key)) dots.set(key, [new Path2D(), new Path2D()]);
      const [round, stem] = dots.get(key);
      round.moveTo(px + q, py);
      round.arc(px, py, q, 0, TURN);
      if (far - q > s.tree + 1) {
        stem.moveTo(cx + s.tree * Math.cos(a), cy + s.tree * Math.sin(a));
        stem.lineTo(cx + (far - q) * Math.cos(a), cy + (far - q) * Math.sin(a));
      }
      if (still > 0.9) spots.push([px, py, Math.max(q, 10), l]);
    }
    dots.forEach(([round, stem], key) => {
      const [color, alpha, sure] = key.split(' ');
      x.lineWidth = dot > 3 ? 1.6 : 1;
      x.strokeStyle = x.fillStyle = color;
      x.globalAlpha = alpha * 0.45;
      x.stroke(stem);
      // hollow or faint: nobody has confirmed what it is
      x.globalAlpha = alpha * (+sure || dot > 3 ? 1 : 0.45);
      if (+sure || dot <= 3) x.fill(round);
      else x.stroke(round);
    });
    x.globalAlpha = 1;
    for (let i = from; i < to; i++) {
      if (bare(LEAVES[i])) continue;
      const l = LEAVES[i],
        a = angle(i + 0.5),
        r = s.tree + 6 + size / 2 + ((BEFORE[i] * STEP[rows]) % rows) * (rows > 1 ? (deep - size) / (rows - 1) : 0),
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
    signs = [];
    if (raf) return middleOf(x, s);

    // the names: first those of the rings, then the largest branches, wherever there is room
    const taken = [[cx - s.inner, cy - s.inner, cx + s.inner, cy + s.inner]],
      small = W < 520;
    const ranks = () => {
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
    };
    const label = (n, px, py, c, strong) => {
      const t = called(n);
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
        signs.push([...b, n]);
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
      if (called(n) === called(n.up) || n.to - n.from < 2) return false;
      return n.kids.length > 1 || n.up === here || !n.kids.length;
    }).sort((a, b) => a.depth - b.depth || along(b.to) - along(b.from) - (along(a.to) - along(a.from)));
    const top = here.depth + 1;
    let room = small ? 9 : 26;
    let ranked = small;
    named.forEach(n => {
      if (!ranked && n.depth > top) {
        ranked = true;
        ranks();
      }
      if (room <= 0) return;
      const n2 = n.up === here ? land(n) : n,
        far = n2.depth > n.depth + 1 ? n : n2,
        [px, py] = at(far, s);
      if (n.depth > top && along(n.to) - along(n.from) < count / 60) return;
      if (label(n, px, py, n.color, n.depth === top && !small)) room--;
    });
    if (!ranked) ranks();
    if (view.o)
      spots.forEach(([, , , l]) => {
        if (l.face && l.up === here) return;
        const a = angle((l.from + l.to) / 2),
          left = Math.cos(a) < 0,
          px = cx + (R + 9) * Math.cos(a),
          py = cy + (R + 16) * Math.sin(a) + 5;
        x.font = "600 15px 'Source Sans 3',sans-serif";
        const wide = x.measureText(called(l)).width,
          room = left ? px - 6 : W - px - 6,
          b = left ? [px - wide, py - 14, px, py + 4] : [px, py - 14, px + wide, py + 4];
        if (wide > room || (meets(b, taken) && l !== chosen)) return;
        taken.push(b);
        signs.push([...b, l]);
        x.globalAlpha = bright(l) ? 1 : 0.3;
        words(x, called(l), px, py, {
          s: 15,
          a: left ? 'right' : 'left',
          c: l === chosen || l === over ? '#fff' : '#cfdde1',
        });
        x.globalAlpha = 1;
      });
    else if (size > 34)
      spots.forEach(([px, py, q, l]) => {
        if (bright(l)) label(l, px, Math.min(py + q + 2, Hh - 14), '#f4f8f8');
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
    if (q > 34)
      words(x, `${fmt(here.species)} species`, cx, cy + 18, { s: 15, a: 'center', w: 500, c: 'rgba(223,234,240,.85)' });
  }
  const g = canvas(wheel, draw, {
    'aria-label': 'Tree of life with species recorded in Yosemite. The same branches stand as buttons beside it.',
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
      view = t < 1 ? Object.fromEntries(Object.keys(to).map(k => [k, mix(old[k], to[k])])) : to;
      raf = t < 1 ? requestAnimationFrame(step) : 0;
      g.redraw();
    };
    raf = requestAnimationFrame(step);
  }
  function sight(n, wide) {
    const leaves = n.to - n.from,
      pictures = BEFORE[n.to] - BEFORE[n.from],
      few = leaves <= NAMED;
    return {
      a: n.from,
      b: n.to,
      d: n.depth,
      o: few && wide > 520 ? 1 : 0,
      // the dots together get at least half as much room as the photographs, and more where there are few photographs
      w: few || !pictures ? 1 : Math.min(1, (pictures * clamp(100 / pictures, 0.5, 3)) / (leaves - pictures || 1)),
    };
  }
  function go(n, quick) {
    chosen = null;
    here = land(n);
    const to = sight(here, g.W);
    hover(null);
    if (quick) {
      view = to;
      g.redraw();
    } else fly(to);
    tell();
  }
  function choose(n) {
    if (n.tip) {
      const near = !alone(n.up) ? n.up : above(n);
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
    return `${fmt(n.species)} species, ${k || 'no'} card${k === 1 ? '' : 's'}`;
  };
  function names(b, n) {
    const t = H('span', { class: 'tol-n' }, b);
    H('strong', {}, t, n.name || n.latin);
    if (n.name && n.latin && n.latin !== n.name) H('em', {}, t, n.latin);
  }
  // the photograph that stands for a branch: a species with a page of its own first
  function faceOf(n) {
    if (n.face && srcOf.get(n.face)) return srcOf.get(n.face);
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
      const card = all.get(cardFor(chosen)),
        src = srcOf.get(chosen);
      if (src) H('img', { src, alt: '' }, m);
      H('small', {}, m, RANKS[chosen.depth]);
      H('h2', {}, m, called(chosen));
      if (chosen.name) H('em', {}, m, chosen.latin);
      if (!bare(chosen)) {
        if (card.know) para(m, card.know);
      } else {
        para(m, card ? 'This species has no card of its own yet.' : 'This species has no card in the handbook yet.');
        para(
          m,
          chosen.sure
            ? 'iNaturalist users have recorded it in Yosemite, and others agreed on what it is.'
            : 'Not confirmed: it is on iNaturalist from Yosemite, but others have not yet agreed on what it is.',
        );
      }
      const bar = H('div', { class: 'bar' }, m);
      if (card) btn(bar, card.n === chosen.name ? 'Open the card' : `Open the card: ${card.n}`, () => open(card), true);
      if (card?.page) btn(bar, pageName(card.page), () => A.go(card.page));
      if (chosen.number)
        H(
          'a',
          {
            class: 'btn',
            href: `https://www.inaturalist.org/taxa/${chosen.number}`,
            target: '_blank',
            rel: 'noopener',
          },
          bar,
          'See it on iNaturalist',
        );
      return;
    }
    if (here.depth) H('small', {}, m, `${RANKS[here.depth]}, ${count(here)}`);
    H('h2', {}, m, here.name || here.latin);
    if (here.name && here.latin && here.latin !== here.name) H('em', {}, m, here.latin);
    if (here.line) para(m, here.line);
    const page = PAGES[here.latin],
      bar = H('div', { class: 'bar' }, m);
    if (here.face) btn(bar, 'Open the card', () => open(all.get(here.face.own[0])), true);
    if (page) btn(bar, pageName(page), () => A.go(page));
    if (!bar.children.length) bar.remove();
    if (here === ROOT)
      para(
        m,
        'A photograph is a species with a card. A dot is a species without one. A faint or hollow dot is not confirmed yet.',
      );
    const down = H('ul', { class: 'tol-down', 'aria-label': 'The branches below' }, side);
    const row = (list, n, small) => {
      const b = H('button', { type: 'button', style: `--c:${n.color}` }, H('li', {}, list)),
        src = faceOf(n);
      H(src ? 'img' : 'i', src ? { src, alt: '' } : { class: n.tip && !n.sure ? 'open' : null }, b);
      names(b, n);
      if (!n.tip) H('small', {}, b, fmt(n.species));
      if (small) b.classList.add('in');
      b.addEventListener('click', () => choose(n));
      b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && hover(n));
      b.addEventListener('pointerleave', () => hover(null));
    };
    // a branch with a single species shows that species at once, and a small group names all of its members
    here.kids
      .map(n => (alone(n) ? LEAVES[n.from] : n))
      .sort((a, b) => b.cards.size - a.cards.size || b.species - a.species)
      .forEach(n => {
        row(down, n);
        if (!n.tip && here.species <= MEMBERS)
          LEAVES.slice(n.from, n.to).forEach(l => {
            if (!l.face) row(down, l, true);
          });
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
    H('strong', {}, tip, called(n));
    if (n.name && n.latin && n.latin !== n.name) H('em', {}, tip, n.latin);
    H('span', {}, tip, !n.tip ? `${RANKS[n.depth]}, ${count(n)}` : bare(n) ? 'Species, no card yet' : RANKS[n.depth]);
    const w = tip.offsetWidth,
      h = tip.offsetHeight;
    tip.style.left = clamp(px + 18 + w > g.W ? px - w - 18 : px + 18, 4, g.W - w - 4) + 'px';
    tip.style.top = clamp(py - h / 2, 4, g.H - h - 4) + 'px';
  }
  // What a press opens. A species opens only where the group in the middle has nothing between itself and the species:
  // everywhere else the press goes to the next group below the middle, with all of its members.
  function aim(n) {
    if (!n || n === here) return n;
    if (n.face) {
      if (n.up === here) return n;
      n = n.up;
    }
    if (!alone(n)) return n;
    while (n.up !== here && alone(n.up)) n = n.up;
    if (n.up === here) return LEAVES[n.from];
    while (n.up !== here) n = n.up;
    return n;
  }
  function under(px, py) {
    const s = shape(),
      r = Math.hypot(px - s.cx, py - s.cy);
    if (r < s.inner) return here;
    const sign = signs.find(([x0, y0, x1, y1]) => px >= x0 && px <= x1 && py >= y0 && py <= y1);
    if (sign) return sign[4];
    const spot = spots.reduce((best, q) => {
      const d = Math.hypot(q[0] - px, q[1] - py) - q[2];
      return d < 3 && (!best || d < best[0]) ? [d, q[3]] : best;
    }, null);
    if (spot) return spot[1];
    if (r > s.tree + 8) return null;
    // in the wheel: the branch that the leaf in this direction belongs to, at the nearest ring
    let a = Math.atan2(py - s.cy, px - s.cx) + Math.PI / 2;
    if (a < 0) a += TURN;
    a -= Math.PI / 2;
    if (a < angle(view.a) || a >= angle(view.b)) return null;
    let i = view.a,
      end = view.b;
    while (end - i > 1) {
      const half = (i + end) >> 1;
      if (angle(half) <= a) i = half;
      else end = half;
    }
    const d = clamp(Math.round(view.d + ((r - s.inner) / (s.tree - s.inner)) * (LAST - view.d)), here.depth + 1, LAST);
    let n = LEAVES[i];
    while (n.depth > d) n = n.up;
    return n;
  }
  g.cv.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || raf) return;
    const p = g.pos(e),
      n = aim(under(...p));
    g.cv.style.cursor = n && (n !== here || n.up) ? 'pointer' : '';
    hover(n, ...p);
  });
  g.cv.addEventListener('pointerleave', () => hover(null));
  g.cv.addEventListener('click', e => {
    if (raf) return;
    const n = aim(under(...g.pos(e)));
    if (!n) return;
    if (n !== here) choose(n);
    else if (here.up) choose(above(here));
  });
  tell();
  return {
    box,
    go,
    // names: the cards that a filter left, or null for all. fits(leaf): whether a species without a card fits as well
    light(names, fits) {
      litTo = null;
      if (names) {
        litTo = [0];
        LEAVES.forEach((l, i) => litTo.push(litTo[i] + (bare(l) ? fits(l) : names.has(l.own[0]))));
      }
      if (!raf) g.redraw();
    },
    // a species without a card
    show(l) {
      choose(l);
      box.scrollIntoView();
    },
  };
}
