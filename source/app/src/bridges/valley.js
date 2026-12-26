// “Find eleven bridges”: the laser scan of Yosemite Valley with the river in blue, and a flight from bridge to bridge.
// The ground and the trees are the ones of the page Under the trees (time3.js). d_bridges.json, map, holds the river, the
// creeks and the roads, in half pixels of that ground (scripts/bridges/map_pack.py).
import { H } from '../chart.js';
import { LZ, img } from '../data.js';
import { T, EX, space } from '../gov/ground.js';
import { alive, env } from '../kit.js';
import { el } from '../picture.js';
import { stepBack } from '../terrain.js';
import { laserMap } from '../time3.js';
import { A, para } from '../tool.js';
import { creditPhoto, photoOf, rows } from './common.js';
import { PLACES, outline } from './places.js';

const LARGER = 4, // the bridges stand on the map so many times larger than they are
  FOOT = 0.0003048, // one foot in km
  MAP = 'Ground: US Geological Survey laser scan, October 2019. River and roads: OpenStreetMap contributors.';

const GROUND = `precision highp float;varying vec2 v;uniform sampler2D t;varying float y;
void main(){vec3 c;if(v.x<-.2){float b=fract(y*5.);c=mix(vec3(.46,.42,.38),vec3(.53,.49,.44),smoothstep(.4,.6,b));}
else c=texture2D(t,v).rgb;gl_FragColor=vec4(c,1.);}`,
  GROUND_V = `varying vec2 v;varying float y;void main(){v=uv;y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  STONE_V = `varying vec3 n;varying vec3 p;void main(){n=normalize(mat3(modelMatrix)*normal);p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  // blocks of slightly different gray, and warm light on the bridge that is selected
  STONE = `precision highp float;varying vec3 n;varying vec3 p;uniform float uHot;uniform float uSize;
float hash(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}
void main(){vec2 q=vec2(p.x+p.z,p.y)/uSize;q.x+=.5*mod(floor(q.y),2.);float s=.86+.28*hash(floor(q));
float l=.52+.62*max(0.,dot(n,normalize(vec3(-.45,.75,.35))));vec3 c=vec3(.80,.78,.73)*s*l;
c=mix(c,vec3(1.,.74,.36)*(.62+.55*l)*s,uHot);gl_FragColor=vec4(c,1.);}`;

let last = null;

// The shaded ground, with the river, the creeks and the roads painted on it
async function painted() {
  const { river, creeks, roads } = LZ('bridges').map,
    ground = await img(LZ('lid').hs),
    c = document.createElement('canvas'),
    x = c.getContext('2d');
  c.width = ground.width;
  c.height = ground.height;
  x.drawImage(ground, 0, 0);
  x.globalCompositeOperation = 'multiply';
  x.fillStyle = '#efe7d3';
  x.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = 'source-over';
  x.scale(0.5, 0.5);
  x.lineCap = x.lineJoin = 'round';
  const trace = L => {
    for (let i = 0; i < L.length; i += 2) i ? x.lineTo(L[i], L[i + 1]) : x.moveTo(L[0], L[1]);
  };
  const lines = (list, color, width) => {
    x.strokeStyle = color;
    x.lineWidth = width;
    x.beginPath();
    list.forEach(trace);
    x.stroke();
  };
  lines(roads, '#f6d9a0', 4.4);
  lines(creeks, '#2f8fd2', 5);
  x.fillStyle = '#2f8fd2';
  x.beginPath();
  river.forEach(shape =>
    shape.forEach(ring => {
      trace(ring);
      x.closePath();
    }),
  );
  x.fill('evenodd');
  x.lineWidth = 2.5;
  x.stroke();
  return c;
}

// The bridges as small stone blocks over the river
function build() {
  const G = space(),
    k = FOOT * LARGER;
  return PLACES.map(b => {
    const s = new T.Shape(outline(b).map(([x, y]) => new T.Vector2(x * k, y * k * EX))),
      wide = 39 * k,
      g = new T.ExtrudeGeometry(s, { depth: wide, bevelEnabled: false, curveSegments: 1 });
    g.translate(0, 0, -wide / 2);
    const m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        vertexShader: STONE_V,
        fragmentShader: STONE,
        side: T.DoubleSide,
        uniforms: { uHot: { value: 0 }, uSize: { value: 5.5 * k } },
      }),
    );
    m.position.copy(env.TR.P(...b.at, 3));
    m.rotation.y = ((90 - b.turn) * Math.PI) / 180;
    G.add(m);
    return m;
  });
}

// One bridge from the side, small enough for a button. The openings of all of them have the same scale
function side(b) {
  const W = 162,
    w = b.long + 2;
  return (
    `<svg viewBox="${-w / 2} -28 ${w} 29" style="width:${((w / W) * 100).toFixed(1)}%" aria-hidden="true">` +
    `<path d="M${outline(b)
      .map(([x, y]) => `${x.toFixed(1)} ${(-y).toFixed(1)}`)
      .join('L')}Z"/></svg>`
  );
}

// The view in which all eleven numbers have room: in a wide window from the south, otherwise from the upper end of the valley
function whole() {
  const a = aspect(),
    s = Math.max(0, 1.3 - a);
  return a > 2.1 ? [27.35, 51.95, 6.1 * Math.max(1, 3.15 / a), 184, 56] : [29, 51.2 + 0.8 * s, 8 + 5 * s, 35 + 25 * s, 36];
}
// How many times wider than high the map is. While the map is still hidden, a guess: show() looks again when it is there
const aspect = () => {
  const { host } = env.TR;
  return host?.clientHeight ? host.clientWidth / host.clientHeight : 1.6;
};

// The camera goes to v: a place in km, how far away, from which direction, and how high, in degrees. The place comes to
// stand left of the middle, or above it on a phone, where the card leaves room
function fly(v, card, now) {
  const { host, cam, c, reduced } = env.TR,
    [x, z, far, from, up] = v,
    w = host.clientWidth,
    h = host.clientHeight,
    d = far * (!card ? 1 : w < h ? 1.5 : w < 1100 ? 1.15 : 1),
    a = (from * Math.PI) / 180,
    e = (up * Math.PI) / 180,
    to = env.TR.P(x, z),
    eye = new T.Vector3(to.x + d * Math.cos(e) * Math.sin(a), to.y + d * Math.sin(e), to.z - d * Math.cos(e) * Math.cos(a)),
    off = !card ? [0, 0] : w > 760 ? [w * 0.13, -h * 0.03] : [0, h * 0.28];
  if (!now && !reduced) return env.TR.flyTo(eye, to, [env.TR.asideNow(), off]);
  env.TR.fly = null;
  env.TR.aside(...off);
  cam.position.copy(eye);
  c.target.copy(to);
  env.TR.dirty = true;
}

export async function valley() {
  const here = alive(),
    solid = !!env.TR.scene, // false where the browser has no 3D graphics
    [x, z, far, from, up] = whole(),
    wait = laserMap([x, z, far / stepBack(aspect()), from, up]);
  let at = last,
    models = [];
  el.mapbtns.hidden = true;
  A.tall(640);
  A.room(430);
  const card = H('section', { class: 'br-card', 'aria-live': 'polite' }, el.view),
    strip = H('div', { class: 'br-strip', role: 'group', 'aria-label': 'Bridge, in the order of the river' }, el.ctl),
    tabs = PLACES.map((b, i) => {
      const q = H('button', { type: 'button', 'aria-pressed': 'false' }, strip);
      q.innerHTML = side(b);
      H('b', {}, q, `${i + 1} ${b.tab}`);
      H('span', {}, q, String(b.year));
      q.addEventListener('click', () => show(at === b.id ? null : b.id));
      return q;
    });
  A.on(() => card.remove());
  A.table(
    ['Bridge, going downstream', 'Built', 'Openings (feet)', 'Cost when built'],
    PLACES.map(b => [b.name, String(b.year), b.open || b.spans.join(', '), b.rows.find(r => r[0] === 'Cost')?.[1] || null]),
    'the bridges',
  );
  write();
  if (!(await wait) || !here()) return;
  if (solid) {
    const skin = env.TR.lid.children[0],
      before = skin.material,
      paint = await painted();
    if (!here()) return;
    const t = new T.CanvasTexture(paint);
    t.anisotropy = 8;
    t.minFilter = T.LinearMipmapLinearFilter;
    skin.material = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { t: { value: t } },
      vertexShader: GROUND_V,
      fragmentShader: GROUND,
    });
    A.on(() => {
      skin.material.dispose();
      skin.material = before;
      t.dispose();
    });
    models = build();
    const { c } = env.TR,
      nearest = c.minDistance;
    c.minDistance = 0.8;
    A.on(() => (c.minDistance = nearest));
    A.click(q => {
      const near = PLACES.map(b => [Math.hypot(q.x - b.at[0], q.z - b.at[1]), b.id]).sort((a, b) => a[0] - b[0])[0];
      if (near[0] < 0.35) show(near[1]);
    });
  }
  show(at, true);

  function show(id, first) {
    at = last = id;
    write();
    models.forEach((m, i) => (m.material.uniforms.uHot.value = PLACES[i].id === at ? 1 : 0));
    if (!solid) return;
    const b = PLACES.find(q => q.id === at);
    env.TR.label(
      PLACES.map((q, i) => {
        const [x, z] = b || !q.aside ? q.at : [q.at[0] + q.aside[0], q.at[1] + q.aside[1]];
        return [b ? `${i + 1} ${q.tab}` : String(i + 1), x, z, 75, 'tag'];
      }),
    );
    fly(b ? [...b.at, ...b.eye] : whole(), !!b, first);
  }
  function write() {
    const b = PLACES.find(q => q.id === at);
    tabs.forEach((q, i) => q.setAttribute('aria-pressed', String(PLACES[i].id === at)));
    card.textContent = '';
    if (!b) {
      A.note(`Each outline shows a bridge from the side. The openings are all at one scale; walls and heights are simplified. On the map the bridges stand four times larger than they are. ${MAP}`);
      A.read('Eleven bridges along nine miles of river', solid ? 'Select a bridge below, or on the map, to fly there.' : 'Select a bridge below.');
      card.hidden = true;
      return;
    }
    const i = PLACES.indexOf(b);
    tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    A.read(b.name, `Built ${b.year}. Number ${i + 1} of ${PLACES.length}, going downstream.`);
    card.hidden = false;
    const q = photoOf(b.photo || b.id);
    H('img', { src: q.u, alt: q.alt, style: `object-position: 50% ${b.crop}%` }, card);
    H('button', { type: 'button', class: 'btn' }, card, solid ? 'Whole valley' : 'Close').addEventListener('click', () => {
      show(null);
      tabs[i].focus({ preventScroll: true });
    });
    const words = H('div', {}, card);
    H('h4', {}, words, b.name);
    para(words, b.p);
    rows(words, b.rows);
    card.scrollTop = 0;
    A.note('');
    creditPhoto(el.note, q);
    el.note.append(`. ${MAP}`);
  }
}
