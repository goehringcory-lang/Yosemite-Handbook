// Fifty-five years of earthquakes below the park and the country east of it, in a block that can be turned. Height and depth
// have one scale.
import { fmt } from '../chart.js';
import { LZ, un } from '../data.js';
import { env, alive, calm, clamp } from '../kit.js';
import { A } from '../tool.js';
import { T, EX, NOISE, clear, dress, space, frames } from './ground.js';

const DEEP = 46, // km, the bottom of the block
  MILE = 1.609344,
  DAY = 864e5;
// shallow to deep
const RAMP = [
  [0, '#fff3b0'],
  [6, '#ffc24d'],
  [12, '#ff7a4a'],
  [20, '#e8559a'],
  [30, '#9a7bff'],
  [46, '#58b7ff'],
];
const EVENTS = [
  [
    '1980-05-25',
    '1980-05-28',
    'Four earthquakes near magnitude 6 in three days',
    'They struck near Mammoth Lakes in May 1980. Inside the park, the shaking triggered at least 11 rockfalls and slides.',
  ],
  [
    '1983-08-09',
    '1983-08-10',
    'The strongest earthquake inside the park: magnitude 4.0',
    'August 9, 1983, northwest of Tuolumne Meadows and about six miles deep.',
  ],
  ['1990-10-24', '1990-10-25', 'Magnitude 5.8 near Mono Lake', 'October 24, 1990, a few miles outside the park.'],
];
const days = s => Date.parse(s + 'T00:00Z') / DAY;
const dateOf = d =>
  new Date(d * DAY).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

// the land is a sheet of dark glass: more solid from the side than from above
const LAND = `float glass(vec3 at){vec3 v=normalize(cameraPosition-at);return mix(.94,.34,smoothstep(.12,.80,abs(v.y)));}
vec3 lit(vec3 rock,vec3 n){return rock*(.22+.95*clamp(dot(n,normalize(vec3(-.55,.62,-.55))),0.,1.));}`;
const PARK = `${LAND}void main(){if(hidden())discard;vec3 c=lit(stone(),normalize(vN))*mix(.50,.95,inPark());
 c=mix(c,vec3(1.,.93,.70),border()*.95);gl_FragColor=vec4(c,glass(vW));}`;
const REGION_V = `attribute float wet;varying vec3 vN;varying vec3 vW;varying float vB;
void main(){vN=normal;vW=position;vB=wet;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const REGION_F = `precision highp float;varying vec3 vN;varying vec3 vW;varying float vB;${LAND}
void main(){vec2 k=vW.xz+vec2(31.,40.5);if(k.x>.1&&k.x<61.9&&k.y>.1&&k.y<80.9)discard;
 float t=clamp((vW.y/${EX.toFixed(2)}-.6)/3.,0.,1.);vec3 c=lit(mix(vec3(.46,.50,.47),vec3(.92,.92,.90),t),normalize(vN))*.50;
 c=mix(c,vec3(.16,.40,.58),smoothstep(.35,.65,vB));gl_FragColor=vec4(c,glass(vW));}`;
// the far walls of the block, with a line for every ten miles of depth
const WALL_V = `varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const WALL_F = `precision highp float;varying vec3 vW;${NOISE}
void main(){float d=-vW.y/${EX.toFixed(2)};float k=clamp(d/${DEEP.toFixed(1)},0.,1.);
 float f=cloud(vec2(vW.x+vW.z,vW.y*2.2)*.16);vec3 c=mix(vec3(.17,.155,.145),vec3(.055,.065,.085),k)*(.72+.56*f);
 float m=d/${(10 * MILE).toFixed(4)};float line=smoothstep(.022,.006,abs(m-floor(m+.5)))*step(.5,m);
 c+=vec3(.20,.24,.26)*line;gl_FragColor=vec4(c,mix(.96,.35,smoothstep(.72,1.,k)));}`;
const DOT_V = `attribute float at,mag,deep,inside;attribute vec3 tint;uniform float uNow,uPx,uOnly;varying vec3 vC;varying float vA;
void main(){float age=uNow-at;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;
 float fresh=age<0.?0.:exp(-age/110.);float seen=step(0.,age)*mix(1.,inside,uOnly);
 vC=mix(tint,vec3(1.),fresh*.65);vA=seen*mix(.62,1.,fresh)*mix(.75,1.,inside);
 float s=(1.7+1.15*exp2(max(mag,0.)*.62))*(1.+1.5*fresh);gl_PointSize=seen*max(s*uPx*135./-m.z*.62,1.6*uPx);}`;
const DOT_F = `precision highp float;varying vec3 vC;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;
 float k=smoothstep(.62,.30,r)+.40*pow(1.-r,1.6);gl_FragColor=vec4(vC*k*vA,1.);}`;

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const tint = d => {
  let i = 0;
  while (i < RAMP.length - 2 && d > RAMP[i + 1][0]) i++;
  const [a, b] = [hex(RAMP[i][1]), hex(RAMP[i + 1][1])],
    k = clamp((d - RAMP[i][0]) / (RAMP[i + 1][0] - RAMP[i][0]), 0, 1);
  return a.map((v, j) => v + (b[j] - v) * k);
};
// Int16 numbers that are kept with all their low bytes first
const words16 = b => {
  const n = b.length / 2,
    o = new Int16Array(n);
  for (let i = 0; i < n; i++) o[i] = b[i] | (b[n + i] << 8);
  return o;
};

export async function quakes() {
  const open = alive(),
    TR = env.TR,
    Q = LZ('quakes'),
    L = Q.land;
  A.map();
  A.tall(460);
  A.room(430);
  TR.set({ labels: [] });
  clear();
  const far = TR.c.maxPolarAngle;
  TR.c.maxPolarAngle = 1.6;
  A.on(() => (TR.c.maxPolarAngle = far));
  // aim: a point in the block in km from the northwest corner of the map, and its depth
  const fly = ([x, down, z, d, az, el], now) => {
    if (TR.cam.aspect < 1.05) d *= 1.15 / Math.max(0.55, TR.cam.aspect);
    else if (TR.cam.aspect < 2) d *= 1.12;
    const t = new T.Vector3(x - 31, -down * EX, z - 40.5),
      a = (az * Math.PI) / 180,
      e = (el * Math.PI) / 180,
      p = t
        .clone()
        .add(new T.Vector3(Math.cos(e) * Math.sin(a), Math.sin(e), -Math.cos(e) * Math.cos(a)).multiplyScalar(d));
    if (now || TR.reduced) {
      TR.cam.position.copy(p);
      TR.c.target.copy(t);
      TR.fly = null;
    } else TR.fly = { a: TR.cam.position.clone(), b: p, ta: TR.c.target.clone(), tb: t, s: performance.now(), d: 1900 };
    TR.dirty = true;
  };
  const START = [56, 15, 42, 117, 200, 19];
  fly(START, true);
  const [raw, land, wet] = await Promise.all([un(Q.d), un(L.d), un(Q.water)]);
  if (!open()) return;

  // ---------- the earthquakes
  const V = words16(raw),
    n = Q.n,
    col = k => V.subarray(k * n, (k + 1) * n),
    day = new Int32Array(n);
  let sum = 0;
  col(0).forEach((v, i) => (day[i] = sum += v));
  const [X, Y, D, M, IN] = [1, 2, 3, 4, 5].map(col);
  const g = new T.BufferGeometry(),
    put = (name, size, f) => {
      const a = new Float32Array(n * size);
      for (let i = 0; i < n; i++) a.set([].concat(f(i)), i * size);
      g.setAttribute(name, new T.BufferAttribute(a, size));
    };
  put('position', 3, i => [X[i] / 100 - 31, (-D[i] / 10) * EX, Y[i] / 100 - 40.5]);
  put('at', 1, i => day[i]);
  put('mag', 1, i => M[i] / 10);
  put('inside', 1, i => IN[i]);
  put('tint', 3, i => tint(D[i] / 10));
  const uNow = { value: day[n - 1] + 900 },
    uOnly = { value: 0 },
    G = space(),
    dots = new T.Points(
      g,
      new T.ShaderMaterial({
        vertexShader: DOT_V,
        fragmentShader: DOT_F,
        uniforms: { uNow, uOnly, uPx: { value: TR.r.getPixelRatio() } },
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: T.AdditiveBlending,
      }),
    );
  dots.frustumCulled = false;
  dots.renderOrder = 2;

  // ---------- the land over them: the map itself, and coarser ground around it
  dress(PARK, {});
  [TR.park, TR.val].forEach(m => {
    m.material.transparent = true;
    m.renderOrder = 4;
    A.on(() => (m.renderOrder = 0));
  });
  const { w, h } = L,
    e = new Float32Array(w * h),
    step = L.type === 'Int8' ? new Int8Array(land.buffer) : new Int16Array(land.buffer);
  for (let j = 0; j < h; j++) {
    let v = j ? e[(j - 1) * w] / L.step + step[j * w] : step[0];
    e[j * w] = v * L.step;
    for (let i = 1; i < w; i++) e[j * w + i] = (v += step[j * w + i]) * L.step;
  }
  const at = (i, j) => [L.x + (i + 0.5) * L.cell - 31, (e[j * w + i] / 1000) * EX, L.y + (j + 0.5) * L.cell - 40.5];
  {
    const p = [],
      water = [],
      ix = [];
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        p.push(...at(i, j));
        water.push((wet[(j * w + i) >> 3] >> (7 - ((j * w + i) & 7))) & 1);
        if (i && j) {
          const a = j * w + i;
          ix.push(a - w - 1, a - 1, a - w, a - w, a - 1, a);
        }
      }
    const lg = new T.BufferGeometry();
    lg.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    lg.setAttribute('wet', new T.Float32BufferAttribute(water, 1));
    lg.setIndex(ix);
    lg.computeVertexNormals();
    const m = new T.Mesh(
      lg,
      new T.ShaderMaterial({ vertexShader: REGION_V, fragmentShader: REGION_F, transparent: true, side: T.DoubleSide }),
    );
    m.renderOrder = 3;
    G.add(m);
    // four walls and a floor; only the ones on the far side are drawn
    const wall = [],
      wi = [],
      side = list =>
        list.forEach(([i, j], k) => {
          const q = at(i, j),
            v = wall.length / 3;
          wall.push(...q, q[0], -DEEP * EX, q[2]);
          if (k) wi.push(v - 2, v - 1, v, v, v - 1, v + 1);
        });
    const row = k => [...Array(k).keys()];
    side(row(w).map(i => [i, h - 1]));
    side(row(h).map(j => [w - 1, h - 1 - j]));
    side(row(w).map(i => [w - 1 - i, 0]));
    side(row(h).map(j => [0, j]));
    const bg = new T.BufferGeometry();
    bg.setAttribute('position', new T.Float32BufferAttribute(wall, 3));
    bg.setIndex(wi);
    const b = new T.Mesh(
      bg,
      new T.ShaderMaterial({
        vertexShader: WALL_V,
        fragmentShader: WALL_F,
        transparent: true,
        depthWrite: false,
        side: T.BackSide,
      }),
    );
    b.renderOrder = 1;
    G.add(b);
  }
  G.add(dots);

  // ---------- names on the land, and the depth along two edges of the block
  const NAMES = [
    ['Yosemite Valley', 29, 51.4],
    ['Tuolumne Meadows', 48.4, 36.1],
    ['Mono Lake', 74.5, 14.6],
    ['Mammoth Lakes', 82.6, 64.2],
    ['Mariposa', -4.6, 78.6],
    ['Merced Peak', 46.2, 63],
  ];
  const high = (x, z) => {
    const i = clamp(Math.round((x - L.x) / L.cell - 0.5), 0, w - 1),
      j = clamp(Math.round((z - L.y) / L.cell - 0.5), 0, h - 1);
    return e[j * w + i] / 1000;
  };
  TR.label([
    ...NAMES.map(([t]) => [t, 0, 0, 0]),
    ...[10, 20].flatMap(m => [
      [`${m} miles deep`, 0, 0, 0],
      [`${m} miles deep`, 0, 0, 0],
    ]),
  ]);
  TR.labels.forEach((l, i) => {
    const q = NAMES[i];
    if (q) return l.v.set(q[1] - 31, (high(q[1], q[2]) + 0.25) * EX, q[2] - 40.5);
    const k = i - NAMES.length,
      down = [10, 10, 20, 20][k] * MILE;
    // the far corners of the block: northwest and northeast
    l.v.set((k % 2 ? L.x + L.w * L.cell - 9 : L.x + 9) - 31, -down * EX + 0.4, L.y - 40.5);
  });

  // ---------- time
  const first = 1970, // the oldest earthquake in the list; the oldest one inside the park is from 1977
    last = new Date(day[n - 1] * DAY).getUTCFullYear(),
    most = (last - first + 1) * 12 - 1,
    end = i => Date.UTC(first, i + 1, 1) / DAY - 1; // the last day of a month
  const upTo = d => {
    let a = 0,
      b = n;
    while (a < b) {
      const m = (a + b) >> 1;
      day[m] <= d ? (a = m + 1) : (b = m);
    }
    return a;
  };
  const parkBy = new Int32Array(n + 1);
  for (let i = 0; i < n; i++) parkBy[i + 1] = parkBy[i] + IN[i];
  let set = null;
  const show = i => {
    const d = end(i),
      now = i >= most ? d + 900 : d,
      k = upTo(d),
      hot = EVENTS.find(q => days(q[0]) <= d && d - days(q[1]) < 200);
    uNow.value = now;
    if (i >= most)
      A.read(
        'West: deep. East: shallow.',
        `${fmt(n)} earthquakes since ${first}, including ${fmt(parkBy[n])} inside the park.`,
      );
    else if (hot) A.read(hot[2], hot[3]);
    else
      A.read(
        String(first + Math.floor(i / 12)),
        `${fmt(parkBy[k])} ${parkBy[k] === 1 ? 'earthquake' : 'earthquakes'} located inside the park so far, and ${fmt(k - parkBy[k])} in the surrounding area.`,
      );
    TR.dirty = true;
  };
  set = A.slider({
    min: 0,
    max: most,
    v: most,
    label: 'Time',
    play: 60,
    f: i => (i >= most ? 'All years' : String(first + Math.floor(i / 12))),
    on: show,
  });
  A.seg(
    [
      [0, 'All'],
      [1, 'Inside the park only'],
    ],
    0,
    v => {
      uOnly.value = v;
      TR.dirty = true;
    },
  );
  A.btn('From the south', () => fly([54, 17, 40, 122, 180, 6]));
  A.btn('Below Merced Peak', () => {
    fly([46.3, 10, 62, 44, 205, 12]);
    set(most);
    A.read(
      'Three of every four strike beneath one peak',
      'About 75% of earthquakes located inside the park struck within four miles of Merced Peak, most less than 14 miles deep (this project’s count).',
    );
  });
  A.btn('May 1980', () => {
    fly([76, 9, 58, 62, 214, 15]);
    set(Math.round((days('1980-06-20') / 365.25 + 1970 - first) * 12));
  });
  A.btn('Whole block', () => fly(START));
  A.legend(
    RAMP.slice(0, -1).map(([d, c], i) => ({ c, l: i ? `${Math.round(d / MILE)} miles deep` : 'At the surface' })),
  );
  A.note(
    'Located by US Geological Survey and UC Berkeley seismometers. East of the Sierra Nevada crest, only earthquakes of magnitude 2.5 and larger appear; more than 200,000 smaller quakes are omitted. Counts rise after 1980 because networks added more seismometers. Vertical elevation and depth are exaggerated 1.35 times.',
  );
  const strong = [...Array(n).keys()].filter(i => M[i] >= 50 || (IN[i] && M[i] >= 32));
  A.table(
    ['Date', 'Magnitude', 'Depth (miles)', 'Location'],
    strong.map(i => [
      dateOf(day[i]),
      M[i] / 10,
      Math.round((D[i] / 10 / MILE) * 10) / 10,
      IN[i] ? 'Inside the park' : 'Outside the park',
    ]),
    'strongest earthquakes',
  );
  // a slow swing, as long as nobody takes hold of the block
  let free = !calm(),
    t = 0,
    was = 0;
  const hold = () => (free = false),
    up = new T.Vector3(0, 1, 0);
  TR.c.addEventListener('start', hold);
  A.on(() => TR.c.removeEventListener('start', hold));
  frames(dt => {
    if (!free || TR.fly) return false;
    t += dt;
    const now = (22 * Math.PI * Math.sin((t * 2 * Math.PI) / 80)) / 180;
    TR.cam.position
      .sub(TR.c.target)
      .applyAxisAngle(up, now - was)
      .add(TR.c.target);
    was = now;
    return true;
  });
}
