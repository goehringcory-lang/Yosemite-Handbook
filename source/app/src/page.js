// A subject page, from top to bottom: what it is, quick numbers and pictures; all the facts; questions, corrections,
// old voices and sources; and last of all a band with tips for programs and classes.
import { H } from './chart.js';
import { get, ALL } from './guide.js';
import { env, calm } from './kit.js';
import { el } from './picture.js';
import { A, para, btn } from './tool.js';
import { FACTS, factsOf } from './facts/index.js';
import { INTRO } from './facts/intros.js';
import { species, cardsOf } from './field/cards.js';
import { sourceOf } from './facts/sources.js';
import { keepButton } from './kept.js';
import { QA } from './questions.js';
import { MYTHS, SAFE } from './myths.js';
import { NEWS, PROPS } from './teach.js';
import { photo } from './wall.js';
import { films, filmJump } from './films/films.js';
import { printFacts, printTips } from './print.js';

const pageOf = id => String(id).split('.')[0];
const link = (p, [label, url]) =>
  url ? H('a', { href: url, target: '_blank', rel: 'noopener' }, p, label) : H('span', {}, p, label);
export const section = (p, title, cl, id) => {
  const s = H('section', { class: cl || null, id: id || null }, p);
  H('h2', {}, s, title);
  return s;
};

export function sourceLine(parent, sources) {
  const s = para(parent, '', 'fsrc');
  sources.forEach((q, i) => {
    if (i) s.append('; ');
    link(s, q);
  });
}

// a few paragraphs on what matters most about a page or a whole section
export function overview(p, o) {
  if (!o) return;
  const s = section(p, o.title || 'Overview', 'overview', o.title ? '' : 'overview');
  o.text.forEach(t => para(s, t));
  if (o.src) sourceLine(s, o.src.split(' ').map(sourceOf));
}

// ---------- one fact: the fact in bold, more about it, where it comes from, and a button to keep it
export function factCard(parent, f, { from } = {}) {
  const a = H('article', { class: 'fact', id: from ? null : f.id }, parent);
  if (from) {
    const b = H('button', { type: 'button', class: 'from' }, a, get(f.page).nav);
    b.addEventListener('click', () => A.go(f.id));
  }
  H(from ? 'h3' : 'h4', {}, a, f.text);
  if (f.more) para(a, f.more);
  sourceLine(a, f.sources);
  keepButton(a, f.id);
  return a;
}

// ---------- the top of the page, beside the picture
export function glance(parent, rows, wide) {
  const g = H('dl', { class: 'glance' + (wide ? ' wide' : '') }, parent);
  rows.forEach(([n, label, to]) => {
    const d = H('div', {}, g);
    H('dt', {}, d, n);
    const t = H('dd', {}, d, to ? '' : label);
    if (to) H('button', { type: 'button', class: 'plain' }, t, label).addEventListener('click', () => A.go(to));
  });
  return g;
}
export function top(panel, c, jumps) {
  const t = H('div', { class: 'ptop' }, panel);
  // a subject page has its name in the bar over the picture
  if (c.kind !== 'page') H('h1', {}, t, c.title || c.nav);
  if (c.sci) para(t, c.sci, 'sci');
  para(t, c.what, 'lede');
  if (c.glance) glance(t, c.glance);
  if (jumps.length) jump(t, jumps);
  return t;
}
// a row of buttons. A target with # is a place on this page, any other one is another page
export function jump(parent, targets) {
  const j = H('nav', { class: 'jump', 'aria-label': 'On this page' }, parent);
  targets.forEach(([label, to]) =>
    btn(j, label, () =>
      to[0] === '#'
        ? document.querySelector(to).scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' })
        : env.A.go(to),
    ),
  );
}
// The bar over the picture: the name of the page, and a button for each of its pictures. Under the picture stands what
// the open one shows. shows(i) marks the button and changes those words.
export function scenes(panel, c, open) {
  H('h1', {}, el.bar, c.title || c.nav);
  const row = H('nav', { class: 'picks', 'aria-label': 'Pictures on this page' }, el.bar);
  const picks = c.s.map((s, i) => {
    const b = H('button', { type: 'button' }, row, s.t);
    b.addEventListener('click', () => open(i));
    return b;
  });
  row.hidden = c.s.length < 2;
  // The names stand in full where the row has room for them. Where it has not, long ones are cut short, but never the
  // open one, which is brought to the middle of the row without moving the page
  let now = 0;
  const fit = () => {
    row.classList.remove('tight');
    row.classList.toggle('tight', row.scrollWidth > row.clientWidth);
    const b = picks[now];
    // a name in two lines is only as wide as its longer line, so that the next ones still look in at the sides
    picks.forEach(p => (p.style.width = ''));
    if (b.offsetHeight > 44) {
      const line = document.createRange();
      line.selectNodeContents(b);
      b.style.width = Math.ceil(line.getBoundingClientRect().width) + 34 + 'px';
    }
    row.scrollLeft = b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2;
  };
  new ResizeObserver(fit).observe(row);
  const down = H('button', { type: 'button', class: 'down' }, panel, 'Read about this picture, then the facts');
  const w = H('div', { class: 'shown', 'aria-live': 'polite' }, panel);
  down.addEventListener('click', () => w.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }));
  return i => {
    const s = c.s[(now = i)];
    picks.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    fit();
    w.textContent = '';
    const g = H('p', { class: 'big' }, w);
    H('strong', {}, g, s.b[0]);
    H('span', {}, g, s.b[1]);
    const d = H('div', {}, w);
    H('h2', {}, d, s.t);
    para(d, s.p);
  };
}

// ---------- everything below the picture
const about = (list, k, id) => list.filter(q => pageOf(q[k]) === id);
function facts(p, c) {
  const L = factsOf(c.id).filter(f => !f.card),
    s = section(p, c.list || `${L.length} facts`, 'facts', 'facts');
  const w = H('div', { class: 'cols' }, s);
  let g = null,
    heading = '';
  L.forEach(f => {
    if (f.heading !== heading) {
      heading = f.heading;
      g = H('div', { class: 'fgroup' }, w);
      H('h3', {}, g, heading);
    }
    factCard(g, f);
  });
}
function questions(p, c) {
  const L = about(QA, 5, c.id);
  if (!L.length) return;
  const w = H('div', { class: 'cols' }, section(p, 'Questions visitors ask', 'qna', 'questions'));
  L.forEach(q => {
    const a = H('article', { class: 'fact' }, w);
    H('h4', {}, a, q[0]);
    para(a, q[1]);
    if (q[3]) para(a, q[3], 'dim');
  });
}
function corrections(p, c) {
  const M = about(MYTHS, 5, c.id),
    N = about(NEWS, 3, c.id),
    S = about(SAFE, 2, c.id);
  if (!M.length && !N.length && !S.length) return;
  const w = H('div', { class: 'cols' }, section(p, 'Commonly heard, and what the evidence shows', 'fix', 'fix'));
  M.forEach(m => {
    const a = H('article', { class: 'fact' }, w);
    para(a, m[0], 'said');
    H('h4', {}, a, m[1] + '.');
    para(a, m[2]);
  });
  N.forEach(n => {
    const a = H('article', { class: 'fact' }, w);
    para(a, `${n[1]}`, 'said');
    H('h4', {}, a, `Changed in ${n[0]}`.replace('Changed in Since', 'Since'));
    para(a, n[2]);
  });
  S.forEach(m => {
    const a = H('article', { class: 'fact' }, w);
    para(a, m[0], 'said true');
    H('h4', {}, a, 'This claim is true.');
    para(a, m[1]);
  });
}
function voices(p, c) {
  const notes = env.D.notes.n.filter(q => pageOf(q[7]) === c.id).slice(0, 3);
  if (!c.voice && !notes.length && !c.voices) return;
  const s = section(p, 'In their own words', 'words'),
    w = H('div', { class: 'cols' }, s);
  if (c.voice) {
    const v = H('div', { class: 'voice' }, w);
    H('blockquote', {}, v, `“${c.voice.q}”`);
    para(v, c.voice.by, 'who');
    if (c.voice.now) para(v, c.voice.now);
  }
  notes.forEach(q => {
    const a = H('article', { class: 'nbk' }, w);
    H('h3', {}, a, `${q[3]} (${q[2]})`);
    para(a, q[4]);
    if (q[6]) para(a, q[6], 'dim');
    para(a, q[5], 'cite');
  });
  if (c.voices) c.voices(H('div', { class: 'vc' }, w));
}
function evidence(p, c) {
  const w = H('div', { class: 'three' }, p);
  if (c.know) para(section(w, 'How we know'), c.know);
  if (c.sure) {
    const u = H('ul', { class: 'sure' }, section(w, 'Scientific confidence'));
    c.sure.forEach(([a, b]) => {
      const l = H('li', {}, u);
      H('b', {}, l, a);
      l.append(' ' + b);
    });
  }
  const L = factsOf(c.id).flatMap(f => f.sources),
    seen = new Set(),
    u = H('ul', { class: 'src' }, section(w, 'Sources', '', 'sources'));
  [...L, ...(c.src || [])].forEach(q => {
    const key = q[1] || q[0];
    if (seen.has(key)) return;
    seen.add(key);
    link(H('li', {}, u), q);
  });
}
function neighbors(p, c) {
  const i = ALL.indexOf(c),
    f = H('nav', { class: 'pn', 'aria-label': 'Other pages' }, p);
  if (i > 0) btn(f, 'Previous: ' + ALL[i - 1].nav, () => A.go(ALL[i - 1].id));
  if (i < ALL.length - 1) btn(f, 'Next: ' + ALL[i + 1].nav, () => A.go(ALL[i + 1].id), true);
}
export function below(p, c) {
  overview(p, INTRO[c.id]);
  films(p, c);
  species(p, c);
  if (c.cards) c.cards(p, c);
  if (FACTS[c.id]) facts(p, c);
  if (c.below) c.below(p, c);
  questions(p, c);
  corrections(p, c);
  voices(p, c);
  if (FACTS[c.id]) evidence(p, c);
  neighbors(p, c);
}
export const jumpsFor = c => {
  const n = factsOf(c.id).filter(f => !f.card).length,
    cards = cardsOf(c.id).length,
    o = [];
  if (INTRO[c.id]) o.push(['Overview', '#overview']);
  o.push(...filmJump(c.id));
  if (cards) o.push([`${cards} species cards`, '#species']);
  if (c.cardCount) o.push([`${c.cardCount} ${c.cardWord || 'people cards'}`, '#people']);
  if (n) o.push([`${n} facts`, '#facts']);
  if (c.jumps) o.push(...c.jumps);
  if (about(QA, 5, c.id).length) o.push(['Questions visitors ask', '#questions']);
  if (n) o.push(['Sources', '#sources']);
  o.push(['Program tips', '#tips']);
  return o;
};

// ---------- the last band: how to turn the facts into a program or a class
const EPC = {
  I: 'People depend on natural systems',
  II: 'People influence natural systems',
  III: 'Natural systems move in cycles that people depend on and can alter',
  IV: 'Matter moves between natural systems and human communities without respecting boundaries',
  V: 'Decisions about natural resources require weighing many competing factors',
};
const box = (w, title, cl) => {
  const s = H('section', { class: 'tip-b ' + (cl || '') }, w);
  H('h3', {}, s, title);
  return s;
};
export function tips(p, c) {
  p.textContent = '';
  const t = c.tips || {},
    tell = c.tell || {},
    ask = t.ask || tell.ask,
    act = t.do || tell.act,
    story = t.story || tell.say,
    theme = t.theme || (c.tell && c.theme),
    props = PROPS.filter(q => pageOf(q.ch) === c.id),
    back = about(QA, 5, c.id).filter(q => q[2]);
  H('h2', {}, p, 'Tips for programs and classes');
  para(
    p,
    c.kind === 'page' && FACTS[c.id]
      ? 'Ideas for sharing the facts on this page with a group.'
      : 'Ideas for using this page with a group.',
    'lede',
  );
  const w = H('div', { class: 'tipg' }, p);
  if (t.fact) para(box(w, 'A fact to open with', 'lead'), t.fact);
  if (ask) para(box(w, 'A question to ask', 'lead'), ask);
  if (act) para(box(w, 'Activity to try together', 'wide'), act);
  if (t.tricks) {
    const u = H(
      'ul',
      {},
      box(w, t.tricks.length > 1 ? 'Interpretive tips' : 'Interpretive tip', t.tricks.length > 2 ? 'wide' : ''),
    );
    t.tricks.forEach(q => H('li', {}, u, q));
  }
  if (t.where) para(box(w, 'Where to share it'), t.where);
  if (t.props) para(box(w, 'Suggested props'), t.props);
  if (t.care) para(box(w, 'Take care'), t.care);
  if (theme) para(box(w, 'Interpretive theme'), theme);
  if (props.length) {
    const b = box(w, 'Hands-on demonstrations');
    props.forEach(q => btn(b, q.t, () => A.go('props.' + q.id)));
  }
  if (back.length) {
    const b = box(w, 'Questions to turn back to visitors');
    back.slice(0, 3).forEach(q => {
      const d = para(b, '');
      H('strong', {}, d, q[0]);
      d.append(' ' + q[2]);
    });
  }
  if (t.school) {
    const b = box(w, 'For school groups', 'wide'),
      u = H('ul', { class: 'school' }, b);
    t.school.forEach(([grade, code, what]) => {
      const l = H('li', {}, u);
      H('strong', {}, l, grade);
      H('span', {}, l, code);
      l.append(what);
    });
    para(
      b,
      `These codes reference California science and history standards; the suggested activities are original to this handbook.${t.epc ? ` California’s Environmental Principle ${t.epc} applies here: ${EPC[t.epc].toLowerCase()}.` : ''}`,
      'dim',
    );
  }
  if (t.quote) {
    const b = H('blockquote', { class: 'tip-b' }, w);
    b.append(t.quote[0]);
    H('small', {}, b, t.quote[1]);
  }
  if (story) {
    const d = H('details', { class: 'tip-b wide story' }, w);
    H('summary', {}, d, 'A two-minute interpretive story');
    if (tell.hook) para(d, tell.hook);
    para(d, story);
    if (tell.door) para(d, tell.door);
  }
  if (c.practice) c.practice(H('div', { class: 'tip-b wide practice' }, w));
  const b = H('div', { class: 'bar' }, p);
  if (FACTS[c.id]) {
    btn(b, 'Print the facts on this page', () => printFacts(c), true);
    btn(b, photo(c) ? 'Print these tips, with an image on the back' : 'Print these tips', () => printTips(c));
  }
  if (c.tell && c.id !== 'numbers') btn(b, 'Build a program on this topic', () => A.go('build.with.' + c.id));
}
