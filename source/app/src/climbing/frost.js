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
    p: 'Tom Frost was an engineer, a leading Yosemite climber of the 1960s, and the teammate who carried a camera. The day before the team began climbing the Nose in September 1960, a climber who had ascended with Warren Harding lent him a Leica. Frost exposed about one roll of black-and-white film a day for seven days.',
    q: '“We never set up for a photo.”',
    by: 'Tom Frost, in Photographer’s Forum, 2018',
    link: CLIMB_SOURCES.frostForum,
  },
  {
    show: ['pics', 'cl_tf_rurp'],
    when: 'April 1960',
    tab: 'April 1960',
    t: 'Steel the size of a stamp',
    p: 'Some granite seams are too thin for ordinary pitons. To climb them, Frost and Yvon Chouinard snapped hacksaw blades and ground them down to postage-stamp size. Chouinard called the invention the Realized Ultimate Reality Piton, or RURP. On April 2, 1960, on Kat Pinnacle in Yosemite, the first one held.',
    link: CLIMB_SOURCES.rurp,
  },
  {
    show: ['pics', 'cl_tf_tea'],
    when: 'September 1960',
    tab: 'The Nose',
    t: 'One cup of tea',
    p: 'Royal Robbins sits at a Camp 4 table beside the hardware for the second ascent of the Nose. This time, the team would climb in a single continuous push without leaving fixed ropes behind. They drove and removed many of these pitons about 30 times each and left none in the granite.',
    spots: [
      [70, 46, 'Hammers and pulleys', 'Four hammers for four climbers, alongside two round pulleys for hauling gear.', 3.4],
      [44, 65, 'Thin pitons', 'Crafted for narrow cracks; Yvon Chouinard hand-forged most of them.', 3.4],
      [65, 76, 'Bongs', 'Folded steel pitons built for wide cracks up to 4 inches across.', 3.4],
      [84, 72, 'Carabiners', 'Spring-gated metal links connecting the climbing rope to each piton.', 3.4],
    ],
    link: note('one_cup_of_tea'),
  },
  {
    show: ['pics', 'cl_tf_pratt'],
    when: 'September 1960',
    tab: 'Day 3',
    t: 'At home on any wall',
    p: 'Chuck Pratt greets a new morning on El Cap Tower, a ledge on the Nose, after the team’s second night out. Robbins called Pratt “the best climber of our generation.” Behind him rises the dark granite of the North America Wall, which Pratt, Robbins, and Frost would climb four years later.',
    spots: [[60, 83, 'Water', 'The four climbers hauled 60 quarts of water up the wall, along with chocolate, salami, and cheese.', 2.6]],
    link: note('at_home_on_any_wall'),
  },
  {
    show: ['pics', 'cl_tf_diamond'],
    when: 'September 1960',
    tab: 'Day 6',
    t: 'Inside a cut diamond',
    p: 'Frost looks straight down at Chuck Pratt and Royal Robbins on Camp VI ledge, with about 500 feet still to climb. Frost later wrote that this place stayed with him for life. The title comes from Steve Roper, who compared climbing here to “living inside a cut diamond.”',
    spots: [
      [26, 65, 'Pratt and Robbins', 'Two climbers and a tangle of rope share the narrow ledge.', 3],
      [72, 24, 'Treetops', 'The forest floor at the foot of El Capitan lies about 2,400 feet straight below.', 2.2],
    ],
    link: note('inside_a_cut_diamond'),
  },
  {
    show: ['pics', 'cl_tf_profile'],
    when: 'September 14, 1960',
    tab: 'After',
    t: 'The day after',
    p: 'Robbins, Pratt, Joe Fitschen, and Frost had reached the summit the day before. Seven continuous days without descending: no one had ever climbed El Capitan in that style. The next day, Frost photographed the sunlit prow they had followed.',
    spots: [[47, 28, 'The Nose', 'The sunlit prow dividing El Capitan’s two main faces.', 2.2]],
    link: note('el_cap_profile'),
  },
  {
    show: ['pics', 'cl_tf_ventures'],
    when: 'September 1961',
    tab: 'Salathé',
    t: 'Robbins ventures up',
    p: 'A year later, Robbins, Pratt, and Frost tackled El Capitan’s unclimbed southwest face, naming the route the Salathé Wall for blacksmith John Salathé. Where no crack accepts a piton, Robbins relies on rubber friction against granite. All 13 bolts placed on the entire climb went into this blank section.',
    spots: [[37, 76, 'Royal Robbins', 'A tiny figure on the granite, with most of El Capitan still overhead.', 3.2]],
    link: note('robbins_ventures_up'),
  },
  {
    show: ['pics', 'cl_tf_coolaid'],
    when: 'September 1961',
    tab: 'Pitch 3',
    t: 'Cool aid',
    p: 'This is aid climbing. Where natural handholds disappear, a climber drives a piton, clips nylon slings to it, and steps upward in the loops. Robbins works the pitch in shorts and sunglasses.',
    spots: [
      [48, 70, 'Slings to stand in', 'His foot rests in a webbing loop suspended from a piton.', 2.6],
      [62, 49, 'The rack', 'Pitons and carabiners slung across his shoulder for quick reach.', 2.8],
      [67, 74, 'The rope', 'The climbing rope runs down to the belayer below.', 2.4],
    ],
    more: ['Compare the styles of climbing', 'climbing.2'],
    link: note('cool_aid'),
  },
  {
    show: ['pics', 'cl_tf_bivouac'],
    when: 'September 1961',
    tab: 'A night',
    t: 'Find the sleeper',
    p: 'Climbers call an overnight camp on a vertical wall a bivouac. Looking down onto Hollow Flake Ledge on the Salathé Wall, Chuck Pratt is tucked somewhere among these fractured blocks.',
    spots: [[56, 44, 'Chuck Pratt', 'Spot the white hat; his sleeping bag stretches downward from it, wedged between granite blocks.', 3]],
    link: CLIMB_SOURCES.frostCommons,
  },
  {
    show: ['pics', 'cl_tf_spire'],
    when: 'September 1961',
    tab: 'Halfway',
    t: 'El Cap Spire',
    p: 'Roughly halfway up the wall, a freestanding granite pillar rises with a flat summit about 8 by 16 feet across. Robbins rests on top while Frost photographs from above.',
    spots: [
      [67, 50, 'Royal Robbins', 'Stretched out to rest, leaning against a boulder.', 3],
      [38, 58, 'Haul bag and ropes', 'Water, food, and extra gear travel behind the team on a haul line.', 3],
      [23, 58, 'The gap', 'A chasm about three feet wide separates the pillar from El Capitan.', 2.6],
    ],
    link: note('el_cap_spire'),
  },
  {
    show: ['pics', 'cl_tf_two'],
    when: 'September 1961',
    tab: 'The Spire',
    t: 'The two greatest climbers',
    p: 'Frost chose this title himself. Atop El Cap Spire, Chuck Pratt and Royal Robbins study the upper half of the wall still ahead, with Cathedral Rocks rising across Yosemite Valley behind them.',
    spots: [
      [10, 71, 'A hammer', 'Holstered at the hip, ready to drive the next piton.', 3],
      [50, 92, 'The rope', 'The team’s lifeline on the vertical wall.', 2.6],
    ],
    link: note('the_two_greatest_climbers'),
  },
  {
    show: ['pics', 'cl_tf_roof'],
    when: 'September 1961',
    tab: 'The Roof',
    t: 'Out under the Roof',
    p: 'Near the summit, a granite ceiling juts outward roughly 12 feet by one climber’s estimate. Because Frost was leading, a teammate operated the camera; Frost’s website credits a photograph of this same lead to Royal Robbins. From the overhanging wall just above, a dropped object plunges about 400 feet before striking rock.',
    spots: [
      [43, 56, 'Carabiners', 'A cluster of snap links racked and ready to clip.', 2.8],
      [25, 84, 'A foot in a sling', 'The overhanging rock offers no foothold, so nylon slings support his weight.', 2.6],
    ],
    link: note('headwall_roof'),
  },
  {
    show: ['pics', 'cl_tf_nawall'],
    when: 'October 1963',
    tab: '1963',
    t: 'Find the two climbers',
    p: 'Two climbers probe the wall to test whether it can be climbed at all, ascending 600 feet before rappelling down. Across the center of the face, dark diorite traces a rough outline of North America, giving the North America Wall its name.',
    spots: [
      [55, 37, 'Glen Denny', 'Leading the fourth pitch, or rope length.', 3.2],
      [35, 71, 'Royal Robbins', 'Belaying the leader from below.', 3.2],
    ],
    link: note('on_the_NA_wall'),
  },
  {
    show: ['pics', 'cl_tf_hammock'],
    when: 'June 1964',
    tab: 'June 1964',
    t: 'Happy camper',
    p: 'Frost settles in for the second night of the second ascent of the Dihedral Wall, with Royal Robbins bivouacked just above him.',
    q: '“A lightweight duvet and cagoule ensure a sound and comfortable night’s sleep.”',
    by: 'Tom Frost. A duvet is a down jacket, and a cagoule is a long rain parka.',
    spots: [
      [69, 63, 'The bed', 'Frost called it “my European style net hammock.”', 2.6],
      [75, 12, 'What holds it', 'Carabiners and slings anchored into a vertical crack.', 2.6],
    ],
    link: note('happy_camper'),
  },
  {
    show: ['pics', 'cl_tf_tenement'],
    when: 'October 1964',
    tab: 'Oct 1964',
    t: 'Tenement flat',
    p: 'Night falls in the Black Cave on the North America Wall, 1,600 feet straight above the valley floor. Frost, Robbins, and Yvon Chouinard hang stacked in hammocks, “like laundry between tenement flats,” as Robbins wrote. Frost created this image as a composite from two negatives.',
    spots: [
      [64, 38, 'Bare feet', 'Climbing shoes off for the night.', 3],
      [45, 78, 'Find the third climber', 'A face emerges in shadow directly beneath the second hammock.', 3.2],
    ],
    link: note('tenement_flat'),
  },
  {
    show: ['pics', 'cl_tf_team'],
    when: 'October 1964',
    tab: 'On top',
    t: 'Happy as pagans',
    p: 'From left: Tom Frost, Royal Robbins, Chuck Pratt, and Yvon Chouinard stand atop El Capitan after ten days on the North America Wall and a storm that turned to snow. Steve Roper called it the most difficult rock climb accomplished anywhere up to that time.',
    q: '“Six hours later we had overcome the last problems and shook hands on top, happy as pagans.”',
    by: 'Royal Robbins, American Alpine Journal, 1965',
    spots: [
      [50, 43, 'The four climbers', 'Chouinard, holding the rope, later founded the outdoor company Patagonia.', 2.4],
      [86, 74, 'Half Dome', 'Dusted with October snow across Yosemite Valley.', 2.8],
    ],
    link: CLIMB_SOURCES.naWall,
  },
  {
    show: ['pics', 'cl_tf_narrows'],
    when: '1996',
    t: 'Back with his son',
    p: 'Decades later, Frost returned to climb Yosemite’s classic routes with his son Ryan, shown here in the Narrows on the north face of Sentinel Rock. During those years, Frost also helped lead the effort to protect Camp 4 from development, culminating in its 2003 listing on the National Register of Historic Places.',
    link: CLIMB_SOURCES.frostLife,
  },
  {
    show: ['pics', 'cl_tf_halfdome'],
    when: 'Today',
    t: 'Free for everyone',
    p: 'Half Dome gathers storm clouds in 1977, viewed from the slope of Quarter Dome. Frost died in 2018. These photographs live on Wikimedia Commons under Creative Commons licenses that allow anyone to share them with attribution, making their inclusion in this handbook possible.',
    link: CLIMB_SOURCES.frostCollection,
  },
];

// opens the photographs at one of them
let first = 0;
export function openPhoto(id) {
  first = Math.max(0, FROST.findIndex(q => q.show[1] === id));
  A.go('climbing.3');
}
export function frost() {
  const start = first;
  first = 0;
  lend();
  A.room(450); // most of these pictures are upright
  return album(FROST, {
    start,
    next: 'Next',
    note: 'Photographs by Tom Frost under Creative Commons licenses. Select “Original” to view the full-resolution file.',
  });
}
