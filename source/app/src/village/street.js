// A walk down Main Street in 1913: the fronts of fronts.js at their places, the real skyline behind them, and a card for every door.
import { H } from '../chart.js';
import { LZ } from '../data.js';
import { calm, canvas, clamp, dark, disc, rng, words } from '../kit.js';
import { visitor } from '../people.js';
import { A } from '../tool.js';
import { OLD } from './buildings.js';
import { FRONTS, GUESS, drawFront } from './fronts.js';

// Both sides of the street. az is the compass direction in the middle of the picture. A door is
// [house, its west end in feet along the street, distance (1 at the street, less is farther back), what we know about its looks].
const SIDES = [
  {
    toward: 'Looking northwest, toward the river',
    az: 330,
    doors: [
      ['store', 36, 1, 'Two floors, 25 by 40 feet. The walls were smooth boards below and shakes above.'],
      ['boysen', 85, 1, 'Rough boards with battens: a house of 16 by 34 feet, and a larger room built onto it.'],
      ['foley', 163, 1, 'Shakes, 24 by 18 feet. The front room measured 12 by 20 feet.'],
      ['office', 212, 1, 'The Guardian of the park worked and lived in it.'],
      ['best', 270, 1, 'Only 15 feet wide, but 48 feet deep.'],
      ['pavilion', 314, 0.8, 'It stood back from the street, on the bank of the river.'],
      ['cosmo', 386, 1, 'One floor, 25 by 80 feet, with a porch all around. In the back were 16 bedrooms.'],
      ['ivy', 490, 1, 'One floor. A third of the house was the bar. The rest was a billiard room and a barber shop.'],
      ['sentinel', 620, 1, 'Both houses had two floors. The far end of the hotel stood on posts over the river.'],
    ],
  },
  {
    toward: 'Looking southeast, toward the cliff',
    az: 148,
    doors: [
      [
        'cedar',
        706,
        1,
        'Two floors, 20 by 60 feet. The porch with two levels is from 1897. The tree went up through the roof.',
      ],
      ['oak', 614, 1, 'Two floors.'],
      ['rock', 503, 1, 'A floor and a half.'],
      ['wells', 238, 1, 'A square of 24 feet, covered with pine poles and cedar bark.'],
      ['butcher', 172, 0.84, 'It stood behind the street.'],
      ['bakery', 110, 1, 'The oven was at the back.'],
      ['degnan', 54, 0.9, 'White, with two floors, a porch and a wing: 32 by 30 feet.'],
      ['pillsbury', -45, 1, 'One floor of painted boards, 40 by 20 feet, across from the store.'],
      ['chapel', -147, 0.86, 'Dark boards with light trim, a bell tower and a steeple.'],
    ],
  },
];
const DOORS = SIDES.flatMap((s, side) => s.doors.map(([key, at, near, look]) => ({ key, at, near, look, side }))),
  FALL = [346, 24.6, 11.5]; // Yosemite Falls: compass direction, height of its top and of the foot of the upper fall in degrees

// colors by day and after sunset
const LIGHT = {
  day: {
    sky: ['#a4d0e6', '#edf3e6'],
    rock: [
      ['#d6cdbd', '#a79e8b'],
      ['#99a3a6', '#76817f'],
    ],
    forest: ['#5f7f5a', '#446446'],
    leaf: { pine: '#4e6c48', cedar: '#5f7f49', oak: ['#667a40', '#7f9150', '#97a765'] },
    bark: { pine: '#9a6a47', cedar: '#87502f', oak: '#5d5044' },
    dust: ['#d8c49c', '#bda57c'],
    walk: '#a9977a',
    water: '#8fb6bb',
    ink: '#18282a',
    halo: 'rgba(255,255,255,.78)',
  },
  night: {
    sky: ['#132636', '#3b5a66'],
    rock: [
      ['#5a6a70', '#3d4b50'],
      ['#36444b', '#2a363b'],
    ],
    forest: ['#213a34', '#182b27'],
    leaf: { pine: '#1e3630', cedar: '#223c31', oak: ['#24372c', '#2c4134', '#36503d'] },
    bark: { pine: '#3d3431', cedar: '#3a2a26', oak: '#2a2927' },
    dust: ['#4d4c47', '#3a3b3a'],
    walk: '#46443f',
    water: '#33525d',
    ink: '#f0f5f2',
    halo: 'rgba(12,24,28,.78)',
  },
};

export function street() {
  let door = 0,
    cam = 0, // the place on the street in front of us, in feet
    side = 0,
    turn = null, // while we turn around: 0 to 1
    words1,
    g;
  A.pane(host => {
    const v = H('div', { class: 'v oldstreet' }, host);
    words1 = H('div', { class: 't al-t', 'aria-live': 'polite' }, host);
    g = canvas(v, draw, { 'aria-label': 'Drawing of the houses on Main Street in 1913' });
  }, 'duo story');
  const back = A.btn('Back', () => choose(door - 1)),
    next = A.btn('Next door', () => choose(door + 1), true),
    count = H('span', { class: 'al-n' });
  next.after(count);
  A.btn('Turn around', () => choose(across(), true));
  A.note(
    'Drawn for this handbook. Sizes, floors and walls follow an inspection of 1906 and a list of 1923, where they say something. Colors, windows and small parts are our guess. The person is 5 feet 7 inches tall.',
  );
  A.keys(e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step || !DOORS[door + step]) return false;
    e.preventDefault();
    choose(door + step);
    return true;
  });

  // ---------- where things are on the picture
  const ground = Hh => Math.round(Hh * 0.79),
    scale = (W, Hh) => clamp(Hh / 74, 4.4, 8),
    width = d => FRONTS[d.key][0],
    // the hotel is wider than the picture: there we stand near its far end, over the river
    middle = d => (d.key === 'sentinel' ? 706 : d.at + width(d) / 2);
  // left end of something that begins at `at` and is `wide` feet wide
  const left = (at, wide, near, s, W, k) => (s ? W / 2 - (at + wide - cam) * k * near : W / 2 + (at - cam) * k * near);

  // ---------- what does not move: sky, cliffs and forest
  const kept = {};
  function keep(name, W, Hh, paint) {
    const id = `${name}|${W}|${Hh}|${dark()}`,
      sharp = Math.min(2, devicePixelRatio || 1);
    if (!kept[name] || kept[name].id !== id) {
      const cv = document.createElement('canvas');
      cv.width = Math.ceil(W * sharp);
      cv.height = Math.ceil(Hh * sharp);
      const x = cv.getContext('2d');
      x.scale(sharp, sharp);
      paint(x);
      kept[name] = { id, cv };
    }
    return kept[name].cv;
  }
  const height = az => {
    const line = LZ('village').sky.old,
      a = Math.floor(az);
    return line[(a + 360) % 360] + (line[(a + 361) % 360] - line[(a + 360) % 360]) * (az - a);
  };
  // from compass direction and height in degrees to the picture
  function angles(W, Hh, s) {
    const px = Math.min(W / 52, (ground(Hh) - 34) / 40);
    return { px, X: az => W / 2 + (az - SIDES[s].az) * px, Y: alt => ground(Hh) - alt * px };
  }
  function backdrop(x, W, Hh, s) {
    const c = LIGHT[dark() ? 'night' : 'day'],
      floor = ground(Hh),
      { px, X, Y } = angles(W, Hh, s),
      random = rng(41 + s),
      from = SIDES[s].az - W / 2 / px - 1,
      to = SIDES[s].az + W / 2 / px + 1;
    const air = x.createLinearGradient(0, 0, 0, floor);
    air.addColorStop(0, c.sky[0]);
    air.addColorStop(1, c.sky[1]);
    x.fillStyle = air;
    x.fillRect(0, 0, W, Hh);
    const stone = x.createLinearGradient(0, Y(38), 0, floor);
    stone.addColorStop(0, c.rock[s][0]);
    stone.addColorStop(1, c.rock[s][1]);
    x.fillStyle = stone;
    x.beginPath();
    x.moveTo(0, floor);
    for (let az = from; az <= to; az += 0.25) x.lineTo(X(az), Y(height(az)) + random() * 1.6);
    x.lineTo(W, floor);
    x.fill();
    x.save();
    x.clip();
    // cracks and dark streaks in the granite
    for (let i = 0; i < W / 3; i++) {
      let [a, b] = [random() * W, random() * floor];
      x.strokeStyle = random() < 0.5 ? 'rgba(30,34,34,.12)' : 'rgba(255,255,255,.13)';
      x.lineWidth = 0.6 + random() * 2.2;
      x.beginPath();
      x.moveTo(a, b);
      for (let j = 0; j < 4; j++) x.lineTo((a += (random() - 0.5) * 7), (b += 8 + random() * 26));
      x.stroke();
    }
    if (!s) {
      const [az, top, foot] = FALL;
      x.lineCap = 'round';
      [
        [3.4, 0.55],
        [1.7, 0.95],
      ].forEach(([w, strength]) => {
        x.strokeStyle = `rgba(255,255,255,${strength * (dark() ? 0.7 : 1)})`;
        x.lineWidth = w;
        x.beginPath();
        x.moveTo(X(az), Y(top) + 3);
        x.lineTo(X(az) + 1, Y(foot));
        x.lineTo(X(az) + 7, Y(8.5));
        x.lineTo(X(az) + 5, Y(5.5));
        x.stroke();
      });
    }
    x.restore();
    // two rows of forest at the foot of the cliffs
    c.forest.forEach((color, row) => {
      x.fillStyle = color;
      for (let a = -10; a < W + 10; a += 5 + random() * 7) {
        const tall = (row ? 3.1 : 5) * px * (0.6 + random() * 0.7);
        x.beginPath();
        x.moveTo(a - tall * 0.17, floor);
        x.lineTo(a, floor - tall);
        x.lineTo(a + tall * 0.17, floor);
        x.fill();
      }
      x.fillRect(0, floor - 1.3 * px * (1 - row * 0.4), W, 2 * px);
    });
    if (!s) {
      x.fillStyle = c.water;
      x.fillRect(0, floor - 9, W, 6);
    }
  }

  // ---------- trees between and behind the houses: [feet along the street, kind, height, side]
  const random = rng(97),
    trees = [];
  [0, 1].forEach(s => {
    // fewer and lower trees toward the river, so that the waterfall shows between them
    for (let at = -260; at < 960; at += (s ? 26 : 46) + random() * 34)
      trees.push([
        at,
        ['oak', 'pine', 'oak', 'cedar'][Math.floor(random() * 4)],
        (s ? 0.8 : 0.62) + random() * 0.4,
        s,
        random(),
      ]);
  });
  function tree(x, kind, a, b, k, seed) {
    const c = LIGHT[dark() ? 'night' : 'day'],
      r = rng(1 + Math.floor(seed * 1e6));
    x.fillStyle = c.bark[kind];
    if (kind === 'oak') {
      x.beginPath();
      x.moveTo(a - 1.2 * k, b);
      x.lineTo(a - 0.6 * k, b - 17 * k);
      x.lineTo(a + 0.6 * k, b - 17 * k);
      x.lineTo(a + 1.2 * k, b);
      x.fill();
      // a round crown: dark leaves below, light ones on top
      const leaves = Array.from({ length: 26 }, () => [(r() - 0.5) * 25, 16 + r() * 19, 2.6 + r() * 3]);
      c.leaf.oak.forEach((color, i) =>
        leaves.forEach(([p, q, size]) =>
          disc(x, a + (p - i) * k, b - (q + i * 1.5) * k, (size + 2.4 - i * 1.5) * k, color),
        ),
      );
      return;
    }
    const tall = kind === 'pine' ? 112 : 74,
      low = kind === 'pine' ? 34 : 9,
      broad = kind === 'pine' ? 12 : 10.5;
    x.beginPath();
    x.moveTo(a - 1.7 * k, b);
    x.lineTo(a, b - tall * k);
    x.lineTo(a + 1.7 * k, b);
    x.fill();
    x.fillStyle = c.leaf[kind];
    for (let q = low; q < tall; q += 5) {
      const half = broad * (1 - (q - low) / (tall - low + 8)) * (0.8 + r() * 0.35);
      x.beginPath();
      x.moveTo(a - half * k, b - (q - 1.6) * k);
      x.quadraticCurveTo(a, b - (q + 1) * k, a + half * k, b - (q - 1.6) * k);
      x.lineTo(a, b - (q + 9.5) * k);
      x.fill();
    }
  }

  // ---------- a car of 1913, in front of the office where every driver had to stop
  function car(x, a, b, k) {
    const at = (p, q) => [a + p * k, b - q * k],
      fill = (color, ...points) => {
        x.fillStyle = color;
        x.beginPath();
        points.forEach(p => x.lineTo(...at(...p)));
        x.fill();
      },
      night = dark(),
      body = night ? '#1d2a33' : '#27404d';
    fill(night ? '#2c2b28' : '#4d453b', [2.6, 6.6], [10, 6.9], [10.2, 6.4], [2.6, 6.2]);
    fill(body, [2.4, 4.3], [3.2, 4.3], [3.2, 6.3], [2.7, 6.3]);
    fill(body, [0.4, 1.8], [0.6, 4], [4.2, 4.2], [7.2, 3.9], [7.6, 3.5], [11, 3.4], [11.2, 1.8]);
    fill(night ? '#59686b' : '#c9d6d6', [7.2, 3.9], [7.5, 3.9], [8, 6.5], [7.7, 6.5]);
    for (const p of [2.4, 9.4]) {
      disc(x, ...at(p, 1.4), 1.45 * k, '#1c1a18');
      disc(x, ...at(p, 1.4), 1.1 * k, night ? '#5b5346' : '#c9b78f');
      x.strokeStyle = '#4b3d2c';
      x.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const t = (i * Math.PI) / 5;
        x.beginPath();
        x.moveTo(...at(p + 1.1 * Math.cos(t), 1.4 + 1.1 * Math.sin(t)));
        x.lineTo(...at(p - 1.1 * Math.cos(t), 1.4 - 1.1 * Math.sin(t)));
        x.stroke();
      }
    }
  }

  // ---------- one side of the street, moved by dx while we turn
  function paint(x, W, Hh, s, dx) {
    const c = LIGHT[dark() ? 'night' : 'day'],
      k = scale(W, Hh),
      floor = ground(Hh),
      chosen = DOORS[door];
    x.save();
    x.translate(dx, 0);
    x.beginPath();
    x.rect(0, 0, W, Hh);
    x.clip();
    x.drawImage(
      keep('back' + s, W, Hh, y => backdrop(y, W, Hh, s)),
      0,
      0,
      W,
      Hh,
    );
    trees.forEach(([at, kind, size, where, seed]) => {
      const a = left(at, 0, 0.92, s, W, k);
      if (where === s && a > -120 && a < W + 120) tree(x, kind, a, floor - 3, k * size, seed);
    });
    // the street: planks along the houses, dust, and the tracks of wheels
    const dust = x.createLinearGradient(0, floor, 0, Hh);
    dust.addColorStop(0, c.dust[0]);
    dust.addColorStop(1, c.dust[1]);
    x.fillStyle = dust;
    x.fillRect(0, floor, W, Hh - floor);
    if (!s) {
      // the bank of the river below the far end of the hotel
      const [a, end] = [left(746, 0, 1, s, W, k), left(1100, 0, 1, s, W, k)];
      x.fillStyle = c.water;
      x.beginPath();
      x.moveTo(a, floor);
      x.lineTo(a + 3 * k, floor + 5 * k);
      x.lineTo(end, floor + 5 * k);
      x.lineTo(end, floor);
      x.fill();
    }
    x.fillStyle = c.walk;
    const [w0, w1] = [left(20, 0, 1, s, W, k), left(740, 0, 1, s, W, k)].sort((p, q) => p - q);
    x.fillRect(w0, floor, w1 - w0, 1.3 * k);
    x.strokeStyle = 'rgba(30,20,10,.3)';
    x.lineWidth = 1;
    x.beginPath();
    for (let a = w0; a < w1; a += 1.6 * k)
      if (a > 0 && a < W) {
        x.moveTo(a, floor);
        x.lineTo(a, floor + 1.3 * k);
      }
    x.stroke();
    [0.42, 0.52, 0.68, 0.82].forEach(q => {
      x.strokeStyle = 'rgba(70,48,22,.16)';
      x.lineWidth = 3 + q * 4;
      x.beginPath();
      for (let a = -20; a <= W + 20; a += 20)
        x.lineTo(a, floor + (Hh - floor) * q + 2 * Math.sin((a + (s ? 1 : -1) * -cam * k * (1 + q * 0.3)) / 90));
      x.stroke();
    });
    const pebbles = rng(5);
    for (let i = 0; i < 260; i++) {
      const [at, q, r] = [pebbles() * 1500 - 350, pebbles(), pebbles()],
        a = left(at, 0, 1 + q * 0.3, s, W, k);
      if (a > -4 && a < W + 4) {
        x.fillStyle = r < 0.5 ? 'rgba(255,248,226,.35)' : 'rgba(60,42,22,.3)';
        x.fillRect(a, floor + 1.6 * k + q * (Hh - floor - 1.6 * k), 1.5 + r * 2.5, 1.2 + r);
      }
    }
    // the houses, the farthest first
    const here = SIDES[s].doors.map(([key]) => DOORS.find(d => d.key === key)).sort((p, q) => p.near - q.near),
      names = [];
    here.forEach(d => {
      const [wide, tall] = FRONTS[d.key],
        size = k * d.near,
        a = left(d.at, wide, d.near, s, W, k),
        b = floor - (1 - d.near) * 60;
      if (a > W + 90 || a + wide * size < -90) return;
      const [pad, up, down] = [10, tall + 3, 11],
        w = (wide + 2 * pad + 8) * size,
        h = (up + down) * size;
      x.drawImage(
        keep(d.key, w, h, y => drawFront(y, d.key, pad * size, up * size, size, dark())),
        a - pad * size,
        b - up * size,
        w,
        h,
      );
      names.push([d, a + (wide * size) / 2, Math.max(52, b - ({ cedar: 33, office: 31 }[d.key] || tall + 2.5) * size)]);
    });
    if (!s) car(x, left(196, 0, 1.08, s, W, k), floor + 3.4 * k, k * 1.08);
    // somebody to compare the houses with
    const [wide] = FRONTS[chosen.key];
    if (chosen.side === s) {
      const a = left(chosen.at, wide, chosen.near, s, W, k) + wide * k * chosen.near * 0.5 + 9 * k;
      visitor(x, a, floor + 2.4 * k, 5.6 * k * 1.05, { coat: dark() ? '#2f3f4e' : '#3f5a72', skin: '#c99872', hair: '#3a2a20', hat: '#6b5234' }); // prettier-ignore
    }
    // names, the chosen one first and larger
    const placed = [];
    names.sort((p, q) => (q[0] === chosen) - (p[0] === chosen));
    names.forEach(([d, a, b]) => {
      const mine = d === chosen,
        size = mine ? 21 : 16;
      x.font = `650 ${size}px 'National Park',sans-serif`;
      const half = x.measureText(OLD[d.key][0]).width / 2 + 5,
        spot = clamp(a, half + 6, W - half - 6);
      if (a < -10 || a > W + 10) return;
      const box = [spot - half, b - size, spot + half, b + 6];
      if (placed.some(o => box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1])) return;
      placed.push(box);
      words(x, OLD[d.key][0], spot, b, { s: size, w: 650, f: "'National Park',sans-serif", a: 'center', c: c.ink, halo: c.halo }); // prettier-ignore
    });
    const { X, Y } = angles(W, Hh, s),
      [far, az] = s ? ['Glacier Point', 132] : ['Yosemite Falls', FALL[0]],
      [a, b] = [X(az), Y(height(az)) - 12],
      hidden = trees.some(([at, , , where]) => where === s && Math.abs(left(at, 0, 0.92, s, W, k) - a) < 85),
      under = placed.some(o => a - 60 < o[2] && a + 60 > o[0] && b - 16 < o[3] && b + 6 > o[1]);
    if (!hidden && !under && a > 56 && a < W - 56) words(x, far, a, b, { s: 15, a: 'center', c: c.ink, halo: c.halo });
    words(x, SIDES[s].toward, 14, 26, { s: 16, w: 600, c: c.ink, halo: c.halo });
    words(x, 'Our drawing, to scale', 14, Hh - 11, { s: 15, w: 500, c: c.ink, halo: c.halo });
    x.restore();
  }
  function draw(x, W, Hh) {
    if (turn === null) return paint(x, W, Hh, side, 0);
    const t = turn * turn * (3 - 2 * turn);
    paint(x, W, Hh, 1 - side, -t * W);
    paint(x, W, Hh, side, (1 - t) * W);
  }

  // ---------- walking
  let raf = 0;
  function walk(to, around) {
    cancelAnimationFrame(raf);
    const from = cam,
      far = Math.abs(to - from),
      lasts = clamp(far * 5, 450, 1500);
    if (calm()) {
      cam = to;
      turn = null;
      return g.redraw();
    }
    let t0 = null;
    const step = now => {
      t0 ??= now;
      const t = Math.min(1, (now - t0) / lasts);
      cam = from + (to - from) * t * t * (3 - 2 * t);
      turn = around && t < 1 ? t : null;
      g.redraw();
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  A.on(() => cancelAnimationFrame(raf));
  // the door on the other side that is closest to where we stand
  function across() {
    const other = DOORS.filter(d => d.side !== side).sort(
      (p, q) => Math.abs(middle(p) - cam) - Math.abs(middle(q) - cam),
    )[0];
    return DOORS.indexOf(other);
  }
  function choose(i, stay) {
    const d = DOORS[i];
    if (!d) return;
    const around = d.side !== side;
    door = i;
    side = d.side;
    write(d);
    walk(stay && Math.abs(middle(d) - cam) < 40 ? cam : middle(d), around);
  }
  function write(d) {
    const [name, from, to, what, end] = OLD[d.key];
    words1.textContent = '';
    H('p', { class: 'al-when' }, words1, to ? `${from} to ${to}` : `Since ${from}`);
    H('h3', {}, words1, d.key === 'sentinel' ? 'River Cottage and Sentinel Hotel' : name);
    H('p', {}, words1, what);
    H('h4', {}, words1, 'How it looked');
    H(
      'p',
      {},
      words1,
      d.look + (GUESS.includes(d.key) ? ' We found no more about its front. The drawing is a guess.' : ''),
    );
    H('h4', {}, words1, 'What became of it');
    H('p', {}, words1, end);
    words1.scrollTop = 0;
    count.textContent = `${DOORS.indexOf(d) + 1} of ${DOORS.length}`;
    back.disabled = d === DOORS[0];
    next.disabled = d === DOORS.at(-1);
  }

  // ---------- a hand pulls the street along; a tap opens the card of a house
  let hand = null;
  g.cv.style.touchAction = 'pan-y';
  g.cv.style.cursor = 'grab';
  g.cv.addEventListener('pointerdown', e => {
    hand = { x: e.clientX, cam, moved: false };
    g.cv.setPointerCapture(e.pointerId);
  });
  g.cv.addEventListener('pointermove', e => {
    if (!hand) return;
    const dx = e.clientX - hand.x;
    if (!hand.moved && Math.abs(dx) < 6) return;
    hand.moved = true;
    cancelAnimationFrame(raf);
    turn = null;
    cam = clamp(hand.cam + ((side ? 1 : -1) * dx) / scale(g.W, g.H), side ? -140 : 40, side ? 760 : 740);
    g.redraw();
  });
  g.cv.addEventListener('pointercancel', () => (hand = null));
  g.cv.addEventListener('pointerup', e => {
    if (!hand) return;
    const { moved } = hand,
      [a] = g.pos(e),
      k = scale(g.W, g.H);
    hand = null;
    const inside = d => {
        const p = left(d.at, width(d), d.near, side, g.W, k);
        return a > p - 6 && a < p + width(d) * k * d.near + 6;
      },
      near = DOORS.filter(d => d.side === side).sort((p, q) => Math.abs(middle(p) - cam) - Math.abs(middle(q) - cam)),
      hit = moved ? near[0] : near.filter(inside).sort((p, q) => q.near - p.near)[0];
    if (!hit) return;
    if (!moved) return choose(DOORS.indexOf(hit));
    door = DOORS.indexOf(hit);
    write(hit);
    g.redraw();
  });

  cam = middle(DOORS[0]);
  write(DOORS[0]);
}
