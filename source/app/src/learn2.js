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
  return n ? [n < c.s.length ? `${n} of ${c.s.length} interactive views seen` : 'Explored', 'some'] : ['Not opened yet', ''];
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
      btn(g, k ? 'Open again' : 'Open topic', () => A.go(id), !k);
      btn(
        g,
        k === 'told' ? 'Practice again' : 'Practice telling it',
        () => A.go(`paths.${pathId}.${id}`),
        k === 'some',
      );
    });
  }, 'pathp');
  const n = P.ch.filter(i => T.has(i)).length;
  A.note(n ? `You can tell ${n} of these ${P.ch.length} stories.` : 'Your progress is saved only on this device.');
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
  H('h2', {}, p, 'How to use a learning path');
  para(
    p,
    'Open a topic and explore its interactive features. Then step away from the screen and tell the story aloud to a friend, a coworker, or a tree. Return here to check yourself.',
  );
  para(p, 'You know a story when you can tell it in two minutes without notes and explain how we know.');
}
// tell it out loud, then compare with the guide
function practice(id) {
  const c = chap(id),
    P = PATHS.find(p => p.id === pathId),
    soft = c.sure.filter(s => !/^(Strong|High)/.test(s[0]));
  const W = [
    ['I opened with a hook stronger than my name', c.tell.hook],
    ['I included one accurate number', `${c.s[0].b[0]} ${c.s[0].b[1]}.`],
    ['I explained how we know', c.know],
    ['I was transparent about what remains uncertain', (soft[0] || c.sure[0])[1]],
    ['I closed with a question or an invitation to look closer', c.tell.door],
  ];
  A.pane(h => {
    const v = H('div', { class: 'v' }, h);
    pic(v, id, 'full');
    const t = H('div', { class: 't' }, h);
    H('h3', {}, t, 'Practice aloud: ' + c.nav);
    para(
      t,
      'You have two minutes and no notes. When you finish, check off each element you covered and compare your version with this guide.',
    );
    const cl = H('div', { class: 'clock' }, t),
      bar = H('i', {}, cl),
      out = H('b', {}, cl, '2:00');
    let iv = 0;
    const go = btn(
      t,
      'Start two-minute timer',
      b => {
        if (iv) {
          clearInterval(iv);
          iv = 0;
          b.textContent = 'Start again';
          return;
        }
        let s = 120;
        const end = Date.now() + 12e4;
        b.textContent = 'Finished';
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
        'I can tell this story',
        () => {
          const T = told();
          T.add(id);
          save('yg-told', [...T]);
          A.go('paths.' + pathId);
        },
        true,
      );
    ok.disabled = true;
    btn(g, 'Back to learning path', () => A.go('paths.' + pathId));
    btn(g, 'Open topic page', () => A.go(id));
  }, 'duo');
  A.note('Nothing is recorded. This timer runs locally in your browser.');
}

// ---------- species of the month
const GROUPS = [
  ['all', 'All groups'],
  ['f', 'Wildflowers'],
  ['t', 'Trees'],
  ['s', 'Shrubs'],
  ['b', 'Birds'],
  ['m', 'Mammals'],
  ['i', 'Insects'],
  ['h', 'Reptiles and amphibians'],
  ['u', 'Fungi and lichens'],
  ['n', 'Ferns'],
  ['w', 'Trout'],
];
const PLACE = [
  ['any', 'Any elevation', [0, 9]],
  ['foot', 'El Portal and Hetch Hetchy, below 4,000 feet', [0, 1]],
  ['valley', 'Yosemite Valley and Wawona, about 4,000 feet', [1, 2]],
  ['mid', 'Crane Flat and giant sequoia groves, about 6,000 feet', [3, 4]],
  ['fir', 'Glacier Point and Badger Pass, about 7,500 feet', [4, 5]],
  ['meadow', 'Tuolumne Meadows, about 8,600 feet', [6, 7]],
  ['top', 'High passes and summits, above 10,000 feet', [8, 9]],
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
      `${MONTH[nowS.m]}, ${PLACE.find(p => p[0] === nowS.h)[1].replace(/^Any elevation$/, 'at any elevation')}`,
    );
    if (!R.length)
      para(
        host,
        'Too few observations exist for this elevation and month. Try another month or elevation band.',
        'ps',
      );
    const w = H('div', { class: 'spw' }, host);
    R.forEach(({ s, pk }) => {
      const t = H('button', { type: 'button' }, w);
      H('img', { src: s.p, alt: '', loading: 'lazy' }, t);
      H('strong', {}, t, s.n);
      if (pk > 0.85 && 'fuibsnh'.includes(s.g)) H('small', {}, t, 'Peak season');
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
    'Ranked by how often observers photograph each species compared with all other species photographed in that month and elevation band. “Peak season” marks species near their busiest month; it does not measure population size.',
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
    H('h4', {}, t, s.e ? 'When and at what elevations observers find it' : 'When observers find it');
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
            'aria-label': `${s.n}: observations by month and elevation`,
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
            q == null ? 'Too few total observations to estimate' : `${z[i]} of ${fmt(all[i])} records are this species`,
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
        ? `Darker shading indicates a larger share of all observations photographed in that month and elevation band. Based on ${fmt(s.c)} records, half above ${fmt(s.e[1])} feet.`
        : `Based on ${fmt(s.c)} records. Exact locations are obscured to protect this species, so elevation is not shown.`,
      'dim',
    );
    const g = H('div', { class: 'tr-b' }, t);
    btn(g, 'Back to species list', () => A.go('now'), true);
    if (key) btn(g, 'Open full topic page', () => A.go(key.id));
    btn(g, 'Quiz yourself on this group', () => {
      eye.g = s.g;
      A.go('eye');
    });
  }, 'duo');
  A.note(
    'Photographs are contributed by community observers on iNaturalist. Dashed cells indicate months and elevations with too few observations.',
  );
}
function nowSide(p) {
  para(
    p,
    'Before leading a walk, select the month and elevation, and review the first dozen species. Visitors are most likely to spot and ask about them.',
  );
  H('h3', {}, p, 'What this tool shows');
  para(p, 'Which plants and animals observers most frequently record, by month and elevation, drawn from 79,880 records.');
  H('h3', {}, p, 'What it does not show');
  para(
    p,
    'Population size or long-term trends. Observers most often photograph conspicuous, slow-moving species near roads and trails.',
  );
  para(p, 'Owls, hawks, falcons, and other sensitive species are omitted to protect them.', 'dim');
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
  ['Foothills, below 4,000 feet', 0, 4000],
  ['Yosemite Valley and Wawona, 4,000 to 6,000 feet', 4000, 6000],
  ['Fir forests, 6,000 to 8,000 feet', 6000, 8000],
  ['Tuolumne Meadows and above, over 8,000 feet', 8000, 2e4],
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
        `Half of its records occur above ${fmt(s.e[1])} feet, and most fall between ${fmt(s.e[0])} and ${fmt(s.e[2])} feet.`,
        'dim',
      );
    btn(b, 'View species profile', () => A.go('now.' + s.id));
  };
  const Q = pick.map(s => {
    const w = near(s, 3),
      im = { u: s.p, alt: 'A photograph to identify', cap: `Photo: ${s.by}, iNaturalist` };
    if (eye.mode === 'find' && w.length === 3)
      return {
        k: s.n,
        t: 'Which photograph shows this species?',
        o: [s, ...w].map(q => ({ u: q.p, alt: q.n })),
        a: 0,
        r: after(s),
      };
    if (eye.mode === 'where') {
      const z = ZONES.findIndex(q => s.e[1] < q[2]);
      return {
        k: s.n,
        pic: { ...im, alt: s.n },
        t: 'At which elevation would you look for it?',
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
        yes: 'Correct.',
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
          H('h3', {}, m, x.length ? 'These species will return in future rounds' : 'All correct. Now look for them on the trail.');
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
    'Photographs: iNaturalist, under open licenses. Field identification is harder than photos; practice on the trail.',
  );
};
function eyeSide(p) {
  para(p, 'Practice identifying the plants and animals visitors ask about most, ten at a time. Species you miss return in future rounds.');
  H('h2', {}, p, 'Your progress');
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
    'The dark bar counts species identified correctly twice. The pale bar counts those identified correctly once.',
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
      H('h4', {}, t, 'What to pack');
      const u = H('ul', {}, t);
      o.need.forEach(n => H('li', {}, u, n));
      H('h4', {}, t, 'Steps');
      para(t, o.do);
      H('h4', {}, t, 'What visitors discover');
      para(t, o.sees);
      if (o.care) {
        H('h4', {}, t, 'Take care');
        para(t, o.care);
      }
      const g = H('div', { class: 'tr-b' }, t);
      btn(
        g,
        pack().has(o.id) ? 'Remove from pack' : 'Add to pack',
        b => {
          flip(o.id);
          b.textContent = pack().has(o.id) ? 'Remove from pack' : 'Add to pack';
        },
        true,
      );
      btn(g, 'Related topic: ' + chap(o.ch).nav, () => A.go(o.ch));
      btn(g, 'All demonstrations', () => A.go('props'));
    }, 'duo');
    return;
  }
  A.pane(h => {
    H('h2', { class: 'pt' }, h, 'Small props that bring big ideas to life');
    const w = H('div', { class: 'prw' }, h),
      P = pack();
    PROPS.forEach(q => {
      const b = H('button', { type: 'button', class: P.has(q.id) ? 'in' : '' }, w);
      pic(b, q.ch);
      H('strong', {}, b, q.t);
      H('span', {}, b, `${q.min} minutes. ${q.need.slice(0, 2).join(', ')}${q.need.length > 2 ? ', and more' : ''}`);
      b.addEventListener('click', () => A.go('props.' + q.id));
    });
  }, 'propp');
  A.note('We checked the calculations, not the physical props. Test each demonstration before using it with visitors.');
};
let propPanel = () => {};
function propSide(p) {
  para(
    p,
    'Visitors remember what they experience firsthand. Each demonstration fits in a daypack and turns an abstract concept into something visitors can hold, hear, or see.',
  );
  const w = H('div', {}, p);
  propPanel = () => {
    const L = PROPS.filter(q => saved('yg-pack', []).includes(q.id));
    w.textContent = '';
    H('h2', {}, w, L.length ? 'In your pack' : 'Your pack is empty');
    if (!L.length) {
      para(w, 'Open any demonstration and add it to your pack. The handbook builds your packing list automatically.');
      return;
    }
    L.forEach(q => {
      H('h3', {}, w, q.t);
      para(w, q.need.join(', '));
    });
    btn(
      w,
      'Print packing list and steps',
      () =>
        A.print(f => {
          para(f, 'In your pack', 'ck');
          H('h1', {}, f, 'Hands-on demonstrations');
          L.forEach(q => {
            const d = H('div', { class: 'it' }, f);
            H('h2', {}, d, `${q.t} (${q.min} minutes)`);
            para(d, 'Pack: ' + q.need.map((x, i) => (i ? x[0].toLowerCase() + x.slice(1) : x)).join(', ') + '.');
            para(d, 'Steps: ' + q.do);
            para(d, 'What visitors discover: ' + q.sees);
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
    theme: 'Choose a learning path suited to your role and season, then practice each story until you can interpret it without notes.',
    short: 'Eight guided routes through the handbook with two-minute storytelling practice.',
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
    theme: 'Select a month and elevation to see which plants and animals observers encounter across Yosemite.',
    short: '260 plants and animals, sorted by month and elevation.',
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
    theme: 'Sharpen your field identification skills with a photo quiz covering 260 Yosemite plants and animals.',
    short: 'Identify species by photo, find matches, and learn their elevation zones.',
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
    theme: 'Twenty-three portable, hands-on demonstrations that make Yosemite’s stories tangible for visitors.',
    short: 'What to pack, how to run each activity, and what visitors discover.',
    side: propSide,
    words: 'demonstration activity props hands-on kids',
    pict: 1,
    tile: b => art(b, 'oak', chap('oak'), env.D),
  },
];
