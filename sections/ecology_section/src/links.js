// The web of the park: its parts, what links them, and five threads that lead through it.
// Every link names its sources (keys in facts/sources.js). 1 means published work, 0 means our own or not proven here.

// [name, across 0 to 100, down 0 to 100, the page to open, the name split over two lines]
export const NODES = {
  climate: ['Wet winters, dry summers', 47, 4, 'climate', ['Wet winters,', 'dry summers']],
  warm: ['Warming', 10, 11, 'climate'],
  snow: ['Snow', 31, 22, 'snow'],
  river: ['Rivers', 62, 20, 'rivers'],
  air: ['Smoke and air', 89, 33, 'air'],
  ice: ['Glaciers', 7, 37, 'ice'],
  rock: ['Rock and soil', 10, 57, 'rock'],
  fire: ['Fire', 66, 39, 'fire'],
  meadow: ['Meadows', 42, 52, 'plants'],
  forest: ['Forest', 87, 17, 'forest'],
  oaks: ['Black oaks', 81, 72, 'oak'],
  frogs: ['Frogs and toads', 23, 70, 'water'],
  trout: ['Trout', 8, 82, 'water'],
  birds: ['Birds', 59, 65, 'birds'],
  mammals: ['Mammals', 49, 83, 'mammals'],
  tend: ['Tending the land', 73, 93, 'first'],
  people: ['Human impact', 24, 93, 'people'],
};

export const LINKS = [
  // ---------- sky
  ['climate', 'snow', 1, 'Almost all of the year’s water arrives from October to May, and high up most of it arrives as snow.', 'weather hydro'],
  ['climate', 'fire', 1, 'The long dry summer dries out needles, grass and wood. Old fires here mostly burned late in summer and in fall.', 'weather sekiscar'],
  ['climate', 'forest', 1, 'Hot, dry summers and cool, moist winters give rise to the forest of the lower mountains.', 'plants'],
  ['warm', 'snow', 1, 'Warmer nights turn some storms from snow to rain and stop snow from refreezing.', 'hydro stewart'],
  ['warm', 'ice', 1, 'The Lyell and Maclure glaciers have lost more than nine-tenths of their volume since 1872.', 'geology glaciers'],
  ['warm', 'mammals', 1, 'The nights warmed about 5 °F in about ninety years, and half of 28 kinds of small mammals moved their upper limits higher.', 'moritz'],
  ['people', 'warm', 1, 'Greenhouse gases that people release are warming the climate, here as everywhere.', 'cc'],
  // ---------- snow
  ['snow', 'river', 1, 'Less snow, melting sooner, brings the river’s peak forward.', 'hydro ccsnow'],
  ['snow', 'meadow', 1, 'Snowmelt soaks the meadows and keeps them wet into summer.', 'meadows'],
  ['snow', 'fire', 1, 'After a winter with little snow, lightning starts about six times as many fires as after a snowy one.', 'ccsnow'],
  ['snow', 'birds', 0, 'Birds nest about 18 days earlier in low-snow years (published). Counts are lower after big-snow winters (this project, preliminary).', 'saracco birdlog'],
  // ---------- ice and ground
  ['ice', 'rock', 1, 'The ice scoured away soil and polished the granite. Above its reach the ground kept its soil and plants.', 'tioga'],
  ['ice', 'meadow', 1, 'The ice left flat lake beds and ridges of rubble that hold water, and meadows grow on wet, flat ground.', 'huber matthes meadows'],
  ['ice', 'frogs', 1, 'Ice left thousands of lakes above waterfalls that fish could not climb, so frogs had them to themselves.', 'fish aquatic'],
  ['ice', 'river', 1, 'Glaciers deepened and steepened the canyons, which is why so many creeks drop as waterfalls.', 'falls'],
  ['rock', 'forest', 1, 'The rock helps decide where trees grow. Granite that is poor in phosphorus can stay nearly bare.', 'hahm'],
  // ---------- meadows
  ['meadow', 'river', 1, 'A wet meadow slows floods, filters water and helps keep streams running in summer.', 'pope meadows'],
  ['meadow', 'frogs', 1, 'Yosemite toads are animals of wet meadows and need spring snowmelt to breed. Their tadpoles often dry up before they can become toads.', 'toadnps amphib'],
  ['meadow', 'birds', 1, 'Great gray owls hunt in meadows, and many other birds feed or nest around them.', 'owl pope'],
  ['meadow', 'mammals', 1, 'Bears graze new meadow grass in spring, and deer depend on meadows to feed or breed.', 'bears meadows'],
  ['meadow', 'fire', 0, 'Wet ground can stay green while the forest around it burns. This was seen elsewhere in the West and has not been tested here.', 'pope'],
  // ---------- fire
  ['fire', 'forest', 1, 'Frequent fire once kept forests open. Without it they filled with small trees.', 'scholl fireeco'],
  ['fire', 'meadow', 1, 'In Illilouette Creek, meadow area tripled after 40 years of managed fire.', 'boisrame'],
  ['fire', 'river', 1, 'The same basin sent at least as much water downstream after fire opened its forest.', 'boisrame2'],
  ['fire', 'birds', 0, 'Canopy warblers fall by two-thirds and buntings nearly quadruple (this project, preliminary).', 'birdlog'],
  ['fire', 'air', 1, 'Smoke from wildfires now causes the worst air days of the year.', 'air'],
  ['fire', 'oaks', 1, 'Low fires keep the ground clear, so young black oaks get room and sunlight.', 'stewards'],
  ['forest', 'fire', 1, 'Without fire, young trees and dead wood pile up, and the next fire has far more to burn.', 'littlefires fireeco'],
  ['forest', 'birds', 1, 'Which birds live in a forest depends on its condition. Black-backed Woodpeckers are birds of burned forest.', 'white19'],
  ['birds', 'forest', 1, 'Clark’s Nutcrackers bury whitebark pine seeds and forget some of them. That is how the trees are planted.', 'soulmates nut'],
  ['air', 'forest', 1, 'Ozone that drifts up from the Central Valley hurts pine needles and slows the trees’ growth.', 'air'],
  // ---------- water life and oaks
  ['trout', 'frogs', 1, 'Trout eat tadpoles. Only five waters in the park have both trout and yellow-legged frogs.', 'fish'],
  ['trout', 'birds', 1, 'Lakes with trout have 98% fewer mayflies, so birds that eat them go elsewhere.', 'epanchin'],
  ['oaks', 'mammals', 1, 'Bears and deer eat the acorns. In fall one bear can eat about 11 pounds a day.', 'bears bearacorn stewards'],
  ['oaks', 'birds', 1, 'At least 45 kinds of wildlife depend on black oaks, jays and Acorn Woodpeckers among them.', 'stewards acornwp'],
  // ---------- people
  ['tend', 'fire', 1, 'Native people have used fire here for more than 4,000 years, and tribal crews are burning again.', 'firehist littlefires'],
  ['tend', 'oaks', 1, 'Native people burned under the oaks, pruned them and planted them. Tribes and the park care for them together today.', 'stewards'],
  ['tend', 'meadow', 1, 'At Ackerson Meadow crews filled a gully 3.5 miles long so that the meadow can hold water again.', 'ackrepair'],
  ['tend', 'frogs', 1, 'Removing fish and returning frogs that resist disease rebuilds populations.', 'aquatic knapp24'],
  ['tend', 'mammals', 1, 'Food lockers and new rules brought human food in bears’ diets back from 35% to 13%.', 'hopkins'],
  ['people', 'trout', 1, 'People stocked more than 33 million fish between 1877 and 1990.', 'fish'],
  ['people', 'fire', 1, 'After 1905 people put nearly every fire out for most of a century.', 'scholl littlefires'],
  ['people', 'meadow', 1, 'Grazing, plowing, ditches and roads harmed meadows. Yosemite Valley’s meadows have shrunk from more than 700 acres to just over 300.', 'meadows'],
  ['people', 'birds', 0, 'Ravens were barely seen a century ago. Our count of recent surveys found them at 44 of 75 places.', 'grinnell birdlog'],
  ['people', 'air', 1, 'Engines made much of the smog. Cleaner engines and new rules cut the days over today’s ozone limit from about 57 a year to about 5.', 'air epa'],
];

// Five ways through the web. A step is one link, written from>to.
export const TRAILS = [
  {
    id: 'warm',
    tab: 'One warm night',
    title: 'One warm night',
    say: 'Follow a warmer sky down to a mountain meadow. Each step stands on its own evidence. The whole chain has not been measured from start to finish.',
    steps: ['warm>snow', 'snow>river', 'snow>meadow', 'meadow>frogs'],
    end: 'A warmer night can reach an animal that never leaves its meadow.',
  },
  {
    id: 'water',
    tab: 'Water',
    title: 'Follow the water',
    say: 'What falls in winter has to last all summer. Watch where it waits.',
    steps: ['climate>snow', 'snow>river', 'snow>meadow', 'meadow>river', 'meadow>frogs', 'meadow>birds'],
    end: 'Snow is the reservoir, and meadows are the sponge.',
  },
  {
    id: 'ice',
    tab: 'Ice',
    title: 'Follow the ice',
    say: 'The ice left the Valley about 15,000 years ago, and its shape still decides who lives where.',
    steps: ['ice>rock', 'rock>forest', 'ice>meadow', 'ice>river', 'ice>frogs', 'people>trout', 'trout>frogs', 'trout>birds'],
    end: 'Ground carved by ice still decides where a tree can root and where a frog can live.',
  },
  {
    id: 'fire',
    tab: 'Fire',
    title: 'Follow the fire',
    say: 'Dry summers make fire a natural part of this place. Watch how far it reaches.',
    steps: ['climate>fire', 'fire>forest', 'fire>oaks', 'fire>meadow', 'fire>river', 'fire>air', 'forest>fire'],
    end: 'One process touches trees, oaks, meadows, streams and air. The Fire page tells its whole story.',
    page: 'fire',
  },
  {
    id: 'tend',
    tab: 'Tending',
    title: 'Follow the people who tend',
    say: 'People are part of this system. Care is a link like any other.',
    steps: ['tend>fire', 'tend>oaks', 'oaks>mammals', 'oaks>birds', 'tend>meadow', 'tend>frogs', 'tend>mammals'],
    end: 'Tending is not only history. Tribes are burning and caring for this land now.',
  },
];
