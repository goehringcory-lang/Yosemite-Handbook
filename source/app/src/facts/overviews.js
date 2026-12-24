import { LONG } from './intros_long.js';
import { SEQ_SECTION } from '../sequoia/intro.js';

// The overview at the start of each section, shown between its pictures and its facts.
// One entry for each section, by its id in guide.js: text is a list of paragraphs, and src is a list of keys from
// sources.js, separated by spaces.
const SHORT = {
  astro: {
    text: [
      'Darkness is one of Yosemite’s living resources. Far from city glare, the high country still reveals thousands of stars and the band of the Milky Way, a sight hidden from nearly 80% of people in North America where they live. Even here, distant urban light reaches the horizon, making natural darkness a heritage that interpretive programs can name and help protect.',
      'Night follows its own calendar. True darkness fills only about one hour in five across the year, shrinking to less than five and a half hours on the shortest summer night. Give your eyes 20 to 30 minutes to adjust to the dark, and use dim red light to keep them adapted. As the sky turns with the seasons, the bright core of the Milky Way shines most clearly from July to October. Every individual star you see belongs to our own galaxy.',
    ],
    src: 'night falchi skycalc adapt stargaze sgra',
  },
  look: {
    text: [
      'Think of this section as your reference shelf. Look up heights, distances, and counts; search every fact in the handbook; read short answers to frequent visitor questions; and check common claims that may be outdated or mistaken. You can also see which plants and animals people photograph this month, read what happened on this day, find a study, or click any spot on the map to explore it. Facts change, so open the source and check its date before putting any number on a sign or handout.',
    ],
    src: '',
  },
  prog: {
    text: [
      'Effective interpretive programs begin with care, not with a pile of facts. Researchers who observed 376 ranger programs across 24 national parks found that the strongest programs came from people who cared and showed it, whereas programs built on facts alone left visitors less satisfied. Facts are what you build with. This section gathers what has worked, saves the facts you choose, suggests small items to carry, tests your eye with a photo quiz, offers paths through the handbook, and builds a timed program you can print.',
    ],
    src: 'stern greatprog',
  },
};

// Two sections were made of several, and keep the words of each: a list, in which every entry but the first has its own title
export const OVERVIEW = {
  ...SHORT,
  land: LONG.land,
  key: [
    LONG.life,
    { title: 'Species that tell Yosemite’s story', ...LONG.key },
    { title: 'The giant sequoias', ...SEQ_SECTION },
  ],
  human: [
    LONG.human,
    { title: 'What the timeline shows', ...LONG.timeline },
    { title: 'How to read Yosemite’s clocks', ...LONG.time },
  ],
};
