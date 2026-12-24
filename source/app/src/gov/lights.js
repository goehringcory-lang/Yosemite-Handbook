// The park among the city lights: what a satellite sees at night, from the Pacific to Nevada, on the shape of the land. The
// 3D map of the park lies in the middle of it, in its true place.
import { H, tip } from '../chart.js';
import { LZ, img } from '../data.js';
import { env, alive, canvas, words, calm, clamp } from '../kit.js';
import { A } from '../tool.js';
import { el } from '../picture.js';
import { T, EX, NOISE, clear, dress, shift, space, frames, heaven, ease } from './ground.js';

const UP = 2; // heights are drawn this much higher than on the map
const TOWNS = [
  ['San Francisco', 0.0765, 0.4729, 1],
  ['San Jose', 0.1751, 0.6229],
  ['Sacramento', 0.2512, 0.2076, 1],
  ['Stockton', 0.2921, 0.416],
  ['Modesto', 0.3506, 0.5229],
  ['Merced', 0.4427, 0.6326],
  ['Fresno', 0.5797, 0.8215, 1],
  ['Reno', 0.5885, 0.0312, 1],
  ['Mammoth Lakes', 0.7376, 0.5188, 1],
  ['Bishop', 0.8474, 0.6132],
];
// one brightness, one color: lamps are amber, many lamps gold, a city center almost white
const LAMP = `
uniform sampler2D tLight;uniform float uTime;uniform vec3 uVoid;${NOISE}
float lum(vec2 uv,float blur){float c=texture2D(tLight,uv,blur).r;return c*c*c*230.;}
vec3 lamps(vec2 uv,float alive_){
 vec2 cell=floor(uv*vec2(1248.,720.));float r=hash(cell),l=lum(uv,0.),b=lum(uv,2.6),w=lum(uv,4.6);
 l*=1.+alive_*.16*sin(uTime*(1.2+2.6*r)+r*40.);
 vec3 c=vec3(1.,.46,.13)*(1.-exp(-l*.055))*.95+vec3(1.,.74,.36)*smoothstep(7.,70.,l)*.75+vec3(1.,.95,.86)*smoothstep(55.,190.,l)*.9;
 return c+vec3(1.,.50,.18)*(b*.0065+w*.0060);}
vec3 moonlit(vec3 n,float high){float m=max(dot(n,normalize(vec3(.62,.55,.42))),0.);return mix(vec3(.018,.028,.054),vec3(.062,.082,.128),high)*(.25+1.80*m);}`;
const LAND_V = `attribute float edge;varying vec2 vUv;varying vec3 vN,vW;varying float vE;
void main(){vUv=uv;vN=normal;vW=position;vE=edge;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const LAND_F = `precision highp float;varying vec2 vUv;varying vec3 vN,vW;varying float vE;${LAMP}
void main(){if(abs(vW.x)<26.&&abs(vW.z)<35.)discard;
 vec3 c=moonlit(normalize(vN),clamp(vW.y/9.,0.,1.));float sea=1.-smoothstep(.0,.035,vW.y);c=mix(c,vec3(.012,.022,.040),sea*.8);
 c+=lamps(vUv,1.);c=mix(uVoid,c,vE);gl_FragColor=vec4(pow(c,vec3(.86)),1.);}`;
const PARK_F = `${LAMP.replace(NOISE, '')}uniform float uU[10],uV[10],uLine;
float poly(float k[10],vec2 p){float x=p.x,y=p.y;return k[0]+y*(k[1]+y*(k[2]+y*k[3]))+x*(k[4]+y*(k[5]+y*k[6]))+x*x*(k[7]+y*k[8])+x*x*x*k[9];}
void main(){if(hidden())discard;vec2 q=km()/100.;vec2 uv=vec2(poly(uU,q),poly(uV,q));
 float in_=inPark();vec3 c=moonlit(normalize(vN),clamp(vW.y*${UP}./9.,0.,1.))*mix(1.,1.75,in_);
 c+=lamps(uv,1.);
 float m=texture2D(tMask,vUv).r,w=max(fwidth(m),.02);
 c=mix(c,vec3(.62,.86,1.),(1.-smoothstep(.6,1.9,abs(m-.5)/w))*uLine);
 gl_FragColor=vec4(pow(c,vec3(.86)),1.);}`;

export async function lights() {
  const open = alive(),
    TR = env.TR,
    S = LZ('nightlights'),
    { cam, c } = TR,
    was = { far: cam.far, near: cam.near, most: c.maxDistance };
  A.map();
  A.tall(500);
  el.mapbtns.hidden = true;
  TR.set({ labels: [] });
  const [lamp, high] = await Promise.all([img(S.picture), img(S.heights)]);
  if (!open()) return;
  const read = (p, w, h) => {
    const k = document.createElement('canvas');
    k.width = w;
    k.height = h;
    const x = k.getContext('2d', { willReadFrequently: true });
    x.drawImage(p, 0, 0);
    return [k, x, x.getImageData(0, 0, w, h)];
  };
  const [k1, x1, d1] = read(lamp, S.w, S.h),
    light = new Float32Array(S.w * S.h);
  // the light without the faint glow that nature has everywhere, as a cube root, so that a picture can hold it
  for (let i = 0; i < light.length; i++) {
    light[i] = 10 ** (d1.data[i * 4] / 70 - 1);
    const v = 255 * Math.cbrt(clamp((light[i] - 0.62) / 230, 0, 1));
    d1.data[i * 4] = d1.data[i * 4 + 1] = d1.data[i * 4 + 2] = v;
  }
  x1.putImageData(d1, 0, 0);
  const [, , d2] = read(high, S.gw, S.gh),
    meters = (i, j) => d2.data[(j * S.gw + i) * 4] * S.step;
  const tLight = new T.CanvasTexture(k1);
  tLight.flipY = false;
  tLight.generateMipmaps = true;
  tLight.minFilter = T.LinearMipmapLinearFilter;
  tLight.anisotropy = 8;
  A.on(() => tLight.dispose());

  // ---------- the land from the Pacific to Nevada
  const poly = (k, x, y) =>
      k[0] +
      y * (k[1] + y * (k[2] + y * k[3])) +
      x * (k[4] + y * (k[5] + y * k[6])) +
      x * x * (k[7] + y * k[8]) +
      x * x * x * k[9],
    place = (u, v) => [100 * poly(S.x, u, v), 100 * poly(S.y, u, v)],
    // the earth is round: the land sinks away from the park
    drop = (x, z) => ((x - 31) ** 2 + (z - 40.5) ** 2) / 12742;
  const pos = [],
    uv = [],
    edge = [],
    index = [];
  for (let j = 0; j < S.gh; j++)
    for (let i = 0; i < S.gw; i++) {
      const u = (i + 0.5) / S.gw,
        v = (j + 0.5) / S.gh,
        [x, z] = place(u, v);
      // under the map of the park the land goes down, so that no gap shows between the two
      const under = Math.abs(x - 31) < 30.2 && Math.abs(z - 40.5) < 39.7 ? 3.4 : 0;
      pos.push(x - 31, (meters(i, j) / 1000) * EX * UP - drop(x, z) - under, z - 40.5);
      uv.push(u, v);
      edge.push(clamp(Math.min(u / 0.03, (1 - u) / 0.12, v / 0.03, (1 - v) / 0.04), 0, 1) ** 1.3);
      if (i && j) {
        const q = j * S.gw + i;
        index.push(q - S.gw - 1, q - 1, q - S.gw, q - S.gw, q - 1, q);
      }
    }
  const g3 = new T.BufferGeometry();
  g3.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g3.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g3.setAttribute('edge', new T.Float32BufferAttribute(edge, 1));
  g3.setIndex(index);
  g3.computeVertexNormals();
  const U = {
    tLight: { value: tLight },
    uTime: { value: 0 },
    uVoid: { value: new T.Vector3(0.012, 0.018, 0.034) },
    uU: { value: S.u },
    uV: { value: S.v },
    uLine: { value: 1 },
  };
  const G = space(),
    sky = heaven([0.03, 0.05, 0.1], [0.004, 0.006, 0.016]);
  sky.u.uVoid.value.copy(U.uVoid.value);
  G.add(sky.mesh);
  const land = new T.Mesh(g3, new T.ShaderMaterial({ vertexShader: LAND_V, fragmentShader: LAND_F, uniforms: U }));
  land.frustumCulled = false;
  G.add(land);
  dress(PARK_F, U);
  for (const m of [TR.park, TR.val]) m.scale.y = UP;
  cam.far = 1500;
  cam.near = 0.6;
  cam.updateProjectionMatrix();
  c.maxDistance = 620;
  A.on(() => {
    for (const m of [TR.park, TR.val]) m.scale.y = 1;
    cam.far = was.far;
    cam.near = was.near;
    cam.updateProjectionMatrix();
    c.maxDistance = was.most;
  });
  {
    // stars, drawn
    const n = 1400,
      p = new Float32Array(n * 3),
      s = new Float32Array(n);
    let r = 7;
    const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      const a = rnd() * 2 * Math.PI,
        y = rnd() ** 1.3 * 0.95 + 0.012,
        q = Math.sqrt(1 - y * y);
      p.set([Math.cos(a) * q * 170, y * 170, Math.sin(a) * q * 170], i * 3);
      s[i] = 0.7 + 2.2 * rnd() ** 7;
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setAttribute('s', new T.BufferAttribute(s, 1));
    const m = new T.Points(
      g,
      new T.ShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader:
          'attribute float s;varying float vS;void main(){vS=s;gl_PointSize=1.3+s*1.2;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'precision mediump float;varying float vS;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.82,.88,1.)*(1.-smoothstep(.1,.5,d))*min(1.,.25+.35*vS),1.);}',
      }),
    );
    m.renderOrder = -9;
    m.frustumCulled = false;
    m.onBeforeRender = (_, __, k) => {
      m.position.copy(k.position);
      m.updateMatrixWorld();
      m.modelViewMatrix.multiplyMatrices(k.matrixWorldInverse, m.matrixWorld);
    };
    G.add(m);
  }

  // ---------- the camera: from orbit down to the park, looking west
  const rad = Math.PI / 180;
  // k: 0 in orbit, 1 close to the park. turn: degrees from north, where the camera stands
  const stand = (k, turn) => {
    const d = 440 * (62 / 440) ** k,
      up = (k < 0.62 ? 56 - 36 * (k / 0.62) ** 0.85 : 20 - 7 * ((k - 0.62) / 0.38)) * rad,
      a = turn * rad,
      near = Math.min(1, k / 0.62), // the camera looks at the middle of the lights first, and then at the ground before the park
      t = new T.Vector3(-62 * (1 - near) + 17 * near * Math.sin(a), 3 * k, 8 * (1 - near) - 17 * near * Math.cos(a));
    return [
      t,
      new T.Vector3(t.x + d * Math.cos(up) * Math.sin(a), t.y + d * Math.sin(up), t.z - d * Math.cos(up) * Math.cos(a)),
    ];
  };
  const turnNow = () => (Math.atan2(cam.position.x - c.target.x, -(cam.position.z - c.target.z)) / rad + 360) % 360;
  const to = (k, turn, ms) => {
    const [t, p] = stand(k, turn);
    if (!ms || calm()) {
      TR.fly = null;
      cam.position.copy(p);
      c.target.copy(t);
    } else TR.fly = { a: cam.position.clone(), b: p, ta: c.target.clone(), tb: t, s: performance.now(), d: ms };
    TR.dirty = true;
  };
  // the picture moves down, so that the stars have room above the horizon
  shift(() => [0, 0.12]);
  clear();
  const WEST = 98;
  to(0, WEST);
  const few = TR.host.clientWidth < 700,
    towns = TOWNS.filter(t => !few || t[3]);
  TR.set({ labels: [['Yosemite', 31, 40.5], ...towns.map(([n]) => [n, 31, 40.5])] });
  TR.labels[0].v.set(0, 9.5 * UP * 0.72, 0);
  towns.forEach(([, u, v], i) => {
    const [x, z] = place(u, v);
    TR.labels[i + 1].v.set(x - 31, 3 - drop(x, z), z - 40.5);
  });

  // ---------- the strip: light and land along one line from the ocean to Nevada
  const box = H('div', { class: 'under-map low' }, el.view);
  A.on(() => box.remove());
  const v0 = (39.2 - 37.75) / 3,
    belt = 0.05, // of the height: a belt 10 miles to each side
    line = Array.from({ length: S.gw }, (_, i) => {
      let s = 0,
        n = 0,
        h = 0,
        m = 0;
      for (let j = Math.floor((v0 - belt) * S.gh); j < (v0 + belt) * S.gh; j++) {
        h += meters(i, j);
        m++;
        for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++, n++) s += light[(j * 3 + b) * S.w + i * 3 + a];
      }
      return [s / n, h / m];
    });
  const U0 = 0.04,
    U1 = 0.9,
    MARKS = [
      [0.0765, 'San Francisco', 'left'],
      [0.34, 'Central Valley', 'center'],
      [0.625, 'Yosemite', 'center'],
      [0.735, 'Mono Lake and Mammoth', 'left'],
    ];
  const draw = (x, W, Hh) => {
    x.clearRect(0, 0, W, Hh);
    const X = u => ((u - U0) / (U1 - U0)) * W,
      foot = Hh - 4,
      top = 26,
      i0 = Math.floor(U0 * S.gw),
      i1 = Math.ceil(U1 * S.gw),
      up = m => (m / 3600) * (foot - top) * 0.62;
    // the light, in steps of ten times
    const glow = x.createLinearGradient(0, top, 0, foot);
    glow.addColorStop(0, '#fff3d6');
    glow.addColorStop(0.35, '#ffb347');
    glow.addColorStop(1, 'rgba(255,110,30,.25)');
    x.fillStyle = glow;
    x.beginPath();
    x.moveTo(0, foot);
    for (let i = i0; i < i1; i++)
      x.lineTo(
        X((i + 0.5) / S.gw),
        foot - up(line[i][1]) - (clamp(Math.log10(line[i][0] / 0.5), 0, 2) / 2) * (foot - top) * 0.92,
      );
    x.lineTo(W, foot);
    x.fill();
    x.fillStyle = '#16222f';
    x.strokeStyle = '#5f7f9c';
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(0, foot);
    for (let i = i0; i < i1; i++) x.lineTo(X((i + 0.5) / S.gw), foot - up(line[i][1]));
    x.lineTo(W, foot);
    x.fill();
    x.stroke();
    for (const [u, name, a] of MARKS) {
      if (W < 560 && a === 'left' && u > 0.5) continue;
      words(x, W < 560 && u < 0.1 ? 'Bay Area' : name, X(u), Hh - 9, {
        s: 15,
        w: 650,
        a: u < 0.1 ? 'left' : a,
        c: '#fff',
        halo: 'rgba(6,10,16,.9)',
      });
    }
    words(
      x,
      W < 560 ? 'Light from ocean to Nevada' : 'Night light along one line from the ocean to Nevada',
      14,
      17,
      { s: 15, c: '#dfeaf0', halo: 'rgba(6,13,16,.8)' },
    );
  };
  const g = canvas(box, draw, {
    'aria-label':
      'Night light along a line from San Francisco to Nevada: bright along the coast and in the Central Valley, dark in the mountains',
  });
  g.cv.addEventListener('pointermove', e => {
    const i = clamp(Math.floor((U0 + (g.pos(e)[0] / g.W) * (U1 - U0)) * S.gw), 0, S.gw - 1),
      [l, h] = line[i];
    tip(e, [
      `${Math.round((h * 3.28084) / 100) * 100} feet above sea level`,
      ['compared with the park’s darkest ground', l < 0.6 ? 'no artificial light' : `${Math.round(l / 0.42)} times brighter`],
    ]);
  });
  g.cv.addEventListener('pointerleave', () => tip(null));

  // ---------- controls
  const say = () =>
    A.read(
      'An island of darkness',
      'Satellites detect no artificial light across more than 99% of the park.' +
        (few ? '' : ' San Francisco shines more than 100 times brighter than Wawona, the brightest spot inside the park.'),
    );
  let quiet = true;
  const set = A.slider({
    min: 0,
    max: 100,
    v: 62,
    label: 'Fly down',
    step: 1,
    f: v => (v < 12 ? 'From orbit' : v > 88 ? 'Over the park' : ''),
    on: v => {
      if (!quiet) to(v / 100, turnNow());
    },
  });
  A.btn('From orbit', () => {
    quiet = true;
    set(0);
    quiet = false;
    to(0, WEST, 2600);
  });
  A.btn('Look west', () => {
    quiet = true;
    set(70);
    quiet = false;
    to(0.7, WEST, 2600);
  });
  A.btn('Look east', () => {
    quiet = true;
    set(66);
    quiet = false;
    to(0.66, 262, 2600);
  });
  say();
  A.note(
    'One month of clear, moonless nights in October 2024, measured by NOAA’s VIIRS satellite sensor and processed by the World Bank. It shows upward light seen from space, not skyglow viewed from the ground. The stars and moonlight on the terrain are illustrated. Vertical elevation is exaggerated 2.7 times.',
  );
  A.table(
    ['Brightest spot in', 'Compared with darkest ground'],
    [
      ['San Francisco', '540 times'],
      ['Reno', '430 times'],
      ['Sacramento', '400 times'],
      ['Fresno', '320 times'],
      ['Merced', '250 times'],
      ['Mammoth Lakes', '80 times'],
      ['Mariposa', '30 times'],
      ['Wawona', '4 times'],
      ['Yosemite Valley', '2 times'],
    ],
  );
  quiet = false;
  if (calm()) to(0.62, WEST);
  else {
    setTimeout(() => open() && !TR.fly && to(0.62, WEST, 6500), 900);
    let pr = 1;
    ease(() => (pr = 0));
    frames(dt => {
      U.uTime.value += dt * pr;
      return pr > 0;
    });
  }
}
