// Scenes for the second half of the human story: names, Muir's ice, Hetch Hetchy, rangers, changed minds and crowds
import { H, S, fmt, frame, mark } from './chart.js';
import { env, canvas, css, clamp, rng, disc, words, steps, quote, num, headRoom, MONTH, MO } from './kit.js';
import { LZ, img } from './data.js';
import { quiz } from './quiz.js';
import { get } from './guide.js';
const A = new Proxy({}, { get: (_, k) => env.A[k] });
// ---- names on the map
const GP = {
  n: ['Native words recorded by outsiders', '#d9791a'],
  a: ['Soldiers', '#2f86d6'],
  s: ['Scientists', '#9a74e0'],
  w: ['Working people', '#35a873'],
  o: ['Others', '#e4e8e2'],
};
export function nameMap({ only } = {}) {
  const T = env.TR,
    N = env.D.names;
  let f = only || '',
    L = [],
    k = -1,
    sel;
  A.map();
  T.set({ relief: 0.45, mask: false });
  T.view([31.5, 41, 86, 180, 54]);
  const draw = () => {
    T.points(L.map(n => ({ x: n[1], z: n[2], s: n === N[k] ? 21 : 11, c: GP[n[3]][1], n })));
    T.label(k >= 0 ? [[N[k][0], N[k][1], N[k][2]]] : []);
  };
  const show = (i, fly) => {
    k = i;
    const n = N[i];
    if (sel) sel.value = i;
    draw();
    if (fly) T.view([n[1], n[2] + 1.2, 30, 184, 44]);
    A.read(n[0], n[4]);
    A.note(`${n[5]}.`);
  };
  const list = () => {
    L = N.filter(n => !f || n[3] === f);
    const o = document.querySelector('#ctl .sel');
    o && o.remove();
    sel = A.select(
      'Select a name',
      [['', 'Choose…'], ...L.map(n => [N.indexOf(n), n[0]]).sort((a, b) => (a[1] < b[1] ? -1 : 1))],
      k < 0 ? '' : k,
      v => v !== '' && show(+v, true),
    );
  };
  if (!only)
    A.seg(
      [
        ['', 'All'],
        ['n', 'Native words'],
        ['a', 'Soldiers'],
        ['s', 'Scientists'],
        ['w', 'Working people'],
        ['o', 'Others'],
      ],
      f,
      v => {
        f = v;
        k = -1;
        list();
        draw();
        T.view([31.5, 41, 86, 180, 54]);
        A.read(`${L.length} names`, 'Select a point.');
      },
    );
  A.btn(
    'Next name',
    () => {
      const s = [...L].sort((a, b) => a[1] - b[1]),
        j = s.indexOf(N[k]);
      show(N.indexOf(s[(j + 1) % s.length]), true);
    },
    true,
  );
  list();
  A.click(q => {
    let b = null,
      d = 4;
    L.forEach(n => {
      const e = Math.hypot(n[1] - q.x, n[2] - q.z);
      if (e < d) {
        d = e;
        b = n;
      }
    });
    b && show(N.indexOf(b));
  });
  A.hover(p => p.n && [p.n[0]]);
  if (!only) A.legend(Object.values(GP).map(([l, c]) => ({ l, c })));
  const h = location.hash.split('.')[2];
  if (!only && N[+h]) show(+h, true);
  else {
    draw();
    A.read(
      `${L.length} names`,
      only
        ? 'All named by US Army patrols, 1891 to 1914. Select a point.'
        : 'Select a point, or use Next name to move from west to east.',
    );
  }
  A.table(
    ['Name', 'Origin', 'Story', 'Source'],
    L.map(n => [n[0], GP[n[3]][0], n[4], n[5]]),
  );
}
// two invented stories for each name. The true one comes from the names list
const FAKE = {
  'Dog Lake': [
    'From above, the lake resembles a sitting dog.',
    'Soldiers trained their dogs along this shore.',
    'A mapmaker found a lost sheepdog here with her puppies.',
  ],
  'Clouds Rest': [
    'A poet wrote the name in a hotel guest book.',
    'A climber slept on the summit and woke above the clouds.',
    'A party hurried back to camp because clouds had settled on the summit.',
  ],
  'Tioga Pass': [
    'It was named for a mule that died there.',
    'It was formed from the first letters of five miners’ names.',
    'Miners brought the word with them from New York.',
  ],
  'May Lake': [
    'Ice melts on the lake in May.',
    'Surveyors first mapped it in May.',
    'A mapmaker named it for the woman he married.',
  ],
  'Royal Arches': [
    'A British prince painted them in 1860.',
    'Early travelers compared them to a church in London.',
    'A soldier who was a Freemason named them for a rank in his lodge.',
  ],
  'Sing Peak': [
    'Wind sings through the notch at the summit.',
    'Soldiers sang there at the end of a long patrol.',
    'It carries the name of the man who cooked for the mapmakers.',
  ],
  'Liberty Cap': [
    'It was named for the nation’s hundredth birthday.',
    'A soldier lost his cap on the summit.',
    'The governor compared it with the cap on a half-dollar.',
  ],
  'Young Lakes': [
    'They were the last lakes left behind by retreating ice.',
    'Three young rangers stocked them with trout.',
    'An officer named Young started as a private and rose to US Army chief of staff.',
  ],
  'Glen Aulin': [
    'Two surveyors, Glen and Aulin, camped there.',
    'It was a hotel owner’s hometown.',
    'It is Gaelic for a beautiful valley.',
  ],
  'Regulation Peak': [
    'It matched the exact elevation the Army required for a signal station.',
    'Troops drilled on its flat summit.',
    'A soldier tacked a copy of the park rules to a tree on the neighboring summit.',
  ],
};
// ---- Muir's stakes. pos: part of the way across from the east bank, part of the way down; inches in 46 days
const STK = {
  a: {
    n: '1872, Maclure',
    s: [
      [0.09, 0.4, 11],
      [0.21, 0.4, 18],
      [0.35, 0.4, 34],
      [0.5, 0.4, 47],
      [0.47, 0.16, 40],
    ],
    w: 1,
    r: 'Measured by John Muir and Galen Clark from August 21 to October 6, 1872.',
  },
  b: {
    n: '2012, Maclure',
    s: [[0.5, 0.4, 46]],
    w: 0.62,
    r: 'Measured by Greg Stock and Robert Anderson during the same weeks of the melt season, averaging about one inch per day.',
  },
  c: {
    n: '2012, Lyell',
    s: [[0.5, 0.4, 0]],
    w: 0.74,
    r: 'Stakes in the neighboring Lyell Glacier did not move at all in four years; the ice had grown too thin to flow.',
  },
};
// ---- three ideas about how the Valley was made
const IDEA = ['The floor dropped', 'Ice carved it', 'Rivers cut it first'];
const CASE = [
  [
    'The walls rise sheer from a flat valley floor.',
    'No river in California had carved a valley like this.',
    1,
    'This was Josiah Whitney’s strongest evidence; it looks like a dropped block of rock. Yet the flat floor is only a surface lid covering up to about 2,000 feet of sand, gravel, and lake mud in a basin excavated by glacial ice.',
  ],
  [
    'High on the granite, broad patches shine like glass.',
    'Fine scratches across them all run the same way, down the canyon.',
    1,
    'Grit-laden ice created this glacial polish; rivers do not polish rock in long, parallel lines. Muir examined these surfaces with a lens and recognized what he saw.',
  ],
  [
    'Side streams end in midair and plunge over the edge.',
    'Both Yosemite Creek and Bridalveil Creek arrive high above the Merced River.',
    [1, 2],
    'The main valley was carved far deeper than its side valleys, leaving them hanging. Rivers began the cutting, and glaciers greatly enlarged it. Either answer fits the evidence.',
  ],
  [
    'Near the rim, the granite is rough, split, and deeply weathered.',
    'No glacial polish appears up there.',
    2,
    'The last glacier never reached the rim; most of the canyon’s depth already existed before it arrived. This was evidence Muir did not want to see.',
  ],
  [
    'Low ridges of mixed boulders cross the valley floor near El Capitan and Bridalveil.',
    'Some of those boulders originated high in the park.',
    1,
    'A glacier drops mixed rubble along its melting edge as moraines. The last glacier ended roughly here, though its exact terminus remains debated.',
  ],
  [
    'Below Yosemite Valley, the canyon continues as a deep, narrow V-shaped gorge.',
    'You drive through this gorge on the way to El Portal.',
    2,
    'The last glacier never reached that far, yet the canyon is still thousands of feet deep. Given a few million years, a river can carve deeply on its own.',
  ],
  [
    'Stakes driven into a glacier in 1872 moved up to 47 inches in 46 days.',
    'That glacier lies high in the park, below Mount Maclure.',
    1,
    'This was Muir’s finest piece of fieldwork, proving that living glaciers exist here. Even so, proving that ice moves does not by itself prove that glaciers carved Yosemite Valley.',
  ],
];
// ---- Hetch Hetchy: what people said in 1912 and 1913
const SAY = {
  yes: [
    [
      'As we all know, there is no use of water that is higher than the domestic use.',
      'Gifford Pinchot, former chief of the US Forest Service',
    ],
    ['The needs of San Francisco are pressing and urgent.', 'James Phelan, former mayor of San Francisco'],
    [
      'Not one hundredth of 1 per cent of the people of the United States will ever go in there.',
      'Senator Robert La Follette of Wisconsin',
    ],
  ],
  no: [
    [
      'The city could get water anywhere along the Sierra if she would pay for it.',
      'Robert Underwood Johnson, magazine editor',
    ],
    [
      'There will not be any reason to go in there, except for people who want to go in and look at the lake.',
      'Edmund Whitman, attorney for park defenders',
    ],
    ['No holier temple has ever been consecrated by the heart of man.', 'John Muir'],
  ],
};
// ---- decisions from the superintendent's chair. [year, question, what people knew, choices, index of what was done, what was done, how it turned out]
const DEC = [
  [
    '1865',
    'People here have always set fires in late summer. Will you allow it?',
    'You were taught that fire destroys forests. A report written this year lists fires set by “Indians and others” among damage done to Yosemite Valley. Yet the people lighting them keep the oaks open and the meadows clear.',
    ['Forbid the fires', 'Let them burn'],
    0,
    'Officials stopped cultural burning, and crews later tried to extinguish every fire of any kind.',
    'Forests thickened and fuels built up for about a century. Since 1970, crews have lit prescribed fires in Yosemite. In December 2025, Tribal crews lit the first burn of a new cultural burning program called Little Fires.',
  ],
  [
    '1881',
    'A stagecoach company wants to cut a tunnel through a living giant sequoia.',
    'The road to the big trees needs paying customers, and a stagecoach driving through a tree will make every newspaper. The tree is already ancient and will probably survive.',
    ['Let them cut it', 'Leave the tree whole'],
    0,
    'Workers cut the tunnel. For 88 years visitors drove through the Wawona Tree, first in stagecoaches and later in cars.',
    'It fell in the winter of 1968 to 1969 at about 2,100 years old. Some giant sequoias live past 3,000 years.',
  ],
  [
    '1924',
    'A cattle disease has reached deer in the forest bordering the park.',
    'It could devastate ranchers across California. The only known way to stop it is to kill every deer in the area.',
    ['Kill the deer', 'Wait and watch'],
    0,
    'Crews killed more than 20,000 deer along the park’s west side in 1924 and 1925.',
    'The disease was stopped. Deer remained scarce in northern Yosemite for years before returning to typical numbers by the 1950s.',
  ],
  [
    '1932',
    'Hundreds of people gather nightly to watch bears eat garbage under electric lights.',
    'It is one of summer’s top attractions, and rangers give talks there. About 60 bears now live where three or four could feed themselves naturally, and the hospital treats frequent scratches and bites.',
    ['Keep the show', 'End it'],
    0,
    'The show continued for eight more years before ending in autumn 1940, when rangers trapped and relocated 45 bears.',
    'The habit outlasted the show. In 1998, Yosemite recorded about 1,600 bear incidents. Steel food lockers and steady visitor education brought that number down to 34 in 2025.',
  ],
  [
    '1949',
    'A small moth has turned miles of lodgepole pine gray.',
    'Trees are dying across the Tuolumne Meadows area, and a powerful new insecticide called DDT is on the market.',
    ['Spray it', 'Leave the forest alone'],
    0,
    'Crews sprayed 20 acres with DDT without success. In 1953, airplanes spread it over 11,000 acres with little effect. Other chemicals killed the moth, and spraying continued into the 1980s.',
    'The moth is native and has always surged in cycles. Today managers leave it alone, and the gray trunks remain part of that forest’s story.',
  ],
  [
    '1955',
    'Anglers want trout in high-country lakes that naturally have no fish.',
    'People have carried fish into high lakes since 1877, pleasing thousands of visitors. In 1924 two scientists wrote that fish in a lake “sooner or later nearly or quite eliminates the frogs,” yet few people noticed.',
    ['Keep stocking', 'Stop'],
    0,
    'Stocking continued until 1990.',
    'Trout ate tadpoles and most aquatic insects, silencing lake after lake where frogs once lived. Crews now remove trout from select lakes so native frogs can return.',
  ],
  [
    '1968',
    'Every summer night at 9 pm, a bonfire is pushed off Glacier Point as thousands watch.',
    'Visitors love it, yet crowds jam roads, trample meadows, and leave as soon as it ends. The spectacle is nearly a century old, and it is not natural.',
    ['End it', 'Keep it'],
    0,
    'The final Firefall took place on January 25, 1968. The National Park Service director said it was as fitting here as “horns on a rabbit.”',
    'People still gather to see firelight on a cliff. Each February, the setting sun illuminates Horsetail Fall. In 2022 more than 2,400 people came on a single evening; in 2017 part of the riverbank collapsed under the crowd.',
  ],
  [
    'Now',
    'Severe wildfires have killed entire groves of giant sequoias, leaving few seedlings in some places. Should managers plant new trees in wilderness?',
    'Federal law directs that wilderness remain untrammeled. Without help, some groves may not recover; with planting, wilderness becomes partly a garden.',
    ['Plant them', 'Leave it to nature'],
    null,
    'This is happening to the south in Sequoia and Kings Canyon National Parks, where crews began planting in 2023 and several groups sued to stop it.',
    'No one knows yet how it will turn out. Future generations will question our choices, whatever we do.',
  ],
];
const BARS = [
  ['Pushing a bonfire off Glacier Point', 1872, 1968, 'About 1872 to 1968, with breaks'],
  ['Stocking fish in fishless lakes', 1877, 1990, '1877 to 1990'],
  ['Driving through a living sequoia', 1881, 1969, '1881 until it fell in the winter of 1968 to 1969'],
  ['Dredging Mirror Lake', 1889, 1971, 'A low dam in 1889, then dredging until 1971'],
  ['Suppressing every wildfire', 1890, 1970, 'About 1890 to 1970'],
  ['Paying bounties for mountain lions', 1907, 1963, 'State bounty, 1907 to 1963'],
  ['Keeping elk in a fenced pen', 1921, 1933, 'About 1921 to 1933'],
  ['Feeding garbage to bears as a show', 1923, 1940, 'Lighted feeding platform, 1923 to 1940'],
  ['Spraying the lodgepole forest', 1949, 1985, '1949 into the 1980s'],
];
// ---- visits before the park kept count, from Hutchings
const EARLY = [
  147, 369, 438, 502, 623, 1122, 1735, 2137, 2354, 2530, 2711, 2423, 1917, 1392, 1183, 1385, 1897, 2173, 2525, 2831,
  2408, 2590, 4000,
];

export const HS3 = {
  names_map: () => nameMap(),
  names_game() {
    const N = env.D.names,
      P = LZ('pics').pics;
    A.pane(
      h =>
        quiz(
          h,
          Object.keys(FAKE).map(k => {
            const i = N.findIndex(n => n[0] === k);
            return {
              k,
              t: 'Why does it have that name?',
              o: FAKE[k],
              a: 2,
              r(b) {
                H('p', {}, b, N[i][4]);
                H('p', { class: 'dim' }, b, `${N[i][5]}. We made up the other two.`);
                const g = H('button', { type: 'button', class: 'btn' }, b, 'Find it on the map');
                g.addEventListener('click', () => A.go('names.1.' + i));
              },
            };
          }),
          {
            yes: 'Yes, that is the true story.',
            no: 'We invented that one.',
            end(m, n, t) {
              H('strong', { class: 'qz-k' }, m, `${n} of ${t}`);
              H('h3', {}, m, n > 7 ? 'You could lead the names walk.' : n > 4 ? 'Good ear.' : 'They fool most people.');
              H(
                'p',
                {},
                m,
                'The false stories sound plausible, which is worth remembering. Before passing on a memorable story about a place name, ask who recorded it first.',
              );
            },
          },
        ),
      'quizp',
    );
  },

  muir_stakes() {
    let k = 'a',
      d = 0,
      g;
    const say = () => {
      const q = STK[k],
        m = (Math.max(...q.s.map(s => s[2])) * d) / 46,
        n = Math.round(m);
      A.read(
        k === 'c' ? 'Not an inch' : d ? `${n} ${n === 1 ? 'inch' : 'inches'}` : 'Day one',
        k === 'c'
          ? q.r
          : d >= 46
            ? k === 'a'
              ? 'The center moved farthest, about the height of a seven-year-old child. Because the straight line curved, the ice must be flowing.'
              : q.r
            : d
              ? `Day ${d}. The stakes ride along on the ice.`
              : k === 'a'
                ? 'Four stakes in a straight line, plus one farther up the glacier. Press Play.'
                : 'One stake near the middle of the ice, 140 years later. Press Play.',
      );
    };
    A.tall(470);
    A.pane(h => {
      g = canvas(
        h,
        (x, W, Hh) => {
          const q = STK[k],
            cx = W / 2,
            half = Math.min(W * 0.4, 560) * q.w,
            R = rng(7),
            dk = document.querySelector('#stage').dataset.theme === 'dark',
            narrow = W < 620,
            top = 0,
            edge = (t, s) => cx + s * (half * (1.02 - 0.34 * Math.pow(t, 2.2)) + Math.sin(t * 9 + s) * half * 0.035);
          const G = x.createLinearGradient(0, 0, 0, Hh);
          G.addColorStop(0, dk ? '#3b4141' : '#a59d90');
          G.addColorStop(1, dk ? '#2a3030' : '#8c8578');
          x.fillStyle = G;
          x.fillRect(0, 0, W, Hh);
          for (let i = 0; i < 900; i++) {
            const a = R() * W,
              b = R() * Hh,
              s = 1.5 + R() * 6;
            x.fillStyle = `rgba(${dk ? '190,190,180' : '70,64,56'},${0.05 + R() * 0.14})`;
            x.beginPath();
            x.ellipse(a, b, s, s * 0.7, R() * 3, 0, 7);
            x.fill();
          }
          // the ice, seen from above, flowing toward you
          const ice = () => {
            x.beginPath();
            for (let i = 0; i <= 40; i++) {
              const t = i / 40;
              x[i ? 'lineTo' : 'moveTo'](edge(t, -1), top + t * Hh * 0.93);
            }
            for (let i = 40; i >= 0; i--) {
              const t = i / 40;
              x.lineTo(edge(t, 1), top + t * Hh * 0.93);
            }
            x.closePath();
          };
          ice();
          const I = x.createLinearGradient(0, 0, 0, Hh);
          I.addColorStop(0, '#f3f8f9');
          I.addColorStop(0.55, '#cfe2e8');
          I.addColorStop(1, '#a9c4cd');
          x.fillStyle = I;
          x.fill();
          x.save();
          ice();
          x.clip();
          // old crevasses, moving with the ice, bent by the faster middle
          // on a phone the headline is as wide as the glacier, and the stakes stand below it. The room is that of the
          // last and longest headline, so that nothing jumps on the last day
          const room = Math.max(142, headRoom()),
            down = narrow ? Math.max(0, k === 'a' ? room + 36 - Hh * 0.219 : room + 60 - Hh * 0.368) : 0,
            row = down + Hh * (0.12 + 0.4 * 0.62), // the line of stakes, with room for 47 inches below it
            px = Math.min(Hh * 0.42, Hh * 0.975 - 44 - row) / 47,
            v = u => (k === 'c' ? 0 : Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u) * 0.98, 2.4)), 0.9));
          for (let i = 0; i < 16; i++) {
            const y0 = Hh * (i / 14 - 0.1) + R() * 22,
              c = R();
            x.strokeStyle = `rgba(60,110,130,${0.18 + 0.2 * c})`;
            x.lineWidth = 1.4 + c * 2.4;
            x.beginPath();
            for (let j = 0; j <= 24; j++) {
              const u = -0.86 + (j / 24) * 1.72,
                y = y0 + ((v(u) * px * 47 * d) / 46) * 0.5 + Math.sin(u * 5 + i) * 7;
              x[j ? 'lineTo' : 'moveTo'](cx + u * half, y);
            }
            x.stroke();
          }
          for (let i = 0; i < 150; i++) {
            x.fillStyle = `rgba(70,74,72,${0.12 + R() * 0.25})`;
            const a = cx + (R() * 2 - 1) * half,
              b = R() * Hh;
            x.fillRect(a, b, 1 + R() * 3, 1 + R() * 2);
          }
          x.restore();
          const at = s => [cx - half * 0.98 + s[0] * half * 1.96, down + Hh * (0.12 + s[1] * 0.62)],
            ln = q.s.filter(s => s[1] === 0.4).map(at),
            y0 = ln[0][1],
            ink = '#13282e';
          // where the stakes were planted, and where they are now
          x.setLineDash([7, 7]);
          x.strokeStyle = 'rgba(19,40,46,.62)';
          x.lineWidth = 2;
          x.beginPath();
          x.moveTo(cx - half * 0.96, y0);
          x.lineTo(k === 'a' ? ln.at(-1)[0] : cx + half * 0.9, y0);
          x.stroke();
          x.setLineDash([]);
          const now = q.s.map(s => {
            const [a, b] = at(s);
            return [a, b + (s[2] * px * d) / 46, s];
          });
          if (k === 'a') {
            const l = now.filter(n => n[2][1] === 0.4);
            x.strokeStyle = '#c2560f';
            x.lineWidth = 4;
            x.lineCap = 'round';
            x.beginPath();
            const P = [[cx - half * 0.97, y0], ...l],
              m = P.map((p, i) => {
                const a = P[Math.max(0, i - 1)],
                  b = P[Math.min(P.length - 1, i + 1)];
                return i === P.length - 1 ? 0 : (b[1] - a[1]) / (b[0] - a[0]);
              });
            x.moveTo(...P[0]);
            for (let i = 1; i < P.length; i++) {
              const a = P[i - 1],
                b = P[i],
                w = (b[0] - a[0]) / 3;
              x.bezierCurveTo(a[0] + w, a[1] + m[i - 1] * w, b[0] - w, b[1] - m[i] * w, b[0], b[1]);
            }
            x.stroke();
          }
          now.forEach(([a, b, s], i) => {
            const [, b0] = at(s);
            if (d && s[2]) {
              x.strokeStyle = 'rgba(194,86,15,.75)';
              x.lineWidth = 2;
              x.beginPath();
              x.moveTo(a, b0 + 7);
              x.lineTo(a, b - 6);
              x.stroke();
            }
            disc(x, a, b0, 5, 'rgba(19,40,46,.45)');
            x.fillStyle = 'rgba(10,30,36,.25)';
            x.beginPath();
            x.ellipse(a + 13, b + 3, 15, 4, -0.12, 0, 7);
            x.fill();
            x.strokeStyle = '#5a3a1e';
            x.lineWidth = 6;
            x.lineCap = 'round';
            x.beginPath();
            x.moveTo(a, b);
            x.lineTo(a - 4, b - 32);
            x.stroke();
            x.fillStyle = '#d8431c';
            x.beginPath();
            x.moveTo(a - 4, b - 33);
            x.lineTo(a + 15, b - 28);
            x.lineTo(a - 3, b - 20);
            x.fill();
            const t = Math.round((s[2] * d) / 46);
            words(x, d ? `${t} in` : k === 'a' ? String(i + 1) : '', a + (i === 4 ? 18 : 0), b + (i === 4 ? -2 : 24), {
              s: W < 520 ? 16 : 19,
              w: 700,
              a: i === 4 ? 'left' : 'center',
              c: ink,
              halo: 'rgba(233,243,246,.85)',
            });
          });
          if (k === 'a' && d > 20 && W > 640) {
            words(x, 'Not measured on this side', cx + half * 0.5, y0 + Hh * 0.1, {
              s: 16,
              w: 500,
              a: 'center',
              c: '#34525c',
            });
          }
          words(x, 'East bank', Math.max(8, edge(0.45, -1) - 12), y0 - (narrow ? 44 : 14), {
            s: 16,
            w: 600,
            a: W < 760 ? 'left' : 'right',
            c: dk ? '#e8ece8' : '#2a2a24',
            halo: dk ? 'rgba(30,36,36,.7)' : 'rgba(190,182,170,.7)',
          });
          words(x, 'The ice flows this way', cx, Hh * 0.975, {
            s: 16,
            w: 600,
            a: 'center',
            c: dk ? '#e8ece8' : '#fff',
            halo: 'rgba(40,44,42,.65)',
          });
          // scale
          const sx = W - 26,
            sy = Hh * 0.6,
            sh = px * 12;
          x.strokeStyle = dk ? '#fff' : '#1a2224';
          x.lineWidth = 2.5;
          x.beginPath();
          x.moveTo(sx - 8, sy);
          x.lineTo(sx, sy);
          x.lineTo(sx, sy + sh);
          x.lineTo(sx - 8, sy + sh);
          x.stroke();
          words(x, '1 foot', sx - 12, sy + sh / 2 + 5, {
            s: 15,
            w: 600,
            a: 'right',
            c: dk ? '#fff' : '#1a2224',
            halo: dk ? 'rgba(30,36,36,.7)' : 'rgba(190,182,170,.7)',
          });
        },
        { 'aria-label': 'Stakes in a glacier, seen from above' },
      );
    }, 'plain');
    A.seg(
      Object.entries(STK).map(([a, b]) => [a, b.n]),
      k,
      v => {
        k = v;
        say();
        g.redraw();
      },
    );
    A.slider({
      min: 0,
      max: 46,
      v: 0,
      label: 'Days',
      play: 110,
      on: v => {
        d = v;
        say();
        g && g.redraw();
      },
    });
    A.note(
      'Movement is exaggerated relative to the glacier’s width so you can see it clearly. The curve between stakes and steady pace are estimates; only the first and last days were measured.',
    );
    A.table(
      ['Stake', 'Location', 'Inches in 46 days, 1872'],
      [
        ['1', 'Near the east bank', 11],
        ['2', '', 18],
        ['3', '', 34],
        ['4', 'Near the middle', 47],
        ['5', 'Farther up the glacier', 40],
      ],
    );
  },
  muir_case() {
    A.pane(
      h =>
        quiz(
          h,
          CASE.map(c => ({
            k: 'Which idea does this support?',
            t: c[0],
            p: c[1],
            o: IDEA,
            a: c[2],
            r: b => H('p', {}, b, c[3]),
          })),
          {
            keep: true,
            yes: 'Today’s geologists would agree.',
            no: 'Geologists interpret this differently today.',
            last: 'The verdict',
            end(m, n, t) {
              H('strong', { class: 'qz-k' }, m, 'Rivers first, then ice');
              H(
                'p',
                {},
                m,
                `You interpreted ${n} of ${t} pieces of evidence as geologists do today. Whitney was wrong about a collapsed floor. Muir was right about glacial ice, though he gave it too much of the credit.`,
              );
              H(
                'p',
                {},
                m,
                'Rapid river cutting began about 5 million years ago, and glaciers joined about 2.5 million years ago. François Matthes put those events in order in 1930; the dates come from a 2022 study.',
              );
            },
          },
        ),
      'quizp',
    );
  },

  async hetch_map() {
    const T = env.TR;
    let open = true;
    A.on(() => (open = false));
    A.map();
    T.set({ a: 'summer', b: 'summer', relief: 0, mask: false });
    T.view([15.4, 26.9, 11.6, 186, 60]);
    A.click(q => A.place(q));
    let w = 0.5;
    const go = v => {
      w = v / 100;
      T.U.uWipe.value = w;
      A.wipeAt(w);
      T.dirty = true;
      A.read(
        w > 0.8 ? 'The 1890s' : w < 0.2 ? 'Today' : 'Two views of one valley',
        w > 0.8
          ? 'A flat meadow, a winding river, and a trail crossing the floor.'
          : w < 0.2
            ? 'The reservoir stretches about eight miles long.'
            : 'Left: US Geological Survey map from the 1890s. Right: recent summer satellite imagery.',
      );
    };
    const L = LZ('old'),
      im = await img(L.img);
    if (!open) return;
    T.paint('old', im);
    T.set({
      a: 'old',
      b: 'summer',
      wipe: 0.5,
      relief: 0.22,
      mask: false,
      labels: [
        ['O’Shaughnessy Dam', 12.51, 27.35, 60, 'tag'],
        ['Kolana Rock', 15.03, 26.96, 60, 'tag'],
        ['Wapama Falls', 14.57, 25.31, 60, 'tag'],
      ],
    });
    A.wipe('1890s', 'Today');
    A.slider({ min: 0, max: 100, v: 50, label: 'Lift the water off', play: 60, on: go });
    A.note('Map: US Geological Survey, surveyed in the 1890s. The historical survey does not align exactly with modern terrain.');
  },
  hetch_vote() {
    let v = null;
    A.pane(h => {
      const draw = () => {
        h.textContent = '';
        const b = H('div', { class: 'vote' }, h);
        if (!v) {
          H('h3', { class: 'vq' }, b, 'December 1913. Should San Francisco build a dam in Hetch Hetchy Valley?');
          const g = H('div', { class: 'v2' }, b);
          [
            ['yes', 'Build the dam'],
            ['no', 'Leave the valley alone'],
          ].forEach(([k, t]) => {
            const c = H('div', { class: 'vc' }, g);
            H('h4', {}, c, t);
            SAY[k].forEach(([q, by]) => {
              const e = H('blockquote', {}, c, `“${q}”`);
              H('small', {}, e, by);
            });
          });
          const f = H('div', { class: 'vb' }, b);
          [
            ['yes', 'Build it'],
            ['no', 'Leave it'],
            ['un', 'I cannot decide'],
          ].forEach(([k, t]) => {
            const e = H('button', { type: 'button', class: 'btn main' }, f, t);
            e.addEventListener('click', () => {
              v = k;
              draw();
              h.scrollTop = 0;
            });
          });
        } else {
          H(
            'h3',
            { class: 'vq' },
            b,
            v === 'yes'
              ? 'You voted with the majority.'
              : v === 'no'
                ? 'You voted with the minority.'
                : 'Congress had to decide.',
          );
          [
            [
              'House, September 3',
              [
                [183, 'for the dam', '--c1'],
                [43, 'against', '--c2'],
                [194, 'did not vote', '--line'],
              ],
            ],
            [
              'Senate, December 6',
              [
                [43, 'for the dam', '--c1'],
                [25, 'against', '--c2'],
              ],
            ],
          ].forEach(([t, r]) => {
            H('h4', {}, b, t);
            const w = H('div', { class: 'vbar' }, b);
            r.forEach(([n, l, c]) => {
              const e = H('div', { style: `flex:${n};background:var(${c})`, class: c === '--line' ? 'lt' : '' }, w);
              H('strong', {}, e, String(n));
              H('span', {}, e, l);
            });
          });
          H('h4', {}, b, 'What happened next');
          const u = H('ul', {}, b);
          [
            'President Wilson signed the bill on December 19, 1913. John Muir died a year later.',
            'In 1916 Congress established the National Park Service. Many historians see the loss of Hetch Hetchy as a turning point.',
            'Construction finished in 1923; 68 people died building the dam and its early water system. The first water reached San Francisco in 1934.',
            'About 2.7 million people drink that water today, while some advocates still call for draining and restoring the valley.',
          ].forEach(t => H('li', {}, u, t));
          H('p', {}, b, 'Now read the six quotations again. Whose voices are missing from this debate?');
          const f = H('div', { class: 'vb' }, b),
            e = H('button', { type: 'button', class: 'btn main' }, f, 'Read them again');
          e.addEventListener('click', () => {
            v = null;
            draw();
            h.scrollTop = 0;
          });
        }
      };
      draw();
    }, 'votep grow');
    A.note(
      'Source: 1913 congressional hearings and debates, except John Muir, from The Yosemite (1912). Downstream farmers in two counties also protested, fearing for their own water.',
    );
  },

  rang_line() {
    steps({
      label: 'Step through the milestones',
      from: 0,
      to: 10,
      fl: '1866',
      tl: 'Today',
      play: 5000,
      side(s, i) {
        [
          () =>
            quote(
              s,
              '… the young trees spring up as thick as grain in a field …',
              'Galen Clark, on giant sequoia seedlings after fire, 1907',
            ),
          () => num(s, '$50', 'a month'),
          () => num(s, '23 summers', 'of US Army patrols come to an end'),
          () => num(s, '$900', 'per year was her rate of pay'),
          () => num(s, 'Free', 'and open to anyone who wanted to join'),
          () => num(s, '537', 'articles written by one ranger-naturalist'),
          () =>
            quote(
              s,
              'Many visitors see water ouzel’s nest.',
              'The first headline in the first issue, July 10, 1922. A water ouzel is an American dipper.',
            ),
          () => num(s, 'About 20', 'students each summer until the early 1950s, with a five-year wartime pause'),
          () => num(s, '1929–1942', 'the years she worked at the museum'),
          () =>
            quote(
              s,
              'When visitors leave I want them to have a better understanding about the baskets and about the plants we have in Yosemite.',
              'Julia Parker',
            ),
          () =>
            quote(s, 'I tell the story of a people very much alive and present.', 'Emily Dayhoff, park ranger, 2023'),
        ][i]();
      },
      ev: [
        [
          0,
          '1866',
          'The first guardian',
          'California places Galen Clark in charge of Yosemite Valley and the Mariposa Grove before park rangers exist anywhere. He holds the post on and off for more than 20 years.',
        ],
        [
          1,
          '1898',
          'The first rangers',
          'When US Army troops leave for war and sheep return to the high country, officials hire Archie Leonard and Charlie Leidig in September. Leidig was born in Yosemite Valley.',
        ],
        [
          2,
          '1914',
          'The Army departs',
          'Civilian rangers assume full responsibility for the park, carrying forward both the soldiers’ patrol routes and the iconic shape of their campaign hat.',
        ],
        [
          3,
          '1918',
          'Clare Marie Hodges',
          'With men away at war, a schoolteacher applies for a ranger’s job and becomes Yosemite’s first woman ranger. She patrols on horseback and carries entrance-gate receipts from Tuolumne Meadows on an overnight ride.',
        ],
        [
          4,
          '1920',
          'Free walks with naturalists',
          'Harold Bryant and Loye Miller lead the first official nature walks and evening talks, launching the interpretive programs rangers still present today.',
        ],
        [
          5,
          '1921',
          'Enid Michael',
          'Working as a ranger-naturalist for about 20 summers, she identifies birds by ear and collects a thousand plant specimens.',
        ],
        [
          6,
          'July 1922',
          'Nature Notes',
          'Park naturalists launch a small magazine to publish their field observations. More than a century later, it remains one of the finest records of everyday life in Yosemite.',
        ],
        [
          7,
          '1925',
          'A school for naturalists',
          'The Yosemite Field School opens to train students to read the landscape outdoors; many graduates go on to serve in national parks across the country.',
        ],
        [
          8,
          '1929',
          'Maggie Howard, Ta-bu-ce',
          'A Paiute woman born at Mono Lake begins demonstrating traditional lifeways at the museum, showing visitors how acorns are pounded, rinsed, and cooked, and how baskets are woven.',
        ],
        [
          9,
          '1960',
          'Julia Parker',
          'Yosemite asks her to help revive cultural basketry demonstrations. Trained by elders in her husband’s family, she shares Tribal traditions with visitors for decades.',
        ],
        [
          10,
          'Today',
          'You',
          'The badge has passed through many hands over more than a century, yet the core work remains unchanged: notice something true, and find a meaningful way to share it.',
        ],
      ],
    });
    A.note('Points are evenly spaced for easy selection.');
  },
  rang_notes() {
    const N = [...env.D.notes.n].sort((a, b) => a[2] - b[2] || a[0] - b[0]),
      y0 = 1919,
      y1 = 1984;
    let k = N.findIndex(n => n[0] === new Date().getMonth() + 1);
    if (k < 0) k = 0;
    let B = [],
      tx;
    const show = i => {
      k = (i + N.length) % N.length;
      const n = N[k];
      B.forEach((b, j) => b.classList.toggle('on', j === k));
      tx.textContent = '';
      tx.scrollTop = 0;
      H('p', { class: 'dim' }, tx, `${MONTH[n[0] - 1]}${n[1] ? ' ' + n[1] : ''}, ${n[2]}`);
      H('h3', {}, tx, n[3]);
      H('p', {}, tx, n[4]);
      if (n[6]) {
        H('strong', {}, tx, 'Today');
        H('p', {}, tx, n[6]);
      }
      H('p', { class: 'dim' }, tx, n[5]);
      const id = n[7].split('.')[0],
        c = get(id);
      if (c) {
        const b = H('button', { type: 'button', class: 'btn' }, tx, 'Open ' + c.nav);
        b.addEventListener('click', () => A.go(n[7]));
      }
    };
    A.pane(h => {
      const v = H('div', { class: 'v plainv' }, h);
      tx = H('div', { class: 't paper', 'aria-live': 'polite' }, h);
      const p = H('div', { class: 'ntp' }, v);
      for (let y = 1920; y <= 1980; y += 10)
        H('span', { class: 'ny', style: `top:${(1 - (y - y0) / (y1 - y0)) * 100}%` }, p, String(y));
      MO.forEach((m, i) => {
        H('span', { class: 'nm', style: `left:${((i + 0.5) / 12) * 100}%` }, p, m);
        i && H('i', { style: `left:${(i / 12) * 100}%` }, p);
      });
      B = N.map((n, i) => {
        const day = n[0] - 1 + ((n[1] || 15) - 0.5) / 31,
          b = H(
            'button',
            {
              type: 'button',
              'aria-label': `${MONTH[n[0] - 1]} ${n[2]}: ${n[3]}`,
              style: `left:${(day / 12) * 100}%;top:${(1 - (n[2] - y0 + 0.3) / (y1 - y0)) * 100}%`,
            },
            p,
          );
        b.addEventListener('click', () => show(i));
        b.addEventListener('mouseenter', () => show(i));
        return b;
      });
      show(k);
    }, 'duo');
    A.btn('Earlier', () => show(k - 1));
    A.btn('Later', () => show(k + 1), true);
    A.btn('One from this month', () => {
      const m = new Date().getMonth() + 1,
        L = N.map((n, i) => (n[0] === m ? i : -1)).filter(i => i >= 0);
      L.length && show(L[(L.indexOf(k) + 1) % L.length]);
    });
    A.note('Most entries come from Yosemite Nature Notes. The full magazine is free to read online.');
    A.table(
      ['Month', 'Day', 'Year', 'Title', 'Note', 'Source'],
      N.map(n => [MO[n[0] - 1], n[1] || '', n[2], n[3], n[4], n[5]]),
    );
  },

  minds_game() {
    A.pane(
      h =>
        quiz(
          h,
          DEC.map(d => ({
            k: d[0],
            t: d[1],
            p: d[2],
            o: d[3],
            keep: true,
            r(b, i) {
              H(
                'h4',
                {},
                b,
                d[4] == null ? 'Still open' : i === d[4] ? 'They chose the same' : 'They chose differently',
              );
              H('p', {}, b, d[5]);
              H('h4', {}, b, 'How it turned out');
              H('p', {}, b, d[6]);
            },
          })),
          {
            last: 'Step down from the chair',
            end(m, n, t, got) {
              const s = DEC.filter((d, i) => d[4] != null && got[i] === 'pick' + d[4]).length;
              H('strong', { class: 'qz-k' }, m, `${s} of 7`);
              H('h3', {}, m, 'times you chose what managers did at the time.');
              H(
                'p',
                {},
                m,
                'There is no winning score. You had an advantage those leaders lacked: hindsight. The people in that chair cared deeply about Yosemite and acted on the best knowledge available to them.',
              );
              H('p', {}, m, 'What do we know today, and whose voices are we still not hearing?');
            },
          },
        ),
      'quizp',
    );
  },
  minds_bars() {
    A.tall(560);
    A.chart(h => {
      h.textContent = '';
      h.classList.add('bars');
      const W = h.clientWidth,
        Hh = h.clientHeight,
        nar = W < 620,
        s = S(
          'svg',
          { width: W, height: Hh, class: 'cht', role: 'img', 'aria-label': 'Nine practices and the years they lasted' },
          h,
        ),
        l = 12,
        r = 16,
        b = 34,
        rh = (Hh - b - 10) / BARS.length,
        X = y => l + ((y - 1864) / (2030 - 1864)) * (W - l - r);
      for (let q = nar ? 1900 : 1875; q <= 2025; q += nar ? 50 : 25) {
        S('line', { x1: X(q), x2: X(q), y1: 0, y2: Hh - b, class: 'gl' }, s);
        S('text', { x: X(q), y: Hh - 10, 'text-anchor': 'middle' }, s, q);
      }
      BARS.forEach(([n, a, z, d], i) => {
        const y = i * rh + 10,
          bh = Math.min(24, rh * 0.4),
          e = S(
            'rect',
            { x: X(a), y: y + 22, width: Math.max(5, X(z) - X(a)), height: bh, rx: 4, fill: 'var(--c2)' },
            s,
          );
        mark(e, [n, [`${z - a}`, 'years'], ['', d]]);
        S('text', { x: Math.min(X(a), W - r - n.length * 8.2), y: y + 15, class: 'dl' }, s, n);
        S('text', { x: X(z) + 7, y: y + 22 + bh / 2 + 5 }, s, `${z - a} years`);
      });
      const q = X(2026);
      S(
        'line',
        { x1: q, x2: q, y1: 0, y2: Hh - b, stroke: 'var(--ink)', 'stroke-width': 1.5, 'stroke-dasharray': '4 5' },
        s,
      );
      S('text', { x: q - 6, y: 16, 'text-anchor': 'end', class: 'dl' }, s, 'Now');
    });
    A.note('Some starting years are approximate. Hover over a bar for details.');
    A.table(['Practice', 'From', 'To', 'Details'], BARS);
  },

  visit_dots() {
    const V = env.D.people.v,
      ys = [...EARLY.map((v, i) => [1864 + i, v]), ...Object.entries(V).map(([y, v]) => [+y, v])];
    let k = 0,
      g,
      C = null;
    const plan = (W, Hh) => {
      const d = Math.min(2, devicePixelRatio || 1),
        c = Math.max(2, Math.floor(Math.sqrt((W * Hh) / 50400) * d)) / d,
        nx = Math.floor(W / c),
        ny = Math.floor(Hh / c),
        x0 = Math.floor((W - nx * c) / 2),
        y0 = Math.floor((Hh - ny * c) / 2),
        r = rng(31),
        o = [];
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          const a = x0 + i * c,
            b = y0 + j * c;
          o.push([a, b, Math.hypot(((a - W / 2) / W) * Hh * 1.25, b - Hh / 2) + r() * c * 3.2]);
        }
      o.sort((a, b) => a[2] - b[2]);
      return { W, Hh, c, s: c - 1 / d, o };
    };
    const say = () => {
      const [y, v] = ys[k];
      A.read(
        `${y}: ${y === 1886 ? 'over 4,000' : fmt(v)} visits`,
        {
          1864: 'The Yosemite Grant. Almost every visitor arrives by mule.',
          1874: 'The first wagon roads reach Yosemite Valley.',
          1886: 'After this year, no visitor counts survive for 20 years.',
          1906: 'The park begins keeping its own visitor counts.',
          1927: 'A new all-year highway opens.',
          1943: 'World War II. The Ahwahnee Hotel serves as a US Navy hospital.',
          1954: 'Visitation tops one million for the first time.',
          1965: 'One century after Olmsted wrote that visitors would be counted in the millions.',
          1996: 'Visitation exceeds four million for the first time.',
          2016: 'Yosemite’s busiest year on record.',
          2020: 'The pandemic closes the park for weeks.',
          2025: 'An average of about 11,700 visits per day.',
        }[y] || '',
      );
    };
    A.pane(h => {
      g = canvas(
        h,
        (x, W, Hh) => {
          if (!C || C.W !== W || C.Hh !== Hh) C = plan(W, Hh);
          x.fillStyle = css('--panel');
          x.fillRect(0, 0, W, Hh);
          const n = Math.max(1, Math.round(ys[k][1] / 100)),
            s = C.s,
            one = css('--c1'),
            two = css('--c2');
          x.fillStyle = one;
          for (let i = 0; i < n && i < C.o.length; i++) {
            const p = C.o[i];
            x.fillRect(p[0], p[1], s, s);
          }
          if (n < 60) {
            x.strokeStyle = css('--mut');
            x.lineWidth = 1.5;
            x.beginPath();
            x.arc(W / 2, Hh / 2, 34, 0, 7);
            x.stroke();
          }
          // the first ten years stay in the corner as a measuring stick
          const ky = Hh - 24;
          x.fillStyle = css('--panel');
          x.fillRect(0, ky - 20, W < 520 ? 250 : 286, 44);
          x.fillStyle = two;
          for (let i = 0; i < 7; i++) x.fillRect(18 + i * C.c, Math.round(ky - s / 2), s, s);
          words(x, 'The first ten years together', 18 + 8 * C.c + 8, ky + 5, { s: 16, w: 600 });
        },
        { 'aria-label': 'One small square for every hundred visits in a year' },
      );
    }, 'plain');
    A.slider({
      min: 0,
      max: ys.length - 1,
      v: 0,
      label: 'Year',
      ticks: ys.map(y => y[0]),
      play: 130,
      on: v => {
        k = v;
        say();
        g && g.redraw();
      },
    });
    A.legend([
      { c: 'var(--c1)', l: '100 visits in this year' },
      { c: 'var(--c2)', l: '100 visitors, 1855 to 1864' },
    ]);
    A.note(
      'Before 1887: counts kept by hotel operator James Hutchings. From 1906 on: National Park Service counts. A visit is not a unique person, because some people enter more than once.',
    );
    A.table(['Year', 'Visits'], ys);
  },
};
