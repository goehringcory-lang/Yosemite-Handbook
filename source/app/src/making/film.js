// The film "How Yosemite formed", and a magma chamber to fill by hand.
// The film can be played, or pulled back and forth on its timeline or on the picture itself.
import { H } from '../chart.js';
import { env, canvas, calm, covered } from '../kit.js';
import { CHAPTERS, chapterAt, time, at, ageInWords, clamp, smooth } from './story.js';
import { Section } from './section.js';
import { Valley } from './valley.js';
import { chamber } from './chamber.js';

const SECONDS = 90; // the length of the film
const OPENING = at('repeat', 0.33); // the picture that is shown before anyone presses Play
// a color for each chapter: water, plate, hot rock, cold rock, worn land, river, ice, forest
const TONES = {
  sea: '#2f6f8f',
  plate: '#3c4f52',
  first: '#b8501c',
  repeat: '#d06a1a',
  quiet: '#6f6a66',
  worn: '#8a6d4b',
  tilt: '#74553a',
  river: '#2c7a74',
  ice: '#4f86ad',
  today: '#4a7a3a',
};
let valley = null; // worked out once, and kept

function film() {
  const { A, D } = env,
    section = new Section();
  let p = OPENING,
    playing = false,
    touched = false,
    moved = 0, // when the timeline moved last
    measured = -1e9, // when the headline and the buttons over the picture were measured last
    shown = '',
    spare = null; // a second canvas for the moment when one view gives way to the other
  const parts = {};
  A.room(310); // the words under the film belong to it, and have to stay in sight

  A.pane(host => {
    const big = H('button', { type: 'button', class: 'filmplay' }, host, 'Play the film'),
      hint = H('p', { class: 'filmhint' }, host, 'Or pull the picture sideways');
    parts.big = big;
    parts.hint = hint;
    const g = (parts.g = canvas(host, draw, { 'aria-label': 'Moving picture: how Yosemite formed' }));
    host.prepend(g.cv);
    g.cv.classList.add('pull');
    big.addEventListener('click', () => {
      set(0);
      play(true);
    });
    // pull the picture sideways
    let from = null;
    g.cv.addEventListener('pointerdown', e => {
      from = [e.clientX, p, e.pointerId];
      play(false);
    });
    g.cv.addEventListener('pointermove', e => {
      if (!from) return;
      if (Math.abs(e.clientX - from[0]) > 4 && !g.cv.hasPointerCapture(from[2])) g.cv.setPointerCapture(from[2]);
      set(from[1] + ((e.clientX - from[0]) / g.W) * 0.4);
    });
    for (const name of ['pointerup', 'pointercancel']) g.cv.addEventListener(name, () => (from = null));
  }, 'game film');
  controls();
  text();
  A.on(() => (playing = false));
  if (calm()) parts.g.redraw();
  else parts.g.run();
  if (!valley)
    setTimeout(async () => {
      valley = await Valley.load(D);
      parts.g.redraw();
    }, 60);

  function draw(x, W, Hh, beat) {
    if (!W || !Hh) return;
    const now = performance.now(),
      still = !playing && now - moved > 180,
      turn = smooth(at('river', 0), at('river', 0.09), p); // from the wide cut to the Valley
    if (playing) {
      const step = Math.min(0.1, (now - playing) / 1000) / SECONDS;
      playing = now;
      p = Math.min(1, p + step);
      moved = now;
      if (p >= 1) play(false);
      text();
    }
    section.covered = !touched && W < 560; // the play button and its line of help lie over the picture
    if (now - measured > 250) {
      measured = now;
      section.over = covered(x.canvas, touched ? '' : '.filmplay, .filmhint');
    }
    if (turn < 1 || !valley) section.draw(x, W, Hh, valley ? p : Math.min(p, at('river', 0.05)), beat);
    if (turn > 0 && valley) {
      if (turn < 1) {
        // keep the first view, draw the second, and lay the first over it, half gone
        spare = spare || document.createElement('canvas');
        spare.width = x.canvas.width;
        spare.height = x.canvas.height;
        spare.getContext('2d').drawImage(x.canvas, 0, 0);
      }
      valley.over = section.over;
      valley.draw(x, W, Hh, p, beat, still ? 1.5 : 1);
      if (turn < 1) {
        x.globalAlpha = 1 - turn;
        x.drawImage(spare, 0, 0, W, Hh);
        x.globalAlpha = 1;
      }
    }
    // a still picture gets its sharp version a moment after the timeline stops
    if (calm() && !still && !playing) setTimeout(() => parts.g.redraw(), 220);
    if (calm() && playing) requestAnimationFrame(() => parts.g.redraw());
  }
  function set(v) {
    touch();
    p = clamp(v);
    moved = performance.now();
    text();
    if (calm()) parts.g.redraw();
  }
  function touch() {
    if (touched) return;
    touched = true;
    measured = -1e9;
    parts.big.remove();
    parts.hint.remove();
  }
  function play(on) {
    if (on) touch();
    playing = on ? performance.now() : false;
    parts.play.textContent = on ? 'Pause' : 'Play';
    if (on && p >= 1) p = 0;
    if (calm()) parts.g.redraw();
  }
  function controls() {
    const ctl = A.btn('Play', () => play(!playing), true).parentNode;
    parts.play = ctl.lastChild;
    const jump = by => {
      const i = CHAPTERS.indexOf(chapterAt(p)) + by;
      play(false);
      set(CHAPTERS[clamp(i, 0, CHAPTERS.length - 1)].from + 0.0005);
    };
    A.btn('Back', () => jump(p - chapterAt(p).from > 0.012 ? 0 : -1));
    A.btn('Next', () => jump(1));
    // the timeline: a part for each chapter, with the browser's own slider on top of it
    const rib = H('div', { class: 'rib' });
    ctl.prepend(rib);
    const row = H('div', { class: 'ribs', 'aria-hidden': 'true' }, rib);
    CHAPTERS.forEach(c =>
      H('b', {}, H('i', { style: `flex:${c.long} 0 0;background:${TONES[c.id]}`, 'data-c': c.id }, row), c.name),
    );
    parts.dim = H('u', { 'aria-hidden': 'true' }, rib);
    parts.range = H('input', { type: 'range', min: 0, max: 1000, step: 1, 'aria-label': 'Time' }, rib);
    parts.range.addEventListener('input', () => {
      play(false);
      set(parts.range.value / 1000);
    });
    parts.row = row;
    // the same chapters as long as they really were
    const real = H('div', { class: 'real' }, ctl);
    H('span', {}, real, 'As long as it really took');
    const bar = H('div', { class: 'reals', role: 'img', 'aria-label': 'The same ten parts at true scale' }, real);
    CHAPTERS.forEach(c => {
      const [a, b] = [c.clock[0][1], c.clock.at(-1)[1]];
      H('i', { style: `flex:${a - b} 0 0;background:${TONES[c.id]}` }, bar);
    });
    parts.mark = H('u', {}, bar);
    // words: all ten texts lie on top of each other, so that the picture keeps its size
    parts.words = H('div', { class: 'filmt' }, ctl);
    CHAPTERS.forEach(c => {
      const d = H('div', { 'data-c': c.id }, parts.words);
      H('p', {}, d, c.text);
      H('p', { class: 'dim' }, d, c.sure);
    });
    A.table(
      ['When', 'What happened', 'How sure'],
      CHAPTERS.map(c => {
        const [a, b] = [c.clock[0][1], c.clock.at(-1)[1]];
        return [
          b ? `${ageInWords(a)} to ${ageInWords(b).toLowerCase()}` : `${ageInWords(a)} to today`,
          `${c.title}. ${c.text}`,
          c.sure,
        ];
      }),
      'the ten parts',
    );
  }
  function text() {
    const c = chapterAt(p),
      age = ageInWords(time(p));
    parts.range.value = Math.round(p * 1000);
    parts.range.setAttribute('aria-valuetext', `${age}. ${c.title}`);
    parts.dim.style.left = p * 100 + '%';
    parts.mark.style.left = clamp((500 - time(p)) / 500) * 100 + '%';
    if (shown !== age + c.id) A.read(age, c.title);
    if (!shown.endsWith(c.id))
      [...parts.row.children, ...parts.words.children].forEach(e => e.classList.toggle('on', e.dataset.c === c.id));
    shown = age + c.id;
  }
}

export const MS = { making_film: film, making_chamber: chamber };
