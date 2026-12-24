// What happens through the season: meteor showers, the evening planets and the Moon's month. All for the Valley
// school ball field, computed here for 2027.
import { H, fmt } from '../chart.js';
import { env, canvas, clamp, calm, MO, MONTH, rng } from '../kit.js';
import { Dome } from '../night/dome.js';
import { skyIn, dayName, dateOf } from '../night/scenes.js';
import { at, clock, hoursBehind, moment, moon, planet, sun, above, night, PLANETS } from '../night/ephemeris.js';
import * as V from './view.js';

const { sin, cos, INK, MUT, GOLD, YEAR, say, dot, vec, radec } = V;
const dayNumber = (m, d) => Math.round((Date.UTC(YEAR, m, d) - Date.UTC(YEAR, 0, 1)) / 864e5) + 1;
const toward = az => ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][Math.round((((az % 360) + 360) % 360) / 45) % 8];
const moonUp = (t, spot) => {
  const m = moon(t),
    u = above(m.ra, m.dec, t, spot);
  return { ...m, ...u, alt: u.alt - cos(u.alt) * 0.95 };
};

// ---------- the showers of 2027, from the calendar of the International Meteor Organization
// name, month and day of the peak, rate under a perfect sky, speed (km/s), radiant ra and dec, how faint meteors add up
const SHOWERS = [
  ['Quadrantids', 0, 4, 80, 41, 230, 49, 2.1],
  ['Lyrids', 3, 23, 18, 49, 271, 34, 2.1],
  ['Eta Aquariids', 4, 6, 50, 66, 338, -1, 2.4, 'Dust from Halley’s Comet.'],
  ['Alpha Capricornids', 6, 31, 5, 23, 307, -10, 2.5],
  ['South Delta Aquariids', 6, 31, 25, 41, 340, -16, 2.5],
  ['Perseids', 7, 13, 110, 59, 48, 58, 2.2, 'Dust from Comet Swift–Tuttle.'],
  ['Orionids', 9, 22, 20, 66, 95, 16, 2.5, 'Dust from Halley’s Comet.'],
  ['Southern Taurids', 10, 6, 7, 27, 52, 15, 2.3],
  ['Northern Taurids', 10, 13, 5, 29, 58, 22, 2.3],
  ['Leonids', 10, 18, 15, 71, 152, 22, 2.5],
  ['Geminids', 11, 14, 150, 35, 112, 33, 2.6, 'Debris from 3200 Phaethon, an object that resembles an asteroid.'],
  ['Ursids', 11, 23, 10, 33, 217, 76, 2.8],
];
// about how many an hour from here: the listed rate, less for a low radiant, for moonlight and for the walls
function rate(shower, t, spot, ground) {
  const [, , , zhr, , ra, dec, r] = shower,
    q = above(ra, dec, t, spot),
    s = sun(t),
    dayAlt = above(s.ra, s.dec, t, spot).alt,
    m = moonUp(t, spot),
    bright = m.alt > 0 ? m.lit ** 1.6 * clamp(m.alt / 8 + 0.35, 0, 1) : 0,
    faintest = 6.2 - 2.4 * bright - 3 * clamp((dayAlt + 18) / 12, 0, 1);
  return { alt: q.alt, az: q.az, moon: m, n: q.alt > 0 ? zhr * sin(q.alt) * r ** (faintest - 6.5) * 0.7 : 0 };
}
// the night that ends on the morning of the peak
function peakNight(s, spot, ground) {
  const [, m, d] = s,
    n = night(YEAR, m, d - 1, spot);
  let best = { n: 0 },
    rises = null;
  for (let ms = n.sunset + 36e5; ms < n.sunrise - 18e5; ms += 9e5) {
    const t = moment(ms),
      r = rate(s, t, spot, ground);
    if (r.n > best.n) best = { ...r, ms };
    if (!rises && r.alt > 0 && r.alt > ground(r.az)) rises = ms;
  }
  return { ...n, best, rises };
}
function moonWords(n) {
  if (n.lit < 0.12) return 'Virtually no moonlight.';
  const pct = `The Moon is ${Math.round(n.lit * 100)}% lit`;
  if (n.moonset && n.moonset > n.sunset && n.moonset < n.sunrise) return `${pct} and sets at ${clock(n.moonset)}.`;
  if (n.moonrise && n.moonrise > n.sunset && n.moonrise < n.sunrise) return `${pct} and rises at ${clock(n.moonrise)}.`;
  return n.moonless.length && n.hours > 3 ? 'The Moon stays down for most of the night.' : `${pct} and remains up most of the night.`;
}

async function year() {
  const open = await V.opening('game astro showers');
  if (!open) return;
  const { A, box, data } = open,
    dome = new Dome(data),
    ground = az => dome.ground(az),
    spot = dome.spot;
  const list = H('div', { class: 'shw' }, box),
    nights = SHOWERS.map(s => peakNight(s, spot, ground));
  let k = 5;
  const buttons = SHOWERS.map((s, i) => {
    const b = H('button', { type: 'button', 'aria-pressed': i === k }, list);
    H('span', { class: 'when' }, b, `${MO[s[1]]} ${s[2]}`);
    H('span', { class: 'who' }, b, s[0]);
    const amt = H('span', { class: 'amt' }, b);
    H('i', { style: `width:${Math.max(3, (100 * Math.sqrt(s[3])) / Math.sqrt(150))}%` }, amt);
    H('em', {}, amt, String(s[3]));
    const cv = H('canvas', { width: 44, height: 44, 'aria-label': `Moon ${Math.round(nights[i].lit * 100)}% lit` }, b);
    cv.style.width = cv.style.height = '22px';
    V.moonDisc(cv.getContext('2d'), 22, 22, 20, nights[i].age, nights[i].lit, { marks: false });
    b.addEventListener('click', () => set(i));
    return b;
  });
  // the list starts below the words that stand over it
  function fit() {
    list.style.paddingTop = V.headRoom() + 'px';
  }
  addEventListener('resize', fit);
  A.on(() => removeEventListener('resize', fit));
  A.note(
    'Longer bars indicate more meteors, based on the International Meteor Organization’s peak rate under ideal dark skies in 2027. The small Moon icon shows its illumination at the peak.',
  );
  A.table(
    ['Shower', 'Night of', 'Ideal-sky peak rate', 'Moon lit', 'Radiant clears the walls', 'Estimated peak per hour'],
    SHOWERS.map((s, i) => {
      const n = nights[i],
        [m0, d0] = [new Date(Date.UTC(YEAR, s[1], s[2] - 1)).getUTCMonth(), new Date(Date.UTC(YEAR, s[1], s[2] - 1)).getUTCDate()];
      return [
        s[0],
        `${MO[m0]} ${d0} to ${MO[s[1]]} ${s[2]}`,
        s[3],
        `${Math.round(n.lit * 100)}%`,
        n.rises ? clock(n.rises) : 'never in the dark',
        n.best.n >= 1 ? Math.round(n.best.n) : 'under 1',
      ];
    }),
    'the showers',
  );
  function set(i) {
    k = i;
    const s = SHOWERS[i],
      n = nights[i];
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    const est = n.best.n >= 1.5 ? `About ${Math.round(n.best.n)} per hour from the field around ${clock(n.best.ms)}, by our estimate.` : 'Expect very few from the field.';
    A.read(`${s[0]}: the morning of ${MONTH[s[1]]} ${s[2]}`, `${moonWords(n)} ${est}${s[8] ? ' ' + s[8] : ''}`);
    fit();
  }
  set(k);
}

async function watch() {
  const open = await V.opening('game astro falls turnable');
  if (!open) return;
  const { A, box, data } = open,
    dome = new Dome(data),
    spot = dome.spot,
    ground = az => dome.ground(az);
  let k = 5,
    hour = 27.5,
    g = null,
    last = 0,
    acc = 0,
    running = !calm();
  const list = [];
  const s = () => SHOWERS[k];
  dome.ms = at(YEAR, s()[1], s()[2] - 1, hour);
  const base = dome.draw.bind(dome);
  dome.draw = (x, W, Hh, beat) => {
    base(x, W, Hh, beat);
    paint(x, W, Hh);
  };
  const R = rng(17 + new Date().getSeconds());
  const basis = v => {
    const a = Math.abs(v[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0],
      c = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]],
      n = p => p.map(q => q / Math.hypot(...p)),
      e1 = n(c(a, v));
    return [e1, c(v, e1)];
  };
  const along = (center, e1, e2, th, d) => center.map((c, i) => c * cos(d) + (e1[i] * cos(th) + e2[i] * sin(th)) * sin(d));
  function spawn(now, W, Hh) {
    const rad = vec(s()[5], s()[6]),
      [e1, e2] = basis(rad);
    for (let tries = 0; tries < 12; tries++) {
      const d = 6 + 70 * R() ** 0.7,
        th = 360 * R(),
        start = along(rad, e1, e2, th, d),
        [ra, dec] = radec(start),
        u = above(ra, dec, moment(dome.ms), spot);
      if (u.alt < ground(u.az)) continue;
      const q = dome.project(dome.m, ...start);
      if (!q || q[0] < 0 || q[0] > W || q[1] < 0 || q[1] > Hh) continue;
      const len = 3 + (s()[4] / 70) * 24 * sin(d) * (0.6 + 0.8 * R()),
        bright = R() ** 3;
      list.push({ rad, e1, e2, th, d, len, born: now, life: 0.35 + 0.5 * R(), w: 1 + 2.6 * bright, a: 0.55 + 0.45 * bright });
      return;
    }
  }
  function paint(x, W, Hh) {
    const now = performance.now() / 1000,
      dt = last ? Math.min(0.1, now - last) : 0;
    last = now;
    const est = rate(s(), moment(dome.ms), spot, ground);
    if (running) {
      // one second on the screen is two minutes of the night
      acc += (est.n / 30) * dt;
      while (acc >= 1) (spawn(now, W, Hh), (acc -= 1));
    } else if (!list.length) {
      // a still picture holds about ten minutes of meteors at once
      for (let i = 0; i < Math.min(40, Math.round(est.n / 6)); i++) spawn(now, W, Hh);
      list.forEach(m => (m.still = true));
    }
    const rq = dome.onSky(s()[5], s()[6]);
    if (rq) {
      x.strokeStyle = 'rgba(255,211,77,.8)';
      x.setLineDash([3, 5]);
      x.lineWidth = 1.6;
      x.beginPath();
      x.arc(rq[0], rq[1], 20, 0, 7);
      x.stroke();
      x.setLineDash([]);
      const u = above(s()[5], s()[6], moment(dome.ms), spot);
      say(x, u.alt > ground(u.az) ? 'radiant' : 'radiant, behind the rim', rq[0] + 26, rq[1] + 5, { s: 15, c: GOLD });
    }
    for (let i = list.length - 1; i >= 0; i--) {
      const m = list[i],
        t = m.still ? 0.8 : (now - m.born) / m.life;
      if (t > 1.6) {
        list.splice(i, 1);
        continue;
      }
      const head = clamp(t, 0, 1),
        tail = clamp(t - 0.55, 0, 1),
        pt = u => dome.project(dome.m, ...along(m.rad, m.e1, m.e2, m.th, m.d + m.len * u));
      const a = pt(tail),
        b = pt(head);
      if (!a || !b) continue;
      const fade = t < 1 ? 1 : clamp((1.6 - t) / 0.6, 0, 1),
        grad = x.createLinearGradient(a[0], a[1], b[0], b[1]);
      grad.addColorStop(0, 'rgba(180,210,255,0)');
      grad.addColorStop(1, `rgba(240,248,255,${m.a * fade})`);
      x.strokeStyle = grad;
      x.lineWidth = m.w;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(a[0], a[1]);
      x.lineTo(b[0], b[1]);
      x.stroke();
    }
  }
  g = skyIn(box, dome, {});
  Object.assign(dome, { az: 45, alt: 40, fov: 105, names: true, lines: false });
  dome.keep = () => {
    const q = dome.onSky(s()[5], s()[6]);
    return q ? [[q[0] - 22, q[1] - 22, q[0] + 84, q[1] + 22]] : [];
  };
  A.keys(e => {
    if (!g.keys(e)) return false;
    e.preventDefault();
    return true;
  });
  A.select(
    'Shower',
    SHOWERS.map((q, i) => [i, `${q[0]} (${MO[q[1]]} ${q[2]})`]),
    k,
    v => {
      k = +v;
      list.length = 0;
      set(true);
    },
  );
  const pause = A.btn('Pause', b => {
    running = !running;
    list.length = 0;
    b.textContent = running ? 'Pause' : 'Play';
    last = 0;
    g.redraw();
  });
  if (!running) pause.textContent = 'Play';
  A.slider({
    k: 'hour',
    label: 'Hour',
    min: 20,
    max: 29,
    step: 0.25,
    v: hour,
    f: v => clock(at(YEAR, 0, 15, v)),
    on: v => {
      hour = v;
      set(false);
    },
  });
  A.note(
    'While playing, one second equals two minutes of real time. When paused, the view shows roughly ten minutes of meteors at once. Rates are rough estimates based on listed peak rates, radiant elevation, moonlight, and valley walls; actual showers vary from year to year.',
  );
  function set(turnToIt) {
    if (!running) list.length = 0;
    const [name, m, d, , , ra, dec] = s();
    dome.ms = at(YEAR, m, d - 1, hour);
    const t = moment(dome.ms),
      e = rate(s(), t, spot, ground),
      seen = e.alt > ground(e.az),
      light = dome.look().sun.alt > -12,
      mn = moonUp(t, spot);
    A.read(
      `${name}, ${clock(dome.ms)}: ${light ? 'still too light' : e.n >= 1.5 ? `about ${Math.round(e.n)} an hour` : 'very few'}`,
      `Radiant ${e.alt > 0 ? `${Math.round(e.alt)}° up in the ${toward(e.az)}${seen ? '' : ', behind the rim'}` : 'not yet risen'}. ${mn.alt > 0 && mn.lit > 0.12 ? `The ${Math.round(mn.lit * 100)}% lit Moon is up.` : 'No Moon.'}`,
    );
    if (turnToIt && g) g.turn(e.alt > -10 ? (e.az + 360) % 360 : 90, clamp(e.alt + 8, 30, 55), 105);
    if (g) g.redraw();
  }
  set(true);
  g.run();
}

// ---------- the evening planets through the year
const PLANET = { Mercury: '#c9c2b8', Venus: '#fff6d8', Mars: '#ff9a62', Jupiter: '#ffe0ad', Saturn: '#e9cf6f' };
function sunsetOf(day, spot) {
  const [m, d] = dateOf(day);
  let a = at(YEAR, m, d, 15),
    b = at(YEAR, m, d, 22);
  for (let k = 0; k < 24; k++) {
    const mid = (a + b) / 2,
      t = moment(mid),
      s = sun(t);
    above(s.ra, s.dec, t, spot).alt > -0.833 ? (a = mid) : (b = mid);
  }
  return a;
}
async function planets() {
  const open = await V.opening('game astro wander');
  if (!open) return;
  const { A, box, data } = open,
    dome = new Dome(data),
    spot = dome.spot,
    days = [];
  for (let day = 1; day <= 365; day++) {
    const ms = sunsetOf(day, spot) + 36e5,
      t = moment(ms);
    days.push({
      day,
      ms,
      list: PLANETS.map(name => {
        const p = planet(name, t),
          u = above(p.ra, p.dec, t, spot);
        return { name, ...u, mag: p.mag, clear: u.alt > dome.ground(u.az) };
      }),
    });
  }
  const today = new Date();
  let day = dayNumber(today.getMonth(), Math.min(28, today.getDate())),
    g = null;
  const left = 40,
    bottom = W => (W < 520 ? 66 : 50); // on a phone the button for the table sits under the months
  const xOf = (W, d) => left + ((d - 1) / 364) * (W - left - 14);
  function draw(x, W, Hh) {
    x.fillStyle = '#0b1424';
    x.fillRect(0, 0, W, Hh);
    const top = V.headRoom() + 26,
      base = Hh - bottom(W),
      yOf = alt => base - (clamp(alt, 0, 80) / 80) * (base - top);
    x.strokeStyle = 'rgba(160,184,210,.22)';
    [0, 20, 40, 60, 80].forEach(a => {
      x.beginPath();
      x.moveTo(left, yOf(a));
      x.lineTo(W - 14, yOf(a));
      x.stroke();
      say(x, `${a}°`, left - 6, yOf(a) + 4, { s: 13.5, a: 'right', c: MUT });
    });
    for (let m = 0; m < 12; m++) {
      const d = dayNumber(m, 1),
        px = xOf(W, d);
      x.strokeStyle = 'rgba(160,184,210,.14)';
      x.beginPath();
      x.moveTo(px, top);
      x.lineTo(px, base);
      x.stroke();
      say(x, W < 620 ? MO[m][0] : MO[m], px + (W - left - 14) / 24, base + 17, { s: 14, a: 'center', c: MUT });
    }
    days.forEach(q => {
      if (q.day % (W < 620 ? 4 : 2) && q.day !== day) return;
      q.list.forEach(p => {
        if (p.alt <= 0.5) return;
        const px = xOf(W, q.day),
          py = yOf(p.alt),
          r = p.name === 'Mercury' ? 1.6 : p.name === 'Venus' || p.name === 'Jupiter' ? 3.2 : 2.5;
        x.globalAlpha = p.clear ? 1 : 0.55;
        if (p.clear) dot(x, px, py, r, hex(PLANET[p.name]));
        else {
          x.strokeStyle = PLANET[p.name];
          x.lineWidth = 1;
          x.beginPath();
          x.arc(px, py, r, 0, 7);
          x.stroke();
        }
        x.globalAlpha = 1;
      });
    });
    // the chosen evening
    const px = xOf(W, day);
    x.strokeStyle = GOLD;
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(px, top - 6);
    x.lineTo(px, base);
    x.stroke();
    const taken = [];
    days[day - 1].list
      .filter(p => p.alt > 0.5)
      .sort((a, b) => b.alt - a.alt)
      .forEach(p => {
        let y = yOf(p.alt) - 7;
        while (taken.some(t => Math.abs(t - y) < 16)) y += 16;
        taken.push(y);
        dot(x, px, yOf(p.alt), 4.5, hex(PLANET[p.name]), 3);
        const right = px < W - 110;
        say(x, p.name + (p.clear ? '' : ' (behind a wall)'), px + (right ? 9 : -9), y, { s: 14, c: PLANET[p.name], a: right ? 'left' : 'right' });
      });
    say(x, 'height above a level horizon, one hour after sunset', left, top - 14, { s: 14, c: MUT });
  }
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  g = canvas(box, draw, { tabindex: 0, 'aria-label': 'How high each planet stands one hour after sunset on every evening of the year.' });
  const setDay = A.slider({
    k: 'day',
    label: 'Date',
    min: 1,
    max: 365,
    v: day,
    f: dayName,
    play: 45,
    on: v => {
      day = v;
      tell();
    },
  });
  const pick = e => {
    const [px] = g.pos(e),
      d = Math.round(((px - left) / (g.W - left - 14)) * 364) + 1;
    setDay(clamp(d, 1, 365));
  };
  let down = false;
  g.cv.addEventListener('pointerdown', e => {
    down = true;
    pick(e);
  });
  g.cv.addEventListener('pointermove', e => down && e.buttons && pick(e));
  g.cv.addEventListener('pointerup', () => (down = false));
  A.note('Filled dots clear the valley walls from the Yosemite Valley school ball field; open rings lie behind them. Drag across the chart to choose an evening.');
  function tell() {
    const q = days[day - 1],
      up = q.list.filter(p => p.clear && p.alt > 0),
      hidden = q.list.filter(p => !p.clear && p.alt > 0);
    A.read(
      `${dayName(day)}, ${clock(q.ms)}`,
      (up.length
        ? up.map(p => `${p.name} ${toward(p.az)}, ${Math.round(p.alt)}° up`).join('. ') + '.'
        : 'No planet clear of the walls.') + (hidden.length ? ` Behind the walls: ${hidden.map(p => p.name).join(', ')}.` : ''),
    );
    A.table(
      ['Planet', 'Look toward', 'Height', 'Clear of the walls'],
      q.list.map(p => [p.name, p.alt > 0 ? toward(p.az) : '', p.alt > 0 ? `${Math.round(p.alt)}°` : '', p.alt <= 0 ? 'below the horizon' : p.clear ? 'yes' : 'no']),
      'this evening',
    );
    if (g) g.redraw();
  }
  tell();
}

// ---------- the Moon's month
function newMoons() {
  const out = [];
  let prev = moon(moment(at(YEAR, 0, -30, 12))).age;
  for (let h = -30 * 24; h < 366 * 24; h += 3) {
    const ms = at(YEAR, 0, 1, h),
      a = moon(moment(ms)).age;
    if (prev > 300 && a < 60) out.push(ms);
    prev = a;
  }
  return out.filter(ms => new Date(ms).getUTCFullYear() === YEAR);
}
async function month() {
  const open = await V.opening('game astro lunar');
  if (!open) return;
  const { A, box, data } = open,
    dome = new Dome(data),
    spot = dome.spot,
    news = newMoons(),
    local = ms => {
      const d = new Date(ms - hoursBehind(ms) * 36e5);
      return [d.getUTCMonth(), d.getUTCDate()];
    },
    cache = {};
  const now = Date.now();
  let which = Math.max(0, news.findIndex((ms, i) => now < (news[i + 1] || Infinity))),
    day = 4,
    g = null;
  if (now < news[0]) which = 0;
  // the night that begins on the evening so many days after new Moon
  const nightOf = (i, d) => {
    const key = i + ':' + d;
    if (cache[key]) return cache[key];
    const [m, dd] = local(news[i]),
      n = night(YEAR, m, dd + d, spot),
      evening = at(YEAR, m, dd + d, 21),
      mm = moon(moment(evening));
    // when the Moon stands over the walls between sunset and sunrise
    const spans = [];
    let from = null;
    for (let ms = n.sunset; ms <= n.sunrise; ms += 6e5) {
      const t = moment(ms),
        u = moonUp(t, spot),
        up = u.alt > dome.ground(u.az);
      if (up && from === null) from = ms;
      if (!up && from !== null) (spans.push([from, ms]), (from = null));
    }
    if (from !== null) spans.push([from, n.sunrise]);
    const date = new Date(Date.UTC(YEAR, m, dd + d));
    return (cache[key] = { ...n, spans, age: mm.age, lit: mm.lit, date: [date.getUTCMonth(), date.getUTCDate()] });
  };
  function draw(x, W, Hh) {
    x.fillStyle = '#0b1424';
    x.fillRect(0, 0, W, Hh);
    const R2 = rng(13);
    for (let i = 0; i < 80; i++) dot(x, R2() * W, R2() * Hh, 0.3 + R2() * 0.7, [140, 155, 180]);
    const top = V.headRoom(),
      n = nightOf(which, day),
      stripH = 58,
      barY = Hh - stripH - 74,
      r = Math.max(40, Math.min(W * 0.26, (barY - top - 40) / 2)),
      cy = top + 10 + r;
    V.moonDisc(x, W / 2, cy, r, n.age, n.lit);
    say(x, `${Math.round(n.lit * 100)}% lit`, W / 2 + r + 14, cy + 5, { s: 15, c: MUT });
    // the night, from sunset to sunrise, with the Moon over the walls marked
    const x0 = 24,
      x1 = W - 24,
      px = ms => x0 + ((ms - n.sunset) / (n.sunrise - n.sunset)) * (x1 - x0),
      grad = x.createLinearGradient(x0, 0, x1, 0),
      stop = ms => clamp((ms - n.sunset) / (n.sunrise - n.sunset), 0, 1);
    grad.addColorStop(0, '#6f86a8');
    grad.addColorStop(stop(n.dark), '#101a30');
    grad.addColorStop(stop(n.dawn), '#101a30');
    grad.addColorStop(1, '#6f86a8');
    x.fillStyle = grad;
    x.fillRect(x0, barY, x1 - x0, 22);
    x.fillStyle = 'rgba(244,239,220,.85)';
    n.spans.forEach(([a, b]) => x.fillRect(px(a), barY + 7, Math.max(2, px(b) - px(a)), 8));
    say(x, `sunset ${clock(n.sunset)}`, x0, barY + 40, { s: 14, c: MUT });
    say(x, `sunrise ${clock(n.sunrise)}`, x1, barY + 40, { s: 14, c: MUT, a: 'right' });
    say(x, 'the night: the pale line is the Moon over the walls', W / 2, barY - 8, { s: 14, a: 'center', c: MUT });
    // the month as a row of little Moons
    const step = (W - 20) / 30,
      y = Hh - stripH / 2;
    for (let d = 0; d < 30; d++) {
      const q = 10 + step * (d + 0.5),
        a = (d / 29.53) * 360;
      V.moonDisc(x, q, y, Math.min(step * 0.4, 11), a, (1 - cos(a)) / 2, { marks: false });
      if (d === day) {
        x.strokeStyle = GOLD;
        x.lineWidth = 2;
        x.beginPath();
        x.arc(q, y, Math.min(step * 0.4, 11) + 4, 0, 7);
        x.stroke();
      }
    }
    say(x, 'new', 10, Hh - 6, { s: 13.5, c: MUT });
    say(x, 'full', 10 + step * 15, Hh - 6, { s: 13.5, c: MUT, a: 'center' });
    say(x, 'new', W - 10, Hh - 6, { s: 13.5, c: MUT, a: 'right' });
  }
  g = canvas(box, draw, { 'aria-label': 'The shape of the Moon through one month, and when it is up over the walls each night.' });
  A.select(
    'Month of new Moon',
    news.map((ms, i) => {
      const [m, d] = local(ms);
      return [i, `${MONTH[m]} ${d}`];
    }),
    which,
    v => {
      which = +v;
      tell();
    },
  );
  A.slider({
    k: 'day',
    label: 'Days after new Moon',
    min: 0,
    max: 29,
    v: day,
    play: 400,
    f: v => `${v}`,
    on: v => {
      day = v;
      tell();
    },
  });
  A.note('Lunar maria (dark plains) are illustrated by eye. Times are calculated for the Yosemite Valley school ball field in 2027.');
  function tell() {
    const n = nightOf(which, day),
      [m, d] = n.date,
      a = n.age,
      name =
        a < 8 || a > 352
          ? 'New Moon'
          : a < 80
            ? 'Growing crescent'
            : a < 100
              ? 'First quarter'
              : a < 170
                ? 'Growing, more than half'
                : a < 190
                  ? 'Full Moon'
                  : a < 260
                    ? 'Shrinking, more than half'
                    : a < 280
                      ? 'Last quarter'
                      : 'Shrinking crescent';
    const hours = n.spans.reduce((s, [p, q]) => s + (q - p), 0) / 36e5,
      dark = n.hours;
    A.read(
      `${MONTH[m]} ${d}: ${name.toLowerCase()}`,
      (hours < 0.2
        ? 'No Moon above the valley walls tonight. '
        : `The Moon is above the walls ${n.spans.map(([p, q]) => `${clock(p)} to ${clock(q)}`).join(' and ')}. `) +
        (dark > 3 ? 'A good night for the Milky Way.' : dark > 1 ? 'Some truly dark hours.' : 'A bright night for viewing the Moon.'),
    );
    if (g) g.redraw();
  }
  tell();
}

export const EVENT_SCENES = {
  ax_year: year,
  ax_shower: watch,
  ax_planets: planets,
  ax_moon: month,
};
