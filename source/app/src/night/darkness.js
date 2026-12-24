// A whole year of nights in one picture: when the Sun is down far enough, and when the Moon is down as well.
import { fmt } from '../chart.js';
import { env, alive, canvas, clamp, css, dark, MO, MONTH, covered, meets } from '../kit.js';
import { sky } from './dome.js';
import { night, clock, phase, above, moon, moment } from './ephemeris.js';
import { wish } from './wish.js';

// the nights on which the well-known meteor showers are at their best
const SHOWERS = [
  [0, 3, 'Quadrantids'],
  [3, 22, 'Lyrids'],
  [4, 5, 'Eta Aquariids'],
  [7, 12, 'Perseids'],
  [9, 21, 'Orionids'],
  [10, 17, 'Leonids'],
  [11, 13, 'Geminids'],
];
const COLOR = {
  day: ['#d3e4ea', '#6d8f9c'],
  twilight: ['#7fa3b8', '#4f7590', '#2c4c68'],
  moonlit: [150, 146, 116],
  dark: [11, 18, 36],
  best: '#f2b51d',
};
const FIRST = 16, // the picture begins at 4 in the afternoon
  LAST = 32; // and ends at 8 in the morning

const nights = {}; // by year
function year(y, spot) {
  if (nights[y]) return nights[y];
  const list = [];
  for (let d = new Date(Date.UTC(y, 0, 1)); d.getUTCFullYear() === y; d.setUTCDate(d.getUTCDate() + 1)) {
    const month = d.getUTCMonth(),
      day = d.getUTCDate(),
      n = night(y, month, day, spot),
      shower = SHOWERS.find(s => s[0] === month && s[1] === day);
    list.push({ ...n, month, day, all: (n.dawn - n.dark) / 36e5, shower: shower && shower[2] });
  }
  // a night is good when the Moon is away for nearly all of it
  list.forEach(n => (n.good = n.hours > 0.8 * n.all));
  return (nights[y] = list);
}
const hours = h => {
  const all = Math.round(h * 60);
  return all < 60 ? `${all} minutes` : `${Math.floor(all / 60)} h ${String(all % 60).padStart(2, '0')} min`;
};

export async function darkness() {
  const { A } = env,
    here = alive(),
    now = new Date(),
    // in December people plan the next year
    start = clamp(now.getFullYear() + (now.getMonth() === 11 ? 1 : 0), 2026, 2048);
  let box,
    g,
    list,
    y = start,
    chosen = 0,
    picture = document.createElement('canvas'),
    m = {};
  A.pane(host => (box = host), 'game darkyear');
  const spot = (await sky()).spots.valley;
  if (!here()) return;

  // hours after 4 p.m. on the clock of that evening
  const level = (n, ms) => (ms - n.from) / 36e5 + 12 - FIRST;
  function paint() {
    const k = 40, // rows for an hour
      p = picture,
      dim = dark();
    p.width = list.length;
    p.height = (LAST - FIRST) * k;
    const x = p.getContext('2d'),
      bar = (i, a, b, c) => {
        x.fillStyle = c;
        x.fillRect(i, a * k, 1, (b - a) * k);
      };
    list.forEach((n, i) => {
      const at = ms => level(n, ms),
        mix = clamp(n.lit, 0, 1) ** 0.8;
      bar(i, 0, 16, COLOR.day[dim ? 1 : 0]);
      bar(i, at(n.sunset), at(n.sunrise), COLOR.twilight[0]);
      bar(i, at(n.civil), at(n.civilEnd), COLOR.twilight[1]);
      bar(i, at(n.nautical), at(n.nauticalEnd), COLOR.twilight[2]);
      bar(i, at(n.dark), at(n.dawn), `rgb(${COLOR.dark.map((c, e) => Math.round(c + (COLOR.moonlit[e] - c) * mix))})`);
      n.moonless.forEach(q => bar(i, at(q[0]), at(q[1]), `rgb(${COLOR.dark})`));
    });
  }
  function draw(x, W, H) {
    const narrow = W < 560,
      ink = css('--ink'),
      soft = css('--mut');
    // room at the top for the words about the chosen night
    m = { l: narrow ? 62 : 82, r: 14, t: narrow ? 168 : 134, b: 50 };
    const w = W - m.l - m.r,
      h = H - m.t - m.b,
      X = i => m.l + (i / list.length) * w,
      Y = v => m.t + ((v - FIRST) / (LAST - FIRST)) * h,
      say = (text, a, b, c, align = 'left', size = 15, weight = 500) => {
        x.font = `${weight} ${size}px 'Source Sans 3', sans-serif`;
        x.textAlign = align;
        x.fillStyle = c;
        x.fillText(text, a, b);
      };
    x.clearRect(0, 0, W, H);
    x.imageSmoothingEnabled = false;
    x.drawImage(picture, m.l, m.t, w, h);
    for (let v = FIRST + 2; v < LAST; v += 2) {
      x.fillStyle = 'rgba(255,255,255,.13)';
      x.fillRect(m.l, Y(v), w, 1);
      say(
        v === 24 && W > 600 ? 'midnight' : `${v % 12 || 12} ${v < 24 ? 'pm' : 'am'}`,
        m.l - 8,
        Y(v) + 5,
        soft,
        'right',
      );
    }
    let first = 0;
    MO.forEach((name, k) => {
      const count = list.filter(n => n.month === k).length;
      if (k) {
        x.fillStyle = 'rgba(255,255,255,.13)';
        x.fillRect(X(first), m.t, 1, h);
      }
      if (!narrow || k % 2 === 0) say(name, X(first + count / 2), H - 12, soft, 'center');
      first += count;
    });
    // the good nights, as bars below the picture
    list.forEach((n, i) => {
      if (!n.good) return;
      x.fillStyle = COLOR.best;
      x.fillRect(X(i), m.t + h + 5, w / list.length + 0.6, 9);
    });
    // meteor showers, above the picture, where a long headline leaves room for their names
    const heads = covered(x.canvas);
    list.forEach((n, i) => {
      if (!n.shower) return;
      const a = X(i + 0.5);
      x.fillStyle = ink;
      x.beginPath();
      x.moveTo(a - 5, m.t - 11);
      x.lineTo(a + 5, m.t - 11);
      x.lineTo(a, m.t - 3);
      x.fill();
      // two of them come so soon after another shower that their names do not fit
      if (narrow || n.shower === 'Eta Aquariids' || n.shower === 'Leonids') return;
      const mid = clamp(a, m.l + 40, W - 42);
      if (!meets([mid - 42, m.t - 30, mid + 42, m.t - 12], heads)) say(n.shower, mid, m.t - 17, soft, 'center');
    });
    // words on the picture
    const c = 'rgba(255,255,255,.92)';
    if (!narrow) {
      say('Truly dark', X(24), Y(23.2), c, 'left', 18, 650);
      say('Moonlight', X(18.5), Y(28), c, 'left', 16, 600);
    }
    say('Sun is up', X(172), Y(17.6), dark() ? c : '#2c4c56', 'center', 16, 600);
    // the night that is chosen
    const n = list[chosen],
      a = X(chosen + 0.5);
    x.strokeStyle = 'rgba(0,0,0,.55)';
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(a, m.t);
    x.lineTo(a, m.t + h);
    x.stroke();
    x.strokeStyle = '#ffd34d';
    x.lineWidth = 2;
    x.stroke();
    [n.sunset, n.dark, n.dawn, n.sunrise].forEach(ms => {
      x.fillStyle = '#ffd34d';
      x.beginPath();
      x.arc(a, m.t + (level(n, ms) / (LAST - FIRST)) * h, 4, 0, 7);
      x.fill();
    });
  }
  g = canvas(box, draw, {
    'aria-label':
      'Every night of the year from left to right, from 4 in the afternoon at the top to 8 in the morning at the bottom',
    tabindex: 0,
  });

  function read() {
    const n = list[chosen],
      // where the Moon is during the dark hours
      up = above(...(q => [q.ra, q.dec])(moon(moment(n.dark))), moment(n.dark), spot).alt > -0.6,
      set = n.moonset > n.dark && n.moonset < n.dawn && clock(n.moonset),
      rise = n.moonrise > n.dark && n.moonrise < n.dawn && clock(n.moonrise),
      luna = !n.moonless.length
        ? `The Moon shines all night (${phase(n.age).toLowerCase()}).`
        : n.hours > n.all - 0.01
          ? 'No Moon during dark hours.'
          : up && set
            ? `The Moon sets at ${set}.`
            : rise
              ? `The Moon rises at ${rise}.`
              : '';
    A.read(
      `${MONTH[n.month]} ${n.day}: truly dark from ${clock(n.dark)} to ${clock(n.dawn)}`,
      `Sunset ${clock(n.sunset)}, sunrise ${clock(n.sunrise)}. ${luna} Moonless dark hours: ${n.hours ? hours(n.hours) : 'none'}.` +
        (n.shower ? ` The ${n.shower} meteor shower peaks tonight.` : ''),
    );
    g.redraw();
  }
  const pick = e => {
    const [a] = g.pos(e);
    move(clamp(Math.floor(((a - m.l) / (g.W - m.l - m.r)) * list.length), 0, list.length - 1));
  };
  let held = false;
  g.cv.addEventListener('pointerdown', e => {
    held = true;
    g.cv.setPointerCapture(e.pointerId);
    pick(e);
  });
  g.cv.addEventListener('pointermove', e => (held || e.pointerType === 'mouse') && pick(e));
  g.cv.addEventListener('pointerup', () => (held = false));

  let slide;
  function open(value) {
    y = +value;
    list = year(y, spot);
    paint();
    const today =
      y === now.getFullYear() ? list.findIndex(n => n.month === now.getMonth() && n.day === now.getDate()) : -1;
    chosen = today >= 0 ? today : list.findIndex(n => n.good && n.month > 5);
    // the best nights as a table: one line for each run of good nights
    const runs = [];
    list.forEach((n, i) => {
      if (!n.good) return;
      if (i && list[i - 1].good && runs.length) runs.at(-1).push(n);
      else runs.push([n]);
    });
    const name = n => `${MONTH[n.month]} ${n.day}`;
    A.table(
      ['Best nights', 'Truly dark on the middle night', 'Dark hours'],
      runs.map(r => {
        const n = r[r.length >> 1];
        return [
          `${name(r[0])} to ${name(r.at(-1))}`,
          `${clock(n.dark)} to ${clock(n.dawn)}`,
          fmt(Math.round(n.hours * 10) / 10),
        ];
      }),
      `the best nights of ${y}`,
    );
    slide = A.slider({
      k: 'night',
      label: 'Night',
      min: 0,
      max: list.length - 1,
      v: chosen,
      f: v => `${MO[list[v].month]} ${list[v].day}`,
      on: v => {
        chosen = v;
        read();
      },
    });
  }
  const move = i => i !== chosen && slide(i);
  A.seg(
    [0, 1, 2].map(k => [start + k, String(start + k)]),
    start,
    open,
  );
  A.btn('Stand under this sky', () => {
    const n = list[chosen];
    wish.month = n.month;
    wish.day = n.day;
    wish.hour = Math.min(LAST, Math.ceil(level(n, n.dark) + FIRST));
    A.go('night.2');
  });
  A.legend([
    { c: COLOR.twilight[1], l: 'Twilight' },
    { c: `rgb(${COLOR.moonlit})`, l: 'Moonlight' },
    { c: `rgb(${COLOR.dark})`, l: 'Truly dark' },
    { c: COLOR.best, l: 'Best nights' },
  ]);
  A.note(
    'Calculated for Yosemite Valley assuming a flat horizon. “Truly dark” means the Sun lies 18 degrees or more below the horizon. The steps in March and November mark daylight saving time changes. Small triangles mark meteor shower peaks.',
  );
  open(start);
}
