// A program drawn as a walk over a mountain. The height of the ridge stands for how closely people listen: an idea, not
// a measurement. The parts of a talk come from training handbooks, the parts of a campfire from California State Parks.
import { H, fmt } from '../chart.js';
import { env, canvas, calm, clamp, dark, rng, words } from '../kit.js';
import { hiker } from '../people.js';

// a part: name, its share of the time, what to do, and an example
const TALK = {
  lengths: [10, 15, 20, 30, 45, 60],
  start: 20,
  ridge: [
    [0, 0.4],
    [0.04, 0.8],
    [0.13, 0.66],
    [0.26, 0.5],
    [0.42, 0.6],
    [0.58, 0.7],
    [0.7, 0.78],
    [0.78, 1],
    [0.87, 0.86],
    [0.95, 0.74],
    [1, 0.8],
  ],
  parts: [
    [
      'Hook',
      0.12,
      'Open with the place, not your name. Show or ask something unexpected. Your name can wait.',
      '“How much of that dome do you think is missing?”',
    ],
    [
      'Build',
      0.28,
      'Build the foundation one idea at a time. Ask what visitors see before you explain it.',
      'They spot cracks in the cliff face. Now give them the word: joints.',
    ],
    [
      'Go deeper',
      0.3,
      'This is the heart of the program. Stay with one focus, and put something tangible into their hands.',
      'A piece of granite passes around the circle while everyone looks for crystals.',
    ],
    [
      'Turn',
      0.15,
      'Everything leads to this: the moment that shifts how visitors see the place. Say little. Leave room for silence.',
      '“It is not finished. Pieces fall from these walls every year.”',
    ],
    [
      'End',
      0.15,
      'Restate your theme in one sentence. Give visitors something to watch for on the way home.',
      '“When you drive out, look for the next crack.”',
    ],
  ],
};
const FIRE = {
  lengths: [45, 50, 60],
  start: 50,
  ridge: [
    [0, 0.32],
    [0.12, 0.5],
    [0.2, 0.58],
    [0.32, 0.88],
    [0.42, 0.8],
    [0.52, 0.48],
    [0.57, 0.46],
    [0.68, 0.64],
    [0.83, 0.98],
    [0.91, 0.84],
    [1, 0.45],
  ],
  parts: [
    [
      'Welcome',
      0.2,
      'Introduce yourself, share safety guidelines, and preview the program. Chat with visitors who arrive early.',
      '“Who is camping here for the first time?”',
    ],
    [
      'Warm up',
      0.25,
      'Keep it lively and accessible: a song, a game, or a few questions. Everyone can join in, and nobody has to.',
      '“Stand up and make yourself as big as a bear.”',
    ],
    [
      'Quiet',
      0.1,
      'Slow the pace with a quiet song or a poem. Lower your voice, and visitors will lean in.',
      '“Listen. Who else is awake?”',
    ],
    [
      'The story',
      0.35,
      'Focus on one story and one theme. Keep no slide on screen for more than 45 seconds.',
      'A bear, one open cooler, and a summer that went wrong.',
    ],
    [
      'End',
      0.1,
      'Close with one final sentence and a calm good night. Stay afterward for anyone with questions.',
      '“On your way to bed, check your food locker one more time.”',
    ],
  ],
};
// a walk is made of stops and the ways between them
function walkWith(minutes, stops) {
  const standing = minutes > 120 ? 0.4 : 0.5,
    stop = standing / stops,
    way = (1 - standing) / (stops - 1),
    parts = [],
    ridge = [[0, 0.3]];
  let u = 0;
  for (let i = 0; i < stops; i++) {
    const last = i === stops - 1,
      best = i === Math.max(1, stops - 2),
      high = last ? 0.84 : best ? 1 : 0.5 + (0.38 * i) / stops;
    parts.push(
      i === 0
        ? [
            'Stop 1',
            stop,
            'Pause within sight of the meeting point so latecomers can catch up. Share where you are headed and ask your first question.',
            '“What do you hope to see today?”',
            true,
          ]
        : last
          ? [
              `Stop ${i + 1}`,
              stop,
              'Restate your theme in one sentence and give visitors something to watch for. Then let them leave or linger.',
              '“What will you tell someone at home about this?”',
              true,
            ]
          : best
            ? [
                `Stop ${i + 1}`,
                stop,
                'This is your strongest stop. Arrive quietly, let visitors look first, and say very little.',
                'A minute of silence under the oldest tree.',
                true,
              ]
            : [
                `Stop ${i + 1}`,
                stop,
                'Arrive quietly. Ask first, then explain. Before moving on, point ahead to the next stop.',
                '“What do you notice about this bark?”',
                true,
              ],
    );
    ridge.push([u + stop * 0.35, high], [u + stop, high - 0.02]);
    u += stop;
    if (last) break;
    parts.push([
      'Walk',
      way,
      'Give visitors something to look for before setting off. Avoid lecturing while walking; talk informally with people beside you.',
      '“Along the way, count the trees with a black char scar.”',
    ]);
    ridge.push([u + way * 0.55, high - 0.14]);
    u += way;
  }
  return { parts, ridge };
}
const WALK = { lengths: [45, 60, 90, 120, 180, 240], start: 60 };
const KINDS = { talk: TALK, walk: WALK, fire: FIRE };

const minutes = v => {
  const m = Math.round(v * 2) / 2;
  return m === 1 ? '1 minute' : `${fmt(m)} minutes`;
};
const clockOf = v =>
  v < 60 ? `${Math.floor(v)}` : `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}`;

export function shape() {
  const { A } = env;
  let kind = 'talk',
    length = TALK.start,
    stops = 5,
    now = 0,
    plan, // { parts, ridge }
    g,
    slide;
  const random = rng(7),
    far = Array.from({ length: 9 }, () => random());

  const height = u => {
    const r = plan.ridge,
      i = clamp(
        r.findIndex(p => p[0] >= u),
        1,
        r.length - 1,
      ),
      [a, b] = [r[i - 1], r[i]],
      k = clamp((u - a[0]) / (b[0] - a[0] || 1), 0, 1);
    return a[1] + ((b[1] - a[1]) * (1 - Math.cos(Math.PI * k))) / 2;
  };
  const partAt = v => {
    let u = 0;
    const i = plan.parts.findIndex(p => (u += p[1] * length) > v + 1e-6);
    return i < 0 ? plan.parts.length - 1 : i;
  };

  function draw(x, W, Hh) {
    if (!plan) return;
    const night = kind === 'fire' || dark(),
      sky = x.createLinearGradient(0, 0, 0, Hh);
    if (night) ['#0b1526', '#24374f'].forEach((c, i) => sky.addColorStop(i, c));
    else ['#c5e0ea', '#f3eedd'].forEach((c, i) => sky.addColorStop(i, c));
    x.fillStyle = sky;
    x.fillRect(0, 0, W, Hh);
    if (kind === 'fire')
      far.forEach((a, i) => {
        x.fillStyle = 'rgba(235,240,255,.75)';
        for (let k = 0; k < 5; k++)
          x.fillRect(((a * 7.3 + k * 0.217 + i * 0.11) % 1) * W, ((a * 3.7 + k * 0.13) % 1) * Hh * 0.5, 1.6, 1.6);
      });
    // mountains far away
    x.fillStyle = night ? '#1d2f42' : '#b3cfd3';
    x.beginPath();
    x.moveTo(0, Hh);
    for (let i = 0; i <= 80; i++) {
      const u = i / 80;
      x.lineTo(u * W, Hh * (0.5 - 0.1 * Math.sin(u * 7 + 1) - 0.05 * Math.sin(u * 17)));
    }
    x.lineTo(W, Hh);
    x.fill();

    const narrow = W < 560,
      floor = Hh - 58,
      top = Math.min(Hh * 0.5, narrow ? 215 : 190),
      X = u => u * W,
      Y = u => floor - 26 - height(u) * (floor - 26 - top),
      at = clamp(now / length, 0, 1),
      here = partAt(now);
    let u = 0;
    plan.parts.forEach(([name, share, , , stop], i) => {
      const a = X(u),
        b = X(u + share),
        on = i === here;
      x.fillStyle = on ? '#e2a72e' : (kind === 'walk' ? stop : i % 2 === 0) ? '#2f7571' : '#25605d';
      x.beginPath();
      x.moveTo(a, Hh);
      for (let k = 0; k <= 40; k++) x.lineTo(a + ((b - a) * k) / 40, Y(u + (share * k) / 40));
      x.lineTo(b, Hh);
      x.fill();
      const middle = (a + b) / 2,
        room = b - a - 6,
        color = on ? '#1c1503' : '#fff',
        label = kind === 'walk' ? (stop ? name.replace('Stop ', '') : '') : name,
        time = Math.round(share * length * 2) / 2;
      if (label) {
        const size = kind === 'walk' ? 18 : narrow ? 15 : 18;
        x.font = `650 ${size}px 'National Park',sans-serif`;
        if (x.measureText(label).width < room + 4)
          words(x, label, middle, Hh - 34, { s: size, w: 650, a: 'center', c: color, f: "'National Park',sans-serif" });
      }
      const said = `${fmt(time)} min`;
      x.font = "500 15px 'Source Sans 3',sans-serif";
      if (x.measureText(said).width < room) words(x, said, middle, Hh - 13, { s: 15, w: 500, a: 'center', c: color });
      else if (x.measureText(fmt(time)).width < room)
        words(x, fmt(time), middle, Hh - 13, { s: 15, w: 500, a: 'center', c: color });
      u += share;
    });
    // the path along the ridge, brighter where you have been
    [
      [1, 'rgba(255,255,255,.45)', 3],
      [at, '#fff', 4],
    ].forEach(([end, c, w]) => {
      x.strokeStyle = c;
      x.lineWidth = w;
      x.lineCap = 'round';
      x.beginPath();
      for (let k = 0; k <= 160; k++) {
        const q = (end * k) / 160;
        k ? x.lineTo(X(q), Y(q)) : x.moveTo(X(q), Y(q));
      }
      x.stroke();
    });
    if (kind === 'walk') {
      u = 0;
      plan.parts.forEach(([name, share, , , stop], i) => {
        if (stop) {
          const a = X(u + share * 0.35),
            b = Y(u + share * 0.35);
          x.strokeStyle = night ? '#e8efec' : '#3a4a45';
          x.lineWidth = 2;
          x.beginPath();
          x.moveTo(a, b);
          x.lineTo(a, b - 40);
          x.stroke();
          x.fillStyle = i === here ? '#e2a72e' : '#c2502e';
          x.beginPath();
          x.moveTo(a, b - 40);
          x.lineTo(a + 19, b - 32);
          x.lineTo(a, b - 24);
          x.fill();
        }
        u += share;
      });
    }
    hiker(x, clamp(X(at), 22, W - 22), Y(at) + 2, narrow ? 56 : 68, now * (400 / length));
  }

  function read() {
    const i = partAt(now),
      [name, , what, example] = plan.parts[i],
      end = now >= length - 1e-6;
    A.read(
      `${end ? `Minute ${clockOf(length)}` : `Minute ${clockOf(now)} of ${length}`}: ${name}`,
      `${what} For example: ${example}`,
    );
    g && g.redraw();
  }
  function table() {
    let u = 0;
    A.table(
      ['Part', 'Starts at minute', 'Minutes', 'What to do'],
      plan.parts.map(([name, share, what]) => {
        const row = [name, clockOf(Math.round(u)), fmt(Math.round(share * length * 2) / 2), what];
        u += share * length;
        return row;
      }),
      'the plan in minutes',
    );
  }
  function open() {
    plan = kind === 'walk' ? walkWith(length, stops) : KINDS[kind];
    now = 0;
    slide = A.slider({
      k: 'minute',
      label: 'Time',
      min: 0,
      max: length,
      step: length / 300,
      v: 0,
      play: calm() ? 160 : 60,
      f: v => `minute ${clockOf(v)}`,
      on: v => {
        now = v;
        read();
      },
    });
    table();
    const standing = plan.parts.filter(p => p[4]).reduce((s, p) => s + p[1] * length, 0);
    A.note(
      (kind === 'walk'
        ? `${stops} stops of about ${minutes(standing / stops)}, with ${minutes((length - standing) / (stops - 1))} of walking between stops. `
        : kind === 'fire'
          ? 'The timing follows California State Parks campfire guidelines. '
          : '') +
        'A higher ridge represents closer visitor attention. It illustrates the concept rather than a measured curve.',
    );
  }

  A.pane(host => {
    g = canvas(host, draw, {
      'aria-label': 'A ridge with a hiker on it. Each part of the ridge is one part of the program.',
    });
  }, 'game shape');
  // pull the hiker along the ridge
  const drag = e => slide(clamp((e.clientX - g.cv.getBoundingClientRect().left) / g.W, 0, 1) * length);
  g.cv.addEventListener('pointerdown', e => {
    g.cv.setPointerCapture(e.pointerId);
    drag(e);
  });
  g.cv.addEventListener('pointermove', e => g.cv.hasPointerCapture(e.pointerId) && drag(e));

  A.seg(
    [
      ['talk', 'A talk'],
      ['walk', 'A walk'],
      ['fire', 'A campfire'],
    ],
    kind,
    key => {
      kind = key;
      length = KINDS[kind].start;
      offer();
      open();
    },
  );
  const how = A.select('Length', [], '', v => {
      length = +v;
      open();
    }),
    many = A.select(
      'Stops',
      [2, 3, 4, 5, 6, 7].map(n => [n, String(n)]),
      stops,
      v => {
        stops = +v;
        open();
      },
    );
  function offer() {
    how.textContent = '';
    KINDS[kind].lengths.forEach(n => {
      const o = H('option', { value: n }, how, n < 120 ? `${n} minutes` : `${n / 60} hours`);
      o.selected = n === length;
    });
    many.parentNode.hidden = kind !== 'walk';
  }
  offer();
  open();
}
