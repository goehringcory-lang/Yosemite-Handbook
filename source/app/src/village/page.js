// The page about the Old Village: the words around its pictures. Facts and tips are in facts/village.js.
import { sourceOf } from '../facts/sources.js';

export const VILLAGE_PAGE = {
  id: 'oldvillage',
  nav: 'Old Village',
  name: 'The Old Village',
  short: 'Yosemite Valley’s historic main street, building by building, and why the park moved it across the Merced River.',
  s: [
    {
      k: 'village_years',
      t: 'Two villages, year by year',
      b: ['18 of 19', 'buildings are gone; only the chapel remains'],
      p: 'Drag the timeline slider or select “Next change.” Buildings appear the year they opened and fade to dashed outlines when removed. Select any building to read its story.',
    },
    {
      k: 'village_street',
      t: 'Walk down Main Street in 1913',
      b: ['18 doors', 'along a 650-foot street'],
      p: 'Step from doorway to doorway or pan down the street. Storefronts are scaled from historic descriptions beneath Yosemite Valley’s real skyline. Switch to dark mode to see the street at dusk.',
    },
    {
      k: 'village_sun',
      t: 'The sunny side of the valley',
      b: ['2¾ vs. 7 hours', 'of winter sunlight on December 21'],
      p: 'Compare the sky over the Old Village (top) with today’s Yosemite Village (bottom). Choose any date to watch the Sun clear the surrounding cliffs.',
    },
    {
      k: 'village_plan',
      t: 'The village map of May 1, 1920',
      b: ['35 numbered sites', 'on Yosemite’s first ranger-naturalist map'],
      p: 'Explore the original map from Ansel Hall’s guidebook. Select any number to see what stood there when the Old Village peaked and sites for the new village were already staked out.',
    },
  ],
  hook: 'You are standing along Yosemite’s original Main Street, where 19 buildings once crowded the meadow. Which single structure still stands?',
  door: 'Which buildings we use in national parks today might future stewards remove, and which will they choose to preserve?',
  arrive: 'Take in the open meadow first. Then look for a single clue that people once built a bustling town right here.',
  leave: 'Building the Old Village took 70 years; removing it took 40. The returning meadow needed no blueprint.',
  voice: {
    q: 'The place has, during the last few years, come to resemble Coney Island.',
    by: 'Major Harry C. Benson, acting superintendent for the US Army, August 6, 1906',
    now: 'Benson urged closing most shops along the street. Removing the last commercial building took until 1963.',
  },
  know: 'Building histories, dates, and removals come from the National Park Service’s administrative history of Yosemite. Historic building locations follow Ansel Hall’s 1920 map; current buildings, roads, and river channels come from OpenStreetMap. Sunlight hours are calculated for this handbook from cliff topography.',
  sure: [
    ['Strong', 'Which buildings lined Main Street in 1913 and 1920, and when the major structures were removed.'],
    [
      'Probable',
      'Exact construction years for Rock Cottage, Oak Cottage, and Ivy Cottage, for which the National Park Service’s history cites up to three different dates per building.',
    ],
    [
      'Preliminary',
      'Sunlight duration estimates. These are calculated for this handbook from terrain models without trees or clouds and have not been timed on site.',
    ],
    [
      'Limits',
      'Mapped footprints of historic structures may differ by up to 60 feet from their exact original foundations, and street elevations are drawn from written descriptions rather than architectural plans. The Ahwahneechee lived throughout Yosemite Valley long before any hotels arrived; their village sites are not mapped here or anywhere in this handbook.',
    ],
  ],
  src: 'greene hall1920 degnans chapel histcenter museum orchards overture'.split(' ').map(sourceOf),
};
