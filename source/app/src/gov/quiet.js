// The sound map of the park on a summer day: what wind and water make alone, and what people add. A tap says how much of
// the sounds around you is left to hear.
import { H, tip } from '../chart.js';
import { LZ, un } from '../data.js';
import { env, alive, canvas, words, calm } from '../kit.js';
import { A } from '../tool.js';
import { el } from '../picture.js';
import { T, dark, dress, frames, whole } from './ground.js';

const PLACES = [
  ['Yosemite Valley', 28.5, 51.7],
  ['Tuolumne Meadows', 48.4, 36.1],
  ['Hetch Hetchy', 16.96, 27.14],
  ['Wawona', 22.8, 73.3],
  ['Crane Flat', 13.8, 50.2],
];
// contour lines of equal loudness run from loud to quiet places, like the sound itself
const GROUND = `uniform sampler2D tSound;uniform vec3 uVoid;uniform float uTime,uWild,uAdd,uW,uH,uQuiet;uniform vec2 uSpot;
void main(){if(hidden())discard;vec2 k=km();vec3 n=normalize(vN);vec4 s=texture2D(tSound,vec2(k.x/uW,k.y/uH));
 float wild=s.r*25.5+20.,add=max(s.g*25.5,0.);
 float light=.35+.65*max(dot(n,normalize(vec3(-.5,.62,-.6))),0.);
 vec3 rock=stone()*light*vec3(.13,.17,.22);
 float a=smoothstep(23.5,33.,wild),b=smoothstep(.6,8.5,add);
 float wa=fract(wild*.9+uTime*.22),wb=fract(add*.8+uTime*.34);
 float ra=smoothstep(.0,.35,wa)*smoothstep(1.,.62,wa),rb=smoothstep(.0,.35,wb)*smoothstep(1.,.62,wb);
 vec3 c=rock+uWild*vec3(.10,.55,.72)*light*(a*.75+a*ra*.55+.05)
  +uAdd*mix(vec3(.95,.38,.10),vec3(1.,.80,.42),b)*light*(b*1.05+smoothstep(0.,.25,b)*rb*.42);
 c=mix(c,vec3(1.,.93,.70),border()*.6);c*=mix(.5,1.,inPark());
 float d=length(k-uSpot);c+=vec3(1.)*uQuiet*(smoothstep(.10,.0,abs(d-1.6))+.6*smoothstep(.08,.0,abs(d-1.6*fract(uTime*.4)))*(1.-fract(uTime*.4)));
 c=mix(uVoid,c,middle());gl_FragColor=vec4(pow(c,vec3(.86)),1.);}`;

export async function quiet() {
  const open = alive(),
    TR = env.TR,
    S = LZ('quiet'),
    n = S.w * S.h;
  A.map();
  A.tall(520);
  TR.set({ labels: PLACES.map(p => [...p, 160]) });
  const [all, wild] = await Promise.all([un(S.all), un(S.wild)]);
  if (!open()) return;
  for (const b of [all, wild])
    for (let j = 0; j < S.h; j++) for (let i = 1; i < S.w; i++) b[j * S.w + i] += b[j * S.w + i - 1];
  const rgba = new Uint8Array(n * 4);
  for (let q = 0; q < n; q++)
    rgba.set([wild[q] ? wild[q] - 1 : 0, wild[q] ? Math.max(0, all[q] - wild[q]) : 0, 0, 255], q * 4);
  const tSound = new T.DataTexture(rgba, S.w, S.h, T.RGBAFormat);
  tSound.minFilter = tSound.magFilter = T.LinearFilter;
  tSound.needsUpdate = true;
  A.on(() => tSound.dispose());
  const U = {
    tSound: { value: tSound },
    uVoid: { value: dark() },
    uTime: { value: 0 },
    uWild: { value: 1 },
    uAdd: { value: 1 },
    uW: { value: S.w * S.cell },
    uH: { value: S.h * S.cell },
    uSpot: { value: new T.Vector2(-99, -99) },
    uQuiet: { value: 0 },
  };
  dress(GROUND, U);
  let aim = [1, 1];
  frames(dt => {
    if (calm()) return false;
    U.uTime.value += dt;
    U.uWild.value += (aim[0] - U.uWild.value) * Math.min(1, dt * 4);
    U.uAdd.value += (aim[1] - U.uAdd.value) * Math.min(1, dt * 4);
    return true;
  });
  const at = (x, z) => {
    const q = Math.floor(z / S.cell) * S.w + Math.floor(x / S.cell);
    return x < 0 || z < 0 || x >= S.w * S.cell || z >= S.h * S.cell || !wild[q]
      ? null
      : { wild: S.low + (wild[q] - 1) * S.step, add: Math.max(0, (all[q] - wild[q]) * S.step) };
  };

  // the strip: how much of the park hears how much of us
  const box = H('div', { class: 'under-map low' }, el.view);
  A.on(() => box.remove());
  const top = S.share.findLastIndex(v => v > 0.05),
    cells = S.share.slice(0, top + 1),
    most = Math.max(...cells),
    tint = i => `hsl(${34 - i * 2.4} 96% ${64 - i * 2.6}%)`;
  const lay = W => ({ x0: W < 560 ? 14 : 24, x1: W - (W < 560 ? 14 : 24) });
  const g = canvas(
    box,
    (x, W, Hh) => {
      x.clearRect(0, 0, W, Hh);
      const { x0, x1 } = lay(W),
        one = (x1 - x0) / cells.length,
        foot = Hh - 25;
      cells.forEach((s, i) => {
        const h = Math.max(1.5, (s / most) * (foot - 46));
        x.fillStyle = tint(i);
        x.beginPath();
        x.roundRect(x0 + i * one + 2, foot - h, one - 4, h, [4, 4, 0, 0]);
        x.fill();
        if (s >= 1)
          words(x, `${Math.round(s)}%`, x0 + (i + 0.5) * one, foot - h - 5, {
            s: 15,
            w: 600,
            a: 'center',
            c: '#eef4f1',
          });
        words(x, W < 560 ? String(i) : `${i} to ${i + 1} dB`, x0 + (i + 0.5) * one, Hh - 6, {
          s: 15,
          w: 500,
          a: 'center',
          c: '#a3b5b2',
        });
      });
      words(
        x,
        W < 560 ? 'Added decibels, by share of the park' : 'Decibels added by people, by share of the park',
        x0,
        18,
        { s: 15, w: 600, c: '#dfeaf0' },
      );
    },
    { 'aria-label': 'Decibels added by people, by share of the park' },
  );
  g.cv.addEventListener('pointerleave', () => tip(null));

  const say = () => {
    if (aim[0] && aim[1])
      A.read(
        'What visitors hear on a summer day',
        'Blue marks wind and water. Orange marks what people add: vehicles, aircraft, and voices.',
      );
    else if (aim[0]) A.read('Natural sound alone', 'Loudest low in the river canyons, quietest at high elevations.');
    else A.read('Human sound alone', 'Sound from roads and aircraft carries far.');
  };
  A.seg(
    [
      ['both', 'All sound'],
      ['wild', 'Natural sound'],
      ['add', 'Human sound'],
    ],
    'both',
    k => {
      aim = { both: [1, 1], wild: [1, 0], add: [0, 1] }[k];
      if (calm()) [U.uWild.value, U.uAdd.value] = aim;
      U.uQuiet.value = 0;
      TR.dirty = true;
      say();
    },
  );
  A.click(({ x, z }) => {
    const s = at(x, z);
    if (!s) return;
    U.uSpot.value.set(x, z);
    U.uQuiet.value = 1;
    TR.dirty = true;
    const left = 10 ** (-s.add / 10),
      [wild, add] = [s.wild, s.add].map(Math.round); // whole numbers that add up
    A.read(
      add ? `People add ${add} decibel${add === 1 ? '' : 's'} here` : 'Almost entirely natural sound here',
      `${wild} decibels of natural sound, ${wild + add} with human sound. ` +
        (left > 0.995
          ? 'A faint sound carries as far as it naturally would.'
          : `A faint sound can be heard across only ${Math.round(left * 100)}% of its natural area.`),
    );
  });
  say();
  whole(232, 32, 42, 6, box);
  A.note(
    'From a National Park Service computer model built on 1.5 million hours of recordings nationwide. It shows a typical daytime hour in summer, in calm weather, and may be off by a few decibels at any one location. The moving lines are illustrated. An added 3 decibels cuts the area where a natural sound can be heard in half; an added 10 decibels leaves one-tenth.',
  );
}
