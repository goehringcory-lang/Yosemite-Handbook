// The run of show for 90 and 60 minutes, and what changes with the season.
// minutes from the start, place, what happens. {sky}, {one}, {pair} and {big} are filled in for the season.
export const LONG = [
  [0, 'Meeting spot', 'Say hello, lay out the evening, say why there is no telescope, ask for lights off and cover safety. Invite questions.'],
  [7, 'Walking', 'Set off without lights, talking low. Night vision starts to build on the way.'],
  [15, 'First stop', '{one}'],
  [25, 'Walking', 'A short halt for one idea, such as sunlight being 8 minutes old when it arrives, or simply a minute of listening.'],
  [35, 'Viewing field', 'People spread out and lie down. Give them a silent minute before you say anything.'],
  [40, 'Viewing field', '{sky}'],
  [55, 'Viewing field', '{pair}'],
  [65, 'Viewing field', 'Pace out a model solar system on the grass, then say how far off the next star would be on the same scale. Let it sink in.'],
  [75, 'Viewing field', 'The life of a star: {big}'],
  [85, 'Viewing field', 'Directions for the way back, then quiet, then your closing words.'],
  [90, 'Walk back', 'Head back as one group at a gentle pace, counting heads. Leave time for the questions people saved.'],
];
export const SHORT = [
  [0, 'Meeting spot', 'Quick hello: your name, the plan, lights and safety.'],
  [5, 'Walking', 'Pause once, for five minutes or so. {one}'],
  [25, 'Viewing field', 'Everyone lies down and looks in silence for a minute.'],
  [30, 'Viewing field', '{sky} Add a single story.'],
  [43, 'Viewing field', 'Choose one large idea: the model solar system, or how a star lives and dies. {big}'],
  [55, 'Viewing field', 'Quiet, then your closing words.'],
  [60, 'Walk back', 'Walk back as one group and count heads.'],
];
export const SEASON = {
  spring: {
    name: 'Spring and early summer',
    one: 'Greet the first point of light. Then the Big Dipper and the way to Polaris, with the Indian story of Dhruva if you know it.',
    sky: 'From the Dipper find north, then follow the handle to Arcturus and Spica. Turn west for Leo and Regulus, and look northeast for Vega coming up.',
    pair: 'Leo and the planets: why planets move among the stars and do not twinkle much.',
    big: 'point to Arcturus, a star like the Sun grown old.',
  },
  summer: {
    name: 'Midsummer',
    one: 'Make a game of spotting the first stars. Then the Big Dipper and the way north.',
    sky: 'Dipper to Arcturus, on to the Northern Crown and Hercules, across to Vega and the Triangle, then down to Antares in the south.',
    pair: 'Tell of the weaver and the herdsman, and why the faintest corner of the Triangle is the true giant. When it is dark enough, trace the Milky Way.',
    big: 'Antares, a giant near its end, and the dark lanes where stars are born.',
  },
  fall: {
    name: 'Late summer and fall',
    one: 'Greet the first star. With the Dipper behind the wall, let the W of Cassiopeia show north.',
    sky: 'The Triangle overhead, the Milky Way running across the sky, the W in the northeast and Saturn in the east.',
    pair: 'The Great Square, then the Andromeda Galaxy: the farthest thing you can see with your eyes.',
    big: 'the dark clouds where new stars form, what old stars leave behind, and the galaxy.',
  },
  winter: {
    name: 'Winter (outside the usual season)',
    one: 'The first star. Cassiopeia and how to find north.',
    sky: 'Orion with its belt, down to Sirius and up to the Pleiades.',
    pair: 'Betelgeuse and Rigel: two colors, two temperatures.',
    big: 'the Orion Nebula, where stars are being born.',
  },
};
export const seasonOf = m => (m === 4 || m === 5 ? 'spring' : m === 6 || m === 7 ? 'summer' : m === 8 || m === 9 ? 'fall' : 'winter');

export const fill = (text, season) =>
  text.replace('{one}', season.one).replace('{sky}', season.sky).replace('{pair}', season.pair).replace('{big}', season.big);
