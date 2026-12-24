// "Faster and faster": how long El Capitan's Nose has taken, from 45 days to under two hours.
// People who later died in accidents are not named, as everywhere in the handbook.
import { frame, mark, S } from '../chart.js';
import { css } from '../kit.js';
import { A } from '../tool.js';

const hm = (h, m = 0, s = 0) => h + m / 60 + s / 3600;
// year (with a part of a year), hours, who. kind: team (the fastest time), free (free climbing in one push), women
export const TIMES = [
  { y: 1958.86, h: 45 * 24, k: 'team', time: '45 days of climbing', who: 'Warren Harding, Wayne Merry, and George Whitmore, over 18 months' },
  { y: 1960.7, h: 7 * 24, k: 'team', time: 'about 7 days', who: 'Royal Robbins, Joe Fitschen, Chuck Pratt, and Tom Frost' },
  { y: 1975.4, h: 17.75, k: 'team', time: 'about 16 to 18 hours', who: 'Jim Bridwell, John Long, and Billy Westbay, the first ascent in one day' },
  { y: 1990.6, h: hm(6, 40), k: 'team', time: '6 h 40 min', who: 'Peter Croft and Dave Schultz' },
  { y: 1991.6, h: hm(4, 48), k: 'team', time: '4 h 48 min', who: 'Peter Croft and Dave Schultz' },
  { y: 1992.6, h: hm(4, 22), k: 'team', time: '4 h 22 min', who: 'Peter Croft and Hans Florine' },
  { y: 2001.8, h: hm(3, 24), k: 'team', time: '3 h 24 min', who: 'Timmy O’Neill and a partner' },
  { y: 2002.74, h: hm(2, 48, 55), k: 'team', time: '2 h 48 min 55 s', who: 'Hans Florine and Yuji Hirayama' },
  { y: 2007.77, h: hm(2, 45, 45), k: 'team', time: '2 h 45 min 45 s', who: 'Alexander and Thomas Huber' },
  { y: 2008.78, h: hm(2, 37, 5), k: 'team', time: '2 h 37 min 5 s', who: 'Hans Florine and Yuji Hirayama' },
  { y: 2010.85, h: hm(2, 36, 45), k: 'team', time: '2 h 36 min 45 s', who: 'a team of two' },
  { y: 2012.46, h: hm(2, 23, 46), k: 'team', time: '2 h 23 min 46 s', who: 'Hans Florine and Alex Honnold' },
  { y: 2017.8, h: hm(2, 19, 44), k: 'team', time: '2 h 19 min 44 s', who: 'Jim Reynolds and a partner' },
  { y: 2018.43, h: hm(1, 58, 7), k: 'team', time: '1 h 58 min 7 s', who: 'Alex Honnold and Tommy Caldwell' },
  { y: 1993.72, h: 4 * 24, k: 'free', time: '4 days, the first free climb', who: 'Lynn Hill, with Brooke Sandahl' },
  { y: 1994.72, h: 23, k: 'free', time: 'about 23 hours, free', who: 'Lynn Hill, with Steve Sutton' },
  { y: 2005.79, h: 11.5, k: 'free', time: 'under 12 hours, free', who: 'Tommy Caldwell' },
  { y: 2025.5, h: 9.5, k: 'free', time: 'about 9 and a half hours, free', who: 'Connor Herson' },
  { y: 1992.3, h: 16.9, k: 'women', time: 'just under 17 hours', who: 'Sue McDevitt and Nancy Feagin, the first women’s team in a day' },
  { y: 2014.83, h: hm(4, 43), k: 'women', time: '4 h 43 min', who: 'Mayan Smith-Gobat and Libby Sauter' },
];
const KINDS = [
  ['team', 'Fastest team', 'var(--c2)'],
  ['free', 'Free climbing (without pulling on gear)', 'var(--c1)'],
  ['women', 'Fastest women’s team', 'var(--c3)'],
];
const year = q => String(Math.floor(q.y));

let span = 'all';

export function speed() {
  A.seg(
    [
      ['all', 'Since 1958, compressed scale'],
      ['day', 'Since 1975, hours'],
    ],
    span,
    v => {
      span = v;
      A.redraw();
    },
  );
  A.chart(h => {
    const log = span === 'all',
      narrow = h.clientWidth < 620,
      L = TIMES.filter(q => log || (q.y > 1970 && q.h <= 24)),
      f = frame(h, {
        x: log ? [1954, 2028] : [1972, 2028],
        y: log ? [Math.log10(1.4), Math.log10(1600)] : [0, 25],
        yt: log ? [2, 4, 8, 24, 48, 168, 1080].map(v => Math.log10(v)) : [0, 4, 8, 12, 16, 20, 24],
        yf: v => {
          const n = log ? Math.round(10 ** v) : v;
          return n === 24 ? '1 day' : n === 48 ? '2 days' : n === 168 ? '1 week' : n === 1080 ? '45 days' : `${n} h`;
        },
        yl: 'Time from bottom to top',
        m: { l: narrow ? 52 : 60, r: 18, t: 30, b: 30 },
        label: 'How long the Nose of El Capitan has taken, year by year',
      }),
      Y = v => f.Y(log ? Math.log10(v) : v);
    // the record steps down, and stays until it is beaten
    const team = L.filter(q => q.k === 'team');
    let d = `M${f.X(team[0].y)} ${Y(team[0].h)}`;
    team.slice(1).forEach(q => (d += `H${f.X(q.y)}V${Y(q.h)}`));
    S('path', { d: d + `H${f.X(2027)}`, fill: 'none', stroke: 'var(--c2)', 'stroke-width': 3, 'stroke-linejoin': 'round' }, f.g);
    const free = L.filter(q => q.k === 'free');
    S(
      'path',
      { d: free.map((q, i) => `${i ? 'L' : 'M'}${f.X(q.y)} ${Y(q.h)}`).join(''), fill: 'none', stroke: 'var(--c1)', 'stroke-width': 2, 'stroke-dasharray': '6 5' },
      f.g,
    );
    L.forEach(q => {
      const color = KINDS.find(k => k[0] === q.k)[2],
        g = S('g', {}, f.g);
      S('circle', { cx: f.X(q.y), cy: Y(q.h), r: 14, fill: 'transparent' }, g);
      S('circle', { cx: f.X(q.y), cy: Y(q.h), r: q.k === 'team' ? 6 : 6.5, fill: color, stroke: css('--panel'), 'stroke-width': 2 }, g);
      mark(g, [year(q), [q.time, q.who, color]]);
    });
    // a few names on the chart itself; the others show when a dot is pointed at
    const say = (q, text, dx, dy, anchor = 'start') =>
      q && S('text', { x: f.X(q.y) + dx, y: Y(q.h) + dy, class: 'dl halo', 'text-anchor': anchor }, f.g, text);
    const at = (k, y) => L.find(q => q.k === k && Math.floor(q.y) === y);
    if (log) {
      say(at('team', 1958), narrow ? '45 days' : '1958: 45 days', 8, -9);
      say(at('team', 1960), narrow ? '7 days' : '1960: 7 days', 8, -9);
      say(at('team', 1975), narrow ? 'a day' : '1975: in one day', -6, -12, 'end');
    } else say(at('team', 1975), narrow ? '1975' : '1975: in one day', 8, -10);
    say(at('free', 1993), narrow ? 'Hill, free' : '1993: Hill climbs it free', 10, -8);
    if (!log) say(at('free', 1994), narrow ? 'Hill, free' : '1994: Hill, free in a day', 8, -6);
    const best = at('team', 2018);
    S('text', { x: f.X(2027), y: Y(best.h) - 9, class: 'dl halo', 'text-anchor': 'end' }, f.g, '1:58:07');
    if (!narrow) say(at('women', 2014), f.W - f.X(2014) > 175 ? '2014: women’s record' : '2014: women', 8, -8);
  });
  A.read('From 45 days to under 2 hours', 'Hover over or select a dot to see the team and time.');
  A.legend(KINDS.map(([, l, c]) => ({ c, l })));
  A.note(
    'Climbers keep these records informally, and lists vary (by more than an hour for 1975). People who later died in accidents are not named.',
  );
  A.table(
    ['Year', 'Time', 'Category', 'Climbers'],
    [...TIMES].sort((a, b) => a.y - b.y).map(q => [year(q), q.time, KINDS.find(k => k[0] === q.k)[1], q.who]),
    'every time',
  );
}
