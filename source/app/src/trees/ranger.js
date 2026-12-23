// A ranger with a flat hat, six feet tall, as a measure for the trees. The figure stands on (a, b), h pixels tall.
export function ranger(x, a, b, h, step = 0, way = 1) {
  const u = h / 100,
    swing = Math.sin(step) * 13;
  x.save();
  x.translate(a, b);
  x.scale(u * way, u);
  x.lineCap = 'round';
  x.lineJoin = 'round';
  const line = (w, c, ...p) => {
    x.strokeStyle = c;
    x.lineWidth = w;
    x.beginPath();
    p.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q)));
    x.stroke();
  };
  // legs and boots
  line(9, '#33432f', [-1, -46], [-swing * 0.5 - 1, -24], [-swing - 2, -5]);
  line(9, '#3f5239', [2, -46], [swing * 0.5 + 3, -24], [swing + 2, -5]);
  line(8, '#3a2a1e', [-swing - 2, -4], [-swing + 6, -3]);
  line(8, '#3a2a1e', [swing + 2, -4], [swing + 10, -3]);
  // pack
  x.fillStyle = '#7b5b36';
  x.beginPath();
  x.roundRect(-21, -80, 17, 32, 6);
  x.fill();
  // shirt
  x.fillStyle = '#9c9a90';
  x.beginPath();
  x.moveTo(-10, -44);
  x.lineTo(-11, -76);
  x.quadraticCurveTo(-1, -84, 10, -76);
  x.lineTo(11, -44);
  x.fill();
  // arm with a staff
  line(6.5, '#8a887e', [5, -73], [12, -60], [20, -58]);
  line(2.6, '#5b4430', [22, -84], [20 - swing * 0.25, 0]);
  x.fillStyle = '#a8795a';
  x.beginPath();
  x.arc(21, -58, 3.4, 0, 7);
  x.fill();
  // head and flat hat
  x.beginPath();
  x.arc(1, -87, 7, 0, 7);
  x.fill();
  x.fillStyle = '#6a5236';
  x.beginPath();
  x.ellipse(1.5, -92, 16, 2.9, 0, 0, 7);
  x.fill();
  x.beginPath();
  x.moveTo(-6, -92);
  x.lineTo(-4.5, -100);
  x.lineTo(1, -102);
  x.lineTo(7, -100);
  x.lineTo(8.5, -92);
  x.fill();
  x.restore();
}
