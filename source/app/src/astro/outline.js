// The run of show for 90 and 60 minutes, and what changes with the season.
// minutes from the start, place, what happens. {sky}, {one}, {pair} and {big} are filled in for the season.
export const LONG = [
  [0, 'Meeting spot', 'Welcome the group, outline the evening, explain why you are skipping telescopes, ask everyone to switch off white lights, and cover safety. Invite questions.'],
  [7, 'Walking', 'Walk out without lights, speaking quietly as everyone’s night vision begins to adjust.'],
  [15, 'First stop', '{one}'],
  [25, 'Walking', 'Pause briefly for one idea, such as sunlight taking 8 minutes to reach Earth, or simply share a minute of night sounds.'],
  [35, 'Viewing field', 'Invite visitors to spread out and lie back. Offer one silent minute before anyone speaks.'],
  [40, 'Viewing field', '{sky}'],
  [55, 'Viewing field', '{pair}'],
  [65, 'Viewing field', 'Pace out a scale model of the solar system across the grass, then share how far away the nearest star would sit on the same scale. Give the distance time to sink in.'],
  [75, 'Viewing field', 'The life of a star: {big}'],
  [85, 'Viewing field', 'Give walking directions for the return, hold a quiet pause, and share your closing words.'],
  [90, 'Walk back', 'Return together at an unhurried pace, counting heads and leaving room for lingering questions.'],
];
export const SHORT = [
  [0, 'Meeting spot', 'Welcome the group briefly: share your name, the plan, light etiquette, and safety.'],
  [5, 'Walking', 'Pause once for about five minutes. {one}'],
  [25, 'Viewing field', 'Invite everyone to lie back and watch the sky in silence for one minute.'],
  [30, 'Viewing field', '{sky} Weave in one star story.'],
  [43, 'Viewing field', 'Choose one big theme: the scale solar system or the lifecycle of stars. {big}'],
  [55, 'Viewing field', 'Hold a quiet moment, then offer your closing words.'],
  [60, 'Walk back', 'Return together as one group and count heads.'],
];
export const SEASON = {
  spring: {
    name: 'Spring and early summer',
    one: 'Greet the first visible point of light. Then find the Big Dipper and trace the pointer stars to Polaris, sharing the Indian story of Dhruva if you know it.',
    sky: 'Find north from the Big Dipper, then follow its handle to Arcturus and Spica. Turn west for Leo and Regulus, and look northeast as Vega rises.',
    pair: 'Focus on Leo and the planets: explain why planets wander among the stars and shine steadily without twinkling.',
    big: 'point to Arcturus, a Sun-like star grown old.',
  },
  summer: {
    name: 'Midsummer',
    one: 'Turn spotting the first evening stars into a quick game, then use the Big Dipper to find north.',
    sky: 'Sweep from the Big Dipper to Arcturus, across the Northern Crown and Hercules to Vega and the Summer Triangle, then south to Antares.',
    pair: 'Tell the story of the weaver and the herdsman, and reveal why Deneb, the faintest corner of the Triangle, is truly a supergiant. Once darkness deepens, trace the Milky Way.',
    big: 'Antares, a red supergiant near the end of its life, and the dark dust lanes where new stars form.',
  },
  fall: {
    name: 'Late summer and fall',
    one: 'Greet the first star of evening. With the Big Dipper hidden behind the northern cliffs, use the W of Cassiopeia to find north.',
    sky: 'Start with the Summer Triangle overhead, follow the Milky Way to Cassiopeia in the northeast, and look east for Saturn.',
    pair: 'Move from the Great Square to the Andromeda Galaxy, the farthest object visible to the unaided eye.',
    big: 'dark nebulae where new stars form, the elements old stars scatter into space, and the Andromeda Galaxy.',
  },
  winter: {
    name: 'Winter (outside the main season)',
    one: 'Greet the first star, then use Cassiopeia to locate north.',
    sky: 'Trace Orion’s belt down to brilliant Sirius and up to the Pleiades.',
    pair: 'Compare Betelgeuse and Rigel: two distinct colors revealing two surface temperatures.',
    big: 'the Orion Nebula, a stellar nursery where new stars are forming now.',
  },
};
export const seasonOf = m => (m === 4 || m === 5 ? 'spring' : m === 6 || m === 7 ? 'summer' : m === 8 || m === 9 ? 'fall' : 'winter');

export const fill = (text, season) =>
  text.replace('{one}', season.one).replace('{sky}', season.sky).replace('{pair}', season.pair).replace('{big}', season.big);
