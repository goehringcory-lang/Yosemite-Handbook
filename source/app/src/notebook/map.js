// “Written on the spot” on the page Place names: each light on the 3D map is a place that a note describes. The slider
// follows the notes from the oldest to the newest, and the map flies from place to place.
import { H, tip } from '../chart.js';
import { env } from '../kit.js';
import { A, para } from '../tool.js';
import { T, dark, dress, frames, space, whole } from '../gov/ground.js';
import { dateOf, face, notesWithPlace, words } from './notes.js';

const AGES = [
  [1900, 'Before 1900', '#ffb52e'],
  [1922, '1900 to 1921', '#ff7d92'],
  [Infinity, 'Yosemite Nature Notes, from 1922', '#5cbcff'],
];
const ageOf = n => AGES.find(([end]) => n.year < end);
// evening light from the west. Close to the ground the land gets its own colors
const GROUND = `uniform vec3 uVoid;
void main(){if(hidden())discard;vec3 n=normalize(vN);float sun=max(dot(n,normalize(vec3(-.70,.48,-.30))),0.);
 vec3 c=stone()*(vec3(.12,.17,.25)+vec3(.78,.50,.27)*sun);c*=mix(.34,1.,inPark());c=pow(c,vec3(.80));
 vec3 land=texture2D(tSee,vUv).rgb;land*=vec3(.40,.43,.50)+vec3(1.02,.82,.56)*sun;
 c=mix(c,land,1.-smoothstep(12.,40.,distance(cameraPosition,vW)));
 c=mix(c,vec3(1.,.88,.66),border()*.55);c=mix(uVoid,c,middle());gl_FragColor=vec4(c,1.);}`;
// a light: a colored dot with a white rim and a glow around it. The chosen one is larger and sends out a ring
const LIGHT_V = `attribute vec3 col;attribute float big,num;uniform float uPx,uOn;varying vec3 vC;varying float vN,vOn;
void main(){vC=col;vN=num;vOn=1.-step(.5,abs(num-uOn));vec4 m=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*m;gl_PointSize=(42.+7.*big+34.*vOn)*uPx*clamp(46./-m.z,.62,1.3);}`;
const LIGHT_F = `precision highp float;uniform float uTime,uCalm;varying vec3 vC;varying float vN,vOn;
void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;
 float breath=uCalm>.5?1.:.85+.15*sin(uTime*1.4+vN*2.4),glow=exp(-r*r*6.)*.62*breath*(1.-smoothstep(.7,1.,r));
 float t=uCalm>.5?.6:fract(uTime*.4),ring=vOn*smoothstep(.09,.0,abs(r-.30-.62*t))*(1.-t);
 float core=smoothstep(.29,.24,r),rim=core-smoothstep(.22,.17,r);
 gl_FragColor=vec4(mix(vC,vec3(1.),max(rim,ring*.6)),max(core,max(glow,ring)));}`;

export function notesMap(arg) {
  const TR = env.TR,
    list = notesWithPlace(),
    spots = [];
  list.forEach((n, i) => {
    let s = spots.find(q => q.name === n.place.name);
    if (!s) spots.push((s = { ...n.place, at: TR.P(n.place.x, n.place.z, 30), notes: [] }));
    s.notes.push(i + 1);
  });
  const spotOf = n => spots.find(s => s.name === n.place.name);
  A.map();
  A.room(470);
  A.tall(780);
  TR.set();
  dress(GROUND, { uVoid: { value: dark() } });

  // ---------- the lights
  const g = new T.BufferGeometry(),
    put = (name, size, f) => g.setAttribute(name, new T.Float32BufferAttribute(spots.flatMap(f), size)),
    U = {
      uTime: { value: 0 },
      uOn: { value: -1 },
      uCalm: { value: TR.reduced ? 1 : 0 },
      uPx: { value: TR.r.getPixelRatio() },
    };
  put('position', 3, s => [s.at.x, s.at.y, s.at.z]);
  put('col', 3, s => {
    const c = new T.Color(ageOf(list[s.notes[0] - 1])[2]).convertLinearToSRGB();
    return [c.r, c.g, c.b];
  });
  put('big', 1, s => s.notes.length - 1);
  put('num', 1, (s, i) => i);
  const lights = new T.Points(
    g,
    new T.ShaderMaterial({
      vertexShader: LIGHT_V,
      fragmentShader: LIGHT_F,
      uniforms: U,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    }),
  );
  lights.frustumCulled = false;
  lights.renderOrder = 2;
  space().add(lights);
  if (!TR.reduced) frames(dt => (U.uTime.value += dt));
  // the names of the places with the most notes go first: a name that would lie on another one stays away
  const names = first =>
    TR.label(
      [...spots]
        .sort((a, b) => (b === first) - (a === first) || b.notes.length - a.notes.length)
        .map(s => [s.name, s.x, s.z, 260]),
    );

  // ---------- one note, or all of them
  let set, sel, park;
  const all = () => {
    U.uOn.value = -1;
    names();
    if (sel) sel.value = '';
    A.read(
      `${list.length} notes about ${spots.length} places`,
      `Each light is a place that someone described between ${list[0].year} and ${list.at(-1).year}. Select a light, or press Play to follow the writers through the years.`,
    );
  };
  const one = k => {
    const n = list[k - 1],
      s = spotOf(n);
    U.uOn.value = spots.indexOf(s);
    names(s);
    if (sel) sel.value = s.name;
    A.read(n.title, `${s.name}, ${dateOf(n)}`, box => {
      const leaf = H('div', { class: 'nb-leaf' }, box);
      face(leaf, n.writer);
      words(leaf, n);
      if (s.notes.length < 2) return;
      const row = H('div', { class: 'nb-yrs', role: 'group', 'aria-label': `Notes about ${s.name}` }, leaf);
      H('span', {}, row, `${s.notes.length} notes here`);
      s.notes.forEach(i => {
        const b = H('button', { type: 'button', 'aria-pressed': i === k }, row, list[i - 1].year);
        b.addEventListener('click', () => set(i));
      });
    });
    A.address('names.3.' + n.id);
  };
  // the lights near the pointer, in pixels
  const under = (e, reach) => {
    const b = TR.host.getBoundingClientRect(),
      far = s => {
        const [x, y, z] = TR.scr(s.at);
        return z < 1 ? Math.hypot(x - e.clientX + b.left, y - e.clientY + b.top) : Infinity;
      };
    return spots
      .map(s => [far(s), s])
      .filter(q => q[0] < reach)
      .sort((a, b) => a[0] - b[0])[0]?.[1];
  };
  const over = e => {
      const s = under(e, 16);
      TR.host.style.cursor = s ? 'pointer' : '';
      tip(e, s && [s.name, s.notes.length > 1 ? `${s.notes.length} notes` : list[s.notes[0] - 1].title]);
    },
    out = () => tip(null);
  TR.host.addEventListener('pointermove', over);
  TR.host.addEventListener('pointerleave', out);
  A.on(() => {
    TR.host.removeEventListener('pointermove', over);
    TR.host.removeEventListener('pointerleave', out);
    TR.host.style.cursor = '';
  });
  A.click((q, e) => {
    const s = under(e, 26);
    // a second press on the same place shows its next note
    if (s) set(s.notes[(s.notes.indexOf(now) + 1) % s.notes.length]);
  });

  let now = list.findIndex(n => n.id === +(arg || location.hash.split('.')[2])) + 1;
  all();
  park = whole(200, 34, 50);
  set = A.slider({
    min: 0,
    max: list.length,
    v: now,
    label: 'Oldest to newest',
    play: 11000,
    f: v => (v ? String(list[v - 1].year) : 'All'),
    on: v => {
      const was = now;
      now = v;
      if (v) {
        one(v);
        const { x, z } = list[v - 1].place;
        TR.view([x, z + 0.7, 19, 196, 38]);
      } else if (was) {
        all();
        A.address('names.3');
        park();
      }
    },
  });
  A.btn('Next note', () => set((now % list.length) + 1), true);
  sel = A.select(
    'Go to a place',
    [
      ['', 'All places'],
      ...spots
        .map(s => s.name)
        .sort()
        .map(q => [q, q]),
    ],
    now ? list[now - 1].place.name : '',
    v => set(v ? spots.find(s => s.name === v).notes[0] : 0),
  );
  A.legend(AGES.map(([, l, c]) => ({ l, c })));
  A.note(
    'A light has the color of its oldest note and stands at the place the note describes, which is not always where the writer stood. Notes about protected animals, rare plants, and Native village sites are not on this map.',
  );
  A.table(
    ['Year', 'Place', 'Title', 'Note', 'Source'],
    list.map(n => [n.year, n.place.name, n.title, n.text, n.source]),
    'the notes',
  );
}
