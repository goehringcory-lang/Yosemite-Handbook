// The picture area: what every scene uses to show a map, a chart or a page of its own, with its controls and notes.
import { H, tip, fmt } from './chart.js';
import { net } from './data.js';

const $ = q => document.querySelector(q);
export const el = {
  stage: $('#stage'),
  bar: $('#bar'),
  view: $('#view'),
  map: $('#map'),
  chart: $('#chart'),
  pane: $('#pane'),
  wipe: $('#wipe'),
  read: $('#read'),
  mapbtns: $('#mapbtns'),
  tblbtn: $('#tblbtn'),
  inset: $('#inset'),
  tbl: $('#tbl'),
  ctl: $('#ctl'),
  leg: $('#leg'),
  note: $('#note'),
  wait: $('#wait'),
};
let TR = null, // the 3D map
  drawChart = null, // draws the chart that is open now
  drawing = false,
  drawnSize = '',
  hovered = null, // words for a point on the map
  table = null, // [column names, rows] behind the picture
  cleanup = [],
  keys = null, // what the open scene does with a key
  stopPlay = () => {};

const sizeNow = () => el.chart.clientWidth + ' ' + el.chart.clientHeight;
// A long headline pushes the top of the chart down, and on a phone the top of the map.
// A map does not move up again while its scene is open: it would jump with every new headline.
let top = 0,
  width = 0;
const makeRoom = () => {
  const under = el.read.hidden ? 0 : el.read.offsetTop + el.read.offsetHeight + 2;
  el.chart.style.setProperty('--rt', under + 'px');
  if (width !== el.view.clientWidth) top = 0;
  width = el.view.clientWidth;
  top = Math.max(top, under);
  el.view.style.setProperty('--top', top + 'px');
};

// the pane of the scene before must not lend its styles to this one
const emptyPane = (className = '') => {
  el.pane.className = className;
  el.pane.textContent = '';
};

// ---------- pictures that come over the network: a line at the bottom says when one is late, or will not come
let visit = 0, // counts the scenes that were opened
  coming = 0, // how many pictures this scene still waits for
  missing = false;
const wait = text => {
  el.wait.textContent = text;
  el.wait.hidden = !text;
};
net.watch = picture => {
  const mine = visit,
    late = setTimeout(() => mine === visit && !missing && wait('Loading a picture'), 700),
    end = lost => {
      clearTimeout(late);
      if (mine !== visit) return;
      coming--;
      missing ||= lost;
      if (missing) wait('A picture did not arrive. Check the connection, then open this page again.');
      else if (!coming) wait('');
    };
  coming++;
  picture.then(
    () => end(false),
    () => end(true),
  );
  return picture;
};
// the reader has been told, so the browser need not report it as well
addEventListener('unhandledrejection', e => e.reason?.lost && e.preventDefault());
// a small picture that is only there to look at leaves its place empty, without the sign for a broken picture
addEventListener('error', e => e.target.alt === '' && (e.target.style.visibility = 'hidden'), true);

// On a phone the opening picture of a section has no room for both its name and what it shows now.
// As soon as the reader uses the controls, the name gives way (page.css, .used).
for (const act of ['input', 'change', 'click'])
  el.ctl.addEventListener(act, e => e.target.closest('button, input, select') && el.stage.classList.add('used'));

// everything a scene can call. app.js adds the functions that move between pages.
export const A = {
  map() {
    el.map.hidden = el.mapbtns.hidden = false;
    el.chart.hidden = el.pane.hidden = true;
    emptyPane();
    drawChart = null;
    TR.size();
  },
  chart(draw) {
    el.map.hidden = el.pane.hidden = el.mapbtns.hidden = true;
    emptyPane();
    el.chart.hidden = false;
    drawChart = () => {
      el.chart.className = '';
      el.chart.textContent = '';
      draw(el.chart);
    };
    A.redraw();
  },
  // free space for photographs, games and tools
  pane(fill, className = '') {
    el.map.hidden = el.chart.hidden = el.mapbtns.hidden = true;
    drawChart = null;
    el.pane.hidden = false;
    emptyPane(className);
    el.pane.scrollTop = 0;
    fill(el.pane);
    return el.pane;
  },
  // a picture with many labels asks for more height, in pixels: on a phone,
  tall(height) {
    el.stage.style.setProperty('--pic', height + 'px');
  },
  // and on a laptop with a low window
  room(height) {
    el.stage.style.setProperty('--least', height + 'px');
  },
  // run f when this scene closes
  on(f) {
    cleanup.push(f);
  },
  // f gets every key that is pressed, before the guide itself, and gives back true when it has used it
  keys(f) {
    keys = f;
  },
  redraw() {
    if (!drawChart || drawing) return;
    tip(null);
    drawing = true;
    try {
      // a longer headline leaves the chart less height: then it is drawn once more, before anyone sees the first
      drawnSize = '';
      for (let k = 0; k < 2 && sizeNow() !== drawnSize; k++) {
        drawnSize = sizeNow();
        drawChart();
      }
    } finally {
      drawing = false;
    }
  },
  // the headline over the picture. fill: adds what else belongs into its box
  read(title, more, fill) {
    el.read.hidden = false;
    el.read.textContent = '';
    H('strong', {}, el.read, title);
    if (more) H('span', {}, el.read, more);
    if (fill) fill(el.read);
    makeRoom();
  },
  note(text) {
    el.note.textContent = text || '';
  },
  legend(rows, wide) {
    el.leg.textContent = '';
    el.leg.className = wide ? 'wide' : '';
    rows.forEach(l => {
      const d = H('span', {}, el.leg);
      if (l.c) H('i', { style: 'background:' + l.c }, d);
      d.append(l.l);
    });
  },
  // a row of buttons, one of them on
  seg(options, value, on) {
    const g = H('div', { class: 'seg', role: 'group' }, el.ctl);
    options.forEach(([key, label]) => {
      const b = H('button', { type: 'button', 'aria-pressed': key === value }, g, label);
      b.addEventListener('click', () => {
        [...g.children].forEach(x => x.setAttribute('aria-pressed', x === b));
        on(key);
      });
    });
    return g;
  },
  btn(label, on, main) {
    const b = H('button', { type: 'button', class: 'btn' + (main ? ' main' : '') }, el.ctl, label);
    b.addEventListener('click', () => on(b));
    return b;
  },
  select(label, options, value, on) {
    const w = H('label', { class: 'sel' }, el.ctl);
    H('span', {}, w, label);
    const s = H('select', {}, w);
    options.forEach(([key, text]) => {
      const q = H('option', { value: key }, s, text);
      if (String(key) === String(value)) q.selected = true;
    });
    s.addEventListener('change', () => on(s.value));
    return s;
  },
  // o: min max step v label on; play (ms a step), ticks (names for steps), f (how to print the value), k (a second slider gets its own key)
  slider(o) {
    stopPlay();
    const key = o.k || 'a',
      old = el.ctl.querySelector(`.sld[data-k="${key}"]`),
      w = H('div', { class: 'sld', 'data-k': key });
    old ? old.replaceWith(w) : el.ctl.appendChild(w);
    const label = H('label', {}, w);
    H('span', {}, label, o.label);
    const i = H('input', { type: 'range', min: o.min, max: o.max, step: o.step || 1, value: o.v }, label),
      out = H('output', {}, w),
      bare = !o.f && !o.ticks && (o.max === 100 || o.max === 6);
    const print = v => {
      const s = o.f ? o.f(+v) : o.ticks ? o.ticks[v] : o.max > 1800 ? v : bare ? '' : fmt(+v);
      out.textContent = s;
      if (s && (o.f || o.ticks)) i.setAttribute('aria-valuetext', s);
    };
    out.hidden = bare;
    const set = v => {
      i.value = v;
      print(v);
      o.on(+v);
    };
    i.addEventListener('input', () => {
      stopPlay();
      set(i.value);
    });
    if (o.play) {
      const b = H('button', { type: 'button', class: 'play' }, null, 'Play');
      w.prepend(b);
      let timer = null;
      const stop = () => {
        clearInterval(timer);
        timer = null;
        b.textContent = 'Play';
      };
      stopPlay = stop;
      b.addEventListener('click', () => {
        if (timer) return stop();
        if (+i.value >= o.max) set(o.min);
        b.textContent = 'Pause';
        timer = setInterval(() => {
          const n = +i.value + (o.step || 1);
          if (n > o.max + 1e-9) return stop();
          set(n);
        }, o.play);
      });
    }
    print(o.v);
    o.on(+o.v);
    return set;
  },
  hover(f) {
    hovered = f;
  },
  click(f) {
    TR.onclick = f;
  },
  // two pictures of the same ground, with a line between them
  wipe(a, b) {
    el.wipe.hidden = false;
    el.wipe.textContent = '';
    H('b', { class: 'wa' }, el.wipe, a);
    H('b', { class: 'wb' }, el.wipe, b);
  },
  wipeAt(x) {
    el.wipe.style.setProperty('--x', x * 100 + '%');
  },
  inset(draw) {
    el.inset.hidden = false;
    el.inset.draw = draw;
    draw(el.inset);
  },
  // name: what the table holds, for the button that opens it
  table(columns, rows, name = 'the numbers') {
    table = [columns, rows, name];
    el.tblbtn.textContent = 'Show ' + name;
    el.tblbtn.hidden = false;
    if (!el.tbl.hidden) showTable();
  },
};

function showTable() {
  if (!table) return;
  const [columns, rows, name] = table;
  el.tbl.textContent = '';
  el.tbl.hidden = false;
  const bar = H('div', { class: 'tbar' }, el.tbl);
  H('strong', {}, bar, name[0].toUpperCase() + name.slice(1));
  const copy = H('button', { class: 'btn', type: 'button' }, bar, 'Copy for a spreadsheet');
  copy.addEventListener('click', async () => {
    const text = [columns, ...rows].map(l => l.map(v => v ?? '').join('\t')).join('\n');
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const a = H('textarea', {}, el.tbl);
      a.value = text;
      a.select();
      document.execCommand('copy');
      a.remove();
    }
    copy.textContent = 'Copied';
  });
  const close = H('button', { class: 'btn', type: 'button' }, bar, 'Close');
  close.addEventListener('click', () => (el.tbl.hidden = true));
  const t = H('table', {}, H('div', { class: 'tw' }, el.tbl)),
    head = H('tr', {}, H('thead', {}, t)),
    body = H('tbody', {}, t);
  columns.forEach(v => H('th', { scope: 'col' }, head, v));
  rows.forEach(l => {
    const q = H('tr', {}, body);
    l.forEach(v => H('td', {}, q, v == null ? '–' : typeof v === 'number' && Math.abs(v) >= 1e4 ? fmt(v) : v));
  });
}
el.tblbtn.addEventListener('click', () => (el.tbl.hidden ? showTable() : (el.tbl.hidden = true)));

export const keyed = e => !!keys && keys(e);

// close the scene that is open and clear the picture
export function clear() {
  stopPlay();
  stopPlay = () => {};
  cleanup.splice(0).forEach(f => {
    try {
      f();
    } catch (e) {
      console.error(e);
    }
  });
  [el.ctl, el.leg, el.note, el.pane].forEach(e => (e.textContent = ''));
  [el.read, el.inset, el.wipe, el.tbl, el.tblbtn, el.pane].forEach(e => (e.hidden = true));
  table = hovered = drawChart = keys = null;
  visit++;
  coming = 0;
  missing = false;
  wait('');
  ['--pic', '--least'].forEach(p => el.stage.style.removeProperty(p));
  el.stage.classList.remove('used');
  el.view.style.removeProperty('--top');
  top = 0;
  tip(null);
  TR.onclick = null;
}

const VIEWS = [
  ['park', 'Whole park'],
  ['valley', 'Yosemite Valley'],
  ['tuol', 'Tuolumne'],
  ['grove', 'Mariposa Grove'],
];
export function start(terrain) {
  TR = terrain;
  TR.onhover = (p, e) => (hovered && p ? tip(e, hovered(p)) : tip(null));
  VIEWS.forEach(([view, label]) => {
    const b = H('button', { type: 'button' }, el.mapbtns, label);
    b.addEventListener('click', () => TR.view(view));
  });
  const z = H('div', { class: 'zoom' }, el.mapbtns);
  [
    ['+', 'Zoom in', 0.7],
    ['−', 'Zoom out', 1.4],
  ].forEach(([sign, label, by]) => {
    const b = H('button', { type: 'button', 'aria-label': label, title: label }, z, sign);
    b.addEventListener('click', () => TR.zoom(by));
  });
  const hint = H('p', { class: 'maphint' }, el.view, 'To zoom with the wheel, click the map first');
  let hide;
  TR.hint = () => {
    hint.classList.add('on');
    clearTimeout(hide);
    hide = setTimeout(() => hint.classList.remove('on'), 1400);
  };
  // draw again when the window changes, or when the controls below or the headline above take more room
  let timer;
  const again = new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      makeRoom();
      if (sizeNow() !== drawnSize) A.redraw();
      if (!el.inset.hidden) el.inset.draw(el.inset);
    }, 60);
  });
  again.observe(el.stage);
  again.observe(el.chart);
}
