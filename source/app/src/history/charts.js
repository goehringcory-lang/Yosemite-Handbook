// Four pictures with numbers for the history pages: letters to Congress on a map, the vote of the Sierra Club,
// which places were inside the park in which year, and visitors in Stephen Mather's time.
import { H, S, frame, mark, fmt } from '../chart.js';
import { LZ } from '../data.js';
import { env, css, calm, clamp, rng } from '../kit.js';
import { A } from '../tool.js';
import { COLOR } from './borders.js';
import { board } from './visuals.js';

// for the dam, and against it. Checked for color blindness on a dark ground
export const FOR = '#cc8b1f',
  AGAINST = '#36a3cf';

// ---------- letters to Congress about Hetch Hetchy
// [who, place, place on the map, for the dam?, when, what they wrote, page of the National Archives]
const LETTERS = [
  [
    'A women’s club: the Hypatia Club',
    'San Francisco',
    'sanfrancisco',
    true,
    'February 1910',
    'There is no other clean, safe water for the city, the women wrote. Should people go without it so every tree can be saved?',
    'hypatia',
  ],
  [
    'A women’s club: the Graffort Club',
    'Portsmouth, New Hampshire',
    'portsmouth',
    false,
    'February 4, 1910',
    'The valley “belonged to all people as a public playground,” the letter said. The national federation of women’s clubs had drafted the text, and dozens of clubs sent it to Congress.',
    'graffort',
  ],
  [
    '2,000 citizens of two farm counties',
    'Merced and Stanislaus counties, California',
    'merced',
    false,
    'May 30, 1913',
    'These residents lived downstream. They did not write about waterfalls; they needed the river’s water for their fields.',
    'merced',
  ],
  [
    'The American Scenic and Historic Preservation Society',
    'New York',
    'newyork',
    false,
    'June 25, 1913',
    'Keep all of Yosemite “as a natural monument,” the society urged. San Francisco already had plenty of water, they argued, and wanted the valley for electric power.',
    'scenic',
  ],
  [
    'John Muir’s Society for the Preservation of National Parks',
    'San Francisco Bay',
    'sanfrancisco',
    false,
    'June 27, 1913',
    'The whole nation should be able to visit for its health, for joy, and for rest. Wonders like this must remain intact.',
    'preservation',
  ],
  [
    'Widows and Orphans Association of the Fire Department',
    'San Francisco',
    'sanfrancisco',
    true,
    'November 24, 1913',
    'Firefighters’ families requested the dam. Seven years earlier, most of their city had burned.',
    'widows',
  ],
  [
    'The women’s clubs of Massachusetts',
    'Massachusetts',
    'boston',
    false,
    'November 25, 1913',
    'The state federation urged Congress to defeat the bill.',
    'massachusetts',
  ],
  [
    'The women’s clubs of San Francisco',
    'San Francisco',
    'sanfrancisco',
    true,
    'December 2, 1913',
    'A telegram sent four days before the Senate voted. Women had to live with the water shortage every day, it stated.',
    'executive',
  ],
  [
    'A Catholic society: the Knights of Columbus',
    'San Francisco',
    'sanfrancisco',
    true,
    'December 2, 1913',
    'Pure mountain water would keep the city healthy, and a lake would make the whole region grander, the telegram argued.',
    'knights',
  ],
  [
    'Professors of the University of Oklahoma',
    'Norman, Oklahoma',
    'norman',
    false,
    'December 1913',
    'The university president signed first, followed by more than a dozen professors and deans. Consider the interests of the whole country, they urged.',
    'oklahoma',
  ],
  [
    'A labor union in three small towns',
    'Augusta, Hallowell, and Gardiner, Maine',
    'augusta',
    true,
    'December 1913',
    'A reservoir would bring water and make the valley more scenic, the workers wrote. Dozens of other unions sent the same text.',
    'labor',
  ],
  [
    'Swedish clubs, with two choirs among them',
    'San Francisco',
    'sanfrancisco',
    true,
    'December 1913',
    'Every other river would cost too much for a city still rebuilding after 1906.',
    'swedish',
  ],
  [
    'Readers of the San Francisco Examiner',
    'San Francisco',
    'sanfrancisco',
    true,
    'December 1913',
    'The newspaper printed the petition, and hundreds of readers signed it. This was the only water source no private company controlled, it stated.',
    'examiner',
  ],
];
const WEST = ['sanfrancisco', 'merced'],
  SIDE = yes => (yes ? 'For the dam' : 'Against the dam');

export function letters() {
  const us = LZ('us'),
    line = list =>
      list.map(p => 'M' + p.map((v, i) => (i % 2 ? v + (i < p.length - 1 ? 'L' : '') : v + ' ')).join('')).join(''),
    coast = line(us.coast),
    states = line(us.inner),
    say = H('span', { class: 'al-n', 'aria-live': 'polite' });
  let at = 0,
    map,
    words;
  A.pane(host => {
    map = H('div', { class: 'v us' }, host);
    words = H('div', { class: 't al-t' }, host);
  }, 'duo story');

  function draw() {
    const W = map.clientWidth,
      Hh = map.clientHeight;
    if (W < 100 || Hh < 100) return;
    map.textContent = '';
    const big = W > 560,
      [w, h] = big ? [48, 30] : [40, 26], // the size of a letter
      room = w + (big ? 34 : 16),
      top = big ? 58 : 44,
      k = Math.min((W - 2 * room) / us.w, (Hh - top - 12) / us.h),
      x0 = (W - us.w * k) / 2,
      y0 = top + (Hh - top - 12 - us.h * k) / 2,
      spot = p => [x0 + us.at[p][0] * k, y0 + us.at[p][1] * k],
      s = S(
        'svg',
        { width: W, height: Hh, role: 'group', 'aria-label': 'Map of the United States with 13 letters' },
        map,
      ),
      land = S('g', { transform: `translate(${x0} ${y0}) scale(${k})`, fill: 'none', 'stroke-linejoin': 'round' }, s);
    S('path', { d: states, stroke: '#38585c', 'stroke-width': 1 / k }, land);
    S('path', { d: coast, stroke: '#a9bbb6', 'stroke-width': 1.4 / k }, land);
    [
      [true, 14],
      [false, big ? 172 : 150],
    ].forEach(([yes, x]) => {
      S('rect', { x, y: 15, width: 16, height: 16, rx: 3, fill: yes ? FOR : AGAINST }, s);
      S('text', { x: x + 23, y: 29, fill: '#eef4f1' }, s, SIDE(yes));
    });

    // where each letter lies: in a column beside its coast, or beside its town
    const column = list => list.map((l, i) => [l, top + 6 + ((i + 0.5) / list.length) * (Hh - top - 18)]),
      west = LETTERS.filter(l => WEST.includes(l[2])),
      east = LETTERS.filter(l => us.at[l[2]][0] > 700),
      byLatitude = (a, b) => us.at[a[2]][1] - us.at[b[2]][1],
      places = new Map([
        ...column(west).map(([l, y]) => [l, [room / 2 - 4, y]]),
        ...column(east.sort(byLatitude)).map(([l, y]) => [l, [W - room / 2 + 4, top + (y - top) * 0.62]]),
        ...LETTERS.filter(l => l[2] === 'norman').map(l => [l, [spot('norman')[0], spot('norman')[1] + h + 8]]),
      ]),
      lines = S('g', { fill: 'none' }, s),
      [hx, hy] = spot('hetch');
    LETTERS.forEach((l, i) => {
      const [cx, cy] = places.get(l),
        [px, py] = spot(l[2]),
        inward = Math.sign(px - cx) * (w / 2);
      S(
        'path',
        {
          d: `M${cx + inward} ${cy}Q${(cx + inward + px) / 2} ${cy} ${px} ${py}`,
          stroke: l[3] ? FOR : AGAINST,
          'stroke-width': i === at ? 3 : 1.3,
          opacity: i === at ? 1 : 0.45,
        },
        lines,
      );
    });
    // from the chosen town to the valley
    const [px, py] = spot(LETTERS[at][2]),
      far = us.at[LETTERS[at][2]][2];
    S(
      'path',
      {
        d: `M${px} ${py}Q${(px + hx) / 2} ${Math.min(py, hy) - Math.abs(px - hx) * 0.16} ${hx} ${hy}`,
        stroke: '#fff',
        'stroke-width': 2,
        'stroke-dasharray': '2 6',
        'stroke-linecap': 'round',
      },
      lines,
    );
    if (far > 1000)
      S(
        'text',
        {
          x: (px + hx) / 2,
          y: Math.min(py, hy) - Math.abs(px - hx) * 0.08 - 10,
          'text-anchor': 'middle',
          fill: '#fff',
          class: 'big',
        },
        s,
        `${fmt(far)} miles`,
      );
    S('circle', { cx: hx, cy: hy, r: 6, fill: '#fff', stroke: '#0f1d1c', 'stroke-width': 2 }, s);
    S('text', { x: hx + 11, y: hy + 20, fill: '#fff' }, s, 'Hetch Hetchy');
    LETTERS.forEach((l, i) => {
      const [cx, cy] = places.get(l),
        g = S(
          'g',
          {
            class: 'let' + (i === at ? ' on' : ''),
            role: 'button',
            tabindex: 0,
            'aria-pressed': i === at,
            'aria-label': `${SIDE(l[3])}: ${l[0]}, ${l[1]}, ${l[4]}`,
            transform: `translate(${cx - w / 2} ${cy - h / 2})`,
          },
          s,
        );
      S('rect', { width: w, height: h, rx: 4, fill: l[3] ? FOR : AGAINST }, g);
      S('text', { x: w / 2, y: h / 2 + 6, 'text-anchor': 'middle', fill: '#0c1516' }, g, l[3] ? 'Yes' : 'No');
      g.addEventListener('click', () => set(i));
      g.addEventListener('keydown', e => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        set(i);
      });
    });
  }
  const back = A.btn('Back', () => set(at - 1)),
    on = A.btn('Next letter', () => set(at + 1), true);
  on.after(say);
  A.note(
    'Thirteen letters and petitions published online by the National Archives. They are a selection; no one has counted the full total. “Yes” supports the dam, and “No” opposes it.',
  );
  A.keys(e => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by || !LETTERS[at + by]) return false;
    e.preventDefault();
    set(at + by);
    return true;
  });
  A.table(
    ['When', 'Who', 'Where', 'Miles from Hetch Hetchy', 'For or against the dam'],
    LETTERS.map(l => [l[4], l[0], l[1], us.at[l[2]][2], SIDE(l[3])]),
    'the letters as a list',
  );
  function set(i) {
    if (!LETTERS[i]) return;
    at = i;
    const [who, where, place, yes, when, text, page] = LETTERS[i],
      held = map.contains(document.activeElement);
    draw();
    if (held) map.querySelector('.let.on').focus();
    words.textContent = '';
    H('p', { class: 'al-when' }, words, when);
    H('h3', {}, words, who);
    const p = H('p', {}, words);
    H('b', { class: 'stance', style: `background:${yes ? FOR : AGAINST}` }, p, SIDE(yes));
    p.append(` ${where}, ${place === 'merced' ? 'about ' : ''}${fmt(us.at[place][2])} miles from the valley`);
    H('p', {}, words, text);
    H(
      'a',
      {
        href: `https://www.archives.gov/legislative/features/hetch-hetchy/${page}.html`,
        target: '_blank',
        rel: 'noopener',
      },
      H('p', {}, words),
      'View the original document (National Archives)',
    );
    say.textContent = `${i + 1} of ${LETTERS.length}`;
    back.disabled = !i;
    on.disabled = i === LETTERS.length - 1;
  }
  const watch = new ResizeObserver(draw);
  watch.observe(map);
  A.on(() => watch.disconnect());
  set(0);
}

// ---------- the vote of the Sierra Club about the dam, one dot for each member who answered
const NO = 589,
  YES = 161,
  ALL = NO + YES;
export function clubVote() {
  let counted = false,
    guess = ALL / 2,
    from = 0, // how far the dots have moved when the button is pressed, 0 to 1
    start = 0,
    raf = 0,
    head;
  const r = rng(1910),
    seat = [...Array(ALL).keys()]; // which place in the crowd each member has
  for (let i = ALL - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [seat[i], seat[j]] = [seat[j], seat[i]];
  }
  const ease = t => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2),
    moved = () => {
      const t = calm() ? 1 : clamp((performance.now() - start) / 1500, 0, 1),
        to = counted ? 1 : 0;
      return from + (to - from) * ease(t);
    };
  const b = board((x, W, Hh) => {
    const m = moved(),
      gap = Math.min(70, W * 0.09),
      top = 46;
    // the largest dots with which both groups fit side by side
    let p = 34,
      rows,
      left,
      right;
    do {
      p -= 0.5;
      rows = Math.max(1, Math.floor((Hh - top - 10) / p));
      left = Math.ceil(NO / rows);
      right = Math.ceil(YES / rows);
    } while ((left + right) * p + gap > W - 24 && p > 3);
    const x0 = (W - (left + right) * p - gap) / 2,
      cols = Math.ceil(ALL / rows),
      c0 = (W - cols * p) / 2,
      y0 = top + (Hh - top - 10 - rows * p) / 2,
      cell = (i, a) => [a + (Math.floor(i / rows) + 0.5) * p, y0 + ((i % rows) + 0.5) * p];
    for (let i = 0; i < ALL; i++) {
      const [ax, ay] = cell(seat[i], c0),
        [bx, by] = i < NO ? cell(i, x0) : cell(i - NO, x0 + left * p + gap);
      x.beginPath();
      x.arc(ax + (bx - ax) * m, ay + (by - ay) * m, p * 0.39, 0, 7);
      x.fillStyle = m < 0.04 ? '#8fa8a3' : i < NO ? AGAINST : FOR;
      x.fill();
    }
    if (m < 0.95) return;
    x.fillStyle = '#eef4f1';
    x.font = `650 ${W < 520 ? 19 : 26}px ${css('--disp')}`;
    x.textAlign = 'left';
    x.fillText(`${NO} against the dam`, x0, y0 - 14);
    x.textAlign = 'right';
    x.fillText(`${YES} for it`, x0 + (left + right) * p + gap, y0 - 14);
  }, `The vote of the Sierra Club: ${NO} members against the dam, ${YES} for it`);
  A.pane(host => {
    host.append(b.el);
    head = H('p', { class: 'cv-h', 'aria-live': 'polite' }, host);
  }, 'cvote');
  A.on(() => {
    b.stop();
    cancelAnimationFrame(raf);
  });
  A.slider({ min: 0, max: ALL, v: guess, label: 'Your guess', f: v => `${v} against the dam`, on: v => (guess = v) });
  const button = A.btn('Count the votes', turn, true);
  A.note(
    'Each dot represents one member who responded in January 1910. The numbers come from the Sierra Club; a National Park Service timeline lists 581 instead of 589.',
  );
  function turn() {
    from = moved();
    counted = !counted;
    start = performance.now();
    button.textContent = counted ? 'Mix them again' : 'Count the votes';
    say();
    cancelAnimationFrame(raf);
    const step = () => {
      b.paint();
      if (performance.now() - start < 1600 && !calm()) raf = requestAnimationFrame(step);
    };
    step();
  }
  function say() {
    head.textContent = counted
      ? `You guessed ${guess}. Almost four out of five opposed the dam. One supporter had helped found the club: Warren Olney, former mayor of Oakland. He left after this vote.`
      : `${ALL} members responded. How many opposed the dam?`;
  }
  say();
}

// ---------- which places were inside the protected land in which year
// s: held by the state, p: in the national park, o: outside. The last words say what happened.
const YEARS = ['1864', '1890', '1905', '1906', 'Today'],
  IN = [
    [
      'Yosemite Valley',
      's s s p p',
      'California managed it for 42 years, inside the surrounding national park. It joined the park on June 11, 1906.',
    ],
    [
      'Mariposa Grove',
      's s s p p',
      'It belonged to the 1864 grant, like Yosemite Valley. In 1890, it lay just outside the south boundary of the new park.',
    ],
    ['Tuolumne Meadows', 'o p p p p', 'The first proposal for the park left it out. John Muir advocated for its inclusion.'],
    [
      'Hetch Hetchy',
      'o p p p p',
      'Inside the park since 1890. Congress authorized the dam in 1913, and the land still belongs to Yosemite National Park.',
    ],
    ['Tioga Pass', 'o o p p p', 'The park expanded to the crest here in 1905. Today the pass serves as an entrance to the park.'],
    [
      'Wawona',
      'o p o o p',
      'Removed in 1905. The land around the hotel returned in 1932: 8,785 acres, paid for half by private gifts and half by Congress.',
    ],
    [
      'Sugar pine forest at Carl Inn',
      'o p o o p',
      'Removed in 1905 so it could be logged. In 1937, Congress voted to buy back 7,200 acres before the last big trees were cut.',
    ],
    ['Ackerson Meadow', 'o p o o p', 'Removed in 1905. It returned in 2016, and crews are restoring its wetlands.'],
    [
      'El Portal',
      'o p o o o',
      'Removed in 1905. Since 1958, the park has owned land here for offices and housing, just outside the boundary.',
    ],
    [
      'Devils Postpile',
      'o p o o o',
      'Removed in 1905. In 1910, a proposal called for blasting part of it for a dam. President Taft designated it a national monument in 1911.',
    ],
    [
      'Mount Ritter and the Minarets',
      'o p o o o',
      'Removed in 1905 for mines, timber, and grazing. Today they are wilderness in a national forest.',
    ],
  ],
  STATE = { s: ['State', COLOR.state], p: ['Park', COLOR.park], o: ['Out', null] };
export function insideOut() {
  let rows, words;
  A.pane(host => {
    const v = H('div', { class: 'v io' }, host),
      t = H('table', {}, v),
      head = H('tr', {}, H('thead', {}, t)),
      body = H('tbody', {}, t);
    H('th', { scope: 'col' }, head, 'Place');
    YEARS.forEach(y => H('th', { scope: 'col' }, head, y));
    rows = IN.map(([name, states], i) => {
      const tr = H('tr', {}, body),
        b = H('button', { type: 'button' }, H('th', { scope: 'row' }, tr), name);
      states.split(' ').forEach(k => {
        const [label, color] = STATE[k];
        H('span', { class: k, style: color ? `background:${color}` : '' }, H('td', {}, tr), label);
      });
      tr.addEventListener('click', () => set(i));
      b.addEventListener('focus', () => set(i));
      return tr;
    });
    words = H('div', { class: 't al-t' }, host);
  }, 'duo grow');
  A.note('Compiled from the boundary maps on this page. A place counts as inside when its center lay within the boundary.');
  function set(i) {
    rows.forEach((r, j) => r.classList.toggle('on', j === i));
    words.textContent = '';
    H('h3', {}, words, IN[i][0]);
    H('p', {}, words, IN[i][2]);
    H('h4', {}, words, 'How to read this');
    H(
      'p',
      {},
      words,
      'Green: inside the national park. Yellow: managed by the State of California. Select a place to see its history.',
    );
  }
  set(5);
}

// ---------- visitors in Stephen Mather's years
const SIGNS = [
  // year, words, how high they stand (visits), which side of the line, words for a narrow screen
  [1907, 'Railroad to El Portal', 120e3, 'start', 'Railroad'],
  [1913, 'Cars allowed in', 190e3, 'end', 'Cars'],
  [1915, 'World’s fairs in California. Mather arrives in Washington', 262e3, 'end', 'Mather starts'],
  [1920, 'First nature guides', 335e3, 'end', 'Nature guides'],
  [1926, 'All-year road opens', 410e3, 'end', 'Open all year'],
];
export function matherVisits() {
  const v = env.D.people.v,
    years = [];
  for (let y = 1906; y <= 1930; y++) years.push(y);
  A.chart(host => {
    const f = frame(host, {
        x: [1905.3, 1930.7],
        y: [0, 520e3],
        xt: [1906, 1910, 1915, 1920, 1925, 1930],
        yl: 'Annual visits to Yosemite',
      }),
      step = f.X(1907) - f.X(1906),
      w = step - Math.max(2, step * 0.18);
    SIGNS.forEach(([y, text, high, anchor, short]) => {
      const top = f.Y(high),
        lines = f.W < 620 ? [short] : text.split('. ');
      S(
        'line',
        { x1: f.X(y), x2: f.X(y), y1: top + 6, y2: f.Y(v[y]) - 4, stroke: 'var(--mut)', 'stroke-width': 1.5 },
        f.g,
      );
      lines.forEach((l, i) =>
        S(
          'text',
          {
            x: f.X(y) + (anchor === 'start' ? -4 : 4),
            y: top - (lines.length - 1 - i) * 18,
            'text-anchor': anchor,
            class: 'dl',
          },
          f.g,
          l,
        ),
      );
    });
    years.forEach(y => {
      const top = f.Y(v[y]),
        c = Math.min(4, (f.Y(0) - top) / 2),
        x0 = f.X(y) - w / 2;
      mark(
        S(
          'path',
          {
            d: `M${x0} ${f.Y(0)}V${top + c}q0 ${-c} ${c} ${-c}h${w - 2 * c}q${c} 0 ${c} ${c}V${f.Y(0)}z`,
            fill: y >= 1915 && y <= 1929 ? 'var(--c1)' : 'var(--mut)',
          },
          f.g,
        ),
        [String(y), [fmt(v[y]), 'visits']],
      );
    });
  });
  A.read('5,414 to 458,566', 'annual visits, from 1906 to 1930');
  A.legend([
    { c: 'var(--c1)', l: 'Stephen Mather’s years, 1915 to 1929' },
    { c: 'var(--mut)', l: 'Before and after' },
  ]);
  A.table(
    ['Year', 'Visits'],
    years.map(y => [y, v[y]]),
  );
  A.note('National Park Service counts. Before 1916, superintendents kept the tallies.');
}
