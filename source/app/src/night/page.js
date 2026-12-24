// The page about the night sky: the words around its pictures. Facts and tips are in facts/night.js.
import { sourceOf } from '../facts/sources.js';

export const NIGHT_PAGE = {
  id: 'night',
  nav: 'Night sky',
  name: 'The night sky',
  short: 'Explore the real night sky for any date and hour above the measured skylines of five Yosemite viewpoints.',
  s: [
    {
      k: 'lights',
      t: 'An island of darkness',
      b: ['Over 99%', 'of Yosemite’s landscape free of satellite-detected artificial light'],
      p: 'A satellite captures this view on a clear, moonless night. Gold glows mark cities and towns across the San Francisco Bay, the Central Valley, Fresno, and Reno. The dark expanse between them is the Sierra Nevada, with Yosemite at its heart. Descend from orbit and look west across the park. That darkness lets visitors see the Milky Way from Yosemite Valley and sustains nocturnal wildlife such as owls, bats, and moths.',
    },
    {
      k: 'sky_live',
      t: 'The sky over Yosemite on any night',
      b: ['5 places', 'and every hour of the year'],
      p: 'Choose a viewpoint, date, and hour. Drag to pan around the sky, and select any star to see how long its light traveled. Use “Find” to turn toward an object. Outdoors, switch on “Red light” to preserve night vision across the handbook until you turn it off.',
    },
    {
      k: 'sky_tour',
      t: 'What to look for in each season',
      b: ['18 sights', 'visible to your unaided eyes'],
      p: 'Step through the seasons one sight at a time. A ring highlights where to look, and field instructions guide you there from familiar landmarks.',
    },
    {
      k: 'sky_dark',
      t: 'When it is truly dark',
      b: ['about 1,640 hours', 'without Sun or Moon in 2027'],
      p: 'Every night of the year lines up side by side, from evening at the top to dawn at the bottom. Slide across the calendar to track moonrise and moonset. Gold bars highlight the darkest viewing nights.',
    },
    {
      k: 'sky_walk',
      t: 'Walk through the solar system',
      b: ['34 feet', 'from a softball Sun to a poppy-seed Earth'],
      p: 'Shrink the Sun to a softball and scale every planet to match. Press Play to sense how vast and empty space really is. Try the same walk outdoors: “Show the distances” lists both feet and paces.',
    },
    {
      k: 'sky_light',
      t: 'The star of the year you were born',
      b: ['250 years', 'of starlight arriving tonight'],
      p: 'Starlight takes years to cross space. Select your birth year to see which star sent out light arriving tonight, paired with Yosemite history from that same year.',
    },
  ],
  hook: 'Switch off your flashlight and wait. In 20 minutes, a completely different sky will appear overhead.',
  door: 'Which star overhead sent out its light the year you were born?',
  arrive: 'Pause here and look up for one quiet minute. No one speaks, including me.',
  leave:
    'The starlight reaching this meadow tomorrow night is already hurtling through space. It began its journey before Yosemite was a park.',
  voice: {
    q: 'If the stars should appear one night in a thousand years, how would men believe and adore …',
    by: 'Ralph Waldo Emerson, “Nature,” 1836. Emerson visited Yosemite in 1871.',
    now: 'For millions of people, Emerson’s thought experiment has nearly come true: artificial light hides the Milky Way unless they travel to dark skies.',
  },
  know: 'Star positions, brightness, and distances come from the Hipparcos satellite catalog. Solar, lunar, and planetary positions are calculated directly in this page for any hour from 2026 to 2050. Viewpoint skylines derive from USGS elevation data without trees.',
  sure: [
    [
      'Strong',
      'Times of dusk, dawn, moonrise, and moonset match professional planetarium software within two minutes, as do distances to stars nearer than about 300 light-years.',
    ],
    ['Probable', 'Distances to remote luminous stars such as Betelgeuse and Deneb, which remain uncertain by up to a third.'],
    [
      'Preliminary',
      'Total stars visible above each skyline, calculated for this handbook down to sixth magnitude.',
    ],
    ['Limits', 'Smoke, haze, trees, and distant urban skyglow are not modeled in these sky charts.'],
  ],
  src: 'stargaze night adapt skycalc falchi kyba'
    .split(' ')
    .map(sourceOf)
    .concat([
      ['Data: Light Every Night, NOAA and the World Bank', 'https://registry.opendata.aws/wb-light-every-night/'],
    ]),
};
