// Small helpers for the scenes about animals that people count.

// how far down the headline panel reaches, and how far to the right
export function panel() {
  const e = document.querySelector('#read');
  return !e || e.hidden
    ? { bottom: 0, right: 0 }
    : { bottom: e.offsetTop + e.offsetHeight, right: e.offsetLeft + e.offsetWidth };
}

// a rectangle with round corners
export function block(x, a, b, w, h, r) {
  x.beginPath();
  x.roundRect(a, b, w, h, Math.min(r, w / 2, h / 2));
}

// a shape with straight or round sides: M and L take points, Q takes a bend and a point
export function outline(x, parts) {
  x.beginPath();
  parts.forEach(([key, ...v]) => {
    if (key === 'M') x.moveTo(...v);
    else if (key === 'L') x.lineTo(...v);
    else if (key === 'Q') x.quadraticCurveTo(...v);
    else x.bezierCurveTo(...v);
  });
  x.closePath();
}

// mix two colors written as #rrggbb
export function mix(a, b, t) {
  const n = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)),
    p = n(a),
    q = n(b);
  return (
    '#' +
    p
      .map((v, i) =>
        Math.round(v + (q[i] - v) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
