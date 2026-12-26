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
  meadow: ['Meadows', 42, 52, 'meadows'],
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
  ['climate', 'snow', 1, 'Nearly all annual precipitation falls between October and May, arriving mostly as snow at higher elevations.', 'weather hydro'],
  ['climate', 'fire', 1, 'Long dry summers cure needles, grass, and fallen wood. Historically, most fires burned in late summer and fall.', 'weather sekiscar'],
  ['climate', 'forest', 1, 'Hot, dry summers and cool, moist winters shape the mixed-conifer forests of Yosemite’s lower slopes.', 'plants'],
  ['warm', 'snow', 1, 'Warmer nights shift some winter storms from snow to rain and slow overnight refreezing of the snowpack.', 'hydro stewart'],
  ['warm', 'ice', 1, 'The Lyell and Maclure glaciers have lost more than nine-tenths of their volume since 1872.', 'geology glaciers'],
  ['warm', 'mammals', 1, 'Over about 90 years, nighttime temperatures rose about 5 °F, and half of 28 small-mammal species shifted their upper elevation limits higher.', 'moritz'],
  ['people', 'warm', 1, 'Human-caused greenhouse gas emissions are warming the climate in Yosemite as across the globe.', 'cc'],
  // ---------- snow
  ['snow', 'river', 1, 'A smaller, earlier-melting snowpack shifts peak river flows earlier in spring.', 'hydro ccsnow'],
  ['snow', 'meadow', 1, 'Melting snow recharges meadows and keeps their soils saturated well into summer.', 'meadows'],
  ['snow', 'fire', 1, 'After a low-snow winter, lightning ignites about six times as many fires as after a snowy winter.', 'ccsnow'],
  ['snow', 'birds', 0, 'Birds nest about 18 days earlier in low-snow years (published). Overall counts drop after heavy-snow winters (this project, preliminary).', 'saracco birdlog'],
  // ---------- ice and ground
  ['ice', 'rock', 1, 'Glaciers scoured away soil and polished granite bedrock. Uncovered ridges above the ice retained older soil and plant communities.', 'tioga'],
  ['ice', 'meadow', 1, 'Retreating glaciers left flat lake basins and rocky moraines that trap water, creating wet ground where meadows thrive.', 'huber matthes meadows'],
  ['ice', 'frogs', 1, 'Glaciers carved thousands of high lakes above waterfalls fish could not climb, giving native frogs fish-free habitats.', 'fish aquatic'],
  ['ice', 'river', 1, 'Glaciers deepened and steepened main canyons, leaving tributary creeks to plunge down as waterfalls.', 'falls'],
  ['rock', 'forest', 1, 'Bedrock chemistry helps govern forest growth; granite low in phosphorus often remains nearly bare.', 'hahm'],
  // ---------- meadows
  ['meadow', 'river', 1, 'Wet meadows slow floodwaters, filter runoff, and release cool water that sustains summer streams.', 'pope meadows'],
  ['meadow', 'frogs', 1, 'Yosemite toads breed in shallow snowmelt pools across wet meadows; in dry years, pools can evaporate before tadpoles transform.', 'toadnps amphib'],
  ['meadow', 'birds', 1, 'Great gray owls hunt along meadow edges, and dozens of other bird species feed or nest nearby.', 'owl pope'],
  ['meadow', 'mammals', 1, 'American black bears graze fresh meadow grasses in spring, and mule deer rely on meadows for forage and fawning.', 'bears meadows'],
  ['meadow', 'fire', 0, 'Saturated meadows can stay green even as surrounding forests burn. Researchers observed this elsewhere in the West, though it has not been tested in Yosemite.', 'pope'],
  // ---------- fire
  ['fire', 'forest', 1, 'Frequent low-intensity fires once kept forests open. Decades of fire suppression packed the understory with dense young trees.', 'scholl fireeco'],
  ['fire', 'meadow', 1, 'In the Illilouette Creek basin, meadow area tripled following 40 years of managed wildfire.', 'boisrame'],
  ['fire', 'river', 1, 'That same watershed sent at least as much water downstream after fire thinned the forest.', 'boisrame2'],
  ['fire', 'birds', 0, 'After fire, canopy-dwelling warblers decline by two-thirds while buntings nearly quadruple (this project, preliminary).', 'birdlog'],
  ['fire', 'air', 1, 'Wildfire smoke now drives Yosemite’s worst air-quality days of the year.', 'air'],
  ['fire', 'oaks', 1, 'Low-intensity fires clear encroaching conifers, giving young California black oaks room and sunlight to grow.', 'stewards'],
  ['forest', 'fire', 1, 'Without periodic fire, young trees and dead wood accumulate, fueling much hotter future wildfires.', 'littlefires fireeco'],
  ['forest', 'birds', 1, 'Forest structure shapes bird communities: black-backed woodpeckers depend on recently burned forests.', 'white19'],
  ['birds', 'forest', 1, 'Clark’s nutcrackers cache whitebark pine seeds underground and leave some uneaten, planting the next generation of high-country trees.', 'soulmates nut'],
  ['air', 'forest', 1, 'Ground-level ozone drifting up from California’s Central Valley damages pine needles and slows tree growth.', 'air'],
  // ---------- water life and oaks
  ['trout', 'frogs', 1, 'Introduced trout prey on tadpoles. Only five water bodies in Yosemite still support both trout and yellow-legged frogs.', 'fish'],
  ['trout', 'birds', 1, 'High lakes stocked with trout hold 98% fewer mayflies, pushing insect-eating birds to forage elsewhere.', 'epanchin'],
  ['oaks', 'mammals', 1, 'Bears and deer feast on acorns. In fall, one bear can consume about 11 pounds of acorns a day.', 'bears bearacorn stewards'],
  ['oaks', 'birds', 1, 'At least 45 wildlife species rely on California black oaks, including jays and acorn woodpeckers.', 'stewards acornwp'],
  // ---------- people
  ['tend', 'fire', 1, 'Native Americans have tended Yosemite with fire for more than 4,000 years, and Tribal crews are burning on the land again.', 'firehist littlefires'],
  ['tend', 'oaks', 1, 'Native Americans burned beneath black oaks, pruned them, and planted acorns. Associated Tribes and the National Park Service care for groves together today.', 'stewards'],
  ['tend', 'meadow', 1, 'At Ackerson Meadow, restoration crews filled a 3.5-mile erosion gully so the meadow can hold water again.', 'ackrepair'],
  ['tend', 'frogs', 1, 'Removing non-native trout and reintroducing disease-resistant frogs helps amphibian populations recover.', 'aquatic knapp24'],
  ['tend', 'mammals', 1, 'Bear-resistant food lockers and strict food-storage rules cut human food in bears’ diets from 35% to 13%.', 'hopkins'],
  ['people', 'trout', 1, 'Between 1877 and 1990, managers and anglers stocked more than 33 million non-native fish in Yosemite waters.', 'fish'],
  ['people', 'fire', 1, 'Starting after 1905, fire crews suppressed nearly every fire in the park for most of a century.', 'scholl littlefires'],
  ['people', 'meadow', 1, 'Historic grazing, plowing, drainage ditches, and roads degraded wetlands. Yosemite Valley’s meadows shrank from more than 700 acres to just over 300.', 'meadows'],
  ['people', 'birds', 0, 'Common ravens were scarce a century ago. Our analysis of recent surveys detected them at 44 of 75 sites.', 'grinnell birdlog'],
  ['people', 'air', 1, 'Vehicle exhaust produced much of Yosemite’s smog. Cleaner engines and emissions rules cut days exceeding today’s ozone limit from about 57 a year to about 5.', 'air epa'],
];

// Five ways through the web. A step is one link, written from>to.
export const TRAILS = [
  {
    id: 'warm',
    tab: 'One warm night',
    title: 'One warm night',
    say: 'Trace a warmer sky down to a high-country meadow. Each individual link rests on evidence, though the full chain has not been measured end to end.',
    steps: ['warm>snow', 'snow>river', 'snow>meadow', 'meadow>frogs'],
    end: 'Even one warmer winter night can ripple down to an amphibian that never leaves its meadow.',
  },
  {
    id: 'water',
    tab: 'Water',
    title: 'Follow the water',
    say: 'Winter precipitation must sustain Yosemite through a long dry summer. Follow where that water waits.',
    steps: ['climate>snow', 'snow>river', 'snow>meadow', 'meadow>river', 'meadow>frogs', 'meadow>birds'],
    end: 'High-country snowpack acts as Yosemite’s reservoir, and wet meadows act as its sponge.',
  },
  {
    id: 'ice',
    tab: 'Ice',
    title: 'Follow the ice',
    say: 'Glaciers retreated from Yosemite Valley about 15,000 years ago, yet the landscape they carved still shapes every habitat.',
    steps: ['ice>rock', 'rock>forest', 'ice>meadow', 'ice>river', 'ice>frogs', 'people>trout', 'trout>frogs', 'trout>birds'],
    end: 'Ancient glacial terrain still determines where a pine can root and where a frog can survive.',
  },
  {
    id: 'fire',
    tab: 'Fire',
    title: 'Follow the fire',
    say: 'Long dry summers make fire an essential natural force across the Sierra Nevada. Trace how far its effects reach.',
    steps: ['climate>fire', 'fire>forest', 'fire>oaks', 'fire>meadow', 'fire>river', 'fire>air', 'forest>fire'],
    end: 'One force reshapes conifers, oaks, meadows, streams, and air alike. Explore the Fire page for the complete story.',
    page: 'fire',
  },
  {
    id: 'tend',
    tab: 'Tending',
    title: 'Follow the people who tend',
    say: 'People belong inside this ecological web, too. Stewardship acts as a living connection.',
    steps: ['tend>fire', 'tend>oaks', 'oaks>mammals', 'oaks>birds', 'tend>meadow', 'tend>frogs', 'tend>mammals'],
    end: 'Stewardship is not only history: Yosemite’s associated Tribes burn and tend these lands today.',
  },
];
