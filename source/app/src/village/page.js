// The page about the Old Village: the words around its pictures. Facts and tips are in facts/village.js.
import { sourceOf } from '../facts/sources.js';

export const VILLAGE_PAGE = {
  id: 'oldvillage',
  nav: 'Old Village',
  name: 'The Old Village',
  short: 'The main street of Yosemite Valley, house by house, and why it moved across the river.',
  s: [
    {
      k: 'village_years',
      t: 'Two villages, year by year',
      b: ['18 of 19', 'buildings are gone. The chapel is left'],
      p: 'Pull the slider, or press “Next change.” Houses appear in the year when they came to this place, and leave a dashed line when they went. Tap a house to read about it.',
    },
    {
      k: 'village_street',
      t: 'Walk down Main Street in 1913',
      b: ['18 doors', 'on a street of about 650 feet'],
      p: 'Go from door to door, or pull the street along. The fronts are drawn to scale from old descriptions, and the skyline behind them is the real one. In the dark theme it is evening.',
    },
    {
      k: 'village_sun',
      t: 'The side with the Sun',
      b: ['2¾ or 7 hours', 'of sun on December 21'],
      p: 'The upper picture is the sky over the Old Village, the lower one the sky over today’s village. Choose a day, and watch the Sun find its way along the cliffs.',
    },
    {
      k: 'village_plan',
      t: 'The village map of May 1, 1920',
      b: ['35 numbers', 'on the first ranger naturalist’s map'],
      p: 'This is the map from Ansel Hall’s guide book. Tap a number to see what stood there. It shows the old village at its fullest, and it already marks the places for the new one.',
    },
  ],
  hook: 'You are standing on Main Street. There were 19 buildings around you. Which one is left?',
  door: 'What will people take down a hundred years from now, and what will they be sorry about?',
  arrive: 'Look at the meadow for a moment. Then look for one thing here that people made.',
  leave: 'A village took 70 years to build and 40 years to take away. The meadow needed no plan.',
  voice: {
    q: 'The place has, during the last few years, come to resemble Coney Island.',
    by: 'Major Harry C. Benson, in charge of the park for the Army, August 6, 1906',
    now: 'He wanted most of the shops closed. It took until 1963.',
  },
  know: 'The buildings, their dates and their end come from the National Park Service’s own history of the park. The places on the map come from a sketch of 1920. Today’s buildings, roads and river come from OpenStreetMap. Hours of sun are worked out for this handbook from the shape of the cliffs.',
  sure: [
    ['Strong', 'Which buildings stood on the street in 1913 and in 1920, and when the large ones were torn down.'],
    [
      'Probable',
      'The first years of Rock Cottage, Oak Cottage and Ivy Cottage. The Park Service’s history gives up to three dates for one house.',
    ],
    [
      'Preliminary',
      'Hours of sun. We worked them out for this handbook, without trees and clouds. Nobody has measured them against a clock on the spot.',
    ],
    [
      'Limits',
      'The old houses can be up to 60 feet from where we show them. The fronts on the walk are drawn from descriptions, not from plans. The Ahwahneechee lived all over this Valley long before the hotels. Their homes are not marked, here or anywhere in this handbook.',
    ],
  ],
  src: 'greene hall1920 degnans chapel histcenter museum orchards overture'.split(' ').map(sourceOf),
};
