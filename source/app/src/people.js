// People for the drawn pictures.
// somebody with a hat and a day pack, seen from the side: feet at a,b and h pixels tall; step moves the legs
export function hiker(x, a, b, h, step) {
  const s = h / 100,
    swing = Math.sin(step) * 17,
    limb = (points, w, c) => {
      x.strokeStyle = c;
      x.lineWidth = w * s;
      x.lineCap = x.lineJoin = 'round';
      x.beginPath();
      points.forEach(([p, q], i) => (i ? x.lineTo(a + p * s, b - q * s) : x.moveTo(a + p * s, b - q * s)));
      x.stroke();
    };
  limb(
    [
      [0, 47],
      [-swing * 0.45, 25],
      [-swing * 0.95 - 2, 3],
    ],
    8.5,
    '#33475c',
  );
  limb(
    [
      [0, 72],
      [-swing * 0.3, 58],
      [swing * 0.5 + 5, 47],
    ],
    6,
    '#a9532c',
  );
  limb(
    [
      [0, 47],
      [swing * 0.45 + 2, 25],
      [swing * 0.95, 3],
    ],
    8.5,
    '#42597a',
  );
  limb(
    [
      [0, 50],
      [1, 74],
    ],
    16,
    '#d9713a',
  );
  limb(
    [
      [-9, 57],
      [-9, 74],
    ],
    9,
    '#5d7b4a',
  ); // a day pack
  limb(
    [
      [1, 72],
      [swing * 0.4 + 3, 58],
      [-swing * 0.6 + 9, 48],
    ],
    6,
    '#e88950',
  );
  x.fillStyle = '#e2b08c';
  x.beginPath();
  x.arc(a + 2.5 * s, b - 90 * s, 8 * s, 0, 7);
  x.fill();
  x.fillStyle = '#5a4632'; // the hat
  x.beginPath();
  x.ellipse(a + 3 * s, b - 94 * s, 14 * s, 2.6 * s, 0, 0, 7);
  x.fill();
  x.beginPath();
  x.ellipse(a + 2.4 * s, b - 95 * s, 7.6 * s, 6.5 * s, 0, Math.PI, 0);
  x.fill();
}

// somebody who faces you, standing at a,b and h pixels tall. up: how far the hand is raised, from 0 to 1
export function visitor(x, a, b, h, { coat, skin, hair, hat, up = 0 }) {
  const s = h / 100,
    X = p => a + p * s,
    Y = q => b - q * s,
    line = (points, w, c) => {
      x.strokeStyle = c;
      x.lineWidth = w * s;
      x.lineCap = x.lineJoin = 'round';
      x.beginPath();
      points.forEach(([p, q], i) => (i ? x.lineTo(X(p), Y(q)) : x.moveTo(X(p), Y(q))));
      x.stroke();
    },
    ball = (p, q, r, c) => {
      x.fillStyle = c;
      x.beginPath();
      x.arc(X(p), Y(q), r * s, 0, 7);
      x.fill();
    };
  line([[-6, 40], [-7, 4]], 9, '#3b4a5c'); // prettier-ignore
  line([[6, 40], [7, 4]], 9, '#3b4a5c'); // prettier-ignore
  line([[0, 46], [0, 64]], 25, coat); // prettier-ignore
  line([[-12, 66], [-17, 46]], 7, coat); // prettier-ignore
  ball(-17.5, 42, 3.8, skin);
  // the other arm goes from hanging down to straight up
  const t = up * up * (3 - 2 * up),
    lift = -Math.PI / 2 + t * Math.PI * 0.86,
    elbow = [12 + 14 * Math.cos(lift), 66 + 14 * Math.sin(lift)],
    hand = [elbow[0] + (14 + 5 * t) * Math.cos(lift + t * 0.3), elbow[1] + (14 + 5 * t) * Math.sin(lift + t * 0.3)];
  line([[12, 66], elbow, hand], 7, coat);
  ball(hand[0], hand[1] + (t > 0.5 ? 3 : -3), 4, skin);
  line([[0, 70], [0, 78]], 7, skin); // prettier-ignore
  ball(0, 86, 11, skin);
  x.fillStyle = hair;
  x.beginPath();
  x.arc(X(0), Y(88), 11.4 * s, Math.PI, 0);
  x.fill();
  if (hat) {
    x.fillStyle = hat;
    x.beginPath();
    x.ellipse(X(0), Y(92), 18 * s, 3.6 * s, 0, 0, 7);
    x.fill();
    x.beginPath();
    x.ellipse(X(0), Y(93), 10 * s, 9 * s, 0, Math.PI, 0);
    x.fill();
  }
  ball(-4, 85, 1.4, '#2b211b');
  ball(4, 85, 1.4, '#2b211b');
  x.strokeStyle = '#2b211b';
  x.lineWidth = 1.3 * s;
  x.beginPath();
  x.arc(X(0), Y(82), 3.6 * s, 0.25, Math.PI - 0.25);
  x.stroke();
}
