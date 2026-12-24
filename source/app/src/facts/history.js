// Facts for the pages about the park's history. The form is described in land.js.
// The list of dates below the timeline is made from the same list as the timeline itself.
import { EVENTS, PARTS } from '../history/events.js';

const dates = PARTS.map(([from, heading], i) => {
  const until = PARTS[i + 1] ? PARTS[i + 1][0] : Infinity;
  return [heading, EVENTS.filter(e => e.y >= from && e.y < until).map(e => [`${e.when}: ${e.t}.`, e.p, e.src])];
});

export const HISTORY = {
  timeline: {
    what: 'Every key date of Yosemite’s story on one line. Drag it to scan centuries of change, or follow one thread from deep Indigenous roots to modern stewardship.',
    glance: [
      ['8,000 years', 'or more of Native American presence in the region'],
      ['1851', 'state battalion drives Native American families from Yosemite Valley'],
      ['1864', 'Yosemite Grant protects Yosemite Valley and the Mariposa Grove'],
      ['1890', 'Congress establishes Yosemite National Park'],
      ['1906', 'Yosemite Valley and the Mariposa Grove join the national park'],
      ['1916', 'Congress creates the National Park Service'],
    ],
    facts: dates,
    tips: {
      fact: 'If one step represents 100 years, people have lived here for at least 80 steps. The national park spans only the last step and a half.',
      ask: 'Which date on this timeline changed Yosemite the most, and who might choose a different date?',
      do: 'Walk the timeline together. Mark 80 paces along a flat path. Place one person at the start and others at 1851, 1864, 1890, and today. The final four people will stand shoulder to shoulder.',
      where:
        'Beside any historic building: ask when workers built it and what stood there before. A meadow overlooking Yosemite Valley brings the 1851 Mariposa Battalion, the 1864 Yosemite Grant, and the floods of the Merced River into one frame. Any overlook showing a burned slope, an open meadow, or a glacial moraine works too.',
      care: 'Use words like “first” and “discovered” with care. Native American peoples knew and cared for Yosemite Valley for thousands of years before outsiders arrived. Yosemite’s seven traditionally associated Tribes are living communities today, so speak of them in the present tense, and leave sacred stories to Tribal members. Some historic photographs, maps, and accounts reflect past bias, and all reflect their makers’ priorities. Ask visitors what the creator chose to leave out.',
      tricks: [
        'Build a program around just three dates: what came before, what changed, and what followed.',
        'Translate years into human lifespans. The year 1851 sits roughly two long lifetimes ago.',
        'Trace parallel stories side by side. Pair park legislation with Native American history across the same years, and invite visitors to compare them.',
        'Anchor 8,000 years against familiar benchmarks. The Great Pyramid of Egypt is about 4,500 years old, and written language began a little more than 5,000 years ago.',
        'Always attribute quotations. A speaker’s name and year bring historic voices to life.',
        'Anchor dates in familiar history. Remind visitors that President Lincoln signed the 1864 Yosemite Grant during the Civil War.',
        'Ask who is missing from a historic photograph or plaque, then share their contributions.',
        'Hold a historic photograph up beside the exact modern view and invite visitors to spot what changed.',
        'Ask how visitors traveled to Yosemite today, then compare their journey with the multi-day trip in 1870.',
        'Focus on one clear change in a single place. Two contrasting images tell a stronger story than ten.',
        'Give visitors a moment to discover the change themselves before naming it.',
        'Ask what future visitors might notice about our era a century from now.',
      ],
      school: [
        ['Grade 3', 'History 3.3', 'Arrange six timeline events in chronological order without looking at the dates.'],
        [
          'Grade 4',
          'History 4.4',
          'Choose one road, hotel, or railroad. Explain how it changed who could reach Yosemite.',
        ],
        [
          'Grade 8',
          'History 8.12',
          'Find three dates when people debated how to use this land. Explain what each side sought.',
        ],
        [
          'High school',
          'History 11.11',
          'Trace federal and state laws from 1864 to today. Identify what each law protected and from whom.',
        ],

        [
          'Grade 4',
          '4-ESS2-2',
          'Compare a topographic map and a photograph of the same Yosemite landmark. What does each reveal?',
        ],
        ['Grade 3', 'History 3.3', 'Arrange five milestones in Yosemite’s history in chronological order.'],
        [
          'Grade 4',
          'History 4.4',
          'Research how a group of historic roadbuilders constructed Yosemite’s early travel corridors.',
        ],
        [
          'Middle school',
          'MS-ESS2-2',
          'Match landscape changes to their timescales: a week, a century, or a million years.',
        ],
        [
          'High school',
          'History 11.2',
          'Compare one historic photograph with one primary written account. Where do their perspectives differ?',
        ],
      ],
      epc: 'V',
    },
  },
};
