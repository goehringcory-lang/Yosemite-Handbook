// The Meadows page: what lives in a wet meadow, from the groundwater up to the owl.
import { sourceOf } from '../facts/sources.js';

export const MEADOW_PAGE = {
  id: 'meadows',
  nav: 'Meadows',
  short: 'Groundwater, peat, flowers, insects, voles, and the owl above them.',
  s: [
    {
      k: 'meadow_life',
      t: 'Life in a meadow',
      b: ['One meadow, cut open', 'from the groundwater to the owl'],
      p: 'Select a layer to fly into it, from the groundwater five feet down to the owl on its stump. The scene is a 3D rendering of an imagined meadow, but its soil, water, and plants follow records from a real Yosemite wetland near 9,700 feet. The plants grow as thick as crews measured them, and the soil wears the colors in their notes. In “Water,” move the slider to compare five summers in the two wells.',
    },
    {
      k: 'meadow_net',
      t: 'What the nets caught',
      b: ['19,005 animals', 'each one a dot'],
      p: 'From 2015 to 2020, National Park Service crews swept a cloth net through 16 Yosemite wetlands and specialists named every animal in it. Each dot is one of them. Sort the dots by kind to see how sap-drinking leafhoppers outnumber every other group, or by sample to see how much one place and one day can differ from the next. Select a cluster to read who is in it.',
    },
    {
      k: 'meadow_cores',
      t: 'Five feet down',
      b: ['21 soil cores', 'in the colors the crews recorded'],
      p: 'Each column is one core of soil, colored to match the soil color book that crews carried into the field. Black and dark brown at the top is mostly peat, the remains of plants that never fully rotted. Switch to “Water” to see how far the groundwater dropped at each well, or to “Signs of fire” to find charcoal and ash. Select a core, or press “Next core,” to read its layers.',
    },
    {
      k: 'meadow_square',
      t: 'One square meter',
      b: ['3 to 27 kinds', 'of plants in one square meter'],
      p: 'Crews laid a frame one meter wide on the ground, 188 times, and estimated how much of it each plant covered. Here every plant fills that share of the square with its photograph. Move the slider from the poorest square to the richest, or choose a plant to light up every square that holds it. Alpine aster turns up in 7 of 10 squares, yet it covers less ground than sedge or moss.',
    },
    {
      k: 'meadow',
      t: 'Small green oases',
      b: ['3%', 'of the park is meadow, yet it supports about a third of Yosemite’s plant species'],
      p: 'Bright patches highlight nearly 3,000 mapped meadows across the park. Acting like living sponges, meadows soak up snowmelt and release it slowly, keeping vegetation lush long after surrounding slopes dry brown. Yosemite Valley once held more than 700 acres of meadow; about 300 acres remain today.',
    },
  ],
  hook: 'The busiest place in Yosemite this afternoon is not the shuttle stop. It is the grass beside this trail.',
  door: 'On your way out, stop at the edge of one meadow and look at a single plant for a full minute. Something will climb, jump, or land on it.',
  arrive: 'Stop at the edge and listen. The ground in front of us holds water, and everything here depends on it.',
  leave: 'This sponge fills with snowmelt every spring. What happens downstream when it does not?',
  know: 'Soil, water, plant, and insect numbers come from wetland monitoring by the National Park Service at 16 randomly chosen Yosemite wetlands, 2015 to 2020. The counts here are this project’s own, made from the published tables. Vole, gopher, and owl facts come from a separate park survey.',
  sure: [
    [
      'Strong',
      'The plants, soil layers, and animals recorded at each visit: crews followed one written method, and specialists named the insects.',
    ],
    [
      'Limits',
      'Most wells were read once a summer, and most wetlands visited once or twice. The numbers show how much meadows differ, not whether they are changing.',
    ],
    [
      'Illustrated',
      'The 3D meadow is imagined. It joins animals and soils that crews recorded in different places, and all its flowers bloom at once.',
    ],
  ],
  deep: [
    'A National Park Service map outlines more than 1,600 wet meadows, fens, and mixtures of the two in Yosemite, and marks more than 500 spots where fens are known or presumed.',
    'Peat in 79 fens sampled across the mountains of eastern and northern California averaged 33 inches thick and reached more than 8 feet.',
    'Half of all net samples held between 111 and 365 animals.',
  ],
  src: [
    'sienwet',
    'wetwatch',
    'wetproto',
    'wetmap',
    'meadows',
    'usgsfens',
    'sierrafens',
    'tuolcarbon',
    'fenpump',
    'poopenaut',
    'trampling',
    'leafhoppers',
    'blois26',
    'grinnell',
  ]
    .map(sourceOf)
    .filter(Boolean),
};
