// Pictures of the sky itself: the wheel of the seasons, Earth going round the Sun, the Dipper clock over the Falls,
// the Dipper in three dimensions, the Summer Triangle at one distance, star colors, the moving pole, Algol, and the
// river between Vega and Altair.
import { H, fmt } from '../chart.js';
import { env, canvas, clamp, calm, meets, MONTH, rng } from '../kit.js';
import { Dome } from '../night/dome.js';
import { skyIn, dayName, dateOf } from '../night/scenes.js';
import { at, clock, moment, moon, planet, sun, sidereal, above, PLANETS } from '../night/ephemeris.js';
import * as V from './view.js';

const { RAD, sin, cos, asin, atan2, INK, MUT, GOLD, BLUE, ICE, YEAR, say, dot, starSize, rgb, vec, radec, arc } = V;
const dayNumber = (m, d) => Math.round((Date.UTC(YEAR, m, d) - Date.UTC(YEAR, 0, 1)) / 864e5) + 1;
const toward = az => ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][Math.round((((az % 360) + 360) % 360) / 45) % 8];

// ---------- the whole sky at once
const LANDMARKS = [
  ['the Big Dipper', 183.9, 57],
  ['Cassiopeia', 14, 60],
  ['Arcturus', 213.9, 19.2],
  ['Spica', 201.3, -11.2],
  ['the Lion', 160, 17],
  ['Vega', 279.2, 38.8],
  ['Deneb', 310.4, 45.3],
  ['Altair', 297.7, 8.9],
  ['Antares', 247.4, -26.4],
  ['the Great Square', 355, 22],
  ['the Andromeda Galaxy', 10.7, 41.3],
  ['Orion', 84, -1],
  ['Sirius', 101.3, -16.7],
  ['the Pleiades', 56.75, 24.1],
];
const NAMED_FIG = 'UMa UMi Cas Boo Leo Vir Lyr Cyg Aql Sco Sgr Her Dra Peg And Ori Tau Gem CMa Aur Per'.split(' ');

async function wheel() {
  const open = await V.opening('game astro wheel');
  if (!open) return;
  const { A, box, data } = open,
    dome = new Dome(data),
    spot = dome.spot;
  let month = new Date().getMonth(),
    hour = 21,
    g = null;
  const clear = (ra, dec, t) => {
    const u = above(ra, dec, t, spot);
    return { ...u, seen: u.alt > dome.ground(u.az) };
  };
  const moonlightAt = t => {
    const m = moon(t),
      u = above(m.ra, m.dec, t, spot);
    return { ...m, ...u };
  };
  const band = document.createElement('canvas'),
    N = 150;
  band.width = band.height = N;
  function milky(t) {
    const x = band.getContext('2d'),
      img = x.createImageData(N, N),
      o = img.data,
      lst = sidereal(t, spot.lon),
      f = spot.lat;
    for (let j = 0, i = 0; j < N; j++)
      for (let k = 0; k < N; k++, i += 4) {
        const dx = ((k + 0.5) / N) * 2 - 1,
          dy = ((j + 0.5) / N) * 2 - 1,
          r = Math.hypot(dx, dy);
        if (r > 1) continue;
        const alt = 90 * (1 - r),
          az = atan2(-dx, -dy),
          dec = asin(sin(f) * sin(alt) + cos(f) * cos(alt) * cos(az)),
          ha = atan2(-sin(az) * cos(alt), cos(f) * sin(alt) - sin(f) * cos(alt) * cos(az)),
          ra = (((lst - ha) % 360) + 360) % 360,
          u = Math.floor((ra / 360) * data.bw) % data.bw,
          v = Math.min(data.bh - 1, Math.floor(((90 - dec) / 180) * data.bh)),
          light = data.band[v * data.bw + u] / 255;
        o[i] = 120;
        o[i + 1] = 130;
        o[i + 2] = 165;
        o[i + 3] = light * 150;
      }
    x.putImageData(img, 0, 0);
  }
  function draw(x, W, Hh) {
    x.fillStyle = '#0b1424';
    x.fillRect(0, 0, W, Hh);
    const top = V.headRoom(),
      side = W < 520 ? 44 : 60,
      R = Math.max(80, Math.min((W - 2 * side) / 2, (Hh - top - 46) / 2)),
      cx = W / 2,
      cy = top + 22 + R,
      t = moment(at(YEAR, month, 15, hour)),
      put = (alt, az) => {
        const r = (R * (90 - alt)) / 90;
        return [cx - r * sin(az), cy - r * cos(az)];
      },
      pos = (ra, dec) => {
        const u = above(ra, dec, t, spot);
        return { ...u, q: put(u.alt, u.az) };
      };
    x.save();
    x.beginPath();
    x.arc(cx, cy, R, 0, 7);
    x.fillStyle = '#0e1b31';
    x.fill();
    x.clip();
    milky(t);
    x.imageSmoothingEnabled = true;
    x.drawImage(band, cx - R, cy - R, 2 * R, 2 * R);
    // lines of the constellations
    x.strokeStyle = 'rgba(150,188,228,.34)';
    x.lineWidth = 1;
    data.figures
      .filter(f => !['dipper', 'triangle', 'teapot'].includes(f.id))
      .forEach(f =>
        f.lines.forEach(line => {
          x.beginPath();
          let last = false;
          line.forEach(p => {
            const [ra, dec] = radec(p),
              u = pos(ra, dec);
            if (u.alt < -1) return (last = false);
            last ? x.lineTo(...u.q) : x.moveTo(...u.q);
            last = true;
          });
          x.stroke();
        }),
      );
    // stars
    const faint = W < 520 ? 4.3 : 4.8;
    for (let i = 0; i < data.n && data.mag[i] < faint; i++) {
      const [ra, dec] = radec([data.spin[i * 3], data.spin[i * 3 + 1], data.spin[i * 3 + 2]]),
        u = pos(ra, dec);
      if (u.alt < 0) continue;
      dot(x, u.q[0], u.q[1], starSize(data.mag[i], W < 520 ? 0.8 : 1), data.color[i], data.mag[i] < 0.9 ? 4 : 0);
    }
    // the Moon and the bright planets
    const m = moonlightAt(t),
      mu = pos(m.ra, m.dec);
    if (m.alt > 0) V.moonDisc(x, ...mu.q, 9, m.age, m.lit, { marks: false });
    const names = [];
    PLANETS.forEach(name => {
      const p = planet(name, t),
        u = pos(p.ra, p.dec);
      if (u.alt > 0 && p.mag < 2) {
        dot(x, ...u.q, 4, [255, 205, 140], 3.2);
        names.push([name, ...u.q, '#ffd9a0', 2]);
      }
    });
    if (m.alt > 0) names.push(['Moon', ...mu.q, '#f4efdc', 1]);
    data.figures
      .filter(f => NAMED_FIG.includes(f.id))
      .forEach(f => {
        const u = pos(...f.at);
        if (u.alt > 8) names.push([f.name, ...u.q, BLUE, 4]);
      });
    const stars = V.named(data);
    ['Polaris', 'Arcturus', 'Vega', 'Deneb', 'Altair', 'Antares', 'Spica', 'Regulus', 'Sirius', 'Capella', 'Betelgeuse'].forEach(
      n => {
        if (!stars[n]) return;
        const u = pos(stars[n][0], stars[n][1]);
        if (u.alt > 2) names.push([n, ...u.q, INK, 3]);
      },
    );
    // the walls: everything between the horizon circle and the skyline
    x.beginPath();
    x.arc(cx, cy, R + 1, 0, 7);
    for (let az = 360; az >= 0; az -= 2) {
      const q = put(dome.ground(az), az);
      az === 360 ? x.moveTo(...q) : x.lineTo(...q);
    }
    x.closePath();
    x.fillStyle = 'rgba(5,8,13,.9)';
    x.fill('evenodd');
    x.beginPath();
    for (let az = 0; az <= 360; az += 2) {
      const q = put(dome.ground(az), az);
      az ? x.lineTo(...q) : x.moveTo(...q);
    }
    x.strokeStyle = 'rgba(160,184,210,.45)';
    x.lineWidth = 1.2;
    x.stroke();
    x.restore();
    x.beginPath();
    x.arc(cx, cy, R, 0, 7);
    x.strokeStyle = 'rgba(160,184,210,.35)';
    x.stroke();
    // names, most important first, without writing over each other
    const taken = [[cx - 6, cy - 6, cx + 70, cy + 18]]; // the word at the zenith
    names
      .sort((a, b) => a[4] - b[4])
      .forEach(([text, a, b, color]) => {
        x.font = "600 15px 'Source Sans 3', sans-serif";
        const w = x.measureText(text).width,
          l = a + 6 + w > cx + R ? a - 6 - w : a + 6,
          box = [l - 2, b - 17, l + w + 2, b + 3];
        if (taken.some(q => box[0] < q[2] && box[2] > q[0] && box[1] < q[3] && box[3] > q[1])) return;
        taken.push(box);
        say(x, text, l, b - 3, { s: 13.5, c: color });
      });
    // zenith
    x.strokeStyle = 'rgba(220,235,255,.55)';
    x.beginPath();
    x.moveTo(cx - 5, cy);
    x.lineTo(cx + 5, cy);
    x.moveTo(cx, cy - 5);
    x.lineTo(cx, cy + 5);
    x.stroke();
    say(x, 'overhead', cx + 7, cy + 14, { s: 13.5, c: MUT, w: 500 });
    say(x, 'North', cx, cy - R - 8, { s: 15, c: '#ffd98a', a: 'center' });
    say(x, 'South', cx, cy + R + 18, { s: 15, c: '#ffd98a', a: 'center' });
    say(x, 'East', cx - R - 8, cy + 5, { s: 15, c: '#ffd98a', a: 'right' });
    say(x, 'West', cx + R + 8, cy + 5, { s: 15, c: '#ffd98a' });
  }
  g = canvas(box, draw, {
    'aria-label':
      'The whole sky as seen by someone lying on their back with their head to the north. The dark edge is the skyline from the Valley school ball field.',
  });
  const later = A.btn('A month later, 2 hours earlier', () => {
    setMonth((month + 1) % 12);
    setHour(hour - 2);
  });
  const setMonth = A.slider({
    k: 'month',
    label: 'Month',
    min: 0,
    max: 11,
    v: month,
    play: 1100,
    f: m => MONTH[m],
    on: v => {
      month = v;
      tell();
    },
  });
  const setHour = A.slider({
    k: 'hour',
    label: 'Hour',
    min: 17,
    max: 30,
    step: 0.5,
    v: hour,
    f: v => clock(at(YEAR, 0, 15, v)),
    on: v => {
      hour = v;
      tell();
    },
  });
  A.note(
    `Sky on the 15th of each month in ${YEAR}. Lie on your back with your head toward the north, and east appears on your left. Star positions come from the Hipparcos catalog; the skyline uses elevation data without trees.`,
  );
  function tell() {
    const t = moment(at(YEAR, month, 15, hour)),
      high = [],
      low = [],
      rows = [];
    LANDMARKS.forEach(([name, ra, dec]) => {
      const u = clear(ra, dec, t);
      if (u.seen) (u.alt > 50 ? high : low).push(name);
      rows.push([
        name.replace(/^the /, '').replace(/^./, c => c.toUpperCase()),
        u.seen ? toward(u.az) : '',
        u.seen ? `${Math.round(u.alt)}°` : '',
        u.seen ? 'yes' : u.alt > 0 ? 'behind a wall' : 'below the horizon',
      ]);
    });
    const list = L => L.slice(0, 4).join(', ');
    A.read(
      `${MONTH[month]} 15, ${clock(at(YEAR, month, 15, hour))}`,
      (high.length ? `High: ${list(high)}. ` : '') + (low.length ? `Lower: ${list(low)}.` : ''),
    );
    A.table(['What', 'Look toward', 'Height', 'Clear of the walls'], rows, 'what is up');
    later.disabled = hour - 2 < 17;
    if (g) g.redraw();
  }
  tell();
}

// ---------- Earth goes round the Sun
const ZODIAC = 'Ari Tau Gem Cnc Leo Vir Lib Sco Sgr Cap Aqr Psc'.split(' ');
const eclipticLon = (ra, dec) => {
  const e = 23.4393;
  return atan2(sin(ra) * cos(e) + (sin(dec) / cos(dec)) * sin(e), cos(ra));
};
async function orbit() {
  const open = await V.opening('game astro orbit');
  if (!open) return;
  const { A, box, data } = open,
    now = new Date();
  let day = dayNumber(now.getMonth(), Math.min(28, now.getDate())),
    g = null;
  const figs = [...ZODIAC, 'Ori'].map(id => {
    const f = data.figures.find(q => q.id === id),
      [ra, dec] = f.at,
      lines = f.lines.map(l => l.map(radec)),
      pts = lines.flat(),
      dx = pts.map(([a]) => (((ra - a + 540) % 360) - 180) * cos(dec)),
      dy = pts.map(([, b]) => dec - b),
      span = Math.max(...dx) - Math.min(...dx),
      tall = Math.max(...dy) - Math.min(...dy);
    return {
      id,
      name: f.name,
      lon: eclipticLon(ra, dec),
      // the shape as it looks in the sky, north up, in a box of side 1
      shape: lines.map(l =>
        l.map(([a, b]) => [
          ((((ra - a + 540) % 360) - 180) * cos(dec)) / Math.max(span, tall),
          (dec - b) / Math.max(span, tall),
        ]),
      ),
      stars: pts.map((_, i) => [dx[i] / Math.max(span, tall), dy[i] / Math.max(span, tall)]),
    };
  });
  const earthLon = () => (sun(moment(at(YEAR, 0, day, 12))).lon + 180) % 360;
  const apart = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
  function draw(x, W, Hh) {
    x.fillStyle = '#0b1424';
    x.fillRect(0, 0, W, Hh);
    // in a wide window the wheel stands beside the words, in a narrow one below them
    const wide = W > 900,
      top = wide ? 0 : V.headRoom(),
      cx = wide ? W * 0.6 : W / 2,
      cy = top + (Hh - top) / 2,
      R = Math.max(90, Math.min(W - cx - (W < 520 ? 34 : 70), (Hh - top) / 2 - (W < 520 ? 34 : 50))),
      Re = R * 0.45,
      E = earthLon(),
      at2 = (r, a) => [cx + r * cos(a), cy - r * sin(a)];
    const R2 = rng(9);
    for (let i = 0; i < 120; i++) dot(x, R2() * W, R2() * Hh, 0.3 + R2() * 0.8, [180, 195, 220]);
    // the side of the sky that the night looks at
    const [ex, ey] = at2(Re, E);
    const grad = x.createRadialGradient(ex, ey, 6, ex, ey, R * 0.9);
    grad.addColorStop(0, 'rgba(140,170,230,.34)');
    grad.addColorStop(1, 'rgba(140,170,230,0)');
    x.fillStyle = grad;
    x.beginPath();
    x.moveTo(ex, ey);
    x.arc(ex, ey, R * 0.9, -(E + 55) * RAD, -(E - 55) * RAD);
    x.closePath();
    x.fill();
    x.beginPath();
    x.arc(cx, cy, Re, 0, 7);
    x.strokeStyle = 'rgba(160,184,210,.35)';
    x.setLineDash([3, 6]);
    x.stroke();
    x.setLineDash([]);
    // the Sun and its glare
    dot(x, cx, cy, 15, [255, 210, 110], 5);
    say(x, 'Sun', cx, cy + 32, { s: 14, a: 'center', c: '#ffdd96' });
    const size = W < 520 ? 36 : 56;
    figs.forEach(f => {
      const d = apart(f.lon, E),
        [a, b] = at2(R, f.lon),
        show = d < 60 ? 1 : d < 120 ? 0.62 : 0.26;
      x.globalAlpha = show;
      x.strokeStyle = d < 60 ? GOLD : BLUE;
      x.lineWidth = d < 60 ? 1.6 : 1;
      f.shape.forEach(line => {
        x.beginPath();
        line.forEach(([u, v], k) => x[k ? 'lineTo' : 'moveTo'](a + u * size, b + v * size));
        x.stroke();
      });
      f.stars.forEach(([u, v]) => dot(x, a + u * size, b + v * size, 1.5));
      x.globalAlpha = Math.max(0.45, show);
      // the name stands on the outer side, so that the middle stays free
      const below = sin(f.lon) < 0.35;
      say(x, f.name, a, below ? b + size / 2 + 15 : b - size / 2 - 6, { s: 15, a: 'center', c: d < 60 ? GOLD : INK });
      x.globalAlpha = 1;
    });
    // Earth, lit on the side of the Sun
    x.fillStyle = '#10182a';
    x.beginPath();
    x.arc(ex, ey, 11, 0, 7);
    x.fill();
    x.fillStyle = '#5fa8ff';
    x.beginPath();
    x.arc(ex, ey, 11, -(E + 90) * RAD, -(E + 270) * RAD, true);
    x.fill();
    say(x, 'Earth', ex - sin(E) * 36, ey - cos(E) * 22 + 5, { s: 15, a: 'center' }); // across from the word midnight
    // the arrow of the night, from Earth away from the Sun
    const [ax, ay] = at2(Re + 46, E);
    x.strokeStyle = 'rgba(220,235,255,.75)';
    x.lineWidth = 1.6;
    x.beginPath();
    x.moveTo(...at2(Re + 14, E));
    x.lineTo(ax, ay);
    x.stroke();
    // beside the arrow, clear of the constellation names at its tip
    const [mx, my] = at2(Re + 30, E);
    say(x, 'midnight', mx + sin(E) * 42, my + cos(E) * 22 + 5, { s: 15, a: 'center', c: MUT });
  }
  g = canvas(box, draw, { 'aria-label': 'Earth going round the Sun. The night side faces away from the Sun, and the constellations there can be seen.' });
  A.slider({
    k: 'day',
    label: 'Date',
    min: 1,
    max: 365,
    v: day,
    play: 45,
    f: dayName,
    on: v => {
      day = v;
      tell();
    },
  });
  A.note(
    'Not to scale: even the nearest star lies more than 250,000 times farther away than the Sun. Because stars are so distant, constellation shapes do not change as Earth orbits.',
  );
  function tell() {
    const E = earthLon(),
      S = (E + 180) % 360,
      by = lon => figs.slice(0, 12).filter(f => apart(f.lon, lon) < 45).map(f => f.name);
    const list = names => new Intl.ListFormat('en-GB').format(names); // a, b and c
    A.read(dayName(day), `At midnight: ${list(by(E))}. Hidden in daylight: ${list(by(S))}.`);
    A.table(
      ['Constellation', 'Visibility on this date'],
      figs.map(f => {
        const d = apart(f.lon, E);
        return [f.name, d < 60 ? 'much of the night' : d < 120 ? 'evening or morning' : 'hidden by the Sun’s glare'];
      }),
      'the constellations',
    );
    if (g) g.redraw();
  }
  tell();
}

// ---------- the Dipper clock over Yosemite Falls
async function clockFace() {
  const open = await V.opening('game astro dipclock turnable');
  if (!open) return;
  const { A, box, data } = open,
    dome = new Dome(data),
    stars = V.named(data),
    DIP = ['Dubhe', 'Merak', 'Phecda', 'Megrez', 'Alioth', 'Mizar', 'Alkaid'],
    POLE = stars.Polaris;
  let day = dayNumber(6, 15),
    hour = 21 + 2 / 3,
    g = null;
  dome.lit = ['dipper'];
  const base = dome.draw.bind(dome);
  dome.draw = (x, W, Hh, beat) => {
    dome.marks = W < 520 ? ['Yosemite Falls'] : true; // the North Star stands over Yosemite Point
    base(x, W, Hh, beat);
    paint(x, W, Hh);
  };
  const up = (ra, dec) => {
    const u = above(ra, dec, moment(dome.ms), dome.spot);
    return { ...u, clear: u.alt > dome.ground(u.az) };
  };
  function path(x, pts) {
    x.beginPath();
    let last = false;
    pts.forEach(p => {
      const q = dome.project(dome.m, ...p);
      if (!q) return (last = false);
      last ? x.lineTo(...q) : x.moveTo(...q);
      last = true;
    });
    x.stroke();
  }
  function paint(x, W) {
    x.lineWidth = 1.2;
    // the circles that the pointer star and the end of the handle travel
    x.strokeStyle = 'rgba(255,211,77,.3)';
    x.setLineDash([2, 7]);
    [stars.Dubhe, stars.Alkaid].forEach(s => path(x, Array.from({ length: 181 }, (_, k) => vec(k * 2, s[1]))));
    // the pointers, on to the North Star
    x.strokeStyle = GOLD;
    x.lineWidth = 2;
    x.setLineDash([6, 7]);
    path(x, arc(vec(stars.Merak[0], stars.Merak[1]), vec(POLE[0], POLE[1]), 40));
    x.setLineDash([]);
    // where the Dipper stands when the walls hide it
    DIP.forEach(n => {
      const s = stars[n];
      if (up(s[0], s[1]).clear) return;
      const q = dome.onSky(s[0], s[1]);
      if (!q) return;
      x.strokeStyle = 'rgba(255,211,77,.75)';
      x.beginPath();
      x.arc(q[0], q[1], 4.5, 0, 7);
      x.stroke();
    });
    const q = dome.onSky(POLE[0], POLE[1]);
    if (!q) return;
    x.strokeStyle = GOLD;
    x.lineWidth = 2;
    x.beginPath();
    x.arc(q[0], q[1], 11, 0, 7);
    x.stroke();
    const words = up(POLE[0], POLE[1]).clear ? 'North Star' : 'North Star, behind the rim';
    x.font = "600 16px 'Source Sans 3', sans-serif";
    const half = x.measureText(words).width / 2,
      beside = q[0] + 15 + half * 2 < W - 8;
    say(x, words, beside ? q[0] + 15 : clamp(q[0], half + 8, W - half - 8), q[1] + (beside ? 5 : 74), {
      s: 16,
      c: GOLD,
      a: beside ? 'left' : 'center',
    });
  }
  g = skyIn(box, dome, {});
  // high enough that the whole Dipper shows above the wall, with the North Star off to the right
  const home = () => [332, 47, box.clientWidth < 520 ? 112 : 102];
  Object.assign(dome, { az: home()[0], alt: home()[1], fov: home()[2] });
  A.keys(e => {
    if (!g.keys(e)) return false;
    e.preventDefault();
    return true;
  });
  A.btn('Back to the Falls', () => g.turn(...home()));
  A.btn('Lines and names', b => {
    dome.lines = dome.names = !dome.names;
    b.setAttribute('aria-pressed', dome.names);
    g.redraw();
  }).setAttribute('aria-pressed', true);
  A.slider({
    k: 'hour',
    label: 'Hour',
    min: 19,
    max: 29,
    step: 1 / 6,
    v: hour,
    play: 110,
    f: v => clock(at(YEAR, 0, 15, v)),
    on: v => {
      hour = v;
      set();
    },
  });
  A.slider({
    k: 'day',
    label: 'Date',
    min: 1,
    max: 365,
    v: day,
    f: dayName,
    on: v => {
      day = v;
      set();
    },
  });
  A.note(
    'View from the Yosemite Valley school ball field. Rings mark stars hidden behind the valley walls. From the center of the field, the North Star sits just behind the rim; from parts of the field it clears. Skylines use elevation data without trees.',
  );
  function set() {
    const [m, d] = dateOf(day);
    dome.ms = at(YEAR, m, d, hour);
    const n = DIP.filter(k => up(stars[k][0], stars[k][1]).clear).length,
      light = dome.look().sun.alt > -6 ? ' The sky is still light.' : '';
    A.read(
      `${dayName(day)}, ${clock(dome.ms)}`,
      (n === 7
        ? 'All seven stars of the Big Dipper are above the valley walls.'
        : n
          ? `${n} of the Big Dipper’s 7 stars are above the valley walls.`
          : 'The Big Dipper is behind the valley walls.') + light,
    );
    A.table(
      ['Star', 'Look toward', 'Height', 'Clear of the walls'],
      [...DIP, 'Polaris'].map(k => {
        const u = up(stars[k][0], stars[k][1]);
        return [k, toward(u.az), `${Math.round(u.alt)}°`, u.clear ? 'yes' : 'no'];
      }),
      'the seven stars',
    );
    if (g) g.redraw();
  }
  set();
  if (!calm()) g.run();
}

// ---------- the Dipper in three dimensions, and through time
// proper motions in thousandths of an arc second a year: toward the east (times cos dec), toward the north
const MOVES = {
  Dubhe: [-134.11, -34.7],
  Merak: [81.43, 33.49],
  Phecda: [107.68, 11.01],
  Megrez: [104.11, 7.3],
  Alioth: [111.91, -8.24],
  Mizar: [119.01, -25.97],
  Alkaid: [-121.17, -14.91],
};
const LINES = ['Alkaid', 'Mizar', 'Alioth', 'Megrez', 'Dubhe', 'Merak', 'Phecda', 'Megrez'],
  FAMILY = ['Merak', 'Phecda', 'Megrez', 'Alioth', 'Mizar'];
async function solid() {
  const open = await V.opening('game astro dip3 turnable');
  if (!open) return;
  const { A, box, data } = open,
    stars = V.named(data),
    mas = Math.PI / 180 / 3.6e6;
  const P = {},
    Vel = {};
  Object.keys(MOVES).forEach(n => {
    const [ra, dec, ly] = stars[n],
      east = [-sin(ra), cos(ra), 0],
      north = [-sin(dec) * cos(ra), -sin(dec) * sin(ra), cos(dec)];
    P[n] = vec(ra, dec).map(v => v * ly);
    Vel[n] = east.map((v, k) => (v * MOVES[n][0] + north[k] * MOVES[n][1]) * mas * ly);
  });
  const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k),
    sub = (a, b) => add(a, b, -1),
    dotp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    unit = a => a.map(v => v / Math.hypot(...a)),
    mid = Object.keys(P).reduce((s, n) => add(s, P[n], 1 / 7), [0, 0, 0]),
    D = Math.hypot(...mid),
    f0 = unit(mid),
    // up is where the pointers point
    up0 = unit(sub(sub(P.Dubhe, P.Merak), f0.map(v => v * dotp(sub(P.Dubhe, P.Merak), f0)))),
    right0 = cross(f0, up0);
  let yaw = 0,
    pitch = 0,
    years = 0,
    g = null,
    raf = 0;
  const turn = (a, axis, deg) => {
    // Rodrigues: a turned about an axis
    const c = cos(deg),
      s = sin(deg),
      k = cross(axis, a),
      d = dotp(axis, a);
    return a.map((v, i) => v * c + k[i] * s + axis[i] * d * (1 - c));
  };
  function camera() {
    let f = turn(f0, up0, yaw),
      r = turn(right0, up0, yaw);
    f = turn(f, r, pitch);
    const u = cross(r, f),
      side = clamp(Math.hypot(yaw, pitch) / 70, 0, 1),
      dist = D * (1 + 0.25 * side),
      pos = sub(mid, f.map(v => v * dist));
    return { f, r, u, pos, side };
  }
  const now = n => add(P[n], Vel[n], years);
  function draw(x, W, Hh) {
    x.fillStyle = '#0b1424';
    x.fillRect(0, 0, W, Hh);
    const R2 = rng(3);
    for (let i = 0; i < 110; i++) dot(x, R2() * W, R2() * Hh, 0.3 + R2() * 0.7, [150, 165, 190]);
    const top = V.headRoom(),
      c = camera(),
      k = Math.min(W * 1.45, (Hh - top) * 2.3),
      cx = W / 2,
      cy = top + (Hh - top) * 0.5,
      project = p => {
        const q = sub(p, c.pos),
          z = dotp(q, c.f);
        return z < 4 ? null : [cx + (k * dotp(q, c.r)) / z, cy - (k * dotp(q, c.u)) / z, z];
      };
    const Q = Object.fromEntries(Object.keys(P).map(n => [n, project(now(n))]));
    // lines of sight from the Sun, which only show from the side
    if (c.side > 0.04) {
      const o = project([0, 0, 0]);
      x.strokeStyle = `rgba(150,188,228,${0.3 * c.side})`;
      x.lineWidth = 1;
      if (o) {
        Object.values(Q).forEach(q => {
          if (!q) return;
          x.beginPath();
          x.moveTo(o[0], o[1]);
          x.lineTo(q[0], q[1]);
          x.stroke();
        });
        dot(x, o[0], o[1], 5, [255, 214, 120], 4);
        say(x, 'You: the Sun', o[0] + 9, o[1] + 5, { s: 14, c: '#ffdd96' });
      }
    }
    // the shape of today, for comparison
    const path = pts => {
      x.beginPath();
      let last = false;
      pts.forEach(q => {
        if (!q) return (last = false);
        last ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]);
        last = true;
      });
      x.stroke();
    };
    if (years) {
      x.strokeStyle = 'rgba(150,188,228,.35)';
      x.setLineDash([4, 6]);
      x.lineWidth = 1.5;
      path(LINES.map(n => project(P[n])));
      x.setLineDash([]);
    }
    x.strokeStyle = 'rgba(232,238,246,.75)';
    x.lineWidth = 2;
    path(LINES.map(n => Q[n]));
    // each label takes the first free place beside its star, so that no name hides another
    const placed = Object.values(Q)
      .filter(Boolean)
      .map(q => [q[0] - 6, q[1] - 6, q[0] + 6, q[1] + 6]);
    Object.keys(P).forEach(n => {
      const q = Q[n];
      if (!q) return;
      const m = stars[n][3] + 5 * Math.log10(q[2] / Math.hypot(...P[n])),
        color = FAMILY.includes(n) ? [255, 214, 100] : [140, 210, 255];
      dot(x, q[0], q[1], starSize(m, 2), color, 4);
      const far = c.side > 0.25 || years === 0 ? `${Math.round(Math.hypot(...now(n)))} light-years` : '';
      x.font = "600 15px 'Source Sans 3', sans-serif";
      const wide = Math.max(x.measureText(n).width, x.measureText(far).width),
        tall = far ? 33 : 16,
        box = ([a, b, to]) => [to ? a - wide : a, b - 13, to ? a : a + wide, b - 13 + tall],
        free = s => {
          const B = box(s);
          return !placed.some(p => B[0] < p[2] && B[2] > p[0] && B[1] < p[3] && B[3] > p[1]);
        },
        spots = [
          [q[0] + 9, q[1] - 7],
          [q[0] + 9, q[1] + 19],
          [q[0] - 9, q[1] - 7, true],
          [q[0] - 9, q[1] + 19, true],
          [q[0] + 9, q[1] - 30],
        ],
        [a, b, left] = spots.find(free) || spots[0];
      placed.push(box([a, b, left]));
      say(x, n, a, b, { s: 15, c: FAMILY.includes(n) ? GOLD : ICE, a: left ? 'right' : 'left' });
      if (far) say(x, far, a, b + 17, { s: 15, c: MUT, w: 500, a: left ? 'right' : 'left' });
    });
  }
  g = canvas(box, draw, {
    tabindex: 0,
    'aria-label': 'The seven stars of the Big Dipper in space. Drag, or use the arrow keys, to see them from the side.',
  });
  let from = null;
  g.cv.addEventListener('pointerdown', e => {
    cancelAnimationFrame(raf);
    from = [e.clientX, e.clientY, yaw, pitch];
    g.cv.setPointerCapture(e.pointerId);
  });
  g.cv.addEventListener('pointermove', e => {
    if (!from) return;
    yaw = clamp(from[2] - (e.clientX - from[0]) * 0.4, -110, 110);
    pitch = clamp(from[3] - (e.clientY - from[1]) * 0.35, -65, 65);
    tell();
  });
  const stop = () => (from = null);
  g.cv.addEventListener('pointerup', stop);
  g.cv.addEventListener('pointercancel', stop);
  A.keys(e => {
    const by = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key];
    if (!by) return false;
    e.preventDefault();
    yaw = clamp(yaw + by[0], -110, 110);
    pitch = clamp(pitch + by[1], -65, 65);
    tell();
    return true;
  });
  function swing(y, p) {
    cancelAnimationFrame(raf);
    const y0 = yaw,
      p0 = pitch,
      t0 = performance.now(),
      step = t => {
        const u = calm() ? 1 : clamp((t - t0) / 1800, 0, 1),
          e = u * u * (3 - 2 * u);
        yaw = y0 + (y - y0) * e;
        pitch = p0 + (p - p0) * e;
        tell();
        if (u < 1) raf = requestAnimationFrame(step);
      };
    raf = requestAnimationFrame(step);
  }
  A.on(() => cancelAnimationFrame(raf));
  A.btn('Walk around it', () => swing(Math.abs(yaw) > 30 ? 0 : 78, Math.abs(yaw) > 30 ? 0 : 14), true);
  A.btn('See it from home', () => swing(0, 0));
  A.slider({
    k: 'years',
    label: 'Years from now',
    min: -50000,
    max: 50000,
    step: 1000,
    v: 0,
    play: 90,
    f: v => (v ? `${fmt(Math.abs(v))} ${v > 0 ? 'ahead' : 'ago'}` : 'today'),
    on: v => {
      years = v;
      tell();
    },
  });
  A.note(
    'Distances come from the Hipparcos catalog and proper motions from published star data, excluding motion toward or away from Earth. Gold marks five stars traveling together; blue marks two moving independently.',
  );
  A.table(
    ['Star', 'Light-years', 'Part of the moving group', 'Motion in 1,000 years (arc seconds)'],
    Object.keys(MOVES).map(n => [n, Math.round(stars[n][2]), FAMILY.includes(n) ? 'yes' : 'no', Math.round(Math.hypot(...MOVES[n]))]),
    'the seven stars',
  );
  function tell() {
    const side = Math.hypot(yaw, pitch) > 18;
    if (years)
      A.read(
        `${fmt(Math.abs(years))} years ${years > 0 ? 'from now' : 'ago'}`,
        'The five middle stars move together while the two end stars travel independently, gradually reshaping the Dipper. The dashed line shows today’s shape.',
      );
    else
      A.read(
        side ? 'Seen from the side, it is three-dimensional' : 'From Earth it forms a dipper',
        side ? 'The stars lie 80 to 123 light-years away, at very different depths.' : 'Drag to rotate the view.',
      );
    if (g) g.redraw();
  }
  tell();
}

// ---------- three stars that look alike
async function bright() {
  const open = await V.opening('game astro triad');
  if (!open) return;
  const { A, box, data } = open,
    stars = V.named(data);
  // name, color, apparent magnitude, distance in light-years (Deneb: a range), a few words
  const THREE = [
    ['Vega', 'Vega', [25, 25]],
    ['Altair', 'Altair', [16.7, 16.7]],
    ['Deneb', 'Deneb', [1400, 3000]],
  ].map(([name, key, ly]) => ({ name, ly, mag: stars[key][3], color: data.color[stars[key][4]] }));
  const vega = THREE[0].mag,
    seen = s => 10 ** (-0.4 * (s.mag - vega)), // how bright it looks, compared with Vega
    VENUS = 10 ** (-0.4 * (-4.6 - vega));
  let k = 0,
    g = null;
  const range = s => {
    const t = k / 100;
    return s.ly.map(d => {
      const now = d ** (1 - t) * 25 ** t;
      return [seen(s) * (d / now) ** 2, now];
    });
  };
  const words = v => (v >= 100 ? fmt(Math.round(v / 100) * 100) : v >= 10 ? Math.round(v) : v.toFixed(v >= 0.95 ? 0 : 1));
  function draw(x, W, Hh) {
    x.fillStyle = '#0b1424';
    x.fillRect(0, 0, W, Hh);
    const top = V.headRoom(),
      R2 = rng(7);
    for (let i = 0; i < 90; i++) dot(x, R2() * W, R2() * Hh, 0.3 + R2() * 0.7, [140, 155, 180]);
    const left = W < 520 ? 44 : 0, // room for the numbers of the scale
      col = (W - left) / 3,
      cy = top + (Hh - top) * 0.33;
    THREE.forEach((s, i) => {
      const cx = left + col * (i + 0.5),
        [[lo, dlo], [hi, dhi]] = range(s),
        v = Math.sqrt(lo * hi),
        r = Math.min(col * 0.42, 6 + 11 * Math.log10(1 + v * 4));
      const glow = x.createRadialGradient(cx, cy, 0, cx, cy, r * 3.2);
      glow.addColorStop(0, rgb(s.color, 0.55));
      glow.addColorStop(1, rgb(s.color, 0));
      x.fillStyle = glow;
      x.beginPath();
      x.arc(cx, cy, r * 3.2, 0, 7);
      x.fill();
      dot(x, cx, cy, r * 0.55, s.color);
      say(x, s.name, cx, top + 20, { s: W < 520 ? 20 : 26, a: 'center' });
      const far =
        Math.abs(dhi - dlo) < 1 ? fmt(Math.round(dlo)) : `${fmt(Math.round(dlo / 100) * 100)} to ${fmt(Math.round(dhi / 100) * 100)}`;
      (W < 520 ? [far, 'light-years'] : [`${far} light-years`]).forEach((line, n) =>
        say(x, line, cx, cy + Math.max(r * 1.3, 40) + 16 + n * 15, { s: W < 520 ? 13 : 15, a: 'center', c: MUT, w: 500 }),
      );
    });
    // bars: how bright each looks, on a scale that grows ten times at each mark
    const base = Hh - 30,
      high = base - (cy + (W < 520 ? 124 : 106)),
      scale = v => ((Math.log10(clamp(v, 0.1, 1e4)) + 1) / 5) * high;
    if (high < 50) return;
    x.strokeStyle = 'rgba(160,184,210,.25)';
    x.fillStyle = MUT;
    [0.1, 1, 10, 100, 1000, 10000].forEach(v => {
      const y = base - scale(v);
      x.beginPath();
      x.moveTo(16, y);
      x.lineTo(W - 16, y);
      x.stroke();
      say(x, v < 1 ? '1/10' : fmt(v), 16, y - 3, { s: 13, c: MUT, w: 500 });
    });
    THREE.forEach((s, i) => {
      const cx = left + col * (i + 0.5),
        [[lo], [hi]] = range(s),
        w = Math.min(64, col * 0.45);
      x.fillStyle = rgb(s.color, 0.9);
      x.fillRect(cx - w / 2, base - scale(Math.min(lo, hi)), w, scale(Math.min(lo, hi)));
      if (Math.abs(hi - lo) / hi > 0.1) {
        x.fillStyle = rgb(s.color, 0.35);
        x.fillRect(cx - w / 2, base - scale(Math.max(lo, hi)), w, scale(Math.max(lo, hi)) - scale(Math.min(lo, hi)));
      }
      const a = Math.min(lo, hi),
        b = Math.max(lo, hi);
      say(x, Math.abs(b - a) / b > 0.1 ? `${words(a)} to ${words(b)}` : words(a), cx, base - scale(b) - 7, {
        s: W < 520 ? 13 : 16,
        a: 'center',
      });
    });
    if (k > 70) {
      const y = base - scale(VENUS);
      x.strokeStyle = '#ffd9a0';
      x.setLineDash([5, 5]);
      x.beginPath();
      x.moveTo(16, y);
      x.lineTo(W - 16, y);
      x.stroke();
      x.setLineDash([]);
      say(x, 'Venus at its brightest', W - 18, y - 5, { s: 13, a: 'right', c: '#ffd9a0' });
    }
    say(x, 'How bright it looks, next to Vega tonight = 1', W / 2, Hh - 9, { s: 13, a: 'center', c: MUT, w: 500 });
  }
  A.tall(480);
  g = canvas(box, draw, { 'aria-label': 'Vega, Altair and Deneb: how bright they look, and how bright they would look at the same distance.' });
  A.slider({
    k: 'same',
    label: 'Bring them to the same distance',
    min: 0,
    max: 100,
    v: 0,
    play: 45,
    f: v => (v ? (v < 100 ? 'on the way' : 'all at 25 light-years') : 'as they are'),
    on: v => {
      k = v;
      tell();
    },
  });
  A.note(
    'Distances to Vega and Altair are well measured. Deneb’s distance remains uncertain and appears as a range. Brightness data come from the Hipparcos catalog; the pale section of a bar shows the uncertainty.',
  );
  function tell() {
    A.read(
      k < 100 ? 'As they appear from Earth' : 'All three at the same distance',
      k < 100
        ? 'Three bright stars that look similar from Earth. Use the slider to place them at equal distance.'
        : 'Deneb would outshine every planet; only the Moon would appear brighter.',
    );
    if (g) g.redraw();
  }
  tell();
}

// ---------- what a star's color says
// spectral classes, hottest last: letter, temperature from and to in kelvin, the color by eye, stars of this class
const CLASSES = [
  ['M', 2400, 3900, 'orange red', ['Antares', 'Betelgeuse']],
  ['K', 3900, 5300, 'pale orange', ['Arcturus', 'Aldebaran']],
  ['G', 5300, 6000, 'yellowish white', ['the Sun', 'Capella']],
  ['F', 6000, 7300, 'white', ['Polaris', 'Procyon']],
  ['A', 7300, 10000, 'bluish white', ['Vega', 'Altair', 'Deneb', 'Sirius']],
  ['B', 10000, 33000, 'blue white', ['Spica', 'Regulus', 'Rigel']],
];
function heat(K) {
  const t = K / 100,
    c = v => clamp(Math.round(v), 0, 255);
  return [
    c(t <= 66 ? 255 : 329.7 * (t - 60) ** -0.1332),
    c(t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * (t - 60) ** -0.0755),
    c(t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04),
  ];
}
async function color() {
  const open = await V.opening('game astro hue');
  if (!open) return;
  const { A, box } = open;
  let K = 4400,
    g = null;
  const LO = Math.log(2600),
    HI = Math.log(26000),
    at1 = (W, t) => 24 + ((Math.log(t) - LO) / (HI - LO)) * (W - 48);
  function draw(x, W, Hh) {
    x.fillStyle = '#0b1424';
    x.fillRect(0, 0, W, Hh);
    const top = V.headRoom(),
      c = heat(K),
      cx = W / 2,
      cy = top + (Hh - top) * 0.34,
      r = Math.min(W * 0.16, (Hh - top) * 0.18);
    const glow = x.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 2.6);
    glow.addColorStop(0, rgb(c, 0.55));
    glow.addColorStop(1, rgb(c, 0));
    x.fillStyle = glow;
    x.fillRect(cx - r * 2.6, cy - r * 2.6, r * 5.2, r * 5.2);
    const disc = x.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 0, cx, cy, r);
    disc.addColorStop(0, '#ffffff');
    disc.addColorStop(0.55, rgb(c));
    disc.addColorStop(1, rgb(c.map(v => v * 0.82)));
    x.fillStyle = disc;
    x.beginPath();
    x.arc(cx, cy, r, 0, 7);
    x.fill();
    // the scale from cool to hot
    const y = Hh - Math.max(96, (Hh - top) * 0.24);
    for (let px = 24; px < W - 24; px += 2) {
      const t = Math.exp(LO + ((px - 24) / (W - 48)) * (HI - LO));
      x.fillStyle = rgb(heat(t));
      x.fillRect(px, y, 2.5, 16);
    }
    CLASSES.forEach(([letter, a, b, , who], k) => {
      const l = at1(W, Math.max(a, 2600)),
        rr = at1(W, Math.min(b, 26000)),
        on = K >= a && K < b;
      x.strokeStyle = 'rgba(200,215,235,.6)';
      x.beginPath();
      x.moveTo(l, y - 5);
      x.lineTo(l, y + 21);
      x.stroke();
      say(x, letter, (l + rr) / 2, y - 9, { s: on ? 22 : 16, a: 'center', c: on ? GOLD : MUT });
      // fewer names to a class on a narrow scale, and every second class one level lower, so that neighbors stay apart
      const names = W < 620 ? 1 : W < 920 ? 2 : 3,
        low = W < 920 && !(k % 2) ? names * 17 : 0;
      who.slice(0, names).forEach((n, i) =>
        say(x, n, (l + rr) / 2, y + 38 + low + i * 17, {
          s: W < 620 ? 12.5 : 14,
          a: 'center',
          c: on ? INK : MUT,
        }),
      );
    });
    const px = at1(W, K);
    x.fillStyle = INK;
    x.beginPath();
    x.moveTo(px, y - 2);
    x.lineTo(px - 7, y - 13);
    x.lineTo(px + 7, y - 13);
    x.fill();
    say(x, 'cooler', 24, y - 30, { s: 13, c: MUT });
    say(x, 'hotter', W - 24, y - 30, { s: 13, a: 'right', c: MUT });
  }
  g = canvas(box, draw, { 'aria-label': 'A star whose color changes with its temperature, from orange red to blue white.' });
  A.slider({
    k: 'temp',
    label: 'Surface temperature',
    min: 0,
    max: 100,
    v: Math.round((100 * (Math.log(K) - LO)) / (HI - LO)),
    play: 70,
    f: v => `${fmt(Math.round(Math.exp(LO + (v / 100) * (HI - LO)) / 100) * 100)} K`,
    on: v => {
      K = Math.exp(LO + (v / 100) * (HI - LO));
      tell();
    },
  });
  A.note(
    'Colors are modeled from surface temperature, roughly as the eye perceives them. Only bright stars show color; faint starlight activates only the eye’s night-vision rod cells, which see no color.',
  );
  A.table(
    ['Class', 'Temperature (K)', 'Color by eye', 'Examples'],
    CLASSES.map(([l, a, b, c, who]) => [l, `${fmt(a)} to ${fmt(b)}`, c, who.join(', ')]),
    'the classes',
  );
  function tell() {
    const c = CLASSES.find(q => K >= q[1] && K < q[2]) || CLASSES[CLASSES.length - 1];
    A.read(`About ${fmt(Math.round(K / 100) * 100)} kelvin: ${c[3]}`, `Class ${c[0]}. Like ${c[4].slice(0, 2).join(' and ')}.`);
    if (g) g.redraw();
  }
  tell();
}

// ---------- the long circle of the pole
// The pole goes round the pole of the ecliptic once in about 26,000 years: the simplest model, good to a degree or two.
const OBL = 23.4393,
  NEP = [270, 90 - OBL];
const poleAt = year => {
  const lon = 90 - 0.013969 * (year - 2000),
    lat = 90 - OBL,
    ra = atan2(sin(lon) * cos(OBL) - (sin(lat) / cos(lat)) * sin(OBL), cos(lon)),
    dec = asin(sin(lat) * cos(OBL) + cos(lat) * sin(OBL) * sin(lon));
  return [ra, dec];
};
// from the equator system to the ecliptic one
const ecliptic = (ra, dec) => [
  atan2(sin(ra) * cos(OBL) + (sin(dec) / cos(dec)) * sin(OBL), cos(ra)),
  asin(sin(dec) * cos(OBL) - cos(dec) * sin(OBL) * sin(ra)),
];
const distance = (a, b) => Math.acos(clamp(a.reduce((s, v, i) => s + v * b[i], 0), -1, 1)) / RAD;
const era = y => (y <= 0 ? `${Math.max(1, -y)} BCE` : `${y} CE`);
async function pole() {
  const open = await V.opening('game astro wobble');
  if (!open) return;
  const { A, box, data } = open,
    stars = V.named(data),
    show = ['Polaris', 'Thuban', 'Vega', 'Deneb', 'Kochab', 'Alderamin', 'Errai', 'Eltanin'].filter(n => stars[n]);
  const near = [];
  for (let i = 0; i < data.n && data.mag[i] < 5.3; i++) {
    const [ra, dec] = radec([data.spin[i * 3], data.spin[i * 3 + 1], data.spin[i * 3 + 2]]),
      [, b] = ecliptic(ra, dec);
    if (b > 46) near.push({ ra, dec, mag: data.mag[i], color: data.color[i], name: data.names[i] && data.names[i][0] });
  }
  let year = 2000,
    g = null;
  function draw(x, W, Hh) {
    x.fillStyle = '#0b1424';
    x.fillRect(0, 0, W, Hh);
    const top = V.headRoom(),
      cx = W / 2,
      cy = top + (Hh - top) / 2,
      k = Math.min(W / 2 - 12, (Hh - top) / 2 - 12) / 33,
      // as seen from inside the sky: ecliptic longitude runs clockwise
      put = (ra, dec) => {
        const [l, b] = ecliptic(ra, dec),
          r = (90 - b) * k;
        return [cx - r * cos(l), cy - r * sin(l)];
      };
    x.strokeStyle = 'rgba(150,188,228,.3)';
    x.lineWidth = 1;
    data.figures
      .filter(f => ['Dra', 'UMi', 'Cep', 'Lyr', 'Cyg', 'Her', 'UMa', 'Cas'].includes(f.id))
      .forEach(f =>
        f.lines.forEach(line => {
          x.beginPath();
          let last = false;
          line.forEach(p => {
            const [ra, dec] = radec(p),
              [, b] = ecliptic(ra, dec);
            if (b < 44) return (last = false);
            const q = put(ra, dec);
            last ? x.lineTo(...q) : x.moveTo(...q);
            last = true;
          });
          x.stroke();
        }),
      );
    near.forEach(s => dot(x, ...put(s.ra, s.dec), starSize(s.mag), s.color, s.mag < 1 ? 5 : 0));
    // the circle
    const R = OBL * k,
      here = put(...poleAt(year));
    x.beginPath();
    x.arc(cx, cy, R, 0, 7);
    x.strokeStyle = 'rgba(255,211,77,.45)';
    x.lineWidth = 1.5;
    x.stroke();
    // the words beside the pole stand where no star is named; the names and the years keep clear of them
    const text = `North pole of the sky, ${era(year)}`;
    x.font = "600 15px 'Source Sans 3', sans-serif";
    const wide = x.measureText(text).width / 2 + 6,
      mid = clamp(here[0], wide, W - wide),
      box = y => [mid - wide, y - 15, mid + wide, y + 5],
      names = show.map(n => {
        const [a, b] = put(...stars[n]);
        return [a + 8, b - 20, a + 8 + x.measureText(n).width, b - 3];
      }),
      hits = y => names.filter(n => meets(box(y), [n])).length,
      line = (here[1] > cy ? [here[1] + 30, here[1] - 24] : [here[1] - 24, here[1] + 30]).sort((a, b) => hits(a) - hits(b))[0];
    for (let y = -10000; y < 16000; y += 2000) {
      const a = (90 - 0.013969 * (y - 2000)) * RAD,
        p = [cx - R * Math.cos(a), cy - R * Math.sin(a)],
        q = [cx - (R + 7) * Math.cos(a), cy - (R + 7) * Math.sin(a)];
      if (y < -3000) continue;
      x.beginPath();
      x.moveTo(...p);
      x.lineTo(...q);
      x.strokeStyle = 'rgba(255,211,77,.6)';
      x.stroke();
      const lx = cx - (R + 14) * Math.cos(a),
        ly = cy - (R + 14) * Math.sin(a) + 4;
      if (y && (y % 4000 === 0 || y === 2000 || y === -2000) && Math.hypot(lx - here[0], ly - here[1]) > 40) {
        // a year that would run into a star's name is left as a bare mark
        x.font = "600 15px 'Source Sans 3', sans-serif";
        const side = Math.cos(a) > 0.35 ? 1 : Math.cos(a) < -0.35 ? -1 : 0,
          w = x.measureText(era(y)).width,
          l = side > 0 ? lx - w : side < 0 ? lx : lx - w / 2,
          crowded = meets([l, ly - 11, l + w, ly + 3], [...names, box(line)]);
        if (!crowded) say(x, era(y), lx, ly, { s: 14, a: side > 0 ? 'right' : side < 0 ? 'left' : 'center', c: '#d9bd6a' });
      }
    }
    // where the pole is in the chosen year
    const q = here;
    show.forEach((n, i) => {
      const [a, b] = put(...stars[n]);
      if (!meets(box(line), [names[i]])) say(x, n, a + 8, b - 6, { s: 14, c: INK });
    });
    x.strokeStyle = GOLD;
    x.lineWidth = 2.6;
    x.beginPath();
    x.arc(q[0], q[1], 11, 0, 7);
    x.stroke();
    dot(x, q[0], q[1], 2.6, [255, 211, 77]);
    say(x, text, mid, line, { s: 15, a: 'center', c: GOLD });
  }
  g = canvas(box, draw, { 'aria-label': 'The north pole of the sky moves in a circle past Thuban, Polaris and Vega over 26,000 years.' });
  A.slider({
    k: 'year',
    label: 'Year',
    min: -3000,
    max: 15000,
    step: 100,
    v: 2000,
    play: 60,
    f: era,
    on: v => {
      year = v;
      tell();
    },
  });
  A.note(
    'Earth’s axis wobbles once about every 26,000 years. This diagram uses a simplified precession circle and omits the slow individual motions of the stars.',
  );
  function tell() {
    const p = vec(...poleAt(year));
    let best = null;
    near.forEach((s, i) => {
      if (s.mag > 4) return;
      const d = distance(p, vec(s.ra, s.dec));
      if (!best || d < best.d) best = { d, s };
    });
    const close = show
      .map(n => [n, distance(p, vec(stars[n][0], stars[n][1]))])
      .filter(q => q[1] < 8)
      .sort((a, b) => a[1] - b[1])[0];
    A.read(
      `${era(year)}: ${close ? `${close[0]} is the North Star` : 'no bright star marks north'}`,
      close
        ? `It stands ${close[1] < 1 ? 'less than a degree' : `about ${Math.round(close[1])} degrees`} from the pole.`
        : `The nearest fairly bright star, ${best.s.name || 'a star without a common name'}, is ${Math.round(best.d)} degrees away.`,
    );
    if (g) g.redraw();
  }
  tell();
}

// ---------- the winking star
const PERIOD = 2.8673 * 24; // hours
// hours from the middle of the deep eclipse, which the slider reaches at half a period
const fromDip = h => {
  const d = (((h - PERIOD / 2) % PERIOD) + PERIOD) % PERIOD;
  return Math.min(d, PERIOD - d);
};
const algolMag = h => {
  const from = fromDip(h),
    second = Math.abs(from - PERIOD / 2);
  return 2.12 + (from < 5 ? 1.27 * (1 - (from / 5) ** 1.7) : 0) + (second < 5 ? 0.05 * (1 - (second / 5) ** 2) : 0);
};
async function algol() {
  const open = await V.opening('game astro winker');
  if (!open) return;
  const { A, box, data } = open,
    stars = V.named(data);
  let h = 12,
    g = null;
  function draw(x, W, Hh) {
    x.fillStyle = '#0b1424';
    x.fillRect(0, 0, W, Hh);
    const top = V.headRoom(),
      wide = W > 560,
      pane = (Hh - top) * 0.46,
      mag = algolMag(h),
      th = ((h - PERIOD / 2) / PERIOD) * 2 * Math.PI; // 0 when the cool star is in front
    // the two stars, seen nearly edge-on
    const cx = wide ? W * 0.33 : W * 0.5,
      cy = top + pane / 2,
      a = Math.min(wide ? W * 0.2 : W * 0.3, pane * 0.9),
      unit = a / 14;
    const hot = { r: 2.73 * unit * 1.6, c: [170, 205, 255] },
      cool = { r: 3.48 * unit * 1.6, c: [255, 176, 110] };
    const pos = sgn => [cx + sgn * Math.sin(th) * a * 0.75, cy + sgn * Math.cos(th) * a * 0.1];
    const body = (s, [px, py]) => {
      const gl = x.createRadialGradient(px, py, s.r * 0.4, px, py, s.r * 2.4);
      gl.addColorStop(0, rgb(s.c, 0.4));
      gl.addColorStop(1, rgb(s.c, 0));
      x.fillStyle = gl;
      x.fillRect(px - s.r * 2.4, py - s.r * 2.4, s.r * 4.8, s.r * 4.8);
      x.fillStyle = rgb(s.c);
      x.beginPath();
      x.arc(px, py, s.r, 0, 7);
      x.fill();
    };
    x.strokeStyle = 'rgba(160,184,210,.22)';
    x.beginPath();
    x.ellipse(cx, cy, a * 0.75, a * 0.1, 0, 0, 7);
    x.stroke();
    const front = Math.cos(th) > 0,
      pairs = front ? [[hot, pos(-1)], [cool, pos(1)]] : [[cool, pos(1)], [hot, pos(-1)]];
    pairs.forEach(([s, p]) => body(s, p));
    say(x, 'seen close up', cx, top + 14, { s: 13, a: 'center', c: MUT });
    // what you see in the sky: Algol and two neighbors to judge by
    const rx = wide ? W * 0.74 : W * 0.5,
      ry = wide ? cy : top + pane + 30;
    const shown = [
      ['Almach', stars.Almach ? stars.Almach[3] : 2.1],
      ['Algol', mag],
      ['magnitude 3.4', 3.4],
    ];
    shown.forEach(([n, m], i) => {
      const px = rx + (i - 1) * (wide ? Math.min(100, W * 0.12) : W * 0.28);
      dot(x, px, ry - (wide ? 0 : 6), starSize(m, 3.4), n === 'Algol' ? [220, 232, 255] : [230, 236, 245], 3.4);
      say(x, n, px, ry + (wide ? 44 : 26), { s: 13.5, a: 'center', c: n === 'Algol' ? GOLD : MUT });
    });
    if (wide) say(x, 'as it looks in the sky', rx, top + 14, { s: 13, a: 'center', c: MUT });
    // the curve of its light over one period
    const y0 = Math.max(top + pane + (wide ? 16 : 94), Hh - 190),
      y1 = Hh - 34,
      px = q => 46 + (q / PERIOD) * (W - 66),
      py = m => y0 + ((m - 2.0) / 1.55) * (y1 - y0);
    x.strokeStyle = 'rgba(160,184,210,.25)';
    [2.1, 2.5, 3.0, 3.4].forEach(m => {
      x.beginPath();
      x.moveTo(46, py(m));
      x.lineTo(W - 20, py(m));
      x.stroke();
      say(x, m.toFixed(1), 38, py(m) + 4, { s: 13.5, a: 'right', c: MUT });
    });
    for (let d = 0; d <= 2; d++) say(x, `day ${d}`, px(d * 24), y1 + 18, { s: 13.5, a: d ? 'center' : 'left', c: MUT });
    x.strokeStyle = '#cfe0ff';
    x.lineWidth = 2.2;
    x.beginPath();
    for (let q = 0; q <= PERIOD; q += 0.25) x[q ? 'lineTo' : 'moveTo'](px(q), py(algolMag(q)));
    x.stroke();
    x.strokeStyle = GOLD;
    x.lineWidth = 1.4;
    x.beginPath();
    x.moveTo(px(h), y0 - 4);
    x.lineTo(px(h), y1);
    x.stroke();
    dot(x, px(h), py(mag), 6, [255, 211, 77]);
    say(x, 'brightness in magnitudes: smaller numbers are brighter', W / 2, y0 - 12, { s: 14, a: 'center', c: MUT });
  }
  g = canvas(box, draw, { 'aria-label': 'Algol: two stars that circle each other, and the light curve with its deep dip.' });
  const setHours = A.slider({
    k: 'hours',
    label: 'Time',
    min: 0,
    max: 68.5,
    step: 0.5,
    v: h,
    play: 60,
    f: v => `day ${Math.floor(v / 24)}, hour ${Math.floor(v % 24)}`,
    on: v => {
      h = v;
      tell();
    },
  });
  A.btn('To the eclipse', () => setHours(PERIOD / 2 - 9), true);
  A.note(
    'One orbit takes 2.87 days, and the primary eclipse lasts about 10 hours. Period and brightness come from published measurements. Star sizes are drawn to approximate scale, with the cooler companion larger.',
  );
  function tell() {
    const m = algolMag(h),
      dt = fromDip(h);
    A.read(
      dt < 5 ? 'In eclipse: the dim star passes in front' : 'Algol at its normal brightness',
      `Magnitude ${m.toFixed(1)}. ${dt < 5 ? 'It dims to about one-third of its normal brightness.' : `The next deep dip occurs in about ${Math.round((PERIOD / 2 - h + PERIOD) % PERIOD)} hours.`}`,
    );
    if (g) g.redraw();
  }
  tell();
}

// ---------- the river between two stars
async function river() {
  const open = await V.opening('game astro silver');
  if (!open) return;
  const { A, box, data } = open,
    stars = V.named(data);
  // a flat map of the sky around the Summer Triangle, as it looks high overhead: east to the left
  const c = vec(297, 27),
    norm = v => v.map(q => q / Math.hypot(...v)),
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    east = norm(cross([0, 0, 1], c)),
    north = cross(c, east),
    tilt = 24; // turn the map so that the river runs from top to bottom
  const flat = (ra, dec) => {
    const p = vec(ra, dec),
      z = p[0] * c[0] + p[1] * c[1] + p[2] * c[2];
    if (z < 0.4) return null;
    const u = -(p[0] * east[0] + p[1] * east[1] + p[2] * east[2]) / z,
      v = -(p[0] * north[0] + p[1] * north[1] + p[2] * north[2]) / z;
    return [u * cos(tilt) - v * sin(tilt), u * sin(tilt) + v * cos(tilt)];
  };
  const cloud = document.createElement('canvas'),
    N = 200;
  cloud.width = cloud.height = N;
  (() => {
    const x = cloud.getContext('2d'),
      img = x.createImageData(N, N),
      o = img.data;
    for (let j = 0, i = 0; j < N; j++)
      for (let k = 0; k < N; k++, i += 4) {
        const u0 = (k / N) * 1.3 - 0.65,
          v0 = (j / N) * 1.3 - 0.65,
          u = u0 * cos(tilt) + v0 * sin(tilt),
          v = -u0 * sin(tilt) + v0 * cos(tilt),
          p = norm(c.map((q, n) => q - u * east[n] - v * north[n])),
          [ra, dec] = radec(p),
          a = Math.floor((ra / 360) * data.bw) % data.bw,
          b = Math.min(data.bh - 1, Math.floor(((90 - dec) / 180) * data.bh)),
          l = data.band[b * data.bw + a] / 255;
        o[i] = 150;
        o[i + 1] = 168;
        o[i + 2] = 205;
        o[i + 3] = Math.min(255, l * 215);
      }
    x.putImageData(img, 0, 0);
  })();
  let night = 3,
    g = null,
    t = 0;
  function draw(x, W, Hh) {
    x.fillStyle = '#0b1424';
    x.fillRect(0, 0, W, Hh);
    const top = V.headRoom(),
      s = Math.min(W / 0.86, (Hh - top) / 0.95),
      cx = W / 2,
      cy = top + (Hh - top) / 2,
      put = (ra, dec) => {
        const q = flat(ra, dec);
        return q && [cx + q[0] * s, cy + q[1] * s];
      };
    x.imageSmoothingEnabled = true;
    x.globalAlpha = 0.9;
    x.drawImage(cloud, cx - 0.65 * s, cy - 0.65 * s, 1.3 * s, 1.3 * s);
    x.globalAlpha = 1;
    for (let i = 0; i < data.n && data.mag[i] < 5.2; i++) {
      const [ra, dec] = radec([data.spin[i * 3], data.spin[i * 3 + 1], data.spin[i * 3 + 2]]),
        q = put(ra, dec);
      if (q) dot(x, ...q, starSize(data.mag[i]), data.color[i], data.mag[i] < 1.4 ? 5 : 0);
    }
    const vega = put(stars.Vega[0], stars.Vega[1]),
      altair = put(stars.Altair[0], stars.Altair[1]),
      U = Math.min(W, Hh - top) / 420;
    weaver(x, vega[0] - 46 * U, vega[1] + 6 * U, U);
    herder(x, altair[0] + 46 * U, altair[1] + 10 * U, U);
    // the magpies, gathering as the seventh night comes
    const gather = clamp((night - 3) / 4, 0, 1),
      R = rng(11);
    for (let i = 0; i < 24; i++) {
      const u = (i + 0.5) / 24,
        home = [R() * W, top + R() * (Hh - top)],
        mid = [
          vega[0] + (altair[0] - vega[0]) * u,
          vega[1] + (altair[1] - vega[1]) * u - Math.sin(Math.PI * u) * 40 * U,
        ],
        p = [home[0] + (mid[0] - home[0]) * gather, home[1] + (mid[1] - home[1]) * gather],
        flap = Math.sin(t * 6 + i * 1.7) * (night === 7 ? 0.25 : 1);
      if (night >= 3) magpie(x, p[0], p[1], 9 * U * (0.8 + R() * 0.4), flap);
    }
    say(x, 'Vega, the weaver', clamp(vega[0] - 6, 76, W - 76), vega[1] - 16, { s: 17, a: 'center' });
    say(x, 'Altair, the herdsman', clamp(altair[0] + 8, 92, W - 92), altair[1] - 16, { s: 17, a: 'center' });
    say(x, 'the Milky Way: the Silver River', cx, Hh - 12, { s: 13.5, a: 'center', c: MUT });
  }
  function weaver(x, a, b, u) {
    x.save();
    x.translate(a, b);
    x.scale(u, u);
    x.strokeStyle = 'rgba(255,214,150,.9)';
    x.fillStyle = 'rgba(255,214,150,.16)';
    x.lineWidth = 2;
    x.lineJoin = x.lineCap = 'round';
    x.beginPath(); // robe
    x.moveTo(-6, -8);
    x.quadraticCurveTo(-30, 30, -28, 48);
    x.lineTo(16, 48);
    x.quadraticCurveTo(12, 20, 4, -8);
    x.closePath();
    x.fill();
    x.stroke();
    x.beginPath(); // head
    x.arc(-1, -18, 9, 0, 7);
    x.fill();
    x.stroke();
    x.beginPath(); // loom: frame and threads
    x.rect(18, -2, 30, 42);
    for (let k = 22; k < 46; k += 5) {
      x.moveTo(k, -2);
      x.lineTo(k, 40);
    }
    x.moveTo(2, 6);
    x.lineTo(28, 18);
    x.stroke();
    x.restore();
  }
  function herder(x, a, b, u) {
    x.save();
    x.translate(a, b);
    x.scale(u, u);
    x.strokeStyle = 'rgba(160,220,255,.9)';
    x.fillStyle = 'rgba(160,220,255,.15)';
    x.lineWidth = 2;
    x.lineJoin = x.lineCap = 'round';
    x.beginPath(); // the young man
    x.arc(-18, -12, 8, 0, 7);
    x.moveTo(-18, -4);
    x.lineTo(-18, 22);
    x.lineTo(-26, 44);
    x.moveTo(-18, 22);
    x.lineTo(-10, 44);
    x.moveTo(-18, 4);
    x.lineTo(-30, 16);
    x.moveTo(-18, 4);
    x.lineTo(2, 12);
    x.moveTo(-32, -6);
    x.lineTo(-28, 46);
    x.stroke();
    x.beginPath(); // his ox
    x.ellipse(24, 24, 22, 13, 0, 0, 7);
    x.fill();
    x.stroke();
    x.beginPath();
    x.arc(2, 16, 9, 0, 7);
    x.fill();
    x.stroke();
    x.beginPath();
    x.moveTo(-3, 9);
    x.quadraticCurveTo(-8, 0, 0, 1);
    x.moveTo(8, 8);
    x.quadraticCurveTo(13, 0, 6, 1);
    [10, 20, 32, 40].forEach(k => {
      x.moveTo(k, 35);
      x.lineTo(k, 46);
    });
    x.stroke();
    x.restore();
  }
  // a magpie in flight, seen from the side: a raised wing with its white patch, and the long tail that marks it
  function magpie(x, a, b, r, flap) {
    x.save();
    x.translate(a, b);
    x.rotate(-0.12);
    const lift = r * (1.25 - 1.05 * flap); // how high the wing stands: down when it beats below the body
    // the long tail
    x.fillStyle = '#93a6d0';
    x.beginPath();
    x.moveTo(-r * 0.45, -r * 0.1);
    x.quadraticCurveTo(-r * 1.3, -r * 0.05, -r * 2, r * 0.32);
    x.quadraticCurveTo(-r * 1.2, r * 0.3, -r * 0.4, r * 0.18);
    x.fill();
    // body, head and beak
    x.fillStyle = '#c3d0ee';
    x.beginPath();
    x.ellipse(0, 0, r * 0.68, r * 0.3, 0.08, 0, 7);
    x.fill();
    x.beginPath();
    x.arc(r * 0.66, -r * 0.16, r * 0.24, 0, 7);
    x.moveTo(r * 0.84, -r * 0.26);
    x.lineTo(r * 1.2, -r * 0.1);
    x.lineTo(r * 0.84, -r * 0.04);
    x.fill();
    x.fillStyle = '#ffffff';
    x.beginPath();
    x.ellipse(r * 0.05, r * 0.12, r * 0.36, r * 0.14, 0.1, 0, 7);
    x.fill();
    // the near wing
    x.fillStyle = '#eef3ff';
    x.strokeStyle = '#5b6f9f';
    x.lineWidth = Math.max(0.8, r * 0.09);
    x.beginPath();
    x.moveTo(r * 0.35, -r * 0.08);
    x.quadraticCurveTo(r * 0.2, -lift * 0.9, -r * 0.85, -lift);
    x.quadraticCurveTo(-r * 0.5, -lift * 0.35, -r * 0.35, -r * 0.02);
    x.closePath();
    x.fill();
    x.stroke();
    x.restore();
  }
  g = canvas(box, (x, W, Hh, beat) => {
    t = calm() ? 0 : beat;
    draw(x, W, Hh);
  }, { 'aria-label': 'Vega and Altair on either side of the Milky Way. On the seventh night magpies make a bridge between them.' });
  A.slider({
    k: 'night',
    label: 'Night of the seventh month',
    min: 1,
    max: 9,
    v: night,
    play: 900,
    f: v => (v === 7 ? '7th: Qixi' : `${v}`),
    on: v => {
      night = v;
      tell();
    },
  });
  A.note(
    'A Chinese tradition celebrated as Qixi, and in Japan as Tanabata. Star positions and the Milky Way come from sky data; the figures are original illustrations.',
  );
  function tell() {
    A.read(
      night === 7 ? 'The magpies form a bridge' : night < 7 ? 'A river separates them' : 'The bridge vanishes for a year',
      night === 7
        ? `On the seventh day of the seventh lunar month (August 8 in ${YEAR}), the two can meet.`
        : night < 7
          ? 'The weaver stands on one bank, the herdsman on the other.'
          : 'They will meet again next year.',
    );
    if (g) g.redraw();
  }
  tell();
  if (!calm()) g.run();
}

export const SKY_SCENES = {
  ax_wheel: wheel,
  ax_orbit: orbit,
  ax_clock: clockFace,
  ax_dipper3d: solid,
  ax_bright: bright,
  ax_color: color,
  ax_pole: pole,
  ax_algol: algol,
  ax_river: river,
};
