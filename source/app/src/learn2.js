// Learning paths, species of the month, the picture quiz, and things to carry and show
import { H, S, tip, fmt, mark } from './chart.js';
import { LZ } from './data.js';
import { env, MO, MONTH, clamp } from './kit.js';
import { quiz, mixed } from './quiz.js';
import { art } from './wall.js';
import { SPC } from './species.js';
import { PATHS, PROPS } from './teach.js';
import { A, para, btn, saved, save, chap } from './tool.js';
export const LS2 = {};
const pic = (p, id, cl) => {
  const c = chap(id),
    b = H('span', { class: 'art ' + (cl || '') }, p);
  art(b, c.id, c, env.D);
  return b;
};

// ---------- learning paths
let pathId = 'new',
  pathPanel = () => {};
const told = () => new Set(saved('yg-told', []));
const state = (id, T) => {
  const c = chap(id);
  if (T.has(id)) return ['You can tell it', 'told'];
  const n = c.s.filter((s, i) => A.seen.has(id + '.' + i)).length;
  return n ? [n < c.s.length ? `${n} of ${c.s.length} pictures seen` : 'Explored', 'some'] : ['Not opened yet', ''];
};
LS2.paths = arg => {
  const [a, b] = (arg || '').split('.');
  if (PATHS.some(p => p.id === a)) pathId = a;
  pathPanel();
  if (b && chap(b)) return practice(b);
  trail();
};
function trail() {
  const P = PATHS.find(p => p.id === pathId),
    T = told();
  A.pane(h => {
    H('h2', { class: 'pt' }, h, P.t);
    para(h, P.p, 'ps');
    const w = H('ol', { class: 'trail' }, h);
    P.ch.forEach((id, i) => {
      const c = chap(id),
        [s, k] = state(id, T),
        l = H('li', { class: k }, w);
      pic(l, id);
      const t = H('div', { class: 'tr-t' }, l);
      H('strong', {}, t, c.nav);
      H('p', {}, t, c.theme);
      H('small', {}, t, s);
      const g = H('div', { class: 'tr-b' }, t);
      btn(g, k ? 'Open it again' : 'Open it', () => A.go(id), !k);
      btn(
        g,
        k === 'told' ? 'Practice again' : 'Practice telling it',
        () => A.go(`paths.${pathId}.${id}`),
        k === 'some',
      );
    });
  }, 'pathp');
  const n = P.ch.filter(i => T.has(i)).length;
  A.note(n ? `You can tell ${n} of these ${P.ch.length} stories.` : 'Your progress is kept on this computer only.');
}
function pathSide(p) {
  const w = H('div', { class: 'toc' }, p);
  pathPanel = () => {
    const T = told();
    w.textContent = '';
    PATHS.forEach(q => {
      const b = H('button', { type: 'button', class: q.id === pathId ? 'on' : '' }, w);
      H('strong', {}, b, q.nav);
      H('span', {}, b, `${q.ch.length} stories. You can tell ${q.ch.filter(i => T.has(i)).length}.`);
      b.addEventListener('click', () => A.go('paths.' + q.id));
    });
  };
  pathPanel();
  H('h2', {}, p, 'How to use a path');
  para(
    p,
    'Open a story and play with its pictures. Then close the screen and tell the story to somebody: a friend, a coworker or a tree. Come back and check yourself.',
  );
  para(p, 'You can tell a story when you can do it with no notes, in two minutes, and say how we know.');
}
// tell it out loud, then compare with the guide
function practice(id) {
  const c = chap(id),
    P = PATHS.find(p => p.id === pathId),
    soft = c.sure.filter(s => !/^(Strong|High)/.test(s[0]));
  const W = [
    ['I opened with something better than my name', c.tell.hook],
    ['I used one number, and got it right', `${c.s[0].b[0]} ${c.s[0].b[1]}.`],
    ['I said how we know', c.know],
    ['I was honest about what is not certain', (soft[0] || c.sure[0])[1]],
    ['I ended with a question or something to try', c.tell.door],
  ];
  A.pane(h => {
    const v = H('div', { class: 'v' }, h);
    pic(v, id, 'full');
    const t = H('div', { class: 't' }, h);
    H('h3', {}, t, 'Tell it out loud: ' + c.nav);
    para(
      t,
      'You have two minutes. No notes. When you are done, tick what you did, and compare your version with this one.',
    );
    const cl = H('div', { class: 'clock' }, t),
      bar = H('i', {}, cl),
      out = H('b', {}, cl, '2:00');
    let iv = 0;
    const go = btn(
      t,
      'Start the two minutes',
      b => {
        if (iv) {
          clearInterval(iv);
          iv = 0;
          b.textContent = 'Start again';
          return;
        }
        let s = 120;
        const end = Date.now() + 12e4;
        b.textContent = 'I am done';
        iv = setInterval(() => {
          s = Math.max(0, Math.round((end - Date.now()) / 1000));
          out.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
          bar.style.width = (120 - s) / 1.2 + '%';
          if (!s) {
            clearInterval(iv);
            iv = 0;
            b.textContent = 'Start again';
          }
        }, 250);
      },
      true,
    );
    A.on(() => clearInterval(iv));
    const l = H('div', { class: 'ticks' }, t),
      B = [];
    W.forEach(([q, a]) => {
      const d = H('div', {}, l),
        lb = H('label', {}, d),
        i = H('input', { type: 'checkbox' }, lb);
      lb.append(' ' + q);
      B.push(i);
      const o = H('details', {}, d);
      H('summary', {}, o, 'Compare');
      para(o, a);
      i.addEventListener('change', () => {
        ok.disabled = !B.every(b => b.checked);
      });
    });
    const g = H('div', { class: 'tr-b' }, t),
      ok = btn(
        g,
        'I can tell this one',
        () => {
          const T = told();
          T.add(id);
          save('yg-told', [...T]);
          A.go('paths.' + pathId);
        },
        true,
      );
    ok.disabled = true;
    btn(g, 'Back to the path', () => A.go('paths.' + pathId));
    btn(g, 'Open the page', () => A.go(id));
  }, 'duo');
  A.note('Nobody is listening. This page does not record you.');
}

// ---------- species of the month
const GROUPS = [
  ['all', 'Everything'],
  ['f', 'Wildflowers'],
  ['t', 'Trees'],
  ['s', 'Shrubs'],
  ['b', 'Birds'],
  ['m', 'Mammals'],
  ['i', 'Insects'],
  ['h', 'Reptiles, frogs'],
  ['u', 'Fungi, lichens'],
  ['n', 'Ferns'],
  ['w', 'Trout'],
];
const PLACE = [
  ['any', 'Any height', [0, 9]],
  ['foot', 'El Portal and Hetch Hetchy, below 4,000 feet', [0, 1]],
  ['valley', 'Yosemite Valley and Wawona, about 4,000 feet', [1, 2]],
  ['mid', 'Crane Flat and the big trees, about 6,000 feet', [3, 4]],
  ['fir', 'Glacier Point and Badger Pass, about 7,500 feet', [4, 5]],
  ['meadow', 'Tuolumne Meadows, about 8,600 feet', [6, 7]],
  ['top', 'The passes and summits, above 10,000 feet', [8, 9]],
];
let CELL;
const cells = () =>
  CELL ||
  (CELL = {
    all: LZ('sp').all.map(Number),
    z: new Map(
      LZ('sp').sp.map(s => {
        const v = s.z.split(',');
        return [s.id, Array.from({ length: 120 }, (_, i) => +v[i] || 0)];
      }),
    ),
  });
// how large a share of all records in a month and a band of heights is this species? Neighboring months count for half.
const share = (z, m, [a, b]) => {
  const C = cells();
  let n = 0,
    d = 0;
  [
    [0, 1],
    [-1, 0.5],
    [1, 0.5],
  ].forEach(([o, w]) => {
    const k = (m + o + 12) % 12;
    for (let e = a; e <= b; e++) {
      n += z[k * 10 + e] * w;
      d += C.all[k * 10 + e] * w;
    }
  });
  return d < 20 ? 0 : n / d;
};
let nowS = { g: 'all', m: new Date().getMonth(), h: 'valley' };
LS2.now = arg => {
  const one = arg && LZ('sp').sp.find(s => String(s.id) === arg);
  if (one) return species(one);
  let host;
  const draw = () => {
    const b = PLACE.find(p => p[0] === nowS.h)[2],
      C = cells(),
      R = LZ('sp')
        .sp.filter(s => nowS.g === 'all' || s.g === nowS.g)
        .map(s => {
          const z = C.z.get(s.id),
            v = share(z, nowS.m, b),
            mx = Math.max(...Array.from({ length: 12 }, (_, k) => share(z, k, b)));
          let n = 0;
          for (let e = b[0]; e <= b[1]; e++) n += z[nowS.m * 10 + e];
          return { s, v, n, pk: mx ? v / mx : 0 };
        })
        .filter(r => r.v > 0 && r.n > 0)
        .sort((x, y) => y.v * (0.25 + y.pk) - x.v * (0.25 + x.pk))
        .slice(0, 60);
    host.textContent = '';
    H(
      'h2',
      { class: 'pt' },
      host,
      `${MONTH[nowS.m]}, ${PLACE.find(p => p[0] === nowS.h)[1].replace(/^Any height$/, 'at any height')}`,
    );
    if (!R.length)
      para(
        host,
        'Too few people take pictures here at this time of year to say. Try another month or another height.',
        'ps',
      );
    const w = H('div', { class: 'spw' }, host);
    R.forEach(({ s, pk }) => {
      const t = H('button', { type: 'button' }, w);
      H('img', { src: s.p, alt: '', loading: 'lazy' }, t);
      H('strong', {}, t, s.n);
      if (pk > 0.85 && 'fuibsnh'.includes(s.g)) H('small', {}, t, 'At its best');
      t.addEventListener('click', () => A.go('now.' + s.id));
    });
  };
  A.select('Show', GROUPS, nowS.g, v => {
    nowS.g = v;
    draw();
  });
  A.select(
    'Where',
    PLACE.map(p => [p[0], p[1]]),
    nowS.h,
    v => {
      nowS.h = v;
      draw();
    },
  );
  A.pane(h => {
    host = h;
    draw();
  }, 'nowp');
  A.slider({
    min: 0,
    max: 11,
    v: nowS.m,
    label: 'Month',
    play: 1100,
    ticks: MONTH,
    on: v => {
      nowS.m = v;
      if (host) draw();
    },
  });
  A.note(
    'Ranked by how often people photograph each one, compared with everything else photographed in that month at that height. “At its best” means close to its busiest month. It is not a count of how many there are.',
  );
};
// one species: its picture, and the months and heights where people find it
function species(s) {
  const key = SPC.find(c => c.sp === s.s),
    z = cells().z.get(s.id),
    all = cells().all,
    BL = ['Under 3,000', '3,000', '4,000', '5,000', '6,000', '7,000', '8,000', '9,000', '10,000', 'Over 11,000 ft'];
  A.pane(h => {
    const v = H('div', { class: 'v spv' }, h);
    H('img', { src: s.p, alt: '', 'aria-hidden': 'true', class: 'sp-bg' }, v);
    H('img', { src: s.p, alt: s.n, class: 'sp-im' }, v);
    H(
      'small',
      { class: 'mt-cr' },
      v,
      `Photo: ${s.by} (${s.l === 'CC0' ? 'public domain' : s.l.replace('-', ' ') + ' 4.0'}), iNaturalist ${s.id}`,
    );
    const t = H('div', { class: 't' }, h);
    H('h3', {}, t, s.n);
    para(t, s.s, 'sci');
    para(t, s.t);
    H('h4', {}, t, s.e ? 'When and how high people find it' : 'When people find it');
    const box = H('div', { class: 'hm' }, t);
    const draw = () => {
      box.textContent = '';
      if (!s.e) {
        const w = H('div', { class: 'mt-m' }, box),
          mx = Math.max(...s.m);
        s.m.forEach((v, i) => {
          const d = H('span', {}, w);
          H('i', { style: `height:${Math.round((v / mx) * 90)}px` }, d);
          H('small', {}, d, MO[i][0]);
        });
        return;
      }
      const W = Math.max(270, box.clientWidth),
        l = 92,
        cw = (W - l - 4) / 12,
        ch = 21,
        Hh = ch * 10 + 30,
        sv = S(
          'svg',
          {
            width: W,
            height: Hh,
            viewBox: `0 0 ${W} ${Hh}`,
            class: 'cht',
            role: 'img',
            'aria-label': `${s.n}: records by month and height`,
          },
          box,
        ),
        V = z.map((n, i) => (all[i] >= 12 ? n / all[i] : null)),
        mx = Math.max(...V.filter(x => x != null));
      for (let e = 0; e < 10; e++) {
        S('text', { x: l - 8, y: (9 - e) * ch + 15, 'text-anchor': 'end' }, sv, BL[e]);
        for (let m = 0; m < 12; m++) {
          const i = m * 10 + e,
            q = V[i],
            r = S(
              'rect',
              {
                x: l + m * cw + 1,
                y: (9 - e) * ch + 1,
                width: cw - 2,
                height: ch - 2,
                rx: 3,
                fill:
                  q == null
                    ? 'transparent'
                    : q
                      ? `color-mix(in srgb,var(--c4) ${Math.round(14 + 86 * Math.sqrt(q / mx))}%,var(--panel))`
                      : 'var(--soft)',
                stroke: q == null ? 'var(--line)' : 'none',
                'stroke-dasharray': q == null ? '2 3' : null,
              },
              sv,
            );
          mark(r, [
            `${MONTH[m]}, ${e === 0 ? 'under 3,000' : e === 9 ? 'over 11,000' : BL[e] + ' to ' + fmt((e + 3) * 1000)} feet`,
            q == null ? 'Too few pictures of anything to say' : `${z[i]} of ${fmt(all[i])} records are this one`,
          ]);
        }
      }
      MO.forEach((m, i) =>
        S('text', { x: l + (i + 0.5) * cw, y: Hh - 10, 'text-anchor': 'middle' }, sv, cw > 30 ? m : m[0]),
      );
    };
    requestAnimationFrame(draw);
    para(
      t,
      s.e
        ? `Darker means a larger share of everything people photographed in that month at that height. From ${fmt(s.c)} records, half of them above ${fmt(s.e[1])} feet.`
        : `From ${fmt(s.c)} records. The exact places are hidden, so we cannot say how high.`,
      'dim',
    );
    const g = H('div', { class: 'tr-b' }, t);
    btn(g, 'Back to the pictures', () => A.go('now'), true);
    if (key) btn(g, 'It has its own page', () => A.go(key.id));
    btn(g, 'Test yourself on this group', () => {
      eye.g = s.g;
      A.go('eye');
    });
  }, 'duo');
  A.note(
    'Pictures are shared by people on iNaturalist. The dashed boxes are months and heights where almost nobody has been looking.',
  );
}
function nowSide(p) {
  para(
    p,
    'Before a walk, set the month and the place, and learn the first dozen. That is what people are going to ask about.',
  );
  H('h3', {}, p, 'What this can tell you');
  para(p, 'Which plants and animals people here notice, by month and by height, from 79,880 records.');
  H('h3', {}, p, 'What it cannot');
  para(
    p,
    'How many there are, or whether they are increasing. People photograph what is pretty, slow and near the road.',
  );
  para(p, 'Owls, hawks, falcons and other sensitive species are left out.', 'dim');
}

// ---------- train your eye
const eye = { g: 'all', mode: 'name' };
const NAMES = {
  t: 'tree',
  s: 'shrub',
  f: 'wildflower',
  n: 'fern',
  u: 'fungus or lichen',
  m: 'mammal',
  b: 'bird',
  h: 'reptile or amphibian',
  i: 'insect or spider',
  w: 'trout',
};
const ZONES = [
  ['The foothills, below 4,000 feet', 0, 4000],
  ['Around the Valley and Wawona, 4,000 to 6,000 feet', 4000, 6000],
  ['The fir forests, 6,000 to 8,000 feet', 6000, 8000],
  ['Tuolumne and above, over 8,000 feet', 8000, 2e4],
];
let eyePanel = () => {};
LS2.eye = () => {
  const ALLS = LZ('sp').sp,
    know = saved('yg-know', {}),
    miss = saved('yg-miss', []),
    pool = ALLS.filter(s => (eye.g === 'all' || s.g === eye.g) && (s.e || eye.mode !== 'where')),
    sc = s => (know[s.id] || 0) * 2 + Math.random() * 2 - (miss.includes(s.id) ? 2.4 : 0),
    pick = pool
      .map(s => [sc(s), s])
      .sort((a, b) => a[0] - b[0])
      .slice(0, 10)
      .map(q => q[1]);
  // wrong answers come from the same group, and from a similar height
  const mid = s => (s.e ? s.e[1] : 3000),
    near = (s, n) =>
      ALLS.filter(o => o !== s && o.g === s.g)
        .map(o => [Math.abs(mid(o) - mid(s)) / 1500 + Math.random() * 2.2, o])
        .sort((a, b) => a[0] - b[0])
        .slice(0, n)
        .map(o => o[1]);
  const after = s => b => {
    para(b, s.t);
    if (s.e)
      para(
        b,
        `Half of its records are above ${fmt(s.e[1])} feet, and most fall between ${fmt(s.e[0])} and ${fmt(s.e[2])}.`,
        'dim',
      );
    btn(b, 'Open its page', () => A.go('now.' + s.id));
  };
  const Q = pick.map(s => {
    const w = near(s, 3),
      im = { u: s.p, alt: 'A photograph to name', cap: `Photo: ${s.by}, iNaturalist` };
    if (eye.mode === 'find' && w.length === 3)
      return { k: s.n, t: 'Which picture is it?', o: [s, ...w].map(q => ({ u: q.p, alt: q.n })), a: 0, r: after(s) };
    if (eye.mode === 'where') {
      const z = ZONES.findIndex(q => s.e[1] < q[2]);
      return {
        k: s.n,
        pic: { ...im, alt: s.n },
        t: 'Where would you go to find it?',
        o: ZONES.map(q => q[0]),
        keep: true,
        a: z,
        r: after(s),
      };
    }
    return {
      pic: im,
      t: `Which ${NAMES[s.g]} is this?`,
      o: [s.n, ...w.map(q => q.n)],
      a: 0,
      r(b) {
        H('h4', {}, b, `${s.n}, ${s.s}`);
        after(s)(b);
      },
    };
  });
  if (!Q.length) return;
  A.seg(
    [
      ['name', 'Name it'],
      ['find', 'Find it'],
      ['where', 'Where does it live?'],
    ],
    eye.mode,
    v => {
      eye.mode = v;
      A.go('eye');
    },
  );
  A.select('Group', GROUPS, eye.g, v => {
    eye.g = v;
    A.go('eye');
  });
  A.pane(
    h =>
      quiz(h, Q, {
        yes: 'Yes.',
        no: 'Not this one.',
        pick(i, ok) {
          const s = pick[i],
            k = saved('yg-know', {}),
            m = new Set(saved('yg-miss', []));
          if (ok) {
            k[s.id] = Math.min(2, (k[s.id] || 0) + 1);
            m.delete(s.id);
          } else {
            k[s.id] = 0;
            m.add(s.id);
          }
          save('yg-know', k);
          save('yg-miss', [...m]);
          eyePanel();
        },
        again: () => A.go('eye'),
        againText: 'Ten more',
        end(m, n, t, got) {
          H('strong', { class: 'qz-k' }, m, `${n} of ${t}`);
          const x = pick.filter((_, i) => got[i] === false);
          H('h3', {}, m, x.length ? 'These will come back next time' : 'All of them. Now try it outside.');
          const w = H('div', { class: 'spw small' }, m);
          x.forEach(s => {
            const b = H('button', { type: 'button' }, w);
            H('img', { src: s.p, alt: '' }, b);
            H('strong', {}, b, s.n);
            b.addEventListener('click', () => A.go('now.' + s.id));
          });
        },
      }),
    'quizp',
  );
  A.note(
    'Pictures: iNaturalist, under open licenses. Real plants and animals are harder. Take what you learn here for a walk.',
  );
};
function eyeSide(p) {
  para(p, 'Learn the plants and animals people will point at. Ten at a time. The ones you miss come back.');
  H('h2', {}, p, 'What you know so far');
  const w = H('div', { class: 'kn' }, p);
  eyePanel = () => {
    const k = saved('yg-know', {}),
      A2 = LZ('sp').sp;
    w.textContent = '';
    GROUPS.slice(1).forEach(([g, n]) => {
      const L = A2.filter(s => s.g === g),
        y = L.filter(s => k[s.id] >= 2).length,
        h = L.filter(s => k[s.id] === 1).length,
        r = H('div', {}, w);
      H('span', {}, r, n);
      const b = H('i', {}, r);
      H('u', { style: `width:${(y / L.length) * 100}%` }, b);
      H('u', { class: 'half', style: `width:${(h / L.length) * 100}%` }, b);
      H('b', {}, r, `${y} of ${L.length}`);
    });
  };
  eyePanel();
  para(
    p,
    'The dark bar counts the ones you have named correctly twice. The pale bar counts those you have right once.',
    'dim',
  );
}

// ---------- things to carry and show
LS2.props = arg => {
  const o = PROPS.find(p => p.id === arg),
    pack = () => new Set(saved('yg-pack', []));
  const flip = id => {
    const s = pack();
    s.has(id) ? s.delete(id) : s.add(id);
    save('yg-pack', [...s]);
    propPanel();
  };
  if (o) {
    A.pane(h => {
      const v = H('div', { class: 'v' }, h);
      pic(v, o.ch, 'full');
      const t = H('div', { class: 't' }, h);
      H('h3', {}, t, o.t);
      para(t, `About ${o.min} minutes`, 'dim');
      H('h4', {}, t, 'Pack');
      const u = H('ul', {}, t);
      o.need.forEach(n => H('li', {}, u, n));
      H('h4', {}, t, 'Do');
      para(t, o.do);
      H('h4', {}, t, 'What they find out');
      para(t, o.sees);
      if (o.care) {
        H('h4', {}, t, 'Take care');
        para(t, o.care);
      }
      const g = H('div', { class: 'tr-b' }, t);
      btn(
        g,
        pack().has(o.id) ? 'Take it out of my pack' : 'Put it in my pack',
        b => {
          flip(o.id);
          b.textContent = pack().has(o.id) ? 'Take it out of my pack' : 'Put it in my pack';
        },
        true,
      );
      btn(g, 'The facts behind it: ' + chap(o.ch).nav, () => A.go(o.ch));
      btn(g, 'All of them', () => A.go('props'));
    }, 'duo');
    return;
  }
  A.pane(h => {
    H('h2', { class: 'pt' }, h, 'Small things that make a big idea visible');
    const w = H('div', { class: 'prw' }, h),
      P = pack();
    PROPS.forEach(q => {
      const b = H('button', { type: 'button', class: P.has(q.id) ? 'in' : '' }, w);
      pic(b, q.ch);
      H('strong', {}, b, q.t);
      H('span', {}, b, `${q.min} minutes. ${q.need.slice(0, 2).join(', ')}${q.need.length > 2 ? ' and more' : ''}`);
      b.addEventListener('click', () => A.go('props.' + q.id));
    });
  }, 'propp');
  A.note('We tested the arithmetic, not the props. Try each one at home before you try it on a crowd.');
};
let propPanel = () => {};
function propSide(p) {
  para(
    p,
    'People remember what they do. Each of these fits in a daypack and makes one idea something you can hold, hear or see.',
  );
  const w = H('div', {}, p);
  propPanel = () => {
    const L = PROPS.filter(q => saved('yg-pack', []).includes(q.id));
    w.textContent = '';
    H('h2', {}, w, L.length ? 'In my pack' : 'Your pack is empty');
    if (!L.length) {
      para(w, 'Open one and put it in your pack. The handbook will write the packing list.');
      return;
    }
    L.forEach(q => {
      H('h3', {}, w, q.t);
      para(w, q.need.join(', '));
    });
    btn(
      w,
      'Print the packing list and the steps',
      () =>
        A.print(f => {
          para(f, 'In my pack', 'ck');
          H('h1', {}, f, 'Things to carry and show');
          L.forEach(q => {
            const d = H('div', { class: 'it' }, f);
            H('h2', {}, d, `${q.t} (${q.min} minutes)`);
            para(d, 'Pack: ' + q.need.map((x, i) => (i ? x[0].toLowerCase() + x.slice(1) : x)).join(', ') + '.');
            para(d, 'Do: ' + q.do);
            para(d, 'They find out: ' + q.sees);
            if (q.care) para(d, 'Take care: ' + q.care);
          });
        }),
      true,
    );
  };
  propPanel();
}

const mosaic = (b, ids) => {
  const w = H('span', { class: 't-mos' }, b),
    L = LZ('sp').sp;
  ids.forEach(n => {
    const s = L.find(q => q.n === n);
    s && H('img', { src: s.p, alt: '', loading: 'lazy' }, w);
  });
};
export const TOOLS2 = [
  {
    id: 'paths',
    nav: 'Learning paths',
    k: 'paths',
    theme: 'Pick the path that fits your season. Practice each story until you can tell it.',
    short: 'Eight routes through the handbook, and a way to check that you can tell each story.',
    side: pathSide,
    words: 'training course learn new ranger',
    tile: b => {
      const s = S('svg', { viewBox: '0 0 200 120', class: 't-path', 'aria-hidden': 'true' }, b);
      S(
        'path',
        {
          d: 'M10 104C50 96 40 66 78 66S112 34 146 40 176 18 192 14',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': 3,
          'stroke-dasharray': '2 7',
          'stroke-linecap': 'round',
        },
        s,
      );
      [
        [10, 104],
        [52, 80],
        [90, 64],
        [134, 40],
        [192, 14],
      ].forEach(([x, y], i) =>
        S(
          'circle',
          { cx: x, cy: y, r: i < 3 ? 7 : 6, fill: i < 3 ? '#ffd34d' : 'none', stroke: '#ffd34d', 'stroke-width': 3 },
          s,
        ),
      );
    },
  },
  {
    id: 'now',
    nav: 'Out this month',
    k: 'now',
    theme: 'Set the month and the place. See what people are finding there.',
    short: '260 plants and animals, sorted by month and by height.',
    side: nowSide,
    words: 'species wildflowers birds bloom calendar season',
    pict: 1,
    tile: b =>
      mosaic(b, [
        'California poppy',
        'Steller’s Jay',
        'Snow plant',
        'Mule deer',
        'Sierra tiger lily',
        'California sister',
      ]),
  },
  {
    id: 'eye',
    nav: 'Train your eye',
    k: 'eye',
    theme: 'A picture quiz with 260 plants and animals of Yosemite.',
    short: 'Name it, find it, and say where it lives.',
    side: eyeSide,
    words: 'quiz identify species flash cards',
    pict: 1,
    tile: b => {
      art(b, 'eye', { pics: ['acornwp'] }, env.D);
      H('span', { class: 't-q' }, b, '?');
    },
  },
  {
    id: 'props',
    nav: 'Carry and show',
    k: 'props',
    theme: 'Twenty-three small demonstrations that make one big idea visible.',
    short: 'What to pack, what to do and what people find out.',
    side: propSide,
    words: 'demonstration activity props hands-on kids',
    pict: 1,
    tile: b => art(b, 'oak', chap('oak'), env.D),
  },
];
