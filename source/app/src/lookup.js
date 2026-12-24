// The pages for looking things up: all the facts, visitor questions, common mistakes and what has changed.
import { H, fmt } from './chart.js';
import { GR, get } from './guide.js';
import { A, para, btn, saved, save, chap, source } from './tool.js';
import { LIST } from './facts/index.js';
import { factCard } from './page.js';
import { QA, SUBJ } from './questions.js';
import { MYTHS, SAFE } from './myths.js';
import { NEWS } from './teach.js';
import { quiz, mixed } from './quiz.js';
import { name } from './name.json';

const words = s => s.toLowerCase().replace(/[’‘]/g, "'").split(/\s+/).filter(Boolean);
const has = (text, W) => W.every(w => text.includes(w));

// a row with a search box and a choice of subjects above a list
function filters(host, { label, options, run }) {
  const w = H('div', { class: 'filters' }, host),
    i = H('input', { type: 'search', placeholder: label, 'aria-label': label }, w),
    s = options && H('select', { 'aria-label': 'Subject' }, w),
    c = H('p', { class: 'dim', 'aria-live': 'polite' }, w);
  if (s) options.forEach(([v, t]) => H('option', { value: v }, s, t));
  const go = () => (c.textContent = run(words(i.value), s ? s.value : ''));
  i.addEventListener('input', go);
  if (s) s.addEventListener('change', go);
  return { input: i, select: s, go };
}

// ---------- all the facts
export function factsPage(host, arg) {
  const subjects = GR.filter(g => g.pages.some(id => LIST.some(f => f.page === id)));
  let list;
  const text = new Map(
    LIST.map(f => [
      f,
      `${f.text} ${f.more} ${f.heading} ${get(f.page).nav} ${f.sources.map(s => s[0]).join(' ')}`
        .toLowerCase()
        .replace(/[’‘]/g, "'"),
    ]),
  );
  const F = filters(host, {
    label: 'Search the facts',
    options: [
      ['', 'All subjects'],
      ...subjects.flatMap(g => [
        [g.id, g.nav],
        ...g.pages.filter(id => LIST.some(f => f.page === id)).map(id => [id, '– ' + get(id).nav]),
      ]),
    ],
    run(W, v) {
      const g = GR.find(q => q.id === v),
        R = LIST.filter(f => (!v || f.page === v || (g && g.pages.includes(f.page))) && has(text.get(f), W));
      list.textContent = '';
      let page = '',
        w = null;
      R.forEach(f => {
        if (f.page !== page) {
          page = f.page;
          const s = H('section', { class: 'fpage' }, list),
            h = H('h2', {}, s);
          H('button', { type: 'button', class: 'plain' }, h, get(page).nav).addEventListener('click', () =>
            A.go(f.page),
          );
          w = H('div', { class: 'cols' }, s);
        }
        factCard(w, f);
      });
      if (!R.length) para(list, 'No matches found. Try a single common word.', 'dim');
      return R.length === LIST.length ? `${fmt(LIST.length)} facts` : `${fmt(R.length)} of ${fmt(LIST.length)} facts`;
    },
  });
  list = H('div', {}, host);
  if (arg) F.select.value = arg;
  F.go();
}

// ---------- questions that visitors ask, with the answers in view
export function askPage(host, arg) {
  let list;
  const F = filters(host, {
    label: 'Search the questions',
    options: [['', 'All questions'], ...Object.entries(SUBJ)],
    run(W, v) {
      const R = QA.map((q, i) => [q, i]).filter(
        ([q]) => (!v || q[4] === v) && has(q.slice(0, 4).join(' ').toLowerCase().replace(/[’‘]/g, "'"), W),
      );
      list.textContent = '';
      R.forEach(([q, i]) => {
        const a = H('article', { class: 'fact', id: 'ask.' + (i + 1) }, list);
        H('h2', {}, a, q[0]);
        para(a, q[1]);
        if (q[3]) para(a, q[3], 'dim');
        source(a, q[6], q[7]);
        const c = chap(q[5]);
        if (c) btn(a, 'More: ' + c.nav, () => A.go(q[5]));
      });
      if (!R.length) para(list, 'No matches found. Try a single common word.', 'dim');
      return R.length === QA.length ? `${QA.length} questions` : `${R.length} of ${QA.length} questions`;
    },
  });
  list = H('div', { class: 'rows' }, host);
  F.go();
  const hit = +arg && document.getElementById('ask.' + arg);
  if (hit) A.show(hit);
}
// for the tips band: hear a question, answer it aloud, then compare
export function askPractice(h) {
  H('h3', {}, h, 'Practice: answer it out loud');
  const w = H('div', { class: 'ak' }, h);
  let last = -1;
  const next = () => {
    const had = new Set(saved('yg-ask', [])),
      open = QA.map((q, i) => i).filter(i => i !== last && !had.has(QA[i][0])),
      L = open.length ? open : QA.map((q, i) => i).filter(i => i !== last),
      q = QA[(last = L[Math.floor(Math.random() * L.length)])];
    w.textContent = '';
    H('div', { class: 'bub' }, w, q[0]);
    const r = H('div', { class: 'ak-r', 'aria-live': 'polite' }, w);
    para(r, 'Say your answer aloud as if a visitor were standing in front of you, then compare.');
    btn(
      r,
      'Show one way to say it',
      () => {
        r.textContent = '';
        para(r, q[1], 'ak-say');
        if (q[2]) para(r, 'You can hand it back: ' + q[2]);
        const b = H('div', { class: 'bar' }, r);
        const mark = ok => {
          const s = new Set(saved('yg-ask', []));
          ok ? s.add(q[0]) : s.delete(q[0]);
          save('yg-ask', [...s]);
          next();
        };
        btn(b, 'I had that. Next', () => mark(true), true);
        btn(b, 'That was new to me. Next', () => mark(false));
      },
      true,
    );
  };
  next();
}

// ---------- common mistakes
export function checkPage(host, arg) {
  let list;
  const all = [...MYTHS.map((m, i) => ({ m, n: i + 1 })), ...SAFE.map((s, i) => ({ s, n: MYTHS.length + i + 1 }))];
  const F = filters(host, {
    label: 'Search what people say',
    options: [
      ['', 'Everything'],
      ['m', 'Not quite right'],
      ['s', 'Sounds wrong, yet true'],
    ],
    run(W, v) {
      const R = all.filter(
        q => (!v || (v === 'm') === !!q.m) && has((q.m || q.s).join(' ').toLowerCase().replace(/[’‘]/g, "'"), W),
      );
      list.textContent = '';
      R.forEach(({ m, s, n }) => {
        const a = H('article', { class: 'fact', id: 'check.' + n }, list);
        para(a, (m || s)[0], m ? 'said' : 'said true');
        H('h2', {}, a, m ? m[1] + '.' : 'This one is true.');
        para(a, m ? m[2] : s[1]);
        if (m) {
          para(a, 'Say it this way: ' + m[3]);
          para(a, 'Scientific confidence: ' + m[4].toLowerCase(), 'dim');
        }
        const id = m ? m[5] : s[2],
          c = chap(id);
        if (c) btn(a, 'More: ' + c.nav, () => A.go(id));
      });
      return `${R.filter(q => q.m).length} statements that need care, and ${R.filter(q => q.s).length} that sound wrong yet are true`;
    },
  });
  list = H('div', { class: 'rows' }, host);
  F.go();
  const hit = +arg && document.getElementById('check.' + arg);
  if (hit) A.show(hit);
}
// for the tips band: would you say this?
export function checkPractice(h) {
  H('h3', {}, h, 'Practice: would you say this to a group?');
  const w = H('div', { class: 'quizp' }, h);
  const start = () => {
    const Q = mixed(MYTHS.length)
        .slice(0, 7)
        .map(i => ({ m: MYTHS[i] }))
        .concat(
          mixed(SAFE.length)
            .slice(0, 3)
            .map(i => ({ s: SAFE[i] })),
        ),
      R = mixed(Q.length).map(i => Q[i]);
    w.textContent = '';
    quiz(
      w,
      R.map(({ m, s }) => ({
        t: (m || s)[0],
        p: 'Would you say this to a group?',
        o: ['Yes, just like that', 'Not like that'],
        keep: true,
        a: m ? 1 : 0,
        r(b) {
          if (m) {
            H('h4', {}, b, m[1]);
            para(b, m[2]);
            para(b, m[3], 'say');
          } else para(b, s[1]);
        },
      })),
      {
        yes: 'Good call.',
        no: 'Careful with this one.',
        end(m, k, t) {
          H('strong', { class: 'qz-k' }, m, `${k} of ${t}`);
          para(m, 'Every statement here appears on this page with its supporting evidence.');
        },
        again: start,
        againText: 'Ten more',
      },
    );
  };
  btn(w, 'Start with ten lines', start, true);
}

// ---------- what has changed
export function newsPage(host) {
  const w = H('div', { class: 'rows' }, host);
  NEWS.forEach(n => {
    const a = H('article', { class: 'fact' }, w);
    para(a, String(n[0]), 'year');
    H('h2', {}, a, n[2]);
    para(a, 'Before: ' + n[1], 'said');
    source(a, n[4], n[5]);
    const c = chap(n[3]);
    if (c) btn(a, 'More: ' + c.nav, () => A.go(n[3]));
  });
}
export function newsPractice(h) {
  H('h3', {}, h, 'Make your own update sheet');
  para(h, 'Check any outdated lines you still use or that still appear on a sign or handout, then print your update sheet.');
  const flag = new Set(saved('yg-news', [])),
    l = H('div', { class: 'ticks' }, h);
  NEWS.forEach(n => {
    const b = H('label', {}, l),
      i = H('input', { type: 'checkbox' }, b);
    i.checked = flag.has(n[1]);
    b.append(n[1]);
    i.addEventListener('change', () => {
      i.checked ? flag.add(n[1]) : flag.delete(n[1]);
      save('yg-news', [...flag]);
    });
  });
  btn(
    h,
    'Print my update sheet',
    () => {
      const L = NEWS.filter(n => flag.has(n[1]));
      A.print(f => {
        para(f, name, 'ck');
        H('h1', {}, f, L.length ? 'Lines to change this season' : 'What has changed');
        (L.length ? L : NEWS).forEach(n => {
          const d = H('div', { class: 'it' }, f);
          H('h2', {}, d, n[2]);
          para(d, `Before: ${n[1]}`);
          para(d, `${n[0]}. ${n[4]}`, 'cs');
        });
      });
    },
    true,
  );
}
