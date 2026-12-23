// The mammal map: every mammal of the park on one 3D map (scene "mammap", data data/d_mamm.json).
// Dots are public records, counted in squares of 1 km. The colored band is every place at the heights where
// an animal lives. A protected animal has a band only: the data file holds no record of it at all.
import { H, fmt } from '../chart.js';
import { LZ } from '../data.js';
import { env } from '../kit.js';
import { A } from '../tool.js';
import { el } from '../picture.js';
import { LB } from '../stages.js';
import { picker } from '../picker.js';

const DOT = '#e4572e',
  BAND = '#2a9d8f',
  THEN = '#c98a2b',
  SAME = '#2f8a72',
  LOST = '#e0662a',
  GAINED = '#2f78c4';
const FROM_RECORDS = 'where the middle 96% of park records fall';
const LOW = 1800, // a range that starts here starts at the bottom of the park
  HIGH = 13100; // and one that ends here reaches the summits

let chosen = 'bear'; // kept while the page is open

// on a short laptop screen the words under the map scroll, so that the map keeps its room
const CSS = '@media (max-height:700px) and (min-width:901px){#note.mm{max-height:44px;overflow-y:auto}}';
function style() {
  if (!document.getElementById('mm-style')) H('style', { id: 'mm-style' }, document.head, CSS);
}

const feet = ([lo, hi]) =>
  lo <= LOW
    ? hi >= HIGH
      ? 'Any height in the park'
      : `Up to about ${fmt(hi)} feet`
    : hi >= HIGH
      ? `About ${fmt(lo)} feet to the summits`
      : `About ${fmt(lo)} to ${fmt(hi)} feet`;
const many = (n, one, more) => `${fmt(n)} ${n === 1 ? one : more}`;
const counts = (seen, specimens) =>
  [
    seen && many(seen, 'photo or sighting', 'photos and sightings'),
    specimens && many(specimens, 'museum specimen', 'museum specimens'),
  ]
    .filter(Boolean)
    .join(' and ');
const squares = s => {
  const out = [];
  for (let i = 0; i < (s.d || []).length; i += 4)
    out.push({ x: s.d[i] + 0.5, z: s.d[i + 1] + 0.5, seen: s.d[i + 2], specimens: s.d[i + 3] });
  return out;
};

// the line under the name: what the map is showing for this animal
function says(s) {
  if (s.gone) return s.k === 'wolf' ? 'Not known to live in the park' : 'Gone from the park';
  if (s.p)
    return s.r
      ? `Protected, so no sites are shown. ${feet(s.r)}: a range, not sightings.`
      : 'Protected, so no sites are shown.';
  if (s.d)
    return s.r
      ? s.rn === FROM_RECORDS
        ? 'Most park records: ' + feet(s.r).replace(/^About/, 'about')
        : feet(s.r)
      : 'Dots only: we have no height range for it';
  if (s.pin) return 'Trapped at the eastern crest in 2008, just past the edge of this map';
  return s.r ? `${feet(s.r)}: a range, not sightings` : 'No records on this map';
}

function mammap() {
  const M = LZ('mamm'),
    by = new Map(M.sp.map(s => [s.k, s])),
    TR = env.TR;
  let view = 'map', // or 'then' or 'change', for the animals that were surveyed twice
    shown = [];
  if (!by.has(chosen)) chosen = M.sp[0].k;
  A.map();
  style();
  el.note.classList.add('mm');
  A.on(() => el.note.classList.remove('mm'));
  TR.set({ view: 'park', relief: 1, labels: LB.park });
  TR.view('park');

  const draw = () => {
    const s = by.get(chosen);
    seg.style.display = s.tn ? '' : 'none';
    [...seg.children].forEach((b, i) => b.setAttribute('aria-pressed', ['map', 'then', 'change'][i] === view));
    TR.label(s.pin ? [[s.pin[2], s.pin[0], s.pin[1], 160, 'tag'], ...LB.park] : LB.park);
    if (view === 'map') {
      TR.bands(s.r ? [[s.r[0] <= LOW ? 0 : s.r[0], s.r[1] >= HIGH ? 2e4 : s.r[1], BAND, 0.62]] : []);
      shown = squares(s).map(q => ({
        ...q,
        c: DOT,
        s: 8,
        tip: [s.n, 'In this square kilometer:', counts(q.seen, q.specimens)],
      }));
      TR.points(shown);
      A.read(s.n, says(s));
      A.legend(
        [
          shown.length && { c: DOT, l: `${counts(s.obs, s.mus)} (GBIF)${s.gone ? '' : ': where people looked'}` },
          s.r && {
            c: BAND,
            l:
              s.rn === FROM_RECORDS
                ? 'Heights of most records (our count)'
                : s.tn
                  ? 'Heights from the resurvey'
                  : 'Heights where it can live',
          },
        ].filter(Boolean),
      );
      A.note('');
      H('b', {}, el.note, s.fact);
      const more = [
        s.st && !s.gone && `Status: ${s.st}.`,
        s.hab && `Habitat: ${s.hab}`,
        s.resurvey,
        s.odd &&
          `${many(s.odd, 'record', 'records')} far outside its heights ${s.odd === 1 ? 'is left off as a likely mistake' : 'are left off as likely mistakes'}.`,
        s.r && s.rn !== FROM_RECORDS && `Heights: ${s.rn}.`,
      ].filter(Boolean);
      el.note.append(' ' + more.join(' '));
    } else {
      const { then: a, now: b, t, x } = s.tn;
      shown = [];
      TR.points(null);
      if (view === 'then') {
        TR.bands([[a[0], a[1], THEN, 0.72]]);
        A.read(`${s.n}, 1914 to 1920`, `Found from about ${fmt(a[0])} to ${fmt(a[1])} feet`);
        A.legend([{ c: THEN, l: 'Range then' }]);
      } else {
        const B = [[Math.max(a[0], b[0]), Math.min(a[1], b[1]), SAME, 0.72]];
        if (b[0] < a[0]) B.push([b[0], a[0], GAINED, 0.8, 1]);
        if (a[0] < b[0]) B.push([a[0], b[0], LOST, 0.8, 1]);
        if (b[1] < a[1]) B.push([b[1], a[1], LOST, 0.8, 1]);
        TR.bands(B);
        A.read(s.n, t);
        A.legend([
          { c: SAME, l: 'Still there' },
          { c: LOST, l: 'Striped: lost' },
          { c: GAINED, l: 'Striped: gained' },
        ]);
      }
      A.note(['West side, Moritz and others 2008. Elevation only, not habitat.', x].filter(Boolean).join(' '));
    }
  };

  const list = picker(el.ctl, {
    value: chosen,
    groups: M.groups.map((name, g) => ({
      name,
      items: M.sp
        .filter(s => s.g === g)
        .map(s => ({ key: s.k, label: s.n, sub: s.s, mark: s.d ? 'dots' : s.r ? 'band' : undefined })),
    })),
    on: k => {
      chosen = k;
      view = 'map';
      draw();
    },
  });
  const seg = A.seg(
    [
      ['map', 'Records'],
      ['then', '1914 to 1920'],
      ['change', 'What changed'],
    ],
    view,
    v => {
      view = v;
      draw();
    },
  );

  list.el.firstChild.appendChild(seg); // on the row with the search box, where there is space

  A.hover(p => p.tip);
  // a tap says what is there, and keeps you on this map
  A.click(q => {
    const s = by.get(chosen),
      ft = Math.round((TR.h(q.x, q.z) * 3.28084) / 50) * 50;
    let near = null,
      least = 0.9;
    for (const p of shown) {
      const d = Math.hypot(p.x - q.x, p.z - q.z);
      if (d < least) ((near = p), (least = d));
    }
    if (near) return A.read(s.n, `In this square kilometer: ${counts(near.seen, near.specimens)}`);
    const range = view === 'then' ? s.tn.then : view === 'change' ? s.tn.now : s.r;
    const inside = range && ft >= (range[0] <= LOW ? 0 : range[0]) && ft <= (range[1] >= HIGH ? 2e4 : range[1]);
    const whose = !s.tn ? 'its heights' : view === 'then' ? 'its heights then' : 'the resurvey’s heights';
    A.read(s.n, `About ${fmt(ft)} feet here${range ? `: ${inside ? 'inside' : 'outside'} ${whose}` : ''}`);
  });

  A.table(
    [
      'Animal',
      'Group',
      'Heights (feet)',
      'Where the heights come from',
      'Photos and sightings',
      'Museum specimens',
      'Status',
    ],
    M.sp.map(s => [
      s.n,
      M.groups[s.g],
      s.r ? `${s.r[0]} to ${s.r[1]}` : null,
      s.rn || null,
      s.p ? 'not shown' : (s.obs ?? 0),
      s.p ? 'not shown' : (s.mus ?? 0),
      s.st || null,
    ]),
    'all the mammals',
  );
  draw();
}

export const MAMMAL_SCENES = { mammap };
