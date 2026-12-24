// Nine days of smoke from the Washburn Fire over the park, from a weather model: down the canyons at night, up to the
// crest by day. The sun stands where it stood at each hour.
import { H, fmt } from '../chart.js';
import { LZ, un } from '../data.js';
import { env, alive, canvas, words, calm, clamp, rng } from '../kit.js';
import { A } from '../tool.js';
import { el } from '../picture.js';
import { T, EX, clear, dress, space, frames, heaven, shift, sway, ease } from './ground.js';

const FIRE = [27.6, 73.4], // where the Washburn Fire burned, km from the northwest corner
  FT = 3.28084,
  SPOTS = [
    ['Wawona', 22.8, 73.3],
    ['Yosemite Valley', 28.5, 51.7],
    ['Tuolumne Meadows', 48.4, 36.1],
  ];
const rad = Math.PI / 180;
// where the sun stands over the park, as a direction in the space of the map. days: since January 1, 2000, noon in Greenwich
function sun(days) {
  const g = (357.529 + 0.98560028 * days) * rad,
    q = 280.459 + 0.98564736 * days,
    L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad,
    e = 23.439 * rad,
    dec = Math.asin(Math.sin(e) * Math.sin(L)),
    ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)),
    side = (280.46061837 + 360.98564736629 * days - 119.55) * rad - ra, // hour angle over the park
    lat = 37.85 * rad,
    up = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(side);
  return new T.Vector3(
    -Math.cos(dec) * Math.sin(side),
    up,
    -(Math.cos(lat) * Math.sin(dec) - Math.sin(lat) * Math.cos(dec) * Math.cos(side)),
  );
}

const LOOK = `uniform sampler2D tNow,tNext;uniform float uMix;
float amount(vec2 uv){return mix(texture2D(tNow,uv).r,texture2D(tNext,uv).r,uMix)*4.25;}// power of ten of micrograms
float thick(float a){return clamp((a-.45)/2.6,0.,1.);}`;
const GROUND = `${LOOK}uniform vec3 uSun,uSunC,uAir,uHaze,uVoid;uniform vec2 uFire;uniform float uBurn;
void main(){if(hidden())discard;vec3 n=normalize(vN);vec2 k=km();
 vec3 see=texture2D(tSee,vUv).rgb,rock=mix(stone(),see*1.25,.62);
 float a=thick(amount(vec2(k.x/62.,k.y/81.)));
 vec3 c=rock*(uAir*(.55+.45*n.y)+uSunC*max(dot(n,uSun),0.)*(1.-.75*a));
 float d=length(k-uFire);c+=rock*vec3(1.,.40,.10)*uBurn*(.55*exp(-d*d/14.)+1.6*exp(-d*d/1.6));
 c*=mix(.55,1.,inPark());c=mix(c,uHaze,a*.62);
 c=mix(c,vec3(1.,.93,.70),border()*.55);c=mix(uVoid,c,middle());
 gl_FragColor=vec4(c,1.);}`;
// a puff of smoke: it lives for some seconds, moves with the wind of its hour and is as strong as the smoke at its place
const PUFF_V = `attribute vec2 corner;attribute vec4 seed;uniform sampler2D tWind,tWind2,tHigh;uniform float uTime,uSize;uniform vec2 uFire;
${LOOK}varying vec2 vC,vT;varying float vA,vF,vU;
void main(){float life=9.,age=fract(uTime/life+seed.w),turn=floor(uTime/life+seed.w);
 vec2 h=fract(sin(vec2(dot(seed.xy+turn,vec2(12.98,78.2)),dot(seed.yx+turn,vec2(39.3,11.1))))*43758.5);
 vec2 k=seed.xy+(h-.5)*1.6;vec2 w=mix(texture2D(tWind,k/vec2(66.,84.)).rg,texture2D(tWind2,k/vec2(66.,84.)).rg,uMix)*25.4-12.7;
 k+=vec2(w.x,-w.y)*(age-.5)*1.5;
 vec2 uv=k/vec2(62.,81.);float a=thick(amount(clamp(uv,.01,.99)));
 float edge=smoothstep(0.,.07,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
 float high=texture2D(tHigh,uv).r;float up=.18+(.35+1.5*a)*pow(seed.z,1.4);
 vec3 p=vec3(k.x-31.,high*${EX.toFixed(2)}+up,k.y-40.5);
 vA=a*(.30+.70*a)*edge*smoothstep(0.,.25,age)*smoothstep(1.,.70,age);vU=up/2.;
 float d=length(k-uFire);vF=exp(-d*d/20.);
 float s=(1.5+1.7*seed.z+1.2*a)*uSize*step(.004,vA);
 float r=6.28*h.x+(age-.5)*.5;vec2 q=mat2(cos(r),-sin(r),sin(r),cos(r))*corner;vC=corner*.5+.5;vT=(clamp(vC,.01,.99)+vec2(step(.5,h.x),step(.5,h.y)))*.5;
 vec4 m=viewMatrix*vec4(p,1.);m.xy+=q*s;m.z+=1.1;gl_Position=projectionMatrix*m;}`;
const PUFF_F = `precision highp float;varying vec2 vC,vT;varying float vA,vF,vU;uniform sampler2D tPuff;uniform vec3 uHaze,uTop;uniform float uBurn;
void main(){float a=texture2D(tPuff,vT).r*vA;if(a<.002)discard;
 vec3 c=mix(uHaze*.80,uTop,clamp(vU+.35*(vC.y-.5),0.,1.));c+=vec3(1.,.42,.12)*vF*uBurn*.55;gl_FragColor=vec4(c,a*.34);}`;

// four soft curls in one picture, two by two, drawn once
function puffs() {
  const n = 128,
    all = new Uint8Array(4 * n * n);
  for (let k = 0; k < 4; k++) {
    const one = puff(n, 41 + k * 977);
    for (let j = 0; j < n; j++) all.set(one.subarray(j * n, (j + 1) * n), ((k >> 1) * n + j) * 2 * n + (k & 1) * n);
  }
  return all;
}
function puff(n, seed) {
  const d = new Uint8Array(n * n),
    r = rng(seed),
    grid = Array.from({ length: 6 }, (_, o) => Array.from({ length: (4 << o) ** 2 }, r));
  const at = (o, x, y) => {
    const m = 4 << o,
      fx = x * m,
      fy = y * m,
      i = Math.floor(fx),
      j = Math.floor(fy),
      s = t => t * t * (3 - 2 * t),
      u = s(fx - i),
      v = s(fy - j),
      g = (a, b) => grid[o][((b % m) * m + (a % m)) % (m * m)];
    return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v;
  };
  for (let j = 0, q = 0; j < n; j++)
    for (let i = 0; i < n; i++, q++) {
      const x = i / n,
        y = j / n,
        far = Math.hypot(x - 0.5, y - 0.5) * 2;
      let f = 0,
        a = 0.5;
      // folded noise makes the round heads and dark creases of smoke
      for (let o = 0; o < 5; o++, a *= 0.55) f += a * (1 - Math.abs(2 * at(o, x, y) - 1));
      const edge = clamp(1 - far, 0, 1);
      d[q] = 255 * clamp((f - 0.62) * 2.9 + edge * 0.5, 0, 1) * Math.min(1, edge * 1.9) ** 1.5;
    }
  return d;
}

const day = (h, o = { month: 'long', day: 'numeric' }) =>
  new Date(Date.UTC(2022, 6, 7, 11) + h * 36e5).toLocaleDateString('en-US', { ...o, timeZone: 'UTC' });
const hour = h => {
  const t = (((11 + h) % 24) + 24) % 24;
  return `${Math.floor(t) % 12 || 12} ${t < 12 ? 'am' : 'pm'}`;
};
// a color for each height of the sun: night, first light, day
const mixed = (up, night, dusk, noon) => {
  const [a, b, k] =
    up < 0.02 ? [night, dusk, clamp((up + 0.2) / 0.22, 0, 1)] : [dusk, noon, clamp((up - 0.02) / 0.4, 0, 1)];
  return a.map((v, i) => v + (b[i] - v) * k);
};

export async function smoke() {
  const open = alive(),
    TR = env.TR,
    S = LZ('smoke'),
    { w, h, n } = S,
    SIZE = w * h,
    LAST = (n - 1) * S.stepHours;
  A.map();
  A.tall(500);
  TR.set({ labels: SPOTS });
  TR.view([30.5, 67, 38, 200, 27]);
  shift(() => [0, -0.05]);
  clear();
  sway(8, 70);
  const [seen, blown] = await Promise.all([un(S.d), un(S.wind.d)]);
  if (!open()) return;
  // each frame is kept as the change from the one before
  for (let i = SIZE; i < seen.length; i++) seen[i] += seen[i - SIZE];
  const slice = i => seen.subarray(i * SIZE, (i + 1) * SIZE);
  // height above the sea for every square kilometer, and the middle of the smoke in every frame
  const high = new Float32Array(SIZE);
  for (let j = 0, q = 0; j < h; j++)
    for (let i = 0; i < w; i++, q++) {
      let s = 0;
      for (const [a, b] of [
        [0.2, 0.2],
        [0.8, 0.2],
        [0.5, 0.5],
        [0.2, 0.8],
        [0.8, 0.8],
      ])
        s += TR.h(i + a, j + b);
      high[q] = s / 5;
    }
  const micro = b => (b ? 10 ** (b / 60) : 0);
  const middle = Array.from({ length: n }, (_, f) => {
    let s = 0,
      m = 0;
    slice(f).forEach((b, q) => {
      const v = micro(b);
      s += v;
      m += v * high[q];
    });
    return s > SIZE * 0.4 ? (m / s) * FT : null;
  });

  // ---------- the scene
  const tex = [0, 1].map(() => {
    const t = new T.DataTexture(new Uint8Array(SIZE), w, h, T.RedFormat);
    t.magFilter = t.minFilter = T.LinearFilter;
    t.unpackAlignment = 1;
    return t;
  });
  const W2 = S.wind.w * S.wind.h,
    winds = [0, 1].map(() => {
      const t = new T.DataTexture(new Uint8Array(W2 * 4), S.wind.w, S.wind.h, T.RGBAFormat);
      t.magFilter = t.minFilter = T.LinearFilter;
      return t;
    });
  const tHigh = new T.DataTexture(
    high.map(v => v / 1000),
    w,
    h,
    T.RedFormat,
    T.FloatType,
  );
  // float textures are not smooth on every machine, so the heights go in as half floats
  tHigh.type = T.HalfFloatType;
  tHigh.image.data = Uint16Array.from(high, v => T.DataUtils.toHalfFloat(v / 1000));
  tHigh.magFilter = tHigh.minFilter = T.LinearFilter;
  tHigh.needsUpdate = true;
  const tPuff = new T.DataTexture(puffs(), 256, 256, T.RedFormat);
  tPuff.magFilter = tPuff.minFilter = T.LinearFilter;
  tPuff.needsUpdate = true;
  A.on(() => [...tex, ...winds, tHigh, tPuff].forEach(t => t.dispose()));
  const v3 = () => ({ value: new T.Vector3() }),
    U = {
      tNow: { value: tex[0] },
      tNext: { value: tex[1] },
      uMix: { value: 0 },
      uSun: v3(),
      uSunC: v3(),
      uAir: v3(),
      uHaze: v3(),
      uTop: v3(),
      uVoid: v3(),
      uFire: { value: new T.Vector2(...FIRE) },
      uBurn: { value: 0 },
      tWind: { value: winds[0] },
      tWind2: { value: winds[1] },
      tHigh: { value: tHigh },
      tPuff: { value: tPuff },
      uTime: { value: 0 },
      uSize: { value: 1 },
    };
  dress(GROUND, U);
  const G = space(),
    sky = heaven([0, 0, 0], [0, 0, 0]);
  G.add(sky.mesh);
  {
    const g = new T.InstancedBufferGeometry(),
      r = rng(20220707),
      seeds = [];
    for (let z = 0.5; z < 81; z += 0.98)
      for (let x = 0.5; x < 62; x += 0.98) seeds.push([x + (r() - 0.5) * 0.9, z + (r() - 0.5) * 0.9, r(), r()]);
    seeds.sort((a, b) => a[3] - b[3]);
    g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(12), 3));
    g.setAttribute('corner', new T.Float32BufferAttribute([-1, -1, 1, -1, 1, 1, -1, 1], 2));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('seed', new T.InstancedBufferAttribute(new Float32Array(seeds.flat()), 4));
    g.instanceCount = seeds.length;
    const m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        vertexShader: PUFF_V,
        fragmentShader: PUFF_F,
        uniforms: U,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    m.frustumCulled = false;
    G.add(m);
    // every second puff, each a little larger. The order in the file is by rows, so they are mixed first
    ease(() => {
      g.instanceCount = Math.round(seeds.length / 2);
      U.uSize.value = 1.35;
    });
  }
  let loaded = -1;
  const load = f => {
    if (f === loaded) return;
    loaded = f;
    [f, Math.min(n - 1, f + 1)].forEach((k, i) => {
      tex[i].image.data.set(slice(k));
      tex[i].needsUpdate = true;
      const o = winds[i].image.data;
      for (let q = 0; q < W2; q++)
        for (let c = 0; c < 2; c++) o[q * 4 + c] = (((blown[(k * W2 + q) * 2 + c] + 128) & 255) / 255) * 255;
      winds[i].needsUpdate = true;
    });
  };
  // smoke at one place, between the frames
  const at = (x, z, t) => {
    const f = Math.min(n - 1, Math.floor(t / S.stepHours)),
      q = clamp(Math.floor(z), 0, h - 1) * w + clamp(Math.floor(x), 0, w - 1),
      k = t / S.stepHours - f;
    return micro(seen[f * SIZE + q] * (1 - k) + seen[Math.min(n - 1, f + 1) * SIZE + q] * k);
  };

  // ---------- the strip: how high the middle of the smoke lies, with the nights darkened
  let now = 12,
    g = null;
  const box = H('div', { class: 'under-map low' }, el.view);
  A.on(() => box.remove());
  const sunAt = t => sun(Date.UTC(2022, 6, 7, 18) / 864e5 + t / 24 - Date.UTC(2000, 0, 1, 12) / 864e5);
  const LOW = 4000,
    TOP = 9600;
  const layout = (W, Hh) => ({ x0: W < 560 ? 20 : 74, x1: W - 20, top: 34, foot: Hh - 26 });
  const nights = [];
  for (let t = 0, from = null; t <= LAST; t += 0.1) {
    const dark = sunAt(t).y < 0;
    if (dark && from == null) from = t;
    if ((!dark || t + 0.1 > LAST) && from != null) {
      nights.push([from, t]);
      from = null;
    }
  }
  const draw = (x, W, Hh) => {
    x.clearRect(0, 0, W, Hh);
    const p = layout(W, Hh),
      X = t => p.x0 + (t / LAST) * (p.x1 - p.x0),
      Y = v => p.foot - ((v - LOW) / (TOP - LOW)) * (p.foot - p.top);
    nights.forEach(([a, b]) => {
      x.fillStyle = 'rgba(70,100,190,.24)';
      x.fillRect(X(a), p.top - 6, X(b) - X(a), p.foot - p.top + 6);
    });
    if (W >= 560)
      [4000, 6000, 8000].forEach(v => {
        x.fillStyle = 'rgba(160,190,195,.16)';
        x.fillRect(p.x0, Y(v), p.x1 - p.x0, 1);
        words(x, fmt(v), p.x0 - 8, Y(v) + 5, { s: 15, w: 500, a: 'right', c: '#a3b5b2' });
      });
    for (const past of [false, true]) {
      x.save();
      x.beginPath();
      x.rect(past ? 0 : X(now), 0, past ? X(now) : W, Hh);
      x.clip();
      x.strokeStyle = past ? '#ffc98a' : 'rgba(255,201,138,.42)';
      x.lineWidth = 2.5;
      x.lineJoin = 'round';
      x.beginPath();
      let pen = false;
      middle.forEach((v, i) => {
        if (v == null) return (pen = false);
        pen ? x.lineTo(X(i * S.stepHours), Y(v)) : x.moveTo(X(i * S.stepHours), Y(v));
        pen = true;
      });
      x.stroke();
      x.restore();
    }
    words(x, W < 560 ? 'Smoke elevation' : 'Average smoke elevation, in feet above sea level', p.x0, 20, {
      s: 15,
      c: '#dfeaf0',
      halo: 'rgba(6,13,16,.7)',
    });
    if (W >= 560)
      words(x, 'Blue: night', p.x1, 20, { s: 15, w: 500, a: 'right', c: '#9db4f0', halo: 'rgba(6,13,16,.7)' });
    for (let d = 1; d < 10; d++) {
      const t = d * 24 + 1;
      if (t > LAST || (W < 560 && d % 2)) continue;
      words(x, day(t, { month: 'short', day: 'numeric' }), X(t), Hh - 7, { s: 15, w: 500, a: 'center', c: '#a3b5b2' });
    }
    x.fillStyle = '#ffd98a';
    x.fillRect(X(now) - 1, p.top - 6, 2, p.foot - p.top + 8);
  };
  g = canvas(box, draw, {
    'aria-label': 'Average smoke elevation over nine days: rising by day and sinking at night',
  });

  // ---------- one moment
  // the model can miss a place by a mile or two, so the headline has words and only the table has numbers
  const said = v => (v < 9 ? 'almost none' : v < 35 ? 'light' : v < 125 ? 'thick' : 'very thick');
  let spot = null;
  const show = t => {
    now = t;
    const f = Math.min(n - 1, Math.floor(t / S.stepHours));
    load(f);
    U.uMix.value = t / S.stepHours - f;
    const s = sunAt(t),
      up = s.y;
    U.uSun.value.copy(s);
    U.uSunC.value.set(...mixed(up, [0, 0, 0], [0.62, 0.3, 0.13], [0.86, 0.82, 0.74]));
    U.uAir.value.set(...mixed(up, [0.1, 0.14, 0.27], [0.27, 0.25, 0.32], [0.33, 0.37, 0.42]));
    U.uHaze.value.set(...mixed(up, [0.13, 0.15, 0.22], [0.5, 0.33, 0.26], [0.62, 0.58, 0.52]));
    U.uTop.value.set(...mixed(up, [0.24, 0.27, 0.37], [0.86, 0.6, 0.43], [0.93, 0.9, 0.85]));
    U.uVoid.value.set(...mixed(up, [0.035, 0.05, 0.085], [0.22, 0.15, 0.13], [0.24, 0.3, 0.33]));
    sky.u.uVoid.value.copy(U.uVoid.value);
    sky.u.uLow.value.set(...mixed(up, [0.055, 0.075, 0.15], [0.42, 0.24, 0.17], [0.36, 0.43, 0.48]));
    sky.u.uHigh.value.set(...mixed(up, [0.015, 0.025, 0.06], [0.1, 0.11, 0.19], [0.13, 0.22, 0.31]));
    U.uBurn.value = t < 3 ? 0 : clamp(1.15 - up * 1.1, 0.35, 1);
    const feet = middle[Math.round(t / S.stepHours)];
    A.read(
      `${hour(t)}, ${day(t)}, 2022`,
      spot
        ? `At your selected spot: ${said(at(...spot, t))} smoke, about ${fmt(Math.round(at(...spot, t)))} micrograms per cubic meter of air.`
        : feet == null
          ? t < 3
            ? 'The air is clear. The fire starts this afternoon.'
            : 'The fire has started near Mariposa Grove, with little smoke spreading yet.'
          : `Smoke: ${said(at(22.8, 73.3, t))} in Wawona, ${said(at(28.5, 51.7, t))} in Yosemite Valley, and ${said(at(48.4, 36.1, t))} in Tuolumne Meadows.`,
    );
    TR.dirty = true;
    g.redraw();
  };
  const set = A.slider({
    min: 0,
    max: LAST,
    step: 0.25,
    v: now,
    label: 'Hour',
    play: 60,
    f: t => `${day(t, { month: 'short', day: 'numeric' })}, ${hour(t)}`,
    on: show,
  });
  A.btn('Night: smoke sinks', () => set(64));
  A.btn('Day: smoke rises', () => set(77));
  A.click(q => {
    spot = [q.x, q.z];
    TR.points([{ x: q.x, z: q.z, c: '#ffd98a', s: 12 }]);
    show(now);
  });
  A.legend([
    { c: '#e9dfd0', l: 'Smoke near the ground' },
    { c: '#ff7a2a', l: 'Washburn Fire' },
    { c: '#ffc98a', l: 'Average smoke elevation' },
  ]);
  A.note(
    'From NOAA’s HRRR weather model, which tracks smoke from fires detected by satellites. This is a model, not a direct measurement, and it estimates smoke near the ground; plume height is illustrated. Select a spot to check its modeled concentration.',
  );
  A.table(
    ['Time', 'Average smoke elevation (feet)', ...SPOTS.map(q => `${q[0]} (micrograms/m³)`)],
    middle.map((v, i) => [
      `${day(i * S.stepHours, { month: 'short', day: 'numeric' })}, ${hour(i * S.stepHours)}`,
      v == null ? null : Math.round(v),
      ...SPOTS.map(q => Math.round(at(q[1], q[2], i * S.stepHours))),
    ]),
  );
  // the puffs drift, also while the hour stands still
  frames(dt => {
    U.uTime.value += dt;
    return !calm();
  });
  const drag = e => {
    const [px] = g.pos(e),
      p = layout(g.W, g.H);
    [...el.ctl.querySelectorAll('.play')].find(b => b.textContent === 'Pause')?.click();
    set(clamp(Math.round(((px - p.x0) / (p.x1 - p.x0)) * LAST * 4) / 4, 0, LAST));
  };
  g.cv.addEventListener('pointerdown', e => {
    g.cv.setPointerCapture(e.pointerId);
    drag(e);
  });
  g.cv.addEventListener('pointermove', e => e.buttons && drag(e));
  // without motion the picture opens on a morning with smoke in every canyon
  if (calm()) set(68);
  else el.ctl.querySelector('.play').click();
}
