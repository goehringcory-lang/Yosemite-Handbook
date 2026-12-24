// Ask a question, then wait. You see the group from the front, as you would when you ask. The page measures how long you
// wait before you want to speak. The hands are drawn: they show the idea that more people answer when they get more time.
import { H } from '../chart.js';
import { env, canvas, calm, clamp, dark, rng } from '../kit.js';
import { visitor } from '../people.js';

// five kinds of questions, from easy to deep: name, what it is good for, how much longer people need
const STEPS = [
  ['Look', 'Everyone can answer this question, and nobody can be wrong. Start here.', 0.8],
  ['Remember', 'The answer comes from their own lives. It shows you who is standing in front of you.', 1],
  ['Explain', 'Now they have to think. Let them guess, and wait before giving the answer.', 1.25],
  ['Prove it', 'Send them back to look more closely. This is how a scientist works.', 1.45],
  ['Decide', 'There is no single right answer, and people may disagree. Listen without taking sides.', 1.65],
];
const SUBJECTS = {
  dome: [
    'Half Dome',
    'What shapes do you see up there?',
    'Where have you seen rock like this before?',
    'How could one side of a mountain become so flat?',
    'What can you see from here that supports your idea?',
    'If it wears away a little every year, should anyone try to stop it?',
  ],
  tree: [
    'A giant sequoia',
    'What is the first thing you notice?',
    'What is the oldest thing you have ever touched?',
    'Why would a tree need bark two feet thick?',
    'How can you tell fire has burned here?',
    'Should we light fires in this forest on purpose?',
  ],
  bear: [
    'A black bear',
    'If you were a bear in this parking lot, what would you smell first?',
    'When were you last so hungry that you could think of nothing else?',
    'Why would a bear break into a car when the forest is full of food?',
    'What clues would show us that a bear was here last night?',
    'A bear has learned to break into cars. What should the park do?',
  ],
  river: [
    'The Merced River',
    'Where is the water moving fastest?',
    'What do you know about the water that comes out of your tap?',
    'Why is this river higher at midnight than at noon in spring?',
    'Where can you see how high the water has risen?',
    'Who should get this water first: farms, cities, or fish?',
  ],
  acorn: [
    'An acorn',
    'How many of these could you pick up in one minute?',
    'Which food reminds you of your grandparents?',
    'Acorns are bitter. How would you make them edible?',
    'How do we know people ate them here long ago?',
    'Who should decide how this valley is cared for?',
  ],
  hetch: [
    'Hetch Hetchy',
    'What do you see that people built?',
    'Have you ever lost a place you loved?',
    'Why did San Francisco choose this valley instead of another?',
    'What could show us how it looked before the dam?',
    'Would you vote to drain the reservoir?',
  ],
};
const COATS = ['#3f7cac', '#c2703d', '#7a8f3c', '#8a5a83', '#4f8f86', '#a34a4a', '#d1a23c', '#5a6b8c'],
  SKINS = ['#f0c9a4', '#a8704a', '#d8a47f', '#7a4c30', '#e3b58e', '#c18a63'],
  HAIRS = ['#3a2a20', '#1f1a18', '#8a5a2c', '#5b5550', '#c9a55c', '#2b211b'],
  HATS = [null, null, '#c9b48c', null, '#5a6b3c', null, null, '#a34a4a'],
  HANDS = [0.8, 1.5, 2, 2.4, 2.8, 3.1, 3.5, 4, 4.7, 5.6], // seconds until the next hand goes up
  LONGEST = 8;

export function ask() {
  const { A } = env;
  let subject = 'dome',
    step = 0,
    since = null, // when the question was asked
    waited = null, // seconds
    before = [], // what you waited in earlier tries
    g,
    question,
    help,
    main;
  const random = rng(19),
    crowd = Array.from({ length: 16 }, (_, i) => ({
      coat: COATS[(i * 3) % COATS.length],
      skin: SKINS[(i * 5) % SKINS.length],
      hair: HAIRS[(i * 7) % HAIRS.length],
      hat: HATS[(i * 5 + 2) % HATS.length],
      size: 0.9 + random() * 0.2,
      nudge: random() - 0.5,
    })),
    order = crowd
      .map((_, i) => [random(), i])
      .sort((a, b) => a[0] - b[0])
      .map(q => q[1]);

  const timeNow = () => (since == null ? (waited ?? 0) : (performance.now() - since) / 1000);
  const handsAt = t => HANDS.filter(h => h * STEPS[step][2] <= t).length;

  function draw(x, W, Hh) {
    const night = dark(),
      sky = x.createLinearGradient(0, 0, 0, Hh * 0.62);
    (night ? ['#12222c', '#24414a'] : ['#b9dbe7', '#eef2e6']).forEach((c, i) => sky.addColorStop(i, c));
    x.fillStyle = sky;
    x.fillRect(0, 0, W, Hh);
    x.fillStyle = night ? '#2c4a4e' : '#a9bdb9';
    x.beginPath();
    x.moveTo(0, Hh);
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      x.lineTo(
        u * W,
        Hh * (0.47 - 0.07 * Math.sin(u * 5 + 0.4) - 0.03 * Math.sin(u * 19) - 0.05 * Math.sin(u * 11 + 2)),
      );
    }
    x.lineTo(W, Hh);
    x.fill();
    x.fillStyle = night ? '#1b3327' : '#c3d5a8';
    x.fillRect(0, Hh * 0.6, W, Hh * 0.4);
    const t = timeNow(),
      rows = W < 620 ? [5, 6, 5] : [8, 8],
      h = Math.min(Hh * (rows.length > 2 ? 0.3 : 0.36), (W / Math.max(...rows)) * 1.75),
      up = new Map(
        order.slice(0, HANDS.length).map((who, i) => [who, clamp((t - HANDS[i] * STEPS[step][2]) / 0.35, 0, 1)]),
      );
    let i = 0;
    rows.forEach((n, r) => {
      const gap = W / n,
        floor = Hh - 14 - (rows.length - 1 - r) * h * 0.52;
      for (let k = 0; k < n; k++, i++) {
        const p = crowd[i];
        visitor(x, gap * (k + 0.5) + p.nudge * gap * 0.16 + (r % 2 ? gap * 0.12 : -gap * 0.12), floor, h * p.size, {
          ...p,
          up: since == null && waited == null ? 0 : up.get(i) || 0,
        });
      }
    });
  }

  function write() {
    question.textContent = `“${SUBJECTS[subject][step + 1]}”`;
    help.textContent = '';
    if (since != null) {
      help.append('Say nothing. Press the button the moment you would start speaking again.');
    } else if (waited != null) {
      const hands = handsAt(waited),
        s = waited.toFixed(1),
        people = hands === 0 ? 'No hands are up yet.' : hands === 1 ? 'One hand is up.' : `${hands} hands are up.`;
      H('strong', {}, help, `You waited ${s} seconds. ${people}`);
      help.append(
        waited < 1.6
          ? ' That matches what most teachers do. People who think before they speak never get a chance.'
          : waited < 3
            ? ' That is longer than most teachers wait. After three seconds, answers grow longer and more people join in.'
            : waited < LONGEST
              ? ' That is long enough. After three seconds, answers grow longer and more people join in.'
              : ' That silence felt long, and nobody minded.',
      );
      if (before.length > 1) help.append(` Earlier tries: ${before.slice(-4, -1).join(', ')}.`);
    } else help.append(STEPS[step][1]);
    main.textContent = since != null ? 'Now I would speak' : waited != null ? 'Ask again' : 'Ask it';
  }
  function reset() {
    since = waited = null;
    g && (g.stop(), g.redraw());
    write();
  }
  function press() {
    if (since == null) {
      waited = null;
      since = performance.now();
      g.run();
    } else stop();
    write();
  }
  function stop() {
    waited = Math.min(LONGEST, (performance.now() - since) / 1000);
    since = null;
    before.push(waited.toFixed(1));
    setTimeout(() => since == null && g.stop(), 500);
  }

  A.pane(host => {
    const words = H('div', { class: 'askq' }, host);
    question = H('p', { class: 'aq' }, words);
    help = H('p', { class: 'ah', 'aria-live': 'polite' }, words);
    g = canvas(
      H('div', { class: 'askp' }, host),
      (x, W, Hh) => {
        if (since != null && timeNow() >= LONGEST) {
          stop();
          write();
        }
        draw(x, W, Hh);
      },
      { 'aria-label': 'Sixteen people look at you. Some of them raise a hand while you wait.' },
    );
  }, 'asking');
  main = A.btn('Ask it', press, true);
  A.seg(
    STEPS.map(([name], i) => [i, name]),
    step,
    key => {
      step = key;
      reset();
    },
  );
  A.select(
    'Topic',
    Object.entries(SUBJECTS).map(([key, [name]]) => [key, name]),
    subject,
    key => {
      subject = key;
      reset();
    },
  );
  A.table(
    ['Topic', 'Question type', 'Question'],
    Object.values(SUBJECTS).flatMap(([name, ...list]) => list.map((q, i) => [name, STEPS[i][0], q])),
    'all 30 questions',
  );
  A.note(
    'Your wait time is measured in real time. The raised hands are illustrated to show the concept; how long people actually need depends on the group and the question.',
  );
  if (calm()) g.redraw();
  write();
}
