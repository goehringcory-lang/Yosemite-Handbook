// Pages that are new in the third version: how Yosemite formed, small animals, and climbing.
// Their facts, tips and two-minute stories are in facts/land.js, life.js and human.js. The film is in the folder making,
// the other pictures are in stages3.js.
import { sourceOf } from './facts/sources.js';

export const MAKING = {
  id: 'making',
  nav: 'How it formed',
  name: 'How Yosemite formed',
  short: 'The whole story in one film: sinking plate, magma, granite, rivers and ice.',
  s: [
    {
      k: 'making_film',
      t: 'The film: from sea floor to Valley',
      b: ['500 million years', 'in a minute and a half'],
      p: 'Press Play, or pull the timeline back and forth. First you look at a cut through the ground, from the ocean to the mountains. Then you fly over Yosemite Valley, with a slice cut through it, so that you can see what lies under the floor.',
    },
    {
      k: 'making_chamber',
      t: 'Fill a magma chamber yourself',
      b: ['About 10 million years', 'of new batches built the rock around Tuolumne Meadows'],
      p: 'One batch of magma turns to stone. The next one heats it again. Push in batch after batch, and see how long you can keep the chamber molten.',
    },
  ],
  hook: 'The rock around you was once so hot that it glowed. It was miles underground, and there was no valley, no Half Dome and no Yosemite.',
  door: 'This place is still moving. Mount Dana goes up by about an inch and a half every hundred years.',
  arrive: 'Look at the whole view for ten seconds. Which part of it do you think is the oldest?',
  leave: 'You have seen how the rock was made. Now look for the marks of what cut it: water and ice.',
  know: 'Crystals of zircon give the age of the granite. Other minerals keep a record of when the rock cooled as the ground above it wore away. Shock waves sent into the Valley floor came back from solid rock far below. Heights in the film come from elevation data.',
  sure: [
    ['Strong', 'The order of events, and the ages of the rocks.'],
    ['Probable', 'When the Valley was cut, and how large the early glaciers were.'],
    [
      'Debated',
      'How high the range stood before the last 10 million years, and how much of the magma was liquid at one time.',
    ],
    ['Drawn', 'The shapes under the ground and the older shapes of the Valley are drawings, based on these studies.'],
  ],
  deep: [
    'Huber estimated about 11,000 feet of uplift at Mount Dana in the last 25 million years. Other studies find that much of the height is older.',
    'The gravel of an old Tuolumne River lies buried on Rancheria Mountain, more than 1,500 feet above the river of today.',
    'Zircon ages in the Half Dome rock run from 92.8 to 88.8 million years.',
  ],
  src: ['usgsgeo', 'geology', 'granite', 'huber', 'cuffey', 'coleman', 'glazner', 'hut'].map(sourceOf).filter(Boolean),
};

export const SMALL = {
  id: 'small',
  nav: 'Reptiles and insects',
  short: 'Snakes, lizards, newts, butterflies, beetles, bees and a scorpion.',
  s: [
    {
      k: 'small_meet',
      t: 'Meet 44 of them',
      b: ['44 animals', 'with a photograph and a fact for each'],
      p: 'Reptiles, newts, frogs, butterflies, beetles, bees, a scorpion and a spider. Choose a group, then a picture. The strips show the months in which people photograph each one, and how high on the mountains.',
    },
    {
      k: 'small_when',
      t: 'When to look for them',
      b: ['May to July', 'bring almost two thirds of the photographs'],
      p: 'Newts are seen in the wet months. Lizards and snakes come out when the rocks are warm. Butterflies of the high country wait until July. Choose a group and read across.',
    },
    {
      k: 'small_kinds',
      t: 'How many kinds live here?',
      b: ['22 kinds', 'of reptiles'],
      p: 'Flowering plants lead by far. Among the animals, birds have the longest list. Insects must have a much longer one, but nobody has made it.',
    },
  ],
  hook: 'Millions of people come here every year, and nobody can say how many kinds of animals live in this park.',
  door: 'On your way back, choose one small animal and watch it for a whole minute. You may be the only person who does that today.',
  arrive: 'Stop, and look down. Something here has six legs.',
  leave: 'So many lives in so little space. Who eats them?',
  know: 'Reptiles and amphibians are known from more than a hundred years of field surveys and museum collections. Volunteers count butterflies on one day each summer. The months and heights on this page come from photographs that visitors share on iNaturalist.',
  sure: [
    ['Strong', 'The list of reptiles and amphibians.'],
    ['Probable', 'The months and heights. People photograph what is easy to see near roads and trails.'],
    ['Not known', 'How many kinds of insects live in the park.'],
  ],
  deep: [
    'Only one of the 13 snakes is dangerous to people, the Northern Pacific rattlesnake.',
    'About 35 kinds of butterflies live only in the high country.',
    'A pseudoscorpion that was new to science was found in caves in the park in 2010.',
  ],
  src: ['reptiles', 'amphib', 'butterflies', 'bcount', 'insects'].map(sourceOf).filter(Boolean),
};

export const CLIMBING = {
  id: 'climbing',
  nav: 'Climbing',
  short: 'Half Dome in 1875, El Capitan in 1958, and two hours to the top today.',
  s: [
    {
      k: 'climb_race',
      t: 'Six climbs of El Capitan, side by side',
      b: ['45 days', 'for the first climb, in 1958'],
      p: 'Six teams start at the foot of the Nose, a route 2,900 feet high. Press Play and see who reaches the top, and when.',
    },
    {
      k: 'climb_time',
      t: 'The fastest time since 1975',
      b: ['1:58:07', 'on June 6, 2018'],
      p: 'In 1975 people climbed the Nose in one day for the first time. Since then the best time has fallen by more than fifteen hours.',
    },
  ],
  hook: 'In 1865 a report said that nobody would ever stand on top of Half Dome. It took ten years to prove that wrong.',
  door: 'Tonight, after dark, look at the wall again. The small lights are people who are going to sleep up there.',
  arrive: 'Look up at the wall, and find something that moves.',
  leave: 'Climbers find their way up this wall by following its cracks. What made the cracks?',
  know: 'Climbers keep their own lists of who climbed what, when and how fast. Older climbs are known from reports, photographs and the people who did them.',
  sure: [
    ['Strong', 'The years of the first climbs of Half Dome and El Capitan.'],
    ['Probable', 'The fastest times. Climbers time themselves, and lists differ by some minutes.'],
    ['Limits', '“First” means the first that was written down.'],
  ],
  deep: [
    'The first team on El Capitan used 675 pitons and 125 bolts.',
    'The first team that included no men climbed El Capitan in 1973: Bev Johnson and Sibylle Hechtel.',
    'Camp 4 has been on the National Register of Historic Places since 2003.',
  ],
  src: ['climbing', 'halfdome', 'elcap', 'nose', 'walls', 'adventurers'].map(sourceOf).filter(Boolean),
};
