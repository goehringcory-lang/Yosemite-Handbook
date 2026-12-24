// The snow of two Aprils over the upper Tuolumne River, measured from an airplane: the driest winter and one of the wettest.
// The snow stands on the map as high as its water, enlarged. Below it, a hundred years of snow measured by hand.
import { H, fmt, tip } from '../chart.js';
import { LZ, un } from '../data.js';
import { env, alive, canvas, words, calm } from '../kit.js';
import { A } from '../tool.js';
import { el } from '../picture.js';
import { T, EX, dark, dress, space, whole, frames } from './ground.js';

const LARGER = 75, // times
  HETCH = 359000, // acre-feet: 117 billion gallons (Water Education Foundation)
  PLACES = [
    ['Tuolumne Meadows', 48.4, 36.1],
    ['Hetch Hetchy', 16.96, 27.14],
    ['Mount Lyell', 57.0, 51.5],
    ['Matterhorn Peak', 41.8, 14.6],
  ];
const GROUND = `uniform vec3 uVoid;
void main(){if(hidden())discard;vec3 n=normalize(vN);float s=.30+.80*max(dot(n,normalize(vec3(-.55,.62,-.45))),0.);
 vec3 see=texture2D(tSee,vUv).rgb;vec3 c=mix(stone(),see*1.2,.55)*s*vec3(.40,.47,.56);
 c*=mix(.6,1.,inPark());c=mix(c,vec3(1.,.93,.70),border()*.5);c=mix(uVoid,c,middle());gl_FragColor=vec4(c,1.);}`;
const SNOW_V = `attribute float ground;uniform sampler2D tDry,tWet;uniform float uMix,uTall;varying float vS,vOn;varying vec3 vP;
float deep(vec2 u){float a=texture2D(tDry,u).r,b=texture2D(tWet,u).r;return mix(a*a,b*b,uMix);}
void main(){vS=deep(uv)*5.;vOn=min(texture2D(tDry,uv).g,1.);vec3 p=position;p.y=ground+vS*uTall+.004;vP=p;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const SNOW_F = `precision highp float;varying float vS,vOn;varying vec3 vP;
void main(){vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));if(n.y<0.)n=-n;
 float sun=max(dot(n,normalize(vec3(-.55,.52,-.55))),0.);float a=smoothstep(.012,.10,vS)*smoothstep(.55,.95,vOn);if(a<.02)discard;
 vec3 c=mix(vec3(.62,.74,.90),vec3(.97,.985,1.),smoothstep(.1,1.4,vS));c=mix(c,vec3(.62,.86,1.),smoothstep(2.2,4.6,vS)*.8);
 c*=.36+.86*sun;gl_FragColor=vec4(c,a);}`;

export async function winters() {
  const open = alive(),
    TR = env.TR,
    S = LZ('winters'),
    { w, h } = S;
  A.map();
  A.tall(540);
  A.room(440);
  TR.set({ labels: PLACES.map(p => [...p, 260]) });
  TR.view([39, 34, 40, 226, 30]);
  const [dry, wet] = await Promise.all([un(S.dry), un(S.wet)]);
  if (!open()) return;
  for (const b of [dry, wet]) for (let j = 0; j < h; j++) for (let i = 1; i < w; i++) b[j * w + i] += b[j * w + i - 1];
  const tex = b => {
    const d = new Uint8Array(w * h * 4);
    for (let q = 0; q < w * h; q++) d.set([b[q] ? b[q] - 1 : 0, b[q] ? 255 : 0, 0, 255], q * 4);
    const t = new T.DataTexture(d, w, h, T.RGBAFormat);
    t.minFilter = t.magFilter = T.LinearFilter;
    t.needsUpdate = true;
    A.on(() => t.dispose());
    return { value: t };
  };
  const U = {
    uVoid: { value: dark() },
    tDry: tex(dry),
    tWet: tex(wet),
    uMix: { value: 0 },
    uTall: { value: (EX * LARGER) / 1000 },
  };
  dress(GROUND, U);
  const G = space();
  TR.rim = [];
  {
    const g = new T.BufferGeometry(),
      p = new Float32Array(w * h * 3),
      uv = new Float32Array(w * h * 2),
      ground = new Float32Array(w * h),
      ix = [];
    for (let j = 0, q = 0; j < h; j++)
      for (let i = 0; i < w; i++, q++) {
        const x = S.x + (i + 0.5) * S.cell,
          z = S.z + (j + 0.5) * S.cell;
        ground[q] = (TR.h(x, z) / 1000) * EX;
        p.set([x - 31, ground[q], z - 40.5], q * 3);
        uv.set([(i + 0.5) / w, (j + 0.5) / h], q * 2);
        // the camera takes in the land with snow, and the snow of 2017 on it
        if (i % 6 === 0 && j % 6 === 0 && wet[q] > 40)
          TR.rim.push(new T.Vector3(x - 31, ground[q] + (wet[q] / 255) ** 2 * 5 * U.uTall.value, z - 40.5));
        if (i && j && (dry[q] || dry[q - 1] || dry[q - w] || dry[q - w - 1]))
          ix.push(q - w - 1, q - 1, q - w, q - w, q - 1, q);
      }
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.setAttribute('ground', new T.BufferAttribute(ground, 1));
    g.setIndex(ix);
    const m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        vertexShader: SNOW_V,
        fragmentShader: SNOW_F,
        uniforms: U,
        transparent: true,
        side: T.DoubleSide,
      }),
    );
    m.frustumCulled = false;
    G.add(m);
  }
  let goal = 0,
    year = 2015;
  const go = y => {
    year = y;
    goal = y === 2017 ? 1 : 0;
    if (calm()) U.uMix.value = goal;
    TR.dirty = true;
    const k = S.water[goal],
      full = k / HETCH,
      water = `Its water would fill ${full < 0.95 ? `${Math.round(full * 100)}% of Hetch Hetchy Reservoir` : `Hetch Hetchy Reservoir ${full.toFixed(1).replace('.0', '')} times`}.`;
    A.read(y === 2015 ? 'April 2015: a sparse snowpack' : 'April 2017: an immense snowpack', water);
    g?.redraw();
  };
  frames(dt => {
    const d = goal - U.uMix.value;
    if (Math.abs(d) < 0.001) return false;
    U.uMix.value = Math.abs(d) < 0.004 ? goal : U.uMix.value + d * Math.min(1, dt * 1.9);
    return true;
  });

  // the strip: every April since the 1920s
  const box = H('div', { class: 'under-map low' }, el.view);
  A.on(() => box.remove());
  const Y = S.years.filter(y => y[1] != null),
    first = Y[0][0],
    last = S.years.at(-1)[0],
    most = Math.max(...Y.map(y => y[1]));
  const lay = W => ({ x0: W < 560 ? 14 : 72, x1: W - (W < 560 ? 10 : 18) });
  let g = null;
  g = canvas(
    box,
    (x, W, Hh) => {
      x.clearRect(0, 0, W, Hh);
      const { x0, x1 } = lay(W),
        one = (x1 - x0) / (last - first + 1),
        foot = Hh - 24,
        top = 28,
        up = v => (v / most) * (foot - top);
      Y.forEach(([y, v]) => {
        const on = y === year,
          both = y === 2015 || y === 2017;
        x.fillStyle = on ? '#fff' : both ? '#ffd27a' : 'rgba(140,196,230,.72)';
        x.fillRect(x0 + (y - first) * one + 0.5, foot - up(v), Math.max(1, one - 1.4), Math.max(1.5, up(v)));
      });
      x.fillStyle = 'rgba(255,255,255,.4)';
      x.fillRect(x0, foot - up(100), x1 - x0, 1);
      if (W >= 560) words(x, 'average', x0 - 8, foot - up(100) + 5, { s: 15, w: 500, a: 'right', c: '#a3b5b2' });
      for (let y = Math.ceil(first / 10) * 10; y <= last; y += W < 560 ? 30 : 10)
        words(x, String(y), Math.max(20, x0 + (y - first + 0.5) * one), Hh - 6, {
          s: 15,
          w: 500,
          a: 'center',
          c: '#a3b5b2',
        });
      words(
        x,
        W < 560 ? 'April snowpack since ' + first : `April snowpack since ${first}, measured by hand at the same sites`,
        x0,
        18,
        { s: 15, w: 600, c: '#dfeaf0', halo: 'rgba(6,13,16,.7)' },
      );
    },
    { 'aria-label': `April snowpack since ${first}, as a percentage of average` },
  );
  whole(226, 20, 42, 6, box, [100, 80]);
  A.on(() => (TR.rim = null));
  g.cv.addEventListener('pointermove', e => {
    const { x0, x1 } = lay(g.W),
      y = first + Math.floor(((g.pos(e)[0] - x0) / (x1 - x0)) * (last - first + 1)),
      v = Y.find(q => q[0] === y);
    tip(e, v ? [`April ${y}`, ['of average snowpack', v[1] + '%']] : null);
  });
  g.cv.addEventListener('pointerleave', () => tip(null));
  A.seg(
    [
      [2015, 'April 2015'],
      [2017, 'April 2017'],
    ],
    2017,
    go,
  );
  go(2017);
  A.note(
    'Snow depth was measured by airborne laser (Airborne Snow Observatory, April 3, 2015, and April 1, 2017), and a snow model calculated how much water it held. The snow stands as high as its water, enlarged 75 times. The chart shows snow courses, where survey crews weigh the snow by hand every spring. Average means 1991 to 2020.',
  );
  A.table(
    ['April', 'Percent of average', 'Snow courses measured'],
    [...Y].reverse().map(([y, v, k]) => [y, `${v}%`, k]),
    'April snowpack, year by year',
  );
}
