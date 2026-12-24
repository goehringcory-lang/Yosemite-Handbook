// The night sky page: a sky to look around in, and a tour of what to find in each season.
import { H, fmt } from '../chart.js';
import { env, alive, canvas, calm, clamp, headRoom, MO, MONTH } from '../kit.js';
import { EVENTS } from '../history/events.js';
import { Dome, CLOUDS, sky } from './dome.js';
import { above, at, clock, moment, phase, sun, PLANETS } from './ephemeris.js';
import { TOUR } from './tour.js';
import { redLight, redIsOn } from './red.js';
import { darkness } from './darkness.js';
import { wish } from './wish.js';
import { walk } from './walk.js';
import { oldLight } from './oldlight.js';

const COMPASS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
export const toward = az => COMPASS[Math.round((((az % 360) + 360) % 360) / 45) % 8];
// the year on this computer, as long as the orbits are good for it
export const YEAR = clamp(new Date().getFullYear(), 2026, 2049);
export const dayOfYear = (month, day) => Math.round((Date.UTC(YEAR, month, day) - Date.UTC(YEAR, 0, 1)) / 864e5) + 1;
export const dateOf = n => {
  const d = new Date(Date.UTC(YEAR, 0, n));
  return [d.getUTCMonth(), d.getUTCDate()];
};
export const dayName = n => {
  const [m, d] = dateOf(n);
  return `${MONTH[m]} ${d}`;
};

// how old light is, in words
export function lightLeft(far) {
  if (far >= 2e6) return 'This light is about 2.5 million years old. It left when the ice ages began.';
  if (far >= 9000) return `The light that you see left about ${fmt(Math.round(far / 1000) * 1000)} years ago.`;
  if (far >= 700) return `The light that you see left about ${fmt(Math.round(far / 100) * 100)} years ago.`;
  const year = Math.round(YEAR - far);
  if (far > 260) return `The light that you see left around ${Math.round(year / 10) * 10}.`;
  const near = EVENTS.filter(e => e.y > 1700 && Math.abs(e.y - year) < 1.6).sort(
    (a, b) => Math.abs(a.y - year) - Math.abs(b.y - year),
  )[0];
  return (
    `The light that you see left about ${year}.` + (near ? ` Near that time, in ${Math.floor(near.y)}: ${near.t}.` : '')
  );
}

// a sky that fills its host and can be turned with a finger, a mouse or the arrow keys
export function skyIn(host, dome, { moved = () => {}, picked = () => {} } = {}) {
  const g = canvas(host, (x, W, Hh, beat) => dome.draw(x, W, Hh, calm() ? 0 : beat), {
    'aria-label': 'The sky over the skyline. Drag it to look around.',
    tabindex: 0,
  });
  let from = null,
    far = 0;
  const fingers = new Map(),
    zoom = f => {
      dome.fov = clamp(dome.fov * f, 22, 130);
      g.redraw();
    };
  g.cv.addEventListener('pointerdown', e => {
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    from = [e.clientX, e.clientY, dome.az, dome.alt];
    far = 0;
    g.cv.setPointerCapture(e.pointerId);
  });
  g.cv.addEventListener('pointermove', e => {
    if (!fingers.has(e.pointerId)) return;
    if (fingers.size === 2) {
      const span = () => {
        const [a, b] = [...fingers.values()];
        return Math.hypot(a[0] - b[0], a[1] - b[1]);
      };
      const was = span();
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      far = 99;
      zoom(was / Math.max(20, span()));
      return;
    }
    const dx = e.clientX - from[0],
      dy = e.clientY - from[1],
      turn = dome.fov / g.W;
    far = Math.max(far, Math.hypot(dx, dy));
    if (far < 4) return;
    dome.az = (from[2] - (dx * turn) / Math.max(0.35, Math.cos((dome.alt * Math.PI) / 180)) + 720) % 360;
    dome.alt = clamp(from[3] + dy * turn, 2, 88);
    g.redraw();
    moved();
  });
  const up = e => {
    const one = fingers.size === 1;
    fingers.delete(e.pointerId);
    if (one && far < 5 && e.type === 'pointerup') picked(dome.pick(...g.pos(e), e.pointerType === 'mouse' ? 18 : 28));
  };
  g.cv.addEventListener('pointerup', up);
  g.cv.addEventListener('pointercancel', up);
  g.cv.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      zoom(Math.exp(clamp(e.deltaY, -60, 60) * 0.0032));
    },
    { passive: false },
  );
  // turn slowly to a direction
  let raf = 0;
  g.turn = (az, alt, fov = dome.fov) => {
    cancelAnimationFrame(raf);
    const a0 = dome.az,
      b0 = dome.alt,
      f0 = dome.fov,
      da = ((az - a0 + 540) % 360) - 180,
      t0 = performance.now(),
      goTo = clamp(alt, 4, 84),
      long = calm() ? 1 : 1100,
      step = now => {
        const u = clamp((now - t0) / long, 0, 1),
          e = u * u * (3 - 2 * u);
        dome.az = (a0 + da * e + 360) % 360;
        dome.alt = b0 + (goTo - b0) * e;
        dome.fov = f0 + (fov - f0) * e;
        g.redraw();
        moved();
        if (u < 1) raf = requestAnimationFrame(step);
      };
    if (calm()) step(t0 + 2);
    else raf = requestAnimationFrame(step);
  };
  g.keys = e => {
    const move = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key];
    if (move) {
      dome.az = (dome.az + move[0] + 360) % 360;
      dome.alt = clamp(dome.alt + move[1], 2, 88);
      moved();
    } else if (e.key === '+' || e.key === '=') return (zoom(0.85), true);
    else if (e.key === '-') return (zoom(1.18), true);
    else return false;
    g.redraw();
    return true;
  };
  env.A.on(() => cancelAnimationFrame(raf));
  return g;
}

// ---------- the sky on any night
// things to turn to: name, constellations to light up, right ascension, declination, width of the view,
// size of the ring (0 for whole constellations)
const FIND = [
  ['North Star', ['UMi'], 37.95, 89.26, 75, 17],
  ['Big Dipper', ['dipper'], 180, 56, 75, 0],
  ['Cassiopeia', ['Cas'], 14, 60, 70, 0],
  ['Summer Triangle', ['triangle'], 297, 30, 85, 0],
  ['Scorpius', ['Sco'], 252, -30, 75, 0],
  ['Center of the Milky Way', ['teapot'], 266.42, -29.01, 75, 17],
  ['Orion', ['Ori'], 84, 1, 70, 0],
  ['Andromeda Galaxy', ['And', 'Peg', 'Cas'], 10.68, 41.27, 70, 17],
  ['Pleiades', ['Tau'], 56.75, 24.12, 60, 17],
];
async function live() {
  const { A } = env,
    here = alive();
  const today = new Date();
  let day = dayOfYear(today.getMonth(), Math.min(today.getDate(), 28 + (today.getMonth() === 1 ? 0 : 2))),
    hour = 21,
    what = null, // the star that was tapped
    away = null; // [headline, words] about something that is not up now
  // another picture asked for a night of its own
  if (wish.day) {
    day = dayOfYear(wish.month, wish.day);
    hour = wish.hour;
    wish.day = 0;
  }
  let g, dome, box;
  A.pane(host => (box = host), 'game nightsky');
  const data = await sky();
  if (!here()) return;
  dome = new Dome(data);
  // toward Half Dome, with much sky
  Object.assign(dome, { az: 108, alt: 35, fov: 108 });
  g = skyIn(box, dome, {
    moved: say,
    picked: w => {
      away = null;
      what = w;
      dome.ring = w ? [w.ra, w.dec, '', w.kind === 'moon' ? 22 : 15] : null;
      g.redraw();
      say();
    },
  });
  A.keys(e => {
    if (!g.keys(e)) return false;
    e.preventDefault();
    return true;
  });
  const set = () => {
    away = null;
    const [m, d] = dateOf(day);
    dome.ms = at(YEAR, m, d, hour);
    // the things that move through the stars take the ring along
    if (what && (what.kind === 'moon' || what.kind === 'planet')) {
      const n = dome.look(),
        now = what.kind === 'moon' ? n.moon : n.planets.find(p => p.name === what.name);
      what = { ...what, ...now };
      dome.ring = [now.ra, now.dec, '', what.kind === 'moon' ? 22 : 15];
    }
    g.redraw();
    say();
    list();
  };
  const stand = A.select(
    'Stand in',
    Object.entries(data.spots).map(([k, s]) => [k, s.name]),
    'school',
    k => {
      dome.spot = data.spots[k];
      set();
    },
  );
  const find = A.select(
    'Find',
    [['', 'Choose…'], ...FIND.map(f => [f[0], f[0]]), ...PLANETS.map(p => [p, p]), ['Moon', 'Moon']],
    '',
    name => {
      const n = dome.look(),
        f = FIND.find(q => q[0] === name),
        p = n.planets.find(q => q.name === name),
        body = name === 'Moon' ? n.moon : p,
        [ra, dec, fov] = f ? f.slice(2) : body ? [body.ra, body.dec, 70] : [];
      find.value = '';
      if (ra === undefined) return;
      const u = above(ra, dec, n.t, dome.spot);
      if (u.alt < dome.ground(u.az)) {
        away = [`${name} is not up now`, whenUp(ra, dec, body && name)];
        say();
        return;
      }
      away = null;
      dome.lit = f ? f[1] : [];
      dome.ring = [ra, dec, name, f ? f[5] : name === 'Moon' ? 22 : 17];
      what = body ? { kind: name === 'Moon' ? 'moon' : 'planet', ...body } : null;
      say();
      // it comes to the middle of what the headline leaves free
      const degree = (g.W / 4 / Math.tan((fov * Math.PI) / 720)) * (Math.PI / 180);
      g.turn(u.az, Math.max(u.alt - 6 + headRoom() / 2 / degree, 12), fov);
    },
  );
  // a summer evening from the ball field: the Dipper on its way down into the Falls
  A.btn('Dipper at the Falls', () => {
    stand.value = 'school';
    dome.spot = data.spots.school;
    away = what = null;
    dome.lit = ['dipper'];
    dome.ring = null;
    setDay(dayOfYear(6, 15));
    setHour(21 + 2 / 3);
    g.turn(322, 41, 82);
    say();
  });
  A.btn('Lines and names', b => {
    dome.lines = dome.names = !dome.names;
    b.setAttribute('aria-pressed', dome.names);
    g.redraw();
  }).setAttribute('aria-pressed', true);
  A.btn('Star trails', b => {
    dome.trail = dome.trail ? 0 : 3;
    b.setAttribute('aria-pressed', !!dome.trail);
    g.redraw();
  }).setAttribute('aria-pressed', false);
  const red = A.btn('Red light', () => redLight(!redIsOn())),
    redNow = () => red.setAttribute('aria-pressed', redIsOn());
  redNow();
  addEventListener('yg-red', redNow);
  A.on(() => removeEventListener('yg-red', redNow));
  const setHour = A.slider({
    k: 'hour',
    label: 'Hour',
    min: 16,
    max: 32,
    step: 1 / 12,
    v: hour,
    play: 90,
    f: v => clock(at(YEAR, 0, 15, v)),
    on: v => {
      hour = v;
      set();
    },
  });
  const setDay = A.slider({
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
    'Drag the sky to look around, and tap a star. The skylines come from elevation data, without trees. Stars: Hipparcos catalog. The Moon is drawn larger than it is.',
  );
  set();
  if (!calm()) g.run();

  // when something can be seen: later in this night, or on the evenings of which month
  function whenUp(ra, dec, moving) {
    const [m, d] = dateOf(day),
      seen = (ms, at) => {
        const t = moment(ms),
          q = sun(t),
          u = above(...(at || [ra, dec]), t, dome.spot);
        return above(q.ra, q.dec, t, dome.spot).alt < -9 && u.alt > dome.ground(u.az) + 1 ? u.alt : 0;
      };
    for (let h = hour; h <= 32; h += 0.25)
      if (seen(at(YEAR, m, d, h))) return `On this night it rises at about ${clock(at(YEAR, m, d, h))}.`;
    if (moving) return 'It cannot be seen in this night. Try another date.';
    let best = [0, 0];
    for (let k = 1; k <= 365; k += 5) {
      const [a, b] = dateOf(k),
        high = seen(at(YEAR, a, b, 22));
      if (high > best[0]) best = [high, k];
    }
    return best[1]
      ? `It stands highest on evenings around ${dayName(best[1])}.`
      : 'It never comes over this skyline. Try another place.';
  }
  // what stands above the picture
  function say() {
    if (away) return A.read(...away);
    const n = dome.look();
    if (what) {
      if (what.kind === 'star')
        A.read(
          what.name,
          `${what.far < 100 ? Math.round(what.far) : fmt(Math.round(what.far / 10) * 10)} light-years away. ${lightLeft(what.far)}`,
        );
      else if (what.kind === 'cloud') A.read(what.name, `${what.text} ${lightLeft(what.far)}`);
      else if (what.kind === 'moon')
        A.read(
          `The Moon: ${phase(what.age).toLowerCase()}`,
          `${Math.round(what.lit * 100)}% of it is lit. It is ${fmt(Math.round((what.dist * 0.621371) / 1000) * 1000)} miles away. Its light needs 1.3 seconds.`,
        );
      else
        A.read(
          what.name,
          `A planet. It shines with sunlight that it throws back. That light needs ${Math.round(what.far * 8.317)} minutes from there to here.`,
        );
      return;
    }
    const s = n.sun.alt,
      moonUp = n.moon.alt > dome.ground(n.moon.az) && n.moon.lit > 0.2,
      light =
        s > -0.8
          ? 'The Sun is up.'
          : s > -6
            ? 'Bright twilight. Only planets and the brightest stars show.'
            : s > -12
              ? 'Twilight. The bright stars are out.'
              : s > -18
                ? 'Almost dark.'
                : moonUp
                  ? 'The Moon is up and hides the faint stars.'
                  : 'Truly dark.';
    A.read(`${clock(dome.ms)}, looking ${toward(dome.az)}`, light);
  }
  // the same as a table: what is up, where and how high
  function list() {
    const n = dome.look(),
      rows = [],
      add = (name, ra, dec, kind, far) => {
        const u = above(ra, dec, n.t, dome.spot);
        if (u.alt > dome.ground(u.az)) rows.push([name, kind, toward(u.az), Math.round(u.alt) + '°', far]);
      };
    add('Moon', n.moon.ra, n.moon.dec, 'Moon', '1.3 light-seconds');
    n.planets.forEach(
      p => p.mag < n.faintest && add(p.name, p.ra, p.dec, 'Planet', `${Math.round(p.far * 8.317)} light-minutes`),
    );
    const { spin, mag, names } = data,
      deg = 180 / Math.PI;
    for (let i = 0; i < mag.length && mag[i] < Math.min(2.1, n.faintest); i++)
      if (names[i])
        add(
          names[i][0],
          Math.atan2(spin[i * 3 + 1], spin[i * 3]) * deg,
          Math.asin(spin[i * 3 + 2]) * deg,
          'Star',
          `${fmt(Math.round(names[i][1]))} light-years`,
        );
    if (n.dark > 0.3)
      CLOUDS.forEach(c =>
        add(c[0], c[1], c[2], c[3] > 1e6 ? 'Galaxy' : 'Cluster or cloud', `${fmt(c[3])} light-years`),
      );
    A.table(['Name', 'What it is', 'Look toward', 'Height', 'How far'], rows, 'what is up now');
  }
}

// ---------- a tour: what to find in each season
async function tour() {
  const { A } = env;
  let v, words, g;
  let i = 0;
  A.pane(host => {
    v = H('div', { class: 'v skyv' }, host);
    words = H('div', { class: 't al-t' }, host);
  }, 'duo story');
  const data = await sky();
  if (!v.isConnected) return;
  const dome = new Dome(data);
  dome.names = false;
  dome.marks = false;
  g = skyIn(v, dome);
  const seasons = [...new Set(TOUR.map(s => s.season))],
    seg = A.seg(
      seasons.map(s => [s, s]),
      TOUR[0].season,
      s => set(TOUR.findIndex(q => q.season === s)),
    ),
    back = A.btn('Back', () => set(i - 1)),
    on = A.btn('Next', () => set(i + 1), true),
    say = H('span', { class: 'al-n', 'aria-live': 'polite' });
  on.after(say);
  A.note(
    'Seen from Yosemite Valley or from Glacier Point, on an evening in the middle of each season. Drag the sky to look around.',
  );
  A.keys(e => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by || !TOUR[i + by]) return false;
    e.preventDefault();
    set(i + by);
    return true;
  });
  function set(k) {
    if (!TOUR[k]) return;
    i = k;
    const s = TOUR[i],
      [month, day, hour] = s.when;
    dome.spot = data.spots[s.spot || 'school'];
    dome.ms = at(YEAR, month, day, hour);
    dome.lit = s.figures;
    dome.show = s.show || [];
    dome.ring = [...s.at, s.t, s.ring ?? 17];
    const u = above(...s.at, moment(dome.ms), dome.spot);
    g.turn(u.az + (s.shift || 0), Math.max(16, u.alt - 7), s.wide || 72);
    words.textContent = '';
    words.scrollTop = 0;
    H('p', { class: 'al-when' }, words, `${MO[month]} ${day}, ${clock(dome.ms)}, looking ${toward(u.az)}`);
    H('h3', {}, words, s.t);
    H('p', {}, words, s.find);
    H('p', {}, words, s.p);
    if (s.far) {
      const b = H('p', { class: 'skyfar' }, words);
      H('strong', {}, b, s.far >= 1e6 ? `${s.far / 1e6} million` : fmt(s.far));
      H('span', {}, b, `light-years away. ${lightLeft(s.far)}`);
    }
    say.textContent = `${i + 1} of ${TOUR.length}`;
    back.disabled = !i;
    on.disabled = i === TOUR.length - 1;
    [...seg.children].forEach((b, j) => b.setAttribute('aria-pressed', seasons[j] === s.season));
  }
  set(0);
}

export const NIGHT_SCENES = { sky_live: live, sky_tour: tour, sky_dark: darkness, sky_walk: walk, sky_light: oldLight };
