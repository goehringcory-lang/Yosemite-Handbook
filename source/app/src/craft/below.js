// Below the facts on the page about running a program: the park's 13 themes with the pages that belong to each one, and
// one school lesson in five steps.
import { H } from '../chart.js';
import { get } from '../guide.js';
import { A, para, btn, source } from '../tool.js';
import { sourceOf } from '../facts/sources.js';

// the themes of the park's Foundation Document (2016), shortened and in our own words: [name, what it says, pages]
const THIRTEEN = [
  [
    'Beauty and renewal',
    'People travel from around the world to experience Yosemite’s dramatic beauty and find inspiration and renewal.',
    'pictures muir people',
  ],
  [
    'Rock, water, and ice',
    'Yosemite’s evolving landscape visibly reveals the geologic forces that build, sculpt, and wear down mountain ranges.',
    'making rock ice rockfall',
  ],
  [
    'Giant sequoias',
    'The extraordinary age and stature of giant sequoias inspired the world’s earliest legal efforts to protect wild landscapes.',
    'sequoia fire grant',
  ],
  [
    'Wilderness',
    'Some landscapes hold greatest value where natural processes unfold untrammeled; nearly all of Yosemite is protected as designated wilderness.',
    'air night links',
  ],
  [
    'Wild rivers',
    'The Wild and Scenic Merced and Tuolumne Rivers weave together Yosemite’s natural systems and human history along their corridors.',
    'rivers water snow',
  ],
  [
    'Tuolumne Meadows',
    'People have lived alongside this subalpine river, its broad meadows, and its granite domes for at least 8,000 years.',
    'plants first club',
  ],
  [
    'A living laboratory',
    'Extraordinary species diversity across dramatic elevation zones makes Yosemite a vital outdoor laboratory for scientific discovery.',
    'birds mammals forest papers',
  ],
  [
    'The first people',
    'Many Native American peoples gathered, traded, and shared knowledge across Yosemite for millennia, and associated Tribes continue those living ties today.',
    'first oak battalion names',
  ],
  [
    'The national park idea',
    'In 1864, setting aside Yosemite’s scenery for everyone launched a groundbreaking conservation ethic that reshaped land stewardship worldwide.',
    'grant park timeline',
  ],
  [
    'People and the park since 1850',
    'Visitors, soldiers, rangers, and public debates over conservation and use continually shaped Yosemite into the park it is today.',
    'army hetch mather borders firefall',
  ],
  [
    'Architecture in harmony with nature',
    'National Park Service architects pioneered their signature rustic style of native wood and stone right here in Yosemite.',
    'oldvillage bridges people mather',
  ],
  ['A shared world heritage', 'Recognized as a World Heritage Site since 1984, Yosemite holds universal significance for humanity.', 'numbers people'],
  [
    'Climbing',
    'Generations of climbers connect to Yosemite’s granite walls through history, physical craft, and enduring stewardship.',
    'climbing rock falcon',
  ],
];

// the five steps of the 5E model, with a lesson about where the water goes: [step, what it is for, what to do]
const LESSON = [
  [
    'Engage',
    'Spark curiosity.',
    'Hold up a glass of water and ask: where was this water one month ago? Record every student hypothesis without correcting.',
  ],
  [
    'Explore',
    'Let students investigate firsthand.',
    'Give each student a sheet of paper to crumple and partially unfold into ridges and valleys. Trace the high ridges with washable blue marker, mist with water, and observe where streams collect.',
  ],
  [
    'Explain',
    'Connect discovery to vocabulary.',
    'Invite students to describe what they saw, then introduce the terms ridge, stream, and watershed. Locate the Merced and Tuolumne watersheds on a park map.',
  ],
  [
    'Elaborate',
    'Apply the concept to a real challenge.',
    'Ask what changes in Yosemite Valley when high-country snow melts a month early, using data from the Snow and Rivers pages.',
  ],
  [
    'Evaluate',
    'Check understanding.',
    'Have each student sketch the journey of one drop of water from Mount Lyell to a kitchen tap, marking three points where human choices influence it.',
  ],
];

export function craftBelow(p) {
  const t = H('section', { id: 'thirteen' }, p);
  H('h2', {}, t, 'The park’s 13 interpretive themes and where to find the facts');
  para(
    t,
    'Yosemite’s Foundation Document defines the park’s core interpretive stories. Here is a concise summary in plain language.',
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
    'Many US science educators use this five-step inquiry sequence. Order matters: students explore phenomena firsthand before formal terms are introduced. This watershed example aligns with Next Generation Science Standards 5-ESS2-1 and MS-ESS2-4.',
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
