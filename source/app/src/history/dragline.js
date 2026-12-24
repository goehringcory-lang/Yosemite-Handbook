// The line at the head of Cultural history: every date of Yosemite history, from before the first written
// record to this year, on one strip that you drag. The date under the middle of the strip is shown large above it.
// The dates are those of the timeline (events.js) and the extra ones in dragline_dates.js.
import { H } from '../chart.js';
import { LZ } from '../data.js';
import { get } from '../guide.js';
import { calm, clamp } from '../kit.js';
import { A, btn } from '../tool.js';
import { SOURCES } from '../facts/sources.js';
import { EVENTS, LANES, PLACES } from './events.js';
import { landIn, relief, view, homeland, protectedLand, place } from './borders.js';
import { visual, thumbKey, board } from './visuals.js';
import { ERAS, SKIP, MORE, MORE_SOURCES } from './dragline_dates.js';

export const DATES = [...EVENTS.filter(e => !SKIP.includes(e.id)), ...MORE].sort((a, b) => a.y - b.y);
const LANE = Object.fromEntries(LANES);
// the same colors as .l-n and the others in page.css
const COLOR = { n: '#d28e05', l: '#338ced', c: '#0aac23', a: '#9887ef', v: '#00a888', f: '#e76624' };
const sourceOf = k => MORE_SOURCES[k] || SOURCES[k];
const mark = e => e.mark || (e.y < 0 ? 'Long ago' : String(Math.floor(e.y)));
const eraOf = e => ERAS.reduce((k, [from], i) => (e.y >= from ? i : k), 0);

// where the three rows of cards and the line between them stand, in pixels (the strip is 228 high)
const ROW = [0, 60, 170],
  CARD = 56,
  AXIS = 134;
const ORDER = [1, 2, 0]; // the row of one card after another: the third one later is in the same row again
const A_YEAR = 12, // pixels for one year, but never less than a step and never more than 2.6 steps
  PACE = 3600, // milliseconds for one date while the line plays
  SLOW = 0.95; // how much of its speed a flung line keeps from one frame to the next

// top: the name of the page, which stands above the line. first: the date to open with
export function dragline(page, top, first) {
  page.classList.add('dl-page');
  const root = H('section', { class: 'dl', 'aria-label': 'Yosemite history timeline' });
  top.after(root);

  // ---------- the parts, from the top
  const eras = H('div', { class: 'dl-eras', role: 'group', 'aria-label': 'Jump to an era' }, root),
    read = H('div', { class: 'dl-read' }, root),
    pic = H('div', { class: 'dl-pic' }, read),
    vis = H('div', { class: 'tl-vis' }, pic),
    text = H('div', { class: 'dl-words', 'aria-live': 'polite' }, read),
    when = H('p', { class: 'dl-when' }, text),
    title = H('h2', {}, text),
    body = H('p', { class: 'dl-p' }, text),
    foot = H('div', { class: 'dl-foot' }, text),
    links = H('div', { class: 'dl-links' }, foot),
    cite = H('p', { class: 'dl-src' }, foot),
    side = H('div', { class: 'dl-map' }, read),
    stage = H('div', { class: 'dl-stage' }, root),
    track = H(
      'div',
      {
        class: 'dl-track',
        tabindex: 0,
        role: 'group',
        'aria-label': 'Timeline dates. Drag sideways or use the arrow keys',
      },
      stage,
    ),
    world = H('div', { class: 'dl-world' }, track);
  H('i', { class: 'dl-now', 'aria-hidden': 'true' }, stage);
  const over = H('div', { class: 'dl-over' }, root),
    canvas = H('canvas', { 'aria-hidden': 'true' }, over),
    frame = H('i', { class: 'dl-frame', 'aria-hidden': 'true' }, over),
    range = H('input', { type: 'range', min: 0, step: 1, 'aria-label': 'Scroll across the timeline' }, over),
    bar = H('div', { class: 'dl-bar' }, root),
    steps = H('div', { class: 'dl-steps' }, bar);
  const back = btn(steps, '‹ Back', () => (stop(), jump(at - 1))),
    next = btn(steps, 'Next ›', () => (stop(), jump(at + 1)), true),
    play = btn(steps, 'Play', () => (playing ? stop() : start())),
    count = H('span', {}, steps),
    stories = H('div', { class: 'dl-lanes', role: 'group', 'aria-label': 'Filter by topic' }, bar);

  // ---------- what is showing
  const small = LZ('thumb');
  let list = DATES, // the dates on the strip: all of them, or those of one story
    lane = '',
    at = Math.max(
      0,
      DATES.findIndex(e => e.id === first),
    ),
    xs = [], // where each date stands on the strip
    pad = 0, // half of the strip's width: room at both ends, so that every date can come to the middle
    cards = [],
    aim = null, // where a movement of our own is going
    drag = null,
    swallow = false, // the click that ends a drag opens nothing
    glide = 0,
    frameAsked = 0,
    turn = 0, // counts changes, so that a picture that loads too late is dropped
    shown = null, // the large picture that is up now
    soon = 0,
    later = 0,
    unaim = 0,
    wide = 0,
    playing = 0, // the clock while the dates run by themselves
    interacted = !!first;

  // ---------- the small map: the land that was protected at this date
  let ground = null; // the relief picture, once it is there
  const map = board((x, W, Hh) => ground && drawMap(x, W, Hh), 'Map: protected land at this date');
  side.append(map.el);
  const land = H('p', {}, side);
  relief().then(im => {
    ground = im;
    map.paint();
  });
  function drawMap(x, W, Hh) {
    const e = list[at],
      v = view(W, Hh),
      [, now, state] = landIn(e.y);
    if (now) protectedLand(x, v, ground, { now, state, year: e.y });
    else homeland(x, v, ground);
    if (e.at) place(x, v, PLACES[e.at], 15);
  }
  function mapped(e) {
    const [, , , size, more] = landIn(e.y);
    land.textContent = '';
    H('strong', {}, land, size);
    land.append(more);
    map.paint();
  }

  // ---------- the strip
  function places(step) {
    let x = 0;
    return list.map((e, i) => (x += i ? clamp((e.y - list[i - 1].y) * A_YEAR, step, step * 2.6) : 0));
  }
  function build() {
    const narrow = track.clientWidth < 600,
      cw = narrow ? 140 : 164,
      step = narrow ? 47 : 55;
    wide = track.clientWidth;
    pad = wide / 2;
    xs = places(step);
    const end = xs[xs.length - 1];
    world.textContent = '';
    world.style.width = end + 2 * pad + 'px';
    H('i', { class: 'dl-axis', style: `left:${pad - step}px;width:${end + 2 * step}px` }, world);

    // where one time gives way to the next, and the years
    const taken = [];
    ERAS.forEach(([, name], k) => {
      const f = list.findIndex(e => eraOf(e) === k);
      if (!k || f < 1) return;
      const x = pad + (xs[f - 1] + xs[f]) / 2;
      H('i', { class: 'dl-edge', style: `left:${x}px` }, world);
      const label = H('span', { class: 'dl-tick era', style: `left:${x}px` }, world, name);
      taken.push([x, x + label.offsetWidth]);
    });
    for (let y = 1770; y <= 2020; y += 10) {
      const i = list.findIndex(e => e.y > y);
      if (i < 1) continue;
      const a = list[i - 1],
        x = pad + xs[i - 1] + ((y - a.y) / (list[i].y - a.y)) * (xs[i] - xs[i - 1]);
      if (taken.some(([l, r]) => x > l - 28 && x < r + 28)) continue;
      H('span', { class: 'dl-tick', style: `left:${x}px` }, world, y);
      taken.push([x - 20, x + 20]);
    }
    // a long stretch with nothing dated is cut short, and says so
    list.forEach((e, i) => {
      if (i && (e.y - list[i - 1].y) * A_YEAR > step * 5)
        H('em', { class: 'dl-break', style: `left:${pad + (xs[i - 1] + xs[i]) / 2}px`, 'aria-hidden': 'true' }, world);
    });

    cards = list.map((e, i) => {
      const row = ORDER[i % 3],
        x = pad + xs[i],
        top = row === 2 ? AXIS : ROW[row] + CARD,
        high = row === 2 ? ROW[2] - AXIS : AXIS - ROW[row] - CARD;
      H('i', { class: 'dl-stem l-' + e.lane, style: `left:${x}px;top:${top}px;height:${high}px` }, world);
      const key = e.show && thumbKey(e),
        src = key && small[key],
        dot = H('i', { class: `dl-bead l-${e.lane}${src ? '' : ' none'}`, style: `left:${x}px`, 'data-i': i }, world);
      if (src) H('img', { src, alt: '', draggable: 'false', decoding: 'async' }, dot);
      const b = H(
        'button',
        {
          type: 'button',
          class: 'dl-card l-' + e.lane,
          style: `left:${x - cw / 2}px;top:${ROW[row]}px;width:${cw}px`,
          'data-i': i,
          tabindex: -1,
          'aria-label': `${e.when}: ${e.t}`,
        },
        world,
      );
      H('b', {}, b, mark(e));
      H('span', {}, b, e.t);
      return [b, dot];
    });

    // the empty room at both ends says what to do
    const room = pad - cw / 2 - 28;
    if (room > 200) {
      const start = H('div', { class: 'dl-end', style: `left:${pad - cw / 2 - 28 - 270}px` }, world);
      H('strong', {}, start, 'Drag sideways');
      H('span', {}, start, `from ${list[0].y < 0 ? 'the first peoples' : Math.floor(list[0].y)} to today →`);
      const stop = H('div', { class: 'dl-end last', style: `left:${pad + end + cw / 2 + 28}px` }, world);
      H('strong', {}, stop, 'Today');
      H('span', {}, stop, '← drag back into the past');
    }
    paintOver();
    light();
  }

  // ---------- the whole line in small, under the strip
  const total = () => xs[xs.length - 1] || 1;
  function paintOver() {
    const d = Math.min(2, devicePixelRatio || 1),
      W = over.clientWidth,
      Hh = over.clientHeight,
      X = x => 4 + (x / total()) * (W - 8);
    canvas.width = W * d;
    canvas.height = Hh * d;
    const c = canvas.getContext('2d');
    c.setTransform(d, 0, 0, d, 0, 0);
    list.forEach((e, i) => {
      c.fillStyle = COLOR[e.lane];
      c.fillRect(X(xs[i]) - 1, 7, 2, Hh - 14);
    });
    c.fillStyle = 'rgba(255,255,255,.55)';
    ERAS.forEach((q, k) => {
      const f = list.findIndex(e => eraOf(e) === k);
      if (k && f > 0) c.fillRect(X((xs[f - 1] + xs[f]) / 2), 0, 1, Hh);
    });
    range.max = total();
    paintFrame();
  }
  function paintFrame() {
    const W = over.clientWidth,
      X = x => 4 + (clamp(x, 0, total()) / total()) * (W - 8),
      s = track.scrollLeft,
      a = X(s - pad);
    frame.style.left = a + 'px';
    frame.style.width = Math.max(6, X(s + pad) - a) + 'px';
    range.value = s;
  }

  // ---------- one date, large
  // what stands in the place of a picture where there is none
  function yearCard(e) {
    const el = H('div', { class: 'dl-year l-' + e.lane });
    const m = mark(e);
    H('strong', { class: m.length > 7 ? 'long' : null }, el, m);
    H('span', {}, el, LANE[e.lane]);
    return el;
  }
  function put(v) {
    const old = shown;
    shown = v;
    vis.textContent = '';
    vis.append(v.el);
    v.fit && v.fit(vis.clientWidth, vis.clientHeight);
    old && old.stop && old.stop();
  }
  function picture(e) {
    const mine = ++turn,
      key = e.show && thumbKey(e);
    clearTimeout(soon);
    if (key && small[key]) {
      const el = H('div', { class: 'dl-soft' });
      H('img', { src: small[key], alt: '' }, el);
      put({ el });
    } else put({ el: yearCard(e) });
    if (!e.show) return;
    // the large picture follows when the line rests
    soon = setTimeout(async () => {
      let v = null;
      try {
        v = await visual(e.show);
      } catch (err) {
        console.error(err);
      }
      if (!v) return;
      if (mine !== turn) return v.stop && v.stop();
      put(v);
    }, 150);
  }
  function light() {
    cards.forEach(([b, dot], i) => {
      const on = i === at;
      b.classList.toggle('on', on);
      dot.classList.toggle('on', on);
      b.tabIndex = on ? 0 : -1;
      on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
    });
  }
  function words(e) {
    when.textContent = e.when;
    H('span', { class: 'dl-lane l-' + e.lane }, when, LANE[e.lane]);
    title.textContent = e.t;
    body.textContent = e.p;
    links.textContent = '';
    const more = e.page && get(e.page);
    if (more) btn(links, `More: ${more.nav}`, () => A.go(e.page));
    cite.textContent = 'Source: ';
    e.src
      .split(' ')
      .map(sourceOf)
      .filter(Boolean)
      .forEach(([name, url], i) => {
        if (i) cite.append(' · ');
        H('a', { href: url, target: '_blank', rel: 'noopener' }, cite, name);
      });
    text.scrollTop = 0;
  }
  function select(i) {
    at = clamp(i, 0, list.length - 1);
    const e = list[at],
      k = eraOf(e);
    words(e);
    picture(e);
    mapped(e);
    light();
    count.textContent = `${at + 1} of ${list.length}`;
    back.disabled = !at;
    next.disabled = at === list.length - 1;
    range.setAttribute('aria-valuetext', `${e.when}: ${e.t}`);
    [...eras.children].forEach((b, j) => {
      const on = j === k;
      b.setAttribute('aria-pressed', on);
      if (on && eras.scrollWidth > eras.clientWidth)
        eras.scrollLeft = b.offsetLeft - (eras.clientWidth - b.offsetWidth) / 2;
    });
    // the address follows, so that "Back" comes here again
    clearTimeout(later);
    if (interacted) later = setTimeout(() => A.address('human.' + e.id), 400);
  }

  // ---------- moving
  const still = () => cancelAnimationFrame(glide);
  function jump(i, quick) {
    still();
    interacted = true;
    i = clamp(i, 0, list.length - 1);
    select(i);
    aim = xs[i];
    track.scrollTo({ left: aim, behavior: quick || calm() ? 'auto' : 'smooth' });
    clearTimeout(unaim);
    unaim = setTimeout(() => (aim = null), 1600);
  }
  // the dates one after another
  function stop() {
    clearInterval(playing);
    playing = 0;
    play.textContent = 'Play';
  }
  function start() {
    if (at === list.length - 1) jump(0);
    play.textContent = 'Pause';
    playing = setInterval(() => (at < list.length - 1 ? jump(at + 1) : stop()), PACE);
  }
  // the date nearest to the middle of the strip
  function nearest(x) {
    let lo = 0,
      hi = xs.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      xs[m] < x ? (lo = m) : (hi = m);
    }
    return Math.abs(xs[lo] - x) <= Math.abs(xs[hi] - x) ? lo : hi;
  }
  function moved() {
    frameAsked = 0;
    paintFrame();
    if (aim !== null) {
      if (Math.abs(track.scrollLeft - aim) > 1.5) return;
      aim = null;
    }
    const i = nearest(track.scrollLeft);
    if (i !== at) select(i);
  }
  track.addEventListener('scroll', () => (frameAsked = frameAsked || requestAnimationFrame(moved)), { passive: true });
  const hands = () => {
    still();
    stop();
    aim = null;
    interacted = true;
    root.classList.add('used');
  };
  track.addEventListener('wheel', hands, { passive: true });
  track.addEventListener('touchstart', hands, { passive: true });

  // a mouse drags the strip, and lets go of it with a fling; fingers and touchpads scroll it by themselves
  track.addEventListener('pointerdown', ev => {
    hands();
    if (ev.pointerType !== 'mouse' || ev.button) return;
    drag = { id: ev.pointerId, x: ev.clientX, left: track.scrollLeft, far: false, trail: [[ev.timeStamp, ev.clientX]] };
  });
  track.addEventListener('pointermove', ev => {
    if (!drag || ev.pointerId !== drag.id) return;
    const dx = ev.clientX - drag.x;
    if (!drag.far) {
      if (Math.abs(dx) < 5) return;
      drag.far = true;
      track.setPointerCapture(ev.pointerId);
      track.classList.add('dragging');
    }
    track.scrollLeft = drag.left - dx;
    drag.trail.push([ev.timeStamp, ev.clientX]);
    while (drag.trail.length > 2 && ev.timeStamp - drag.trail[0][0] > 100) drag.trail.shift();
  });
  const letGo = ev => {
    const d = drag;
    drag = null;
    track.classList.remove('dragging');
    if (!d || !d.far) return;
    swallow = true;
    setTimeout(() => (swallow = false), 0);
    const [t0, x0] = d.trail[0],
      [t1, x1] = d.trail[d.trail.length - 1];
    let v = t1 > t0 ? (x0 - x1) / (t1 - t0) : 0; // pixels in a millisecond
    if (calm() || ev.timeStamp - t1 > 80 || Math.abs(v) < 0.3) return;
    let x = track.scrollLeft,
      last = performance.now();
    const run = now => {
      const dt = clamp(now - last, 0, 40);
      last = now;
      x += v * dt;
      track.scrollLeft = x;
      v *= Math.pow(SLOW, dt / 16);
      if (Math.abs(v) > 0.03 && x > 0 && x < total()) glide = requestAnimationFrame(run);
    };
    glide = requestAnimationFrame(run);
  };
  track.addEventListener('pointerup', letGo);
  track.addEventListener('pointercancel', letGo);
  track.addEventListener('click', ev => {
    if (swallow) return;
    const q = ev.target.closest('[data-i]');
    if (q) (stop(), jump(+q.dataset.i));
  });
  // where a key goes to, or null for a key that is not ours
  const goal = k =>
    ({ ArrowLeft: at - 1, ArrowRight: at + 1, PageUp: at - 10, PageDown: at + 10, Home: 0, End: list.length - 1 })[k] ??
    null;
  range.addEventListener('input', () => {
    hands();
    track.scrollLeft = +range.value;
  });
  range.addEventListener('keydown', ev => {
    const to = goal(ev.key);
    if (to === null) return;
    ev.preventDefault();
    jump(to);
  });
  A.keys(ev => {
    const inside = root.contains(document.activeElement),
      r = track.getBoundingClientRect();
    // the arrows move the line from anywhere, while it is on the screen; the other keys only from inside it
    if (!inside && (document.activeElement !== document.body || r.bottom < 0 || r.top > innerHeight)) return false;
    if (!inside && !/^Arrow(Left|Right)$/.test(ev.key)) return false;
    const to = goal(ev.key);
    if (to === null) return false;
    ev.preventDefault();
    stop();
    const card = track.contains(document.activeElement);
    jump(to);
    if (card) cards[at][0].focus({ preventScroll: true });
    return true;
  });

  // ---------- the times, and the stories
  ERAS.forEach(([, name, years], k) => {
    const b = H('button', { type: 'button', 'aria-pressed': false }, eras);
    H('b', {}, b, name);
    H('span', {}, b, years);
    b.addEventListener('click', () => {
      const f = list.findIndex(e => eraOf(e) === k);
      if (f >= 0) (stop(), jump(f));
    });
  });
  [['', 'Everything'], ...LANES].forEach(([id, name]) => {
    const b = H('button', { type: 'button', class: id ? 'l-' + id : null, 'aria-pressed': id === lane }, stories, name);
    b.addEventListener('click', () => {
      stop();
      const y = list[at].y;
      lane = id;
      list = id ? DATES.filter(e => e.lane === id) : DATES;
      [...stories.children].forEach(q => q.setAttribute('aria-pressed', q === b));
      [...eras.children].forEach((q, k) => (q.disabled = !list.some(e => eraOf(e) === k)));
      // stay at the time that was showing
      at = list.reduce((best, e, i) => (Math.abs(e.y - y) < Math.abs(list[best].y - y) ? i : best), 0);
      build();
      jump(at, true);
    });
  });

  // ---------- start
  const resize = new ResizeObserver(() => {
    if (track.clientWidth && track.clientWidth !== wide) {
      build();
      track.scrollLeft = aim = xs[at];
      clearTimeout(unaim);
      unaim = setTimeout(() => (aim = null), 300);
    }
    shown && shown.fit && shown.fit(vis.clientWidth, vis.clientHeight);
    paintOver();
  });
  build();
  track.scrollLeft = xs[at];
  select(at);
  paintFrame();
  resize.observe(track);
  resize.observe(vis);
  A.on(() => {
    turn++;
    still();
    stop();
    map.stop();
    cancelAnimationFrame(frameAsked);
    clearTimeout(soon);
    clearTimeout(later);
    clearTimeout(unaim);
    resize.disconnect();
    shown && shown.stop && shown.stop();
  });
}
