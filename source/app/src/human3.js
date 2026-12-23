// Scenes for the second half of the human story: names, Muir's ice, Hetch Hetchy, rangers, changed minds and crowds
import { H, S, fmt, frame, mark } from './chart.js';
import { env, canvas, css, clamp, rng, disc, words, steps, quote, num, headRoom, MONTH, MO } from './kit.js';
import { LZ, img } from './data.js';
import { quiz } from './quiz.js';
import { get } from './guide.js';
const A = new Proxy({}, { get: (_, k) => env.A[k] });
// ---- names on the map
const GP = {
  n: ['Native words, written down by outsiders', '#d9791a'],
  a: ['Soldiers', '#2f86d6'],
  s: ['Scientists', '#9a74e0'],
  w: ['Working people', '#35a873'],
  o: ['Everyone else', '#e4e8e2'],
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
      'Pick a name',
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
        A.read(`${L.length} names`, 'Choose a point.');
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
        ? 'All given by Army patrols, 1891 to 1914. Choose a point.'
        : 'Choose a point, or let the button take you from west to east.',
    );
  }
  A.table(
    ['Name', 'Where it came from', 'Story', 'Source'],
    L.map(n => [n[0], GP[n[3]][0], n[4], n[5]]),
  );
}
// two invented stories for each name. The true one comes from the names list
const FAKE = {
  'Dog Lake': [
    'From above, the lake has the shape of a sitting dog.',
    'Soldiers trained their dogs on this shore.',
    'A mapmaker found a lost sheepdog here with her puppies.',
  ],
  'Clouds Rest': [
    'A poet wrote it in a hotel guest book.',
    'A climber slept on top and woke above the clouds.',
    'A party hurried back to camp because clouds had settled on the summit.',
  ],
  'Tioga Pass': [
    'It was the name of a mule that died there.',
    'It was made from the first letters of five miners’ names.',
    'Miners brought the word with them from New York.',
  ],
  'May Lake': [
    'The ice melts there in May.',
    'It was first mapped in the month of May.',
    'A mapmaker named it for the woman he married.',
  ],
  'Royal Arches': [
    'A British prince painted them in 1860.',
    'They were compared to a church in London.',
    'A soldier who was a Freemason named them for a rank in his lodge.',
  ],
  'Sing Peak': [
    'The wind sings in the notch at the top.',
    'Soldiers sang there at the end of a long patrol.',
    'It carries the name of the man who cooked for the mapmakers.',
  ],
  'Liberty Cap': [
    'It was named on the country’s hundredth birthday.',
    'A soldier lost his cap at the top.',
    'The governor compared it with the cap on a half-dollar.',
  ],
  'Young Lakes': [
    'They were the last lakes that the ice left behind.',
    'Three young rangers stocked them with trout.',
    'An officer named Young started as a private and ended as the Army’s chief of staff.',
  ],
  'Glen Aulin': [
    'Two surveyors, Glen and Aulin, camped there.',
    'It was a hotel owner’s home town.',
    'It is Gaelic for a beautiful valley.',
  ],
  'Regulation Peak': [
    'It has the exact height that the Army required for a signal station.',
    'Troops drilled on its flat top.',
    'A soldier tacked a copy of the park rules to a tree on the next summit.',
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
    r: 'Measured by John Muir and Galen Clark, August 21 to October 6, 1872.',
  },
  b: {
    n: '2012, Maclure',
    s: [[0.5, 0.4, 46]],
    w: 0.62,
    r: 'Measured by Greg Stock and Robert Anderson in the same weeks of the melt season. About one inch a day.',
  },
  c: {
    n: '2012, Lyell',
    s: [[0.5, 0.4, 0]],
    w: 0.74,
    r: 'Stakes in the neighboring Lyell Glacier did not move at all in four years. It had become too thin to flow.',
  },
};
// ---- three ideas about how the Valley was made
const IDEA = ['The floor dropped', 'Ice carved it', 'Rivers cut it first'];
const CASE = [
  [
    'The walls stand straight up, and the floor is flat.',
    'No river in the state had made a valley like this.',
    1,
    'This was Whitney’s best evidence. It looks like a block of rock that has dropped. But the flat floor is only a lid. Under it lie up to about 2,000 feet of sand, gravel and lake mud, in a basin that ice dug out.',
  ],
  [
    'High on the granite there are patches that shine like glass.',
    'Fine scratches on them all run the same way, down the canyon.',
    1,
    'Ice full of grit did this. Rivers do not polish in long straight lines. Muir crawled over these surfaces with a lens and knew what he was looking at.',
  ],
  [
    'Side streams end in midair and fall over the edge.',
    'Yosemite Creek and Bridalveil Creek both arrive high above the river.',
    [1, 2],
    'The main valley was cut deeper than its side valleys, and they were left hanging. The river began it, and the glacier made it far bigger. Either answer is good.',
  ],
  [
    'Near the rim the rock is rough, split and deeply weathered.',
    'There is no polish up there at all.',
    2,
    'The last glacier never reached the rim. Most of the depth was already there before it came. This is what Muir did not want to see.',
  ],
  [
    'Low ridges of mixed boulders cross the floor near El Capitan and Bridalveil.',
    'Some of the boulders came from high in the park.',
    1,
    'A glacier drops this kind of rubble at its melting end. These ridges are moraines. The last glacier stopped about here. Where exactly is still debated.',
  ],
  [
    'Below the Valley the canyon keeps going, deep, narrow and shaped like a V.',
    'That is the gorge you drive through on the way to El Portal.',
    2,
    'The last glacier never went that far, and the canyon is still thousands of feet deep. A river can do a great deal on its own, if it has a few million years.',
  ],
  [
    'Stakes set in a glacier in 1872 moved up to 47 inches in 46 days.',
    'The glacier is high in the park, below Mount Maclure.',
    1,
    'This was Muir’s finest piece of work. It proved that living glaciers exist here. Be careful, though. It does not prove that ice carved this valley. It shows that ice can move.',
  ],
];
// ---- Hetch Hetchy: what people said in 1912 and 1913
const SAY = {
  yes: [
    [
      'As we all know, there is no use of water that is higher than the domestic use.',
      'Gifford Pinchot, former chief of the Forest Service',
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
      'Edmund Whitman, lawyer for the defenders of the park',
    ],
    ['No holier temple has ever been consecrated by the heart of man.', 'John Muir'],
  ],
};
// ---- decisions from the superintendent's chair. [year, question, what people knew, choices, index of what was done, what was done, how it turned out]
const DEC = [
  [
    '1865',
    'People here have always set fires at the end of summer. Will you allow it?',
    'You were taught that fire destroys forests. A report written this year lists fires set by “Indians and others” among the damage done to the Valley. The people who light them keep the oaks open and the meadows clear.',
    ['Forbid the fires', 'Let them burn'],
    0,
    'Burning was stopped. Later, crews tried to put out every fire of any kind.',
    'The forest filled in, and fuel piled up for about a century. Since 1970 crews have lit fires here on purpose. In December 2025 tribal crews lit the first burn of a new program called Little Fires.',
  ],
  [
    '1881',
    'A stage company wants to cut a tunnel through a living sequoia.',
    'The road to the big trees needs customers. A coach that drives through a tree will be in every newspaper. The tree is already ancient, and it will probably go on living.',
    ['Let them cut it', 'Leave the tree whole'],
    0,
    'They cut it. For 88 years people drove through the Wawona Tree, first in coaches and then in cars.',
    'It fell in the winter of 1968 to 1969. It was about 2,100 years old. Some sequoias live past 3,000.',
  ],
  [
    '1924',
    'A cattle disease has reached the deer in the forest beside the park.',
    'It could ruin ranchers across the state. The only known way to stop it is to kill every deer in the area.',
    ['Kill the deer', 'Wait and watch'],
    0,
    'More than 20,000 deer were killed along the west side of the park in 1924 and 1925.',
    'The disease was stopped. For years afterward deer were scarce in the north of the park. By the 1950s they were back to normal numbers.',
  ],
  [
    '1932',
    'Hundreds of people come every night to watch bears eat garbage under electric lights.',
    'It is one of the summer’s main attractions, and rangers give talks there. About sixty bears now live where three or four could feed themselves. The hospital is busy with scratches and bites.',
    ['Keep the show', 'End it'],
    0,
    'The show went on for eight more years. It ended in the autumn of 1940, and rangers trapped 45 bears and moved them away.',
    'The habit outlived the show. In 1998 there were about 1,600 incidents with bears. Then came steel food lockers and patient teaching. In 2025 there were 34.',
  ],
  [
    '1949',
    'A small moth has turned miles of lodgepole pine gray.',
    'The trees are dying all around Tuolumne Meadows. A powerful new insect killer called DDT is on the market.',
    ['Spray it', 'Leave the forest alone'],
    0,
    'They sprayed 20 acres with DDT and it did not work. In 1953 airplanes spread it over 11,000 acres, with little success. Other chemicals did kill the moth, and spraying went on into the 1980s.',
    'The moth is native. It has always come in waves. Today it is left alone, and the gray trunks are part of the story of that forest.',
  ],
  [
    '1955',
    'Anglers want trout in the high lakes, which never had any fish.',
    'People have carried fish up there since 1877. It makes thousands of visitors happy. In 1924 two scientists wrote that fish in a lake “sooner or later nearly or quite eliminates the frogs.” Few people noticed.',
    ['Keep stocking', 'Stop'],
    0,
    'Stocking continued until 1990.',
    'Trout ate the tadpoles and most of the insects. Frogs once lived in lake after lake, and most of those lakes fell silent. Crews now take trout out of some lakes so that the frogs can come back.',
  ],
  [
    '1968',
    'Every summer night at nine, a bonfire is pushed off Glacier Point, and thousands of people come to watch.',
    'They love it. They also jam the roads, trample the meadows and leave when it is over. It is nearly a hundred years old, and it is not nature.',
    ['End it', 'Keep it'],
    0,
    'The last Firefall was on January 25, 1968. The director said it was as fitting here as “horns on a rabbit.”',
    'People still want to see fire on a cliff. Each February the setting sun lights up Horsetail Fall. In 2022 more than 2,400 people came on a single evening. In 2017 part of the riverbank had collapsed under the crowd.',
  ],
  [
    'Now',
    'Severe fires have killed whole groves of giant sequoias, and in some places few seedlings are growing. Do you plant new ones in the wilderness?',
    'The law says that wilderness is to be left untrammeled. Without help, some groves may not come back. With help, they become partly a garden.',
    ['Plant them', 'Leave it to nature'],
    null,
    'This is happening in Sequoia and Kings Canyon National Parks, to the south. Crews began planting in 2023. Several groups sued to stop it.',
    'Nobody knows yet. Somebody will look back at us and shake their head, whatever we do.',
  ],
];
const BARS = [
  ['Pushing a bonfire off Glacier Point', 1872, 1968, 'About 1872 to 1968, with breaks'],
  ['Putting fish in lakes that had none', 1877, 1990, '1877 to 1990'],
  ['Driving through a living sequoia', 1881, 1969, '1881 until it fell, in the winter of 1968 to 1969'],
  ['Keeping Mirror Lake from filling in', 1889, 1971, 'A dam in 1889, then digging until 1971'],
  ['Putting out every fire', 1890, 1970, 'About 1890 to 1970'],
  ['Paying for dead mountain lions', 1907, 1963, 'A state bounty, 1907 to 1963'],
  ['Keeping elk in a pen', 1921, 1933, 'About 1921 to 1933'],
  ['Feeding garbage to bears as a show', 1923, 1940, 'A lighted platform, 1923 to 1940'],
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
            yes: 'Yes, that is the true one.',
            no: 'We made that one up.',
            end(m, n, t) {
              H('strong', { class: 'qz-k' }, m, `${n} of ${t}`);
              H('h3', {}, m, n > 7 ? 'You could lead the names walk.' : n > 4 ? 'Good ear.' : 'They fool most people.');
              H(
                'p',
                {},
                m,
                'The false stories sound right, and that is worth remembering. Before you pass on a good story about a name, ask who wrote it down first.',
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
              ? 'The middle moved farthest. That is about the height of a seven-year-old child. The line has bent, so the ice is flowing.'
              : q.r
            : d
              ? `Day ${d}. The stakes ride along on the ice.`
              : k === 'a'
                ? 'Four stakes in a straight line, and one farther up the glacier. Press Play.'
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
          const px = (Hh * 0.42) / 47,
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
          // on a phone the headline is as wide as the glacier, and the stakes stand below it
          const down = narrow && k === 'a' ? Math.max(0, headRoom() + 36 - Hh * 0.219) : 0,
            at = s => [cx - half * 0.98 + s[0] * half * 1.96, down + Hh * (0.12 + s[1] * 0.62)],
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
      'The movement is drawn far larger than the glacier, or you could not see it. The curve between the stakes, and a steady speed, are our guess. Only the first and last days were measured.',
    );
    A.table(
      ['Stake', 'Where', 'Inches in 46 days, 1872'],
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
            k: 'Which idea does this help?',
            t: c[0],
            p: c[1],
            o: IDEA,
            a: c[2],
            r: b => H('p', {}, b, c[3]),
          })),
          {
            keep: true,
            yes: 'Today’s scientists would agree.',
            no: 'That is not how we read it today.',
            last: 'The verdict',
            end(m, n, t) {
              H('strong', { class: 'qz-k' }, m, 'Rivers first, then ice');
              H(
                'p',
                {},
                m,
                `You read ${n} of ${t} pieces of evidence as scientists do now. Whitney was wrong about the falling floor. Muir was right about the ice, but he gave it too much of the credit.`,
              );
              H(
                'p',
                {},
                m,
                'Fast cutting began about 5 million years ago. Glaciers joined about 2.5 million years ago. In 1930 François Matthes had already put it in that order. The dates come from a study published in 2022.',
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
        w > 0.8 ? 'The 1890s' : w < 0.2 ? 'Today' : 'Two maps of one place',
        w > 0.8
          ? 'A flat meadow, a winding river, and a trail that crosses it.'
          : w < 0.2
            ? 'The reservoir is about eight miles long.'
            : 'Left: the survey of the 1890s. Right: satellite pictures from recent summers.',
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
    A.note('Map: U.S. Geological Survey, surveyed in the 1890s. The old map does not line up perfectly with the land.');
  },
  hetch_vote() {
    let v = null;
    A.pane(h => {
      const draw = () => {
        h.textContent = '';
        const b = H('div', { class: 'vote' }, h);
        if (!v) {
          H('h3', { class: 'vq' }, b, 'December 1913. Shall San Francisco build a dam in Hetch Hetchy Valley?');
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
                ? 'You voted with the losing side.'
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
            'In 1916 Congress created the National Park Service. Many historians see this loss as one of the reasons.',
            'The dam was finished in 1923. Sixty-eight people died building it. The first water reached San Francisco in 1934.',
            'About 2.7 million people drink that water today. Some people want the valley emptied and restored.',
          ].forEach(t => H('li', {}, u, t));
          H('p', {}, b, 'Now read the six quotations again. Who is missing from the argument?');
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
      'From the hearings and debates of 1913, except John Muir, from his book The Yosemite (1912). Farmers in two counties downstream also protested. They were afraid for their own water.',
    );
  },

  rang_line() {
    steps({
      label: 'Step through the firsts',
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
              'Galen Clark, on sequoia seedlings after fire, 1907',
            ),
          () => num(s, '$50', 'a month'),
          () => num(s, '23 summers', 'of Army patrols come to an end'),
          () => num(s, '$900', 'a year was the rate of her pay'),
          () => num(s, 'Free', 'and open to anyone who wanted to come along'),
          () => num(s, '537', 'articles by one ranger'),
          () =>
            quote(
              s,
              'Many visitors see water ouzel’s nest.',
              'The first headline in the first issue, July 10, 1922. A water ouzel is a dipper.',
            ),
          () => num(s, 'About 20', 'students each summer, until the early 1950s, with five years off for the war'),
          () => num(s, '1929–1942', 'are the years she worked at the museum'),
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
          'Galen Clark is put in charge of Yosemite Valley and the Mariposa Grove. There are no park rangers anywhere yet. He keeps the job for more than twenty years, on and off.',
        ],
        [
          1,
          '1898',
          'The first rangers',
          'The soldiers have gone to war, and the sheep are back. Archie Leonard and Charlie Leidig are hired in September. Leidig was born in the Valley.',
        ],
        [
          2,
          '1914',
          'The Army goes home',
          'Civilian rangers take over for good. They keep the soldiers’ patrol routes and the shape of the soldiers’ hat.',
        ],
        [
          3,
          '1918',
          'Clare Marie Hodges',
          'Men have left for the war. A schoolteacher asks for a ranger’s job and gets it. She patrols on horseback, and carries the gate money from Tuolumne Meadows on an overnight ride.',
        ],
        [
          4,
          '1920',
          'A free walk with a naturalist',
          'Harold Bryant and Loye Miller lead the first official nature walks and evening talks. This is the start of the job that rangers do in front of a group today.',
        ],
        [
          5,
          '1921',
          'Enid Michael',
          'She works as a ranger-naturalist for about twenty summers. She knows the birds by ear, and collects a thousand plant specimens.',
        ],
        [
          6,
          'July 1922',
          'Nature Notes',
          'The naturalists start a small magazine. They print what they see. More than a century later it is one of the best records of ordinary days in this park.',
        ],
        [
          7,
          '1925',
          'A school for naturalists',
          'The Yosemite Field School opens. Its students learn to read the land outdoors, and many go on to work in parks across the country.',
        ],
        [
          8,
          '1929',
          'Maggie Howard, Ta-bu-ce',
          'A Paiute woman born at Mono Lake goes to work at the museum. She shows visitors how acorns are pounded, rinsed and cooked, and how a basket is made.',
        ],
        [
          9,
          '1960',
          'Julia Parker',
          'The park asks her to help bring the basket demonstrations back. She learned from elders in her husband’s family, and she has taught for decades.',
        ],
        [
          10,
          'Today',
          'You',
          'The badge has changed hands for more than a century. The job has not changed much. Notice something true, and find a way to hand it to someone else.',
        ],
      ],
    });
    A.note('The dots are evenly spaced so that you can choose them.');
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
    A.note('Most are from Yosemite Nature Notes. The full magazine is free to read online.');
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
              H('h3', {}, m, 'times you chose what was done at the time.');
              H(
                'p',
                {},
                m,
                'There is no winning score. You had something that they did not: a good idea of how it ends. The people in that chair were careful, they cared about this place, and they were working with what they knew.',
              );
              H('p', {}, m, 'So what do we know now, and who are we not listening to?');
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
    A.note('Some starting years are approximate. Hold the pointer over a bar for the details.');
    A.table(['What', 'From', 'To', 'Details'], BARS);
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
          1864: 'The Yosemite Grant. Almost everyone here has come by mule.',
          1874: 'The first wagon roads reach the Valley.',
          1886: 'After this we have no counts for twenty years.',
          1906: 'The first year of the park’s own counts.',
          1927: 'A new road stays open all year.',
          1943: 'War. The Ahwahnee Hotel is a Navy hospital.',
          1954: 'The first year above one million.',
          1965: 'A century after Olmsted wrote that visitors would be counted by millions.',
          1996: 'The first year above four million.',
          2016: 'The busiest year so far.',
          2020: 'The pandemic closes the park for weeks.',
          2025: 'About 11,700 on an average day.',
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
      'Before 1887: counts by James Hutchings, who ran a hotel here. From 1906: park counts. A visit is not a person, because some people come more than once.',
    );
    A.table(['Year', 'Visits'], ys);
  },
};
