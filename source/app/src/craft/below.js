// Below the facts on the page about running a program: the park's 13 themes with the pages that belong to each one, and
// one school lesson in five steps.
import { H } from '../chart.js';
import { get } from '../guide.js';
import { A, para, btn, source } from '../tool.js';
import { sourceOf } from '../facts/sources.js';

// the themes of the park's Foundation Document (2016), shortened and in our own words: [name, what it says, pages]
const THIRTEEN = [
  [
    'Beauty',
    'People come from all over the world for the beauty of this place, and find peace in it.',
    'pictures muir people',
  ],
  [
    'Rock, water and ice',
    'The ground here keeps changing, and it shows how mountains are made and worn down.',
    'making rock ice rockfall',
  ],
  [
    'Giant sequoias',
    'They are so old and so large that people began to protect land because of them.',
    'sequoia fire grant',
  ],
  [
    'Wilderness',
    'Some land is worth most when nature is left to itself. Nearly all of Yosemite is kept that way.',
    'air night links',
  ],
  [
    'Wild rivers',
    'The Merced and the Tuolumne carry the history of nature and of people along their banks.',
    'rivers water snow',
  ],
  [
    'Tuolumne Meadows',
    'People have lived with this river, its meadows and its domes for at least 8,000 years.',
    'plants first club',
  ],
  [
    'A living laboratory',
    'So many kinds of life at so many heights make this a place where the world can learn.',
    'birds mammals forest papers',
  ],
  [
    'The first people',
    'Many Native peoples met here, traded, and shared what they knew. They still do.',
    'first oak battalion names',
  ],
  [
    'The national park idea',
    'In 1864 land was set aside for everyone because it was beautiful. That had not happened before.',
    'grant park timeline',
  ],
  [
    'People and the park since 1850',
    'Tourists, soldiers, rangers and quarrels over land made the park what it is.',
    'army hetch mather borders firefall',
  ],
  [
    'Buildings that fit the land',
    'Architects of the Park Service first tried out their rustic style of wood and stone here.',
    'oldvillage people mather',
  ],
  ['A place for the whole world', 'Since 1984 Yosemite has been a World Heritage Site.', 'numbers people'],
  [
    'Climbing',
    'Climbers are tied to this rock by history, by their hands and by what they feel for it.',
    'climbing rock falcon',
  ],
];

// the five steps of the 5E model, with a lesson about where the water goes: [step, what it is for, what to do]
const LESSON = [
  [
    'Engage',
    'Make them curious.',
    'Hold up a glass of water. Where was this water last month? Write down every guess.',
  ],
  [
    'Explore',
    'Let them find out by themselves.',
    'Everybody crumples a sheet of paper and opens it halfway. Color the ridges with a washable blue marker, spray water on them, and watch where it runs.',
  ],
  [
    'Explain',
    'Now come the words.',
    'They say what they saw. Then you add the names: ridge, stream, watershed. Find the Merced and the Tuolumne on a map.',
  ],
  [
    'Elaborate',
    'Use it for something new.',
    'What happens in the Valley when the snow melts a month early? The pages about snow and rivers have the numbers.',
  ],
  [
    'Evaluate',
    'See what they understood.',
    'Everybody draws the way of one drop from Mount Lyell to a kitchen tap, and marks three places where people change it.',
  ],
];

export function craftBelow(p) {
  const t = H('section', { id: 'thirteen' }, p);
  H('h2', {}, t, 'The park’s 13 themes, and where to find the facts');
  para(
    t,
    'The park’s planners wrote down what the stories of this place are about. This is a short form in our own words.',
    'dim',
  );
  const w = H('ol', { class: 'thirteen' }, t);
  THIRTEEN.forEach(([name, text, pages]) => {
    const l = H('li', {}, w);
    H('h3', {}, l, name);
    para(l, text);
    const b = H('div', { class: 'links' }, l);
    pages.split(' ').forEach(id => btn(b, get(id).nav, () => A.go(id)));
  });
  source(t, ...sourceOf('founding'));

  const c = H('section', { id: 'lesson' }, p);
  H('h2', {}, c, 'A school lesson in five steps');
  para(
    c,
    'Many science lessons in this country follow these five steps. The important part is the order: students explore first, and the explaining comes after. The example is about a watershed, and it fits the standards 5-ESS2-1 and MS-ESS2-4.',
    'dim',
  );
  const s = H('ol', { class: 'lesson' }, c);
  LESSON.forEach(([step, aim, what]) => {
    const l = H('li', {}, s);
    H('h3', {}, l, step);
    para(l, aim, 'dim');
    para(l, what);
  });
  source(c, ...sourceOf('fivee'));
}
