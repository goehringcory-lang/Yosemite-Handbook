// The village map of May 1, 1920, from Ansel Hall's guide book: tap a number to read what stood there.
import { H } from '../chart.js';
import { LZ } from '../data.js';
import { calm, clamp } from '../kit.js';
import { A } from '../tool.js';
import { NEW, OLD } from './buildings.js';

const span = ([, from, to]) => (to ? `${from} to ${to}` : `since ${from}`);
// a building of the Old Village, under the name that the map gives it
const house = (key, name = OLD[key][0], text = OLD[key][3]) => [name, span(OLD[key]), text, OLD[key][4]];

// number on the map: [name, years, what it was, what became of it]
const NUMBERS = {
  1: house('store', 'Post office and general store'),
  2: house('boysen'),
  3: house('foley'),
  4: house('office', 'National Park Service office'),
  5: house('best'),
  6: house('pavilion', 'Government pavilion'),
  7: house('cosmo', 'The Cosmopolitan'),
  8: house('ivy'),
  9: house('sentinel'),
  10: house('cedar'),
  11: [
    'River Cottage',
    '1882 to 1938',
    'The key beside the map names this River Cottage. A 1913 list places Oak Cottage here and River Cottage beside the Sentinel Hotel.',
    'Workers tore down River Cottage in 1938 and Oak Cottage in 1941.',
  ],
  12: house('rock'),
  13: [
    'The Native Sons’ sequoia',
    'planted in 1908',
    'A young giant sequoia planted by the Native Sons of the Golden West, an organization for native-born Californians.',
  ],
  14: [
    'George Fiske’s house',
    '',
    'George Fiske photographed Yosemite starting in 1879, including in winter. A 1904 fire destroyed his earlier home along with his cameras and negatives.',
  ],
  15: house(
    'bakery',
    'Bakery and creamery',
    'Bridget Degnan sold bread here from a brick oven at the back of the house that held 100 loaves.',
  ),
  16: house('butcher', 'Butcher shop'),
  17: house('pillsbury', 'Pillsbury’s Studio'),
  18: house('chapel'),
  20: [
    'Foot bridge',
    '',
    'The direct foot route from the village to Yosemite Falls.',
    'Torn down; crews removed the last concrete piers in 1934.',
  ],
  21: [
    'Sentinel Bridge',
    'since 1919',
    'A concrete bridge replacing an 1878 iron span that had been limited to three tons since 1913.',
    'Widened in 1960.',
  ],
  22: [
    'The old Jorgensen studio',
    span(OLD.jorgensen),
    'The painter left in 1917. In summer 1920, the park named his studio the Yosemite Museum, and the collection moved in two years later.',
    OLD.jorgensen[4],
  ],
  23: [
    'Site of the Grizzly Hotel',
    '1916 to 1924',
    'A company laid the foundation for a large hotel here in 1916 and built no further.',
    'In February 1924, workers removed the stones and filled the excavation.',
  ],
  24: [
    'Site of the new Administration Building',
    '',
    'In 1920, this building existed only as a plan. It is the first sign on a map that the village would relocate.',
    'The building opened in November 1924.',
  ],
  25: ['Rangers’ Clubhouse', span(NEW.club), NEW.club[3], 'Rangers still live there.'],
  26: [
    'Government barns and shops',
    'since 1916',
    'Stables, workshops, and sheds for the crews who kept the park running.',
  ],
  27: [
    'Zoo',
    '1918 to 1933',
    'The zoo began with three mountain lion cubs whose mother had been killed; bears arrived later.',
    'By the late 1920s, park leaders questioned keeping wild animals in cages and removed the zoo in 1933.',
  ],
  28: ['Government cottages', '', 'Homes for park employees, close to the school and workshops.'],
  29: [
    'Old Camp Lost Arrow',
    '1901 to 1915',
    'A tent camp with wooden floors and beds for 250 guests.',
    'Closed in 1915.',
  ],
  30: ['School', '1918 to 1956', 'Built in 1918 for 15 to 20 children.', 'Today’s school replaced it in 1956.'],
  31: [
    'Yosemite Lodge',
    'since 1916',
    'The US Army camped here until 1914. Two years later, a company converted the Army’s buildings into a hotel.',
    'It remains a hotel today, with newer buildings.',
  ],
  32: ['Swimming pool', 'since 1916', 'Part of the lodge, open to everyone for swimming.'],
  33: [
    'Government cottages',
    '',
    'The first homes for park employees were cottages left behind at the US Army’s nearby camp.',
  ],
  34: ['Superintendent’s house', 'since 1912', 'Built by the US Army.', 'Almost completely rebuilt in 1929.'],
  35: [
    'Hospital',
    '1912 to 1934',
    'Built by the US Army and open to visitors as well. During busy 1920s summers, it grew so crowded that patients slept on the porch.',
    'A new hospital opened in 1930, and crews tore this one down in 1934.',
  ],
};
const ORDER = Object.keys(NUMBERS).map(Number),
  LAST_ON_STREET = 18,
  CLOSE = 2; // screen pixels for one pixel of the scan, close up

export function oldPlan() {
  const { w, h, u, n: spots } = LZ('village').map;
  let at = 0, // place in ORDER
    close = false, // Main Street close up, or the whole map
    hand = null; // how far a hand has moved the map: [x, y]
  let area, frame, words, views;
  const dots = {};

  A.pane(host => {
    area = H('div', { class: 'v oldmap' }, host);
    frame = H('div', { class: 'om-map' }, area);
    H('img', { src: u, alt: 'Map of Yosemite Village on May 1, 1920, drawn in ink', draggable: 'false' }, frame);
    ORDER.forEach((n, i) => {
      const dot = H('button', { type: 'button', 'aria-label': `${n}, ${NUMBERS[n][0]}` }, frame, String(n));
      dot.classList.toggle('new', n > LAST_ON_STREET);
      dot.style.left = spots[n][0] + '%';
      dot.style.top = spots[n][1] + '%';
      dot.addEventListener('click', () => choose(i));
      dots[n] = dot;
    });
    const street = H('button', { type: 'button', class: 'om-st' }, frame, 'Main Street');
    street.addEventListener('click', () => choose(ORDER[at] > LAST_ON_STREET ? 0 : at));
    views = H('div', { class: 'seg', role: 'group', 'aria-label': 'Part of the map' }, area);
    [
      ['Whole map', false],
      ['Close up', true],
    ].forEach(([label, value]) =>
      H('button', { type: 'button' }, views, label).addEventListener('click', () => look(value)),
    );
    words = H('div', { class: 't', 'aria-live': 'polite' }, host);
  }, 'duo story');
  const back = A.btn('Back', () => choose(at - 1)),
    next = A.btn('Next number', () => choose(at + 1), true),
    list = A.select(
      'Go to',
      ORDER.map((n, i) => [i, `${n}. ${NUMBERS[n][0]}`]),
      at,
      i => choose(+i),
    );
  A.note(
    'From “Guide to Yosemite” by Ansel F. Hall (1920), public domain. The key beside the map also lists a garage as number 19, which does not appear on the map itself.',
  );
  A.keys(e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step || e.target.matches('select') || !ORDER[at + step]) return false;
    e.preventDefault();
    choose(at + step);
    return true;
  });
  const watch = new ResizeObserver(() => place(false));
  watch.observe(area);
  A.on(() => watch.disconnect());

  function choose(i) {
    if (!ORDER[i]) return;
    at = i;
    look(ORDER[i] <= LAST_ON_STREET);
    list.value = i;
    back.disabled = !i;
    next.disabled = i === ORDER.length - 1;
    const n = ORDER[i],
      [name, years, text, end] = NUMBERS[n];
    words.textContent = '';
    H('p', { class: 'om-n' }, words, String(n));
    H('h3', {}, words, name);
    H('p', { class: 'om-y' }, words, years || '');
    H('p', {}, words, text);
    if (end) {
      H('strong', {}, words, 'What became of it');
      H('p', {}, words, end);
    }
    words.scrollTop = 0;
  }
  function look(value) {
    close = value;
    hand = [0, 0];
    [...views.children].forEach((b, i) => b.setAttribute('aria-pressed', !!i === close));
    frame.classList.toggle('close', close);
    ORDER.forEach(n => dots[n].classList.toggle('on', n === ORDER[at]));
    place(!calm());
  }
  // the whole map fills the picture; close up, the chosen number is in the middle
  function place(glide) {
    const W = area.clientWidth,
      Hh = area.clientHeight,
      whole = Math.min((W - 16) / w, (Hh - 16) / h),
      k = close ? Math.max(CLOSE, whole * 1.6) : whole,
      spot = spots[ORDER[at]],
      put = (part, size, room, moved) =>
        size <= room ? (room - size) / 2 : clamp(room / 2 - part * size + moved, room - size - 8, 8);
    frame.style.transition = glide ? '' : 'none';
    frame.style.width = w * k + 'px';
    frame.style.height = h * k + 'px';
    frame.style.left = put(spot[0] / 100, w * k, W, hand[0]) + 'px';
    frame.style.top = put(spot[1] / 100, h * k, Hh, hand[1]) + 'px';
    area.style.touchAction = close ? 'none' : 'pan-y';
  }
  // a hand moves the map; a tap between the numbers takes the nearest one
  let from = null;
  area.addEventListener('pointerdown', e => {
    from = [e.clientX, e.clientY, hand[0], hand[1], false];
  });
  area.addEventListener('pointermove', e => {
    if (!from || !close) return;
    const [dx, dy] = [e.clientX - from[0], e.clientY - from[1]];
    if (!from[4] && Math.hypot(dx, dy) < 6) return;
    from[4] = true;
    area.setPointerCapture(e.pointerId);
    hand = [from[2] + dx, from[3] + dy];
    place(false);
  });
  area.addEventListener('pointerup', () => setTimeout(() => (from = null)));
  area.addEventListener('pointercancel', () => (from = null));
  area.addEventListener('click', e => {
    if (e.target.closest('button') || (from && from[4])) return;
    const near = ORDER.filter(n => close || n > LAST_ON_STREET)
      .map(n => {
        const b = dots[n].getBoundingClientRect();
        return [Math.hypot(e.clientX - (b.left + b.right) / 2, e.clientY - (b.top + b.bottom) / 2), n];
      })
      .sort((a, b) => a[0] - b[0])[0];
    if (near[0] < 34) choose(ORDER.indexOf(near[1]));
  });
  choose(0);
  look(false);
}
