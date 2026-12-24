// Facts that somebody kept: the button on each fact, the list on this computer, and the page that shows it.
import { H } from './chart.js';
import { get } from './guide.js';
import { factById, factsOf, LIST } from './facts/index.js';
import { MOVED } from './moved.js';
import { A, para, btn, saved, save } from './tool.js';
import { name } from './name.json';

const KEY = 'yg-kept'; // [{ id, note, words }], in the order they were kept

// A later version of the guide may number its facts anew. The list therefore saves the words of each fact as well, and
// looks for them when the guide opens.
const wordsOf = f => `${f.text} ${f.more}`;
const longWords = text => new Set(text.toLowerCase().match(/[a-z0-9]{4,}/g));
function findAgain({ id, words }) {
  const [page, number] = id.split('.f');
  if (!words) return `${page}.f${MOVED[page]?.[number - 1] ?? number}`;
  if (factById(id) && wordsOf(factById(id)) === words) return id;
  const wanted = longWords(words);
  let best = id,
    most = 0;
  const closest = facts =>
    facts.forEach(f => {
      const shared = [...longWords(wordsOf(f))].filter(w => wanted.has(w)).length;
      if (shared > most) [best, most] = [f.id, shared];
    });
  closest(factsOf(page));
  // a fact can move to another page when a page grows into a section
  if (most < wanted.size * 0.6) closest(LIST);
  return best;
}
let checked = false;
function kept() {
  if (!checked) {
    checked = true;
    const list = saved(KEY, [])
      .map(k => ({ ...k, id: findAgain(k) }))
      .filter(k => factById(k.id));
    if (list.length)
      save(
        KEY,
        list.map(k => ({ ...k, words: wordsOf(factById(k.id)) })),
      );
  }
  return saved(KEY, []).filter(k => factById(k.id));
}
export const isKept = id => kept().some(k => k.id === id);
export const keptFor = pages => kept().filter(k => pages.includes(factById(k.id).page));

const listeners = new Set();
const changed = () => listeners.forEach(f => f());
export const onKept = f => {
  listeners.add(f);
  return () => listeners.delete(f);
};

function toggle(id) {
  const list = kept();
  save(KEY, isKept(id) ? list.filter(k => k.id !== id) : [...list, { id, note: '', words: wordsOf(factById(id)) }]);
  changed();
}

export function keepButton(parent, id) {
  const b = H('button', { type: 'button', class: 'keep' }, parent);
  const show = () => {
    const on = isKept(id);
    b.textContent = on ? 'Kept' : 'Keep';
    b.setAttribute('aria-pressed', on);
    b.title = on ? 'Remove this fact from your saved list' : 'Save this fact to your list';
  };
  b.addEventListener('click', () => {
    toggle(id);
    show();
  });
  show();
  return b;
}

const sourceNames = f => f.sources.map(s => s[0]).join('; ');
const asText = () =>
  kept()
    .map(({ id, note }) => {
      const f = factById(id);
      return [`${f.text} ${f.more}`.trim(), note && `My note: ${note}`, `${get(f.page).nav}. Source: ${sourceNames(f)}`]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n\n');

async function copy(button) {
  try {
    await navigator.clipboard.writeText(asText());
    button.textContent = 'Copied';
  } catch (e) {
    button.textContent = 'This browser does not allow clipboard copying';
  }
}

const printKept = () =>
  A.print(f => {
    para(f, name, 'ck');
    H('h1', {}, f, 'Facts I kept');
    kept().forEach(({ id, note }) => {
      const k = factById(id),
        d = H('div', { class: 'it' }, f);
      H('h2', {}, d, k.text);
      if (k.more) para(d, k.more);
      if (note) para(d, 'My note: ' + note);
      para(d, `${get(k.page).nav}. Source: ${sourceNames(k)}`, 'cs');
    });
  });

export function keptPage(host) {
  const tools = H('div', { class: 'bar' }, host),
    list = H('div', { class: 'keptl' }, host);
  const move = (i, by) => {
    const L = kept();
    [L[i], L[i + by]] = [L[i + by], L[i]];
    save(KEY, L);
    draw();
  };
  const row = ({ id, note }, i, all) => {
    const f = factById(id),
      a = H('article', { class: 'fact' }, list);
    const where = H('button', { type: 'button', class: 'from' }, a, get(f.page).nav);
    where.addEventListener('click', () => A.go(id));
    H('h3', {}, a, f.text);
    if (f.more) para(a, f.more);
    para(a, 'Source: ' + sourceNames(f), 'fsrc');
    const n = H('label', { class: 'mynote' }, a);
    H('span', {}, n, 'My note');
    const t = H('textarea', { rows: 2 }, n);
    t.value = note || '';
    t.addEventListener('input', () => {
      save(
        KEY,
        kept().map(k => (k.id === id ? { ...k, note: t.value } : k)),
      );
    });
    const b = H('div', { class: 'bar' }, a);
    if (i) btn(b, 'Move up', () => move(i, -1));
    if (i < all.length - 1) btn(b, 'Move down', () => move(i, 1));
    btn(b, 'Remove', () => {
      toggle(id);
      draw();
    });
  };
  const draw = () => {
    const L = kept();
    tools.textContent = list.textContent = '';
    if (!L.length) {
      para(tools, 'You have not saved any facts yet. Select “Keep” under any fact in the handbook to collect it here.');
      btn(tools, 'Go to all the facts', () => A.go('facts'), true);
      return;
    }
    btn(tools, `Print ${L.length === 1 ? 'this fact' : `these ${L.length} facts`}`, printKept, true);
    btn(tools, 'Copy as text', copy);
    L.forEach(row);
  };
  draw();
}
