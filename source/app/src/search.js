// Search over everything in the guide: pages, facts, pictures, questions, species, names, places, notebook and studies
import { H } from './chart.js';
import { LZ } from './data.js';
import { GR, get } from './guide.js';
import { env } from './kit.js';
import { A } from './tool.js';
import { LIST } from './facts/index.js';
import { FIELD } from './field/index.js';
import { slug } from './field/cards.js';
import { MYTHS, SAFE } from './myths.js';
import { QA } from './questions.js';
import { NEWS, PROPS, PROGS, PATHS } from './teach.js';
import { MORE } from './history/dragline_dates.js';
import { PHOTOS } from './archive/page.js';
import { CLIMBERS } from './climbing/climbers.js';
import { PEOPLE } from './lives/people.js';
import { addressOfNote, notes } from './notebook/notes.js';

const plain = s => s.toLowerCase().replace(/[’‘]/g, "'");

// one entry: where it comes from, title, a line below it, more words to look in, what a click opens, a bonus for the
// ranking, and other names of the same thing
function index() {
  const D = env.D,
    all = [];
  const add = (kind, where, title, line, words, to, bonus = 0, also = '') =>
    all.push({
      kind,
      where,
      title,
      line,
      text: plain(`${title} ${line} ${words}`),
      name: plain(title),
      to,
      bonus,
      also: plain(also),
    });
  GR.forEach(g =>
    g.pages.forEach(id => {
      const c = get(id),
        t = c.tips || {};
      add(
        'page',
        g.nav,
        c.title || c.nav,
        c.what,
        [
          c.nav,
          c.name,
          c.sci,
          c.words,
          (c.glance || []).flat().join(' '),
          t.fact,
          t.do,
          t.story,
          (c.deep || []).join(' '),
        ].join(' '),
        id,
        18,
        [c.nav, c.name, c.sci, c.words].join(' '),
      );
      (c.s || []).forEach((s, i) => add('picture', c.nav, s.t, s.p, s.b.join(' '), id + (i ? '.' + (i + 1) : ''), 3));
    }),
  );
  LIST.forEach(f => add('fact', `Fact: ${get(f.page).nav}`, f.text, f.more, f.heading, f.id, 6));
  QA.forEach((q, i) => add('question', 'Visitor question', q[0], q[1], q[2] || '', 'ask.' + (i + 1), 3));
  MYTHS.forEach((m, i) => add('check', 'Common mistake', m[0], `${m[1]}. ${m[2]}`, m[3], 'check.' + (i + 1), 2));
  SAFE.forEach((m, i) =>
    add('check', 'Sounds wrong, yet true', m[0], m[1], '', 'check.' + (MYTHS.length + i + 1), 2),
  );
  NEWS.forEach(n => add('news', 'What has changed', n[2], 'Before: ' + n[1], n[4], 'news', 2));
  D.names.forEach((n, i) => add('name', 'Place name', n[0], n[4], n[5], 'names.1.' + i, 3));
  // the species cards first, and then the other species of which the guide has a photograph
  const carded = new Set();
  for (const [page, field] of Object.entries(FIELD))
    field.groups.forEach(g =>
      g.cards.forEach(k => {
        if (k.s) carded.add(k.s);
        const to = `${page}.sp-${slug(k.n)}`,
          more = [k.s, k.why, k.where, g.g].join(' ');
        add('species', `Species card: ${get(page).nav}`, k.n, k.know || g.g, more, to, 6);
      }),
    );
  PEOPLE.forEach(g =>
    g.cards.forEach(k =>
      add('person', 'Person', k.n, k.k, [k.life, k.why, k.see, g.g].join(' '), `lives.sp-${slug(k.n)}`, 8),
    ),
  );
  CLIMBERS.forEach(g =>
    g.cards.forEach(k =>
      add('person', 'Climber', k.n, k.k, [k.life, k.why, k.see, g.g].join(' '), `climbing.sp-${slug(k.n)}`, 8),
    ),
  );
  LZ('sp').sp.forEach(s => carded.has(s.s) || add('species', 'Plant or animal', s.n, s.t, s.s, 'now.' + s.id, 2));
  notes().forEach(n => add('note', 'Naturalists’ notebook', `${n.title} (${n.year})`, n.text, n.source, addressOfNote(n), 1));
  PROPS.forEach(q => add('prop', 'Carry and show', q.t, q.do, [q.sees, ...q.need].join(' '), 'props.' + q.id, 1));
  PROGS.forEach(q => add('program', 'Ready-made program', q.t, q.th, q.w || '', 'build.' + q.id, 1));
  PATHS.forEach(q => add('path', 'Learning path', q.t, q.p, q.nav, 'paths.' + q.id, 1));
  MORE.forEach(d => add('date', 'Date in history', `${d.t} (${d.when})`, d.p, d.mark || '', 'human.' + d.id, 4));
  PHOTOS.forEach(q =>
    add('photo', `Photo archive: ${q.s.nav}`, q.when ? `${q.t} (${q.when})` : q.t, q.p, '', 'archive.' + q.key, 1),
  );
  // spots on the map and studies come last, unless the name fits exactly
  D.places.forEach(p =>
    add('place', 'Spot on the map', p[0], p[1] || '', '', () => A.place({ x: p[2] / 1000, z: 81 - p[3] / 1000 }), -60),
  );
  D.papers.forEach(p =>
    add(
      'study',
      'Study',
      p[3],
      `${p[1]}, ${p[2]}`,
      p.slice(4).join(' '),
      'papers.' + encodeURIComponent(p[3].slice(0, 60)),
      -45,
    ),
  );
  return all;
}
const MOST = { fact: 14 }; // how many of one kind to show; six of every other kind

function find(all, q) {
  const words = q.split(/\s+/),
    pattern = words.map(w => '(^|[^a-z])' + w.replace(/[^a-z0-9]/g, '.')),
    starts = pattern.map(p => new RegExp(p)),
    whole = pattern.map(p => new RegExp(p + '(s|es)?($|[^a-z])'));
  const count = {};
  return all
    .filter(e => words.every(w => e.text.includes(w)))
    .map(e => {
      // a page is found by its short name too: “Bear” is the page about the black bear
      const hit = name => (name === q ? 60 : name.startsWith(q) ? (/[a-z]/.test(name[q.length] || '') ? 10 : 34) : 0),
        exact = Math.max(hit(e.name), e.kind === 'page' ? hit(e.also) : 0),
        inName = words.every(w => e.name.includes(w)) ? 20 : starts.every(r => r.test(e.also)) ? 18 : 0;
      return [exact + inName + starts.concat(whole).filter(r => r.test(e.name)).length * 6 + e.bonus, e];
    })
    .sort((a, b) => b[0] - a[0])
    .map(s => s[1])
    .filter(e => (count[e.kind] = (count[e.kind] || 0) + 1) <= (MOST[e.kind] || 6))
    .slice(0, 48);
}

export function finder() {
  let all = null,
    dialog,
    input,
    list,
    at = 0,
    hits = [];
  const run = () => {
    const q = plain(input.value).trim();
    list.textContent = '';
    list.scrollTop = 0;
    at = 0;
    hits = q.length < 2 ? [] : find(all, q);
    if (q.length < 2)
      return H(
        'p',
        { class: 'dim' },
        list,
        'Try “bear”, “how tall”, “firefall”, “why is the fall dry”, “Tenaya”, or “1872”.',
      );
    if (!hits.length) H('p', { class: 'dim' }, list, 'No matches found. Try a single common word.');
    hits.forEach((e, i) => {
      const b = H('button', { type: 'button', class: i ? '' : 'on' }, list);
      H('small', {}, b, e.where);
      H('strong', {}, b, e.title);
      H('span', {}, b, e.line.length > 150 ? e.line.slice(0, 147).replace(/\s\S*$/, '') + ' …' : e.line);
      b.addEventListener('click', () => pick(i));
    });
  };
  const pick = i => {
    const e = hits[i];
    dialog.close();
    if (e) typeof e.to === 'function' ? e.to() : A.go(e.to);
  };
  const move = by => {
    const B = list.querySelectorAll('button');
    if (!B.length) return;
    B[at].classList.remove('on');
    at = Math.max(0, Math.min(B.length - 1, at + by));
    B[at].classList.add('on');
    B[at].scrollIntoView({ block: 'nearest' });
  };
  const make = () => {
    all = index();
    dialog = H('dialog', { id: 'find', 'aria-label': 'Search' }, document.body);
    const t = H('div', { class: 'ft' }, dialog);
    input = H(
      'input',
      { type: 'search', placeholder: 'Search the whole handbook', 'aria-label': 'Search the whole handbook' },
      t,
    );
    H('button', { type: 'button', class: 'btn' }, t, 'Close').addEventListener('click', () => dialog.close());
    list = H('div', { class: 'fl' }, dialog);
    input.addEventListener('input', run);
    dialog.addEventListener('click', e => e.target === dialog && dialog.close());
    dialog.addEventListener('keydown', e => {
      const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (!by && !(e.key === 'Enter' && e.target === input)) return;
      e.preventDefault();
      by ? move(by) : pick(at);
    });
  };
  // text: words that were already typed somewhere else
  return (text = '') => {
    if (!dialog) make();
    input.value = text;
    run();
    dialog.showModal();
    input.focus();
  };
}
