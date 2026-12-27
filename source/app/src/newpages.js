// Pages that are new in the third version: how Yosemite formed, small animals, and climbing.
// Their facts, tips and two-minute stories are in facts/land.js, life.js and human.js. The film is in the folder making,
// the other pictures are in stages3.js.
import { sourceOf } from './facts/sources.js';

export const MAKING = {
  id: 'making',
  nav: 'How it formed',
  name: 'How Yosemite formed',
  short: 'The full geologic story in one film: sinking plate, magma, granite, rivers, and glaciers.',
  s: [
    {
      k: 'making_film',
      t: 'Film: from sea floor to Yosemite Valley',
      b: ['500 million years', 'in two minutes'],
      p: 'Press Play, or pull the timeline back and forth. Earth’s crust lies cut open from the ocean to the mountains: an ocean plate sinks, and magma rises like wax in a lava lamp. Then follow the Merced River and three glaciers as they carve Yosemite Valley down to the bedrock now buried beneath its floor.',
    },
    {
      k: 'making_chamber',
      t: 'Build a magma chamber yourself',
      b: ['About 10 million years', 'of magma pulses built the granite around Tuolumne Meadows'],
      p: 'One batch of magma cools to stone before the next pulse rises and reheats it. Inject batch after batch to see how long you can keep the chamber molten.',
    },
  ],
  hook: 'The solid granite around you once glowed with molten heat miles underground, long before Half Dome or Yosemite Valley existed.',
  door: 'This landscape is still in motion. Mount Dana rises about an inch and a half every hundred years.',
  arrive: 'Study the entire landscape for ten seconds. Which feature do you think is the oldest?',
  leave: 'You have traced how the granite formed deep underground. Now look for the signatures of what carved it: water and ice.',
  know: 'Microscopic zircon crystals record the granite’s age, while other minerals register when overlying rock eroded and allowed the granite to cool. Seismic shock waves sent into the valley floor bounced back from solid bedrock far below, and elevations in the film come from measured terrain data.',
  sure: [
    ['Strong', 'The sequence of geologic events and the measured ages of the rocks.'],
    ['Probable', 'When Yosemite Valley’s deep cutting occurred and how far the earliest glaciers reached.'],
    [
      'Debated',
      'How high the range stood before the last 10 million years, and how much magma was liquid at any one time.',
    ],
    ['Drawn', 'Subsurface shapes and earlier profiles of Yosemite Valley are interpretive drawings based on these studies.'],
  ],
  deep: [
    'Huber estimated about 11,000 feet of uplift at Mount Dana over the last 25 million years. Other studies conclude that much of the elevation is older.',
    'Gravel from an ancestral Tuolumne River lies buried on Rancheria Mountain, more than 1,500 feet above today’s river.',
    'Zircon ages inside the Half Dome Granodiorite run from 92.8 to 88.8 million years ago.',
  ],
  src: ['usgsgeo', 'geology', 'granite', 'huber', 'cuffey', 'coleman', 'glazner', 'hut'].map(sourceOf).filter(Boolean),
};

export const SMALL = {
  id: 'small',
  nav: 'Reptiles and insects',
  short: 'Snakes, lizards, newts, butterflies, beetles, bees, and a scorpion.',
  s: [
    {
      k: 'small_meet',
      t: 'Meet 44 small animals',
      b: ['44 small animals', 'each with a photograph and field fact'],
      p: 'Explore reptiles, newts, frogs, butterflies, beetles, bees, a scorpion, and a spider. Choose a group, then select a photograph to view strips showing the months and elevations where visitors photograph each animal.',
    },
    {
      k: 'small_when',
      t: 'When to look for them',
      b: ['May to July', 'bring almost two-thirds of the photographs'],
      p: 'Newts emerge during wet months, while lizards and snakes appear once rocks warm in the sun. High-country butterflies wait until July. Choose a group and read across the calendar.',
    },
    {
      k: 'small_kinds',
      t: 'How many species live here?',
      b: ['22 species', 'of reptiles documented in the park'],
      p: 'Flowering plants lead the park’s species count by far, and among inventoried animals, birds have the longest list. Insects surely hold an even longer one, though no complete count exists.',
    },
  ],
  hook: 'Millions of people visit Yosemite every year, yet scientists still cannot say how many animal species live in the park.',
  door: 'On your walk back, choose one small animal and watch it for a full minute. You may be the only person to notice it today.',
  arrive: 'Stop and look down at the trailside. Something nearby walks on six legs.',
  leave: 'So many small lives fill a few square feet of ground. Which larger animals depend on them for food?',
  know: 'More than a century of field surveys and museum collections document Yosemite’s reptiles and amphibians. Volunteers tally butterflies on one day each summer, while seasonal timing and elevations here come from visitor photographs shared on iNaturalist.',
  sure: [
    ['Strong', 'The documented list of reptile and amphibian species.'],
    ['Probable', 'Seasonal timing and elevations, since people mostly photograph visible animals near roads and trails.'],
    ['Not known', 'How many insect species live in Yosemite.'],
  ],
  deep: [
    'Only one of Yosemite’s 13 snake species poses a danger to people: the northern Pacific rattlesnake.',
    'About 35 butterfly species live exclusively in the high country.',
    'Researchers discovered a pseudoscorpion species new to science inside park caves in 2010.',
  ],
  src: ['reptiles', 'amphib', 'butterflies', 'bcount', 'insects'].map(sourceOf).filter(Boolean),
};

export { CLIMBING } from './climbing/page.js';
