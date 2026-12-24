// The plants of the park as mapped in the 1930s and in 1997, in the same groups and colors, over the 3D map.
import { H, tip, fmt } from '../chart.js';
import { LZ, img } from '../data.js';
import { env, alive, canvas, words, clamp, calm } from '../kit.js';
import { A } from '../tool.js';
import { el } from '../picture.js';
import { T, clear, dark, dress, whole } from '../gov/ground.js';

// the colors of the groups, in the order of the data
const TONE = [
    '#8fd3a4',
    '#c8b24a',
    '#c98a4b',
    '#e8743b',
    '#2f8f5b',
    '#e5a93d',
    '#a9364f',
    '#5f7fd0',
    '#b78be0',
    '#8d9290',
    '#2c6fa8',
  ],
  SHORT = [
    'Meadow',
    'Oaks',
    'Shrubs',
    'Ponderosa pine',
    'White fir, sugar pine',
    'Jeffrey pine',
    'Red fir',
    'Lodgepole pine',
    'Hemlock, whitebark',
    'Rock',
    'Water',
  ];
// a name inside a sentence; Jeffrey keeps its capital letter
const small = n => (n.startsWith('Jeffrey') ? n : n[0].toLowerCase() + n.slice(1));
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// uLine: where the picture changes from the old map to the new one, in parts of the width of the screen. uPick: one group, or -1
const GROUND = `uniform sampler2D tThen,tNow,tTone;uniform float uLine,uPick,uWide;uniform vec3 uVoid;
float kind(sampler2D t,vec2 p){return floor(texture2D(t,p).r*255./20.+.5);}
vec3 tone(float k){return texture2D(tTone,vec2((k+.5)/16.,.5)).rgb;}
void main(){if(hidden())discard;vec2 k=km();vec3 n=normalize(vN);vec2 p=vec2(k.x/62.01,k.y/81.);
 bool old=gl_FragCoord.x/uWide<uLine;
 // the four nearest squares, mixed, so that the edges are soft
 vec2 s=vec2(689.,900.),q=p*s-.5,f=smoothstep(.25,.75,fract(q)),b=(floor(q)+.5)/s,d=1./s;
 vec3 c=vec3(0.);float on=0.,gone=0.;
 for(int i=0;i<4;i++){vec2 o=vec2(float(i-(i/2)*2),float(i/2));float w=mix(1.-f.x,f.x,o.x)*mix(1.-f.y,f.y,o.y);
  vec2 at=b+o*d;float g=old?kind(tThen,at):kind(tNow,at);
  bool yes=g>.5&&g<11.5;vec3 t=yes?tone(g-1.):vec3(.35);
  float hit=uPick<0.||abs(g-1.-uPick)<.5?1.:0.;on+=w*hit*(yes?1.:0.);c+=w*t;
  // on the new map: where the chosen group grew on the old one and does not now
  if(!old&&uPick>-.5&&hit<.5&&abs(kind(tThen,at)-1.-uPick)<.5)gone+=w;}
 float sun=max(dot(n,normalize(vec3(-.45,.78,-.42))),0.);
 vec3 plain=stone()*vec3(.30,.34,.35);
 if(uPick>-.5)c=tone(uPick);
 c=c*c;vec3 pale=mix(plain,mix(c,vec3(dot(c,vec3(.33))),.25)*.62,.62);
 c=mix(mix(plain,pale,clamp(gone,0.,1.)),c,on*(uPick<0.?.92:1.));
 c*=.34+.92*sun;c*=mix(.35,1.,inPark());c=pow(c,vec3(.62));
 if(inPark()<.5)c=mix(c,vec3(dot(c,vec3(.33))),.8)*.8;
 c=mix(c,vec3(1.),border()*.7);c=mix(uVoid,c,middle());gl_FragColor=vec4(c,1.);}`;

const SLIM = [
  'Meadow',
  'Oaks',
  'Shrubs',
  'Ponderosa',
  'White fir',
  'Jeffrey',
  'Red fir',
  'Lodgepole',
  'Hemlock',
  'Rock',
  'Water',
];
const PLACES = [
  ['Yosemite Valley', 29.4, 50.9],
  ['Tuolumne Meadows', 48.2, 36.6],
  ['Hetch Hetchy', 15.6, 27.9],
  ['Wawona', 23.2, 73.4],
  ['Mariposa Grove', 27.4, 75.8],
];

export async function forest37() {
  const open = alive(),
    TR = env.TR,
    S = LZ('veg37'),
    then = S.acres.map(r => r.reduce((a, b) => a + b, 0)),
    now = S.acres[0].map((_, i) => S.acres.reduce((a, r) => a + r[i], 0));
  A.map();
  A.tall(560);
  A.room(440);
  clear();
  TR.set({ labels: PLACES.map(([n, x, z]) => [n, x, z, 160]) });
  const [a, b] = await Promise.all([img(S.then), img(S.now)]);
  if (!open()) return;
  const read = p => {
      const c = document.createElement('canvas');
      c.width = S.w;
      c.height = S.h;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(p, 0, 0);
      const d = x.getImageData(0, 0, S.w, S.h).data,
        out = new Uint8Array(S.w * S.h);
      for (let i = 0; i < out.length; i++) out[i] = d[i * 4];
      return out;
    },
    grid = [read(a), read(b)],
    texture = g => {
      const t = new T.DataTexture(
        g.map(v => v * 20),
        S.w,
        S.h,
        T.RedFormat,
      );
      t.minFilter = t.magFilter = T.NearestFilter;
      t.unpackAlignment = 1;
      t.needsUpdate = true;
      return t;
    },
    row = new Uint8Array(16 * 4);
  TONE.forEach((c, i) => row.set([...rgb(c), 255], i * 4));
  const tTone = new T.DataTexture(row, 16, 1, T.RGBAFormat);
  tTone.needsUpdate = true;
  const [tThen, tNow] = grid.map(texture);
  A.on(() => [tThen, tNow, tTone].forEach(t => t.dispose()));
  const U = {
    tThen: { value: tThen },
    tNow: { value: tNow },
    tTone: { value: tTone },
    uLine: { value: 1 },
    uPick: { value: 3 },
    uWide: { value: 1 },
    uVoid: { value: dark() },
  };
  dress(GROUND, U);
  const wide = () => {
      U.uWide.value = TR.r.domElement.width;
      TR.dirty = true;
    },
    ro = new ResizeObserver(wide);
  wide();
  ro.observe(TR.host);
  A.on(() => ro.disconnect());

  // the strip below the map: how many acres each group had then and has now
  let pick = 3,
    g = null;
  const box = H('div', { class: 'under-map low ob-bars' }, el.view);
  A.on(() => box.remove());
  const most = Math.max(...then, ...now);
  const order = [3, 4, 5, 6, 7, 8, 1, 2, 0, 9];
  const draw = (x, W, Hh) => {
    x.clearRect(0, 0, W, Hh);
    const slim = W < 760,
      l = slim ? 10 : 24,
      step = (W - l * 2) / order.length,
      foot = Hh - (slim ? 10 : 30);
    order.forEach((k, i) => {
      const w = Math.min(step * 0.34, 34),
        c = l + (i + 0.5) * step;
      x.globalAlpha = pick < 0 || pick === k ? 1 : 0.45;
      [then[k], now[k]].forEach((v, j) => {
        const h = Math.max(2, (v / most) * (foot - 26)),
          p = c + (j ? 2 : -w - 2);
        x.fillStyle = TONE[k];
        x.beginPath();
        x.roundRect(p, foot - h, w, h, [3, 3, 0, 0]);
        if (j) x.fill();
        else {
          x.save();
          x.globalAlpha *= 0.55;
          x.fill();
          x.restore();
        }
      });
      x.globalAlpha = 1;
      if (!slim) {
        const n = step < 118 ? SLIM[k] : SHORT[k];
        words(x, n, c, Hh - 10, { s: 15, w: pick === k ? 700 : 500, a: 'center', c: pick === k ? '#fff' : '#b5c4c2' });
      }
    });
    words(x, slim ? 'Acres: 1930s (pale), 1997' : 'Park acreage: 1930s (pale) and 1997', l, 18, {
      s: 15,
      c: '#dfeaf0',
      halo: 'rgba(6,13,16,.7)',
    });
  };
  g = canvas(box, draw, { 'aria-label': 'Acreage of each vegetation type in the 1930s and in 1997' });
  const PART = {
    3: () => [
      'Ponderosa pine forest shrank by more than a third',
      `From about ${fmt(then[3])} acres to ${fmt(now[3])}. One-fifth shifted to white fir, sugar pine, and Douglas fir forest, as shade-tolerant young firs grow beneath the canopy when fire is absent. One-eighth had become brush and grass by 1997, largely where the major fires of 1990 and 1996 burned.`,
    ],
  };
  const say = () => {
    if (PART[pick]) return A.read(...PART[pick]());
    if (pick < 0)
      return A.read(
        'One park, mapped twice',
        'Left: the 1930s map, drawn by hand on foot. Right: the 1997 map, interpreted from aerial photographs.',
      );
    const best = S.acres[pick]
        .map((v, i) => [v, i])
        .filter(([, i]) => i < 11)
        .sort((p, q) => q[0] - p[0]),
      kept = S.acres[pick][pick] / then[pick],
      other = best.find(([, i]) => i !== pick);
    A.read(
      `${S.names[pick]}: ${fmt(then[pick])} acres in the 1930s, ${fmt(now[pick])} in 1997`,
      `${Math.round(kept * 100)}% of the 1930s area carries the same classification on the 1997 map, while ${Math.round((other[0] / then[pick]) * 100)}% shifted to ${small(S.names[other[1]])}. Differences in mapping methods can account for much of this shift.`,
    );
  };
  const legend = () =>
    A.legend(
      pick < 0
        ? TONE.map((c, i) => ({ c, l: SHORT[i] }))
        : [
            { c: TONE[pick], l: SHORT[pick] },
            { c: `color-mix(in srgb, ${TONE[pick]} 48%, #4a5254)`, l: 'Mapped here in the 1930s, not in 1997' },
          ],
    );
  const choose = k => {
    pick = k;
    U.uPick.value = k;
    TR.dirty = true;
    g.redraw();
    say();
    legend();
  };
  g.cv.style.cursor = 'pointer';
  g.cv.addEventListener('click', e => {
    const W = g.W,
      l = W < 760 ? 10 : 24,
      i = Math.floor((g.pos(e)[0] - l) / ((W - l * 2) / order.length));
    if (order[i] != null) list.value = String(pick === order[i] ? -1 : order[i]);
    choose(+list.value);
  });
  A.wipe('1930s', '1997');
  const line = v => {
    U.uLine.value = v / 100;
    A.wipeAt(v / 100);
    TR.dirty = true;
  };
  let auto = true;
  const set = A.slider({
    min: 0,
    max: 100,
    v: 100,
    label: innerWidth < 1000 ? '1930s left, 1997 right' : 'Slide to compare: 1930s left, 1997 right',
    step: 0.5,
    on: line,
  });
  const list = A.select(
    'Show',
    [[-1, 'All vegetation'], ...S.names.map((n, i) => [i, n]).filter(([i]) => i < 10)],
    pick,
    v => choose(+v),
  );
  say();
  whole(236, 30, 48, 5, box);
  legend();
  A.note(
    '1930s map: US Forest Service field crews from 1932 to 1936, led by A. E. Wieslander. 1997 map: National Park Service vegetation map from 1997 aerial photographs. This project grouped both maps into the same eleven categories. Because the 1930s crews mapped broader patches, small differences carry little weight. The decline in ponderosa pine matches Sierra Nevada tree surveys showing more small trees and fewer large ones.',
  );
  A.table(
    ['Vegetation type', '1930s acres', '1997 acres', 'Same classification on both maps'],
    S.names.map((n, i) => [n, then[i], now[i], Math.round((S.acres[i][i] / then[i]) * 100) + '%']),
  );
  const over = e => {
    const p = TR.pick(e);
    if (!p) return tip(null);
    const i = Math.floor(p.x / S.cell),
      j = Math.floor(p.z / S.cell),
      [o, n] = i >= 0 && j >= 0 && i < S.w && j < S.h ? grid.map(q => q[j * S.w + i]) : [0, 0];
    const name = k => (k > 11 ? 'planted or young trees, or buildings' : small(S.names[k - 1]));
    tip(
      e,
      o && n
        ? [
            ['1930s:', name(o), TONE[o - 1]],
            ['1997:', name(n), TONE[n - 1]],
          ]
        : null,
    );
  };
  TR.host.addEventListener('pointermove', over);
  const out = () => tip(null);
  TR.host.addEventListener('pointerleave', out);
  const stop = () => (auto = false),
    ctl = document.querySelector('#ctl'),
    hands = ['pointerdown', 'keydown', 'input'];
  hands.forEach(n => ctl.addEventListener(n, stop));
  A.on(() => {
    TR.host.removeEventListener('pointermove', over);
    TR.host.removeEventListener('pointerleave', out);
    hands.forEach(n => ctl.removeEventListener(n, stop));
  });
  // the new map comes in from the right once
  if (calm()) return set(38);
  const t0 = performance.now(),
    go = now => {
      if (!open() || !auto) return;
      const k = clamp((now - t0 - 1600) / 6000, 0, 1);
      set(100 - 100 * k * k * (3 - 2 * k));
      if (k < 1) requestAnimationFrame(go);
    };
  requestAnimationFrame(go);
}
