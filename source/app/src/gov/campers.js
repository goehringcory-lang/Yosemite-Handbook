// Where Yosemite's campers come from: every ZIP code is a light, and the bookings fly to the park.
import { H, tip, fmt } from '../chart.js';
import { LZ, un } from '../data.js';
import { alive, canvas, words, calm, clamp, headRoom, rng } from '../kit.js';
import { A } from '../tool.js';
import { camera } from './points.js';

const HALO = 'rgba(4,9,14,.92)',
  KINDS = [
    { c: [255, 206, 120], to: 200, name: 'within 200 miles' },
    { c: [255, 134, 104], to: 800, name: '200 to 800 miles away' },
    { c: [118, 192, 255], to: 1e9, name: 'farther away' },
  ],
  MILE = 0.3408, // units of the map in one mile
  PARK = [84.1, 334.7],
  OFF = 65535;
const STATES = Object.fromEntries(
  'AK Alaska,AL Alabama,AR Arkansas,AZ Arizona,CA California,CO Colorado,CT Connecticut,DC Washington DC,DE Delaware,FL Florida,GA Georgia,HI Hawaii,IA Iowa,ID Idaho,IL Illinois,IN Indiana,KS Kansas,KY Kentucky,LA Louisiana,MA Massachusetts,MD Maryland,ME Maine,MI Michigan,MN Minnesota,MO Missouri,MS Mississippi,MT Montana,NC North Carolina,ND North Dakota,NE Nebraska,NH New Hampshire,NJ New Jersey,NM New Mexico,NV Nevada,NY New York,OH Ohio,OK Oklahoma,OR Oregon,PA Pennsylvania,RI Rhode Island,SC South Carolina,SD South Dakota,TN Tennessee,TX Texas,UT Utah,VA Virginia,VT Vermont,WA Washington,WI Wisconsin,WV West Virginia,WY Wyoming'
    .split(',')
    .map(s => [s.slice(0, 2), s.slice(3)]),
);
const color = ([r, g, b], a) => `rgba(${r},${g},${b},${a})`;
const kind = miles => KINDS.findIndex(k => miles < k.to);

// the numbers, unpacked: places in units of the map, north is up
async function unpack(S) {
  const [xy, zip, town, towns, sum, i, v] = await Promise.all([S.xy, S.zip, S.town, S.towns, S.all, S.i, S.v].map(un)),
    short = b => new Uint16Array(b.buffer, b.byteOffset, b.byteLength >> 1),
    step = short(zip),
    delta = new Int16Array(i.buffer, i.byteOffset, i.byteLength >> 1),
    P = short(xy),
    D = {
      n: S.n,
      x: new Float32Array(S.n),
      y: new Float32Array(S.n),
      miles: new Float32Array(S.n),
      zip: new Uint32Array(S.n),
      town: short(town),
      all: short(sum),
      towns: new TextDecoder().decode(towns).split('\n'),
      booked: short(v),
      whose: new Uint16Array(delta.length),
    };
  for (let k = 0, z = 0; k < S.n; k++) {
    D.zip[k] = z += step[k];
    const off = P[k * 2] === OFF;
    D.x[k] = off ? NaN : P[k * 2] / 64;
    D.y[k] = 610 - P[k * 2 + 1] / 64;
    D.miles[k] = off ? 2400 : Math.hypot(D.x[k] - PARK[0], D.y[k] - PARK[1]) / MILE;
  }
  for (let q = 0, s = 0; q < delta.length; q++) D.whose[q] = s += delta[q];
  return D;
}

export async function campers() {
  const open = alive(),
    S = LZ('campers'),
    US = LZ('us'),
    D = await unpack(S);
  if (!open()) return;
  const years = S.y,
    all = Float32Array.from(D.all), // bookings of every ZIP code in all years
    total = new Float32Array(D.n); // and in the year that is shown
  const order = [...all.keys()].filter(i => D.x[i] === D.x[i]).sort((a, b) => all[a] - all[b]);
  // the paths: one for each area with the same first three digits
  const area = new Map();
  for (const i of order) {
    const k = Math.floor(D.zip[i] / 100),
      g = area.get(k) || { x: 0, y: 0, n: 0 };
    area.set(k, g);
    g.x += D.x[i] * all[i];
    g.y += D.y[i] * all[i];
    g.n += all[i];
  }
  const path = (x, y, n) => ({ x, y, n, miles: Math.hypot(x - PARK[0], y - PARK[1]) / MILE }),
    paths = [...area.values()].map(g => path(g.x / g.n, g.y / g.n, g.n)).sort((a, b) => a.n - b.n);
  let g = null,
    W = 0,
    Hh = 0,
    zoom = 0, // 0: the whole country, 1: California
    year = 0, // 0: all years together
    mine = null, // the place that the reader typed
    lost = false, // or a place without bookings
    now = null,
    cam = null,
    back = null,
    from = null,
    k = 1,
    t0 = 0,
    part = [1, 0, 0],
    last = 0;
  const small = () => W < 700;
  const view = () =>
    small()
      ? zoom
        ? { at: [95, 318, 0], far: 900, az: 0, el: 52, fov: 18 }
        : { at: [400, 318, 0], far: 2300, az: 78, el: 34, fov: 18 }
      : zoom
        ? { at: [58, 312, 0], far: 268000 / Math.max(420, Hh), az: 5, el: 50, fov: 18 }
        : { at: [452, 306, 0], far: Math.max(1630, 1940000 / W), az: 0, el: 40, fov: 18 };
  const look = v => {
    now = v;
    cam = camera(v, W, Hh, small() ? [0, zoom ? 0.02 : 0.02] : [zoom ? 0.02 : 0.04, 0.03]);
  };
  const trace = (x, p) => {
    for (let i = 0; i < p.length; i += 2) {
      const [a, b] = cam.spot(p[i], 610 - p[i + 1], 0);
      i ? x.lineTo(a, b) : x.moveTo(a, b);
    }
  };
  // a place on the way from a home to the park, high in the middle
  const way = (p, t) => {
    const d = Math.hypot(p.x - PARK[0], p.y - PARK[1]);
    return cam.spot(p.x + (PARK[0] - p.x) * t, p.y + (PARK[1] - p.y) * t, d * (0.62 + 14 / (d + 20)) * t * (1 - t));
  };
  const curve = (x, p, to = 1, steps = 26) => {
    x.beginPath();
    for (let i = 0; i <= steps; i++) {
      const [a, b] = way(p, (to * i) / steps);
      i ? x.lineTo(a, b) : x.moveTo(a, b);
    }
    x.stroke();
  };
  const glow = [...KINDS.map(q => q.c), [255, 255, 255]].map(c => {
    const s = document.createElement('canvas');
    s.width = s.height = 64;
    const x = s.getContext('2d'),
      f = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    f.addColorStop(0, 'rgba(255,255,255,.95)');
    f.addColorStop(0.14, color(c, 0.85));
    f.addColorStop(0.4, color(c, 0.2));
    f.addColorStop(1, color(c, 0));
    x.fillStyle = f;
    x.fillRect(0, 0, 64, 64);
    return s;
  });
  // everything that stands still: the land, the lights and the paths
  const ground = () => {
    const d = Math.min(2, devicePixelRatio || 1);
    back ??= document.createElement('canvas');
    back.width = W * d;
    back.height = Hh * d;
    const x = back.getContext('2d');
    x.setTransform(d, 0, 0, d, 0, 0);
    let f = x.createLinearGradient(0, 0, 0, Hh);
    f.addColorStop(0, '#03070d');
    f.addColorStop(1, '#091420');
    x.fillStyle = f;
    x.fillRect(0, 0, W, Hh);
    x.lineJoin = 'round';
    f = x.createLinearGradient(0, 0, 0, Hh);
    f.addColorStop(0, '#0b1722');
    f.addColorStop(1, '#16293a');
    x.fillStyle = f;
    x.beginPath();
    for (const p of S.land) trace(x, p);
    x.fill('evenodd');
    x.strokeStyle = 'rgba(150,200,220,.5)';
    x.lineWidth = 1.3;
    x.stroke();
    x.strokeStyle = 'rgba(110,156,178,.28)';
    x.lineWidth = 1;
    x.beginPath();
    for (const p of US.inner) trace(x, p);
    x.stroke();
    x.globalCompositeOperation = 'lighter';
    const dim = mine ? 0.35 : 1;
    for (const p of paths) {
      const share = Math.sqrt(p.n / S.known);
      x.strokeStyle = color(KINDS[kind(p.miles)].c, clamp(0.05 + share * 1.5, 0.05, 0.42) * dim);
      x.lineWidth = clamp(0.5 + share * 8, 0.5, 3);
      curve(x, p);
    }
    const sum = year ? S.sum[years.indexOf(year)] : S.known,
      many = 40000 / sum, // as if every year had the same number of bookings
      size = (cam.unit / now.far) * (zoom ? 0.45 : 0.95);
    for (const i of order) {
      if (!total[i]) continue;
      const [u, v] = cam.spot(D.x[i], D.y[i], 0);
      if (u < -20 || v < -20 || u > W + 20 || v > Hh + 20) continue;
      const n = Math.sqrt(total[i] * many),
        r = clamp((1.7 + n * 0.55) * size, 1.3, 30);
      x.globalAlpha = clamp(0.3 + n * 0.06, 0.3, 0.95) * dim;
      x.drawImage(glow[kind(D.miles[i])], u - r, v - r, r * 2, r * 2);
    }
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
  };
  // ---------- the bookings on their way
  const dice = rng(77),
    sums = [];
  paths.reduce((s, p) => (sums.push(s + p.n), s + p.n), 0);
  const pick = () => {
    const v = dice() * sums.at(-1);
    let a = 0,
      b = sums.length - 1;
    while (a < b) {
      const m = (a + b) >> 1;
      sums[m] < v ? (a = m + 1) : (b = m);
    }
    return paths[a];
  };
  const sparks = [...Array(420)].map(() => ({ p: pick(), t: dice() * 1.6 - 0.6 }));
  const fly = (x, dt) => {
    x.globalCompositeOperation = 'lighter';
    x.lineCap = 'round';
    for (const s of sparks) {
      const p = mine?.path || s.p;
      s.t += (dt * 0.55) / (0.8 + Math.sqrt(p.miles) * 0.055);
      if (s.t > 1) Object.assign(s, { p: pick(), t: -dice() * 0.5 });
      if (s.t < 0) continue;
      const [a, b] = way(p, s.t),
        [e, f] = way(p, Math.max(0, s.t - 0.055));
      x.strokeStyle = color(KINDS[kind(p.miles)].c, mine ? 0.12 : 0.75);
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(e, f);
      x.lineTo(a, b);
      x.stroke();
      x.fillStyle = `rgba(255,255,255,${mine ? 0.2 : 0.9})`;
      x.fillRect(a - 1, b - 1, 2, 2);
    }
    x.globalCompositeOperation = 'source-over';
  };
  // the shares of near, middle and far, and the same as whole numbers that add up to 100
  const shares = () => {
    if (year) return S.far[years.indexOf(year)];
    const s = [0, 0, 0];
    for (let i = 0; i < D.n; i++) s[kind(D.miles[i])] += total[i];
    const n = s[0] + s[1] + s[2] || 1;
    return s.map(v => v / n);
  };
  const hundred = s => {
    const n = s.map(v => Math.floor(v * 100)),
      rest = s.map((v, i) => [v * 100 - n[i], i]).sort((a, b) => b[0] - a[0]);
    for (let i = 100 - n[0] - n[1] - n[2]; i > 0; i--) n[rest[i - 1][1]]++;
    return n;
  };
  const draw = (x, w, h) => {
    const t = performance.now(),
      dt = Math.min(0.1, (t - last) / 1000);
    last = t;
    if (!w || !h) return;
    if (w !== W || h !== Hh || !now) {
      W = w;
      Hh = h;
      look(view());
      ground();
    }
    if (k < 1) {
      k = clamp((t - t0) / 1700, 0, 1);
      const e = k * k * (3 - 2 * k),
        to = view(),
        mix = (a, b) => a + (b - a) * e;
      look({
        at: from.at.map((v, i) => mix(v, to.at[i])),
        far: from.far * (to.far / from.far) ** e,
        az: mix(from.az, to.az),
        el: mix(from.el, to.el),
        fov: 18,
      });
      ground();
    }
    x.drawImage(back, 0, 0, W, Hh);
    if (!calm()) fly(x, dt);
    if (mine?.path) {
      x.lineCap = 'round';
      x.strokeStyle = '#fff';
      x.lineWidth = 3;
      x.shadowColor = color(KINDS[kind(mine.path.miles)].c, 1);
      x.shadowBlur = 16;
      curve(x, mine.path, 1, 40);
      x.shadowBlur = 0;
    }
    const taken = beam(x);
    if (mine?.path) {
      const [u, v] = cam.spot(mine.path.x, mine.path.y, 0);
      x.drawImage(glow[3], u - 22, v - 22, 44, 44);
      const right = u < W * 0.7;
      words(x, mine.name, u + (right ? 12 : -12), v + 22, {
        s: 18,
        w: 700,
        a: right ? 'left' : 'right',
        c: '#fff',
        halo: HALO,
      });
      const m = x.measureText(mine.name).width;
      taken.push(right ? [u, v - 4, u + m + 20, v + 30] : [u - m - 20, v - 4, u, v + 30]);
    }
    if (k >= 1) towns(x, taken);
    legend(x);
  };
  // the park: a beam of light with its name on top
  const beam = x => {
    const [u, v] = cam.spot(...PARK, 0),
      b = v - (small() ? 74 : clamp(56000 / now.far, 46, 96)), // short on the map of the country, or the name stands beside Seattle
      f = x.createLinearGradient(u, v, u, b);
    f.addColorStop(0, 'rgba(255,240,205,.95)');
    f.addColorStop(1, 'rgba(255,240,205,.35)');
    x.strokeStyle = f;
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(u, v);
    x.lineTo(u, b);
    x.stroke();
    x.drawImage(glow[0], u - 26, v - 26, 52, 52);
    words(x, 'Yosemite', u, b - 8, { s: 18, w: 700, a: 'center', c: '#fff', halo: HALO });
    return [
      [u - 42, b - 26, u + 42, b],
      [u - 6, b, u + 6, v + 6],
    ];
  };
  const names = [...S.names].sort((p, q) => q[3] - p[3]);
  const towns = (x, taken) => {
    const head = document.getElementById('read'),
      right = head.offsetLeft + head.offsetWidth,
      low = headRoom();
    for (const [long, a, b, n] of names) {
      const name = small() && long === 'San Francisco Bay' ? 'Bay Area' : long,
        [u, v] = cam.spot(a, 610 - b, 0),
        miles = Math.hypot(a - PARK[0], 610 - b - PARK[1]) / MILE,
        p = (100 * n) / S.known,
        text = p >= 1 && !year ? `${name} ${Math.round(p)}%` : name;
      x.font = "600 15px 'Source Sans 3',sans-serif";
      const m = x.measureText(text).width,
        left = !small() && a < 75;
      for (const [l, y] of [
        left ? [u - m - 12, v] : [u + 11, v],
        left ? [u + 11, v] : [u - m - 12, v],
        [u - m / 2, v + 20],
      ]) {
        const q = [l - 4, y - 13, l + m + 4, y + 7];
        if (q[0] < 6 || q[2] > W - 6 || q[3] > Hh - (small() ? 64 : 8) || (q[1] < low && q[0] < right) || q[1] < 4)
          continue;
        if (!small() && q[0] < 330 && q[3] > Hh - 150) continue;
        if (taken.some(o => q[0] < o[2] && q[2] > o[0] && q[1] < o[3] && q[3] > o[1])) continue;
        taken.push(q);
        words(x, text, l, y + 2, { s: 15, w: 600, c: miles < 800 || small() ? '#f2f6f8' : '#cfdde6', halo: HALO });
        break;
      }
    }
  };
  const legend = x => {
    const whole = hundred(part);
    if (small()) {
      const wide = W - 32;
      let a = 16;
      part.forEach((p, i) => {
        const w = p * wide;
        x.fillStyle = color(KINDS[i].c, 0.95);
        x.beginPath();
        x.roundRect(a, Hh - 20, Math.max(2, w - 2), 12, 4);
        x.fill();
        const text = `${whole[i]}% ${['within 200 mi', 'to 800 mi', 'farther'][i]}`;
        words(x, text, i === 2 ? a + w : a, Hh - 27, {
          s: 15,
          w: 650,
          a: i === 2 ? 'right' : 'left',
          c: '#fff',
          halo: HALO,
        });
        a += w;
      });
      return;
    }
    part.forEach((p, i) => {
      const y = Hh - 122 + i * 41;
      words(x, `${whole[i]}%`, 32, y, { s: 19, w: 750, c: '#fff', halo: HALO });
      words(x, KINDS[i].name, 80, y, { s: 16, w: 600, c: '#dfe9ee', halo: HALO });
      x.fillStyle = 'rgba(255,255,255,.12)';
      x.beginPath();
      x.roundRect(32, y + 7, 250, 9, 4);
      x.fill();
      x.fillStyle = color(KINDS[i].c, 0.95);
      x.beginPath();
      x.roundRect(32, y + 7, Math.max(4, 250 * p), 9, 4);
      x.fill();
    });
  };

  // ---------- the place that the reader types: a town, or a ZIP code or its first digits
  const books = new Map(); // bookings of every town
  for (let i = 0; i < D.n; i++) {
    const t = books.get(D.town[i]) || { i: [], n: 0 };
    books.set(D.town[i], t);
    t.i.push(i);
    t.n += all[i];
  }
  const rank = [...books.values()].map(t => t.n).sort((a, b) => b - a);
  const find = text => {
    const q = text.trim().toLowerCase().replace(/\s+/g, ' ');
    let who = null,
      name = '';
    if (/^\d{3,5}$/.test(q)) {
      who = [...all.keys()].filter(i => String(D.zip[i]).padStart(5, '0').startsWith(q));
      const top = who.reduce((a, b) => (all[b] > all[a] ? b : a), who[0]);
      if (who.length) name = `${D.towns[D.town[top]]}${q.length === 5 ? '' : ' and around'}`;
    } else if (q.length > 1) {
      let best = null;
      for (const [t, b] of books)
        if (D.towns[t].toLowerCase().startsWith(q) && (!best || b.n > best[1].n)) best = [t, b];
      if (best) [name, who] = [D.towns[best[0]], best[1].i];
    }
    if (!who?.length) return null;
    const n = who.reduce((s, i) => s + all[i], 0),
      on = who.filter(i => D.x[i] === D.x[i]),
      mean = a => on.reduce((s, i) => s + a[i] * all[i], 0) / on.reduce((s, i) => s + all[i], 0);
    return { name, n, more: rank.filter(v => v > n).length, path: on.length ? path(mean(D.x), mean(D.y), n) : null };
  };

  const say = () => {
    if (mine) {
      const far = mine.path
        ? `Since ${years[0]}, from about ${fmt(Math.round(mine.path.miles / 10) * 10)} miles away. `
        : 'Not on this map. ';
      return A.read(
        `${mine.name}: ${fmt(mine.n)} reservations`,
        far +
          (mine.more
            ? `${fmt(mine.more)} town${mine.more === 1 ? '' : 's'} made more reservations.`
            : 'No town made more reservations.'),
      );
    }
    if (lost)
      return A.read(
        'No reservations found from there',
        'Try a larger town nearby, or the first three digits of your ZIP code.',
      );
    const i = years.indexOf(year),
      ca = S.ca[i];
    const other = year === years[0] ? years.length - 1 : 0;
    A.read(
      year
        ? `About ${Math.round(ca * 100)}% of mapped reservations come from California`
        : 'Three of four mapped reservations come from California',
      year
        ? `In ${years[other]}, the share was about ${Math.round(S.ca[other] * 100)}%.`
        : 'Each light marks a home ZIP code. The sparks travel to the park.',
    );
  };
  const refresh = () => {
    if (!year) total.set(all);
    else {
      total.fill(0);
      const j = years.indexOf(year);
      for (let q = S.at[j]; q < S.at[j + 1]; q++) total[D.whose[q]] = D.booked[q];
    }
    part = shares();
    if (W) ground();
    g?.redraw();
    say();
  };
  const near = e => {
    const [a, b] = g.pos(e);
    let best = null,
      d = 13;
    for (const i of order) {
      if (!total[i]) continue;
      const [u, v] = cam.spot(D.x[i], D.y[i], 0),
        m = Math.hypot(u - a, v - b) - Math.min(4, all[i] / 800);
      if (m < d) [d, best] = [m, i];
    }
    return best;
  };

  A.tall(470);
  A.room(440);
  A.pane(h => {
    g = canvas(h, draw, {
      'aria-label':
        'Map of the United States, with lights marking the home ZIP codes of Yosemite campsite reservations',
    });
    g.cv.addEventListener('pointermove', e => {
      const i = cam && k >= 1 ? near(e) : null;
      i == null
        ? tip(null)
        : tip(e, [
            `${D.towns[D.town[i]]} ${String(D.zip[i]).padStart(5, '0')}`,
            [fmt(total[i]), `reservation${total[i] === 1 ? '' : 's'}${year ? ` in ${year}` : ''}`],
          ]);
    });
    g.cv.addEventListener('pointerleave', () => tip(null));
  }, 'opener');
  let quiet = true;
  const end = years.at(-1) + 1;
  A.slider({
    min: years[0],
    max: end,
    v: end,
    label: 'Year',
    play: 900,
    f: y => (y === end ? 'All years' : String(y)),
    on: y => {
      if (quiet) return;
      year = y === end ? 0 : y;
      refresh();
    },
  });
  const go = z => {
    zoom = z;
    from = now;
    k = calm() || !W ? 1 : 0;
    t0 = performance.now();
    if (k === 1 && W) {
      look(view());
      ground();
      g.redraw();
    }
  };
  A.seg(
    [
      [0, 'Whole country'],
      [1, 'California'],
    ],
    0,
    go,
  );
  const box = H(
    'input',
    {
      type: 'search',
      placeholder: 'Your town or ZIP code',
      'aria-label': 'Your town or ZIP code',
      class: 'homebox',
      autocomplete: 'off',
    },
    document.querySelector('#ctl'),
  );
  box.addEventListener('input', () => {
    mine = find(box.value);
    lost = !mine && box.value.trim().length > 2;
    if (W) ground();
    g.redraw();
    say();
  });
  A.note(
    `Campsite reservations, ${years[0]} to ${years.at(-1)}, by the home ZIP code entered on Recreation.gov. The map holds ${fmt(S.known)} of them. One in five carries no US ZIP code: 7% in 2007 and 27% in 2025. Single years leave out ZIP codes with fewer than five reservations, so yearly shares are this project’s estimate. Each line stands for all homes whose ZIP codes share the same first three digits. The sparks are illustrated.`,
  );
  A.table(
    ['State', 'Reservations', 'Share'],
    S.states.slice(0, 15).map(([s, n]) => [STATES[s] || s, fmt(n), `${((100 * n) / S.known).toFixed(1)}%`]),
    'reservations by state',
  );
  quiet = false;
  refresh();
  if (!calm()) g.run();
}
