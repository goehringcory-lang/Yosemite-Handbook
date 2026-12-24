// The interactive timeline: one date fills the stage, with a large picture and a small map of the protected land.
// Below it runs a filmstrip in step, and a ribbon to skim with the mouse, a finger or the arrow keys.
import { H } from '../chart.js';
import { LZ } from '../data.js';
import { get } from '../guide.js';
import { clamp, calm } from '../kit.js';
import { A, btn } from '../tool.js';
import { EVENTS, LANES, KEEPERS, PLACES } from './events.js';
import { landIn, relief, view, homeland, protectedLand, place } from './borders.js';
import { visual, thumbKey, miniature, board } from './visuals.js';

const START = 1840, // from here on the ribbon is to scale
  END = 2027.4,
  EARLY = 0.1, // the part of the ribbon that holds everything before that, side by side
  REST = 250, // a date that the pointer rests on for this long stays when the pointer leaves
  PACE = 3600; // milliseconds for one date while the timeline plays

const early = EVENTS.filter(e => e.y < START);
// where a date stands on the ribbon, from 0 to 1
const along = e =>
  e.y < START
    ? ((early.indexOf(e) + 0.5) / (early.length + 0.6)) * EARLY
    : EARLY + ((e.y - START) / (END - START)) * (1 - EARLY);
const onLine = year => EARLY + ((year - START) / (END - START)) * (1 - EARLY);
const label = e => (e.y < 0 ? 'Long ago' : String(Math.floor(e.y)));

function stage(host, first) {
  const root = H('section', { class: 'tline', 'aria-label': 'Interactive timeline' }, host),
    glow = H('canvas', { class: 'tl-glow', width: 24, height: 14, 'aria-hidden': 'true' }, root),
    text = H('div', { class: 'tl-text' }, root),
    vis = H('div', { class: 'tl-vis' }, root),
    side = H('div', { class: 'tl-map' }, root),
    strip = H('div', { class: 'tl-strip', role: 'group', 'aria-label': 'Timeline filmstrip' }, root),
    rib = H('div', { class: 'tl-rib' }, root);
  let at = Math.max(
      0,
      EVENTS.findIndex(e => e.id === first),
    ),
    held = at, // the date to go back to when the pointer leaves the ribbon
    lane = null, // one story only, or all of them
    shown = null, // the large picture that is up now
    turn = 0, // counts changes, so that a picture that loads too late is dropped
    playing = null;

  // ---------- words
  H('h1', {}, text, 'Timeline of Yosemite');
  const words = H('div', { class: 'tl-words', 'aria-live': 'polite' }, text),
    when = H('p', { class: 'tl-when' }, words),
    title = H('h2', {}, words),
    body = H('p', {}, words),
    links = H('div', { class: 'tl-links' }, words),
    steps = H('div', { class: 'tl-steps' }, text);
  btn(steps, 'Back', () => step(-1));
  btn(steps, 'Next', () => step(1), true);
  const play = btn(steps, 'Play', () => (playing ? stop() : start()));
  const count = H('span', {}, steps);

  // ---------- the small map
  let ground = null; // the relief picture, once it is there
  const map = board((x, W, Hh) => ground && drawMap(x, W, Hh), 'Map: protected land at this date');
  side.append(map.el);
  const land = H('p', {}, side);
  relief().then(im => {
    ground = im;
    map.paint();
  });
  function drawMap(x, W, Hh) {
    const e = EVENTS[at],
      v = view(W, Hh),
      [, now, state] = landIn(e.y);
    if (now) protectedLand(x, v, ground, { now, state, year: e.y });
    else homeland(x, v, ground);
    if (e.at) place(x, v, PLACES[e.at], 15);
  }

  // ---------- the filmstrip
  const small = LZ('thumb'),
    cards = EVENTS.map((e, i) => {
      const b = H('button', { type: 'button', class: 'tl-card l-' + e.lane, 'aria-label': `${e.when}: ${e.t}` }, strip),
        key = thumbKey(e);
      if (key) H('img', { src: small[key], alt: '', decoding: 'async' }, b);
      else miniature(e, H('canvas', { width: 192, height: 124, 'aria-hidden': 'true' }, b));
      H('b', {}, b, label(e));
      b.addEventListener('click', () => {
        stop();
        show((held = i));
      });
      return b;
    });
  // flicking the strip with a finger moves through the dates
  let mine = 0; // until when a movement of the strip is our own
  strip.addEventListener(
    'scroll',
    () => {
      if (performance.now() < mine || !matchMedia('(pointer: coarse)').matches) return;
      const mid = strip.scrollLeft + strip.clientWidth / 2;
      let best = at,
        gap = 1e9;
      cards.forEach((c, i) => {
        const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
        if (!c.hidden && d < gap) [best, gap] = [i, d];
      });
      if (best !== at) {
        stop();
        show((held = best), { strip: false });
      }
    },
    { passive: true },
  );

  // ---------- the ribbon
  const names = H('div', { class: 'tl-names' }, rib),
    line = H('div', { class: 'tl-line' }, rib);
  H('div', { class: 'tl-band home' }, line).append(
    H('span', {}, null, 'Homeland of Native American peoples, from long before the first date to today'),
  );
  const keepers = H('div', { class: 'tl-keep' }, line);
  KEEPERS.forEach(([a, b, name], i) => {
    const k = H(
      'div',
      { class: 'tl-band k' + i, style: `left:${onLine(a) * 100}%;width:${(onLine(b) - onLine(a)) * 100}%` },
      keepers,
    );
    H('span', {}, k, name);
  });
  const lanes = H('div', { class: 'tl-lanes' }, line);
  LANES.forEach(([id]) => H('i', { class: 'l-' + id }, lanes));
  const ticks = EVENTS.map(e =>
    H(
      'u',
      { class: 'l-' + e.lane, style: `top:${LANES.findIndex(l => l[0] === e.lane) * (100 / LANES.length)}%` },
      lanes,
    ),
  );
  const axis = H('div', { class: 'tl-axis', 'aria-hidden': 'true' }, line);
  H('span', { style: `left:${(EARLY / 2) * 100}%`, class: 'far' }, axis, 'earlier');
  for (let y = 1840; y <= 2020; y += 10)
    H('span', { style: `left:${onLine(y) * 100}%`, class: y % 20 ? 'odd' : '' }, axis, y);
  H('em', { class: 'tl-break', style: `left:${EARLY * 100}%`, 'aria-hidden': 'true' }, line);
  const flag = H('div', { class: 'tl-flag' }, line),
    year = H('b', {}, flag);
  // for the keyboard and for screen readers
  const range = H(
    'input',
    { type: 'range', min: 0, max: EVENTS.length - 1, step: 1, 'aria-label': 'Move through the timeline' },
    line,
  );
  range.addEventListener('input', () => {
    stop();
    const to = +range.value;
    step(to > at ? 1 : -1, to);
  });

  // ticks that would cover each other move apart by a few pixels
  let spots = [];
  function layout() {
    const w = line.clientWidth,
      last = {};
    spots = EVENTS.map(e => {
      const x = Math.max(along(e) * w, (last[e.lane] ?? -99) + 6);
      return (last[e.lane] = x);
    });
    ticks.forEach((t, i) => (t.style.left = spots[i] + 'px'));
    // a name that does not fit in its band is left out
    [...keepers.children].forEach(k => k.classList.toggle('tight', k.firstChild.offsetWidth > k.clientWidth));
    fit();
    mark();
  }
  const fit = () => shown && shown.fit && shown.fit(vis.clientWidth, vis.clientHeight),
    watch = new ResizeObserver(layout);
  watch.observe(line);
  watch.observe(vis);

  // the date closest to the pointer; over the lanes, a date in the lane under the pointer wins over one in another lane
  function nearest(ev) {
    const b = lanes.getBoundingClientRect(),
      x = ev.clientX - b.left,
      y = ev.clientY - b.top,
      h = b.height / LANES.length,
      inside = y > 0 && y < b.height;
    let best = at,
      gap = 1e9;
    EVENTS.forEach((e, i) => {
      if (lane && e.lane !== lane) return;
      const row = LANES.findIndex(l => l[0] === e.lane),
        d = Math.abs(spots[i] - x) + (inside && !lane ? 0.35 * Math.abs((row + 0.5) * h - y) : 0);
      if (d < gap) [best, gap] = [i, d];
    });
    return best;
  }
  let rest = null;
  const hold = i => {
    clearTimeout(rest);
    held = i;
  };
  line.addEventListener('pointermove', ev => {
    if (ev.pointerType !== 'mouse' && !ev.buttons) return;
    const i = nearest(ev);
    if (i === at) return;
    stop();
    show(i, { quick: true });
    clearTimeout(rest);
    if (ev.buttons) held = i;
    else rest = setTimeout(() => (held = i), REST);
  });
  line.addEventListener('pointerdown', ev => {
    stop();
    hold(nearest(ev));
    show(held, { quick: true });
    if (ev.pointerType !== 'mouse') line.setPointerCapture(ev.pointerId);
  });
  line.addEventListener('pointerleave', () => {
    clearTimeout(rest);
    if (held !== at) show(held);
  });

  // one story, or all of them
  LANES.forEach(([id, name]) => {
    const b = H(
      'button',
      { type: 'button', class: 'l-' + id, 'aria-pressed': false, title: `Only “${name}”` },
      names,
      name,
    );
    b.addEventListener('click', () => {
      stop();
      lane = lane === id ? null : id;
      [...names.children].forEach((q, i) => q.setAttribute('aria-pressed', LANES[i][0] === lane));
      root.classList.toggle('one', !!lane);
      EVENTS.forEach((e, i) => {
        const on = !lane || e.lane === lane;
        cards[i].hidden = !on;
        ticks[i].classList.toggle('off', !on);
      });
      if (lane && EVENTS[at].lane !== lane) {
        // the date of this story that is closest in time
        const L = EVENTS.filter(e => e.lane === lane);
        at = EVENTS.indexOf(L.reduce((a, e) => (Math.abs(e.y - EVENTS[at].y) < Math.abs(a.y - EVENTS[at].y) ? e : a)));
      }
      show((held = at));
    });
  });

  // ---------- showing a date
  function mark() {
    const e = EVENTS[at];
    ticks.forEach((t, i) => t.classList.toggle('on', i === at));
    cards.forEach((c, i) => {
      c.classList.toggle('on', i === at);
      c.tabIndex = i === at ? 0 : -1;
      i === at ? c.setAttribute('aria-current', 'true') : c.removeAttribute('aria-current');
    });
    flag.style.left = spots[at] + 'px';
    flag.className = `tl-flag l-${e.lane}${spots[at] < 34 ? ' first' : ''}`;
    year.textContent = e.y < 0 ? 'long ago' : Math.floor(e.y);
    range.value = at;
    range.setAttribute('aria-valuetext', `${e.when}: ${e.t}`);
  }
  function center(i, quick) {
    const c = cards[i];
    mine = performance.now() + 700;
    strip.scrollTo({
      left: c.offsetLeft - (strip.clientWidth - c.offsetWidth) / 2,
      behavior: quick || calm() ? 'auto' : 'smooth',
    });
  }
  function show(i, { quick, strip: move = true } = {}) {
    at = i;
    const e = EVENTS[i],
      mineNow = ++turn,
      [, , , size, more] = landIn(e.y),
      page = e.page && get(e.page);
    when.textContent = e.when;
    when.classList.toggle('long', e.when.length > 15);
    title.textContent = e.t;
    body.textContent = e.p;
    links.textContent = '';
    if (page) btn(links, `More: ${page.nav}`, () => A.go(e.page));
    btn(links, 'Source', () => A.go('timeline.f' + (i + 1)));
    const L = EVENTS.filter(q => !lane || q.lane === lane);
    count.textContent = `${L.indexOf(e) + 1} of ${L.length}`;
    land.textContent = '';
    H('strong', {}, land, size);
    land.append(more);
    mark();
    if (move) center(i, quick);
    map.paint();
    tint(e, cards[i]);
    visual(e.show).then(v => {
      if (mineNow !== turn || !root.isConnected) return v.stop && v.stop();
      const old = shown;
      shown = v;
      vis.append(v.el);
      fit();
      if (old) {
        old.stop && old.stop();
        if (quick || calm()) old.el.remove();
        else {
          old.el.classList.add('out');
          setTimeout(() => old.el.remove(), 260);
        }
      }
    });
    if (!quick) A.address('timeline.' + e.id);
  }
  // the colors of the picture, very soft, behind everything
  function tint(e, card) {
    const x = glow.getContext('2d'),
      i = card.querySelector('img,canvas');
    // the Firefall card holds a word, not a picture, and its photograph may not be blurred
    if (e.show[0] === 'firefall') return x.clearRect(0, 0, glow.width, glow.height);
    if (i.decode && !i.complete)
      return i.decode().then(
        () => EVENTS[at] === e && tint(e, card),
        () => {},
      );
    x.drawImage(i, 0, 0, glow.width, glow.height);
  }

  // ---------- moving by steps
  function step(by, to) {
    let i = to ?? at + by;
    while (EVENTS[i] && lane && EVENTS[i].lane !== lane) i += by;
    if (!EVENTS[i]) return false;
    show((held = i));
    return true;
  }
  function start() {
    if (!EVENTS.slice(at + 1).some(e => !lane || e.lane === lane))
      show((held = EVENTS.findIndex(e => !lane || e.lane === lane)));
    play.textContent = 'Pause';
    playing = setInterval(() => step(1) || stop(), PACE);
  }
  function stop() {
    clearInterval(playing);
    playing = null;
    play.textContent = 'Play';
  }

  A.on(() => {
    stop();
    clearTimeout(rest);
    watch.disconnect();
    map.stop();
    shown && shown.stop && shown.stop();
    keys = null;
  });
  keys = e => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (e.key === 'Home' || e.key === 'End') {
      if (!strip.contains(document.activeElement)) return false;
      stop();
      step(e.key === 'Home' ? 1 : -1, e.key === 'Home' ? 0 : EVENTS.length - 1);
    } else if (by) {
      stop();
      step(by);
    } else return false;
    e.preventDefault();
    if (strip.contains(document.activeElement)) cards[at].focus({ preventScroll: true });
    return true;
  };
  layout();
  show(at, { quick: true });
  return clamp(at, 0, EVENTS.length - 1);
}
let keys = null;

export const TIMELINE = {
  id: 'timeline',
  kind: 'wide',
  full: true,
  nav: 'Timeline',
  title: 'Timeline of Yosemite',
  short: `${EVENTS.length} illustrated dates, from the first peoples to today.`,
  words: 'history dates years when chronology',
  list: `All ${EVENTS.length} dates`,
  wide: stage,
  key: e => (keys ? keys(e) : false),
};
