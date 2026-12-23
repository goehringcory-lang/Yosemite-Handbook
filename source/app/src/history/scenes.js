// What the scenes of the history pages show. The keys are named in pages.js and human.js; app.js adds them to the others.
import { album } from './album.js';
import { GRANT_STORY, WATKINS, MUIR_LIFE, SKETCHES, PARK_STORY, CLUB_STORY, MATHER_STORY } from './albums.js';
import { letters, clubVote, insideOut, matherVisits } from './charts.js';
import { HETCH_BEFORE, HETCH_FIGHT } from './hetch.js';
import { lawReader, GRANT, PARK, SERVICE } from './law.js';
import { LINES } from './lines.js';
import { MARCH, BEHIND, WORDS } from './march.js';

const TAP = 'Tap a picture to look closer.';

export const HISTORY_SCENES = {
  // the Mariposa Battalion
  batt_march: () =>
    album(MARCH, {
      next: 'Next',
      note: 'Orange: the soldiers. White: Tenaya’s people. The routes are approximate, after the park historian Linda Greene.',
    }),
  batt_behind: () =>
    album(BEHIND, {
      next: 'Next',
      note: 'Numbers of people and deaths: Benjamin Madley, University of California, Los Angeles.',
    }),
  batt_words: () =>
    album(WORDS, {
      next: 'Next',
      note: 'Words are given as they were written down at the time, or as they were published.',
    }),

  // the Yosemite Grant of 1864
  grant_story: () => album(GRANT_STORY, { note: TAP }),
  grant_law: () => lawReader(GRANT),
  grant_watkins: () =>
    album(WATKINS, { note: TAP + ' Carleton Watkins made these on glass plates of 18 by 22 inches.' }),

  // John Muir
  muir_life: () => album(MUIR_LIFE, { note: TAP }),
  muir_sketch: () =>
    album(SKETCHES, {
      next: 'Next page',
      note: 'Muir’s own drawings and words from the summer of 1869. The book came out in 1911, and he had worked on the text again before that.',
    }),

  // the national park of 1890
  park_story: () => album(PARK_STORY, { note: TAP }),
  park_law: () => lawReader(PARK),

  // the Sierra Club
  club_story: () => album(CLUB_STORY, { note: TAP }),
  club_vote: clubVote,

  // the borders
  border_steps: () =>
    album(LINES, {
      next: 'Next',
      note: 'Green: national park. Yellow: held by the state. Orange: taken out. Light blue: added.',
    }),
  border_places: insideOut,

  // Hetch Hetchy
  hetch_before: () =>
    album(HETCH_BEFORE, { note: TAP + ' All of these pictures were made between 1907 and 1910, before the dam.' }),
  hetch_fight: () => album(HETCH_FIGHT, { next: 'Next' }),
  hetch_letters: letters,

  // Stephen Mather
  mather_story: () => album(MATHER_STORY, { note: TAP }),
  mather_law: () => lawReader(SERVICE),
  mather_visits: matherVisits,
};
