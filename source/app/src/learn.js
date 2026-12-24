// The two groups of tools: "Look it up" and "For programs".
import { H, S, fmt, frame, mark } from './chart.js';
import { env, MONTH } from './kit.js';
import { A, para } from './tool.js';
import { TOOL } from './facts/tools.js';
import { LIST } from './facts/index.js';
import { LS2, TOOLS2 } from './learn2.js';
import { LS3, TOOLS3 } from './build.js';
import { TRIVIA_SCENES, TRIVIA_TOOL } from './trivia.js';
import { dayScene, daySide } from './day.js';
import { askPage, askPractice, checkPage, checkPractice, factsPage, newsPage, newsPractice } from './lookup.js';
import { keptPage } from './kept.js';
import { NUMBERS, numbersBelow } from './numbers.js';
import { placeSide } from './place.js';
import { FILMS_TOOL } from './films/films.js';

// ---------- studies: a dot for every study, and a list to search below
let paperSubj = '';
function papersScene() {
  const D = env.D,
    R = D.papers.filter(q => +q[2] >= 1960),
    pale = 'color-mix(in srgb,var(--c1) 34%,var(--panel))';
  A.chart(h => {
    const by = {};
    R.forEach(q => (by[q[2]] = by[q[2]] || []).push(q));
    const mx = Math.max(...Object.values(by).map(l => l.length)),
      f = frame(h, {
        x: [1968, 2027],
        y: [0, mx + 1],
        m: { l: 34, r: 16, t: 26, b: 34 },
        yl: 'Studies listed, by year',
        xt: [1970, 1980, 1990, 2000, 2010, 2020],
        label: 'Number of studies by year',
      }),
      cw = f.X(2001) - f.X(2000),
      rh = f.Y(0) - f.Y(1),
      r = Math.max(3, Math.min(cw, rh) * 0.42);
    Object.values(by).forEach(l =>
      l
        .sort((a, b) => (b[0] === paperSubj) - (a[0] === paperSubj))
        .forEach((q, i) => {
          const on = !paperSubj || q[0] === paperSubj,
            c = S(
              'circle',
              {
                cx: f.X(+q[2]),
                cy: f.Y(i + 0.5),
                r,
                fill: !on ? 'var(--line)' : q[7] ? pale : 'var(--c1)',
                class: 'nd',
              },
              f.g,
            );
          mark(
            c,
            () => [q[3], `${q[1].split(';')[0]}${q[1].includes(';') ? ' and others' : ''}, ${q[2]}`, q[0]],
            () => q[5] && open(q[5], '_blank', 'noopener'),
          );
        }),
    );
  });
  const wider = D.papers.filter(q => q[7]).length;
  A.read(`${D.papers.length} studies`, 'Each dot represents one study. Click a dot to open it.');
  A.legend([
    { c: 'var(--c1)', l: `Uses Yosemite data (${D.papers.length - wider})` },
    { c: pale, l: `Broader study; Yosemite sites not confirmed (${wider})` },
  ]);
  A.note('This list is not exhaustive. It emphasizes recent studies readily available online.');
}
let search = '';
function papersBelow(p) {
  const D = env.D,
    s0 = H('section', { id: 'facts' }, p);
  H('h2', {}, s0, 'All studies');
  const w = H('div', { class: 'filters' }, s0),
    i = H('input', { type: 'search', placeholder: 'Title, author, or subject', 'aria-label': 'Search the studies' }, w),
    s = H('select', { 'aria-label': 'Subject' }, w),
    c = para(w, '', 'dim'),
    l = H('div', { class: 'rows' }, s0);
  i.value = search;
  search = '';
  H('option', { value: '' }, s, 'All subjects');
  [...new Set(D.papers.map(q => q[0]))].sort().forEach(q => H('option', { value: q }, s, q));
  paperSubj = '';
  const run = () => {
    const t = i.value.toLowerCase().split(/\s+/).filter(Boolean),
      R = D.papers
        .filter(q => (!s.value || q[0] === s.value) && t.every(k => q.join(' ').toLowerCase().includes(k)))
        .sort((a, b) => (+b[2] || 0) - (+a[2] || 0));
    c.textContent = `${R.length} of ${D.papers.length} studies, newest first`;
    l.textContent = '';
    R.forEach(q => {
      const a = H('article', { class: 'fact' }, l),
        h = H('h3', {}, a);
      q[5] ? H('a', { href: q[5], target: '_blank', rel: 'noopener' }, h, q[3]) : (h.textContent = q[3]);
      para(a, `${q[1]}, ${q[2]}. ${q[4]}`);
      if (q[6]) para(a, q[7] ? q[6] + '.' : 'Yosemite data: ' + q[6], 'dim');
    });
  };
  i.addEventListener('input', run);
  s.addEventListener('change', () => {
    paperSubj = s.value;
    run();
    A.redraw();
  });
  run();
}

export const LS = { ...LS2, ...LS3, ...TRIVIA_SCENES, ...NUMBERS, day: dayScene, papers: papersScene };

// kind: 'page' has a picture with facts or tables below it, 'wide' uses the whole width,
// 'tool' grows as long as it needs beside its panel, 'fixed' keeps the picture in view
const from2 = (id, more) => ({ ...TOOLS2.find(t => t.id === id), kind: 'tool', ...more });
const say = (b, em, small) => {
  const s = H('span', { class: 'tn' }, b);
  H('em', {}, s, em);
  if (small) H('small', {}, s, small);
};
const LOOK = [
  {
    id: 'numbers',
    nav: 'Numbers',
    title: 'Yosemite in numbers',
    kind: 'page',
    below: numbersBelow,
    jumps: [['All tables', '#tables']],
    short: 'Elevations, waterfalls, monthly climate normals, driving distances, key dates, and where authoritative sources differ.',
    words: 'statistics height elevation distance miles weather average temperature size dates records',
    s: [
      {
        k: 'num_tall',
        t: 'How tall is it?',
        b: ['3,593 feet', 'from the base of El Capitan to its summit'],
        p: 'Compare Yosemite’s cliffs and waterfalls on a single scale alongside three famous buildings.',
      },
      {
        k: 'clim_year',
        t: 'Weather, month by month',
        b: ['89 °F', 'average July afternoon in Yosemite Valley'],
        p: 'Average highs, lows, and precipitation for Yosemite Valley and Tuolumne Meadows, from 1991 to 2020.',
      },
      {
        k: 'num_far',
        t: 'How far is it from Yosemite Valley?',
        b: ['1 hour', 'by car from Yosemite Valley to Glacier Point'],
        p: 'Summer driving times without traffic. Several park roads close in winter.',
      },
    ],
    tile: b => say(b, '3,593 feet', 'El Capitan, from base to summit'),
  },
  {
    id: 'facts',
    nav: 'All facts',
    title: 'All facts',
    kind: 'wide',
    wide: factsPage,
    short: 'Search every fact in the handbook and save the ones you need.',
    words: 'search list everything',
    tile: b => say(b, fmt(LIST.length), 'facts, each with its source'),
  },
  {
    id: 'ask',
    nav: 'Visitor questions',
    title: 'Questions visitors ask',
    kind: 'wide',
    wide: askPage,
    practice: askPractice,
    short: 'Common visitor questions with concise, evidence-based answers.',
    words: 'faq answers practice',
    tile: b => H('span', { class: 't-bub' }, b, '“Where is the tree you can drive through?”'),
  },
  {
    id: 'check',
    nav: 'Common mistakes',
    title: 'Common mistakes',
    kind: 'wide',
    wide: checkPage,
    practice: checkPractice,
    short: 'Common claims about Yosemite, tested against the evidence.',
    words: 'myth talking point claim test wrong true',
    tile: b => {
      const s = H('span', { class: 'tn t-say' }, b);
      H('em', {}, s, '“Bears sleep all winter.”');
    },
  },
  {
    id: 'news',
    nav: 'What has changed',
    kind: 'wide',
    wide: newsPage,
    practice: newsPractice,
    short: 'Outdated statements and the current science that replaced them.',
    words: 'update new science',
    tile: b => {
      const s = H('span', { class: 'tn t-news' }, b);
      H('s', {}, s, 'The Grizzly Giant is 3,800 years old');
      H('em', {}, s, 'About 3,000');
    },
  },
  from2('now', { nav: 'Out this month', short: '260 plants and animals, sorted by month and elevation.' }),
  {
    id: 'day',
    nav: 'This day',
    title: 'On this day',
    kind: 'fixed',
    k: 'day',
    side: daySide,
    short: 'Ranger observations and park history for every day of the year.',
    words: 'calendar notebook nature notes history today',
    tile: b => {
      const n = new Date(),
        c = H('span', { class: 't-cal' }, b);
      H('b', {}, c, MONTH[n.getMonth()]);
      H('strong', {}, c, n.getDate());
    },
  },
  {
    id: 'place',
    nav: 'Any spot',
    title: 'Any spot on the map',
    kind: 'fixed',
    side: placeSide,
    short: 'Click anywhere on the map for a site report on that location.',
    words: 'map location report',
  },
  FILMS_TOOL,
  {
    id: 'papers',
    nav: 'Studies',
    kind: 'page',
    below: papersBelow,
    open: arg => (search = arg ? decodeURIComponent(arg) : ''),
    short: 'Search scientific studies by title, author, or subject.',
    words: 'papers research sources references',
    s: [
      {
        k: 'papers',
        t: 'Studies by year',
        b: ['since 1970', 'most studies in this collection'],
        p: 'Each dot represents one study. Select a subject below the chart to highlight its studies.',
      },
    ],
    tile: (b, D) => say(b, String(D.papers.length), 'studies of Yosemite and the Sierra Nevada'),
  },
];
const PROGRAMS = [
  {
    id: 'kept',
    nav: 'Kept facts',
    title: 'Kept facts',
    kind: 'wide',
    wide: keptPage,
    short: 'Your saved facts and notes, ready to print or copy.',
    words: 'saved list favorites my facts',
    tile: b => say(b, 'Kept', 'facts you saved, with your own notes'),
  },
  ...TOOLS3.map(t => ({ ...t, kind: 'tool' })),
  from2('props', { short: 'Twenty-three hands-on demonstrations that fit in a daypack.' }),
  from2('eye', { short: 'A photo identification quiz covering 260 plants and animals.' }),
  TRIVIA_TOOL,
  from2('paths', { short: 'Eight guided routes through the handbook for different roles and seasons.' }),
];
export const TOOLS = [...LOOK, ...PROGRAMS].map(t => ({ ...t, what: t.what || TOOL[t.id].what, tips: t.tips || TOOL[t.id].tips }));
export const LOOK_IDS = LOOK.map(t => t.id);
export const PROGRAM_IDS = PROGRAMS.map(t => t.id);
