// Facts for the pages about the park's history. The form is described in land.js.
// The list of dates below the timeline is made from the same list as the timeline itself.
import { EVENTS, PARTS } from '../history/events.js';

const dates = PARTS.map(([from, heading], i) => {
  const until = PARTS[i + 1] ? PARTS[i + 1][0] : Infinity;
  return [heading, EVENTS.filter(e => e.y >= from && e.y < until).map(e => [`${e.when}: ${e.t}.`, e.p, e.src])];
});

export const HISTORY = {
  timeline: {
    what: 'Eighty-six dates, each with a picture and a source. Move along the line to skim them, or follow one story at a time.',
    glance: [
      ['8,000 years', 'or more since the first people'],
      ['1851', 'soldiers force Native families out'],
      ['1864', 'the Valley is protected'],
      ['1890', 'the national park begins'],
      ['1906', 'Valley and park become one'],
      ['1916', 'the Park Service begins'],
    ],
    facts: dates,
    tips: {
      fact: 'If one step stands for a hundred years, people have been here for at least 80 steps. The national park is the last step and a half.',
      ask: 'Which of these dates changed this place the most? Who would give a different answer?',
      do: 'Walk it. Mark 80 steps on a flat path. Put one person at the start and the others at 1851, 1864, 1890 and today. The last four will stand shoulder to shoulder.',
      where: 'Beside any old building. Ask when it was built, and what stood there before.',
      care: 'Be careful with “first” and “discovered.” People had known this Valley for thousands of years before any of these firsts.',
      tricks: [
        'Three dates are enough for a program: how it was, what happened, how it was after that.',
        'Say how long ago, not only the year. 1851 is about two long lives away.',
        'Follow one story at a time. Put the laws beside the story of Native people for the same years, and let the group compare.',
        'Set 8,000 years beside something that people know. The great pyramid of Egypt is about 4,500 years old, and writing is a little more than 5,000.',
      ],
      school: [
        ['Grade 3', 'History 3.3', 'Put six of these dates in order without seeing the years.'],
        ['Grade 4', 'History 4.4', 'Choose one road, hotel or railroad. How did it change who could come?'],
        [
          'Grade 8',
          'History 8.12',
          'Find three dates when people argued about how to use this land. What did each side want?',
        ],
        [
          'High school',
          'History 11.11',
          'Follow the laws from 1864 to today. What did each one protect, and from whom?',
        ],
      ],
      epc: 'V',
    },
  },
};
