// The page about the Firefall: the words around its pictures. Facts and tips are in facts/firefall.js.
import { sourceOf } from '../facts/sources.js';

export const FIREFALL_PAGE = {
  id: 'firefall',
  nav: 'The Firefall',
  name: 'The Firefall',
  short: 'A bonfire pushed off Glacier Point for almost a hundred years, and the waterfall that glows in February.',
  s: [
    {
      k: 'firefall_photo',
      t: 'The Firefall, summer 1962',
      b: ['890 feet', 'how far the coals fell, from the edge to a ledge'],
      p: 'A real photograph. A person pushed glowing coals of red fir bark over the edge of Glacier Point, slowly, with a long rake.',
    },
    {
      k: 'firefall_years',
      t: '96 years, and who came to see it',
      b: ['413 times', 'as many visits in 1967 as in 1906'],
      p: 'Each bar is one year. The show stayed the same. The crowd did not.',
    },
    {
      k: 'firefall_horsetail',
      t: 'Why Horsetail Fall glows in February',
      b: ['February 10 to 26', 'the park’s dates for 2026'],
      p: 'Choose a day, and let the last hour of sun run. The cliff, the horizon and the Sun are the real ones. Look how little of the wall is left in the light in the middle of February.',
    },
  ],
  hook: 'Every summer night at nine, people pushed a fire off that cliff. Thousands came to see it. Why did it stop?',
  door: 'Which of the things that we enjoy in parks today will look strange in fifty years?',
  arrive:
    'Look at the edge of the cliff, and let your eyes go down a quarter of the way. That is where the fire ended.',
  leave: 'It took one sentence to end the Firefall. The waterfall was there before it, and nobody had to light it.',
  voice: {
    q: 'It was a spectacular sight, but as appropriate to the majesty of Yosemite Valley as horns on a rabbit.',
    by: 'George Hartzog, director of the National Park Service, on ending the Firefall',
    now: 'Since 1968 the only “firefall” is a waterfall in the evening sun.',
  },
  know: 'The story comes from the National Park Service’s history of the park, from its magazine Yosemite Nature Notes, and from the newspaper of the park’s employees. The shape of the cliffs comes from the airplane laser scan of 2019. The light on Horsetail Fall is worked out from the place of the Sun and the shape of the land.',
  sure: [
    ['Strong', 'The height of the fall of coals. A string in 1949 and a laser in 2019 give almost the same number.'],
    ['Strong', 'The last Firefall, on January 25, 1968, and why it ended.'],
    ['Uncertain', 'Who had the idea, and in which year. The oldest accounts were written down decades later.'],
    [
      'Preliminary',
      'The colors and hours of light on Horsetail Fall. We worked them out for this handbook, for clear air. They fit the dates that the park publishes, but nobody has checked them on the spot.',
    ],
  ],
  src: 'greene nn1934 nn1949 sentinel68 firefall horsetail hf2026 westgap'.split(' ').map(sourceOf),
};
