// The page about the night sky: the words around its pictures. Facts and tips are in facts/night.js.
import { sourceOf } from '../facts/sources.js';

export const NIGHT_PAGE = {
  id: 'night',
  nav: 'Night sky',
  name: 'The night sky',
  short: 'The sky for any night and hour, over the real skyline of five places.',
  s: [
    {
      k: 'lights',
      t: 'An island of darkness',
      b: ['Over 99%', 'of the park’s ground without a lamp that a satellite can see'],
      p: 'This is what a satellite sees on a clear night without a Moon. The gold is lamps: the San Francisco Bay, the towns of the Central Valley, Fresno, Reno. The dark in the middle is the Sierra Nevada, and Yosemite is part of it. Fly down from orbit and look west over the park. This darkness is the reason that you can see the Milky Way from the Valley. It is also what owls, bats and moths need.',
    },
    {
      k: 'sky_live',
      t: 'The sky over Yosemite, on any night',
      b: ['5 places', 'and every hour of the year'],
      p: 'Choose a place, a date and an hour. Drag the sky to turn around, and tap a star to see how old its light is. “Find” turns you toward something. For use outdoors, press “Red light”: it stays on in the whole handbook until you turn it off.',
    },
    {
      k: 'sky_tour',
      t: 'What to look for in each season',
      b: ['18 things', 'that you can find with your own eyes'],
      p: 'Go through the seasons one step at a time. A ring shows where to look, and the text says how to get there from something easy.',
    },
    {
      k: 'sky_dark',
      t: 'When it is truly dark',
      b: ['about 1,640 hours', 'without Sun and Moon in 2027'],
      p: 'Every night of a year stands side by side here, from the evening at the top to the morning at the bottom. Slide through the nights to see when the Moon rises or sets. The gold bars mark the best nights.',
    },
    {
      k: 'sky_walk',
      t: 'Walk through the solar system',
      b: ['34 feet', 'from a softball Sun to a poppy-seed Earth'],
      p: 'The Sun is a softball, and everything else has the same scale. Press Play and feel how much of space is empty. You can do the same walk outdoors: “Show the distances” gives you the feet and the steps.',
    },
    {
      k: 'sky_light',
      t: 'The star of the year you were born',
      b: ['250 years', 'of light, arriving tonight'],
      p: 'Light needs time. Choose the year in which you were born, and see which star sent out its light then, and what was happening in Yosemite.',
    },
  ],
  hook: 'Turn off your light and wait. In 20 minutes this will be a different sky.',
  door: 'Which light up there set out in the year you were born?',
  arrive: 'Stop here and look up for one minute. Nobody talks, and that includes me.',
  leave:
    'The light that will reach this meadow tomorrow night is already on its way. It set out before this was a park.',
  voice: {
    q: 'If the stars should appear one night in a thousand years, how would men believe and adore …',
    by: 'Ralph Waldo Emerson, “Nature,” 1836. He visited Yosemite in 1871.',
    now: 'For many people this has almost come true. They live under so much light that they have to travel to see the Milky Way.',
  },
  know: 'Places, brightness and distances of the stars come from the Hipparcos satellite. The Sun, the Moon and the planets are worked out in this page for any hour from 2026 to 2050. The skylines come from USGS elevation data, without trees.',
  sure: [
    [
      'Strong',
      'Times of dusk, dawn, moonrise and moonset. They agree with a professional star program within two minutes. Distances of stars nearer than about 300 light-years.',
    ],
    ['Probable', 'Distances of far, bright stars such as Betelgeuse and Deneb. They could be wrong by a third.'],
    [
      'Preliminary',
      'How many stars stand above each skyline. We counted them for this handbook, down to the sixth magnitude.',
    ],
    ['Limits', 'Smoke, haze, trees and city light are not in the pictures.'],
  ],
  src: 'stargaze night adapt skycalc falchi kyba'
    .split(' ')
    .map(sourceOf)
    .concat([
      ['Data: Light Every Night, NOAA and the World Bank', 'https://registry.opendata.aws/wb-light-every-night/'],
    ]),
};
