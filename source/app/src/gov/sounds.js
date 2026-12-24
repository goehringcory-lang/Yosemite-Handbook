// Recorded sounds of the park, drawn as mountains: low notes on the left, high notes on the right, loud is tall.
import { H } from '../chart.js';
import { LZ, file } from '../data.js';
import { alive, canvas, words, calm, clamp, audio } from '../kit.js';
import { A } from '../tool.js';

const HALO = 'rgba(4,9,14,.92)',
  RATE = 44100,
  SIZE = 2048, // samples in one spectrum
  LOW = 90, // hertz
  HIGH = 11000,
  COLS = 150,
  AHEAD = 5.2, // seconds of sound that stand behind the front row, fewer if the sound is shorter
  // small drawings for the sounds that have no photo, on a square of 24 by 24
  SIGNS = {
    bee: '<ellipse cx="12" cy="14.500" rx="3.800" ry="5.500"/><path d="M8.400 12.700h7.200M8.400 16.300h7.200M10.300 9.200 8.800 6M13.700 9.200 15.200 6M8.600 11.500C5 7.500 2 9.500 3 12s4 1 5.300.200M15.400 11.500C19 7.500 22 9.500 21 12s-4 1-5.300.200"/>',
    hopper:
      '<path d="M2.500 16c3-3.500 8-5 14-4 2.500.400 4 1.700 4 3s-1.500 2-3.500 2H7c-2 0-3.500-.300-4.500-1zM8 16l3.500-9.500L14 19M18.500 12l2.500-5.500M17 17l1.500 3M11 17l-1 3"/>',
    poorwill:
      '<path d="M15.500 3.500a8.500 8.500 0 1 0 5.200 11.300A7 7 0 0 1 15.500 3.500z"/><path d="M18.500 4.500v3M17 6h3"/>',
    thunder: '<path d="M13.500 2.500 6 13.500h5L9.500 21.500l8.500-11.500h-5.500z"/>',
    rock: '<path d="M2.500 21.500V4l4.500-1.500 1.500 6-1.500 5 2 8zM13 4.500l4-.500.500 3.500-3.500 1zM17 11l4 .500-.500 4-4-.500zM12 17l3 .500.500 3.500H11z"/>',
    stream:
      '<path d="M2.500 7.500c3.200-3 6.300 3 9.500 0s6.300 3 9.500 0M2.500 12.500c3.200-3 6.300 3 9.500 0s6.300 3 9.500 0M2.500 17.500c3.200-3 6.300 3 9.500 0s6.300 3 9.500 0"/>',
    rain: '<path d="M7 13.500a4 4 0 0 1-.200-8A6 6 0 0 1 18 7a3.300 3.300 0 0 1 .300 6.500zM8.500 16.500l-1 3.500M12.500 16.500l-1 4.500M16.500 16.500l-1 3.500"/>',
    heli: '<path d="M3 4.500h15M10.500 4.500v3.500M4 13c0-3 2.500-5 5.500-5h2c3 0 4.500 1.800 5 4l5.500-1.500V14l-6 .500c-.800 1.500-2 2-3.500 2H7.500C5.500 16.500 4 15 4 13zM5 20h11M8 16.500V20M13 16.500V20M9.500 8v4.500H4.200"/>',
    jet: '<path d="M12 2c1.100 1.800 1.500 4 1.500 6.500L21.500 15v2l-8-2.500-.500 4.500 2.500 2V22L12 21l-3.500 1v-1l2.500-2-.500-4.500-8 2.500v-2l8-6.500C10.500 6 10.900 3.800 12 2z"/>',
    harmonica:
      '<rect x="2" y="7.500" width="20" height="9" rx="2"/><path d="M5.500 10.500v3M8.700 10.500v3M12 10.500v3M15.300 10.500v3M18.500 10.500v3"/>',
  };

// how much of every pitch there is at every moment, 0 to 1
export function spectra(sound, steady) {
  const d = sound.getChannelData(0),
    span = clamp(sound.duration, 2.6, AHEAD), // seconds from the front row to the last one
    rows = 125 / span, // spectra in one second
    n = Math.max(1, Math.floor(sound.duration * rows)),
    out = new Float32Array(n * COLS),
    re = new Float32Array(SIZE),
    im = new Float32Array(SIZE),
    cos = new Float32Array(SIZE / 2),
    sin = new Float32Array(SIZE / 2),
    flip = new Uint16Array(SIZE),
    bits = Math.log2(SIZE);
  for (let i = 0; i < SIZE / 2; i++)
    [cos[i], sin[i]] = [Math.cos((2 * Math.PI * i) / SIZE), -Math.sin((2 * Math.PI * i) / SIZE)];
  for (let i = 0; i < SIZE; i++) for (let b = 0; b < bits; b++) if (i & (1 << b)) flip[i] |= 1 << (bits - 1 - b);
  const at = [...Array(COLS + 1)].map((_, c) => (LOW * (HIGH / LOW) ** (c / COLS) * SIZE) / RATE);
  for (let r = 0; r < n; r++) {
    const s = Math.floor((r / rows) * RATE) - SIZE / 2;
    for (let i = 0; i < SIZE; i++) {
      re[flip[i]] = (d[s + i] || 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / SIZE));
      im[i] = 0;
    }
    for (let m = 2; m <= SIZE; m *= 2)
      for (let i = 0, g = SIZE / m; i < SIZE; i += m)
        for (let j = 0; j < m / 2; j++) {
          const a = i + j,
            b = a + m / 2,
            [c, q] = [cos[j * g], sin[j * g]],
            u = re[b] * c - im[b] * q,
            v = re[b] * q + im[b] * c;
          re[b] = re[a] - u;
          im[b] = im[a] - v;
          re[a] += u;
          im[a] += v;
        }
    for (let c = 0; c < COLS; c++) {
      let top = 0;
      const a = at[c],
        b = at[c + 1];
      if (b - a < 1) {
        const i = Math.floor(a),
          p = k => re[k] ** 2 + im[k] ** 2;
        top = p(i) + (p(i + 1) - p(i)) * (a - i);
      } else for (let i = Math.floor(a); i < b; i++) top = Math.max(top, re[i] ** 2 + im[i] ** 2);
      out[r * COLS + c] = 10 * Math.log10(top + 1e-9);
    }
  }
  // what is 48 decibels below the loudest moment is not drawn
  const deep = Float32Array.from(out).sort()[Math.floor(out.length * 0.9992)] - 48;
  for (let i = 0; i < out.length; i++) out[i] = Math.max(out[i], deep);
  // a steady hiss of wind or water is taken off, unless it is the sound itself
  if (!steady)
    for (let c = 0; c < COLS; c++) {
      const v = [];
      for (let r = 0; r < n; r++) v.push(out[r * COLS + c]);
      const floor = v.sort((a, b) => a - b)[Math.floor(n * 0.3)] + 4;
      for (let r = 0; r < n; r++) out[r * COLS + c] = Math.max(out[r * COLS + c] - floor, 0);
    }
  const all = Float32Array.from(out).sort(),
    top = all[Math.floor(all.length * 0.9992)],
    low = steady ? all[Math.floor(all.length * 0.05)] : 0;
  for (let i = 0; i < out.length; i++) out[i] = clamp((out[i] - low) / (top - low || 1), 0, 1) ** (steady ? 2.2 : 1.7);
  return { v: out, n, rows, span };
}

export async function sounds(arg) {
  const open = alive(),
    S = LZ('sounds').list,
    face = latin => latin && (LZ('sp').sp.find(p => p.s === latin)?.p || LZ('field').p[latin]?.p);
  let g = null,
    at = Math.max(
      0,
      S.findIndex(s => s.k === arg),
    ),
    land = null, // the mountains of the sound that is chosen
    sound = null,
    node = null,
    start = 0,
    t = 0, // seconds, the front row
    grow = 0,
    last = 0,
    button = null,
    idle = !calm(), // until somebody listens, the mountains come closer without a sound
    chips = [];
  const ready = new Map();
  const load = async s => {
    if (!ready.has(s)) {
      const b = await file(s.a),
        Off = window.OfflineAudioContext || window.webkitOfflineAudioContext,
        buffer = await new Promise((yes, no) => new Off(1, 1, RATE).decodeAudioData(b.buffer, yes, no)?.catch?.(no));
      ready.set(s, { buffer, land: spectra(buffer, s.steady) });
    }
    return ready.get(s);
  };
  const tint = (x, W) => {
    const f = x.createLinearGradient(0, 0, W, 0);
    [
      [0, '#ff8a4c'],
      [0.3, '#ffc65c'],
      [0.55, '#7be3b0'],
      [0.78, '#66c7ff'],
      [1, '#a99bff'],
    ].forEach(([a, c]) => f.addColorStop(a, c));
    return f;
  };
  const line = new Float32Array(COLS);
  const draw = (x, W, Hh) => {
    const now = performance.now(),
      dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!W || !Hh) return;
    const small = W < 700;
    grow = calm() ? 1 : Math.min(1, grow + dt / 1.3);
    if (node) t = audio().currentTime - start;
    else if (idle && sound) t += dt * 0.6;
    if (sound && t >= sound.duration) stop(true);
    const f = x.createLinearGradient(0, 0, 0, Hh);
    f.addColorStop(0, '#04070d');
    f.addColorStop(0.45, '#0b1420');
    f.addColorStop(1, '#060a10');
    x.fillStyle = f;
    x.fillRect(0, 0, W, Hh);
    if (!land) return;
    const front = Hh - 44,
      sky = Hh * (small ? 0.36 : 0.35),
      tall = Hh * (small ? 0.3 : 0.4),
      wide = W * (small ? 1.12 : 1.06),
      color = tint(x, W),
      { rows, span } = land,
      first = Math.ceil(t * rows),
      many = Math.floor(span * rows);
    x.lineJoin = 'round';
    for (let r = Math.min(land.n - 1, first + many); r >= first; r--) {
      const s = ((r / rows - t) * AHEAD) / span,
        k = 1 / (1 + s * 0.62),
        y = sky + (front - sky) * k,
        half = (wide * (0.34 + 0.66 * k)) / 2,
        h = tall * k ** 0.85 * grow,
        fade = clamp((AHEAD - s) / 1.2, 0, 1) * (0.25 + 0.75 * k);
      ridge(x, r * COLS, W / 2 - half, half * 2, y, h);
      x.fillStyle = '#070d15';
      x.globalAlpha = Math.min(1, fade * 2.5);
      x.fill();
      x.fillStyle = color;
      x.globalAlpha = fade * 0.2;
      x.fill();
      x.strokeStyle = color;
      x.globalAlpha = fade;
      x.lineWidth = 0.6 + k * 1.1;
      x.stroke();
    }
    x.globalAlpha = 1;
    // the front row: what sounds right now
    const e = Math.min(land.n - 1, Math.floor(t * rows)),
      q = Math.min(land.n - 1, e + 1),
      m = t * rows - Math.floor(t * rows);
    for (let c = 0; c < COLS; c++) line[c] = land.v[e * COLS + c] * (1 - m) + land.v[q * COLS + c] * m;
    ridge(x, -1, W / 2 - wide / 2, wide, front, tall * grow);
    x.fillStyle = 'rgba(7,13,21,.8)';
    x.fill();
    x.fillStyle = color;
    x.globalAlpha = 0.3;
    x.fill();
    x.globalAlpha = 1;
    x.strokeStyle = node ? '#fff' : color;
    x.shadowColor = node ? 'rgba(255,240,200,.9)' : 'transparent';
    x.shadowBlur = node ? 14 : 0;
    x.lineWidth = 2.4;
    x.stroke();
    x.shadowBlur = 0;
    x.fillStyle = '#060a10';
    x.fillRect(0, front + 1, W, Hh - front);
    scale(x, W, Hh, wide, front, small);
  };
  const ridge = (x, from, left, w, y, h) => {
    const v = from < 0 ? line : land.v,
      o = Math.max(0, from);
    x.beginPath();
    x.moveTo(left - 40, y);
    for (let c = 0; c < COLS; c++) {
      const a = v[o + Math.max(0, c - 1)],
        b = v[o + c],
        d = v[o + Math.min(COLS - 1, c + 1)];
      x.lineTo(left + (c / (COLS - 1)) * w, y - ((a + 2 * b + d) / 4) * h);
    }
    x.lineTo(left + w + 40, y);
  };
  const MARKS = [
    [120, 'a man’s voice'],
    [440, 'the note A'],
    [4186, 'highest piano key'],
  ];
  const scale = (x, W, Hh, wide, front, small) => {
    const X = hz => W / 2 - wide / 2 + (Math.log(hz / LOW) / Math.log(HIGH / LOW)) * wide;
    words(x, 'low', 14, front + 26, { s: 16, w: 700, c: '#ffb27f', halo: HALO });
    words(x, 'high', W - 14, front + 26, { s: 16, w: 700, a: 'right', c: '#c3b9ff', halo: HALO });
    for (const [hz, text] of MARKS) {
      if (small && hz === 440) continue;
      const a = clamp(X(hz), small ? 100 : 120, W - (small ? 118 : 60));
      x.fillStyle = 'rgba(255,255,255,.6)';
      x.fillRect(X(hz) - 0.5, front + 2, 1, 8);
      words(x, text, a, front + 26, { s: 15, w: 600, a: 'center', c: '#dfe9ee', halo: HALO });
    }
  };
  const stop = ended => {
    if (node) {
      node.onended = null;
      try {
        node.stop();
      } catch (e) {
        // it has ended by itself
      }
    }
    node = null;
    if (button) button.textContent = 'Listen';
    if (!ended) return;
    t = grow = 0;
    idle = !calm();
  };
  const play = () => {
    if (node) return stop(false);
    if (idle) t = 0;
    idle = false;
    const c = audio();
    node = c.createBufferSource();
    node.buffer = sound;
    const v = c.createGain();
    v.gain.value = S[at].gain || 1;
    node.connect(v).connect(c.destination);
    start = c.currentTime - t;
    node.start(0, t);
    button.textContent = 'Pause';
  };
  const choose = async (i, listen) => {
    if (listen) audio(); // Safari plays only what a press has started, before anything had to wait
    stop(true);
    at = i;
    const s = S[i];
    chips.forEach((c, j) => c.setAttribute('aria-pressed', j === i));
    // on a phone the faces stand in one long row: the chosen one moves into view
    const row = chips[i].parentNode;
    row.scrollLeft = chips[i].offsetLeft - (row.clientWidth - chips[i].offsetWidth) / 2;
    A.read(s.name, s.line);
    const q = await load(s);
    if (!open() || at !== i) return;
    [sound, land, grow, t] = [q.buffer, q.land, 0, 0];
    if (listen) play();
    g.redraw();
  };

  A.tall(460);
  A.room(430);
  A.pane(h => {
    g = canvas(h, draw, {
      'aria-label':
        'The selected sound drawn as a mountain range, with low notes on the left and high notes on the right',
    });
    const row = H('div', { class: 'faces' }, h);
    chips = S.map((s, i) => {
      const b = H('button', { type: 'button', 'aria-label': s.name, title: s.name, 'aria-pressed': false }, row),
        p = face(s.latin);
      if (p) H('img', { src: p, alt: '' }, b);
      else b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${SIGNS[s.k]}</svg>`;
      b.addEventListener('click', () => choose(i, true));
      return b;
    });
  }, 'opener');
  button = A.btn('Listen', play, true);
  A.btn('Next sound', () => choose((at + 1) % S.length, true));
  A.note(
    'Recorded by the National Park Service. Low notes rise on the left and high notes on the right; louder sounds stand taller. For this handbook, quiet recordings were amplified and wind rumble was filtered out. Listen indoors: park regulations prohibit using a recording to attract wildlife in Yosemite.',
  );
  A.on(() => stop(false));
  await choose(at, false);
  if (open()) g.run();
}
