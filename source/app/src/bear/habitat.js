// Where bear food grows, season by season (Bear page, scene "bearfood"). A model, not tracks: the plants of
// the park's 1997 vegetation map that Yosemite's bears eat in each season, between 2,000 and 9,000 feet.
// Data: data/d_bearfood.json (build_bearfood.py), 80 m cells of flags.
import { fmt } from '../chart.js';
import { A } from '../picture.js';
import { env } from '../kit.js';
import { LZ, un } from '../data.js';
import { LB } from '../stages.js';

const GW = 775,
  GH = 1013,
  CELL = 0.08;
const PLANTS = 1,
  MEADOW = 2,
  BRUSH = 4,
  OAK = 8,
  PINE = 16;
const OTHER = '#e2cf9c';

// main: flags and colour, the first that fits wins
const SEASONS = [
  {
    name: 'Spring',
    when: 'spring',
    head: 'Spring: out of the den and onto the grass',
    more: 'April to June. Grasses, sedges, and herbs form a bear’s main diet in spring and early summer.',
    main: [[MEADOW, '#2f9e44', 'Meadows: grasses, sedges, and herbs']],
  },
  {
    name: 'Late summer',
    when: 'late summer',
    head: 'Late summer: berries ripen',
    more: 'July and August. Bears feed on manzanita and other berries, along with ants torn from rotting logs.',
    main: [[BRUSH, '#9c2f7c', 'Shrublands, including manzanita']],
  },
  {
    name: 'Fall',
    when: 'fall',
    head: 'Fall: acorns to get fat for winter',
    more: 'September to November. A bear may consume 20,000 calories a day, much of it from acorns.',
    main: [
      [OAK, '#7a3f0b', 'Oak woods: acorns'],
      [PINE, '#d9822b', 'Pine where black oak grows'],
      [BRUSH, '#9c2f7c', 'Shrublands with manzanita'],
    ],
  },
  {
    name: 'Winter',
    when: 'winter',
    head: 'Winter: most bears are in their dens',
    more: 'Most bears enter dens in late November or December and emerge in March or April, though some remain active. Dens are not mapped.',
    main: [],
  },
];

let season = 0, // kept while the page is open
  cells = null;
const load = () => cells || (cells = un(LZ('bearfood').c));
const pictures = [];

function picture(c, i) {
  if (pictures[i]) return pictures[i];
  const cv = document.createElement('canvas');
  cv.width = GW;
  cv.height = GH;
  const g = cv.getContext('2d'),
    im = g.createImageData(GW, GH),
    d = im.data;
  const rgb = h => [1, 3, 5].map(a => parseInt(h.slice(a, a + 2), 16));
  const main = SEASONS[i].main.map(([bit, col]) => [bit, rgb(col)]),
    other = rgb(OTHER);
  if (main.length)
    for (let n = 0; n < c.length; n++) {
      const v = c[n];
      if (!v) continue;
      const hit = main.find(m => v & m[0]),
        col = hit ? hit[1] : other,
        k = n * 4;
      d[k] = col[0];
      d[k + 1] = col[1];
      d[k + 2] = col[2];
      d[k + 3] = hit ? 245 : 110;
    }
  g.putImageData(im, 0, 0);
  return (pictures[i] = cv);
}

export const BEARMAP_SCENES = {
  bearfood() {
    let live = true,
      c = null;
    A.on(() => (live = false));
    A.map();
    env.TR.set({ view: 'park', relief: 0.9, labels: LB.park });
    env.TR.view('park');

    const paint = () => {
      if (!c || !live) return;
      const cv = picture(c, season);
      env.TR.draw(x => {
        x.imageSmoothingEnabled = false;
        x.drawImage(cv, 0, 0, 1550, 2026);
        x.imageSmoothingEnabled = true;
      });
    };
    const words = () => {
      const s = SEASONS[season];
      A.read(s.head, s.more);
      A.legend(s.main.length ? [...s.main.map(([, col, l]) => ({ c: col, l })), { c: OTHER, l: 'Other ground bears use' }] : []);
    };
    const set = i => {
      season = i;
      words();
      paint();
    };

    A.slider({ label: 'Season', min: 0, max: 3, v: season, ticks: SEASONS.map(s => s.name), play: 2600, on: set });
    A.note('Modeled habitat, not tracks or sightings: based on Yosemite’s 1997 vegetation map between 2,000 and 9,000 feet. This project’s interpretation, not published. Bears can appear anywhere.');
    load().then(v => {
      c = v;
      paint();
    });

    A.click(q => {
      if (!c || !live) return;
      const row = Math.min(GH - 1, Math.max(0, Math.floor(q.z / CELL))),
        col = Math.min(GW - 1, Math.max(0, Math.floor(q.x / CELL))),
        v = c[row * GW + col],
        feet = Math.round((env.TR.h(q.x, q.z) * 3.28084) / 100) * 100,
        inPark = env.D.parkm[Math.min(2024, Math.max(0, Math.floor(q.z * 25))) * 1550 + Math.min(1549, Math.max(0, Math.floor(q.x * 25)))],
        s = SEASONS[season];
      if (!inPark) return A.read('Outside the park', 'This habitat model stops at the park boundary.');
      const found = [
        v & MEADOW && 'meadow',
        v & BRUSH && 'shrubland',
        v & OAK && 'oak woods',
        v & PINE && 'pine where black oak often grows',
      ].filter(Boolean);
      if (!v) {
        const why = feet > 9000 ? 'Bears are seldom found above about 9,000 feet.' : 'Rock, water, and bare ground provide no bear forage.';
        return A.read(`About ${fmt(feet)} feet: little for a bear here`, why);
      }
      const here = found.length ? found.join(' and ') : v & PLANTS ? 'other plants' : 'bare ground';
      const food = s.main.some(([bit]) => v & bit);
      A.read(
        `${here[0].toUpperCase() + here.slice(1)}, about ${fmt(feet)} feet`,
        !s.main.length ? 'In winter, most bears are in their dens.' : food ? `In ${s.when}, this habitat provides key bear forage.` : `Bears travel through this habitat, though it is not their primary forage in ${s.when}.`,
      );
    });
  },
};
