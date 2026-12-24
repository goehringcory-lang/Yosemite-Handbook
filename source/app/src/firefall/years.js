// Scene 2: the years of the Firefall, and how many people visited the park in each of them.
import { S, frame, hoverX, fmt } from '../chart.js';
import { env, css, dark } from '../kit.js';

// was there a Firefall? Before 1900 now and then, after that every summer until 1913, and from 1917 on
const ran = y => (y >= 1900 && y <= 1912) || (y >= 1917 && y <= 1967);
const TIMES = [
  [1872, 1897, 'now and then'],
  [1900, 1913, 'every summer'],
  [1917, 1968, 'every summer'],
];
const EVENTS = [
  [1872, 'About 1872: the first fire', 'James McCauley runs the Glacier Point hotel. For $1.50, he pushes a fire over the cliff edge.'],
  [1900, 'About 1900: David Curry brings it back', 'After McCauley loses his lease and the fires stop, Curry revives the spectacle as his camp’s evening highlight.'],
  [1913, '1913: stopped', 'Federal officials halt the show during a dispute over Curry’s camp. The park records 13,735 visits.'],
  [1917, '1917: it returns', 'The Firefall resumes and runs for 51 summers.'],
  [1943, '1942 to 1945: it continues', 'Many accounts claim the Firefall stopped during the war, but the park employees’ newspaper reports it in each of those summers.'],
  [1954, '1954: one million', 'For the first time, the park exceeds one million visits in a year. Parked cars crowd the meadows where wildflowers once grew.'],
  [1968, 'January 25, 1968: the last Firefall', 'After 2,238,300 visits the year before, the National Park Service ends the show.'],
]; // prettier-ignore

export function crowd() {
  const { A, D } = env,
    visits = D.people.v,
    years = Object.keys(visits)
      .map(Number)
      .filter(y => y <= 1972);
  let at = EVENTS.length - 1,
    mark;
  A.tall(440);
  A.chart(host => {
    const fire = dark() ? '#d98548' : '#c4571b',
      none = dark() ? '#6f8482' : '#9aa9a6',
      f = frame(host, {
        x: [1868, 1974],
        y: [0, 2.6e6],
        xt: [1870, 1880, 1890, 1900, 1910, 1920, 1930, 1940, 1950, 1960, 1970],
        yt: [0, 5e5, 1e6, 1.5e6, 2e6, 2.5e6],
        yf: v => (v ? `${v / 1e6} million` : '0'),
        label: 'Visits to Yosemite in each year, and the years in which there was a Firefall',
        m: { l: 78, r: 16, t: host.clientWidth > 600 ? 128 : 158, b: 30 },
      }),
      one = f.X(1901) - f.X(1900),
      top = f.m.t - 44;
    TIMES.forEach(([from, to, text], i) => {
      const x = f.X(from),
        w = f.X(to) - x;
      S('rect', { x, y: top, width: w, height: 22, rx: 4, fill: fire, opacity: i ? 1 : 0.5 }, f.g);
      if (w > 96) S('text', { x: x + w / 2, y: top + 16.5, 'text-anchor': 'middle', style: `fill:${dark() ? (i ? '#1c1109' : '#fff') : i ? '#fff' : css('--ink')};font-weight:650` }, f.g, text); // prettier-ignore
    });
    S('text', { x: f.X(1872), y: top - 9, class: 'dl' }, f.g, 'Firefall');
    years.forEach(y => {
      const high = f.Y(0) - f.Y(visits[y]);
      S(
        'rect',
        { x: f.X(y) - one * 0.4, y: f.Y(visits[y]), width: one * 0.8, height: Math.max(1, high), rx: Math.min(2, one / 4), fill: ran(y) ? fire : none }, // prettier-ignore
        f.g,
      );
    });
    S('text', { x: f.X(1905), y: f.Y(0) - 12, 'text-anchor': 'end', class: 'dl' }, f.g, f.W > 600 ? 'no counts yet' : 'no counts'); // prettier-ignore
    mark = S('g', {}, f.g);
    mark.place = i => {
      mark.textContent = '';
      const x = f.X(EVENTS[i][0]);
      S('line', { x1: x, x2: x, y1: top - 4, y2: f.Y(0), stroke: css('--ink'), 'stroke-width': 1.5, 'stroke-dasharray': '3 4' }, mark); // prettier-ignore
      S('circle', { cx: x, cy: top + 11, r: 7, fill: css('--panel'), stroke: css('--ink'), 'stroke-width': 2.5 }, mark);
    };
    mark.place(at);
    hoverX(f, years, i => [
      [String(years[i])],
      ['Visits', fmt(visits[years[i]])],
      [
        'Firefall',
        ran(years[i]) ? 'yes' : years[i] === 1913 ? 'stopped' : years[i] === 1968 ? 'until January 25' : 'no',
      ],
    ]);
  });
  const set = i => {
    at = (i + EVENTS.length) % EVENTS.length;
    mark.place(at);
    A.read(EVENTS[at][1], EVENTS[at][2]);
  };
  A.btn('Back', () => set(at - 1));
  A.btn('Next', () => set(at + 1), true);
  A.keys(e => {
    if (e.key === 'ArrowLeft') set(at - 1);
    else if (e.key === 'ArrowRight') set(at + 1);
    else return false;
    return true;
  });
  set(at);
  A.legend([
    { c: dark() ? '#d98548' : '#c4571b', l: 'Visits in a year with a Firefall' },
    { c: dark() ? '#6f8482' : '#9aa9a6', l: 'Visits in a year without one' },
  ]);
  A.table(
    ['Year', 'Visits', 'Firefall'],
    years.map(y => [
      y,
      fmt(visits[y]),
      ran(y) ? 'yes' : y === 1913 ? 'stopped' : y === 1968 ? 'until January 25' : 'no',
    ]),
    'visits by year',
  );
  A.note('Visitation counts come from the National Park Service. A visit is not a unique person: someone who enters twice counts twice.');
}
