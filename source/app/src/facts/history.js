// Facts for the pages about the park's history. The form is described in land.js.
// The list of dates below the timeline is made from the same list as the timeline itself.
import { EVENTS, PARTS } from '../history/events.js';

const dates = PARTS.map(([from, heading], i) => {
  const until = PARTS[i + 1] ? PARTS[i + 1][0] : Infinity;
  return [heading, EVENTS.filter(e => e.y >= from && e.y < until).map(e => [`${e.when}: ${e.t}.`, e.p, e.src])];
});

export const HISTORY = {
  timeline: {
    what: 'Trace Yosemite’s story across 86 pivotal dates, each paired with a historic image and primary source. Move along the timeline to scan centuries of change, or follow one thread from deep Indigenous roots to modern stewardship.',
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
      where: 'Beside any historic building. Ask when workers built it and what stood there before.',
      care: 'Use words like “first” and “discovered” with care. Native American peoples knew and cared for Yosemite Valley for thousands of years before outsiders arrived.',
      tricks: [
        'Build a program around just three dates: what came before, what changed, and what followed.',
        'Translate years into human lifespans. The year 1851 sits roughly two long lifetimes ago.',
        'Trace parallel stories side by side. Pair park legislation with Native American history across the same years, and invite visitors to compare them.',
        'Anchor 8,000 years against familiar benchmarks. The Great Pyramid of Egypt is about 4,500 years old, and written language began a little more than 5,000 years ago.',
      ],
      school: [
        ['Grade 3', 'History 3.3', 'Arrange six timeline events in chronological order without looking at the dates.'],
        ['Grade 4', 'History 4.4', 'Choose one road, hotel, or railroad. Explain how it changed who could reach Yosemite.'],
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
      ],
      epc: 'V',
    },
  },
};
