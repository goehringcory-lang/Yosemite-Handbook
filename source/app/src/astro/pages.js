// The astronomy pages: the words around their pictures. Facts and tips are in facts1.js to facts3.js.
import { sourceOf } from '../facts/sources.js';
import { programBelow } from './below.js';
import { tileFor } from './tiles.js';

const scene = (k, t, big, small, p) => ({ k, t, b: [big, small], p });
const page = (id, nav, name, short, s, rest) => ({
  id,
  nav,
  name,
  short,
  s,
  ...rest,
  src: rest.src.split(' ').map(sourceOf),
  // its picture on the wall of the section
  tile: tileFor(id),
  pict: true,
});

export const ASTRO_PAGES = [
  page(
    'skyseasons',
    'Seasons',
    'The seasons of the stars',
    'Why the night sky shifts through the year, and what to watch for in each season.',
    [
      scene(
        'ax_wheel',
        'The sky wheel: turn the months',
        '2 hours',
        'earlier every month',
        'View the entire sky over Yosemite as if lying on your back with your head to the north. Turn the month and hour to see which stars rise above the cliffs. The dark outline traces the skyline from the Yosemite Valley school ball field.',
      ),
      scene(
        'ax_orbit',
        'Why the stars change',
        '1 year',
        'for Earth’s night side to face every part of the sky',
        'As Earth orbits the Sun, our nighttime view sweeps across a different part of space. Press Play to watch which constellations enter the evening sky and which ones hide behind the daytime Sun.',
      ),
    ],
    {
      hook: 'The sky overhead tonight is not the sky of last month.',
      door: 'Which stars shine above Yosemite on your birthday?',
      arrive: 'Look east. The stars climbing over the rim now will pass high overhead later tonight.',
      leave: 'One month from tonight, at this same hour, every constellation you see will have shifted two hours west.',
      know: 'Rising and setting times and seasonal star positions are calculated from the Hipparcos star catalog and USGS elevation data for the Yosemite Valley school ball field.',
      sure: [
        ['Strong', 'The seasonal progression of constellations across the sky.'],
        ['Limits', 'Trees, smoke, and haze are not shown in these sky charts and can block additional sky.'],
      ],
      src: 'astIau skycalc',
    },
  ),
  page(
    'skynorth',
    'Dippers',
    'The Big and Little Dippers',
    'The pointer stars, the North Star, and the Dipper descending beside Yosemite Falls.',
    [
      scene(
        'ax_clock',
        'The Dipper clock over Yosemite Falls',
        '4 minutes',
        'earlier each night that it sets',
        'Face north from the Yosemite Valley school ball field. Turn the date and hour to watch the Big Dipper pivot around the North Star and slip behind the granite wall beside Yosemite Falls. The dotted line connects the pointer stars to Polaris.',
      ),
      scene(
        'ax_dipper3d',
        'The Dipper is not flat, and not forever',
        '80 to 120',
        'light-years to its seven stars',
        'Drag to orbit the Big Dipper in three dimensions and see how its stars lie at different depths in space. Then slide through time: the two end stars drift on separate paths, slowly bending the familiar ladle.',
      ),
    ],
    {
      hook: 'Two stars at the edge of the bowl point straight to north, anywhere in the Northern Hemisphere.',
      door: 'Can you spot the faint companion star beside the middle of the handle?',
      arrive: 'Find the Big Dipper on your own first. Before we leave, notice how far it has turned.',
      leave: 'Long after we go to sleep, the Dipper will keep circling the northern sky.',
      know: 'Star positions, distances, and motions come from the Hipparcos satellite catalog. The skyline from the Yosemite Valley school ball field is calculated from elevation data without trees.',
      sure: [
        ['Strong', 'The pointer stars, the five-star moving group, and the Big Dipper’s gradual change in shape.'],
        ['Probable', 'The distance to Polaris. Different measurements place it between about 300 and 520 light-years away.'],
        ['Preliminary', 'Exact times when Dipper stars disappear behind the cliffs. Trees and your exact vantage point shift them.'],
      ],
      src: 'astDipper astUmg astMizar skycalc',
    },
  ),
  page(
    'skyspring',
    'Arcturus',
    'Arcturus and the spring sky',
    'Arc to Arcturus and speed on to Spica, then find Leo, the Northern Crown, and Hercules.',
    [
      scene(
        'ax_hop_spring',
        'Star-hop from the Dipper',
        '6 steps',
        'from the Dipper to Hercules',
        'Step through one hop at a time, just as you would trace the sky with a pointer. This chart shows the view from the Yosemite Valley school ball field on a late spring evening.',
      ),
      scene(
        'ax_color',
        'What a star’s color reveals',
        '2 colors',
        'orange Arcturus and blue-white Spica',
        'Slide the temperature control to watch a star shift from cool orange-red through white to hot blue-white. Then compare Arcturus and Spica overhead tonight.',
      ),
    ],
    {
      hook: 'Follow the curve of the Big Dipper’s handle and see where it carries your eye.',
      door: 'How long ago did the light from Arcturus begin its journey to you?',
      arrive: 'Locate the Big Dipper, then sweep along the curve of its handle until a bright orange star catches your eye.',
      leave: 'The light reaching your eyes from Arcturus tonight left that star about 37 years ago.',
      know: 'Star distances and colors come from the Hipparcos catalog. Properties of individual stars come from published astronomical studies and reference sources.',
      sure: [
        ['Strong', 'The measured distances to Arcturus, Spica, and Regulus.'],
        ['Probable', 'The estimated ages of Arcturus and the stars in cluster M13.'],
      ],
      src: 'astArcturus astSpica astM13 astColor skycalc',
    },
  ),
  page(
    'skysummer',
    'Summer Triangle',
    'The Summer Triangle',
    'Vega, Altair, and Deneb, the Milky Way between them, and the Scorpion low in the south.',
    [
      scene(
        'ax_hop_summer',
        'The Triangle and the Milky Way',
        '3 stars',
        'from three constellations',
        'Follow the summer sky step by step: trace the three corners of the Triangle, the river of the Milky Way and its dark dust rift, and then drop south to the Scorpion and the Teapot.',
      ),
      scene(
        'ax_bright',
        'Similar brightness, vastly different stars',
        '1,400 years',
        'at least, for the light of Deneb to reach Earth',
        'All three corners shine brightly in our sky. Slide them to the same distance from Earth to reveal which star is truly a towering supergiant.',
      ),
    ],
    {
      hook: 'Three stars look almost identical in brightness, yet they are worlds apart in size and distance.',
      door: 'Which of these three stars lies farthest from Earth?',
      arrive: 'Lean back and pick out the three brightest stars shining high overhead.',
      leave: 'The light from Deneb, the faintest corner of the Triangle, began its journey before Yosemite was a park, before California was a state, and before this nation existed.',
      voice: {
        q: 'Look’d up in perfect silence at the stars.',
        by: 'Walt Whitman, “When I Heard the Learn’d Astronomer,” 1865.',
        now: 'Whitman wrote of stepping outside a lecture hall full of charts to experience the night sky directly. Read it before a summer season begins.',
      },
      know: 'Star distances come from the Hipparcos catalog and published astronomical research. Deneb’s exact distance remains uncertain.',
      sure: [
        ['Strong', 'The measured distances to Vega and Altair.'],
        ['Probable', 'The distance and true brightness of Deneb, which remain uncertain by a third or more.'],
      ],
      src: 'astVegaNasa astAltair astDeneb astAntares astRift skycalc',
    },
  ),
  page(
    'skydraco',
    'Draco',
    'Draco and the moving pole',
    'A winding dragon between the Dippers, and Thuban, the North Star of the pyramid builders.',
    [
      scene(
        'ax_hop_draco',
        'Trace the dragon',
        '8th',
        'largest constellation in the sky',
        'Follow Draco bend by bend, from its four-star head beside Vega down to Thuban, the faint tail star that once marked north.',
      ),
      scene(
        'ax_pole',
        'The pole’s long circle',
        '26,000 years',
        'for one wobble of Earth’s axis',
        'Slide across thousands of years to watch Earth’s north celestial pole trace a slow circle past Thuban, Polaris, and Vega.',
      ),
    ],
    {
      hook: 'Polaris has not always been the North Star, and it will not stay the North Star forever.',
      door: 'Which star marked north when the Egyptian pyramids were new?',
      arrive: 'Spot bright Vega overhead. The four stars of the dragon’s head rest right beside it.',
      leave: 'Twelve thousand years from now, someone standing in this valley will look toward Vega to find north.',
      know: 'Star positions and distances come from the Hipparcos catalog. The path of the north celestial pole uses a simplified model of axial precession.',
      sure: [
        ['Strong', 'The wobble of Earth’s rotational axis and its cycle of about 26,000 years.'],
        ['Open', 'Which star, if any, builders aimed the Great Pyramid’s northern shaft toward.'],
      ],
      src: 'astThuban astPrecess astArea skycalc',
    },
  ),
  page(
    'skyfall',
    'Fall sky',
    'The fall sky',
    'Cassiopeia, the Great Square, the Andromeda Galaxy, and the winking star Algol.',
    [
      scene(
        'ax_hop_fall',
        'From the W to the galaxy',
        '2.5 million',
        'light-years of travel',
        'Begin at the bright W of Cassiopeia, locate the Great Square of Pegasus, and hop to the soft glow of the Andromeda Galaxy.',
      ),
      scene(
        'ax_algol',
        'The winking star',
        '2.9 days',
        'between each dimming cycle',
        'Press Play to watch Algol dim and brighten as a dimmer companion star eclipses it every 2.9 days.',
      ),
    ],
    {
      hook: 'The most distant object you can see with your unaided eyes hangs above the pines tonight.',
      door: 'How far into the universe can human eyes reach without a telescope?',
      arrive: 'Find the bright W of Cassiopeia climbing high in the northeast.',
      leave: 'The faint light you just saw from Andromeda left its stars before modern humans walked Earth.',
      voice: {
        q: 'Heaven is under our feet as well as over our heads.',
        by: 'Henry David Thoreau, “Walden,” 1854.',
        now: 'Thoreau wrote this line while contemplating the still water beneath the winter ice of Walden Pond.',
      },
      know: 'Star positions come from the Hipparcos catalog. Data on the Andromeda Galaxy come from NASA.',
      sure: [
        ['Strong', 'Andromeda is a separate galaxy about 2.5 million light-years beyond our Milky Way.'],
        ['Preliminary', 'How many stars you can count inside the Great Square depends on your eyesight and sky conditions.'],
      ],
      src: 'astAndNasa astAlgol skycalc adapt',
    },
  ),
  page(
    'skymeteors',
    'Meteor showers',
    'The meteor showers of Yosemite',
    'When annual showers peak, how moonlight affects them in 2027, and how to watch.',
    [
      scene(
        'ax_year',
        'A year of showers and the Moon',
        '12 showers',
        'across the calendar',
        'Each bar shows a shower’s peak activity: taller bars promise more meteors. The Moon icon indicates how much moonlight will brighten the sky. Select any shower for details.',
      ),
      scene(
        'ax_shower',
        'Watch a shower build',
        'the radiant',
        'the point meteors appear to stream from',
        'Select a shower and an hour of the night. The simulation reflects approximate meteor rates visible from Yosemite Valley in 2027, factoring in moonlight and the canyon walls.',
      ),
    ],
    {
      hook: 'A grain of comet dust can streak across the entire sky if it hits our atmosphere fast enough.',
      door: 'What actually creates a shooting star?',
      arrive: 'Lie back, let your eyes settle, and give the sky five quiet minutes.',
      leave: 'The comet that shed tonight’s meteors will not return in our lifetimes, yet its trail of dust meets Earth every year.',
      voice: {
        q: 'We especially need imagination in science. It is not all mathematics, nor all logic, but it is somewhat beauty and poetry.',
        by: 'Maria Mitchell, astronomer (1818–1889), as quoted by the MacTutor history of mathematics.',
      },
      know: 'Shower dates and peak rates come from the International Meteor Organization’s 2027 calendar. Moon phases and radiant elevations are calculated for Yosemite Valley.',
      sure: [
        ['Strong', 'Peak dates of the major annual showers and Moon phases for 2027.'],
        ['Probable', 'Observed meteor counts, which vary from year to year with weather, sky darkness, and stream density.'],
      ],
      src: 'astImo astStreams astPerseid astZhr skycalc',
    },
  ),
  page(
    'skyplanets',
    'Planets and Moon',
    'The planets and the Moon',
    'Which worlds wander among the stars, month by month through 2027.',
    [
      scene(
        'ax_planets',
        'Evening planets through the year',
        '2027',
        'evening by evening',
        'Each column marks one evening, an hour after sunset. Marker height shows how high each planet climbs above the horizon. Choose any date to inspect their positions.',
      ),
      scene(
        'ax_moon',
        'The Moon’s month',
        '29.5 days',
        'from new Moon to new Moon',
        'Slide through the lunar cycle to watch the Moon’s changing phase, its rising and setting times, and how bright each night becomes.',
      ),
    ],
    {
      hook: 'Some of the brightest lights above Yosemite tonight are not stars at all.',
      door: 'Which bright light in the sky refuses to twinkle?',
      arrive: 'Before we start, look west and name the very first light you notice.',
      leave: 'Return next month and these wandering worlds will have shifted to new places among the stars.',
      voice: {
        q: 'The Love which moves the sun and the other stars.',
        by: 'Dante, “Paradiso,” last line, in Longfellow’s translation of 1867.',
      },
      know: 'Planet and Moon positions are calculated for Yosemite Valley for each evening of 2027.',
      sure: [
        ['Strong', 'Planetary positions, lunar phases, and eclipse dates.'],
        ['Limits', 'Yosemite Valley’s steep granite walls delay rising times and hasten setting times compared with a flat horizon.'],
      ],
      src: 'skycalc astMoonPhase astTwinkle astEclipse27',
    },
  ),
  page(
    'skystories',
    'Star stories',
    'Star stories from around the world',
    'How cultures around the globe picture the same stars as bear, plow, wagon, seven sages, weaver, and fishhook.',
    [
      scene(
        'ax_shapes',
        'One shape, many stories',
        '7 stars',
        'seen seven different ways',
        'Select a cultural tradition to see how people around the world connected the exact same seven stars.',
      ),
      scene(
        'ax_river',
        'The river between two stars',
        '7th night',
        'of the seventh lunar month',
        'Vega and Altair shine on opposite banks of the Milky Way. Step through the nights of the seventh lunar month to watch the magpies form their bridge.',
      ),
    ],
    {
      hook: 'Across the world, the same seven stars have been a bear, a plow, a wagon, and seven wise sages.',
      door: 'If you saw these stars for the first time tonight, what picture would you trace?',
      arrive: 'Find a shape of your own among the stars before hearing anyone else’s.',
      leave: 'People everywhere have shared stories beneath these stars. Carry one home and tell it under your own sky.',
      know: 'These traditions draw from published public sources listed on this page. Traditional stories of Yosemite’s associated Tribes are not retold here.',
      sure: [['Note', 'Star stories exist in many regional variations; these represent widely published versions.']],
      src: 'astTheoi astDipper astQixi astEmu astMuseum',
    },
  ),
  page(
    'skydeep',
    'Deep space',
    'Light, distance, and the lives of stars',
    'How vast the distances between stars are, how stars live and die, and what they leave inside us.',
    [
      scene(
        'ax_ladder',
        'The ladder of distance',
        'ten times',
        'farther at each rung',
        'Start at the Moon, just over one light-second away, and climb ten times farther at each rung all the way to the Andromeda Galaxy.',
      ),
      scene(
        'ax_starlife',
        'The life of a star',
        '2 endings',
        'quiet fade or violent explosion',
        'Select a star’s mass and trace its journey from a swirling cloud of gas to the remnants it leaves behind.',
      ),
    ],
    {
      hook: 'The iron carrying oxygen in your blood is older than the Sun.',
      door: 'How long ago did the starlight reaching your eyes begin its journey?',
      arrive: 'Pick one star overhead. Together we will discover how far back in time you are looking.',
      leave: 'Nearly every heavy element in your body was forged inside ancient stars.',
      voice: {
        q: 'The universe is not only queerer than we suppose, but queerer than we can suppose.',
        by: 'J. B. S. Haldane, “Possible Worlds,” 1927.',
      },
      know: 'Cosmic distances and stellar lifecycles draw from NASA references and published astrophysics.',
      sure: [
        ['Strong', 'How nuclear fusion powers stars and produces heavy elements.'],
        ['Probable', 'What share of the universe’s gold forms when neutron stars collide.'],
      ],
      src: 'astLightyear astSun astStars astVoyager',
    },
  ),
  page(
    'skyprogram',
    'Sky programs',
    'Running a night sky program',
    'Seasonal plans for spring, summer, and fall, laser laws and safety, and memorable closings.',
    [
      scene(
        'ax_plan',
        'Plan your evening',
        '60 or 90',
        'minutes, timed for your date',
        'Choose a date, start time, and program length. The planner calculates dusk, full darkness, and moonlight for that evening and fills in seasonal sky stops.',
      ),
      scene(
        'ax_eyes',
        'Watch your eyes adapt',
        '20 to 30',
        'minutes to reveal faint stars',
        'Press Play to watch fainter stars emerge as human night vision deepens. Then switch on a white light to see how one bright beam resets dark adaptation.',
      ),
    ],
    {
      hook: 'You already brought the finest stargazing instrument with you tonight: your own eyes.',
      door: 'What can you see in the sky now that was invisible ten minutes ago?',
      arrive: 'Find a comfortable spot, lie back, and look up for one full minute before anyone speaks.',
      leave: 'At home, turn off the porch light and wait about 20 minutes outdoors. Watch how many stars return.',
      voice: {
        q: 'I have loved the stars too truly to be fearful of the night.',
        by: 'Sarah Williams, “The Old Astronomer,” 1868.',
        now: 'Often misquoted with “fondly.” The original 1868 printing reads “truly.”',
      },
      know: 'Program structures reflect NPS night sky interpretation guides and field naturalist practice. Dusk and darkness times are calculated for Yosemite Valley.',
      sure: [
        ['Strong', 'Federal laws governing laser pointers and aircraft safety.'],
        ['Advice', 'These seasonal outlines serve as flexible starting points, not rigid scripts.'],
      ],
      src: 'astFaa astPon astTwilight stargaze',
      jumps: [
        ['Spring, summer, and fall', '#seasons'],
        ['Stop by stop', '#runs'],
        ['Words to close with', '#close'],
        ['Field kit', '#kit'],
      ],
      below: programBelow,
      tool: true, // how to run a program, not a place to stop: the program builder leaves it out
    },
  ),
];
export const ASTRO_IDS = ASTRO_PAGES.map(p => p.id);
