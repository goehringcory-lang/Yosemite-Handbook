import { LONG } from './intros_long.js';
import { SEQ_SECTION } from '../sequoia/intro.js';

// The overview at the start of each section, shown between its pictures and its facts.
// One entry for each section, by its id in guide.js: text is a list of paragraphs, and src is a list of keys from
// sources.js, separated by spaces.
const SHORT = {
  astro: {
    text: [
      'Yosemite’s night is one of its resources. Far from big cities, the high country still shows thousands of stars and the Milky Way, while almost 80 percent of the people in North America cannot see the Milky Way from where they live. City light reaches even this wilderness, and darkness is something that a program can name and protect.',
      'The night has its own calendar. Only about one hour in five of the year is truly dark, and the shortest night has less than five and a half hours of it. Your eyes need 20 to 30 minutes to get used to the dark, and dim red light keeps them there. The sky turns with the seasons: the bright middle of the Milky Way is easiest to see from July to October. Every single star you see belongs to our own galaxy.',
    ],
    src: 'night falchi skycalc adapt stargaze sgra',
  },
  look: {
    text: [
      'This is the reference shelf. Here you can look up heights, distances and counts, search every fact in the handbook, read short answers to questions visitors often ask, check things people say that may be wrong or out of date, see which plants and animals people photograph this month, read what happened on this day, find a study, and click a spot on the map to learn about it. Facts change, so before you put a number on a sign or a handout, open its source and check the date.',
    ],
    src: '',
  },
  prog: {
    text: [
      'Good programs begin with care, not with a pile of facts. Researchers who sat in on 376 ranger programs in 24 national parks found that the best ones came from people who cared and showed it, and that programs built on facts alone left visitors less satisfied. The facts are what you build with. This section gathers what has worked, keeps the facts you choose, suggests small things to carry, tests your eye with a picture quiz, offers paths through the handbook, and builds a timed program that you can print.',
    ],
    src: 'stern greatprog',
  },
};

// the five main sections have long introductions
export const OVERVIEW = { ...SHORT, land: LONG.land, life: LONG.life, key: LONG.key, human: LONG.human, time: LONG.time, seq: SEQ_SECTION };
