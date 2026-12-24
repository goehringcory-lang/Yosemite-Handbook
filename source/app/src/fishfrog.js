// The map of the Frogs and fish page: which animal has which water.
// Protected animals are shown only as a range: heights and the kind of water. No place where one lives is in the code
// or in the data. The data come from scripts/fishfrog/make_data.py.
import { H, S, fmt } from './chart.js';
import { LZ, un } from './data.js';
import { env } from './kit.js';
import { picker } from './picker.js';

// the same colors as the mammal map: red for the animal that is picked, green-blue for the heights where it can live
const HI = '#e4572e',
  BAND = '#2a9d8f',
  WATER = '#3f86c8',
  FT = 3.28084;
// kinds of water and flags, as make_data.py writes them
const [LAKE, RESERVOIR, MEADOW, RIVER, CREEK, STREAM, SNOW] = [0, 1, 2, 3, 4, 5, 6];
const [NATIVE, DISPUTED, CANYON, PORTAL, VALLEY] = [1, 2, 4, 8, 16];
const WIDTH = { [RIVER]: 4.5, [CREEK]: 2.8, [STREAM]: 1.8 };

// ---------- small drawings for the buttons
const line = d =>
  `<svg viewBox="0 0 24 24"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICON = {
  frog: `<svg viewBox="0 0 24 24"><ellipse cx="12" cy="13.5" rx="4.6" ry="5.4"/><circle cx="12" cy="8.6" r="3.6"/><circle cx="9.2" cy="6.2" r="1.9"/><circle cx="14.8" cy="6.2" r="1.9"/><path d="M8.6 11.5 4.6 10 3 13.4M15.4 11.5l4 -1.5 1.6 3.4M8.4 16.2 3.6 14.6 3 20l4 .8M15.6 16.2l4.8-1.6.6 5.4-4 .8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  salamander: `<svg viewBox="0 0 24 24"><circle cx="6.4" cy="5.6" r="3"/><path d="M7.6 7.2c2.6 1.8 4.6 3.4 4.6 6.4s-.6 4.6 1.6 6 5.4.8 7-1.4" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><path d="M9 9.6 5 11.4M11.6 9l2.6-3M11.6 15.4 7.4 16.6M13.8 17.4l3.8-3.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  turtle: `<svg viewBox="0 0 24 24"><ellipse cx="11" cy="12" rx="7" ry="6"/><circle cx="20" cy="12" r="2.6"/><path d="M6.6 7.4 4.6 4.8M15 7l2-2.6M6.6 16.6l-2 2.6M15 17l2 2.6M4 12H2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  fish: `<svg viewBox="0 0 24 24"><path d="M2.5 12C6 6.5 13 6 17 10.6L21.5 7v10L17 13.4C13 18 6 17.500 2.500 12Z"/><circle cx="6.8" cy="11" r="1.3" style="fill:var(--panel)"/></svg>`,
  falls: line('M3 6h6c3 0 3 3 3 5v7M14 9c0 2 0 5 1 8M18 8c0 3 0 6 1 9M4 21c2-2 4-2 6 0s4 2 6 0 3-2 5 0'),
};

// ---------- what each button shows
// name: on the button. say: the sentence under the name. icon. heights: [low, high] in feet, drawn as a ladder.
// band: color the land at those heights. habitat: color these kinds of water at those heights.
// dots: places where people have recorded it. reach: color native water with this flag. view: where to fly.
const range = (name, icon, heights, habitat, water, say) => ({ name, icon, heights, band: true, habitat, water, say });
const ANIMALS = {
  before: {
    name: 'Before 1877',
    title: 'Before 1877: fish stopped at the waterfalls',
    say: 'Only the rivers in red had fish. Every high lake and stream had none.',
    icon: 'falls',
    reach: NATIVE,
    falls: true,
  },
  today: {
    name: 'Today',
    title: 'Today: trout in 245 lakes and ponds',
    say: 'People stocked them there. Sierra Nevada yellow-legged frogs occupy 282 of 2,655 waters, and only 5 hold both.',
    icon: 'fish',
    reach: NATIVE,
    dots: ['brook', 'rainbow', 'brown', 'golden', 'cutthroat'],
  },

  treefrog: {
    name: 'Sierran treefrog',
    say: 'At almost every elevation, near almost any water. Dots mark recorded observations.',
    icon: 'frog',
    dots: ['treefrog'],
  },
  snylf: range(
    'Sierra Nevada yellow-legged frog',
    'frog',
    [4500, 12000],
    [LAKE, RESERVOIR],
    'Lakes and ponds at those elevations',
    'High lakes, ponds, and streams from about 4,500 to 12,000 feet. Range only: no frog site is shown.',
  ),
  ytoad: range(
    'Yosemite toad',
    'frog',
    [6500, 11200],
    [MEADOW],
    'Meadows at those elevations',
    'Wet meadows and snowmelt pools from about 6,500 to 11,200 feet. Range only: no toad site is shown.',
  ),
  catoad: {
    name: 'California toad',
    say: 'The toad of lower elevations, including Yosemite Valley. Dots mark recorded observations.',
    icon: 'frog',
    dots: ['catoad'],
  },
  redleg: {
    name: 'Red-legged frog',
    title: 'California red-legged frog',
    say: 'Yosemite Valley, where biologists had released 10,000 frogs by May 2026. No site is shown.',
    icon: 'frog',
    valley: 'lives',
    view: 'valley',
    heights: [3900, 4100],
  },
  fylf: {
    name: 'Foothill yellow-legged frog',
    say: 'Extirpated from the park; once lived in low, rocky foothill streams. Biologists collected eggs in 2025 to rear frogs for reintroduction.',
    icon: 'frog',
  },
  bullfrog: {
    name: 'Bullfrog',
    title: 'American bullfrog',
    say: 'Introduced and now eradicated from Yosemite Valley; crews removed the last adult there in 2019.',
    icon: 'frog',
    valley: 'gone',
    view: 'valley',
  },

  newt: {
    name: 'Sierra newt',
    say: 'Foothill streams, ponds, and woodlands up to about 6,500 feet. Toxic skin secretions: do not pick it up.',
    icon: 'salamander',
    heights: [2000, 6500],
    band: true,
    dots: ['newt'],
  },
  lyell: range(
    'Mount Lyell salamander',
    'salamander',
    [4000, 12000],
    null,
    null,
    'Wet rock beside melting snow and seeps, from about 4,000 to 12,000 feet. Range only, not a map of sightings.',
  ),
  ensatina: {
    name: 'Ensatina',
    say: 'Under logs and bark in damp forest; recorded here mostly below 6,600 feet.',
    icon: 'salamander',
    dots: ['ensatina'],
  },
  arboreal: {
    name: 'Arboreal salamander',
    say: 'Foothill oak woodlands up to about 5,000 feet. Climbs trees; few park records exist.',
    icon: 'salamander',
    heights: [2000, 5000],
    band: true,
    dots: ['arboreal'],
  },
  hellhollow: {
    name: 'Hell Hollow salamander',
    title: 'Hell Hollow slender salamander',
    say: 'Low western foothills, about 650 to 2,100 feet, reaching only the park’s lowest corner.',
    icon: 'salamander',
    heights: [650, 2100],
    band: true,
    dots: ['hellhollow'],
    view: [11.5, 57.6, 13, 215, 48],
  },
  gregarious: {
    name: 'Gregarious salamander',
    title: 'Gregarious slender salamander',
    say: 'Western foothills and lower montane forest up to about 5,900 feet; few park records exist.',
    icon: 'salamander',
    heights: [2000, 5900],
    band: true,
    dots: ['gregarious'],
  },
  turtle: range(
    'Pond turtle',
    'turtle',
    [2000, 6500],
    [LAKE, MEADOW, RIVER],
    'Ponds, meadows, and rivers at those elevations',
    'Ponds, streams, and meadows below about 6,500 feet. Range only: no turtle site is shown.',
  ),

  rainbow: {
    name: 'Rainbow trout',
    say: 'Yosemite’s only native trout. Historically confined below waterfalls, people later stocked it into high lakes and streams.',
    icon: 'fish',
    reach: NATIVE,
    dots: ['rainbow'],
  },
  sucker: {
    name: 'Sacramento sucker',
    say: 'Native to the Merced River and common in Yosemite Valley; likely introduced to Tenaya Lake alongside trout.',
    icon: 'fish',
    reach: NATIVE,
    dots: ['sucker'],
  },
  pikeminnow: {
    name: 'Pikeminnow',
    title: 'Sacramento pikeminnow',
    say: 'A large native predator of the lower Merced River, up to about El Portal.',
    icon: 'fish',
    reach: PORTAL,
    view: 'canyon',
  },
  hardhead: {
    name: 'Hardhead',
    say: 'A rare native minnow of conservation concern, found in the lower Merced River at the park’s western edge.',
    icon: 'fish',
    reach: PORTAL,
    view: 'canyon',
  },
  roach: {
    name: 'California roach',
    say: 'A finger-length native minnow of the lower Merced River, also present in Hetch Hetchy Reservoir.',
    icon: 'fish',
    reach: PORTAL,
    reservoir: true,
  },
  sculpin: {
    name: 'Riffle sculpin',
    say: 'A small native fish of fast, rocky riffles in the lower Merced River.',
    icon: 'fish',
    reach: CANYON,
    view: 'canyon',
  },

  brook: {
    name: 'Brook trout',
    say: 'Introduced from eastern North America; now the most abundant fish in Yosemite, mainly in high-elevation waters.',
    icon: 'fish',
    dots: ['brook'],
  },
  brown: {
    name: 'Brown trout',
    say: 'Introduced from Europe starting in 1897; inhabits the Merced River (including Yosemite Valley) and lower lakes and streams.',
    icon: 'fish',
    dots: ['brown'],
  },
  golden: {
    name: 'Golden trout',
    say: 'Native to the Kern River basin; stocked into very high Yosemite lakes starting in 1919.',
    icon: 'fish',
    dots: ['golden'],
  },
  cutthroat: {
    name: 'Cutthroat trout',
    say: 'Stocked beginning in 1892, but never established; most park records are historic.',
    icon: 'fish',
    dots: ['cutthroat'],
  },
  smallmouth: {
    name: 'Smallmouth bass',
    say: 'Introduced from eastern North America; inhabits the Merced River near El Portal.',
    icon: 'fish',
    reach: PORTAL,
    view: 'canyon',
  },
  kokanee: {
    name: 'Kokanee',
    say: 'A salmon that spends its entire life in fresh water. Current park locations could not be confirmed.',
    icon: 'fish',
  },
  bluegill: {
    name: 'Bluegill',
    say: 'An introduced sunfish. Current park locations could not be confirmed.',
    icon: 'fish',
  },
  grayling: {
    name: 'Arctic grayling',
    say: 'No longer present. Stocked in a high lake in 1930, with none reported since 1942.',
    icon: 'fish',
  },
  dolly: {
    name: 'Dolly Varden',
    say: 'No longer present. Likely stocked very early, with no reports after 1949.',
    icon: 'fish',
  },
};
const GROUPS = [
  ['Fish then and now', ['before', 'today']],
  ['Frogs and toads', ['treefrog', 'snylf', 'ytoad', 'catoad', 'redleg', 'fylf', 'bullfrog']],
  ['Salamanders and turtle', ['newt', 'lyell', 'ensatina', 'arboreal', 'hellhollow', 'gregarious', 'turtle']],
  ['Native fish', ['rainbow', 'sucker', 'pikeminnow', 'hardhead', 'roach', 'sculpin']],
  [
    'Nonnative fish',
    ['brook', 'brown', 'golden', 'cutthroat', 'smallmouth', 'kokanee', 'bluegill', 'grayling', 'dolly'],
  ],
];
const nameOf = k => ANIMALS[k].title || ANIMALS[k].name;

// words on the map: [text, x, z] in the map's km
const PLACES = [
  ['Yosemite Valley', 26.5, 51.7],
  ['Tuolumne Meadows', 48.4, 36.1],
  ['Hetch Hetchy', 17, 27.7],
  ['Wawona', 22.8, 73.3],
  ['Mount Lyell', 57.3, 51.7],
];

// ---------- the water, unpacked once
let water = null;
function unpack(d) {
  return (water ||= un(d.water).then(bytes => {
    const a = new Int16Array(bytes.buffer),
      out = [];
    for (let i = 0; i < a.length; ) {
      const kind = a[i++],
        flags = a[i++],
        elev = a[i++],
        name = d.names[a[i++]],
        rings = a[i++],
        path = new Path2D(),
        box = [1e9, 1e9, -1e9, -1e9];
      for (let r = 0; r < rings; r++) {
        const n = a[i++];
        for (let k = 0, x = 0, y = 0; k < n; k++) {
          x += a[i++];
          y += a[i++];
          k ? path.lineTo(x, y) : path.moveTo(x, y);
          box[0] = Math.min(box[0], x);
          box[1] = Math.min(box[1], y);
          box[2] = Math.max(box[2], x);
          box[3] = Math.max(box[3], y);
        }
        if (kind < RIVER || kind === SNOW) path.closePath();
      }
      out.push({ kind, flags, ft: elev * FT, name, path, box });
    }
    return out;
  }));
}

// a lake, meadow or snow field. Small ponds get a dot, so that they can be seen from far away.
function area(x, f, color, grow) {
  const [a, b, c, d] = f.box;
  x.fillStyle = x.strokeStyle = color;
  if (c - a < 4 && d - b < 4) {
    x.beginPath();
    x.arc((a + c) / 2, (b + d) / 2, grow > 3 ? Math.max(6, grow) : grow ? 4 : 2, 0, 7);
    x.fill();
    return;
  }
  x.fill(f.path, 'evenodd');
  if (grow) {
    x.lineWidth = grow;
    x.stroke(f.path);
  }
}
const stroke = (x, f, color, width) => {
  x.strokeStyle = color;
  x.lineWidth = width;
  x.stroke(f.path);
};
const isLine = f => f.kind >= RIVER && f.kind <= STREAM;

function drawWater(x, list, a, d) {
  x.lineJoin = x.lineCap = 'round';
  for (const f of list) {
    if (f.kind === SNOW) area(x, f, 'rgba(236,245,250,.9)');
    else if (isLine(f)) stroke(x, f, WATER, WIDTH[f.kind]);
    else if (f.kind !== MEADOW) area(x, f, WATER, 1.5);
  }
  // the kinds of water this animal needs, at the heights it can live
  if (a.habitat) {
    const [lo, hi] = a.heights;
    for (const f of list)
      if (a.habitat.includes(f.kind) && f.ft >= lo && f.ft <= hi)
        isLine(f) ? stroke(x, f, HI, WIDTH[f.kind] + 2) : area(x, f, HI, f.kind === MEADOW ? 9 : 4);
  }
  if (a.reach) {
    for (const f of list) if (isLine(f) && f.flags & a.reach) stroke(x, f, HI, 15);
    // accounts differ on whether fish reached Hetch Hetchy: dashes
    if (a.reach === NATIVE) {
      x.setLineDash([14, 12]);
      for (const f of list) if (isLine(f) && f.flags & DISPUTED) stroke(x, f, HI, 12);
      x.setLineDash([]);
    }
  }
  if (a.reservoir) for (const f of list) if (f.name === 'Hetch Hetchy Reservoir') area(x, f, HI, 3);
  if (a.valley) {
    const [cx, cz, rx, rz] = d.valley.map(v => v * 25);
    x.save();
    x.beginPath();
    x.ellipse(cx, cz, rx, rz, 0, 0, 7);
    x.fillStyle = a.valley === 'lives' ? 'rgba(228,87,46,.34)' : 'rgba(228,87,46,.12)';
    x.fill();
    x.lineWidth = 7;
    x.strokeStyle = HI;
    x.setLineDash([22, 14]);
    x.stroke();
    x.setLineDash([]);
    if (a.valley === 'gone') {
      x.clip();
      x.lineWidth = 6;
      for (let k = -rx - rz; k < rx + rz; k += 38) {
        x.beginPath();
        x.moveTo(cx + k - rz, cz + rz);
        x.lineTo(cx + k + rz, cz - rz);
        x.stroke();
      }
    }
    x.restore();
    // the water of the Valley, on top
    for (const f of list) if (f.flags & VALLEY && isLine(f) && f.kind !== STREAM) stroke(x, f, WATER, WIDTH[f.kind]);
  }
}

// ---------- the ladder of heights beside the map
// title: what the bar says, in words. range: [low, high] in feet.
function ladder(box, title, [lo, hi], color) {
  box.textContent = '';
  const W = box.clientWidth - 20,
    s = S('svg', { width: W, height: 70, role: 'img', 'aria-label': title }, box),
    LOW = 500,
    HIGH = 13500,
    X = ft => 4 + ((Math.max(LOW, Math.min(HIGH, ft)) - LOW) / (HIGH - LOW)) * (W - 8),
    text = (x, y, t, anchor = 'middle', weight = 400) =>
      S('text', { x, y, 'text-anchor': anchor, 'font-size': 15, 'font-weight': weight, fill: 'var(--ink)' }, s, t);
  text(2, 14, title, 'start', 650);
  S('rect', { x: 4, y: 28, width: W - 8, height: 16, rx: 4, fill: 'var(--soft)', stroke: 'var(--line)' }, s);
  S('rect', { x: X(lo), y: 28, width: Math.max(5, X(hi) - X(lo)), height: 16, rx: 4, fill: color }, s);
  [
    [4000, 'Valley'],
    [8600, 'Tuolumne'],
  ].forEach(([ft, t]) => {
    S('line', { x1: X(ft), x2: X(ft), y1: 25, y2: 51, stroke: 'var(--ink)', opacity: 0.6 }, s);
    text(X(ft), 65, t);
  });
  text(2, 65, '500', 'start');
  text(W - 2, 65, '13,500 ft', 'end');
}

// ---------- the scene
export function fishFrogMap(first) {
  const { A, D, TR } = env,
    d = LZ('fishfrog');
  let key = ANIMALS[first] ? first : 'today',
    list = null,
    closed = false,
    viewNow = '',
    asked = null, // the place on the map that was clicked
    dotsNow = [],
    note;
  A.map();
  TR.set({ view: 'park', relief: 1, labels: [] });

  const ft = (x, z) => TR.h(x, z) * FT;
  const dotsOf = a =>
    (a.dots || []).flatMap(k =>
      (d.dots[k] || []).map(([x, z, n, y0, y1]) => ({ x, z, n, y0, y1, k, c: HI, s: 9, ft: null })),
    );
  const points = () => {
    const a = ANIMALS[key],
      p = [...dotsNow];
    if (a.falls) d.falls.forEach(([name, x, z]) => p.push({ x, z, fall: name, c: '#12303a', s: 13 }));
    if (asked) p.push({ x: asked.x, z: asked.z, c: '#c2185b', s: 17, mark: true });
    TR.points(p);
  };
  const heading = () => {
    const a = ANIMALS[key];
    A.read(nameOf(key), a.say);
  };

  function legend(a) {
    const rows = [];
    if (a.dots) rows.push({ c: HI, l: key === 'today' ? 'Dots: where trout have been recorded' : 'Where people have recorded it' });
    if (a.reach) rows.push({ c: HI, l: a.reach === NATIVE ? 'Lines: native fish water' : 'Lines: where it lives' });
    if (a.reach === NATIVE) rows.push({ c: 'repeating-linear-gradient(90deg,' + HI + ' 0 4px,transparent 4px 7px)', l: 'Dashes: accounts differ' });
    if (a.band) rows.push({ c: BAND, l: 'Heights where it can live' });
    if (a.habitat) rows.push({ c: HI, l: a.water });
    if (a.valley) rows.push({ c: HI, l: a.valley === 'lives' ? 'Yosemite Valley' : 'Removed from here' });
    if (a.falls) rows.push({ c: '#12303a', l: 'Big falls' });
    rows.push({ c: WATER, l: key === 'before' ? 'Water with no fish' : 'Lakes and streams' });
    A.legend(rows);
  }
  const notes = a =>
    !(a.habitat || a.band || a.valley || a.dots || a.reach)
      ? 'Nothing is mapped for this species. Click the map to see which species could live at that elevation.'
      : a.habitat || a.band || a.valley
      ? 'Range only, not a map of sightings. Click the map to see which species could live at that elevation.'
      : a.dots
        ? 'Dots show recorded observations rounded to about 1 km (GBIF). Click the map to see which species could live at that elevation.'
        : 'Click the map to see which species could live at that elevation.';

  function labels(a) {
    let L = PLACES;
    if (a.falls) L = [...d.falls.map(([n, x, z]) => [n, x, z]), ...PLACES.filter(p => p[0] !== 'Yosemite Valley')];
    if (a.view === 'canyon' || Array.isArray(a.view)) L = [['El Portal', 12, 57.6], ['Arch Rock', 16.8, 56.35], ...PLACES];
    TR.label(L);
  }

  function show() {
    const a = ANIMALS[key];
    asked = null;
    dotsNow = dotsOf(a);
    heading();
    legend(a);
    note = notes(a);
    A.note(note);
    TR.bands(a.band ? [[a.heights[0], a.heights[1], BAND, 0.62]] : []);
    TR.draw(x => list && drawWater(x, list, a, d));
    labels(a);
    points();
    const go = a.view || 'park';
    if (go !== viewNow) {
      TR.view(go === 'park' ? 'park' : d.views[go] || go);
      viewNow = go;
    }
    // the ladder, where there is room for it beside the map
    const inset = document.querySelector('#inset'),
      recorded = d.heights[key],
      range = a.heights || recorded;
    if (range && document.querySelector('#view').clientWidth >= 640) {
      inset.style.cssText = 'height:auto;width:330px';
      A.inset(box => ladder(box, heightWords(a, range), range, a.band ? BAND : HI));
    } else inset.hidden = true;
  }
  function heightWords(a, [lo, hi]) {
    if (a.valley) return 'Yosemite Valley, about 4,000 feet';
    if (!a.heights) return `Recorded from about ${fmt(lo)} to ${fmt(hi)} feet`;
    return lo <= 2000 && a.name !== 'Hell Hollow salamander'
      ? `Lives below about ${fmt(hi)} feet`
      : `Lives from about ${fmt(lo)} to ${fmt(hi)} feet`;
  }

  // ---------- click: who could live here?
  const probe = document.createElement('canvas').getContext('2d');
  function ask(q) {
    const x = q.x * 25,
      y = q.z * 25,
      h = ft(q.x, q.z),
      i = Math.min(2024, Math.max(0, Math.floor(q.z * 25))) * 1550 + Math.min(1549, Math.max(0, Math.floor(q.x * 25)));
    const outside = D.parkm && !D.parkm[i];
    asked = outside ? null : q;
    points();
    if (outside) return A.read('Outside the park', 'Click inside the park line.');
    const near = (f, by) => x >= f.box[0] - by && x <= f.box[2] + by && y >= f.box[1] - by && y <= f.box[3] + by;
    probe.lineWidth = 16;
    const lake = list?.find(
      f => (f.kind === LAKE || f.kind === RESERVOIR) && f.name && near(f, 6) && (probe.isPointInPath(f.path, x, y, 'evenodd') || probe.isPointInStroke(f.path, x, y)),
    );
    const native = list?.some(f => isLine(f) && f.flags & NATIVE && near(f, 14) && probe.isPointInStroke(f.path, x, y));
    const [cx, cz, rx, rz] = d.valley,
      inValley = ((q.x - cx) / rx) ** 2 + ((q.z - cz) / rz) ** 2 <= 1 && h < 4600;
    const who = [
      'treefrog',
      ...['newt', 'snylf', 'ytoad', 'lyell', 'arboreal', 'hellhollow', 'gregarious', 'turtle'].filter(
        k => h >= (ANIMALS[k].heights[0] === 2000 ? 0 : ANIMALS[k].heights[0]) && h <= ANIMALS[k].heights[1],
      ),
      ...(h <= 8300 ? ['catoad'] : []),
      ...(h <= 11000 ? ['ensatina'] : []),
      ...(inValley ? ['redleg'] : []),
    ];
    const trout = d.dots.brook.concat(d.dots.rainbow, d.dots.brown, d.dots.golden).some(
      p => Math.hypot(p[0] - q.x, p[1] - q.z) < 0.9,
    );
    A.read(
      `${lake ? lake.name : 'This spot'}, about ${fmt(Math.round(h / 100) * 100)} feet`,
      `Species whose elevation range includes this spot: ${who.map(k => ANIMALS[k].name).join(', ')}. ` +
        (native
          ? 'The river here had native fish.'
          : trout
            ? 'No fish are native to this spot, but trout have been recorded nearby.'
            : 'No fish are native to this spot.'),
    );
  }

  A.click(ask);
  A.hover(
    p =>
      p &&
      !p.mark && [
        p.fall || nameOf(p.k),
        p.fall
          ? 'Too tall for fish to climb'
          : [`${p.n} record${p.n === 1 ? '' : 's'}`, p.y0 ? (p.y0 === p.y1 ? `in ${p.y0}` : `${p.y0} to ${p.y1}`) : ''],
      ],
  );
  const pk = picker(document.getElementById('ctl'), {
    groups: GROUPS.map(([name, keys]) => ({
      name,
      items: keys.map(k => ({ key: k, label: ANIMALS[k].name, icon: ICON[ANIMALS[k].icon] })),
    })),
    value: key,
    on: k => {
      key = k;
      show();
    },
  });
  const from = (lo, hi) => `${fmt(lo)} to ${fmt(hi)}`;
  const shows = a => {
    const what = [
      (a.band || a.habitat) && 'Range',
      a.reach && 'River stretch',
      a.valley && (a.valley === 'lives' ? 'Yosemite Valley' : 'Removed from Yosemite Valley'),
      a.dots && 'Records',
    ].filter(Boolean);
    return what.join(' and ') || 'Nothing';
  };
  A.table(
    ['Species', 'Group', 'What the map shows', 'Elevation range (feet)', 'Recorded in the park (feet)', '1 km squares recorded'],
    GROUPS.slice(1).flatMap(([group, keys]) =>
      keys.map(k => {
        const a = ANIMALS[k];
        return [
          nameOf(k),
          group,
          shows(a),
          a.heights && !a.valley ? (a.heights[0] <= 2000 && k !== 'hellhollow' ? `below ${fmt(a.heights[1])}` : from(...a.heights)) : null,
          d.heights[k] ? from(...d.heights[k]) : null,
          a.dots ? a.dots.reduce((n, q) => n + (d.dots[q]?.length || 0), 0) : null,
        ];
      }),
    ),
    'the animals',
  );

  show();
  unpack(d).then(out => {
    if (closed) return;
    list = out;
    TR.draw(x => drawWater(x, list, ANIMALS[key], d));
  });
  A.on(() => {
    closed = true;
    pk.el.remove();
    document.querySelector('#inset').style.cssText = '';
  });
}

export const WATER_SCENES = { lakes: fishFrogMap };
