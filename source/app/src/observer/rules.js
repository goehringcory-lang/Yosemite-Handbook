// Where you may sleep and where a campfire may burn in the wilderness in summer: the park's two rules maps on the 3D map.
import { tip } from '../chart.js';
import { LZ, img } from '../data.js';
import { env, alive } from '../kit.js';
import { A } from '../tool.js';
import { T, clear, dark, dress, whole } from '../gov/ground.js';

const BOTH = '#ff9838',
  COLD = '#5c90ff',
  NONE = '#3f474a';
const GROUND = `uniform sampler2D tRule;uniform float uShow;uniform vec3 uVoid;
void main(){if(hidden())discard;vec2 k=km();vec3 n=normalize(vN);
 vec2 r=texture2D(tRule,vec2(k.x/62.04,k.y/81.)).rg;
 float camp=smoothstep(.42,.58,r.x),fire=smoothstep(.42,.58,r.y);
 float sun=max(dot(n,normalize(vec3(-.45,.78,-.42))),0.);
 vec3 warm=vec3(1.,.50,.14),cold=vec3(.22,.46,1.),no=vec3(.115,.135,.145);
 vec3 c=mix(mix(warm,cold,fire),no,camp);
 // one rule alone: only what it forbids stays dark
 if(uShow>1.5)c=mix(warm,no,fire);else if(uShow>.5)c=mix(vec3(.30,.72,.52),no,camp);
 vec3 s=stone();c=mix(c*c*1.5,c,.45)*mix(vec3(.75),s,.6);
 c*=.24+1.05*sun;
 float edge=max(1.-smoothstep(.0,.10,abs(r.x-.5)),(1.-camp)*(1.-smoothstep(.0,.10,abs(r.y-.5))))*(uShow<.5?1.:0.);
 c=mix(c,vec3(1.),edge*.35);
 c=pow(c,vec3(.62));
 if(inPark()<.5)c=stone()*(.10+.20*sun);
 c=mix(c,vec3(1.),border()*.75);c=mix(uVoid,c,middle());gl_FragColor=vec4(c,1.);}`;
const PLACES = [
  ['Tuolumne Meadows', 48.2, 36.6],
  ['Yosemite Valley', 29.4, 50.9],
  ['Hetch Hetchy', 15.6, 27.9],
  ['Wawona', 23.2, 73.4],
  ['Half Dome', 33.8, 50.4],
  ['Cathedral Lakes', 43.6, 40.3],
  ['Kibbie Lake', 7.6, 15.6],
  ['Mount Lyell', 57.2, 51.4],
  ['Mariposa Grove', 27.4, 75.8],
];

export async function rules() {
  const open = alive(),
    TR = env.TR,
    S = LZ('rules');
  A.map();
  A.tall(500);
  clear();
  TR.set({ labels: PLACES.map(([n, x, z]) => [n, x, z, 160]) });
  const p = await img(S.picture);
  if (!open()) return;
  const c = document.createElement('canvas');
  c.width = p.width;
  c.height = p.height;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(p, 0, 0);
  const seen = x.getImageData(0, 0, c.width, c.height).data,
    tRule = new T.CanvasTexture(c);
  tRule.flipY = false;
  tRule.generateMipmaps = false;
  tRule.minFilter = tRule.magFilter = T.LinearFilter;
  A.on(() => tRule.dispose());
  const U = { tRule: { value: tRule }, uShow: { value: 0 }, uVoid: { value: dark() } };
  dress(GROUND, U);
  const say = {
    0: [
      `Wilderness camping and campfires are allowed on ${Math.round(S.both)}% of the park`,
      `Camping without wood fires is allowed on another ${Math.round(S.sleep)}%. Every overnight wilderness stay requires a wilderness permit.`,
    ],
    1: [
      `Wilderness camping is closed on ${Math.round(S.camp)}% of the park in summer`,
      'To protect heavily visited areas, campers must pitch tents at least one trail mile from any road and four miles from Yosemite Valley, Tuolumne Meadows, Glacier Point, Hetch Hetchy, and Wawona.',
    ],
    2: [
      `Campfires are prohibited on ${Math.round(S.fire)}% of the park`,
      'Above 9,600 feet, trees grow so slowly that campfires consume wood faster than forests can replace it. Fires are also prohibited at Half Dome, Cathedral Lakes, and near Kibbie Lake.',
    ],
  };
  const LEG = {
    0: [
      { c: BOTH, l: 'Camping and fire in an existing ring' },
      { c: COLD, l: 'Camping only (no campfires)' },
      { c: NONE, l: 'No wilderness camping' },
    ],
    1: [
      { c: '#8fdcb8', l: 'Wilderness camping with permit' },
      { c: NONE, l: 'No wilderness camping' },
    ],
    2: [
      { c: BOTH, l: 'Fire in an existing ring' },
      { c: NONE, l: 'No campfires' },
    ],
  };
  const show = k => {
    U.uShow.value = +k;
    TR.dirty = true;
    A.read(...say[k]);
    A.legend(LEG[k]);
  };
  A.seg(
    [
      ['0', 'Both rules'],
      ['1', 'Camping'],
      ['2', 'Campfires'],
    ],
    '0',
    show,
  );
  show('0');
  whole(236, 32, 50, 6);
  A.note(
    'From Yosemite National Park summer wilderness map layers (2022 and 2023). Percentages are this project’s calculation. Map layers generalize regulations, and temporary fire restrictions during dry periods go further. Always follow the rules on your permit and guidance from park rangers.',
  );
  A.table(
    ['Summer wilderness rules', 'Share of park'],
    [
      ['Wilderness camping and campfires allowed', S.both + '%'],
      ['Wilderness camping allowed, no campfires', S.sleep + '%'],
      ['No wilderness camping', S.camp + '%'],
    ],
  );
  const over = e => {
    const q = TR.pick(e);
    if (!q) return tip(null);
    const i = (Math.floor((q.z / 81) * c.height) * c.width + Math.floor((q.x / 62.04) * c.width)) * 4;
    tip(
      e,
      !env.D.parkm[Math.min(2024, Math.floor(q.z * 25)) * 1550 + Math.min(1549, Math.floor(q.x * 25))]
        ? null
        : seen[i] > 127
          ? ['No wilderness camping', 'Developed campgrounds follow separate rules']
          : seen[i + 1] > 127
            ? ['Wilderness camping with a permit', 'No campfires']
            : ['Wilderness camping with a permit', 'Campfire allowed in an existing ring'],
    );
  };
  const out = () => tip(null);
  TR.host.addEventListener('pointermove', over);
  TR.host.addEventListener('pointerleave', out);
  A.on(() => {
    TR.host.removeEventListener('pointermove', over);
    TR.host.removeEventListener('pointerleave', out);
  });
}
