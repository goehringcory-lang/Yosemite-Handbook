// The 82 springs that the national water map knows in the park, on the 3D map: drops of light where water leaves the ground.
import { H, tip, fmt } from '../chart.js';
import { LZ } from '../data.js';
import { env, canvas, words } from '../kit.js';
import { A } from '../tool.js';
import { el } from '../picture.js';
import { T, clear, dark, dress, frames, space, whole } from '../gov/ground.js';

const NAMED = {
  'Soda Springs': [
    'Soda Springs, 8,600 feet',
    'Cold, naturally carbonated water near the Tuolumne River. People once baked biscuits with it in place of baking powder. In August 1909, it flowed at one gallon per minute.',
    [49.36, 35.99, 9, 205, 26],
  ],
  'Fern Spring': [
    'Fern Spring, 3,900 feet',
    'Drivers stop at this small pool on the way into Yosemite Valley. In 1936, local Native American people, residents, young men of the Civilian Conservation Corps, and the National Park Service built its rock garden.',
    [22.8, 53.2, 7.5, 262, 34],
  ],
  'Black Spring': [
    'Black Spring, 3,920 feet',
    'One of Yosemite Valley’s best-known springs in the early 1900s, supplying water for people and horses. It actually consists of two springs.',
    [22.8, 53.2, 7, 285, 38],
  ],
  'Iron Spring': [
    'Iron Spring, 4,000 feet',
    'Iron-feeding bacteria stain this spring rusty red as water seeps through old rockfall and glacial debris below Mirror Lake. An 1883 map calls it Chalybeate Spring, an older name for iron-rich water.',
    [32.48, 50.54, 7, 262, 32],
  ],
};
const GROUND = `uniform vec3 uVoid;uniform float uTime;
void main(){if(hidden())discard;vec3 n=normalize(vN);float sun=max(dot(n,normalize(vec3(-.45,.72,-.50))),0.);
 vec3 c=stone()*vec3(.17,.235,.27)*(.30+1.15*sun);c*=mix(.38,1.,inPark());
 c=pow(c,vec3(.78));
 // close to a spring the land gets its own colors, as in the last light of a day
 vec3 land=texture2D(tSee,vUv).rgb;land=land*(.42+.80*sun)*vec3(.84,.94,1.04);
 c=mix(c,land,1.-smoothstep(11.,34.,distance(cameraPosition,vW)));c=mix(c,vec3(.75,.92,1.),border()*.6);c=mix(uVoid,c,middle());gl_FragColor=vec4(c,1.);}`;
const DROP_V = `attribute float seed,big;uniform float uTime,uPx,uCalm;varying float vS;varying float vB;
void main(){vS=seed;vB=big;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;
 gl_PointSize=(46.+34.*big)*uPx*clamp(46./-m.z,.55,1.5);}`;
const DROP_F = `precision highp float;varying float vS,vB;uniform float uTime,uCalm;
void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;
 float t=uCalm>.5?.35:fract(uTime*.28+vS);float ring=smoothstep(.10,.0,abs(r-t*.92))*(1.-t);
 float core=smoothstep(.20,.08,r)+.55*exp(-r*r*16.);
 vec3 c=mix(vec3(.34,.80,1.),vec3(.78,.96,1.),core);gl_FragColor=vec4(c*(core+ring*.75),1.);}`;

export function springs() {
  const TR = env.TR,
    S = LZ('springs');
  A.map();
  A.tall(500);
  A.room(430);
  clear();
  const U = { uVoid: { value: dark() }, uTime: { value: 0 } };
  dress(GROUND, U);
  const G = space(),
    g = new T.BufferGeometry(),
    at = S.map(([x, z, , name]) => TR.P(x, z, name ? 40 : 25));
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      at.flatMap(v => [v.x, v.y, v.z]),
      3,
    ),
  );
  g.setAttribute(
    'seed',
    new T.Float32BufferAttribute(
      S.map((_, i) => (i * 0.618) % 1),
      1,
    ),
  );
  g.setAttribute(
    'big',
    new T.Float32BufferAttribute(
      S.map(q => (q[3] ? 1 : 0)),
      1,
    ),
  );
  const uCalm = { value: TR.reduced ? 1 : 0 },
    drops = new T.Points(
      g,
      new T.ShaderMaterial({
        vertexShader: DROP_V,
        fragmentShader: DROP_F,
        uniforms: { uTime: U.uTime, uCalm, uPx: { value: TR.r.getPixelRatio() } },
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
  drops.frustumCulled = false;
  drops.renderOrder = 2;
  G.add(drops);
  if (!TR.reduced)
    frames(dt => {
      U.uTime.value += dt;
      return true;
    });
  // only: the one name to show, or all of them
  const signs = only => TR.label(S.filter(q => (only ? q[3] === only : q[3])).map(q => [q[3], q[0], q[1], 220]));
  TR.set();
  signs();

  // how high they lie: one bar for every 1,000 feet
  const step = 1000,
    first = 3000,
    bins = Array.from(
      { length: 8 },
      (_, i) => S.filter(q => q[2] >= first + i * step && q[2] < first + (i + 1) * step).length,
    ),
    box = H('div', { class: 'under-map low' }, el.view);
  A.on(() => box.remove());
  const draw = (x, W, Hh) => {
    x.clearRect(0, 0, W, Hh);
    const slim = W < 560,
      l = slim ? 14 : 24,
      w = (W - l * 2) / bins.length,
      foot = Hh - 25,
      most = Math.max(...bins);
    bins.forEach((n, i) => {
      const h = (n / most) * (foot - 44);
      x.fillStyle = '#58c0f0';
      x.beginPath();
      x.roundRect(l + i * w + 3, foot - h, w - 6, h, [4, 4, 0, 0]);
      x.fill();
      words(x, n, l + (i + 0.5) * w, foot - h - 5, { s: 15, w: 650, a: 'center', c: '#e4f4fb' });
      words(x, slim ? `${3 + i}` : `${fmt(first + i * step)} ft`, l + (i + 0.5) * w, Hh - 6, {
        s: 15,
        w: 500,
        a: 'center',
        c: '#a3b5b2',
      });
    });
    words(x, slim ? 'Springs by elevation (1,000 ft)' : 'Mapped springs by elevation', l, 18, {
      s: 15,
      c: '#dfeaf0',
      halo: 'rgba(6,13,16,.7)',
    });
  };
  canvas(box, draw, { 'aria-label': 'Number of mapped springs for each 1,000-foot elevation band' });

  const all = () =>
    A.read(
      '82 mapped springs, plus more than 80 once missing',
      'In 2022, the park began its first comprehensive spring survey. Groundwater emerges here cold and steady long after the snowpack melts.',
    );
  const show = k => {
    if (k === 'all') {
      signs();
      all();
      return park();
    }
    const [title, more, view] = NAMED[k];
    TR.view(view);
    TR.turn(false);
    signs(k);
    A.read(title, more);
  };
  A.seg([['all', 'All'], ...Object.keys(NAMED).map(k => [k, k])], 'all', show);
  all();
  const park = whole(236, 30, 48, 6, box);
  A.legend([]);
  A.note(
    'Springs from the US Geological Survey national water map as shown by Yosemite National Park. Springs found during the park’s 2022 survey are omitted here because some shelter rare plants. Drops are drawn much larger than actual spring size.',
  );
  A.table(
    ['Spring', 'Elevation (feet)'],
    S.map(q => [q[3] || 'Unnamed on map', q[2]]),
    'the springs',
  );
  const over = e => {
    const b = TR.host.getBoundingClientRect(),
      px = e.clientX - b.left,
      py = e.clientY - b.top;
    let near = 15,
      best = -1;
    at.forEach((v, i) => {
      const [a, c, z] = TR.scr(v),
        d = Math.hypot(a - px, c - py);
      if (z < 1 && d < near) {
        near = d;
        best = i;
      }
    });
    tip(e, best < 0 ? null : [S[best][3] || 'Unnamed spring', `${fmt(S[best][2])} feet above sea level`]);
  };
  const out = () => tip(null);
  TR.host.addEventListener('pointermove', over);
  TR.host.addEventListener('pointerleave', out);
  A.on(() => {
    TR.host.removeEventListener('pointermove', over);
    TR.host.removeEventListener('pointerleave', out);
  });
}
