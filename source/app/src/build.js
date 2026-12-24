// Build a program: choose stops, get a running sheet with a clock, rehearse it, print it
import { H } from './chart.js';
import { GR, get } from './guide.js';
import { PROGS, PROPS } from './teach.js';
import { factById, factsOf } from './facts/index.js';
import { keptFor } from './kept.js';
import { A, para, btn, saved, save, chap } from './tool.js';
export const LS3 = {};
const WHO = [
    ['kids', 'Families'],
    ['any', 'Anyone'],
    ['more', 'People who want detail'],
  ],
  LEN = [
    [15, '15 minutes'],
    [30, '30 minutes'],
    [60, '1 hour'],
    [120, '2 hours'],
  ],
  FIT = { 15: 1, 30: 2, 60: 3, 120: 4 };
let P = null,
  draw = () => {},
  side = () => {};
const from = id => {
  const q = PROGS.find(p => p.id === id) || PROGS[0];
  return { id: q.id, t: q.t, w: q.w, m: q.m, who: 'any', th: q.th, st: [...q.st] };
};
const load = () => {
  if (P) return P;
  const s = saved('yg-prog', null);
  P = s && Array.isArray(s.st) ? { ...s, st: s.st.filter(i => get(i) && get(i).tell) } : from('still');
  return P;
};
// take the shortest length that has room for all the stops
const makeTime = () => {
  const m = LEN.find(l => FIT[l[0]] >= P.st.length);
  if (!m || m[0] <= P.m) return false;
  P.m = m[0];
  return true;
};
// from the button on a subject page: add the subject to a program of your own, or begin a new one with it
function startWith(id) {
  load();
  if (P.st.includes(id)) return;
  const c = chap(id);
  if (P.id || !P.st.length) P = { id: '', t: c.title, w: '', m: 15, who: P.who, th: c.theme || '', st: [id] };
  else {
    P.st.push(id);
    makeTime();
  }
  save('yg-prog', P);
}
// the facts that belong to a stop: the ones that somebody kept, or else the first one under each heading
function useful(id) {
  const mine = keptFor([id]).map(k => factById(k.id));
  if (mine.length) return mine;
  const seen = new Set();
  return factsOf(id)
    .filter(f => !seen.has(f.heading) && seen.add(f.heading))
    .slice(0, 3);
}
const keep = () => {
  save('yg-prog', P);
  side();
  draw();
};
addEventListener('yg-forget', () => {
  P = null;
});
// ---------- the clock: a short opening and close, equal stops, and whatever is left for walking
export function clock(p) {
  const n = p.st.length;
  if (!n) return [];
  const close = p.m <= 15 ? 0 : p.m <= 30 ? 2 : p.m <= 60 ? 4 : 8,
    gap = n > 1 ? (p.m <= 30 ? 2 : p.m <= 60 ? 5 : 14) : 0,
    each = (p.m - close - gap * (n - 1)) / n;
  let t = 0;
  const o = [];
  p.st.forEach((id, i) => {
    if (i) {
      o.push({ k: 'walk', a: t, m: gap, from: p.st[i - 1], to: id });
      t += gap;
    }
    o.push({ k: 'stop', a: t, m: each, id, i });
    t += each;
  });
  if (close) o.push({ k: 'close', a: t, m: close });
  return o;
}
const mm = v => `${Math.round(v)} min`;
// the parts of one stop, in the order that suits the group
function parts(c, who, min) {
  const T = c.tell,
    o = {
      open: ['Open with', T.hook, 0.08],
      say: ['Then say', T.say, 0.3],
      act: ['Do together', T.act, 0.34],
      ask: ['Ask the group', T.ask, 0.18],
      door: ['Leave them with', T.door, 0.1],
    };
  const L = who === 'kids' ? ['open', 'act', 'say', 'ask', 'door'] : ['open', 'say', 'act', 'ask', 'door'];
  return L.map(k => ({
    k,
    h: who === 'kids' && k === 'act' ? 'Do this first' : who === 'kids' && k === 'say' ? 'Then tell them why' : o[k][0],
    p: o[k][1],
    m: Math.max(0.5, o[k][2] * min),
  }));
}
const LOOK = [
  'Ask everyone to find one thing that was not here a hundred years ago.',
  'Walk without talking until the next bend. Then ask what they heard.',
  'Ask everyone to choose something to look at closely when you stop.',
];
const closing = p =>
  `Return to where you began: “${chap(p.st[0]).tell.hook.split(/(?<=[.?!])\s/)[0]}” Ask what visitors would say now. Then share your theme in your own words, and stop talking.`;
const honest = p =>
  p.st.flatMap(id =>
    chap(id)
      .sure.filter(s => !/^(Strong|High)/.test(s[0]))
      .slice(0, 2)
      .map(s => [chap(id).nav, s[0], s[1]]),
  );
const CHECK = [
  'Can you state your theme in one sentence without notes?',
  'Would your opening line make someone look up from a phone?',
  'Do you know which points are well established and which remain uncertain?',
  'Will visitors discover at least one thing for themselves?',
  'Does your closing line leave a door open for reflection?',
  'If someone asks “So what?”, how will you respond?',
];
const props = p => PROPS.filter(q => p.st.includes(q.ch.split('.')[0]));

LS3.build = arg => {
  const [what, subject] = (arg || '').split('.');
  if (what === 'with' && chap(subject) && chap(subject).tell) startWith(subject);
  else if (PROGS.some(q => q.id === arg)) {
    P = from(arg);
    save('yg-prog', P);
  }
  load();
  side();
  A.seg(LEN, P.m, v => {
    P.m = v;
    keep();
  });
  A.seg(WHO, P.who, v => {
    P.who = v;
    keep();
  });
  A.btn('Rehearse it', () => rehearse(P), true);
  A.btn('Print it', () => print(P));
  A.pane(h => {
    draw = () => {
      const y = h.scrollTop;
      h.textContent = '';
      sheet(h, P);
      h.scrollTop = y;
    };
    draw();
  }, 'progp');
  A.note('Treat this outline as a starting point. Adapt the wording until it sounds like your own voice.');
};
const bar = (h, C) => {
  const b = H('div', { class: 'tl' }, h);
  C.forEach(c => {
    const s = H('div', { class: c.k, style: `flex-grow:${c.m}` }, b);
    if (c.k === 'stop') {
      H('strong', {}, s, chap(c.id).nav);
      H('span', {}, s, mm(c.m));
    } else s.title = c.k === 'walk' ? `Walk, ${mm(c.m)}` : `Close, ${mm(c.m)}`;
  });
};
function sheet(h, p) {
  const C = clock(p),
    n = p.st.length;
  const top = H('div', { class: 'pg-h' }, h);
  H('h2', {}, top, p.t);
  p.w && para(top, p.w, 'dim');
  para(top, p.th || 'Write your theme in one sentence.', 'pg-th');
  if (!n) {
    para(h, 'Add a stop to begin.', 'ps');
    return;
  }
  bar(top, C);
  const fit = FIT[p.m];
  if (n > fit)
    para(
      top,
      `${n} stops in ${LEN.find(l => l[0] === p.m)[1]} is crowded. One idea explored deeply beats five rushed through. Try ${fit === 1 ? 'one' : fit}, or allow more time.`,
      'pg-w',
    );
  C.forEach(c => {
    if (c.k === 'walk') {
      const w = H('section', { class: 'pg-walk' }, h);
      H('h3', {}, w, `Walk, about ${mm(c.m)}`);
      para(w, chap(c.from).leave);
      para(w, LOOK[(p.st.indexOf(c.to) - 1) % 3], 'dim');
      para(w, 'As you arrive: ' + chap(c.to).arrive);
      return;
    }
    if (c.k === 'close') {
      const w = H('section', { class: 'pg-walk' }, h);
      H('h3', {}, w, `Close, ${mm(c.m)}`);
      para(w, closing(p));
      return;
    }
    const k = chap(c.id),
      s = H('section', { class: 'pg-s' }, h);
    const hd = H('div', { class: 'pg-t' }, s);
    H('strong', {}, hd, k.nav);
    H('span', {}, hd, `${Math.round(c.a)} to ${Math.round(c.a + c.m)} minutes`);
    btn(hd, 'Open the page', () => A.go(c.id));
    const g = H('div', { class: 'pg-g' }, s);
    parts(k, p.who, c.m).forEach(q => {
      const d = H('div', { class: q.k }, g);
      H('h4', {}, d, q.h);
      para(d, q.p);
    });
    if (p.who === 'more') {
      const d = H('div', { class: 'sci-d' }, g);
      H('h4', {}, d, 'If they want the science');
      para(d, k.know);
      (k.deep || []).slice(0, 2).forEach(q => para(d, q));
    }
    const facts = H('div', { class: 'pg-f' }, g);
    H('h4', {}, facts, keptFor([c.id]).length ? 'The facts that you kept' : 'Facts to use');
    const list = H('ul', {}, facts);
    useful(c.id).forEach(f => {
      const l = H('li', {}, list);
      H('strong', {}, l, f.text);
      if (f.more) l.append(' ' + f.more);
    });
    btn(facts, `See all ${factsOf(c.id).length} facts`, () => A.go(c.id + '.f1'));
  });
  const e = H('section', { class: 'pg-e' }, h),
    a = H('div', {}, e);
  H('h3', {}, a, 'Be honest about these');
  const u = H('ul', {}, a);
  honest(p).forEach(([w, l, t]) => {
    const i = H('li', {}, u);
    H('b', {}, i, `${w}: `);
    i.append(t);
  });
  if (!honest(p).length) para(a, 'No major scientific uncertainties apply to these stops.');
  const b = H('div', {}, e);
  H('h3', {}, b, 'Before you go out');
  const v = H('ul', {}, b);
  CHECK.forEach(t => H('li', {}, v, t));
  const L = props(p);
  if (L.length) {
    H('h3', {}, b, 'You could carry');
    L.forEach(q => btn(b, q.t, () => A.go('props.' + q.id)));
  }
}
// ---------- the panel: start from something ready, then change it
function panel(p) {
  para(
    p,
    `Start with a ready-made program, or build your own from any of the ${GR.flatMap(g => g.ch.map(get)).filter(c => c.tell).length} topics. Each stop provides a short interpretive talk with supporting facts, and the handbook adds transitions between stops. Select “Keep” under any fact in the handbook to surface it automatically at the matching stop.`,
  );
  const w = H('div', { class: 'bd' }, p);
  side = () => {
    if (!P) return;
    const top = w.scrollTop;
    w.textContent = '';
    const l1 = H('label', {}, w);
    H('span', {}, l1, 'Ready-made programs');
    const s = H('select', {}, l1);
    H('option', { value: '' }, s, P.id ? 'Change to another program' : 'Your own program');
    PROGS.forEach(q => {
      const o = H('option', { value: q.id }, s, `${q.t} (${LEN.find(l => l[0] === q.m)[1]})`);
      if (q.id === P.id) o.selected = true;
    });
    s.addEventListener('change', () => {
      if (s.value) A.go('build.' + s.value);
    });
    const l2 = H('label', {}, w);
    H('span', {}, l2, 'Title');
    const t = H('input', { type: 'text', value: P.t, maxlength: 80 }, l2);
    t.addEventListener('change', () => {
      P.t = t.value.trim() || 'My program';
      keep();
    });
    const l3 = H('label', {}, w);
    H('span', {}, l3, 'Theme, in one sentence');
    const x = H('textarea', { rows: 3 }, l3);
    x.value = P.th;
    x.addEventListener('change', () => {
      P.th = x.value.trim();
      keep();
    });
    H('h3', {}, w, 'Stops, in order');
    const L = H('ol', { class: 'stl' }, w);
    P.st.forEach((id, i) => {
      const li = H('li', {}, L);
      H('span', {}, li, chap(id).nav);
      const mv = (d, l, g) => {
        const b = H('button', { type: 'button', 'aria-label': `${l} ${chap(id).nav}`, title: l }, li, g);
        b.disabled = d ? i + d < 0 || i + d >= P.st.length : false;
        b.addEventListener('click', () => {
          P.id = '';
          if (d) {
            const [q] = P.st.splice(i, 1);
            P.st.splice(i + d, 0, q);
          } else P.st.splice(i, 1);
          keep();
        });
      };
      mv(-1, 'Move up', '↑');
      mv(1, 'Move down', '↓');
      mv(0, 'Remove', '×');
    });
    const l4 = H('label', {}, w);
    H('span', {}, l4, 'Add a stop');
    const a = H('select', {}, l4);
    H('option', { value: '' }, a, 'Choose a subject');
    GR.forEach(g => {
      const C = g.ch.map(get).filter(c => c.tell && !P.st.includes(c.id));
      if (!C.length) return;
      const o = H('optgroup', { label: g.nav }, a);
      C.forEach(c => H('option', { value: c.id }, o, c.nav));
    });
    a.addEventListener('change', () => {
      if (!a.value) return;
      P.st.push(a.value);
      P.id = '';
      if (makeTime()) {
        save('yg-prog', P);
        A.go('build');
      } else keep();
    });
    btn(w, 'Start with nothing', () => {
      P = { id: '', t: 'My program', w: '', m: 15, who: P.who, th: '', st: [] };
      save('yg-prog', P);
      A.go('build');
    });
    w.scrollTop = top;
  };
  load();
  side();
}
// ---------- rehearse: one card at a time, with the words covered and a clock running
function rehearse(p) {
  const C = clock(p);
  if (!C.length) return;
  const R = C.flatMap(c =>
    c.k === 'walk'
      ? [
          {
            h: `Walk to ${chap(c.to).nav}`,
            p: chap(c.from).leave + ' … ' + chap(c.to).arrive,
            m: c.m,
            s: 'Between stops',
          },
        ]
      : c.k === 'close'
        ? [{ h: 'Close', p: closing(p), m: c.m, s: 'The end' }]
        : parts(chap(c.id), p.who, c.m).map(q => ({ h: q.h, p: q.p, m: q.m, s: chap(c.id).nav })),
  );
  let i = 0,
    open = false,
    iv = 0,
    t0 = Date.now();
  const used = [];
  A.pane(h => {
    const show = () => {
      h.textContent = '';
      if (i >= R.length) return end();
      const r = R[i],
        w = H('div', { class: 'rh' }, h);
      H('span', { class: 'rh-s' }, w, `${r.s}. Card ${i + 1} of ${R.length}`);
      H('h2', {}, w, r.h);
      const b = para(w, r.p, 'rh-p' + (open ? '' : ' hid'));
      if (!open) b.setAttribute('aria-hidden', 'true');
      const c = H('div', { class: 'clock' }, w),
        f = H('i', {}, c),
        o = H('b', {}, c);
      t0 = Date.now();
      clearInterval(iv);
      const tick = () => {
        const s = (Date.now() - t0) / 1000,
          g = r.m * 60;
        f.style.width = Math.min(100, (s / g) * 100) + '%';
        c.classList.toggle('over', s > g);
        o.textContent = `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')} of ${g < 60 ? Math.round(g) + ' seconds' : mm(r.m)}`;
      };
      tick();
      iv = setInterval(tick, 500);
      const g = H('div', { class: 'tr-b' }, w);
      btn(
        g,
        i < R.length - 1 ? 'Next card' : 'Finish',
        () => {
          used[i] = (Date.now() - t0) / 1000;
          i++;
          open = false;
          show();
        },
        true,
      ).focus({ preventScroll: true });
      if (!open)
        btn(g, 'Peek at the words', () => {
          open = true;
          const s = t0;
          show();
          t0 = s;
        });
      btn(g, 'Stop', () => A.go('build'));
    };
    const end = () => {
      clearInterval(iv);
      const T = used.reduce((a, b) => a + b, 0),
        w = H('div', { class: 'rh' }, h);
      H('h2', {}, w, 'That is a program.');
      para(
        w,
        `You took ${Math.floor(T / 60)} minutes and ${Math.round(T % 60)} seconds. Your plan is ${p.m} minutes, including a live group and walking between stops.`,
        'rh-p',
      );
      const L = R.map((r, j) => [r, used[j] || 0]).filter(([r, u]) => u > r.m * 60 * 1.25);
      if (L.length) {
        H('h3', {}, w, 'You ran long here');
        const u = H('ul', {}, w);
        L.forEach(([r]) => H('li', {}, u, `${r.s}: ${r.h.toLowerCase()}`));
      }
      const g = H('div', { class: 'tr-b' }, w);
      btn(g, 'Back to the program', () => A.go('build'), true);
    };
    show();
  }, 'rhp');
  A.on(() => clearInterval(iv));
  A.note(
    'Speak aloud in your own words. Peek at the text only when stuck, and move to the next card as soon as you finish, even if time remains.',
  );
}
// ---------- on paper
function print(p) {
  const C = clock(p);
  A.print(f => {
    para(f, `${LEN.find(l => l[0] === p.m)[1]}${p.w ? '. ' + p.w : ''}`, 'ck');
    H('h1', {}, f, p.t);
    para(f, p.th, 'cth');
    C.forEach(c => {
      if (c.k === 'walk') {
        H('h2', {}, f, `Walk (${mm(c.m)})`);
        para(f, `${chap(c.from).leave} ${LOOK[(p.st.indexOf(c.to) - 1) % 3]}`);
        para(f, 'As you arrive: ' + chap(c.to).arrive);
        return;
      }
      if (c.k === 'close') {
        H('h2', {}, f, `Close (${mm(c.m)})`);
        para(f, closing(p));
        return;
      }
      const k = chap(c.id),
        s = H('section', { class: 'cst' }, f);
      H('h2', { class: 'big' }, s, `${k.nav} (${Math.round(c.a)} to ${Math.round(c.a + c.m)} min)`);
      parts(k, p.who, c.m).forEach(q => {
        const d = H('p', {}, s);
        H('b', {}, d, q.h + ': ');
        d.append(q.p);
      });
      if (p.who === 'more') {
        const d = H('p', {}, s);
        H('b', {}, d, 'The science: ');
        d.append(k.know);
      }
      const u = H('ul', {}, s);
      useful(c.id).forEach(f => {
        const l = H('li', {}, u);
        H('b', {}, l, f.text);
        l.append(` ${f.more} (${f.sources.map(q => q[0]).join('; ')})`.replace('  ', ' '));
      });
    });
    if (honest(p).length) {
      H('h2', {}, f, 'Be honest about these');
      const u = H('ul', {}, f);
      honest(p).forEach(([w, l, t]) => H('li', {}, u, `${w}: ${t}`));
    }
    H('h2', {}, f, 'Before you go out');
    const v = H('ul', {}, f);
    CHECK.forEach(t => H('li', {}, v, t));
    const L = props(p);
    if (L.length) para(f, 'You could carry: ' + L.map(q => q.t.toLowerCase()).join('; ') + '.');
  });
}
export const TOOLS3 = [
  {
    id: 'build',
    nav: 'Build a program',
    k: 'build',
    theme: 'Choose your stops to build a timed interpretive program with transitions and a printable running sheet.',
    short: 'Start from fifteen ready-made programs, or build and rehearse your own.',
    side: panel,
    words: 'program talk walk outline script plan campfire',
    tile: b => {
      const w = H('span', { class: 't-tl' }, b);
      [
        ['Ice', 3],
        ['', 0.6],
        ['Fire', 3],
        ['', 0.6],
        ['Rivers', 3],
      ].forEach(([t, g]) => H('i', { style: `flex-grow:${g}`, class: t ? '' : 'w' }, w, t));
    },
  },
];
