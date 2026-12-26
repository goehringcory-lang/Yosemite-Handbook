// The report on any spot of the map: height, rock, ice, fire, birds, plants and the nearest name.
import { H, fmt } from './chart.js';
import { env } from './kit.js';
import { A, para } from './tool.js';
import { zone, firesAt, gi, ROCK } from './stages.js';
import { notesNear } from './notebook/notes.js';

const FT = 3.28084;
const near50 = v => fmt(Math.round(v / 50) * 50);
// what the park's data say about the ground at x, z (kilometers east and south)
export function placeReport(p, { x, z }) {
  const { D, TR } = env,
    ft = TR.h(x, z) * FT,
    cell = gi(x, z),
    unit = D.geog[cell] ? D.geo.u[D.geog[cell] - 1] : null,
    away = (a, b) => Math.hypot(a - x, b - z),
    awayM = (east, north) => away(east / 1000, 81 - north / 1000);
  const [miles, name] = D.places.map(q => [awayM(q[2], q[3]) * 0.6214, q[0]]).sort((a, b) => a[0] - b[0])[0];
  const dem = D.G.dem,
    k = Math.min(dem.h - 1, Math.floor(z / 0.12)) * dem.w + Math.min(dem.w - 1, Math.floor(x / 0.12)),
    ice = D.G.ice[k] * 6 * FT,
    fires = firesAt(x, z),
    falls = D.rockfall.e.filter(e => awayM(e[2], e[3]) < 1).length;
  const B = D.birds,
    points = new Set();
  B.px.forEach((a, j) => awayM(a, B.py[j]) < 2.5 && points.add(j));
  const birds = B.sp
    .map(s => [s.p.filter(j => points.has(j)).length, s.n])
    .filter(s => s[0])
    .sort((a, b) => b[0] - a[0])
    .slice(0, 6);
  const plants = D.plants.sp
    .filter(q => ft >= q.q[0] && ft <= q.q[2])
    .sort((a, b) => Math.abs(a.q[1] - ft) - Math.abs(b.q[1] - ft))
    .slice(0, 6);
  const names = D.names
    .map(n => [away(n[1], n[2]), n])
    .filter(n => n[0] < 2.4)
    .sort((a, b) => a[0] - b[0])
    .slice(0, 3);

  p.textContent = '';
  const title = miles < 0.22 ? name : `${miles < 1 ? 'Near' : miles.toFixed(1) + ' miles from'} ${name}`;
  H('h2', { class: 'plc' }, p, title);
  if (!D.parkm[cell]) para(p, 'This spot is outside the park.', 'dim');
  const row = (label, main, more) => {
    const r = H('div', { class: 'pr' }, p);
    H('h3', {}, r, label);
    para(r, main, 'pb');
    if (more) para(r, more);
  };
  row('Height', `About ${near50(ft)} feet`, ft < 1800 ? 'Foothill edge' : zone(ft) + ' zone');
  if (unit)
    row(
      'Rock underfoot',
      unit[1].replace(/ of Matthes \(1930\)| of Matthews \(1930\)/, ''),
      `${ROCK[unit[3]][0]}${unit[2] ? '. Mapped age: ' + unit[2].replace('(?)', ' (uncertain)') : ''}`,
    );
  row(
    'In the last ice age',
    ice > 40
      ? `Under about ${near50(ice)} feet of ice`
      : D.icem[cell]
        ? 'At the edge of the ice, or just above it'
        : 'Stood above or beyond the ice',
    ice > 40 ? 'Our estimate for about 20,000 years ago' : 'About 20,000 years ago',
  );
  const how = { RX: ' (lit by crews)', ML: ' (allowed to burn)' };
  row(
    'Fire since 1930',
    ['No mapped fire', 'Burned once', 'Burned twice'][fires.length] || `Burned ${fires.length} times`,
    fires.length
      ? fires.map(f => `${f[1] || 'Unnamed'}, ${f[0]}${how[f[2]] || ''}`).join('; ')
      : ft > 8500
        ? 'High forests here seldom burned, even in the past'
        : 'Small fires may be missing from the record',
  );
  if (falls) row('Rockfall', `${falls} recorded within about 0.6 miles`, 'Slides and falls, 1857 to 2025');
  names.forEach(([, n]) => row('A name nearby', n[0], n[4]));
  notesNear(x, z, 2.4)
    .slice(0, 3)
    .forEach(n => row(`Written about ${n.place.name}`, n.text, `${n.source}${n.today ? `. ${n.label}: ${n.today}` : ''}`));
  if (birds.length)
    row(
      'Birds heard nearby',
      birds.map(s => s[1]).join(', '),
      `From ${points.size} survey points within a mile and a half. Sensitive birds left out.`,
    );
  if (plants.length)
    row(
      'Plants at home at this height',
      plants.map(s => s.n).join(', '),
      'By elevation only. Not all will grow in this exact spot.',
    );
  para(p, 'Click another spot to compare. Positions are good to about 40 meters.', 'dim');
  TR.points([{ x, z, c: '#ff3f6c', s: 16 }]);
  A.read(title, `About ${near50(ft)} feet`);
}
// before the first click
export function placeSide(p) {
  H('h2', {}, p, 'Click a spot to see');
  const u = H('ul', {}, p);
  [
    'its height and life zone',
    'the rock underfoot, and how old it is',
    'how deep the last great glacier was there',
    'every mapped fire since 1930 that crossed it',
    'birds heard nearby, and plants that grow at that height',
    'the nearest place-name story, and what people wrote nearby long ago',
  ].forEach(t => H('li', {}, u, t));
}
