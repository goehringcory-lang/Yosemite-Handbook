// How hot the ground was on one summer morning, measured from space and laid over the 3D map. Hot ground glows.
import { H, tip } from '../chart.js';
import { LZ, img } from '../data.js';
import { env, alive, canvas, words, clamp } from '../kit.js';
import { A } from '../tool.js';
import { el } from '../picture.js';
import { T, clear, dark, dress, shift, sway } from './ground.js';

// degrees Fahrenheit and their color: cold is blue and dark, hot is almost white
const RAMP = [
  [52, [16, 34, 92]],
  [68, [28, 92, 176]],
  [79, [84, 70, 158]],
  [88, [168, 44, 96]],
  [97, [232, 92, 34]],
  [106, [255, 178, 52]],
  [120, [255, 244, 206]],
];
const color = f => {
  let i = 0;
  while (i < RAMP.length - 2 && f > RAMP[i + 1][0]) i++;
  const [a, p] = RAMP[i],
    [b, q] = RAMP[i + 1],
    k = clamp((f - a) / (b - a), 0, 1);
  return p.map((v, j) => v + (q[j] - v) * k);
};
const css = f => `rgb(${color(f).map(Math.round)})`;
const PLACES = [
  ['Tenaya Lake', 40.64, 41.18],
  ['Hetch Hetchy', 16.96, 27.14],
  ['El Capitan Meadow', 25.38, 52.6],
  ['Tiltill Fire', 20.29, 22.99],
  ['Ice below Mount Lyell', 57.2, 51.34],
  ['Wawona Meadow', 23.44, 73.58],
];
const VIEWS = {
  all: [30.5, 48.5, 55, 214, 36],
  burn: [20.2, 24.5, 15, 196, 30],
  valley: [27.5, 51.4, 11, 232, 26],
  crest: [55.5, 50, 16, 300, 26],
};
const GROUND = `uniform sampler2D tHeat,tRamp;uniform float uMin,uTime;uniform vec3 uVoid;
void main(){if(hidden())discard;vec2 k=km();vec3 n=normalize(vN);
 float f=texture2D(tHeat,vec2(k.x/61.92,k.y/81.)).r*127.5+30.;
 float sun=max(dot(n,normalize(vec3(.42,.80,.43))),0.);
 vec3 glow=texture2D(tRamp,vec2(clamp((f-40.)/90.,0.,1.),.5)).rgb;
 float hot=smoothstep(96.,122.,f);
 vec3 c=glow*glow*(.42+.92*sun)+glow*hot*.55;
 vec3 dark=stone()*(.045+.13*sun)*vec3(.62,.80,1.);
 float on=smoothstep(uMin-1.2,uMin+.4,f);
 c=mix(dark,c,on);
 c*=mix(.42,1.,inPark());c=pow(c,vec3(.72));
 c=mix(c,vec3(1.),border()*.75);c=mix(uVoid,c,middle());
 gl_FragColor=vec4(c,1.);}`;

export async function heat() {
  const open = alive(),
    TR = env.TR,
    S = LZ('heat'),
    LOW = 40;
  A.map();
  A.tall(500);
  TR.view(VIEWS.all);
  shift(w => [w > 1000 ? 0.05 : 0, -0.03]);
  clear();
  const p = await img(S.picture);
  if (!open()) return;
  const c = document.createElement('canvas');
  c.width = S.w;
  c.height = S.h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(p, 0, 0);
  const seen = x.getImageData(0, 0, S.w, S.h).data,
    at = (a, b) => {
      const i = Math.floor(a / S.cell),
        j = Math.floor(b / S.cell);
      if (i < 0 || j < 0 || i >= S.w || j >= S.h) return null;
      const v = seen[(j * S.w + i) * 4];
      return v > 3 ? v / 2 + 30 : null;
    };
  const tHeat = new T.CanvasTexture(c);
  tHeat.flipY = false;
  tHeat.generateMipmaps = false;
  tHeat.minFilter = tHeat.magFilter = T.LinearFilter;
  const row = new Uint8Array(256 * 4);
  for (let i = 0; i < 256; i++) row.set([...color(40 + (90 * i) / 255), 255], i * 4);
  const tRamp = new T.DataTexture(row, 256, 1, T.RGBAFormat);
  tRamp.minFilter = tRamp.magFilter = T.LinearFilter;
  tRamp.needsUpdate = true;
  A.on(() => (tHeat.dispose(), tRamp.dispose()));
  const U = {
    tHeat: { value: tHeat },
    tRamp: { value: tRamp },
    uMin: { value: LOW },
    uTime: { value: 0 },
    uVoid: { value: dark() },
  };
  dress(GROUND, U);
  sway(7, 76);
  const known = PLACES.map(([name, a, b]) => [`${name}, ${Math.round(at(a, b))} °F`, a, b, 160, 'hotname']);
  TR.set({ labels: known });

  // the strip: how much of the park's ground had each temperature, in the colors of the map
  let least = LOW,
    g = null;
  const box = H('div', { class: 'under-map low' }, el.view);
  A.on(() => box.remove());
  const A0 = 54,
    A1 = 124,
    cells = S.share.map((s, i) => [S.from + i * S.step, s]).filter(([f]) => f >= A0 && f < A1),
    most = Math.max(...cells.map(q => q[1]));
  const lay = W => ({ x0: W < 560 ? 14 : 24, x1: W - (W < 560 ? 14 : 24) });
  const draw = (x, W, Hh) => {
    x.clearRect(0, 0, W, Hh);
    const { x0, x1 } = lay(W),
      X = f => x0 + ((f - A0) / (A1 - A0)) * (x1 - x0),
      foot = Hh - 25,
      top = 28;
    cells.forEach(([f, s]) => {
      const h = Math.max(1.5, (s / most) * (foot - top));
      x.globalAlpha = f + S.step > least ? 1 : 0.2;
      x.fillStyle = css(f + 1);
      x.beginPath();
      x.roundRect(X(f) + 1, foot - h, X(f + S.step) - X(f) - 2, h, [4, 4, 0, 0]);
      x.fill();
    });
    x.globalAlpha = 1;
    for (let f = 60; f <= 120; f += W < 560 ? 20 : 10)
      words(x, f + ' °F', X(f), Hh - 6, { s: 15, w: 500, a: 'center', c: '#a3b5b2' });
    words(
      x,
      W < 560 ? 'Park ground by temperature' : 'Share of park ground at each temperature',
      x0,
      18,
      { s: 15, c: '#dfeaf0', halo: 'rgba(6,13,16,.7)' },
    );
    if (least > A0) {
      x.fillStyle = '#fff';
      x.fillRect(X(least) - 1, top - 4, 2, foot - top + 4);
    }
  };
  g = canvas(box, draw, {
    'aria-label': 'Share of park ground at each surface temperature, mostly between 76 and 104 °F',
  });
  g.cv.addEventListener('pointermove', e => {
    const { x0, x1 } = lay(g.W),
      f = A0 + ((g.pos(e)[0] - x0) / (x1 - x0)) * (A1 - A0),
      q = cells.find(([a]) => f >= a && f < a + S.step);
    tip(
      e,
      q ? [`${q[0]} to ${q[0] + S.step} °F`, ['of park ground', q[1].toFixed(1) + '%', css(q[0] + 1)]] : null,
    );
  });
  g.cv.addEventListener('pointerleave', () => tip(null));

  const say = () => {
    if (least <= A0)
      return A.read(
        'Bare ground bakes. Trees and water stay cool.',
        'Surface temperature of the ground, not air temperature, at 11:34 am on August 30, 2021.',
      );
    const s = S.over[least - S.from];
    A.read(
      `Hotter than ${least} °F`,
      s < 0.1 ? 'Almost no ground in the park.' : `${s < 3 ? s.toFixed(1) : Math.round(s)}% of the park’s ground.`,
    );
  };
  const set = A.slider({
    min: LOW,
    max: 120,
    v: LOW,
    label: innerWidth < 700 ? 'Hotter than' : 'Show ground hotter than',
    f: v => (v <= A0 ? 'All' : v + ' °F'),
    on: v => {
      least = v;
      U.uMin.value = v <= A0 ? 0 : v;
      TR.dirty = true;
      say();
      g.redraw();
    },
  });
  const go = (name, view, words_) =>
    A.btn(name, () => {
      set(LOW);
      if (words_) A.read(...words_);
      TR.view(view);
    });
  go('Whole park', VIEWS.all);
  go('Recent burn', VIEWS.burn, [
    'The hottest ground: a month-old burn',
    'Ground burned by the Tiltill Fire averaged 100 °F, compared with the park average of 90 °F. Dark, unshaded soil absorbs solar heat.',
  ]);
  go('Yosemite Valley', VIEWS.valley, [
    'El Capitan Meadow, 111 °F. Surrounding forest, 94 °F.',
    'Trees cast shade and release moisture into the air. By late August, meadow grass has dried out.',
  ]);
  go('Lakes and ice', VIEWS.crest, [
    'Ice stays cold all summer',
    'Ice below Mount Lyell measured about 42 °F, combined with the surrounding rock.',
  ]);
  A.note(
    'Measured from 438 miles up by the NASA and US Geological Survey Landsat 8 satellite at about 100-foot resolution and drawn here in 300-foot squares. This project’s calculation is close but not exact because it does not correct for the atmosphere between the ground and the satellite. It captures one morning; the day’s hottest hours came later.',
  );
  A.table(
    ['Place', 'Surface temperature'],
    [...known.map(q => q[0].split(/, (?=\d)/)), ['Park average', Math.round(S.mean) + ' °F']],
    'the numbers',
  );
  A.click(({ x: a, z: b }) => {
    const f = at(a, b);
    if (f == null) return;
    A.read(
      `${Math.round(f)} °F here`,
      `${f > S.mean ? Math.round(f - S.mean) + ' degrees warmer' : Math.round(S.mean - f) + ' degrees cooler'} than the park’s average surface temperature.`,
    );
  });
}
