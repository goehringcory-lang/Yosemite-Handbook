// A magma chamber to fill by hand. Every batch cools. A new batch heats the ones beside it.
// The numbers are a simple model: a batch loses heat at the speed of a ball of rock of its size, and shares some of it.
import { H, fmt } from '../chart.js';
import { env, canvas, calm } from '../kit.js';
import { Lava, Lens } from './lava.js';
import { clamp, smooth, mix } from './story.js';

const HOT = 850, // degrees Celsius when a batch arrives
  ROCK = 300, // the rock around it, miles down
  SOLID = 680, // below this everything is stone
  COOL = 130000, // years in which a batch loses about two thirds of its heat
  GOAL = 1e6; // years to keep some of it molten
const fahrenheit = c => Math.round((c * 1.8 + 32) / 10) * 10;
const GRANITE = [196, 188, 178];

export function chamber() {
  const { A } = env,
    lava = new Lava(),
    lens = new Lens(),
    batches = []; // each: where it goes, when it came, its heat above the rock around it
  let years = 0,
    speed = 12000, // years a second
    last = 0,
    out = 0, // the year in which everything had turned to stone
    numbers;
  const melt = b => clamp((ROCK + b.heat - SOLID) / (HOT - SOLID)),
    share = () =>
      batches.length
        ? batches.reduce((s, b) => s + melt(b) * b.r ** 2, 0) / batches.reduce((s, b) => s + b.r ** 2, 0)
        : 0;

  function push() {
    if (out) {
      batches.length = years = out = 0;
    }
    const i = batches.length,
      a = i * 2.4,
      d = 0.62 * Math.sqrt(i),
      b = {
        x: d * Math.cos(a) * 1.45,
        z: d * Math.sin(a) * 0.62,
        r: 1.02 + 0.2 * ((i * 0.618) % 1),
        at: years,
        heat: HOT - ROCK,
        i,
      };
    // newcomers come up the middle and push the older ones aside
    batches.forEach(o => {
      const near = Math.exp(-((o.x - b.x * 0.4) ** 2 + (o.z - b.z * 0.4) ** 2) / 3.2);
      o.heat = Math.min(HOT - ROCK, o.heat + 0.42 * near * (HOT - ROCK - o.heat) + 26 * near);
    });
    batches.push(b);
    if (batches.length === 1) A.legend([]);
    say();
  }
  function pass(dt) {
    if (!batches.length) return;
    // a bigger crowd keeps itself warm
    const slow = 1 + 0.09 * Math.min(14, batches.length);
    batches.forEach(b => (b.heat *= Math.exp(-dt / (COOL * slow))));
    if (out) return; // stone: it only turns gray now
    years += dt;
    if (share() < 0.004) out = years;
    say();
  }
  function say() {
    const m = share(),
      hottest = batches.length ? Math.max(...batches.map(b => b.heat)) + ROCK : ROCK;
    A.read(
      !batches.length
        ? 'Can you keep it molten for a million years?'
        : out
          ? out >= GOAL
            ? 'You did it. It stayed partly molten for over a million years'
            : `Solid rock after ${fmt(Math.round(out / 10000) * 10000)} years`
          : `${fmt(Math.round(years / 10000) * 10000)} years`,
      !batches.length
        ? 'Push in a batch of magma, watch it cool, and push in the next one before it turns to stone.'
        : out
          ? `${batches.length} ${batches.length === 1 ? 'batch' : 'batches'}. Push in a new batch to start again.`
          : `${batches.length} ${batches.length === 1 ? 'batch' : 'batches'}. Hottest part: about ${fmt(fahrenheit(hottest))} °F.`,
    );
    if (numbers) numbers.textContent = `${Math.round(m * 100)}% molten`;
  }
  const g = {};
  A.pane(host => {
    Object.assign(g, { c: canvas(host, draw, { 'aria-label': 'A magma chamber that cools' }) });
  }, 'game film');
  A.btn('Push in hot magma', push, true);
  A.btn('Let 100,000 years pass', () => {
    for (let i = 0; i < 10; i++) pass(10000);
    g.c.redraw();
  });
  A.seg(
    [
      ['0', 'Stop time'],
      ['12000', 'Slow'],
      ['40000', 'Fast'],
    ],
    calm() ? '0' : '12000',
    v => (speed = +v),
  );
  numbers = H('strong', { class: 'molten' }, document.querySelector('#ctl'));
  A.note(
    'A simple model to play with, not a measurement. In the real chamber under Tuolumne, batches kept coming for about 10 million years.',
  );
  if (calm()) speed = 0;
  say();
  g.c.run();

  function draw(x, W, Hh, beat) {
    const now = performance.now();
    if (last && speed) pass(Math.min(0.1, (now - last) / 1000) * speed);
    last = now;
    const scale = Math.min(W / 11, Hh / 6.4),
      left = -W / 2 / scale,
      top = (-Hh * 0.52) / scale;
    // the rock around it
    const q = x.createLinearGradient(0, 0, 0, Hh);
    q.addColorStop(0, '#8a7762');
    q.addColorStop(1, '#54463b');
    x.fillStyle = q;
    x.fillRect(0, 0, W, Hh);
    x.lineWidth = Hh * 0.05;
    for (let k = -2; k < 26; k++) {
      x.strokeStyle = k % 2 ? 'rgba(255,240,214,.10)' : 'rgba(30,20,14,.13)';
      x.beginPath();
      for (let a = 0; a <= W; a += 14)
        x.lineTo(
          a,
          (k * Hh) / 20 + Hh * 0.03 * Math.sin(a / (W * 0.09) + k * 0.4) + Hh * 0.014 * Math.sin(a / (W * 0.035) + k),
        );
      x.stroke();
    }
    const m = share(),
      drops = batches.map(b => {
        const age = years - b.at,
          grown = 1 - (1 - clamp(speed ? age / (speed * 1.1) : 1)) ** 3,
          stir = 0.16 * clamp((b.heat + ROCK - SOLID) / 170);
        return {
          x: b.x * grown + stir * Math.sin(beat * 1.1 + b.i * 2.1),
          z: b.z + 3.4 * (1 - grown) + stir * Math.cos(beat * 0.9 + b.i),
          r: b.r * mix(0.45, 1, grown),
          heat: clamp((b.heat + ROCK - 560) / (HOT - 560)),
        };
      });
    // drops that rise and sink while there is melt
    if (m > 0.05)
      for (let i = 0; i < 9; i++) {
        const k = (beat * 0.08 * (1 + (i % 3) * 0.2) + i / 9) % 1,
          turn = smooth(0.42, 0.95, k),
          side = i % 2 ? 1 : -1;
        drops.push({
          x: side * (0.2 + 1.6 * turn) * Math.sqrt(Math.min(1.6, batches.length / 6)),
          z: 1.1 - 2.1 * Math.sin(k * Math.PI),
          r: (0.22 + 0.16 * ((i * 0.37) % 1)) * smooth(0.02, 0.3, m) * smooth(0, 0.08, k) * smooth(1, 0.9, k),
          heat: mix(1.04, 0.6, turn),
        });
      }
    const small = Math.min(1, 330 / W);
    lava.paint([{ color: GRANITE, drops }], {
      width: Math.round(W * small),
      height: Math.round(Hh * small),
      left,
      top,
      scale: scale * small,
      lift: () => 0,
    });
    lava.show(x, W, Hh, 0.55);
    if (!batches.length) return;
    // crystals under a lens
    const r = clamp(Math.min(W, Hh) * 0.15, 44, 88),
      a = W - r - 18,
      b = r + 16,
      c = lens.draw(clamp(1.08 - m, 0.1, 1), m);
    x.save();
    x.beginPath();
    x.arc(a, b, r, 0, 7);
    x.save();
    x.clip();
    x.drawImage(c, a - r, b - r, 2 * r, 2 * r);
    x.restore();
    x.lineWidth = 5;
    x.strokeStyle = '#f4efe4';
    x.stroke();
    x.font = "650 16px 'Source Sans 3',sans-serif";
    x.textAlign = 'right';
    x.lineJoin = 'round';
    x.lineWidth = 4;
    x.strokeStyle = 'rgba(24,15,10,.78)';
    x.fillStyle = '#fff';
    const t = m > 0.72 ? 'Mostly melt' : m > 0.12 ? 'Crystals grow' : 'Solid granite';
    x.strokeText(t, W - 18, b + r + 24);
    x.fillText(t, W - 18, b + r + 24);
    x.restore();
  }
}
