// Below the picture: stories to tell aloud, and the photographs with their credits.
import { H } from '../chart.js';
import { LZ } from '../data.js';
import { lend } from './common.js';
import { CLIMB_SOURCES, OLD } from './sources.js';
import { injectStyle } from './style.js';

const SRC = { ...OLD, ...CLIMB_SOURCES };

export const STORIES = [
  {
    id: 'halfdome',
    t: 'The man who drilled up Half Dome',
    when: '1875',
    p: [
      'In the 1860s the state geologist wrote that Half Dome never would be trodden by human foot. Then George Anderson, a Scottish blacksmith, went to work on its bare east side. He drilled a hole, set an iron bolt in it, stood on the bolt and drilled the next one.',
      'On October 12, 1875 he waved a flag from the top. Sally Dutcher followed that month, the first woman known to stand there. The cables you see today follow his line.',
    ],
    ask: 'Would you trust an iron pin you had hammered in yourself?',
    src: ['anderson', 'adventurers'],
  },
  {
    id: 'robbins',
    t: 'Royal Robbins and the face of Half Dome',
    when: 'June 1957',
    p: [
      'Look at the sheer side of Half Dome. In June 1957 Royal Robbins, Jerry Gallwas and Mike Sherrick spent five days on it, carrying steel pitons that Gallwas had made.',
      'At the top a man was waiting who had hoped to get there first. Warren Harding had hiked up the back to shake their hands. That summer Harding started up El Capitan.',
    ],
    ask: 'How would you feel about the people who beat you to it?',
    src: ['nwface', 'harding59'],
  },
  {
    id: 'harding',
    t: 'Warren Harding and the Nose',
    when: '1957 to 1958',
    p: [
      'Nobody had climbed a wall like it, so Harding’s team treated it like a great mountain: fixed ropes, camps, weeks of hauling. Crowds jammed the road to watch, and the team agreed to stay off the wall through the summer.',
      'They came back again and again. On the last night Harding worked up a leaning rock, drilling bolt after bolt, and at 6 in the morning on November 12, 1958 he pulled over the top: 45 days of climbing in 18 months.',
    ],
    ask: 'What is something you have had to come back to again and again?',
    src: ['harding59'],
  },
  {
    id: 'style',
    t: 'Harding, Robbins and how to climb',
    when: '1970 to 1971',
    p: [
      'To Harding the point was to get up, and a bolt was a fair tool. Robbins believed that how you climb matters as much as where you get. In 1970 Harding and Dean Caldwell spent 27 nights on a new line, and sent away the rescuers who came for them.',
      'Robbins climbed it next, meaning to chop the bolts behind him. After two pitches he stopped: it was harder and better than he had thought. The argument about what we leave behind has not stopped since.',
    ],
    ask: 'When is it fair to change the rock to get up it?',
    src: ['hardingw', 'dawn71'],
  },
  {
    id: 'hill',
    t: 'Lynn Hill: “It goes, boys!”',
    when: '1993',
    p: [
      'For 35 years people pulled on gear to get up parts of the Nose. In 1993 Lynn Hill climbed all of it with hands and feet, the rope there only to catch a fall. No man or woman had done it.',
      'The words people remember are “It goes, boys!”, climbers’ talk for “it can be done.” They are attributed to Hill and ran in a shoe advertisement that autumn. Where they were first said is not certain, and none of the accounts checked for this page puts them in Camp 4, so tell them as the line that summed up the climb.',
    ],
    ask: 'What have you been told could not be done?',
    src: ['hillw', 'hill94', 'goes'],
  },
  {
    id: 'honnold',
    t: 'Alex Honnold, no rope',
    when: '2017 and 2018',
    p: [
      'At 5:32 in the morning on June 3, 2017, Alex Honnold started up a route called Freerider with shoes and a bag of chalk, and no rope. At 9:28 he was on top of El Capitan.',
      'He had practiced for more than a year, on a rope. A year later he and Tommy Caldwell climbed the Nose in 1 hour, 58 minutes and 7 seconds. Tell what made the solo possible: years of rehearsal, not daring.',
    ],
    ask: 'What would you practice a hundred times before you tried it once for real?',
    src: ['natgeo', 'honnoldw'],
  },
];

const link = (p, key) => {
  const [label, url] = SRC[key];
  return H('a', { href: url, target: '_blank', rel: 'noopener' }, p, label);
};
const section = (p, title, id) => {
  const s = H('section', { class: 'cl-sec', id }, p);
  H('h2', {}, s, title);
  return s;
};

// photographs that are not copied into the handbook: links only
export const ELSEWHERE = [
  ['The Tom Frost Collection on Wikimedia Commons, all of the pictures in full size', CLIMB_SOURCES.frostCollection[1]],
  ['Alex Honnold on Freerider, photographs by Jimmy Chin (National Geographic)', CLIMB_SOURCES.natgeo[1]],
  ['Yosemite Climbing Association: the museum in Mariposa', CLIMB_SOURCES.museum[1]],
];

export function climbingBelow(p) {
  injectStyle();
  const s = section(p, 'Stories to tell', 'stories'),
    w = H('div', { class: 'cols' }, s);
  STORIES.forEach(q => {
    const a = H('article', { class: 'fact cl-story' }, w);
    H('p', { class: 'cl-when' }, a, q.when);
    H('h4', {}, a, q.t);
    q.p.forEach(t => H('p', {}, a, t));
    H('p', { class: 'cl-ask' }, a, 'Ask: ' + q.ask);
    const f = H('p', { class: 'fsrc' }, a);
    q.src.forEach((k, i) => {
      if (i) f.append('; ');
      link(f, k);
    });
  });
  photographs(p);
}

// the photographs of the data file by group, each with who made it, the license and where it came from.
// On a phone the groups are closed, because what comes after them would be far away.
function photographs(p) {
  const list = Object.values(LZ('climb').photos);
  if (!list.length && !ELSEWHERE.length) return;
  lend();
  const s = section(p, 'Photographs', 'photos'),
    groups = {};
  H(
    'p',
    {},
    s,
    'Choose a picture to see it larger. All were made smaller for this handbook, and one is a part of a book page. The title under each picture leads to the original.',
  );
  list.forEach(q => {
    if (!groups[q.g]) {
      const d = H('details', { class: 'cl-set' }, s),
        h = H('summary', {}, d);
      d.open = innerWidth > 900;
      H('h3', {}, h, q.g);
      H('span', {}, h, String(list.filter(o => o.g === q.g).length));
      groups[q.g] = H('div', { class: 'cl-gal' }, d);
    }
    const f = H('figure', {}, groups[q.g]),
      b = H('button', { type: 'button', 'aria-label': 'See larger: ' + q.cap, 'aria-expanded': 'false' }, f),
      im = H('img', { src: q.u, alt: q.alt, loading: 'lazy', width: q.w, height: q.h }, b);
    if (q.at) im.style.objectPosition = q.at;
    b.addEventListener('click', () => b.setAttribute('aria-expanded', f.classList.toggle('big')));
    const c = H('figcaption', {}, f);
    H('strong', {}, c, q.cap);
    const l = H('span', {}, c);
    H('a', { href: q.page, target: '_blank', rel: 'noopener', title: 'The original: ' + q.from }, l, q.t);
    l.append(`. ${[q.a, q.d].filter(Boolean).join(', ')}. `);
    if (q.licUrl) H('a', { class: 'lic', href: q.licUrl, target: '_blank', rel: 'noopener' }, l, q.lic);
    else l.append(q.lic);
  });
  if (ELSEWHERE.length) {
    H('h3', {}, s, 'Photographs elsewhere (linked, not copied)');
    const u = H('ul', {}, s);
    ELSEWHERE.forEach(([label, url]) => H('a', { href: url, target: '_blank', rel: 'noopener' }, H('li', {}, u), label));
  }
}
