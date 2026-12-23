// Where the Sun, the Moon and the planets stand, and when it is dark. All of it is computed here, for any night.
// Methods: J. Meeus, Astronomical Algorithms (Sun, short series for the Moon), and the approximate orbits of the
// Jet Propulsion Laboratory for 1800 to 2050. Good to about a tenth of a degree: plenty for the naked eye.
const RAD = Math.PI / 180,
  sin = d => Math.sin(d * RAD),
  cos = d => Math.cos(d * RAD),
  turn = d => ((d % 360) + 360) % 360,
  asin = v => Math.asin(Math.max(-1, Math.min(1, v))) / RAD,
  atan2 = (y, x) => turn(Math.atan2(y, x) / RAD);

// ---------- time. A moment is a number of days since noon on January 1, 2000 in Greenwich.
const DAY = 864e5,
  J2000 = Date.UTC(2000, 0, 1, 12);
export const moment = ms => (ms - J2000) / DAY;

// the hours between Greenwich and California: 7 in summer time, 8 in winter time
const sunday = (y, month, n) => {
  const first = new Date(Date.UTC(y, month, 1)).getUTCDay();
  return 1 + ((7 - first) % 7) + 7 * (n - 1);
};
export function hoursBehind(ms) {
  const y = new Date(ms - 8 * 36e5).getUTCFullYear(),
    start = Date.UTC(y, 2, sunday(y, 2, 2), 10), // 2 a.m. on the second Sunday in March
    end = Date.UTC(y, 10, sunday(y, 10, 1), 9); // 2 a.m. on the first Sunday in November
  return ms >= start && ms < end ? 7 : 8;
}
// a clock time in California: year, month 0 to 11, day, hours (may be more than 24) -> milliseconds
export function at(y, month, day, hours) {
  const guess = Date.UTC(y, month, day) + hours * 36e5;
  return guess + hoursBehind(guess + 8 * 36e5) * 36e5;
}
export function clock(ms) {
  if (ms == null) return '';
  const d = new Date(Math.round((ms - hoursBehind(ms) * 36e5) / 6e4) * 6e4),
    h = d.getUTCHours();
  return `${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, '0')} ${h < 12 ? 'a.m.' : 'p.m.'}`;
}

// ---------- places in the sky: right ascension and declination in degrees
const tilt = t => 23.4393 - 3.563e-7 * t; // of the Earth's axis
function fromEcliptic(lon, lat, t) {
  const e = tilt(t);
  return [
    atan2(sin(lon) * cos(e) - (sin(lat) / cos(lat)) * sin(e), cos(lon)),
    asin(sin(lat) * cos(e) + cos(lat) * sin(e) * sin(lon)),
  ];
}
export function sun(t) {
  const g = turn(357.5291 + 0.98560028 * t),
    lon = turn(280.4665 + 0.98564736 * t + 1.9148 * sin(g) + 0.02 * sin(2 * g) + 0.0003 * sin(3 * g));
  const [ra, dec] = fromEcliptic(lon, 0, t);
  return { ra, dec, lon };
}
// main terms of the Moon's path: [D, M, M', F, size in longitude, size in distance] and [D, M, M', F, size in latitude]
const LON = [
    [0, 0, 1, 0, 6.288774, -20905.355],
    [2, 0, -1, 0, 1.274027, -3699.111],
    [2, 0, 0, 0, 0.658314, -2955.968],
    [0, 0, 2, 0, 0.213618, -569.925],
    [0, 1, 0, 0, -0.185116, 48.888],
    [0, 0, 0, 2, -0.114332, -3.149],
    [2, 0, -2, 0, 0.058793, 246.158],
    [2, -1, -1, 0, 0.057066, -152.138],
    [2, 0, 1, 0, 0.053322, -170.733],
    [2, -1, 0, 0, 0.045758, -204.586],
    [0, 1, -1, 0, -0.040923, -129.62],
    [1, 0, 0, 0, -0.03472, 108.743],
    [0, 1, 1, 0, -0.030383, 104.755],
    [2, 0, 0, -2, 0.015327, 10.321],
    [0, 0, 1, 2, -0.012528, 0],
    [0, 0, 1, -2, 0.01098, 79.661],
    [4, 0, -1, 0, 0.010675, -34.782],
    [0, 0, 3, 0, 0.010034, -23.21],
    [4, 0, -2, 0, 0.008548, -21.636],
  ],
  LAT = [
    [0, 0, 0, 1, 5.128122],
    [0, 0, 1, 1, 0.280602],
    [0, 0, 1, -1, 0.277693],
    [2, 0, 0, -1, 0.173237],
    [2, 0, -1, 1, 0.055413],
    [2, 0, -1, -1, 0.046271],
    [2, 0, 0, 1, 0.032573],
    [0, 0, 2, 1, 0.017198],
    [2, 0, 1, -1, 0.009266],
    [0, 0, 2, -1, 0.008822],
  ];
export function moon(t) {
  const c = t / 36525,
    L = 218.3164477 + 481267.88123421 * c,
    D = 297.8501921 + 445267.1114034 * c,
    M = 357.5291092 + 35999.0502909 * c,
    N = 134.9633964 + 477198.8675055 * c,
    F = 93.272095 + 483202.0175233 * c,
    angle = q => q[0] * D + q[1] * M + q[2] * N + q[3] * F;
  let lon = L,
    lat = 0,
    dist = 385000.56;
  LON.forEach(q => {
    lon += q[4] * sin(angle(q));
    dist += q[5] * cos(angle(q));
  });
  LAT.forEach(q => (lat += q[4] * sin(angle(q))));
  const [ra, dec] = fromEcliptic(turn(lon), lat, t),
    s = sun(t),
    age = turn(lon - s.lon), // 0 new, 90 first quarter, 180 full
    lit = (1 - cos(age) * cos(lat)) / 2;
  return { ra, dec, dist, age, lit };
}
// a, e, i, L, long. of perihelion, long. of node: at the start of 2000, and the change in 100 years
const ORBITS = {
  Mercury: [
    [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593],
    [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
  ],
  Venus: [
    [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255],
    [0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418],
  ],
  Earth: [
    [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0],
    [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0],
  ],
  Mars: [
    [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891],
    [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
  ],
  Jupiter: [
    [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909],
    [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
  ],
  Saturn: [
    [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448],
    [-0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794],
  ],
};
function around(name, t) {
  const c = t / 36525,
    [a, e, i, L, w, node] = ORBITS[name][0].map((v, k) => v + ORBITS[name][1][k] * c),
    m = turn(L - w + 180) - 180;
  let E = m + (e / RAD) * sin(m);
  for (let k = 0; k < 6; k++) E += (m - (E - (e / RAD) * sin(E))) / (1 - e * cos(E));
  const x = a * (cos(E) - e),
    y = a * Math.sqrt(1 - e * e) * sin(E),
    p = w - node,
    u = cos(p) * x - sin(p) * y,
    v = sin(p) * x + cos(p) * y;
  return [cos(node) * u - sin(node) * cos(i) * v, sin(node) * u + cos(node) * cos(i) * v, sin(i) * v];
}
export const PLANETS = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
export function planet(name, t) {
  const p = around(name, t),
    e = around('Earth', t),
    [x, y, z] = p.map((v, k) => v - e[k]),
    far = Math.hypot(x, y, z),
    r = Math.hypot(...p),
    R = Math.hypot(...e),
    // the table counts from the equinox of 2000; the sky has turned a little since then
    lon = atan2(y, x) + (t / 36525) * 1.396971,
    [ra, dec] = fromEcliptic(turn(lon), asin(z / far), t),
    phase = Math.acos(Math.max(-1, Math.min(1, (r * r + far * far - R * R) / (2 * r * far)))) / RAD,
    base = 5 * Math.log10(r * far),
    mag = {
      Mercury: -0.42 + 0.038 * phase - 0.000273 * phase ** 2 + 0.000002 * phase ** 3,
      Venus: -4.4 + 0.0009 * phase + 0.000239 * phase ** 2 - 0.00000065 * phase ** 3,
      Mars: -1.52 + 0.016 * phase,
      Jupiter: -9.4 + 0.005 * phase,
      Saturn: -8.7, // the rings are left out
    }[name];
  return { ra, dec, far, mag: mag + base };
}

// ---------- the sky above one place
// how far the sky has turned, in degrees, at a longitude
export const sidereal = (t, lon) => turn(280.46061837 + 360.98564736629 * t + lon);
export function above(ra, dec, t, spot) {
  const h = sidereal(t, spot.lon) - ra,
    alt = asin(sin(spot.lat) * sin(dec) + cos(spot.lat) * cos(dec) * cos(h));
  return {
    alt,
    az: atan2(-cos(dec) * sin(h), cos(spot.lat) * sin(dec) - sin(spot.lat) * cos(dec) * cos(h)),
  };
}
const heightOf = (body, t, spot) => {
  const p = body(t),
    high = above(p.ra, p.dec, t, spot).alt;
  // the Moon is so near that we see it lower than from the center of the Earth
  return p.dist ? high - (cos(high) * 6378.1) / p.dist / RAD : high;
};
// the moments between two times when a body crosses a height: [[time, true if it rises], ...]
function crossings(body, height, from, to, spot, step = 6e5) {
  const out = [];
  let a = from,
    ha = heightOf(body, moment(a), spot) - height;
  for (let b = from + step; b <= to; b += step) {
    const hb = heightOf(body, moment(b), spot) - height;
    if (ha < 0 !== hb < 0) {
      let [x, y, hx] = [a, b, ha];
      for (let k = 0; k < 12; k++) {
        const m = (x + y) / 2,
          hm = heightOf(body, moment(m), spot) - height;
        if (hm < 0 === hx < 0) [x, hx] = [m, hm];
        else y = m;
      }
      out.push([(x + y) / 2, hb > 0]);
    }
    [a, ha] = [b, hb];
  }
  return out;
}
// one night: from noon of a day to noon of the next. The Sun counts as set when its upper edge is gone on a flat horizon.
export function night(y, month, day, spot) {
  const from = at(y, month, day, 12),
    to = at(y, month, day + 1, 12),
    pair = height => {
      const c = crossings(sun, height, from, to, spot),
        down = c.find(q => !q[1]),
        up = c.find(q => q[1]);
      return [down && down[0], up && up[0]];
    },
    [sunset, sunrise] = pair(-0.833),
    [civil, civilEnd] = pair(-6),
    [nautical, nauticalEnd] = pair(-12),
    [dark, dawn] = pair(-18),
    path = crossings(moon, -0.6, from, to, spot),
    rise = path.find(q => q[1]),
    set = path.find(q => !q[1]),
    middle = moon(moment((dark + dawn) / 2)),
    upAt = ms => heightOf(moon, moment(ms), spot) > -0.6;
  // the parts of the night when the Moon is down as well
  const cuts = [dark, ...path.map(q => q[0]).filter(q => q > dark && q < dawn), dawn],
    moonless = cuts.slice(1).flatMap((q, i) => (upAt((q + cuts[i]) / 2) ? [] : [[cuts[i], q]]));
  return {
    from,
    to,
    sunset,
    sunrise,
    civil,
    civilEnd,
    nautical,
    nauticalEnd,
    dark,
    dawn,
    moonrise: rise && rise[0],
    moonset: set && set[0],
    lit: middle.lit,
    age: middle.age,
    moonless,
    hours: moonless.reduce((s, q) => s + (q[1] - q[0]) / 36e5, 0),
  };
}
export function phase(age) {
  const name = [
    'New Moon',
    'Growing crescent',
    'First quarter',
    'Growing, more than half',
    'Full Moon',
    'Shrinking, more than half',
    'Last quarter',
    'Shrinking crescent',
  ];
  const near = [0, 90, 180, 270, 360].findIndex(a => Math.abs(age - a) < 7);
  return near >= 0 ? name[(near * 2) % 8] : name[Math.floor(age / 90) * 2 + 1];
}
