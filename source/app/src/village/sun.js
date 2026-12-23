// Why the village moved: the Sun's way along the cliffs, seen from the Old Village and from today's village.
// The skylines come from the elevation data of the United States Geological Survey (see scripts/village/skyline.py).
import { S, frame, hoverX, path } from '../chart.js';
import { LZ } from '../data.js';
import { env, canvas, clamp, css, dark, disc, rng, words, MO, MONTH } from '../kit.js';
import { above, at, clock, moment, sun } from '../night/ephemeris.js';
import { COLORS } from './ground.js';

const PLACES = [
    ['old', 'Old Village', { lat: 37.7422, lon: -119.5908 }],
    ['new', 'Today’s village', { lat: 37.7484, lon: -119.5872 }],
  ],
  YEAR = 2026,
  STEP = 2 * 6e4, // the Sun every two minutes
  FROM = 58, // directions in the picture, in degrees from north
  TO = 302,
  HIGH = 82, // the top of the picture, in degrees above the horizon
  GOLD = '#f0ad17';

// sky at the top, sky at the bottom, rock at the top, rock at the bottom, meadow, forest: in the sun and in the shade
const COLOR = {
  day: [
    ['#a6d3e8', '#eaf3ea', '#b4ada0', '#8d897e', '#a9c07b', '#55774f'],
    ['#93b1c4', '#c3d0d3', '#87908f', '#69736f', '#6f8a68', '#3f5a48'],
  ],
  night: [
    ['#24536b', '#4b7f8d', '#6f7a72', '#4d5852', '#5c7a4b', '#33553f'],
    ['#142a38', '#24404c', '#3d4a4a', '#28332f', '#2a3a2b', '#1d2f27'],
  ],
};

const dateOf = n => new Date(Date.UTC(YEAR, 0, n)),
  dayName = n => `${MONTH[dateOf(n).getUTCMonth()]} ${dateOf(n).getUTCDate()}`,
  WINTER = 355; // December 21
const skyline = (line, az) => {
  const i = Math.floor(az);
  return line[i] + (line[(i + 1) % 360] - line[i]) * (az - i);
};
export const long = h => {
  const all = Math.round((h * 60) / 5) * 5;
  return `${Math.floor(all / 60)} h ${String(all % 60).padStart(2, '0')} min`;
};

// one day in one place: { points: [[time, direction, height, out?], ...], hours, from, to }
function day(n, [key, , spot]) {
  const line = LZ('village').sky[key],
    d = dateOf(n),
    points = [];
  for (let ms = at(YEAR, d.getUTCMonth(), d.getUTCDate(), 4), i = 0; i < 520; i++, ms += STEP) {
    const t = moment(ms),
      s = sun(t),
      { alt, az } = above(s.ra, s.dec, t, spot);
    if (alt > -0.5) points.push([ms, az, alt, alt > skyline(line, az)]);
  }
  const lit = points.filter(p => p[3]);
  return { points, hours: (lit.length * STEP) / 36e5, from: lit.length && lit[0][0], to: lit.length && lit.at(-1)[0] };
}

export function sunlight() {
  const { A } = env,
    random = rng(41),
    trees = Array.from({ length: 90 }, (_, i) => [(i + random()) / 90, 2.2 + 3.4 * random()]);
  let n = WINTER,
    hour = 12,
    days = [],
    g;
  const now = () => at(YEAR, dateOf(n).getUTCMonth(), dateOf(n).getUTCDate(), hour);

  // ---------- one sky: the skyline, the Sun's way and a few houses at the bottom
  // box: left, top, width and height of the sky itself
  function sky(x, [left, top, W, h], place, data) {
    const [key, , spot] = place,
      line = LZ('village').sky[key],
      night = dark(),
      ground = top + h - 15,
      X = az => left + ((az - FROM) / (TO - FROM)) * W,
      Y = alt => ground - (alt / HIGH) * (h - 22),
      t = moment(now()),
      s = sun(t),
      here = above(s.ra, s.dec, t, spot),
      out = here.alt > skyline(line, here.az),
      colors = COLOR[night ? 'night' : 'day'][out ? 0 : 1],
      ink = night ? '#eef4f1' : '#1b2c2f',
      halo = night ? 'rgba(18,30,34,.72)' : 'rgba(255,255,255,.72)';
    x.save();
    x.beginPath();
    x.rect(left, top, W, h);
    x.clip();
    const air = x.createLinearGradient(0, top, 0, ground);
    air.addColorStop(0, colors[0]);
    air.addColorStop(1, colors[1]);
    x.fillStyle = air;
    x.fillRect(left, top, W, h);
    const way = (points, color, width, dash = []) => {
      x.strokeStyle = color;
      x.lineWidth = width;
      x.setLineDash(dash);
      x.beginPath();
      points.forEach((p, i) => (i ? x.lineTo(X(p[1]), Y(p[2])) : x.moveTo(X(p[1]), Y(p[2]))));
      x.stroke();
      x.setLineDash([]);
    };
    // the light of the Sun stands in the sky, behind the rock
    const [sunX, sunY] = [X(here.az), Y(here.alt)];
    if (out) {
      const glow = x.createRadialGradient(sunX, sunY, 4, sunX, sunY, 90);
      glow.addColorStop(0, 'rgba(255,226,130,.95)');
      glow.addColorStop(1, 'rgba(255,226,130,0)');
      x.fillStyle = glow;
      x.fillRect(sunX - 90, sunY - 90, 180, 180);
    }
    const rock = x.createLinearGradient(0, Y(55), 0, ground);
    rock.addColorStop(0, colors[2]);
    rock.addColorStop(1, colors[3]);
    x.fillStyle = rock;
    x.beginPath();
    x.moveTo(left, ground + 20);
    for (let az = FROM; az <= TO; az++) x.lineTo(X(az), Y(line[az % 360]));
    x.lineTo(left + W, ground + 20);
    x.fill();
    // names of rocks and hours: each finds a free place or stays away
    const taken = [[sunX - 15, sunY - 15, sunX + 15, sunY + 15]],
      name = (text, a, places) => {
        x.font = "600 15px 'Source Sans 3',sans-serif";
        const w = x.measureText(text).width / 2 + 4;
        for (const b of places) {
          const q = [a - w, b - 14, a + w, b + 5];
          if (
            q[0] < left ||
            q[2] > left + W ||
            taken.some(o => q[0] < o[2] && q[2] > o[0] && q[1] < o[3] && q[3] > o[1])
          )
            continue;
          taken.push(q);
          words(x, text, a, b, { s: 15, a: 'center', c: ink, halo });
          return;
        }
      };
    // the Sun's way: gold where it shines on the village, dotted where the cliff is in front of it
    way(data.points, night ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.85)', 2, [2, 6]);
    const lit = [];
    data.points.forEach((p, i) => {
      if (!p[3]) return;
      if (!i || !data.points[i - 1][3]) lit.push([]);
      lit.at(-1).push(p);
    });
    x.lineCap = 'round';
    lit.forEach(part => way(part, GOLD, 6));
    data.points.forEach(p => {
      if (Math.round(p[0] / 6e4) % 60) return;
      disc(x, X(p[1]), Y(p[2]), 3.4, '#fff');
      const text = clock(p[0]).replace(':00', '').replace('12 p.m.', 'noon');
      if (['9 a.m.', 'noon', '3 p.m.'].includes(text)) name(text, X(p[1]), [Y(p[2]) + 21, Y(p[2]) - 11]);
    });
    if (W > 560)
      LZ('village').rocks[key].forEach(([rockName, az]) => {
        const b = Y(skyline(line, az)) - 9;
        name(rockName, X(az), [b, b - 19, b - 38]);
      });
    // the forest and the village
    x.fillStyle = colors[4];
    x.fillRect(left, ground, W, 20);
    x.fillStyle = colors[5];
    trees.forEach(([u, tall]) => {
      const a = left + u * W,
        size = (tall / HIGH) * h;
      if (Math.abs(u - 0.5) * W < 66) return;
      x.beginPath();
      x.moveTo(a - size * 0.36, ground + 3);
      x.lineTo(a, ground + 3 - size);
      x.lineTo(a + size * 0.36, ground + 3);
      x.fill();
    });
    [-52, -28, -6, 20, 44].forEach((shift, i) => {
      const a = left + W / 2 + shift,
        tall = i === 3 ? 13 : 9,
        b = ground + 4;
      x.fillStyle = key === 'old' ? (out ? '#b4632f' : '#6b3f26') : out ? '#1b8c95' : '#17555c';
      x.fillRect(a, b - tall, 18, tall);
      x.fillStyle = out ? '#5a4030' : '#33261f';
      x.beginPath();
      x.moveTo(a - 3, b - tall);
      x.lineTo(a + 9, b - tall - 9);
      x.lineTo(a + 21, b - tall);
      x.fill();
      x.fillStyle = out ? '#fff3cf' : '#ffd270';
      x.fillRect(a + 7, b - tall + 3, 4, 4);
    });
    // the Sun, or a ring where it stands behind the rock
    if (here.alt > -0.5) {
      if (out) disc(x, sunX, sunY, 12, '#fff2b8');
      x.strokeStyle = out ? '#e79a08' : '#fff';
      x.lineWidth = 2.5;
      x.setLineDash(out ? [] : [4, 4]);
      x.beginPath();
      x.arc(sunX, sunY, 12, 0, 7);
      x.stroke();
      x.setLineDash([]);
    }
    // directions
    ['east', 'southeast', 'south', 'southwest', 'west'].forEach((text, i) => {
      if (i === 2 || (W < 560 && i % 2)) return;
      words(x, text, X(90 + i * 45), top + h - 4, { s: 15, a: 'center', c: '#fff', halo: 'rgba(20,40,34,.8)' });
    });
    x.restore();
    return out ? 'in the sun' : here.alt > 0 ? 'in the shade' : 'the Sun is down';
  }
  function draw(x, W, Hh) {
    if (!days.length) return;
    const h = (Hh - 6) / 2,
      wide = W > 700,
      ink = css('--ink'),
      soft = css('--mut'),
      big = "'National Park',sans-serif",
      side = wide ? 214 : 0, // the words stand beside the sky, or in a row over it on a phone
      row = wide ? 0 : 52;
    x.fillStyle = css('--panel');
    x.fillRect(0, 0, W, Hh);
    PLACES.forEach((place, i) => {
      const top = i * (h + 6),
        state = sky(x, [side, top + row, W - side, h - row], place, days[i]),
        time = clock(now()),
        hours = long(days[i].hours);
      if (wide) {
        const middle = top + h / 2;
        words(x, place[1], 20, middle - 34, { s: 20, w: 650, f: big, c: ink });
        words(x, hours, 20, middle + 4, { s: 34, w: 700, f: big, c: css('--hi') });
        words(
          x,
          `of sun on ${dayName(n)
            .replace(/^(\w{3})\w{2,}/, '$1.')
            .replace('May.', 'May')}`,
          20,
          middle + 27,
          { s: 16, w: 500, c: soft },
        );
        words(x, `${time}: ${state}`, 20, middle + 52, { s: 16, w: 650, c: ink });
      } else {
        words(x, place[1], 12, top + 22, { s: 18, w: 650, f: big, c: ink });
        words(x, state === 'the Sun is down' ? state : `now ${state}`, 12, top + 42, { s: 16, w: 500, c: soft });
        words(x, hours, W - 12, top + 25, { s: 26, w: 700, a: 'right', f: big, c: css('--hi') });
        words(x, 'of sun', W - 12, top + 43, { s: 16, w: 500, a: 'right', c: soft });
      }
    });
  }

  // ---------- one day
  function table() {
    const rows = [1, 21, 52, 80, 111, 141, 172, 202, 233, 265, 294, 325, 355].map(d => {
      const [a, b] = PLACES.map(p => day(d, p));
      return [
        dayName(d),
        long(a.hours),
        `${clock(a.from)} to ${clock(a.to)}`,
        long(b.hours),
        `${clock(b.from)} to ${clock(b.to)}`,
      ];
    });
    A.table(['Day', 'Old Village', 'Sun from', 'Today’s village', 'Sun from'], rows, 'hours of sun');
  }
  function oneDay() {
    A.pane(host => {
      g = canvas(host, draw, { 'aria-label': 'The way of the Sun over both villages on the day that you choose.' });
    }, 'game twosuns');
    A.slider({
      k: 'day',
      label: 'Day',
      min: 1,
      max: 365,
      v: n,
      f: dayName,
      on: v => {
        n = v;
        days = PLACES.map(p => day(n, p));
        g.redraw();
      },
    });
    A.slider({
      k: 'hour',
      label: 'Time',
      min: 5,
      max: 20.5,
      step: 0.05,
      v: hour,
      play: 45,
      f: v => clock(at(YEAR, dateOf(n).getUTCMonth(), dateOf(n).getUTCDate(), v)),
      on: v => {
        hour = v;
        g.redraw();
      },
    });
  }

  // ---------- the whole year
  let year;
  function wholeYear() {
    year = year || Array.from({ length: 73 }, (_, i) => [1 + i * 5, ...PLACES.map(p => day(1 + i * 5, p).hours)]);
    const starts = MO.map((_, m) => (Date.UTC(YEAR, m, 1) - Date.UTC(YEAR, 0, 1)) / 864e5 + 15);
    A.read('In winter today’s village gets over four hours more', 'In summer there is almost no difference.');
    A.chart(host => {
      const c = COLORS(),
        f = frame(host, {
          x: [1, 361],
          y: [0, 12],
          xt: starts,
          xf: v => MO[starts.indexOf(v)],
          yt: [0, 3, 6, 9, 12],
          yl: 'Hours of sun in a day',
          label: 'Hours of sun in both villages through the year',
          m: { l: 40, r: 20 },
        });
      PLACES.forEach(([key, name], i) => {
        S('path', { d: path(year.map(r => [f.X(r[0]), f.Y(r[i + 1])])), fill: 'none', stroke: key === 'old' ? c.old : c.now, 'stroke-width': 3, 'stroke-linejoin': 'round' }, f.g); // prettier-ignore
        // the two names stand in the middle of summer, above the upper line and below the lower one
        const june = year.find(r => r[0] >= 172);
        S(
          'text',
          { x: f.X(june[0]), y: f.Y(june[i + 1]) + (key === 'old' ? -12 : 26), 'text-anchor': 'middle', class: 'dl' },
          f.g,
          name,
        );
      });
      hoverX(
        f,
        year.map(r => r[0]),
        i => [[dayName(year[i][0])], ['Old Village', long(year[i][1])], ['Today’s village', long(year[i][2])]],
      );
    });
  }
  A.seg(
    [
      ['day', 'One day'],
      ['year', 'The whole year'],
    ],
    'day',
    mode => {
      document.querySelectorAll('#ctl .sld').forEach(e => e.remove());
      document.querySelector('#read').hidden = true;
      if (mode === 'day') oneDay();
      else wholeYear();
      legend(mode);
      table();
    },
  );
  function legend(mode) {
    const c = COLORS();
    A.legend(
      mode === 'day'
        ? [{ c: GOLD, l: 'The Sun reaches the village' }, { l: 'Dotted line: the Sun is behind the cliff' }]
        : [
            { c: c.old, l: 'Old Village' },
            { c: c.now, l: 'Today’s village' },
          ],
    );
  }
  A.tall(470);
  oneDay();
  legend('day');
  table();
  A.note(
    'Worked out for this handbook from the shape of the cliffs, for the middle of each village. Trees, clouds and smoke are not counted.',
  );
}
