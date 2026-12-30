// Start the guide, draw the tabs, and open the pages.
import { plant } from './life/tree.js';
import { ALL, GR, JOINED, STORY, get } from './guide.js';
import { load, LZ, net } from './data.js';
import { Terrain } from './terrain.js';
import { ST, init } from './stages.js';
import { SP2 } from './stages2.js';
import { S4 } from './stages3.js';
import { HS } from './human.js';
import { TS } from './time.js';
import { LS } from './learn.js';
import { FACTS } from './facts/index.js';
import { MS } from './making/film.js';
import { HISTORY_SCENES } from './history/scenes.js';
import { ARCHIVE_SCENES } from './archive/scenes.js';
import { LIVES_SCENES } from './lives/page.js';
import { CRAFT_SCENES } from './craft/scenes.js';
import { kit } from './kit.js';
import { heading } from './tool.js';
import { WATER_SCENES } from './fishfrog.js';
import { MAMMAL_SCENES } from './mammals/scenes.js';
import { SLICE_SCENES } from './mammals/slice.js';
import { BEARMAP_SCENES } from './bear/habitat.js';
import { H } from './chart.js';
import { finder } from './search.js';
import { A, el, clear, start, keyed } from './picture.js';
import { top, scenes, below, tips, jumpsFor } from './page.js';
import { home, group, history as historyPage } from './home.js';
import { about } from './about.js';
import { placeReport } from './place.js';
import { NIGHT_SCENES } from './night/scenes.js';
import { ASTRO_SCENES } from './astro/scenes.js';
import { VILLAGE_SCENES } from './village/scenes.js';
import { BRIDGE_SCENES } from './bridges/scenes.js';
import { FIREFALL_SCENES } from './firefall/scenes.js';
import { COUNT_SCENES } from './counts/scenes.js';
import { ROAD_SCENES } from './roads/scenes.js';
import { ECOLOGY_SCENES } from './ecology/scenes.js';
import { SEQ_SCENES } from './sequoia/scenes.js';
import { FIRE_SCENES } from './fire/scenes.js';
import { TREE_SCENES } from './trees/scenes.js';
import { MEADOW_SCENES } from './meadow/scenes.js';
import { sheet, factSheet } from './print.js';
import { CLIMB_SCENES } from './climbing/scenes.js';
import { LOOK_SCENES } from './look/scenes.js';
import { GOV_SCENES } from './gov/scenes.js';
import { OBS_SCENES } from './observer/scenes.js';
import { NOTE_SCENES } from './notebook/scenes.js';
import { OWL_SCENES } from './owlprey/scenes.js';
import { WEED_SCENES } from './weeds/scenes.js';
import { name } from './name.json';
import { reveal } from './field/cards.js';
import { openNote } from './notebook/notes.js';

Object.assign(
  ST,
  SP2,
  HS,
  TS,
  LS,
  S4,
  MS,
  HISTORY_SCENES,
  ARCHIVE_SCENES,
  LIVES_SCENES,
  NIGHT_SCENES,
  ASTRO_SCENES,
  CRAFT_SCENES,
  VILLAGE_SCENES,
  BRIDGE_SCENES,
  FIREFALL_SCENES,
  COUNT_SCENES,
  ROAD_SCENES,
  CLIMB_SCENES,
  ECOLOGY_SCENES,
  SEQ_SCENES,
  MAMMAL_SCENES,
  SLICE_SCENES,
  BEARMAP_SCENES,
  FIRE_SCENES,
  WATER_SCENES,
  TREE_SCENES,
  MEADOW_SCENES,
  LOOK_SCENES,
  GOV_SCENES,
  OBS_SCENES,
  NOTE_SCENES,
  OWL_SCENES,
  WEED_SCENES,
);

const $ = q => document.querySelector(q),
  root = document.documentElement,
  narrow = () => innerWidth <= 900,
  part = {
    main: $('main'),
    panel: $('#panel'),
    below: $('#below'),
    tips: $('#tips'),
    groups: $('#grp'),
    tabs: $('#nav'),
    cap: $('#cap'),
  };
let D,
  TR,
  find, // opens the search box
  page = null, // the page that is open: a subject, a tool or a group
  at = 0, // the picture that is open on it
  shows = () => {}; // marks the button of the open picture and shows the words about it

// ---------- small memory on this computer: theme, pages visited, scores, facts that were kept
const keep = (key, value) => {
  try {
    if (value === undefined) return localStorage.getItem(key);
    value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value);
  } catch (e) {
    return null;
  }
};
const seen = new Set((keep('yg-seen') || '').split(' ').filter(Boolean));
const remember = what => {
  seen.add(what);
  keep('yg-seen', [...seen].join(' '));
};
// A page that opens with a picture shows it on a dark stage, in both themes. A tool has the colors of the page around it.
const dress = () => {
  const immersive = page && !part.main.classList.contains('k-tool'),
    t = immersive ? 'dark' : root.dataset.theme;
  el.stage.dataset.theme = t;
  if (TR) TR.fog(getComputedStyle(el.stage).getPropertyValue('--sky').trim(), t === 'dark');
};
const setTheme = t => {
  root.dataset.theme = t;
  keep('yg-theme', t);
  dress();
  A.redraw();
  $('#theme').textContent = t === 'dark' ? 'Light' : 'Dark';
  dispatchEvent(new Event('yg-theme'));
};

// ---------- pictures
function draw(scene, arg) {
  clear();
  caption();
  ST[scene](arg);
}
function openPicture(i, { quiet } = {}) {
  at = i;
  shows(i);
  remember(page.id + '.' + i);
  draw(page.s[i].k);
  if (quiet) return;
  address(page.id + (i ? '.' + (i + 1) : ''));
  if (el.stage.getBoundingClientRect().top < 0) scrollTo(0, 0);
}

// ---------- pages
function subjectPage(c, i) {
  shows = scenes(part.panel, c, openPicture);
  top(part.panel, c, jumpsFor(c));
  below(part.below, c);
  openPicture(i, { quiet: true });
}
let spot = null; // the place on the map that was asked about last
function toolPage(c, arg) {
  top(part.panel, c, []);
  const side = H('div', { class: 'side' }, part.panel);
  remember(c.id);
  draw(c.k || 'spot', arg);
  if (c.id === 'place' && spot) placeReport(side, spot);
  else if (c.side) c.side(side, arg);
  below(part.below, c);
}
function widePage(c, arg) {
  clear();
  heading(part.below, c);
  c.wide(H('div', { class: 'show' }, part.below), arg);
  below(part.below, c);
  remember(c.id);
}

// ---------- moving around
const address = (h, push) => {
  try {
    if (push) {
      history.replaceState({ y: scrollY }, '');
      history.pushState(null, '', '#' + h);
    } else history.replaceState(history.state, '', '#' + h);
  } catch (e) {}
};
// h: a page, or a page and something on it: bear, bear.3 (third picture), bear.f12 (a fact), birds.n57 (an old note), bear.tips, numbers.tables
// y: the place on the page to return to
function go(h, { push = true, y = 0 } = {}) {
  h = String(h || '') || 'home';
  const first = h.split('.')[0],
    named = JOINED[first] || first,
    // a section that opens with one of its pages
    id = GR.find(q => q.id === named)?.home || named,
    rest = h.slice(first.length + 1),
    c = get(id),
    g = GR.find(q => q.id === (c ? c.g : id)),
    opens = g && (!c || g.home === id), // the page is the opening of its section
    open = c || g || { id: id === 'about' ? 'about' : 'home' },
    same = page && page.id === open.id;
  const fact = c && /^f\d+$/.test(rest),
    card = c && rest.startsWith('sp-'),
    toTips = rest === 'tips',
    scene = c && c.kind === 'page' ? Math.min(c.s.length, Math.max(1, parseInt(rest) || 1)) - 1 : 0;
  h = id + '.' + rest;
  address((opens ? g.id : open.id) + (rest && (c || open.id === 'key') ? '.' + rest : ''), push && !same);
  const scrolled = same ? part.panel.scrollTop : 0;
  if (!(same && (fact || card || toTips))) {
    page = open;
    at = 0;
    setTabs(open.id);
    part.main.className =
      'k-' +
      (c ? (c.kind === 'fixed' ? 'tool' : c.kind) : g || open.id === 'about' ? 'wide' : 'home') +
      (opens && g.hero ? ' k-hero' : '');
    [el.bar, part.panel, part.below, part.tips].forEach(e => (e.textContent = ''));
    dress();
    if (c && c.open) c.open(rest);
    if (c && c.kind === 'page') subjectPage(c, scene);
    else if (opens && c) {
      clear();
      historyPage(g, { below: part.below, rest });
      below(part.below, c);
    } else if (c && c.kind === 'wide') widePage(c, rest);
    else if (c) toolPage(c, rest);
    else if (g) {
      g.hero ? draw(g.hero) : clear();
      group(g, { below: part.below, band: part.tips, rest });
    } else if (open.id === 'about') {
      clear();
      about(part.below, part.tips);
    } else {
      home({ panel: part.panel, below: part.below, band: part.tips, find });
      draw('home');
    }
    if (c) tips(part.tips, c);
    part.panel.scrollTop = scrolled;
    document.title = (open.nav ? open.nav + ' – ' : '') + name;
    if (!document.querySelector('.hit')) scrollTo(0, y);
  }
  // a species card, or a fact that stands on one, has to be opened first
  if (card || (fact && !document.getElementById(h))) reveal(h);
  if (fact && document.getElementById(h)) A.show(document.getElementById(h));
  if (c && c.kind === 'page' && /^n\d+$/.test(rest)) openNote(+rest.slice(1));
  if (toTips) part.tips.scrollIntoView();
  // a part of the page that has a name, such as numbers.tables
  if (/^[a-z]+$/.test(rest) && !toTips && document.getElementById(rest)) document.getElementById(rest).scrollIntoView();
}
Object.assign(A, {
  go,
  address,
  keep,
  seen,
  panel: part.panel,
  stage: el.stage,
  print: sheet,
  // a report on one spot of the map
  place(q) {
    spot = q;
    if (page && page.id === 'place') placeReport(part.panel.querySelector('.side'), q);
    else {
      go('place');
    }
    if (narrow()) part.panel.querySelector('.side').scrollIntoView();
  },
  // bring something on the page into view and mark it
  show(target) {
    document.querySelectorAll('.hit').forEach(e => e.classList.remove('hit'));
    target.classList.add('hit');
    target.scrollIntoView({ block: 'center' });
  },
});

// ---------- tabs
// fade the end of a row of tabs when there is more to scroll to
const fade = row => {
  row.classList.toggle('ml', row.scrollLeft > 6);
  row.classList.toggle('mr', row.scrollLeft + row.clientWidth < row.scrollWidth - 6);
};
[part.tabs, part.groups].forEach(row => {
  row.addEventListener('scroll', () => fade(row), { passive: true });
  new ResizeObserver(() => fade(row)).observe(row);
});
const current = (b, on) => b.setAttribute('aria-current', on ? 'page' : 'false');
const center = (row, b) => (row.scrollLeft = b.offsetLeft - row.clientWidth / 2 + b.offsetWidth / 2);
function setTabs(id) {
  const c = get(id),
    g = GR.find(q => q.id === (c ? c.g : id));
  [...part.groups.children].forEach(b => {
    current(b, g && b.dataset.go === g.id);
    if (g && b.dataset.go === g.id) center(part.groups, b);
  });
  document.querySelectorAll('.util [data-go],.brand').forEach(b => current(b, b.dataset.go === id));
  if (part.tabs.dataset.g !== (g ? g.id : '')) {
    part.tabs.dataset.g = g ? g.id : '';
    part.tabs.textContent = '';
    part.tabs.hidden = !g;
    if (g)
      g.ch.forEach(k => {
        const b = H('button', { type: 'button', 'data-go': k }, part.tabs, get(k).nav);
        b.addEventListener('click', () => go(k));
      });
  }
  // pages that belong to one of the others show only while they, or that one, are open
  if (g && g.folds)
    g.folds.forEach(f => {
      const open = f.length > 1 && f.includes(id);
      f.forEach((k, i) => {
        const b = part.tabs.children[g.ch.indexOf(k)];
        b.className = i ? 'sub' : open ? 'open' : '';
        b.hidden = !!i && !open;
      });
    });
  [...part.tabs.children].forEach(b => {
    current(b, b.dataset.go === id);
    if (b.dataset.go === id) center(part.tabs, b);
  });
  fade(part.tabs);
  fade(part.groups);
}

// ---------- full picture: hide everything but the scene, for showing to a group
const isBig = () => document.body.classList.contains('bigp');
function big(on) {
  document.body.classList.toggle('bigp', on);
  if (on) root.requestFullscreen && root.requestFullscreen().catch(() => {});
  else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  caption();
  setTimeout(() => {
    TR.size();
    A.redraw();
  }, 60);
}
function caption() {
  part.cap.hidden = !isBig();
  if (!isBig()) return;
  part.cap.textContent = '';
  const words = H('div', {}, part.cap),
    buttons = H('div', { class: 'cn' }, part.cap),
    add = (label, f, off) => {
      const b = H('button', { type: 'button', class: 'btn' }, buttons, label);
      b.disabled = !!off;
      b.addEventListener('click', f);
    };
  if (page && page.s) {
    H('strong', {}, words, page.s[at].t);
    H('p', {}, words, page.s[at].p.replace(/ ?Tap the dots to explore closer[^.]*\./, ''));
    add('Back', () => step(-1), !at && !nextPage(-1));
    add('Next', () => step(1), !page.s[at + 1] && !nextPage(1));
  }
  add('Close full picture', () => big(false));
}
// the next picture, and after the last one the next subject
const nextPage = by => STORY.includes(page) && STORY[STORY.indexOf(page) + by];
function step(by) {
  if (!page || !page.s) return;
  if (page.s[at + by]) return openPicture(at + by);
  const next = nextPage(by);
  if (next) go(next.id + (by < 0 && next.s.length > 1 ? '.' + next.s.length : ''));
}

// ---------- start
// stands in for the 3D map in a browser that cannot draw it
const noMap = () => {
  const no = () => {};
  return {
    ...Object.fromEntries(
      'set season riverLines turn fit view zoom bands draw points move label iceLine fog size paint addLidar lidar trees'
        .split(' ')
        .map(k => [k, no]),
    ),
    labels: [],
    reduced: true,
    U: { uWipe: {} },
    h: () => 0,
  };
};
async function begin() {
  root.dataset.theme =
    keep('yg-theme') || root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  D = await load();
  await plant(D.tree);
  try {
    TR = new Terrain(el.map, D.G, D.V, D.im, D.mask, D.L);
    TR.bnd = D.bnd;
  } catch (e) {
    console.error(e);
    H(
      'p',
      { class: 'nogl' },
      el.map,
      'This browser could not start 3D graphics, so the maps are unavailable. The facts, charts, images, and interactive features still work.',
    );
    TR = noMap();
  }
  init(D, TR, A);
  kit(A, D, TR);
  start(TR);
  window.__yg = { TR, go, D, ST, A, ALL, GR, LZ, net, big, openPicture };

  GR.forEach(g => {
    const b = H('button', { type: 'button', 'data-go': g.id }, part.groups, g.nav);
    b.addEventListener('click', () => go(g.id));
  });
  document
    .querySelectorAll('header .brand,header .util [data-go]')
    .forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
  $('#theme').addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));
  setTheme(root.dataset.theme);
  $('#bigbtn').addEventListener('click', () => big(true));
  document.addEventListener('fullscreenchange', () => !document.fullscreenElement && isBig() && big(false));
  find = finder();
  $('#findbtn').addEventListener('click', () => find());
  new ResizeObserver(([e]) => root.style.setProperty('--hh', e.target.offsetHeight + 'px')).observe($('header'));

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  addEventListener('popstate', e => go(location.hash.slice(1), { push: false, y: e.state ? e.state.y : 0 }));
  addEventListener('keydown', e => {
    if (e.target.matches('input,select,textarea')) return;
    if (e.key === '/' || (e.key === 'k' && (e.metaKey || e.ctrlKey))) {
      e.preventDefault();
      return find();
    }
    if (e.key === 'Escape' && isBig()) return big(false);
    if (e.target.matches('rect,[role=button],canvas,.game *') || !page) return;
    if ((page.key && page.key(e)) || keyed(e)) return;
    if (!page.s) return;
    if (e.key === 'ArrowRight' && (isBig() || page.s[at + 1])) step(1);
    if (e.key === 'ArrowLeft' && (isBig() || page.s[at - 1])) step(-1);
  });
  // the browser's own Print command gives the fact sheet of the page that is open
  addEventListener('beforeprint', () => page && FACTS[page.id] && factSheet(page));

  $('#load').remove();
  go(location.hash.slice(1), { push: false });
  window.__ready = 1;
}
begin().catch(e => {
  console.error(e);
  const l = $('#load');
  if (l) l.textContent = 'The handbook could not open: ' + e.message;
});
