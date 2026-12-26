// How hard ground burned in its next large fire, by how hard it burned in the one before: four bars, each a whole.
import { S, mark, rowName } from '../chart.js';
import { CLASSES, acres, percent, sum } from './burns.js';

const FIRST = ['Unburned to low', 'Low severity', 'Moderate severity', 'High severity'];

// again[i][j]: acres that burned in class i, and in class j the next time
export function nextTime(host, again) {
  const W = Math.max(280, host.clientWidth - 24),
    H = Math.max(260, host.clientHeight - 12),
    slim = W < 620,
    l = slim ? 12 : 190,
    r = slim ? 12 : 26,
    head = slim ? 24 : 0,
    top = 30,
    row = (H - top - 8) / 4,
    thick = Math.min(slim ? 34 : 46, row - head - 14),
    s = S(
      'svg',
      {
        width: W,
        height: H,
        viewBox: `0 0 ${W} ${H}`,
        class: 'cht',
        role: 'img',
        'aria-label': 'How hard ground burned in its next fire',
      },
      host,
    );
  S(
    'text',
    { x: slim ? l : l - 14, y: 16, 'text-anchor': slim ? 'start' : 'end', class: 'yl' },
    s,
    slim ? 'First fire, and then the next' : 'First fire',
  );
  if (!slim) S('text', { x: l, y: 16, class: 'yl' }, s, 'Next fire at the same spot');
  // the hardest first fire on top
  [3, 2, 1, 0].forEach((i, k) => {
    const v = again[i],
      all = sum(v),
      y = top + k * row + head;
    if (slim) S('text', { x: l, y: y - 8, class: 'dl' }, s, `${FIRST[i]} the first time`);
    else rowName(s, l - 14, y + thick / 2, `${FIRST[i]}|${acres(all)} acres`, l - 20);
    let x = l;
    [3, 2, 1, 0].forEach(j => {
      const w = (v[j] / all) * (W - l - r),
        g = S('g', {}, s);
      S('rect', { x, y, width: Math.max(1, w - 2), height: thick, rx: 4, fill: CLASSES[j][1] }, g);
      if (w > 44)
        S(
          'text',
          {
            x: x + w / 2 - 1,
            y: y + thick / 2 + 6,
            'text-anchor': 'middle',
            style: `fill:${j === 3 || j === 0 ? '#fff' : '#1d1a10'};font-weight:700;font-size:17px`,
          },
          g,
          percent(v[j], all),
        );
      mark(g, [
        `${FIRST[i]} the first time`,
        [percent(v[j], all), `${CLASSES[j][0].toLowerCase()} the next time`, CLASSES[j][1]],
        `${acres(v[j])} acres`,
      ]);
      x += w;
    });
  });
}
