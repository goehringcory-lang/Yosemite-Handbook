// A compact picker for many animals: group buttons, a search box and a few scrolling rows of name buttons.
// On a phone or a short screen the group buttons become one drop-down and the names one row, to leave the map room.
// Put it in the dock under a map:  const p = picker(document.getElementById('ctl'), {groups, value, on});
//   groups: [{ name, items: [{ key, label, sub?, mark?: 'dots' | 'band', icon?, img? }] }]
//           icon: an SVG string shown before the label (it takes the label's color through currentColor)
//           img:  a picture URL or data URL.  Without icon or img the mark is shown, without a mark only the label
//   value:  the key that is chosen at the start
//   search: false leaves out the search box (default true)
//   on:     called with the key when a button is pressed (not at the start)
// Returns { set(key), el }.  It brings its own style, so nothing has to be added to page.css.
import { H } from './chart.js';

const CSS = `.pk{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;width:100%;min-width:0}
.pk-top{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center}
.pk-top input{width:150px;max-width:100%;padding:3px 10px;font-size:16px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--ink)}
.pk-groups{display:flex;flex-wrap:wrap;gap:4px}
.pk-groups button{border:1px solid var(--line);background:var(--soft);color:var(--mut);border-radius:7px;padding:3px 8px;font-size:15px}
.pk-groups button[aria-pressed=true]{background:var(--ink);border-color:var(--ink);color:var(--panel);font-weight:600}
.pk-top select{display:none;font-size:16px;padding:3px 6px;min-width:0;max-width:100%}
.pk-items{display:flex;flex-wrap:wrap;gap:5px;max-height:112px;overflow-y:auto;align-content:start;padding:1px}
.pk-items button{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:999px;padding:3px 11px 3px 9px;font-size:15.5px;line-height:1.35;white-space:nowrap}
.pk-items button img{width:22px;height:22px;border-radius:50%;object-fit:cover;margin-left:-5px}
.pk-items button[aria-pressed=true]{background:var(--hi);border-color:var(--hi);color:var(--hit);font-weight:600}
.pk-ic{display:inline-flex;width:22px;height:22px;flex:none;margin-left:-4px}
.pk-ic svg{width:100%;height:100%;fill:currentColor}
.pk-items i{width:8px;height:8px;border-radius:50%;flex:none;background:var(--c2,#c9632a)}
.pk-items i.band{background:none;border:2px solid var(--c2,#c9632a)}
.pk-items button[aria-pressed=true] i{background:var(--hit);border-color:var(--hit)}
.pk-items button[aria-pressed=true] i.band{background:none}
.pk-none{color:var(--mut);font-size:15px;padding:3px 2px}
@media (max-height:820px){.pk-items{max-height:80px}}
@media (max-width:600px),(max-height:700px){.pk-groups{display:none}.pk-top select{display:block}
.pk-top input{flex:1 1 100px;width:auto;max-width:140px}.pk-items{flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;padding-bottom:5px;scrollbar-width:thin}
.pk-items button{flex:none}}`;

function style() {
  if (document.getElementById('pk-style')) return;
  const s = document.createElement('style');
  s.id = 'pk-style';
  s.textContent = CSS;
  document.head.appendChild(s);
}

export function picker(host, o) {
  style();
  const groups = o.groups.filter(g => g.items.length);
  const groupOf = key =>
    Math.max(
      0,
      groups.findIndex(g => g.items.some(i => i.key === key)),
    );
  let value = o.value,
    gi = groupOf(value),
    query = '';
  const el = H('div', { class: 'pk' }, host),
    top = H('div', { class: 'pk-top' }, el);
  let box = null;
  if (o.search !== false) {
    box = H('input', { type: 'search', placeholder: 'Find an animal', 'aria-label': 'Find an animal' }, top);
    box.addEventListener('input', () => {
      query = box.value.trim().toLowerCase();
      draw();
    });
  }
  const choose = i => {
    gi = i;
    query = '';
    if (box) box.value = '';
    draw();
  };
  const bar = H('div', { class: 'pk-groups', role: 'group', 'aria-label': 'Kinds' }, top),
    drop = H('select', { 'aria-label': 'Kinds' }, top),
    list = H('div', { class: 'pk-items', role: 'group', 'aria-label': 'Animals' }, el);
  const tabs = groups.map((g, i) => {
    const b = H('button', { type: 'button' }, bar, g.name);
    b.addEventListener('click', () => choose(i));
    H('option', { value: i }, drop, g.name);
    return b;
  });
  drop.addEventListener('change', () => choose(+drop.value));
  const has = (i, q) => (i.label + ' ' + (i.sub || '')).toLowerCase().includes(q);
  // bring the chosen name into view, down a wrapped list or along a single row
  const reveal = () => {
    const on = list.querySelector('[aria-pressed=true]');
    if (!on) return;
    list.scrollTop = Math.max(0, on.offsetTop - list.offsetTop - 30);
    list.scrollLeft = Math.max(0, on.offsetLeft - list.offsetLeft - 40);
  };
  function draw() {
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', !query && i === gi));
    drop.value = gi;
    list.textContent = '';
    const items = query ? groups.flatMap(g => g.items).filter(i => has(i, query)) : groups[gi].items;
    if (!items.length) H('span', { class: 'pk-none' }, list, 'No animal by that name in this list.');
    items.forEach(i => {
      const b = H('button', { type: 'button', 'aria-pressed': i.key === value, 'data-k': i.key }, list);
      // an icon is SVG written in the guide's own code, never text from a data source
      if (i.icon) H('span', { class: 'pk-ic', 'aria-hidden': 'true' }, b).innerHTML = i.icon;
      else if (i.img) H('img', { src: i.img, alt: '' }, b);
      else if (i.mark) H('i', { class: i.mark }, b);
      b.append(i.label);
      if (i.sub) b.title = i.sub;
      b.addEventListener('click', () => {
        value = i.key;
        [...list.children].forEach(x => x.setAttribute('aria-pressed', x === b));
        o.on(i.key);
      });
    });
    reveal();
  }
  draw();
  requestAnimationFrame(reveal); // once it has a size
  return {
    el,
    set(key) {
      value = key;
      gi = groupOf(key);
      query = '';
      if (box) box.value = '';
      draw();
    },
  };
}
