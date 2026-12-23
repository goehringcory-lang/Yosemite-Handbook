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
    'Why the sky changes through the year, and what to look for in each season.',
    [
      scene(
        'ax_wheel',
        'The sky wheel: turn the months',
        '2 hours',
        'earlier every month',
        'This is the whole sky over Yosemite, seen as if you lie on your back with your head to the north. Turn the month and the hour and watch which stars are up. The dark shape at the edge is the skyline from the Valley school ball field.',
      ),
      scene(
        'ax_orbit',
        'Why the stars change',
        '1 year',
        'for the night side to face every part of the sky',
        'Earth goes around the Sun, and at night you look away from it. Press Play and watch which constellations come into view and which ones hide in the daytime sky.',
      ),
    ],
    {
      hook: 'The sky tonight is not the sky of last month.',
      door: 'Which stars are up on your birthday?',
      arrive: 'Look east. What you see coming up now you will see overhead later tonight.',
      leave: 'In a month, at this same hour, all of this will have moved two hours along.',
      know: 'Rising and setting times and what stands up in each season are worked out from the Hipparcos star catalog and elevation data for the Valley school ball field.',
      sure: [
        ['Strong', 'The pattern of the seasons.'],
        ['Limits', 'Trees, smoke and haze are not in the pictures, and they hide more.'],
      ],
      src: 'astIau skycalc',
    },
  ),
  page(
    'skynorth',
    'Dippers',
    'The Big and Little Dippers',
    'The pointer stars, the North Star, and the Dipper setting beside Yosemite Falls.',
    [
      scene(
        'ax_clock',
        'The Dipper clock over Yosemite Falls',
        '4 minutes',
        'earlier each night that it sets',
        'You stand on the school ball field facing north. Turn the date and the hour and watch the Dipper swing around the North Star and slide behind the wall beside Yosemite Falls. The dotted line runs from the pointer stars to Polaris.',
      ),
      scene(
        'ax_dipper3d',
        'The Dipper is not flat, and not forever',
        '80 to 120',
        'light-years to its seven stars',
        'Drag to walk around the Dipper in space and see that its stars are not on one flat wall. Then slide through time: the two end stars go their own way, and the shape bends.',
      ),
    ],
    {
      hook: 'Two stars at the end of the bowl will find you north, anywhere in this half of the world.',
      door: 'Can you find the little star next to the middle of the handle?',
      arrive: 'Find the Dipper before I point to it. Then watch where it has gone by the time we leave.',
      leave: 'Tonight the Dipper will keep turning long after we are asleep.',
      know: 'Star places, distances and motions come from the Hipparcos satellite. The view from the school ball field is worked out from elevation data, without trees.',
      sure: [
        ['Strong', 'The pointer stars, the family of five and the Dipper’s slow change of shape.'],
        ['Probable', 'The distance to Polaris. Different measurements give about 300 to 520 light-years.'],
        ['Preliminary', 'The exact times the Dipper goes behind the wall. Trees and where you stand change them.'],
      ],
      src: 'astDipper astUmg astMizar skycalc',
    },
  ),
  page(
    'skyspring',
    'Arcturus',
    'Arcturus and the spring sky',
    'Arc to Arcturus and on to Spica, then Leo, the Northern Crown and Hercules.',
    [
      scene(
        'ax_hop_spring',
        'Star-hop from the Dipper',
        '6 steps',
        'from the Dipper to Hercules',
        'Go one hop at a time, as you would with a laser. The sky is drawn as it stands from the school ball field on a late spring evening.',
      ),
      scene(
        'ax_color',
        'What a star’s color says',
        '2 colors',
        'orange Arcturus and blue-white Spica',
        'Slide the temperature and watch a star change color, from orange red through white to blue white. Then look for the difference tonight.',
      ),
    ],
    {
      hook: 'Follow the curve of the handle and see where it takes you.',
      door: 'How old will the light from Arcturus be when you see it?',
      arrive: 'Find the Dipper, then follow its handle with your finger until something bright catches your eye.',
      leave: 'The light from Arcturus tonight set out about 37 years ago.',
      know: 'Distances and colors come from the Hipparcos catalog. The facts about each star come from published studies and reference pages.',
      sure: [
        ['Strong', 'The distances of Arcturus, Spica and Regulus.'],
        ['Probable', 'The age of Arcturus and of the stars of M13.'],
      ],
      src: 'astArcturus astSpica astM13 astColor skycalc',
    },
  ),
  page(
    'skysummer',
    'Summer Triangle',
    'The Summer Triangle',
    'Vega, Altair and Deneb, the Milky Way between them, and the Scorpion to the south.',
    [
      scene(
        'ax_hop_summer',
        'The Triangle and the Milky Way',
        '3 stars',
        'from three constellations',
        'Go one step at a time: the three corners, the river of the Milky Way between them, the dark rift, and then south to the Scorpion and the Teapot.',
      ),
      scene(
        'ax_bright',
        'Same brightness, very different stars',
        '1,400 years',
        'at least, for the light of Deneb',
        'The three corners look much alike. Slide them to the same distance from us and see which one is really the giant.',
      ),
    ],
    {
      hook: 'Three stars that look alike, and they are not alike at all.',
      door: 'Which of these three is farthest away?',
      arrive: 'Lie back and find the three brightest stars overhead.',
      leave: 'The light of the faintest corner set out before there was any park, any state, any country here.',
      voice: {
        q: 'Look’d up in perfect silence at the stars.',
        by: 'Walt Whitman, “When I Heard the Learn’d Astronomer,” 1865.',
        now: 'The poem is about walking out of a lecture full of charts to look for oneself. Read it before a season begins.',
      },
      know: 'Distances come from the Hipparcos catalog and published studies. The distance of Deneb is uncertain.',
      sure: [
        ['Strong', 'The distances of Vega and Altair.'],
        ['Probable', 'The distance and power of Deneb, which could be off by a third or more.'],
      ],
      src: 'astVegaNasa astAltair astDeneb astAntares astRift skycalc',
    },
  ),
  page(
    'skydraco',
    'Draco',
    'Draco and the moving pole',
    'A faint dragon between the Dippers, and Thuban, the North Star of the pyramid builders.',
    [
      scene(
        'ax_hop_draco',
        'Trace the dragon',
        '8th',
        'largest constellation in the sky',
        'Trace the dragon one bend at a time, from its head near Vega down to the faint star in its tail that was once the North Star.',
      ),
      scene(
        'ax_pole',
        'The pole’s long circle',
        '26,000 years',
        'for one wobble of Earth’s axis',
        'Slide through thousands of years and watch the sky’s north pole travel in a circle past Thuban, Polaris and Vega.',
      ),
    ],
    {
      hook: 'The North Star has not always been the North Star.',
      door: 'What marked north when the pyramids were new?',
      arrive: 'Find Vega overhead. The dragon’s head is just beside it.',
      leave: 'Twelve thousand years from now someone here may look for north near Vega.',
      know: 'Star places and distances come from the Hipparcos catalog. The path of the pole is drawn from a simple model of the wobble.',
      sure: [
        ['Strong', 'The wobble of the axis and its period of about 26,000 years.'],
        ['Open', 'Which star, if any, the shaft in the Great Pyramid was aimed at.'],
      ],
      src: 'astThuban astPrecess astArea skycalc',
    },
  ),
  page(
    'skyfall',
    'Fall sky',
    'The fall sky',
    'Cassiopeia, the Great Square, the Andromeda Galaxy and the winking star.',
    [
      scene(
        'ax_hop_fall',
        'From the W to the galaxy',
        '2.5 million',
        'years of light',
        'Start at the W of Cassiopeia, find the Great Square, and hop to the faint smudge of the Andromeda Galaxy.',
      ),
      scene(
        'ax_algol',
        'The winking star',
        '2.9 days',
        'between one dimming and the next',
        'Play the days and watch Algol fade as its companion passes in front of it.',
      ),
    ],
    {
      hook: 'The farthest thing you will ever see with your own eyes is above the pines tonight.',
      door: 'How far can the human eye see?',
      arrive: 'Find the W, high in the northeast.',
      leave: 'The light that just reached you left before there were people like us.',
      voice: {
        q: 'Heaven is under our feet as well as over our heads.',
        by: 'Henry David Thoreau, “Walden,” 1854.',
        now: 'He wrote it about the still water under the ice of Walden Pond.',
      },
      know: 'Star places come from the Hipparcos catalog. The facts about the galaxy come from NASA.',
      sure: [
        ['Strong', 'That Andromeda is a galaxy far outside our own, about 2.5 million light-years away.'],
        ['Preliminary', 'How many stars you can count in the Great Square. It depends on your eyes and the night.'],
      ],
      src: 'astAndNasa astAlgol skycalc adapt',
    },
  ),
  page(
    'skymeteors',
    'Meteor showers',
    'The meteor showers of Yosemite',
    'When the showers come, what the Moon does to them in 2027, and how to watch.',
    [
      scene(
        'ax_year',
        'A year of showers, and the Moon',
        '12 showers',
        'through the year',
        'Each bar is the peak of a shower: longer bars give more meteors. The little Moon shows how much moonlight there will be. Tap a shower to read about it.',
      ),
      scene(
        'ax_shower',
        'Watch a shower build',
        'the radiant',
        'the point the meteors stream from',
        'Choose a shower and an hour of the night. The meteors come at about the rate you can expect from the Valley that year, with the Moon and the walls taken into account.',
      ),
    ],
    {
      hook: 'A grain of sand can light up the whole sky, if it is moving fast enough.',
      door: 'What is a shooting star made of?',
      arrive: 'Lie back. Give the sky five quiet minutes and see what happens.',
      leave: 'The comet that made tonight’s meteors will not be back in our lifetimes, but its dust will.',
      voice: {
        q: 'We especially need imagination in science. It is not all mathematics, nor all logic, but it is somewhat beauty and poetry.',
        by: 'Maria Mitchell, astronomer (1818–1889), as quoted by the MacTutor history of mathematics.',
      },
      know: 'Shower dates and rates come from the International Meteor Organization’s 2027 calendar. Moon and radiant times are worked out for the Valley.',
      sure: [
        ['Strong', 'The dates of the main showers and the phase of the Moon.'],
        ['Probable', 'The rates. Showers vary from year to year, and the sky decides what you see.'],
      ],
      src: 'astImo astStreams astPerseid astZhr skycalc',
    },
  ),
  page(
    'skyplanets',
    'Planets and Moon',
    'The planets and the Moon',
    'What moves among the stars, month by month through 2027.',
    [
      scene(
        'ax_planets',
        'The evening planets through the year',
        '2027',
        'evening by evening',
        'Each column is one evening, an hour after sunset. The height of each mark shows how high the planet stands. Choose a date to see where they are.',
      ),
      scene(
        'ax_moon',
        'The Moon’s month',
        '29.5 days',
        'from new Moon to new Moon',
        'Slide through the month and see the Moon’s shape, when it rises and sets, and what kind of night it gives.',
      ),
    ],
    {
      hook: 'Some of those lights are not stars at all.',
      door: 'Which one does not twinkle?',
      arrive: 'Before I say anything, look west and tell me what you see first.',
      leave: 'Next month these lights will have moved.',
      voice: {
        q: 'The Love which moves the sun and the other stars.',
        by: 'Dante, “Paradiso,” last line, in Longfellow’s translation of 1867.',
      },
      know: 'Planet and Moon places are worked out for the Valley for each evening.',
      sure: [
        ['Strong', 'The dates of the planets’ moves, the Moon’s phases and the eclipses.'],
        ['Limits', 'The walls make rising later and setting earlier than the times here.'],
      ],
      src: 'skycalc astMoonPhase astTwinkle astEclipse27',
    },
  ),
  page(
    'skystories',
    'Star stories',
    'Star stories from around the world',
    'The same stars as bear, plough, wagon, seven sages, weaver and fishhook.',
    [
      scene(
        'ax_shapes',
        'One shape, many pictures',
        '7 stars',
        'and seven ways to see them',
        'Choose a tradition and see the same seven stars drawn as it saw them.',
      ),
      scene(
        'ax_river',
        'The river between two stars',
        '7th night',
        'of the seventh lunar month',
        'Vega and Altair stand on two sides of the Milky Way. Move through the nights of the seventh month and watch the magpies build their bridge.',
      ),
    ],
    {
      hook: 'The same seven stars have been a bear, a plough and seven wise men.',
      door: 'What would you have seen in them?',
      arrive: 'Look for a shape of your own in the stars before I tell you anyone else’s.',
      leave: 'Every people here and everywhere has told stories to these stars. Tell one of yours at home.',
      know: 'Stories come from published and public sources, named on this page. The stories of the tribes of this park are not retold here.',
      sure: [['Note', 'Myths have many versions. These are common ones.']],
      src: 'astTheoi astDipper astQixi astEmu astMuseum',
    },
  ),
  page(
    'skydeep',
    'Deep space',
    'Light, distance and the lives of stars',
    'How far away the stars are, how they live and die, and what they leave in us.',
    [
      scene(
        'ax_ladder',
        'The ladder of distance',
        'ten times',
        'farther at each rung',
        'Start at the Moon, a second and a quarter of light away, and climb one rung at a time to the Andromeda Galaxy.',
      ),
      scene(
        'ax_starlife',
        'The life of a star',
        '2 endings',
        'quiet or explosive',
        'Choose how heavy a star is and follow it from a cloud of gas to what it leaves behind.',
      ),
    ],
    {
      hook: 'The iron in your blood is older than the Sun.',
      door: 'How old is the light you are seeing?',
      arrive: 'Look up and pick one star. We will find out how long its light has been traveling.',
      leave: 'Much of you was made inside stars.',
      voice: {
        q: 'The universe is not only queerer than we suppose, but queerer than we can suppose.',
        by: 'J. B. S. Haldane, “Possible Worlds,” 1927.',
      },
      know: 'Distances and the lives of stars come from NASA and published work.',
      sure: [
        ['Strong', 'How stars make light, and that heavy elements are made in stars.'],
        ['Probable', 'How much of the gold comes from colliding neutron stars.'],
      ],
      src: 'astLightyear astSun astStars astVoyager',
    },
  ),
  page(
    'skyprogram',
    'Sky programs',
    'Running a night sky program',
    'Plans for spring, summer and fall, the laser and the law, and how to close.',
    [
      scene(
        'ax_plan',
        'Plan your evening',
        '60 or 90',
        'minutes, timed for your date',
        'Choose a date, a start and a length. The times of dusk and dark and the Moon are worked out for that evening, and the stops are filled in for the season.',
      ),
      scene(
        'ax_eyes',
        'Watch your eyes adapt',
        '20 to 30',
        'minutes to see the faint stars',
        'Press Play and watch more stars appear as the minutes pass. Then switch on a white light and see what one flashlight does.',
      ),
    ],
    {
      hook: 'You already own the best instrument for tonight.',
      door: 'What can you see tonight that you could not see ten minutes ago?',
      arrive: 'Find a spot and lie back. Look for one minute before anyone speaks.',
      leave: 'At home, switch off the porch light and stay out until your eyes open up, about twenty minutes.',
      voice: {
        q: 'I have loved the stars too truly to be fearful of the night.',
        by: 'Sarah Williams, “The Old Astronomer,” 1868.',
        now: 'It is often quoted with “fondly.” The book of 1868 has “truly.”',
      },
      know: 'The program methods come from night sky program guides and from naturalists’ practice. The times of dusk and dark are worked out for the Valley.',
      sure: [
        ['Strong', 'The law on lasers and aircraft.'],
        ['Advice', 'The plans are starting points, not rules.'],
      ],
      src: 'astFaa astPon astTwilight stargaze',
      jumps: [
        ['Spring, summer and fall', '#seasons'],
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
