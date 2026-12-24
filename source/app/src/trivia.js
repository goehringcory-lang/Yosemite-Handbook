// Trivia, in Program development: ten questions at a time, each answered with the fact behind it and its sources.
// Questions are in trivia_questions.js. A question names its fact; the words and sources come from the handbook.
import { H } from './chart.js';
import { A, para, saved, save } from './tool.js';
import { get } from './guide.js';
import { quiz } from './quiz.js';
import { factCard } from './page.js';
import { LIST, factNamed } from './facts/index.js';
import { TRIVIA } from './trivia_questions.js';
import { SNAP } from './trivia_snapshots.js';

const KEY = 'yg-trivia'; // for each question answered: 0 missed, 1 right once, 2 right twice or more
const ROUND = 10;
const SUBJECTS = [['all', 'Every subject'], ...TRIVIA.map(([id, name]) => [id, name])];

// a short name for a question, to save how it went
const mark = s => {
  let h = 5381;
  for (const c of s) h = ((h * 33) ^ c.codePointAt(0)) >>> 0;
  return h.toString(36);
};
const QS = TRIVIA.flatMap(([g, , list]) => list.map(([q, right, wrong, ref]) => ({ g, q, right, wrong, ref, id: mark(q) })));

// The fact behind a question: the handbook's own, found by its first words (also if it has moved to another page),
// or else the copy made from the species research.
const factOf = ref => {
  const [page, start] = ref.split('|');
  let f = factNamed(ref);
  if (!f) {
    const all = LIST.filter(x => x.text.startsWith(start));
    if (all.length === 1) f = all[0];
  }
  if (f) return f;
  const s = SNAP[ref];
  return s && { page, text: s[0], more: s[1], sources: s[2] };
};

// a question whose fact has since been rewritten is left out; scripts/trivia_snapshots.mjs lists those
let found;
const playable = () => found || (found = QS.filter(x => factOf(x.ref)));

// ten questions: the missed ones first, then new ones, then the known ones; never two about the same fact
const deal = g => {
  const know = saved(KEY, {}),
    score = x => (know[x.id] === 0 ? -2.4 : (know[x.id] || 0) * 2) + Math.random() * 2,
    used = new Set(),
    out = [];
  playable()
    .filter(x => g === 'all' || x.g === g)
    .map(x => [score(x), x])
    .sort((a, b) => a[0] - b[0])
    .forEach(([, x]) => {
      if (out.length < ROUND && !used.has(x.ref)) {
        used.add(x.ref);
        out.push(x);
      }
    });
  return out;
};

// after an answer: the fact, as it stands in the handbook, with a button to keep it
const answer = (host, f) => {
  if (f.id) return factCard(host, f, { from: true });
  const a = H('article', { class: 'fact' }, host),
    c = get(f.page);
  if (c) H('button', { type: 'button', class: 'from' }, a, c.nav).addEventListener('click', () => A.go(f.page));
  H('h3', {}, a, f.text);
  if (f.more) para(a, f.more);
  const s = para(a, '', 'fsrc');
  f.sources.forEach(([l, u], i) => {
    if (i) s.append('; ');
    u ? H('a', { href: u, target: '_blank', rel: 'noopener' }, s, l) : s.append(l);
  });
  return a;
};

const st = { g: 'all' };
let round = null; // this round's questions and how each went, so that a look at another page loses nothing
let panel = () => {};
addEventListener('yg-forget', () => (round = null));

export const TRIVIA_SCENES = {
  trivia: () => {
    if (!round || round.g !== st.g || round.got.length >= round.list.length)
      round = { g: st.g, list: deal(st.g), got: [] };
    const now = round;
    A.select('Subject', SUBJECTS, st.g, v => {
      st.g = v;
      A.go('trivia');
    });
    A.pane(
      h =>
        quiz(
          h,
          now.list.map(x => ({ t: x.q, o: [x.right, ...x.wrong], a: 0, r: b => answer(b, factOf(x.ref)) })),
          {
            got: now.got,
            pick(i, ok) {
              const k = saved(KEY, {}),
                id = now.list[i].id;
              k[id] = ok ? Math.min(2, (k[id] || 0) + 1) : 0;
              save(KEY, k);
              panel();
            },
            again() {
              round = null;
              A.go('trivia');
            },
            againText: 'Ten more',
            end(m, n, t, got) {
              H('strong', { class: 'qz-k' }, m, `${n} of ${t}`);
              const missed = now.list.filter((_, i) => got[i] === false);
              H('h3', {}, m, missed.length ? 'These will return in a future round' : 'Perfect score. Now try sharing one with a visitor.');
              missed.forEach(x => {
                const f = factOf(x.ref),
                  d = H('div', { class: 'tv-miss' }, m);
                para(d, x.q);
                const b = H('button', { type: 'button', class: 'plain' }, d, x.right);
                b.addEventListener('click', () => A.go(f.id || f.page));
              });
            },
          },
        ),
      'quizp',
    );
  },
};

function side(p) {
  H('h2', {}, p, 'What you know so far');
  const w = H('div', { class: 'kn' }, p);
  panel = () => {
    const k = saved(KEY, {});
    w.textContent = '';
    TRIVIA.forEach(([g, name]) => {
      const L = playable().filter(x => x.g === g),
        twice = L.filter(x => k[x.id] >= 2).length,
        once = L.filter(x => k[x.id] === 1).length,
        r = H('div', {}, w);
      H('span', {}, r, name);
      const b = H('i', {}, r);
      H('u', { style: `width:${(twice / L.length) * 100}%` }, b);
      H('u', { class: 'half', style: `width:${(once / L.length) * 100}%` }, b);
      H('b', {}, r, `${twice} of ${L.length}`);
    });
  };
  panel();
  para(p, 'Dark bars count questions answered correctly twice; pale bars count questions answered correctly once.', 'dim');
}

export const TRIVIA_TOOL = {
  id: 'trivia',
  nav: 'Trivia',
  title: 'Yosemite trivia',
  k: 'trivia',
  kind: 'tool',
  theme: 'Test your Yosemite knowledge with ten-question rounds backed by cited sources.',
  short: 'Quiz yourself on the park, ten questions at a time.',
  side,
  words: 'trivia quiz questions test yourself game',
  tile: b => {
    const s = H('span', { class: 'tn' }, b);
    H('em', {}, s, String(playable().length));
    H('small', {}, s, 'trivia questions, each with its source');
  },
};
