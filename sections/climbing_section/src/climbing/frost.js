// "Tom Frost's photographs": the golden age of Yosemite climbing, seen by a climber who was there.
// The facts come from Frost's own notes on the pictures (frostworksclimbing.com), the American Alpine Journal and
// the sources linked under each card. Where nobody says who is who, the words do not guess.
import { album } from '../history/album.js';
import { A } from '../tool.js';
import { lend } from './common.js';
import { CLIMB_SOURCES } from './sources.js';

const NOTES = 'https://frostworksclimbing.com/',
  note = page => ['Tom Frost’s notes on this picture', NOTES + page + '.htm'];

export const FROST = [
  {
    show: ['pics', 'cl_tf_frost'],
    when: '1960 or 1961',
    tab: 'Tom Frost',
    t: 'The climber with the camera',
    p: 'Tom Frost was an engineer, a leading climber of the 1960s, and the one who took pictures. The day before the team started up the Nose in September 1960, a climber who had been there with Warren Harding offered a Leica. Frost used about one roll of black-and-white film a day for seven days.',
    q: '“We never set up for a photo.”',
    by: 'Tom Frost, in Photographer’s Forum, 2018',
    link: CLIMB_SOURCES.frostForum,
  },
  {
    show: ['pics', 'cl_tf_rurp'],
    when: 'April 1960',
    tab: 'April 1960',
    t: 'Steel the size of a stamp',
    p: 'Some cracks are too thin for any other piton. For those, Frost and Yvon Chouinard broke up hacksaw blades and ground them down to pieces about as big as a postage stamp. Chouinard named the result the Realized Ultimate Reality Piton, or RURP. On April 2, 1960, on Kat Pinnacle in Yosemite, the first one held.',
    link: CLIMB_SOURCES.rurp,
  },
  {
    show: ['pics', 'cl_tf_tea'],
    when: 'September 1960',
    tab: 'The Nose',
    t: 'One cup of tea',
    p: 'Royal Robbins sits at a table in Camp 4 with the gear for the second climb of the Nose. This time the team would go up in one push, with no ropes left hanging behind them. They used many of these pitons about 30 times each, and left none in the rock.',
    spots: [
      [70, 46, 'Hammers and pulleys', 'Four hammers for four climbers. The two round things are pulleys, for hauling.', 3.4],
      [44, 65, 'Thin pitons', 'For narrow cracks. Yvon Chouinard made most of the pitons by hand.', 3.4],
      [65, 76, 'Bongs', 'Folded metal for wide cracks, up to 4 inches.', 3.4],
      [84, 72, 'Carabiners', 'Snap links that join the rope to the pitons.', 3.4],
    ],
    link: note('one_cup_of_tea'),
  },
  {
    show: ['pics', 'cl_tf_pratt'],
    when: 'September 1960',
    tab: 'Day 3',
    t: 'At home on any wall',
    p: 'Chuck Pratt starts a new day on El Cap Tower, a ledge on the Nose, after the second night out. Robbins called Pratt “the best climber of our generation.” The dark rock behind belongs to the North America Wall. Four years later Pratt, Robbins and Frost would climb that one too.',
    spots: [[60, 83, 'Water', 'The four climbers carried 60 quarts of it up the wall, with chocolate, salami and cheese.', 2.6]],
    link: note('at_home_on_any_wall'),
  },
  {
    show: ['pics', 'cl_tf_diamond'],
    when: 'September 1960',
    tab: 'Day 6',
    t: 'Inside a cut diamond',
    p: 'Frost looks straight down at Chuck Pratt and Royal Robbins on the ledge called Camp VI, with about 500 feet still to climb. Frost wrote later that this place stayed with him for good. The title comes from Steve Roper, who compared climbing here to “living inside a cut diamond.”',
    spots: [
      [26, 65, 'Pratt and Robbins', 'Two people and a heap of rope share the ledge.', 3],
      [72, 24, 'Treetops', 'The forest at the foot of El Capitan, about 2,400 feet down.', 2.2],
    ],
    link: note('inside_a_cut_diamond'),
  },
  {
    show: ['pics', 'cl_tf_profile'],
    when: 'September 14, 1960',
    tab: 'After',
    t: 'The day after',
    p: 'Robbins, Pratt, Joe Fitschen and Frost had reached the top the day before. Seven days without coming down: nobody had climbed El Capitan like that. Then Frost photographed the edge they had followed.',
    spots: [[47, 28, 'The Nose', 'The bright line is the edge between the two great faces, with the sun on it.', 2.2]],
    link: note('el_cap_profile'),
  },
  {
    show: ['pics', 'cl_tf_ventures'],
    when: 'September 1961',
    tab: 'Salathé',
    t: 'Robbins ventures up',
    p: 'A year later Robbins, Pratt and Frost went for the wide southwest face, which nobody had climbed. It was named the Salathé Wall, for the blacksmith John Salathé. Here there is no crack for a piton, and Robbins trusts the friction of rubber on rock. The 13 bolts of the whole climb went into this stretch.',
    spots: [[37, 76, 'Royal Robbins', 'A dot on the rock, with most of El Capitan still above.', 3.2]],
    link: note('robbins_ventures_up'),
  },
  {
    show: ['pics', 'cl_tf_coolaid'],
    when: 'September 1961',
    tab: 'Pitch 3',
    t: 'Cool aid',
    p: 'This is aid climbing. Where the rock gives no holds, a climber hammers in a piton, hangs slings from it and stands in them. Robbins does it in shorts and sunglasses.',
    spots: [
      [48, 70, 'Slings to stand in', 'The foot rests in a loop that hangs from a piton.', 2.6],
      [62, 49, 'The rack', 'Pitons and carabiners, carried on slings over the shoulder.', 2.8],
      [67, 74, 'The rope', 'It runs down to the partner who holds it.', 2.4],
    ],
    more: ['The three ways to climb', 'climbing.5'],
    link: note('cool_aid'),
  },
  {
    show: ['pics', 'cl_tf_bivouac'],
    when: 'September 1961',
    tab: 'A night',
    t: 'Find the sleeper',
    p: 'A night out on a wall is called a bivouac. This is Hollow Flake Ledge on the Salathé Wall, seen from above. Somewhere in this heap of broken rock lies Chuck Pratt.',
    spots: [[56, 44, 'Chuck Pratt', 'Look for the white hat. The long sleeping bag runs down from it, squeezed between the blocks.', 3]],
    link: CLIMB_SOURCES.frostCommons,
  },
  {
    show: ['pics', 'cl_tf_spire'],
    when: 'September 1961',
    tab: 'Halfway',
    t: 'El Cap Spire',
    p: 'About halfway up, a pillar of rock stands away from the wall. Its flat top is about 8 by 16 feet. Robbins rests on it while Frost looks down from above.',
    spots: [
      [67, 50, 'Royal Robbins', 'Lying down, with a boulder to lean on.', 3],
      [38, 58, 'Haul bag and ropes', 'Everything the team needs comes up behind them on a rope.', 3],
      [23, 58, 'The gap', 'A slot about three feet wide separates the pillar from El Capitan.', 2.6],
    ],
    link: note('el_cap_spire'),
  },
  {
    show: ['pics', 'cl_tf_two'],
    when: 'September 1961',
    tab: 'The Spire',
    t: 'The two greatest climbers',
    p: 'The title is Frost’s own. On top of El Cap Spire, Chuck Pratt and Royal Robbins study the half of the wall that is still to come. Across the Valley behind them are the Cathedral Rocks.',
    spots: [
      [10, 71, 'A hammer', 'It hangs at the hip, ready for the next piton.', 3],
      [50, 92, 'The rope', 'Everything on the wall depends on it.', 2.6],
    ],
    link: note('the_two_greatest_climbers'),
  },
  {
    show: ['pics', 'cl_tf_roof'],
    when: 'September 1961',
    tab: 'The Roof',
    t: 'Out under the Roof',
    p: 'Near the top a ceiling of rock sticks out, by one climber’s guess about 12 feet. Frost is the leader, so somebody else has the camera; Frost’s site credits a picture of this same lead to Royal Robbins. From the wall just above, something that is dropped falls about 400 feet before it touches rock.',
    spots: [
      [43, 56, 'Carabiners', 'A bundle of snap links, ready to clip.', 2.8],
      [25, 84, 'A foot in a sling', 'The rock leans out too far to stand on, so the slings hold him up.', 2.6],
    ],
    link: note('headwall_roof'),
  },
  {
    show: ['pics', 'cl_tf_nawall'],
    when: 'October 1963',
    tab: '1963',
    t: 'Find the two climbers',
    p: 'Two people are on this wall to see whether it can be climbed at all. They went 600 feet up and came down again. In the middle of the wall dark diorite makes a rough map of North America, and so it is called the North America Wall.',
    spots: [
      [55, 37, 'Glen Denny', 'Leading the fourth pitch, or rope length.', 3.2],
      [35, 71, 'Royal Robbins', 'Holding the rope for the leader.', 3.2],
    ],
    link: note('on_the_NA_wall'),
  },
  {
    show: ['pics', 'cl_tf_hammock'],
    when: 'June 1964',
    tab: 'June 1964',
    t: 'Happy camper',
    p: 'Frost on the second night of the second climb of the Dihedral Wall, with Royal Robbins just above.',
    q: '“A lightweight duvet and cagoule ensure a sound and comfortable night’s sleep.”',
    by: 'Tom Frost. A duvet is a down jacket, and a cagoule a long rain jacket.',
    spots: [
      [69, 63, 'The bed', 'Frost called it “my European style net hammock.”', 2.6],
      [75, 12, 'What holds it', 'Carabiners and slings at the crack in the wall.', 2.6],
    ],
    link: note('happy_camper'),
  },
  {
    show: ['pics', 'cl_tf_tenement'],
    when: 'October 1964',
    tab: 'Oct 1964',
    t: 'Tenement flat',
    p: 'Night in the Black Cave on the North America Wall, with the ground 1,600 feet straight below. Frost, Robbins and Yvon Chouinard hang one above another, “like laundry between tenement flats,” as Robbins put it. The picture is a composite: Frost made it from two negatives.',
    spots: [
      [64, 38, 'Bare feet', 'Shoes off for the night.', 3],
      [45, 78, 'Find the third climber', 'A face in the shadow, right under the second hammock.', 3.2],
    ],
    link: note('tenement_flat'),
  },
  {
    show: ['pics', 'cl_tf_team'],
    when: 'October 1964',
    tab: 'On top',
    t: 'Happy as pagans',
    p: 'From left: Tom Frost, Royal Robbins, Chuck Pratt and Yvon Chouinard on top of El Capitan, after ten days on the North America Wall and a storm that turned to snow. Steve Roper called it the most difficult rock climb done anywhere until then.',
    q: '“Six hours later we had overcome the last problems and shook hands on top, happy as pagans.”',
    by: 'Royal Robbins, American Alpine Journal, 1965',
    spots: [
      [50, 43, 'The four climbers', 'Chouinard, with the rope, later started the company Patagonia.', 2.4],
      [86, 74, 'Half Dome', 'With October snow on it.', 2.8],
    ],
    link: CLIMB_SOURCES.naWall,
  },
  {
    show: ['pics', 'cl_tf_narrows'],
    when: '1996',
    t: 'Back with his son',
    p: 'Years later Frost came back and climbed the old routes again, now with his son Ryan. This is Ryan in the Narrows, a slot on the north face of Sentinel Rock. In those years Frost also led the fight to save Camp 4 from new buildings. In 2003 it joined the National Register of Historic Places.',
    link: CLIMB_SOURCES.frostLife,
  },
  {
    show: ['pics', 'cl_tf_halfdome'],
    when: 'Today',
    t: 'Free for everyone',
    p: 'Half Dome under storm clouds, from the slope of Quarter Dome, in 1977. Frost died in 2018. These photographs are on Wikimedia Commons, under licenses that let anyone use them with the photographer’s name beside them. That is why they can be in this handbook.',
    link: CLIMB_SOURCES.frostCollection,
  },
];

export function frost() {
  lend();
  A.room(450); // most of these pictures are upright
  return album(FROST, {
    next: 'Next',
    note: 'Photographs by Tom Frost, under Creative Commons licenses. “Original” leads to the full picture.',
  });
}
