// Two lightning storms over the park, flash by flash, as a weather satellite saw them, and the fires found after them.
import { H, fmt } from '../chart.js';
import { LZ } from '../data.js';
import { env, canvas, words, calm, clamp, rng } from '../kit.js';
import { A } from '../tool.js';
import { el } from '../picture.js';
import { T, dress, space, frames, heaven, sway, NOISE } from './ground.js';

const LIGHTS = 6, // bolts that can be seen at one time
  ROOF = 6.2, // how high above the ground a bolt starts, in km as drawn
  AFTER = 90; // steps at the end of the slider for the fires
const FIRE = '#ff8a3d',
  INSIDE = '#dfe9ff',
  AROUND = '#6f86b5';
const STORMS = [
  {
    sky: 0.36,
    day: 'August 12, 2026',
    tone: [0.45, 0.58, 0.95],
    low: [0.085, 0.125, 0.22],
    high: [0.02, 0.035, 0.075],
  },
  { sky: 0.62, day: 'July 30, 2021', tone: [0.62, 0.69, 0.8], low: [0.3, 0.34, 0.38], high: [0.12, 0.15, 0.19] },
];

// the ground at night: a little light from the northwest, and the light of every bolt
const GROUND = `uniform float uSky;uniform vec3 uTone,uFog;uniform vec4 uBolt[${LIGHTS}];
void main(){if(hidden())discard;vec3 n=normalize(vN);float l=clamp(dot(n,normalize(vec3(-.55,.62,-.55))),0.,1.);
 vec3 rock=stone(),c=rock*uTone*uSky*(.22+1.05*l);
 for(int i=0;i<${LIGHTS};i++){vec3 d=uBolt[i].xyz-vW;float r=dot(d,d);
  c+=rock*vec3(.62,.74,1.)*max(dot(n,d/sqrt(r)),0.)*uBolt[i].w/(1.+r*.036);}
 c*=mix(.48,1.,inPark());c=mix(c,vec3(1.,.93,.70)*(.34+.5*uSky),border()*.75);c=mix(uFog,c,middle());
 gl_FragColor=vec4(c,1.);}`;
// a bolt is a ribbon that always faces the reader
const BOLT_V = `attribute vec3 along;attribute float side,wide;uniform vec2 uRes;varying float vS;
void main(){mat4 m=projectionMatrix*modelViewMatrix;vec4 a=m*vec4(position,1.),b=m*vec4(position+along,1.);
 vec2 d=normalize((b.xy/b.w-a.xy/a.w)*uRes+vec2(1e-5));a.xy+=vec2(-d.y,d.x)*side*wide/uRes*2.*a.w;vS=side;gl_Position=a;}`;
const BOLT_F = `precision highp float;uniform float uA;varying float vS;
void main(){float r=abs(vS);gl_FragColor=vec4((vec3(1.)*smoothstep(.30,.08,r)+vec3(.42,.58,1.)*pow(1.-r,2.6)*.6)*uA,1.);}`;
// the cloud above it, seen only while it is lit
const CLOUD_V = `varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const CLOUD_F = `precision highp float;varying vec2 vUv;varying vec3 vW;uniform float uA;${NOISE}
void main(){float r=length(vUv-.5)*2.;float f=cloud(vW.xz*.42);float q=smoothstep(1.,.05,r)*smoothstep(.26,.70,f);
 gl_FragColor=vec4(vec3(.50,.62,.95)*q*uA,1.);}`;
// where each flash was: bright when it happens, then a faint light that stays
const MARK_V = `attribute float at,inside;uniform float uNow,uPx;varying float vA,vI;
void main(){float age=uNow-at;vI=inside;vA=age<0.?0.:mix(.40,1.,exp(-age/14.));vec4 m=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*m;gl_Position.z-=.0015*gl_Position.w;gl_PointSize=age<0.?0.:(mix(9.,17.,inside)+22.*exp(-age/9.))*uPx;}`;
const MARK_F = `precision highp float;varying float vA,vI;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;
 float k=smoothstep(.42,.12,r)+.55*pow(1.-r,2.2);gl_FragColor=vec4(mix(vec3(.38,.48,.76)*.7,vec3(.86,.92,1.),vI)*k*vA,1.);}`;
const EMBER_V = `attribute float big;uniform float uPx,uA;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;
 gl_Position.z-=.0015*gl_Position.w;gl_PointSize=big*uPx*uA;}`;
const EMBER_F = `precision highp float;uniform float uA;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;
 gl_FragColor=vec4(vec3(1.,.42,.10)*pow(1.-r,2.)*uA*.9,1.);}`;

const glow = (v, f, uniforms) =>
  new T.ShaderMaterial({
    vertexShader: v,
    fragmentShader: f,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
  });

// one bolt: a jagged line from the cloud to the ground with a few arms, always the same for the same flash
const MAX = 120;
function jag(from, to, rough, n, r) {
  let P = [from, to];
  for (let k = 0; k < n; k++) {
    const Q = [P[0]];
    for (let i = 1; i < P.length; i++) {
      const m = P[i - 1].clone().lerp(P[i], 0.5);
      m.x += (r() - 0.5) * rough;
      m.z += (r() - 0.5) * rough;
      m.y += (r() - 0.5) * rough * 0.4;
      Q.push(m, P[i]);
    }
    P = Q;
    rough *= 0.54;
  }
  return P;
}
function boltMesh(uRes) {
  const g = new T.BufferGeometry(),
    n = MAX * 2;
  for (const [k, w] of [
    ['position', 3],
    ['along', 3],
    ['side', 1],
    ['wide', 1],
  ])
    g.setAttribute(k, new T.BufferAttribute(new Float32Array(n * w), w).setUsage(T.DynamicDrawUsage));
  g.setIndex(new T.BufferAttribute(new Uint16Array(MAX * 6), 1).setUsage(T.DynamicDrawUsage));
  const m = new T.Mesh(g, glow(BOLT_V, BOLT_F, { uRes, uA: { value: 0 } }));
  m.frustumCulled = false;
  m.visible = false;
  return m;
}
function shapeBolt(mesh, foot, seed) {
  const r = rng(seed * 7919 + 13);
  for (let i = 0; i < 4; i++) r();
  const top = foot.clone().add(new T.Vector3((r() - 0.5) * 2.4, ROOF, (r() - 0.5) * 2.4)),
    main = jag(top, foot, 1.5, 5, r),
    lines = [[main, 11]];
  for (let k = 0; k < 4; k++) {
    const i = 4 + Math.floor(r() * 18),
      a = main[i],
      far = 0.8 + r() * 1.7,
      turn = r() * 6.28;
    lines.push([
      jag(
        a,
        a.clone().add(new T.Vector3(Math.cos(turn) * far, -far * (0.5 + r() * 0.6), Math.sin(turn) * far)),
        far * 0.42,
        3,
        r,
      ),
      5,
    ]);
  }
  const g = mesh.geometry,
    { position, along, side, wide } = g.attributes,
    ix = g.index;
  let v = 0,
    q = 0;
  for (const [P, w] of lines)
    P.forEach((p, i) => {
      const d = P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]);
      for (const s of [-1, 1]) {
        position.setXYZ(v, p.x, p.y, p.z);
        along.setXYZ(v, d.x, d.y, d.z);
        side.setX(v, s);
        wide.setX(v++, w * (w > 6 ? 1 : 1 - (0.75 * i) / P.length));
      }
      if (i) [v - 4, v - 3, v - 2, v - 2, v - 3, v - 1].forEach(k => ix.setX(q++, k));
    });
  g.setDrawRange(0, q);
  [position, along, side, wide, ix].forEach(a => (a.needsUpdate = true));
}

const dateOf = s =>
  new Date(s + 'T00:00Z').toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
const clock = m => {
  const h = Math.floor(m / 60) % 24;
  return `${h % 12 || 12}:${String(Math.floor(m % 60)).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};

export function storm() {
  const TR = env.TR,
    all = LZ('storms').storms.map((s, i) => ({
      ...s,
      ...STORMS[i],
      from: +s.start.slice(11, 13) * 60 + +s.start.slice(14, 16),
    }));
  let S = null,
    now = 0;

  A.map();
  A.tall(500);
  TR.set({
    labels: [
      ['Yosemite Valley', 28.5, 51.7],
      ['Tuolumne Meadows', 48.4, 36.1],
      ['Hetch Hetchy', 17, 27.7],
      ['Wawona', 22.8, 73.3],
    ],
  });
  TR.view([26, 54, 34, 230, 16]);
  sway();
  const uSky = { value: 0.1 },
    uTone = { value: new T.Vector3() },
    uBolt = { value: Array.from({ length: LIGHTS }, () => new T.Vector4(0, 99, 0, 0)) },
    uRes = TR.U.uRes,
    uPx = { value: TR.r.getPixelRatio() },
    uNow = { value: 0 },
    uFire = { value: 0 };
  dress(GROUND, { uSky, uTone, uBolt, uFog: TR.U.uFog });
  const G = space(),
    sky = heaven([0, 0, 0], [0, 0, 0]),
    bolts = Array.from({ length: LIGHTS }, () => {
      const mesh = boltMesh(uRes),
        cloud = new T.Mesh(new T.PlaneGeometry(19, 19), glow(CLOUD_V, CLOUD_F, { uA: { value: 0 } }));
      cloud.rotation.x = -Math.PI / 2;
      cloud.visible = false;
      G.add(mesh, cloud);
      return { mesh, cloud, age: 9, flash: -1 };
    });
  G.add(sky.mesh);
  let marks = null,
    embers = null;

  const box = H('div', { class: 'under-map low' }, el.view);
  A.on(() => box.remove());

  // ---------- one of the two storms
  const count = i => S.inside[clamp(i, 0, S.inside.length - 1)];
  const open = i => {
    S = all[i];
    const f = S.flashes;
    S.last = f.at(-1)[0];
    S.end = S.last + 15;
    // how many flashes had struck the park by each step
    if (!S.inside) {
      S.inside = [];
      let n = 0,
        k = 0;
      for (let s = 0; s <= S.end; s++) {
        while (k < f.length && f[k][0] <= s) n += f[k++][3];
        S.inside.push(n);
      }
      const park = f.filter(q => q[3]);
      S.first = park[0][0];
      S.close = park.at(-1)[0];
    }
    uSky.value = S.sky;
    uTone.value.set(...S.tone);
    sky.u.uLow.value.set(...S.low);
    sky.u.uHigh.value.set(...S.high);
    [marks, embers].forEach(m => {
      if (!m) return;
      G.remove(m);
      m.geometry.dispose();
      m.material.dispose();
    });
    const near = f.filter(q => q[1] > 0 && q[1] < 6180 && q[2] > 0 && q[2] < 8080);
    S.near = near;
    const g = new T.BufferGeometry().setFromPoints(near.map(q => TR.P(q[1] / 100, q[2] / 100, 25)));
    g.setAttribute(
      'at',
      new T.Float32BufferAttribute(
        near.map(q => q[0]),
        1,
      ),
    );
    g.setAttribute(
      'inside',
      new T.Float32BufferAttribute(
        near.map(q => q[3]),
        1,
      ),
    );
    marks = new T.Points(g, glow(MARK_V, MARK_F, { uNow, uPx }));
    const e = new T.BufferGeometry().setFromPoints(S.fires.map(q => TR.P(q[1] / 100, q[2] / 100, 40)));
    e.setAttribute(
      'big',
      new T.Float32BufferAttribute(
        S.fires.map(q => (q[4] > 100 ? 110 : 56)),
        1,
      ),
    );
    embers = new T.Points(e, glow(EMBER_V, EMBER_F, { uPx, uA: uFire }));
    marks.frustumCulled = embers.frustumCulled = false;
    G.add(marks, embers);
    bolts.forEach(b => ((b.age = 9), (b.flash = -1)));
  };
  const strike = (q, i) => {
    const b = bolts.reduce((a, c) => (c.age > a.age ? c : a));
    if (b.age < 1) return;
    const foot = TR.P(q[1] / 100, q[2] / 100, 0);
    b.age = 0;
    b.flash = i;
    shapeBolt(b.mesh, foot, i + 1);
    b.cloud.position.copy(foot).y += ROOF;
    uBolt.value[bolts.indexOf(b)].set(foot.x, foot.y + 3.4, foot.z, 0);
  };

  // ---------- the strip under the map: flashes for every ten minutes
  let g = null;
  // the hours end at xe. The fires found afterward stand to the right of it, and need 90 points on a phone too
  const layout = (W, Hh) => {
    const x0 = 20,
      x1 = W - 20,
      xe = x1 - Math.max(90, ((x1 - x0) * AFTER) / (S.end + AFTER));
    return {
      top: 34,
      foot: Hh - 26,
      x0,
      x1,
      xe,
      X: s => (s <= S.end ? x0 + (s / S.end) * (xe - x0) : xe + ((s - S.end) / AFTER) * (x1 - xe)),
      stepAt: px => (px <= xe ? ((px - x0) / (xe - x0)) * S.end : S.end + ((px - xe) / (x1 - xe)) * AFTER),
    };
  };
  const draw = (x, W, Hh) => {
    if (!S) return;
    x.clearRect(0, 0, W, Hh);
    const p = layout(W, Hh),
      { X } = p,
      N = 30,
      bars = [];
    for (const q of S.flashes) {
      const b = (bars[Math.floor(q[0] / N)] ||= [0, 0]);
      b[q[3]]++;
    }
    const high = Math.max(...bars.filter(Boolean).map(b => b[0] + b[1])),
      up = v => (v / high) * (p.foot - p.top - 4),
      w = X(N) - X(0);
    bars.forEach((b, i) => {
      if (!b) return;
      const past = i * N <= now;
      x.globalAlpha = past ? 1 : 0.38;
      x.fillStyle = INSIDE;
      x.fillRect(X(i * N) + 1, p.foot - up(b[1]), w - 2, up(b[1]));
      x.fillStyle = AROUND;
      x.fillRect(X(i * N) + 1, p.foot - up(b[0] + b[1]), w - 2, up(b[0]) - (b[1] ? 1 : 0));
    });
    x.globalAlpha = 1;
    x.fillStyle = 'rgba(160,190,195,.35)';
    x.fillRect(p.x0, p.foot, p.x1 - p.x0, 1);
    words(x, 'Flashes per ten minutes', p.x0, 22, { s: 15, c: '#dfeaf0' });
    const small = W < 560;
    x.font = "600 15px 'Source Sans 3',sans-serif";
    const free = p.x1 - x.measureText('Fires reported').width - 34;
    for (let h = 0; h * 180 < S.end; h++) {
      if ((small && h % 2) || X(h * 180) > free) continue;
      words(x, clock(S.from + h * 60).replace(':00', ''), Math.max(p.x0, X(h * 180)), Hh - 7, {
        s: 15,
        w: 500,
        a: h ? 'center' : 'left',
        c: '#a3b5b2',
      });
    }
    words(x, 'Fires reported', p.x1, Hh - 7, { s: 15, w: 600, a: 'right', c: '#ffb27a' });
    S.fires.forEach((q, i) => {
      x.fillStyle = now > S.end ? FIRE : 'rgba(255,138,61,.4)';
      x.beginPath();
      x.arc(p.x1 - 6 - (i % 6) * 13, p.foot - 10 - Math.floor(i / 6) * 13, 4.2, 0, 7);
      x.fill();
    });
    x.fillStyle = 'rgba(160,190,195,.18)';
    x.fillRect(p.xe, p.top, 1, p.foot - p.top);
    x.fillStyle = '#ffd98a';
    x.fillRect(X(now) - 1, p.top - 6, 2, p.foot - p.top + 8);
  };
  g = canvas(box, draw, { 'aria-label': 'Lightning flashes per ten minutes during the storm' });

  // ---------- what the slider does
  let shownFires = false,
    lastBolt = 0;
  const flames = on => {
    if (on === shownFires) return;
    shownFires = on;
    TR.points(on ? S.fires.map(q => ({ x: q[1] / 100, z: q[2] / 100, c: FIRE, s: q[4] > 100 ? 15 : 10, q })) : null);
    TR.label(
      on
        ? [...S.fires].sort((a, b) => b[4] - a[4]).map(q => [q[0], q[1] / 100, q[2] / 100, 260])
        : [
            ['Yosemite Valley', 28.5, 51.7],
            ['Tuolumne Meadows', 48.4, 36.1],
            ['Hetch Hetchy', 17, 27.7],
            ['Wawona', 22.8, 73.3],
          ],
    );
  };
  const show = v => {
    const before = now;
    now = v;
    uNow.value = v;
    const end = v > S.end;
    flames(end);
    uFire.value = clamp((v - S.end) / 40, 0, 1);
    if (end) {
      const first = S.fires.filter(q => q[3] === S.fires[0][3]).length,
        more = S.fires.length - first;
      A.read(
        S === all[0] ? 'Nine fires reported that day' : `${first} fires reported the next day`,
        `${fmt(count(S.end))} flashes struck the park from ${clock(S.from + S.first / 3)} to ${clock(S.from + S.close / 3)}. ${more === 2 ? 'Two' : 'Four'} more fires turned up ${S === all[0] ? 'the next day' : 'by August 2'}.`,
      );
    } else
      A.read(
        `${clock(S.from + v / 3)}, ${S.day}`,
        `${fmt(count(v))} ${count(v) === 1 ? 'flash' : 'flashes'} in the park so far.`,
      );
    // the flashes that the hand has just passed
    if (v > before && v - before < 40 && !calm()) {
      const t = performance.now();
      if (t - lastBolt > 380) {
        const i = S.near.findLastIndex(q => q[0] > before && q[0] <= v);
        if (i >= 0) {
          strike(S.near[i], i);
          lastBolt = t;
        }
      }
    }
    TR.dirty = true;
    g.redraw();
  };
  let set = null;
  const slide = () => {
    now = 0;
    shownFires = null;
    set = A.slider({
      min: 0,
      max: S.end + AFTER,
      step: 3,
      v: 0,
      label: 'Time',
      play: 90,
      f: v => (v > S.end ? 'Afterward' : clock(S.from + v / 3)),
      on: show,
    });
    A.table(
      ['Fire', 'Reported', 'Initial size (acres)'],
      S.fires.map(q => [q[0], dateOf(q[3]), q[4] > 100 ? `${fmt(q[4])} final` : q[4]]),
      'the fires',
    );
  };
  open(0);
  slide();
  A.seg(
    all.map((s, i) => [i, s.day]),
    0,
    i => {
      const playing = [...el.ctl.querySelectorAll('.play')].some(b => b.textContent === 'Pause');
      open(i);
      slide();
      if (playing || !calm()) el.ctl.querySelector('.play').click();
    },
  );
  A.btn('Fires that followed', () => set(S.end + AFTER));
  A.legend([
    { c: INSIDE, l: 'Flash inside the park' },
    { c: AROUND, l: 'Flash outside the park' },
    { c: FIRE, l: 'Fire reported afterward' },
  ]);
  A.note(
    'Detected by a NOAA weather satellite 22,000 miles above Earth. It captures most flashes and locates each within several miles. The lightning bolts are illustrated; the times and locations are measured. Fire records: National Interagency Fire Center.',
  );
  A.hover(
    p =>
      p.q && [
        `${p.q[0]} Fire`,
        [
          p.q[4] < 0.5 ? 'Under half an acre' : `${fmt(p.q[4])} ${p.q[4] === 1 ? 'acre' : 'acres'}`,
          p.q[4] > 100 ? 'final size' : 'initial size',
        ],
      ],
  );

  // ---------- the light of the bolts rises fast and fades slowly, never as a flicker
  frames(dt => {
    let busy = false,
      light = 0;
    bolts.forEach((b, i) => {
      if (b.age > 1.6) {
        if (b.mesh.visible) {
          b.mesh.visible = b.cloud.visible = false;
          uBolt.value[i].w = 0;
          busy = true;
        }
        return;
      }
      b.age += dt;
      const k = Math.min(1, b.age / 0.09) * Math.exp(-Math.max(0, b.age - 0.12) / 0.34);
      b.mesh.visible = b.cloud.visible = true;
      b.mesh.material.uniforms.uA.value = k;
      b.cloud.material.uniforms.uA.value = k;
      uBolt.value[i].w = k * 1.35;
      light += k;
      busy = true;
    });
    sky.u.uLight.value = Math.min(0.6, light * 0.4);
    return busy;
  });

  // press or drag on the strip
  const at = e => {
    const [px] = g.pos(e),
      p = layout(g.W, g.H),
      playing = [...el.ctl.querySelectorAll('.play')].find(b => b.textContent === 'Pause');
    playing?.click();
    set(clamp(Math.round(p.stepAt(px) / 3) * 3, 0, S.end + AFTER));
  };
  g.cv.addEventListener('pointerdown', e => {
    g.cv.setPointerCapture(e.pointerId);
    at(e);
  });
  g.cv.addEventListener('pointermove', e => e.buttons && at(e));
  // without motion the picture opens after the last flash, with all of them in sight
  if (calm()) set(S.end - (S.end % 3));
  else el.ctl.querySelector('.play').click();
}
