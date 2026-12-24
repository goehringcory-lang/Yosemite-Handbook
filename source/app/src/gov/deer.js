// The deer of Jawbone Ridge: up into the high country behind the melting snow, and down again before the winter. The paths
// are real, from collars. The land reaches beyond the park, because the deer do.
import { H, fmt } from '../chart.js';
import { LZ, img, un } from '../data.js';
import { env, alive, calm, canvas, clamp, words, SH } from '../kit.js';
import { A } from '../tool.js';
import { el } from '../picture.js';
import { T, EX, NOISE, space, frames, heaven, whole } from './ground.js';

const FIRST = 60, // March 1
  LAST = 365,
  FT = 3.28084,
  SPOTS = [
    ['Jawbone Ridge', -8, 38],
    ['Cherry Lake', 0.4, 26],
    ['Hetch Hetchy', 17, 27.6],
    ['Tuolumne Meadows', 48.4, 36.1],
    ['Yosemite Valley', 28.5, 51.7],
    ['Sonora Pass', 33, -11.5],
  ],
  STATIONS = ['GIN', 'TUM', 'DAN'],
  DEER = '#ffb95c';
const LAND_V = `varying vec2 vK;varying float vH;void main(){vK=position.xz+vec2(31.,40.5);vH=position.y;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const LAND_F = `precision highp float;varying vec2 vK;varying float vH;uniform sampler2D tHigh,tSee,tPark;uniform vec4 uBox;uniform vec2 uCell;
uniform vec3 uSun,uSunC,uAir,uVoid;uniform float uLine,uGreen,uFall;${NOISE}
float high(vec2 uv){return texture2D(tHigh,uv).r;}
void main(){vec2 uv=(vK-uBox.xy)/uBox.zw;vec2 e=1./uCell;float h=vH/${EX.toFixed(3)};
 float sx=high(uv+vec2(e.x,0.))-high(uv-vec2(e.x,0.)),sz=high(uv+vec2(0.,e.y))-high(uv-vec2(0.,e.y));
 float w=2.*uBox.z/uCell.x;vec3 n=normalize(vec3(-sx*${EX.toFixed(2)}*1.25,w,-sz*${EX.toFixed(2)}*1.25));
 vec3 see=texture2D(tSee,uv).rgb;see=pow(see,vec3(.9))*1.12;
 float m=h*1000.,line=uLine+300.*(noise(vK*1.1)-.5)+150.*(noise(vK*4.)-.5)+430.*n.z;// the sunny side melts first
 float snow=smoothstep(-70.,110.,m-line)*smoothstep(.34,.66,n.y);
 float fresh=exp(-pow((line-210.-m)/240.,2.))*uGreen;
 vec3 c=mix(see,vec3(.27,.55,.17)*(.7+.7*see.g),fresh*.6*smoothstep(.5,.85,n.y));
 c=mix(c,c*vec3(1.2,.95,.62),uFall*.55*(1.-smoothstep(1900.,2900.,m)));
 c=mix(c,vec3(.80,.87,.98),snow*.94);
 c*=uAir*(.5+.5*n.y)+uSunC*max(dot(n,uSun),0.);
 vec2 p=texture2D(tPark,uv).rg;c*=mix(.74,1.,p.r);c=mix(c,vec3(1.,.93,.70),p.g*.75);
 vec2 q=min(vK-uBox.xy,uBox.xy+uBox.zw-vK);c=mix(uVoid,c,smoothstep(0.,1.,min(q.x,q.y)/9.));
 gl_FragColor=vec4(c,1.);}`;
// a deer is a light with a tail. tNow holds for every deer: place on its way, speed, light, and which way it is
const WAY = `uniform sampler2D tWay,tNow;uniform float uPx,uRows,uDeer,uFoot;
// nothing shines through the graph at the lower edge
float above(vec4 p){return smoothstep(uFoot-.02,uFoot+.08,p.y/p.w);}
vec4 now(float i){return texture2D(tNow,vec2((i+.5)/uDeer,.5));}
vec3 way(float s,float row){float f=clamp(s,0.,1.)*255.;float i=floor(f);vec2 v=vec2(0.,(row+.5)/uRows);
 return mix(texture2D(tWay,vec2((i+.5)/256.,v.y)).xyz,texture2D(tWay,vec2((min(i+1.,255.)+.5)/256.,v.y)).xyz,f-i);}`;
const TAIL_V = `attribute vec3 a;uniform vec2 uScreen;varying float vA,vS;${WAY}
void main(){vec4 q=now(a.x);float s=q.r-q.g*a.y*.11;vec4 p=projectionMatrix*viewMatrix*vec4(way(s,q.a),1.),
 b=projectionMatrix*viewMatrix*vec4(way(s-.012,q.a),1.);vec2 d=(p.xy/p.w-b.xy/b.w)*uScreen;d=length(d)>.001?normalize(d):vec2(1.,0.);
 p.xy+=vec2(-d.y,d.x)*a.z*(1.-a.y)*uPx*3.4/uScreen*p.w;p.z-=.0018*p.w;vA=(1.-a.y)*(1.-a.y)*q.b*min(1.,abs(q.g)*3.)*above(p);vS=a.z;gl_Position=p;}`;
const TAIL_F = `precision highp float;varying float vA,vS;void main(){float e=1.-vS*vS;gl_FragColor=vec4(vec3(1.,.70,.32)*1.25,vA*e*.9);}`;
const HEAD_V = `attribute vec3 a;varying float vA,vM,vL;uniform vec2 uScreen;${WAY}
void main(){vec4 q=now(a.x);vec4 m=viewMatrix*vec4(way(q.r,q.a),1.);gl_Position=projectionMatrix*m;
 vec4 b=projectionMatrix*viewMatrix*vec4(way(q.r+(q.r>.9?-.05:.05),q.a),1.);vL=(b.x/b.w-gl_Position.x/gl_Position.w)*(q.r>.9?-1.:1.);
 gl_Position.z-=.0022*gl_Position.w;gl_Position.y+=uPx*5./uScreen.y*gl_Position.w;
 vM=min(1.,abs(q.g)*3.);gl_PointSize=uPx*clamp(2280./-m.z,23.,46.)*(.86+.14*vM);vA=q.b*above(gl_Position);if(vA<.02)gl_Position=vec4(2.,2.,2.,1.);}`;
const HEAD_F = `precision highp float;varying float vA,vM,vL;uniform sampler2D tDeer;void main(){vec2 p=gl_PointCoord;float d=length(p-.5)*2.;
 if(vL>0.)p.x=1.-p.x;float body=texture2D(tDeer,p).r,soft=min(1.,texture2D(tDeer,p,1.2).r*1.7)*.62*smoothstep(1.05,.75,d),glow=pow(max(0.,1.-d),2.)*.7*vM;
 // a dark edge, so that a deer stands out from snow and pale granite too
 vec3 c=mix(vec3(.07,.04,.02),vec3(1.,.55,.16),glow/max(.001,max(glow,soft)));c=mix(c,mix(vec3(1.,.80,.50),vec3(1.,.97,.88),vM),body);
 gl_FragColor=vec4(c,max(body,max(glow,soft))*vA);}`;
const LINES_V = `void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z-=.0012*gl_Position.w;}`;
const LINES_F = `precision highp float;uniform float uLines;void main(){gl_FragColor=vec4(1.,.58,.20,uLines);}`;

const date = d =>
  new Date(Date.UTC(2015, 0, Math.floor(d))).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
const middle = v => {
  const s = [...v].sort((a, b) => a - b);
  return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : NaN;
};

export async function deer() {
  const open = alive(),
    TR = env.TR,
    S = LZ('deer'),
    L = S.land,
    snow = LZ('snow');
  A.map();
  A.tall(560);
  A.room(440);
  TR.set({ labels: [] });
  TR.view([12, 21, 76, 232, 33]);
  const [raw, steps, picture] = await Promise.all([un(L.d), un(S.ways.d), img(L.img)]);
  if (!open()) return;

  // ---------- the land
  const { w, h } = L,
    e = new Float32Array(w * h);
  for (let j = 0, q = 0; j < h; j++)
    for (let i = 0; i < w; i++, q++) {
      const v = ((raw[q] | (raw[w * h + q] << 8)) << 16) >> 16;
      e[q] = (i ? e[q - 1] : j ? e[q - w] : 0) + v;
    }
  for (let q = 0; q < e.length; q++) e[q] *= L.step;
  const high = (x, z) => {
    const a = clamp((x - L.x) / L.cell - 0.5, 0, w - 1.001),
      b = clamp((z - L.z) / L.cell - 0.5, 0, h - 1.001),
      i = Math.floor(a),
      j = Math.floor(b),
      g = (p, q) => e[q * w + p];
    return (
      (g(i, j) * (1 - a + i) + g(i + 1, j) * (a - i)) * (1 - b + j) +
      (g(i, j + 1) * (1 - a + i) + g(i + 1, j + 1) * (a - i)) * (b - j)
    );
  };
  const place = (x, z, up = 0) => [x - 31, ((high(x, z) + up) / 1000) * EX, z - 40.5];
  const tHigh = new T.DataTexture(
      Uint16Array.from(e, v => T.DataUtils.toHalfFloat(v / 1000)),
      w,
      h,
      T.RedFormat,
      T.HalfFloatType,
    ),
    tSee = new T.Texture(picture),
    park = document.createElement('canvas');
  tHigh.magFilter = tHigh.minFilter = T.LinearFilter;
  tSee.flipY = false;
  tSee.anisotropy = 4;
  park.width = w * 2;
  park.height = h * 2;
  {
    const x = park.getContext('2d'),
      s = LZ('border').shapes;
    x.fillStyle = '#000';
    x.fillRect(0, 0, w * 2, h * 2);
    x.scale(2 / L.cell, 2 / L.cell);
    x.translate(-L.x, -L.z);
    for (const p of s[Object.keys(s).at(-1)]) {
      x.beginPath();
      for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]);
      x.closePath();
      x.fillStyle = '#f00';
      x.fill();
      x.globalCompositeOperation = 'lighter';
      x.strokeStyle = '#0f0';
      x.lineWidth = 0.32;
      x.stroke();
    }
  }
  const tPark = new T.CanvasTexture(park);
  tPark.flipY = false;
  tHigh.needsUpdate = tSee.needsUpdate = true;
  const v3 = (...a) => ({ value: new T.Vector3(...a) }),
    G = space(),
    sky = heaven([0.4, 0.3, 0.27], [0.09, 0.13, 0.22]),
    U = {
      tHigh: { value: tHigh },
      tSee: { value: tSee },
      tPark: { value: tPark },
      uBox: { value: new T.Vector4(L.x, L.z, w * L.cell, h * L.cell) },
      uCell: { value: new T.Vector2(w, h) },
      uSun: v3(),
      uSunC: v3(),
      uAir: v3(0.33, 0.39, 0.54),
      uVoid: { value: sky.u.uVoid.value },
      uLine: { value: 2000 },
      uGreen: { value: 0 },
      uFall: { value: 0 },
    };
  G.add(sky.mesh);
  {
    const K = 2,
      a = Math.floor(w / K),
      b = Math.floor(h / K),
      p = new Float32Array(a * b * 3),
      ix = new Uint32Array((a - 1) * (b - 1) * 6);
    for (let j = 0, q = 0; j < b; j++)
      for (let i = 0; i < a; i++, q += 3) p.set(place(L.x + (i * K + 1) * L.cell, L.z + (j * K + 1) * L.cell), q);
    for (let j = 0, q = 0; j < b - 1; j++)
      for (let i = 0; i < a - 1; i++, q += 6) {
        const k = j * a + i;
        ix.set([k, k + a, k + 1, k + 1, k + a, k + a + 1], q);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setIndex(new T.BufferAttribute(ix, 1));
    const m = new T.Mesh(
      g,
      new T.ShaderMaterial({ vertexShader: LAND_V, fragmentShader: LAND_F, uniforms: U, side: T.DoubleSide }),
    );
    m.frustumCulled = false;
    G.add(m);
  }
  const hide = [TR.park, TR.val];
  hide.forEach(m => (m.visible = false));
  A.on(() => hide.forEach(m => (m.visible = true)));
  TR.label(SPOTS);
  TR.labels.forEach((l, i) => l.v.set(...place(SPOTS[i][1], SPOTS[i][2], 140)));

  // ---------- the ways, each in 256 steps of equal length, as a picture that the graphics chip can read
  const xy = new Int16Array(steps.buffer, steps.byteOffset, steps.byteLength >> 1),
    n = S.ways.n.length,
    ways = new Float32Array(256 * n * 4),
    line = [],
    WAYS = S.ways.f.map(([spring, from, to, year]) => ({ spring, from, to, year }));
  for (let r = 0, q = 0; r < n; r++) {
    const p = [],
      at = [0];
    for (let i = 0, x = 0, z = 0; i < S.ways.n[r]; i++) {
      x += xy[q++] / 20;
      z += xy[q++] / 20;
      if (i) at.push(at.at(-1) + Math.hypot(x - p.at(-1)[0], z - p.at(-1)[1]));
      p.push([x, z]);
    }
    WAYS[r].high = new Float32Array(256);
    for (let s = 0, i = 0; s < 256; s++) {
      const want = (at.at(-1) * s) / 255;
      while (i < at.length - 2 && at[i + 1] < want) i++;
      const k = (want - at[i]) / (at[i + 1] - at[i] || 1),
        b = p[Math.min(i + 1, p.length - 1)],
        v = place(p[i][0] + (b[0] - p[i][0]) * k, p[i][1] + (b[1] - p[i][1]) * k, 40);
      ways.set([...v, 1], (r * 256 + s) * 4);
      WAYS[r].high[s] = (v[1] / EX) * 1000 - 40;
      if (s % 3 === 0 && s < 253) line.push(...v);
      if (s % 3 === 0 && s > 0) line.push(...v);
    }
  }
  const float = (d, a, b) => {
    const t = new T.DataTexture(d, a, b, T.RGBAFormat, T.FloatType);
    t.minFilter = t.magFilter = T.NearestFilter;
    t.needsUpdate = true;
    return t;
  };
  const stamp = document.createElement('canvas');
  stamp.width = stamp.height = 96;
  {
    const x = stamp.getContext('2d');
    x.translate(9, 9);
    x.scale(0.78, 0.78);
    x.fillStyle = '#fff';
    [].concat(SH.deer).forEach(d => x.fill(new Path2D(d)));
  }
  const tDeer = new T.CanvasTexture(stamp);
  tDeer.flipY = false;
  tDeer.minFilter = T.LinearMipmapLinearFilter;
  const D = S.deer.map(([year, up, down]) => ({ year, up: WAYS[up], down: WAYS[down], rows: [up, down] })),
    state = new Float32Array(D.length * 4),
    tWay = float(ways, 256, n),
    tNow = float(state, D.length, 1);
  A.on(() => [tWay, tNow, tHigh, tSee, tPark, tDeer].forEach(t => t.dispose()));
  const ease = x => x * x * (3 - 2 * x);
  // where a deer is on one day of its year: [place on the way, speed, light, row]. We know nothing before its first and
  // after its last journey, so there the light goes out
  const whereabouts = (o, d) => {
    const { up, down, rows } = o;
    const go = (w, r) => {
      const t = (d - w.from) / (w.to - w.from);
      return [ease(clamp(t, 0, 1)), 4 * t * (1 - t), 1, r];
    };
    if (up && d < up.from) return [0, 0, clamp(1 - (up.from - d) / 45, 0.35, 1) * 0.8, rows[0]];
    if (up && d <= up.to) return go(up, rows[0]);
    if (down && d >= down.from && d <= down.to) return go(down, rows[1]);
    if (down && d > down.to) return [1, 0, clamp(1 - (d - down.to) / 45, 0.35, 1) * 0.8, rows[1]];
    if (up && down) return d < (up.to + down.from) / 2 ? [1, 0, 0.8, rows[0]] : [0, 0, 0.8, rows[1]];
    if (up) return [1, 0, 0.8 * clamp(1 - (d - up.to - 20) / 25, 0, 1), rows[0]];
    return [0, 0, 0.8 * clamp(1 - (down.from - 20 - d) / 25, 0, 1), rows[1]];
  };
  const more = {
    ...U,
    tWay: { value: tWay },
    tNow: { value: tNow },
    tDeer: { value: tDeer },
    uRows: { value: n },
    uDeer: { value: D.length },
    uPx: { value: TR.r.getPixelRatio() },
    uScreen: { value: new T.Vector2(1, 1) },
    uFoot: { value: -2 },
    uLines: { value: 0.05 },
  };
  {
    const a = [],
      ix = [],
      long = 20;
    D.forEach((_, q) => {
      const base = a.length / 3;
      for (let s = 0; s <= long; s++) a.push(q, s / long, -1, q, s / long, 1);
      for (let s = 0; s < long; s++) {
        const b = base + s * 2;
        ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    });
    const make = (kind, a, size, v, f, index, blending = T.AdditiveBlending) => {
      const g = new T.BufferGeometry(),
        o = new kind(
          g,
          new T.ShaderMaterial({
            uniforms: more,
            vertexShader: v,
            fragmentShader: f,
            transparent: true,
            depthWrite: false,
            side: T.DoubleSide,
            blending,
          }),
        );
      g.setAttribute('position', new T.Float32BufferAttribute(size ? new Float32Array(a.length) : a, 3));
      if (size) g.setAttribute('a', new T.Float32BufferAttribute(a, 3));
      if (index) g.setIndex(index);
      o.frustumCulled = false;
      G.add(o);
    };
    make(T.LineSegments, line, 0, LINES_V, LINES_F);
    make(T.Mesh, a, 1, TAIL_V, TAIL_F, ix);
    make(
      T.Points,
      D.flatMap((_, q) => [q, 0, 0]),
      1,
      HEAD_V,
      HEAD_F,
      null,
      T.NormalBlending,
    );
  }

  // ---------- the snow: the day it melts and the day it comes, at three stations, in one year or in the middle year of all
  const DAY = i => ((i * 5 + 273) % 365) + 1;
  const seasons = year => {
    const melt = [],
      come = [];
    STATIONS.forEach(k => {
      const c = snow[k].cur,
        one = (y, late) => {
          const v = c[y];
          if (!v) return NaN;
          // spring: the last step with more than two inches of water, in 2015 at the lowest station in January. Fall: the
          // first one that lasts
          if (!late) {
            for (let i = 60; i > 0; i--) if (v[i] != null && v[i] > 2) return DAY(i) + 4 - (DAY(i) > 273 ? 365 : 0);
            return NaN;
          }
          for (let i = 0; i < 24; i++)
            if (v[i] > 1 && v[i + 1] > 1 && v[i + 2] > 1) return DAY(i) + (DAY(i) < 200 ? 365 : 0);
          return 400;
        },
        ys = Object.keys(c).map(Number),
        gone = year ? one(year, 0) : middle(ys.map(y => one(y, 0)).filter(q => q === q)),
        back = year ? one(year + 1, 1) : middle(ys.map(y => one(y, 1)).filter(q => q === q));
      // a station without numbers for that year is left out
      if (gone === gone) melt.push([gone, snow[k].ft]);
      if (back === back) come.unshift([back, snow[k].ft]);
    });
    const up = [[melt[0][0] - 48, 4600], ...melt, [melt.at(-1)[0] + 42, 13200]],
      down = [[Math.min(come[0][0] - 30, 300), 13200], ...come, [come.at(-1)[0] + 30, 5000]];
    for (const l of [up, down]) for (let i = 1; i < l.length; i++) l[i][0] = Math.max(l[i][0], l[i - 1][0] + 2);
    const all = [...up, ...down.filter(p => p[0] > up.at(-1)[0])];
    return d => {
      let i = 0;
      while (i < all.length - 2 && all[i + 1][0] < d) i++;
      const [a, b] = [all[i], all[i + 1]];
      return a[1] + (b[1] - a[1]) * clamp((d - a[0]) / (b[0] - a[0]), 0, 1);
    };
  };
  let year = 0,
    day = 128,
    snowline = seasons(0);
  const shown = () => D.filter(o => !year || o.year === year);
  // the middle height of all deer whose place is known, for every day
  let heights = [];
  const measure = () => {
    heights = [];
    for (let d = FIRST; d <= LAST; d++) {
      const v = shown()
        .map(o => [o, whereabouts(o, d)])
        .filter(([, s]) => s[2] > 0.05)
        .map(([o, s]) => WAYS[s[3]].high[Math.round(s[0] * 255)] * FT);
      heights.push(v.length > 2 ? middle(v) : null);
    }
  };

  // ---------- the strip: snow and deer over the year
  const box = H('div', { class: 'under-map low' }, el.view);
  A.on(() => box.remove());
  const LOW = 2500,
    TOP = 11500;
  const strip = (x, W, Hh) => {
    x.clearRect(0, 0, W, Hh);
    const x0 = W < 560 ? 16 : 70,
      x1 = W - 16,
      top = 30,
      foot = Hh - 24,
      X = d => x0 + ((d - FIRST) / (LAST - FIRST)) * (x1 - x0),
      Y = v => foot - ((clamp(v, LOW, TOP) - LOW) / (TOP - LOW)) * (foot - top);
    x.beginPath();
    x.moveTo(x0, top);
    for (let d = FIRST; d <= LAST; d++) x.lineTo(X(d), Y(snowline(d)));
    x.lineTo(x1, top);
    x.closePath();
    x.fillStyle = 'rgba(214,228,246,.34)';
    x.fill();
    if (W >= 560)
      [4000, 8000].forEach(v => {
        x.fillStyle = 'rgba(160,190,195,.2)';
        x.fillRect(x0, Y(v), x1 - x0, 1);
        words(x, `${fmt(v)} ft`, x0 - 8, Y(v) + 5, { s: 15, w: 500, a: 'right', c: '#a3b5b2' });
      });
    for (const past of [false, true]) {
      x.save();
      x.beginPath();
      x.rect(past ? 0 : X(day), 0, past ? X(day) : W, Hh);
      x.clip();
      x.strokeStyle = past ? DEER : 'rgba(255,185,92,.45)';
      x.lineWidth = 3;
      x.lineJoin = 'round';
      x.beginPath();
      let pen = false;
      heights.forEach((v, i) => {
        if (v == null) return (pen = false);
        pen ? x.lineTo(X(FIRST + i), Y(v)) : x.moveTo(X(FIRST + i), Y(v));
        pen = true;
      });
      x.stroke();
      x.restore();
    }
    x.fillStyle = '#fff';
    x.fillRect(X(day) - 1, top - 4, 2, foot - top + 4);
    const v = heights[Math.round(day) - FIRST];
    if (v != null) {
      x.beginPath();
      x.arc(X(day), Y(v), 5, 0, 7);
      x.fillStyle = DEER;
      x.fill();
      x.strokeStyle = '#0a1214';
      x.lineWidth = 2;
      x.stroke();
    }
    words(x, W < 560 ? 'Elevation: snow and deer' : 'Elevation of the snow line and of the deer', x0, 18, {
      s: 15,
      w: 600,
      c: '#dfeaf0',
    });
    ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].forEach((m, i) => {
      if (W < 560 && i % 2) return;
      words(x, m, X(new Date(Date.UTC(2015, i + 2, 15)) / 864e5 - Date.UTC(2015, 0, 0) / 864e5), Hh - 6, {
        s: 15,
        w: 500,
        a: 'center',
        c: '#a3b5b2',
      });
    });
  };
  // the camera takes in the land that nearly all the deer cross, and the headline, the buttons and the graph cover none of it
  TR.rim = [];
  for (let q = 0; q < ways.length; q += 48) {
    const p = new T.Vector3(ways[q], ways[q + 1], ways[q + 2]);
    if (p.x > -42 && p.x < 6 && p.z > -49 && p.z < 7.5) TR.rim.push(p);
  }
  A.on(() => (TR.rim = null));
  whole(232, 36, 44, 6, box);
  let g = null;
  g = canvas(box, strip, { 'aria-label': 'Elevation of the snow line and of the deer through the year' });

  const paint = d => {
    day = d;
    D.forEach((o, i) => {
      const s = whereabouts(o, d);
      if (year && o.year !== year) s[2] = 0;
      state.set(s, i * 4);
    });
    tNow.needsUpdate = true;
    more.uScreen.value.set(TR.host.clientWidth, TR.host.clientHeight);
    const map = TR.host.getBoundingClientRect(),
      low = box.getBoundingClientRect();
    more.uFoot.value = low.height && map.height ? 1 - (2 * (low.top - map.top)) / map.height : -2;
    U.uLine.value = snowline(d) / FT;
    U.uGreen.value = clamp((d - 80) / 25, 0, 1) * clamp((225 - d) / 40, 0, 1);
    U.uFall.value = clamp((d - 235) / 45, 0, 1);
    const up = 0.4 + 0.26 * Math.sin(((d - 80) / 365) * 2 * Math.PI);
    U.uSun.value.set(-0.74, up, 0.38).normalize();
    U.uSunC.value.set(0.98, 0.76, 0.55);
    TR.dirty = true;
    g?.redraw();
  };
  const tell = d => {
    const all = shown(),
      on = all.filter(
        o => (o.up && d > o.up.from && d < o.up.to) || (o.down && d > o.down.from && d < o.down.to),
      ).length,
      ft = `Snow lies above about ${fmt(Math.round(snowline(d) / 500) * 500)} feet.`;
    const busy = on > all.length * 0.12;
    if (d < 200 && busy) return ['Climbing behind the melting snow', `${date(d)}. ${ft}`];
    if (d < 170) return ['Wintering at low elevation, west of the park', `${date(d)}. ${ft}`];
    if (!busy && d < 315) return ['Summer in the high country', `${date(d)}. Fawns are born in early July.`];
    if (busy)
      return ['Descending ahead of the snow', `${date(d)}. Deer cannot forage in snow deeper than about 18 inches.`];
    return ['Back on their winter range', `${date(d)}. ${snowline(d) > 12900 ? 'No lasting snow yet.' : ft}`];
  };
  let was = '',
    goal = day,
    first = true;
  const set = d => {
    paint(d);
    const t = tell(d);
    if (t.join() !== was) A.read(...t);
    was = t.join();
  };
  measure();
  // the slider moves in whole days, the deer without steps
  A.slider({
    min: FIRST,
    max: LAST,
    v: day,
    label: 'Day',
    play: 90,
    f: date,
    on: d => {
      goal = d;
      if (first || calm() || Math.abs(goal - day) > 12) set(d);
      first = false;
    },
  });
  A.seg(
    [
      [0, 'All years'],
      [2011, '2011: deep snow'],
      [2015, '2015: sparse snow'],
    ],
    0,
    y => {
      year = y;
      snowline = seasons(y);
      measure();
      was = '';
      set(day);
    },
  );
  frames(() => {
    if (Math.abs(goal - day) < 0.02) return false;
    set(day + (goal - day) * 0.12);
    return true;
  });
  A.note(
    'Recorded migrations of 83 mule deer, all collared females, 2010 to 2015 (California Department of Fish and Wildlife). Each route and its start and end dates are recorded; the pace in between is estimated. The snow line is this project’s estimate from three snow stations. Snow, spring growth, and deer are illustrated. Vertical elevation is exaggerated 1.35 times.',
  );
}
