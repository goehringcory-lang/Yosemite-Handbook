// Scene 3: why Horsetail Fall glows in February. The last hour of sun on any day of the year, and the whole year at once.
import { S, frame, hoverX } from '../chart.js';
import { env, alive, canvas, clamp, css, disc, rng, words, MO, MONTH } from '../kit.js';
import { clock } from '../night/ephemeris.js';
import {
  color,
  dateOf,
  horizon,
  lastLight,
  nameOf,
  paintWall,
  readWall,
  stripWidth,
  sunAt,
  UPPER,
  YEAR,
} from './light.js';
import { lit, mix, wall } from './walls.js';

const nameDay = day => `${MONTH[dateOf(day).getUTCMonth()]} ${dateOf(day).getUTCDate()}`,
  hasWater = day => dateOf(day).getUTCMonth() < 4 || dateOf(day).getUTCMonth() === 11, // December to April
  rgb = (c, a = 1) => `rgba(${c.join(',')},${a})`,
  round = feet => Math.round(feet / 50) * 50;
const DAYS = [
  [49, 'February 18: narrow and red'],
  [10, 'January 10: wide and orange'],
  [69, 'March 10: narrow and yellow'],
  [172, 'June 21: almost white, and dry'],
  [298, 'October 25: narrow and red, but dry'],
];

const random = rng(21),
  PINES = Array.from({ length: 46 }, (_, i) => [(i + random()) / 46, 0.55 + 0.75 * random(), random()]);

const SHADE = [
    [-1, [66, 76, 104]],
    [4, [104, 116, 138]],
    [25, [126, 138, 152]],
  ],
  HIGH = [
    [-1, [70, 104, 158]],
    [6, [96, 146, 196]],
    [30, [84, 144, 204]],
  ],
  LOW = [
    [-1, [246, 176, 118]],
    [6, [238, 214, 178]],
    [30, [206, 226, 236]],
  ];

export function horsetail() {
  const { A } = env,
    here = alive();
  let day = 49,
    minutes = 0, // before (less than 0) or after the last light
    last = lastLight(day),
    rock,
    numbers,
    shaded = {},
    paint,
    g;

  const now = () => sunAt(last.ms + minutes * 6e4);
  const shadeOf = alt => {
    const key = Math.round(clamp(alt, -1, 25));
    return (shaded[key] ||= lit(rock, mix(SHADE, key)));
  };

  // ---------- El Capitan from the picnic area
  function cliff(x, [left, top, W, H], here) {
    x.save();
    x.beginPath();
    x.rect(left, top, W, H);
    x.clip();
    const air = x.createLinearGradient(0, top, 0, top + H * 0.9);
    air.addColorStop(0, mix(HIGH, here.alt));
    air.addColorStop(1, mix(LOW, here.alt));
    x.fillStyle = air;
    x.fillRect(left, top, W, H);
    if (!rock) return x.restore();
    const phone = W < 600,
      s = Math.max(W / rock.w, H / 560),
      ox = left + clamp(W * 0.5 - 545 * s, W - rock.w * s, 0),
      // the lip of the fall stays below the words at the top
      oy = top + Math.max((phone ? 104 : 96) - rock.top[1] * s, H * 0.42 - 235 * s),
      X = a => ox + a * s,
      Y = b => oy + b * s;
    x.drawImage(shadeOf(here.alt), X(0), Y(0), rock.w * s, rock.h * s);
    if (numbers) {
      if (!paint) {
        paint = document.createElement('canvas');
        paint.width = numbers.w;
        paint.height = numbers.h;
      }
      const p = paint.getContext('2d'),
        image = p.createImageData(numbers.w, numbers.h);
      p.putImageData(paintWall(numbers, image, here), 0, 0);
      x.drawImage(paint, X(numbers.left), Y(numbers.top), numbers.w * s, numbers.h * s);
    }
    // the water, lit where the Sun reaches it
    const [ax, ay] = rock.top,
      [bx, by] = rock.foot,
      wet = hasWater(day),
      part = 46;
    const at = v => [X(ax + (bx - ax) * v), Y(ay + (by - ay) * v)],
      stream = (from, to, color, width) => {
        x.strokeStyle = color;
        x.lineWidth = Math.max(1.6, width * s);
        x.beginPath();
        x.moveTo(...at(from));
        x.lineTo(...at(to));
        x.stroke();
      };
    x.lineCap = 'round';
    stream(0, 1, wet ? 'rgba(206,220,238,.55)' : 'rgba(30,34,44,.35)', wet ? 4 : 2.4);
    let end = 0; // how far down the Sun reaches
    while (end < part && here.alt > horizon('line', 1893 - ((1893 - 1455) * end) / part, here.az)) end++;
    if (wet && end) {
      const glowing = color(here.alt);
      x.shadowColor = rgb(glowing, 0.9);
      x.shadowBlur = 10;
      stream(0, end / part, rgb(glowing.map(c => Math.min(255, c + 45))), 5);
      stream(0, end / part, rgb(glowing.map(c => Math.min(255, c + 45))), 5);
    }
    x.shadowBlur = 0;
    PINES.forEach(([u, tall, k]) => {
      const h = tall * H * 0.17,
        a = left + u * W,
        b = top + H + 6;
      x.fillStyle = `rgb(${20 + 10 * k},${32 + 12 * k},${34 + 8 * k})`;
      x.beginPath();
      x.moveTo(a - h * 0.2, b);
      x.lineTo(a, b - h);
      x.lineTo(a + h * 0.2, b);
      x.fill();
    });
    const name = { s: 15, c: '#fff', halo: 'rgba(20,28,44,.75)' };
    words(x, 'Horsetail Fall', X(ax) + 12, Y(ay) - 14, name);
    words(x, wet ? '' : 'usually dry', X(ax) + 12, Y(ay) + 4, name);
    words(x, 'El Capitan', clamp(X(420), left + 60, left + W), Y(300), { ...name, a: 'center' });
    x.restore();
  }

  // ---------- the west as it looks from the upper part of the fall. The camera follows the last place of the Sun.
  function west(x, [left, top, W, H], here) {
    const scale = W / 25, // pixels for one degree
      middle = clamp(last.az, 238, 276),
      floor = last.alt - Math.min(4.2, (0.3 * H) / scale),
      X = az => left + W / 2 + (az - middle) * scale,
      Y = alt => top + H - (alt - floor) * scale;
    x.save();
    x.beginPath();
    x.rect(left, top, W, H);
    x.clip();
    const air = x.createLinearGradient(0, Y(floor + H / scale), 0, Y(Math.max(floor, -1)));
    air.addColorStop(0, mix(HIGH, here.alt));
    air.addColorStop(1, mix(LOW, here.alt));
    x.fillStyle = air;
    x.fillRect(left, top, W, H);
    const [a, b] = [X(here.az), Y(here.alt)],
      shine = x.createRadialGradient(a, b, 2, a, b, 110);
    shine.addColorStop(0, rgb(color(here.alt), 0.95));
    shine.addColorStop(0.25, rgb(color(here.alt), 0.4));
    shine.addColorStop(1, rgb(color(here.alt), 0));
    x.fillStyle = shine;
    x.fillRect(a - 110, b - 110, 220, 220);
    // the Sun's way on this day, its place every ten minutes
    x.setLineDash([2, 6]);
    x.strokeStyle = 'rgba(255,255,255,.85)';
    x.lineWidth = 2;
    x.beginPath();
    for (let m = -90; m <= 30; m += 3) {
      const s = sunAt(last.ms + m * 6e4);
      m === -90 ? x.moveTo(X(s.az), Y(s.alt)) : x.lineTo(X(s.az), Y(s.alt));
    }
    x.stroke();
    x.setLineDash([]);
    disc(x, a, b, 0.265 * scale, '#fffbe6');
    x.strokeStyle = rgb(color(here.alt));
    x.lineWidth = 2;
    x.stroke();
    // land far away, then El Capitan
    const ridge = (kind, fill, only) => {
      x.fillStyle = fill;
      x.beginPath();
      x.moveTo(left, top + H + 2);
      for (let az = middle - 13; az <= middle + 13; az += 0.25) {
        const high = horizon(kind, UPPER, az),
          own = high > horizon('land', UPPER, az) + 0.15;
        x.lineTo(X(az), only && !own ? top + H + 2 : Y(high));
      }
      x.lineTo(left + W, top + H + 2);
      x.fill();
    };
    ridge('land', here.alt < 6 ? '#54647f' : '#6f8398');
    ridge('line', '#33343c', true);
    const name = { s: 15, c: '#fff', halo: 'rgba(20,28,44,.75)' },
      wallAt = X(259.4);
    // in a narrow picture the button for the numbers stands under this name
    if (wallAt < left + W - 30)
      words(x, 'El Capitan', Math.min(wallAt + 34, left + W - 78), top + H - (W < 520 ? 54 : 16), name);
    if (X(247) > left + 30) words(x, 'Ridge south of the river', left + 12, top + H - 16, name);
    x.restore();
  }

  function draw(x, W, H) {
    if (!last) return;
    const here = now(),
      wide = W > 640,
      gap = 4,
      one = wide ? [0, 0, Math.round(W * 0.56), H] : [0, 0, W, Math.round(H * 0.58)],
      two = wide ? [one[2] + gap, 0, W - one[2] - gap, H] : [0, one[3] + gap, W, H - one[3] - gap],
      title = { s: 17, w: 650, f: "'National Park',sans-serif", c: '#fff', halo: 'rgba(16,26,44,.7)' };
    x.fillStyle = css('--panel');
    x.fillRect(0, 0, W, H);
    cliff(x, one, here);
    west(x, two, here);
    words(x, 'Seen from the picnic area', 14, one[3] - 14, title);
    words(x, 'What the waterfall sees', two[0] + 14, two[1] + (wide ? 96 : 24), title);
  }

  // ---------- one evening
  function tell() {
    const here = now(),
      feet = numbers ? stripWidth(numbers, here) : 0,
      shines = here.alt > horizon('line', UPPER, here.az);
    A.read(
      `${nameDay(day)}, ${clock(last.ms + minutes * 6e4)}`,
      minutes > 1 || !shines
        ? 'Sunlight has left the waterfall.'
        : `The light is ${nameOf(here.alt)}.${feet ? ` The sunlit strip is ${round(feet).toLocaleString('en-US')} feet wide.` : ''}`,
    );
  }
  let setTime;
  function evening() {
    A.pane(host => {
      g = canvas(host, draw, {
        'aria-label':
          'Two pictures. Left: the east side of El Capitan with Horsetail Fall and the part of the wall that is in the sun. Right: the western horizon and the Sun, seen from the waterfall.',
      });
    }, 'game');
    Promise.all([wall('cap'), readWall()]).then(([w, q]) => {
      [rock, numbers] = [w, q];
      if (!g || !here()) return; // the reader looks at the whole year now, or at another page
      g.redraw();
      tell();
    });
    const pick = A.select('Try', [['', 'Choose an evening'], ...DAYS], '', v => {
      if (!v) return;
      setDay(+v);
    });
    const setDay = A.slider({
      k: 'day',
      label: 'Day',
      min: 1,
      max: 365,
      v: day,
      f: nameDay,
      on: v => {
        day = v;
        last = lastLight(day);
        if (!DAYS.some(d => d[0] === v)) pick.value = '';
        g.redraw();
        tell();
      },
    });
    setTime = A.slider({
      k: 'time',
      label: 'Last hour',
      min: -60,
      max: 6,
      step: 0.5,
      v: minutes,
      play: 90,
      f: v => (v === 0 ? 'last light' : v < 0 ? `${Math.round(-v)} min before` : `${Math.round(v)} min after`),
      on: v => {
        minutes = v;
        g.redraw();
        tell();
      },
    });
    A.legend([]);
    A.table(
      ['Day', 'Last light on the upper fall', 'Height of the Sun', 'Color', 'Width of the sunlit strip', 'Water'],
      [10, 24, 36, 41, 45, 49, 53, 57, 62, 69, 100, 172, 250, 290, 298, 305, 330, 355].map(d => {
        const s = lastLight(d);
        return [
          nameDay(d),
          clock(s.ms),
          `${s.alt.toFixed(1)}°`,
          nameOf(s.alt),
          numbers ? `${round(stripWidth(numbers, sunAt(s.ms - 12e4))).toLocaleString('en-US')} ft` : '',
          hasWater(d) ? 'often' : 'usually dry',
        ];
      }),
      'some evenings',
    );
  }

  // ---------- the whole year: three things must come together
  let year;
  function wholeYear() {
    readWall().then(q => {
      if (g || !here()) return;
      numbers = q;
      year ||= Array.from({ length: 365 }, (_, i) => {
        const s = lastLight(i + 1);
        return { day: i + 1, alt: s.alt, ms: s.ms, feet: stripWidth(q, sunAt(s.ms - 12e4)), water: hasWater(i + 1) };
      });
      A.read(
        'Red light, a narrow strip, and water',
        'All three conditions align only in mid- to late February.',
      );
      A.chart(host => {
        const starts = MO.map((_, m) => (Date.UTC(YEAR, m, 1) - Date.UTC(YEAR, 0, 1)) / 864e5 + 15),
          f = frame(host, {
            x: [1, 366],
            y: [0, 3],
            noY: true,
            xt: starts,
            xf: v => MO[starts.indexOf(v)],
            label: 'Color of the last light, width of the sunlit strip and water in Horsetail Fall through the year',
            m: { l: 14, r: 14, t: host.clientWidth > 600 ? 86 : 104, b: 30 },
          }),
          row = i => f.m.t + ((f.H - f.m.t - f.m.b) / 3) * i,
          tall = (f.H - f.m.t - f.m.b) / 3 - 34,
          name = (i, text) => S('text', { x: f.m.l, y: row(i) + 20, class: 'dl' }, f.g, text),
          wide = f.X(2) - f.X(1) + 0.6;
        const marks = S('g', {}, f.s);
        // the days when the light is red and the strip narrow
        [
          [41, 57, 'February 10 to 26, the park’s dates'],
          [290, 304, 'October: no water'],
        ].forEach(([from, to, text], i) => {
          S('rect', { x: f.X(from), y: row(0) - 4, width: f.X(to + 1) - f.X(from), height: f.H - f.m.b - row(0) + 4, fill: 'none', stroke: css('--ink'), 'stroke-width': 2, 'stroke-dasharray': i ? '3 4' : 'none', rx: 4 }, marks); // prettier-ignore
          S('text', { x: i ? f.X(to + 1) : f.X(from), y: row(0) - 12, 'text-anchor': i ? 'end' : 'start', class: 'dl' }, f.g, f.W < 560 && !i ? 'February 10 to 26' : text); // prettier-ignore
        });
        name(0, 'Color of the last light');
        year.forEach(d => S('rect', { x: f.X(d.day), y: row(0) + 28, width: wide, height: tall, fill: rgb(color(d.alt)) }, f.g)); // prettier-ignore
        name(1, 'Width of the sunlit strip');
        const most = 2600;
        year.forEach(d => {
          const high = (tall * d.feet) / most;
          S('rect', { x: f.X(d.day), y: row(1) + 28 + tall - high, width: wide, height: high, fill: css('--c2') }, f.g);
        });
        S('text', { x: f.X(5), y: row(1) + 28 + tall - 9, style: 'fill:#fff;font-weight:650' }, f.g, '2,200 feet');
        S('text', { x: f.X(44), y: row(1) + 20 + tall * (1 - 720 / most), class: 'dl' }, f.g, '600 feet');
        name(2, 'Water in the fall, in most years');
        [
          [1, 120],
          [335, 365],
        ].forEach(
          ([from, to]) =>
          S('rect', { x: f.X(from), y: row(2) + 28, width: f.X(to + 1) - f.X(from), height: tall, fill: css('--c1'), rx: 3 }, f.g), // prettier-ignore
        );
        f.s.append(marks);
        hoverX(
          f,
          year.map(d => d.day),
          i => [
            [nameDay(year[i].day)],
            ['Last light', clock(year[i].ms)],
            ['Height of the Sun', `${year[i].alt.toFixed(1)}°`],
            ['Color', nameOf(year[i].alt)],
            ['Sunlit strip', `${round(year[i].feet).toLocaleString('en-US')} feet`],
            ['Water', year[i].water ? 'often' : 'usually dry'],
          ],
        );
      });
    });
  }

  A.seg(
    [
      ['day', 'One evening'],
      ['year', 'The whole year'],
    ],
    'day',
    mode => {
      document.querySelectorAll('#ctl .sld, #ctl .sel').forEach(e => e.remove());
      g = null;
      if (mode === 'day') evening();
      else wholeYear();
    },
  );
  A.tall(500);
  evening();
  A.note(
    'Calculated for this handbook assuming clear skies: solar position, horizon profile, El Capitan’s shape from the laser scan, and atmospheric color. Water and trees are illustrated. Clouds and haze can dim or block the glow on any evening.',
  );
}
