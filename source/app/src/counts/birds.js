// Birds that sit still, drawn with simple shapes. a, b: the point between the feet; s: the height of the bird; flip: it looks left.
import { outline, mix } from './common.js';

function frame(x, a, b, s, flip, draw) {
  x.save();
  x.translate(a, b);
  x.scale((flip ? -1 : 1) * (s / 100), s / 100);
  x.translate(-50, -100); // 100 units high, the feet at 50, 100
  draw();
  x.restore();
}
const dot = (x, a, b, r, c) => {
  x.fillStyle = c;
  x.beginPath();
  x.arc(a, b, r, 0, 7);
  x.fill();
};
const egg = (x, a, b, rx, ry, c, turn = 0) => {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(a, b, rx, ry, turn, 0, 7);
  x.fill();
};

// a peregrine. young: brown and streaked. low: it sits on its eggs, so the legs do not show
export function falcon(x, a, b, s, { flip, young, low } = {}) {
  const back = young ? '#5b4636' : '#465663',
    wing = young ? '#49382b' : '#374651',
    front = young ? '#dcc7a4' : '#efe9dc',
    mark = young ? '#6b5240' : '#4a4f52',
    hood = young ? '#4a3a2e' : '#1f282e';
  frame(x, a, b, s, flip, () => {
    // tail
    x.fillStyle = wing;
    outline(x, [['M', 27, 84], ['L', 17, 113], ['L', 29, 115], ['L', 41, 92]]); // prettier-ignore
    x.fill();
    if (!low) {
      // legs and toes
      x.strokeStyle = '#e2b13c';
      x.lineCap = 'round';
      x.lineWidth = 4.4;
      [44, 55].forEach(l => {
        x.beginPath();
        x.moveTo(l, 86);
        x.lineTo(l + 1, 98);
        x.moveTo(l + 1, 98);
        x.lineTo(l + 9, 99.5);
        x.moveTo(l + 1, 98);
        x.lineTo(l - 5, 99.5);
        x.stroke();
      });
    }
    // breast and belly
    const chest = [['M', 44, 26], ['C', 60, 22, 72, 34, 71, 53], ['C', 70, 73, 62, 88, 48, 92], ['C', 38, 92, 32, 84, 32, 72], ['L', 36, 40]]; // prettier-ignore
    x.fillStyle = front;
    outline(x, chest);
    x.fill();
    x.save();
    outline(x, chest);
    x.clip();
    x.strokeStyle = mark;
    x.lineWidth = young ? 2 : 1.7;
    x.lineCap = 'round';
    for (let r = 0; r < 8; r++)
      for (let c = 0; c < 6; c++) {
        const u = 38 + c * 7 + (r % 2) * 3.4,
          v = 47 + r * 5.6;
        x.beginPath();
        x.moveTo(u, v);
        young ? x.lineTo(u, v + 3.6) : x.quadraticCurveTo(u + 2, v + 1.3, u + 4, v);
        x.stroke();
      }
    x.restore();
    // the folded wing, with its long tip
    x.fillStyle = back;
    outline(x, [['M', 42, 25], ['C', 30, 30, 23, 44, 21, 62], ['C', 19, 78, 18, 90, 15, 103], ['C', 28, 98, 41, 84, 47, 62], ['C', 50, 48, 49, 34, 42, 25]]); // prettier-ignore
    x.fill();
    x.strokeStyle = wing;
    x.lineWidth = 1.5;
    [[36, 40, 27, 62], [42, 44, 31, 72], [45, 54, 30, 84]].forEach(([p, q, u, v]) => {
      x.beginPath();
      x.moveTo(p, q);
      x.quadraticCurveTo((p + u) / 2 + 2, (q + v) / 2 + 3, u, v);
      x.stroke();
    }); // prettier-ignore
    // head: a dark hood with a stripe under the eye, and a pale cheek
    dot(x, 53, 17, 13.4, hood);
    x.fillStyle = hood;
    outline(x, [
      ['M', 41, 20],
      ['L', 42, 32],
      ['L', 52, 30],
      ['L', 56, 24],
    ]);
    x.fill();
    egg(x, 52, 25, 6.4, 5, front, -0.2);
    egg(x, 63, 25.4, 4.4, 4.6, front);
    x.fillStyle = hood;
    outline(x, [
      ['M', 54, 17],
      ['L', 57, 32],
      ['Q', 60.5, 31, 61, 19],
    ]);
    x.fill();
    // beak
    x.fillStyle = '#5f6b73';
    outline(x, [
      ['M', 64.5, 13.5],
      ['Q', 73, 14, 73.5, 23],
      ['Q', 69, 20.6, 65, 20.4],
    ]);
    x.fill();
    egg(x, 65.6, 15.8, 2.2, 2.6, '#e9bd45');
    // eye
    dot(x, 58.6, 14, 3.5, '#e9bd45');
    dot(x, 58.8, 14, 2.7, '#0e1316');
    dot(x, 59.7, 13, 0.8, '#fff');
  });
}

// a chick in white down. grown: 0 on the first day, 1 when the brown feathers have come in
export function chick(x, a, b, s, { flip, grown = 0 } = {}) {
  const down = mix('#ffffff', '#cdb796', Math.max(0, grown - 0.35) * 1.5 > 1 ? 1 : Math.max(0, grown - 0.35) * 1.5);
  frame(x, a, b, s, flip, () => {
    egg(x, 48, 72, 31, 28, down);
    if (grown > 0.4) {
      x.globalAlpha = Math.min(1, (grown - 0.4) * 2);
      egg(x, 33, 70, 15, 25, '#5b4636', 0.25);
      x.globalAlpha = 1;
    }
    dot(x, 58, 34, 20, down);
    x.strokeStyle = 'rgba(120,105,85,.4)';
    x.lineWidth = 1.6;
    x.beginPath();
    x.arc(48, 72, 25, 0.4, 1.9);
    x.stroke();
    x.fillStyle = '#6d7981';
    outline(x, [
      ['M', 74, 28],
      ['Q', 87, 30, 86, 42],
      ['Q', 79, 40, 74, 40],
    ]);
    x.fill();
    dot(x, 66, 31, 4, '#14191c');
    dot(x, 67.2, 29.6, 1.1, '#fff');
    egg(x, 44, 98, 6, 2.6, '#e2b13c');
    egg(x, 58, 98, 6, 2.6, '#e2b13c');
  });
}

// a spotted owl from the front: dark eyes, brown with white spots
export function spottedOwl(x, a, b, s, { baby } = {}) {
  const coat = baby ? '#d9d2c4' : '#6a4a31',
    dark = baby ? '#bdb3a1' : '#4c3422',
    face = baby ? '#ece6da' : '#a98a68';
  frame(x, a, b, s, false, () => {
    egg(x, 50, 64, 27, 35, coat);
    egg(x, 28, 66, 9, 28, dark, 0.12);
    egg(x, 72, 66, 9, 28, dark, -0.12);
    egg(x, 50, 27, 27, 24, coat);
    egg(x, 39, 29, 12.5, 14, face, 0.15);
    egg(x, 61, 29, 12.5, 14, face, -0.15);
    if (!baby)
      [[40, 58], [51, 55], [61, 59], [37, 70], [47, 68], [57, 70], [65, 72], [43, 81], [54, 82], [41, 9], [50, 7], [59, 9], [33, 14], [67, 14]].forEach(([u, v]) => egg(x, u, v, 2.6, 2, '#f3ebdc')); // prettier-ignore
    dot(x, 40, 28, 5.6, '#1a1310');
    dot(x, 60, 28, 5.6, '#1a1310');
    dot(x, 41.8, 26, 1.6, '#fff');
    dot(x, 61.8, 26, 1.6, '#fff');
    x.fillStyle = '#d8b765';
    outline(x, [
      ['M', 46.6, 31],
      ['L', 53.4, 31],
      ['L', 50, 41],
    ]);
    x.fill();
    egg(x, 42, 98, 6, 2.6, '#c8b58d');
    egg(x, 58, 98, 6, 2.6, '#c8b58d');
  });
}

// a small songbird. look: { back, belly, head, wing, cap, bib, bar } as colors; missing parts take the color of the back
export function songbird(x, a, b, s, look, { flip, turn = 0 } = {}) {
  const { back, belly, head = back, wing = back, cap, bib, bar, streak } = look;
  x.save();
  x.translate(a, b - s / 2);
  x.rotate(turn);
  x.translate(-a, -(b - s / 2));
  frame(x, a, b, s, flip, () => {
    x.fillStyle = wing;
    outline(x, [
      ['M', 26, 66],
      ['L', -8, 88],
      ['L', -4, 96],
      ['L', 32, 80],
    ]);
    x.fill();
    x.strokeStyle = '#6b5a4c';
    x.lineWidth = 3;
    [46, 57].forEach(l => {
      x.beginPath();
      x.moveTo(l, 84);
      x.lineTo(l + 3, 99);
      x.stroke();
    });
    egg(x, 50, 62, 33, 25, belly, -0.42);
    x.save();
    x.beginPath();
    x.ellipse(50, 62, 33, 25, -0.42, 0, 7);
    x.clip();
    egg(x, 36, 52, 34, 21, back, -0.5);
    if (streak) {
      x.strokeStyle = streak;
      x.lineWidth = 2.4;
      for (let k = 0; k < 9; k++) {
        const u = 50 + (k % 5) * 7.5,
          v = 58 + Math.floor(k / 5) * 11 + (k % 2) * 5;
        x.beginPath();
        x.moveTo(u, v);
        x.lineTo(u - 2.4, v + 7);
        x.stroke();
      }
    }
    x.restore();
    egg(x, 37, 62, 23, 12, wing, -0.42);
    if (bar) {
      x.strokeStyle = bar;
      x.lineWidth = 3.4;
      x.beginPath();
      x.moveTo(43, 47);
      x.lineTo(51, 60);
      x.stroke();
    }
    dot(x, 71, 34, 17.5, head);
    if (bib) egg(x, 76, 44, 9, 7.5, bib, -0.5);
    if (cap) {
      x.save();
      x.beginPath();
      x.arc(71, 34, 17.5, 0, 7);
      x.clip();
      egg(x, 71, 20, 18, 9, cap);
      x.restore();
    }
    x.fillStyle = '#57504a';
    outline(x, [
      ['M', 86, 29],
      ['L', 101, 35],
      ['L', 86, 40],
    ]);
    x.fill();
    dot(x, 77, 31, 3.2, '#111');
    dot(x, 78, 30, 1, '#fff');
  });
  x.restore();
}
