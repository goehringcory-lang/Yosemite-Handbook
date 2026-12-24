// The web of the park. Press a part to see what affects it and what it affects, or follow one of the threads.
import { H, S } from '../chart.js';
import { A } from '../tool.js';
import { css } from '../kit.js';
import { get } from '../guide.js';
import { sources, grow } from './cite.js';
import { NODES, LINKS, TRAILS } from './links.js';

const name = k => NODES[k][0];
const stepLink = step => {
  const [a, b] = step.split('>');
  return LINKS.find(l => l[0] === a && l[1] === b);
};
const EVIDENCE = ['Preliminary or not proven here', 'Published evidence'];

// the words of one link, with its sources
function words(parent, l) {
  H('p', {}, parent, l[3]);
  sources(parent, l[4], EVIDENCE[l[2]] + '.');
}

function linkBlock(parent, l) {
  const d = H('div', { class: 'lk' }, parent);
  H('b', {}, d, `${name(l[0])} → ${name(l[1])}`);
  words(d, l);
}

export function web() {
  const st = { node: 'meadow', trail: null, step: 0 };
  const trail = () => TRAILS.find(t => t.id === st.trail);
  const tabs = A.seg([['', 'All links'], ...TRAILS.map(t => [t.id, t.tab])], '', key => {
    st.trail = key || null;
    st.step = 0;
    A.redraw();
  });
  tabs.classList.add('eco-tabs');
  const press = () => [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', i === 0));
  const pick = k => {
    st.node = k;
    if (st.trail) {
      st.trail = null;
      press();
    }
    A.redraw();
  };
  const go = i => {
    st.step = Math.max(0, Math.min(trail().steps.length - 1, i));
    A.redraw();
  };

  // ---------- the drawing on a wide screen: every part at its own place
  function drawWeb(box) {
    const W = box.clientWidth,
      Hh = box.clientHeight,
      t = trail(),
      steps = t ? t.steps.map(stepLink) : [],
      current = t ? steps[st.step] : null,
      shown = t ? steps : LINKS.filter(l => l[0] === st.node || l[1] === st.node),
      near = new Set(shown.flatMap(l => [l[0], l[1]])),
      s = S('svg', { width: W, height: Hh, class: 'cht eco-web', role: 'group', 'aria-label': 'The parts of the park and the links between them' }, box),
      pos = k => [20 + (NODES[k][1] / 100) * (W - 40), 18 + (NODES[k][2] / 100) * (Hh - 70)],
      radius = k => (t ? (current[0] === k || current[1] === k ? 14 : near.has(k) ? 11 : 8) : k === st.node ? 15 : near.has(k) ? 11 : 8),
      curve = l => {
        const a = pos(l[0]),
          b = pos(l[1]),
          m = [(a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.1, (a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.1];
        return { a, b, m };
      },
      ink = css('--ink'),
      mut = css('--mut'),
      hot = css('--c2'),
      blue = css('--c1');
    const edge = (l, strong, faint) => {
      const { a, b, m } = curve(l),
        color = strong ? hot : faint ? mut : t ? blue : hot,
        width = strong ? 4 : faint ? 1.2 : t ? 2.4 : 2.6;
      S('path', { d: `M${a}Q${m} ${b}`, fill: 'none', stroke: color, 'stroke-width': width, opacity: faint ? 0.17 : 0.92, 'stroke-dasharray': l[2] ? null : '6 6' }, s);
      if (faint) return;
      // an arrow just before the circle it points to
      let dx = b[0] - m[0],
        dy = b[1] - m[1];
      const len = Math.hypot(dx, dy) || 1;
      dx /= len;
      dy /= len;
      const r = radius(l[1]) + 3,
        tip = [b[0] - dx * r, b[1] - dy * r],
        base = [tip[0] - dx * 11, tip[1] - dy * 11];
      S('path', { d: `M${tip}L${base[0] - dy * 6},${base[1] + dx * 6}L${base[0] + dy * 6},${base[1] - dx * 6}Z`, fill: color }, s);
    };
    LINKS.filter(l => !shown.includes(l)).forEach(l => edge(l, false, true));
    shown.filter(l => l !== current).forEach(l => edge(l, false, false));
    if (current) edge(current, true, false);

    Object.keys(NODES).forEach(k => {
      const [x, y] = pos(k),
        on = t ? current[0] === k || current[1] === k : k === st.node,
        g = S('g', { class: 'nd', tabindex: 0, role: 'button', 'aria-label': name(k), 'aria-pressed': !t && k === st.node }, s),
        lines = NODES[k][4] || [name(k)],
        half = Math.max(...lines.map(q => q.length)) * 3.9 + 4,
        r = radius(k);
      S('circle', { cx: x, cy: y, r: 24, fill: 'transparent' }, g);
      S('circle', { cx: x, cy: y, r, fill: on ? hot : near.has(k) ? blue : mut, stroke: css('--panel'), 'stroke-width': 3, opacity: on || near.has(k) ? 1 : 0.55 }, g);
      lines.forEach((q, i) =>
        S('text', { x: Math.max(half, Math.min(W - half, x)), y: y + r + 17 + i * 18, 'text-anchor': 'middle', class: 'halo' + (on ? ' dl' : near.has(k) ? ' dl' : ''), opacity: on || near.has(k) ? 1 : 0.78 }, g, q),
      );
      g.addEventListener('click', () => pick(k));
      g.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(k)));
    });

    // numbers on the steps of a thread, each on its line, or close beside it where the line is short, and in the place that
    // keeps it farthest from the parts, their names and the other numbers if no place is quite free
    const taken = [],
      names = Object.keys(NODES).map(k => {
        const [x, y] = pos(k),
          lines = NODES[k][4] || [name(k)],
          half = Math.max(...lines.map(q => q.length)) * 3.9 + 4,
          c = Math.max(half, Math.min(W - half, x)),
          top = y + radius(k) + 3;
        return { x, y, r: radius(k), box: [c - half, top, c + half, top + 2 + lines.length * 18] };
      }),
      room = ([x, y]) =>
        Math.min(
          ...taken.map(([u, v]) => Math.hypot(x - u, y - v) - 24),
          ...names.flatMap(n => [
            Math.hypot(x - n.x, y - n.y) - n.r - 12,
            Math.hypot(Math.max(n.box[0] - x, 0, x - n.box[2]), Math.max(n.box[1] - y, 0, y - n.box[3])) - 12,
          ]),
        );
    if (t)
      steps.forEach((l, i) => {
        const { a, b, m } = curve(l),
          long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          side = [(b[1] - a[1]) / long, (a[0] - b[0]) / long],
          on = (q, off) => [0, 1].map(n => (1 - q) * (1 - q) * a[n] + 2 * q * (1 - q) * m[n] + q * q * b[n] + off * side[n]),
          places = [0, 15, -15].flatMap(off => [0.5, 0.58, 0.42, 0.66, 0.34, 0.74, 0.26, 0.8, 0.2].map(q => on(q, off))),
          [x, y] = places.find(p => room(p) >= 3) || places.reduce((p, q) => (room(q) > room(p) ? q : p)),
          g = S('g', { class: 'nd', role: 'button', 'aria-label': `Step ${i + 1}: ${name(l[0])} to ${name(l[1])}` }, s);
        taken.push([x, y]);
        S('circle', { cx: x, cy: y, r: 12, fill: i === st.step ? hot : css('--panel'), stroke: i === st.step ? hot : ink, 'stroke-width': 1.5 }, g);
        S('text', { x, y: y + 5, 'text-anchor': 'middle', class: i === st.step ? 'eco-on' : 'dl' }, g, i + 1);
        g.addEventListener('click', () => go(i));
      });
  }

  // ---------- on a phone: what affects the chosen part above it, what it affects below
  function drawNarrow(box) {
    const chip = (parent, k) => {
      const b = H('button', { type: 'button', class: 'eco-chip' }, parent, name(k));
      b.addEventListener('click', () => pick(k));
    };
    const inward = LINKS.filter(l => l[1] === st.node),
      outward = LINKS.filter(l => l[0] === st.node);
    const group = (title, list, end) => {
      H('p', { class: 'eco-head' }, box, title);
      const row = H('div', { class: 'eco-chips' }, box);
      if (!list.length) H('span', { class: 'dim' }, row, end);
      list.forEach(l => chip(row, l[0] === st.node ? l[1] : l[0]));
    };
    group('What affects it', inward, 'Nothing in this web: it starts here.');
    H('div', { class: 'eco-arrow', 'aria-hidden': 'true' }, box, '↓');
    H('div', { class: 'eco-mid' }, box, name(st.node));
    H('div', { class: 'eco-arrow', 'aria-hidden': 'true' }, box, '↓');
    group('What it affects', outward, 'Nothing in this web yet.');
  }

  // ---------- the words beside the picture
  function panel(side) {
    const t = trail();
    if (!t) {
      const inward = LINKS.filter(l => l[1] === st.node),
        outward = LINKS.filter(l => l[0] === st.node);
      H('h3', {}, side, name(st.node));
      H('p', { class: 'dim' }, side, `Affected by ${inward.length}. Affects ${outward.length}.`);
      if (inward.length) H('h4', {}, side, 'What affects it');
      inward.forEach(l => linkBlock(side, l));
      if (outward.length) H('h4', {}, side, 'What it affects');
      outward.forEach(l => linkBlock(side, l));
      const page = get(NODES[st.node][3]);
      const b = H('button', { class: 'btn', type: 'button' }, side, `Open ${page.nav}`);
      b.addEventListener('click', () => A.go(page.id));
      return;
    }
    H('h3', {}, side, t.title);
    H('p', {}, side, t.say);
    const bar = H('div', { class: 'bar eco-steps' }, side);
    const back = H('button', { class: 'btn', type: 'button' }, bar, 'Back');
    const next = H('button', { class: 'btn main', type: 'button' }, bar, 'Next step');
    back.disabled = st.step === 0;
    next.disabled = st.step === t.steps.length - 1;
    back.addEventListener('click', () => go(st.step - 1));
    next.addEventListener('click', () => go(st.step + 1));
    if (t.page) {
      const open = H('button', { class: 'btn', type: 'button' }, bar, `Open ${get(t.page).nav}`);
      open.addEventListener('click', () => A.go(t.page));
    }
    const list = H('ol', { class: 'eco-trail' }, side);
    t.steps.map(stepLink).forEach((l, i) => {
      const li = H('li', { class: i === st.step ? 'on' : null }, list);
      const b = H('button', { type: 'button', class: 'eco-st', 'aria-current': i === st.step ? 'step' : null }, li, `${name(l[0])} → ${name(l[1])}`);
      b.addEventListener('click', () => go(i));
      words(li, l);
    });
    H('p', { class: 'eco-end' }, side, t.end);
  }

  const dock = tabs.parentNode;
  let kept = 0;
  A.chart(h => {
    const size = h.clientWidth >= 760 ? 'wide' : h.clientWidth >= 520 ? 'mid' : 'slim';
    h.classList.add('eco', 'net', size);
    // below the drawing's own width the buttons move on top, where a reader sees them first
    size === 'wide' ? dock.appendChild(tabs) : h.appendChild(tabs);
    const box = size === 'slim' && st.trail ? null : H('div', { class: 'eco-pic' }, h),
      side = H('div', { class: 'eco-side' }, h);
    if (box) size === 'slim' ? drawNarrow(box) : drawWeb(box);
    panel(side);
    if (size !== 'wide') return grow(h);
    // keep the words where the reader left them when only the step changes
    side.scrollTop = st.trail ? kept : 0;
    side.addEventListener('scroll', () => (kept = side.scrollTop), { passive: true });
    const on = st.trail && side.querySelector('.eco-trail li.on');
    if (on && (on.offsetTop < side.scrollTop || on.offsetTop + on.offsetHeight > side.scrollTop + side.clientHeight))
      side.scrollTop = on.offsetTop - 60;
  });
  A.table(
    ['From', 'To', 'What links them', 'Evidence'],
    LINKS.map(l => [name(l[0]), name(l[1]), l[3], EVIDENCE[l[2]]]),
    'the links',
  );
}
