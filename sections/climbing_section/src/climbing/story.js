// The history of climbing as a story in pictures (the viewer is history/album.js).
// Every statement here is backed by a source listed on the page. People who died in accidents are not named.
import { album } from '../history/album.js';
import { A } from '../tool.js';
import { lend, shot } from './common.js';
import { CLIMB_SOURCES, OLD } from './sources.js';

const ALL = { ...OLD, ...CLIMB_SOURCES },
  link = key => ALL[key];

export function cards() {
  const hill = shot(['cl_hill'], null),
    words = ['words', '“It goes, boys!”', 'Attributed to Lynn Hill after the first free ascent of the Nose, 1993'];
  return [
    {
      show: ['hist', 'w_halfdome'],
      when: '1865',
      t: '“Perfectly inaccessible”',
      p: 'In 1865 a report of the state geological survey called Half Dome “perfectly inaccessible.” Four years later its chief, Josiah Whitney, wrote in a guide-book that it never had been, and never would be, trodden by human foot.',
      link: link('anderson'),
    },
    {
      show: ['hist', 's_cathedral'],
      when: '1869',
      t: 'Before there was gear',
      p: 'John Muir spent that summer with a flock of sheep in the high country and climbed Cathedral Peak alone. This is Muir’s own drawing of it. Nobody had ropes or hardware: people went as high as hands and feet could take them.',
      link: link('climbhist'),
    },
    {
      show: shot(['cl_anderson'], ['num', '1875', 'The first people on top of Half Dome']),
      when: 'October 12, 1875',
      tab: '1875',
      t: 'George Anderson drills to the top',
      p: 'Anderson, a Scottish blacksmith and trail builder, drilled holes up the bare east side of Half Dome, set iron bolts he had made, and stood on each one to drill the next. Then he waved a flag from the top. Others soon followed him up a rope fixed to the bolts.',
      spots: [
        [26, 21, 'George Anderson', 'A few years later, on the tip of the brow. The book that printed this picture called it “a precipice of 5,000 feet.”', 3],
      ],
      link: link('anderson'),
    },
    {
      show: shot(['cl_dutcher'], ['hist', 'r_clark']),
      when: 'October 1875',
      tab: 'Oct 1875',
      t: 'Sally Dutcher follows',
      p: 'Sally Dutcher, who worked for the photographer Carleton Watkins, climbed Half Dome the same month with Anderson and Galen Clark, the guardian of the Yosemite Grant. Dutcher was the first woman known to reach the top.',
      link: link('adventurers'),
    },
    {
      show: ['hist', 'p_cables'],
      when: '1919',
      t: 'Cables on Half Dome',
      p: 'The Sierra Club put up a cable stairway on Anderson’s line. Today rangers raise the cables in May and take them down in October, and hikers need a permit to go up them.',
      link: link('halfdome'),
    },
    {
      show: shot(['cl_pitons34'], ['num', '1934', 'Ropes arrive: Higher Cathedral Spire']),
      when: '1931 to 1934',
      tab: '1934',
      t: 'Ropes and pitons',
      p: 'In 1931 Robert Underhill, a climber who taught at Harvard, wrote about rope technique in the Sierra Club Bulletin. Three years later Jules Eichorn, Bestor Robinson and Dick Leonard used ropes and pitons to climb Higher Cathedral Spire, the first big technical climb in the Valley. The pitons and the carabiner in this picture went up with them.',
      link: link('eichorn'),
    },
    {
      show: shot(['cl_tf_salathe'], ['num', '1947', 'Forged steel pitons on Lost Arrow Chimney']),
      when: 'September 1947',
      tab: '1947',
      t: 'A blacksmith makes better pitons',
      p: 'John Salathé, born in Switzerland, forged pitons from tough alloy steel, like the steel of car axles, that could be hammered in and out again and again. With Anton Nelson, Salathé climbed Lost Arrow Chimney from the ground up in five days. Here he is on the left, in Camp 4 in 1964, with Yvon Chouinard, who taught himself to forge pitons.',
      link: link('salathe'),
    },
    {
      show: shot(['cl_tf_robbins'], ['num', '5 days', 'on the northwest face of Half Dome']),
      when: 'June 1957',
      tab: '1957',
      t: 'Robbins climbs the face of Half Dome',
      p: 'Royal Robbins, Jerry Gallwas and Mike Sherrick spent five days on the sheer northwest face, using new hard-steel pitons that Gallwas had made. Warren Harding, who had hoped to do it first, hiked up the back and met them at the top to congratulate them.',
      link: link('nwface'),
    },
    {
      show: shot(['cl_tf_elcap'], ['hist', 'w_capitan']),
      when: 'July 1957 to November 1958',
      tab: '1958',
      t: 'Harding climbs the Nose',
      p: 'Harding’s team fixed ropes and set up camps, as on a Himalayan mountain. Rangers, worried by traffic jams of onlookers, kept them off the wall each summer. After 45 days of climbing spread over 18 months, Harding drilled through the night and reached the top at 6 in the morning on November 12, 1958.',
      spots: [
        [34, 44, 'The Nose', 'The edge where sunlight meets shadow. The route follows it for about 2,900 feet.', 2.6],
        [21, 36, 'The Salathé Wall', 'The sunlit face. Robbins, Chuck Pratt and Tom Frost climbed it in 1961.', 2.6],
        [50, 40, 'The North America Wall', 'In the shade here. A team of four climbed it in 1964.', 2.6],
      ],
      link: link('harding59'),
      more: ['Walk up the route', 'climbing.3'],
    },
    {
      show: shot(['cl_tf_team'], ['num', '1960s', 'The golden age']),
      when: '1960 to 1964',
      tab: '1960s',
      t: 'The golden age',
      p: 'In 1960 Royal Robbins, Joe Fitschen, Chuck Pratt and Tom Frost climbed the Nose again, in about a week, in one push. New walls followed, among them the Salathé Wall in 1961 and the North America Wall in 1964. Here Frost, Robbins, Pratt and Yvon Chouinard, from left, stand on top after the North America Wall. Frost’s black-and-white photographs are among the best records of those years.',
      link: link('naWall'),
      more: ['See Tom Frost’s photographs', 'climbing.2'],
    },
    {
      show: [
        'sides',
        [
          'Warren Harding',
          '#c2700f',
          [
            'Fixed ropes and camps on the Nose',
            'Drilled bolts where the rock gave nothing else',
            'Called Robbins the “Carrie Nation” of climbing',
          ],
        ],
        [
          'Royal Robbins',
          '#2f7fc1',
          [
            'Cared how a wall was climbed, not only that it was',
            'Championed “clean” climbing without pitons',
            'Chopped Harding’s bolts, then stopped',
          ],
        ],
      ],
      when: '1970 to 1971',
      tab: '1970',
      t: 'Harding and Robbins disagree',
      p: 'In late 1970 Harding and Dean Caldwell spent 27 nights on a new line, the Wall of Early Morning Light, drilling many bolts. When rescuers came down on ropes, they sent them away. Early in 1971 Robbins and Don Lauria climbed it again, cutting off the bolts behind them. After two pitches they stopped: the climbing was harder and better than they had thought.',
      link: link('hardingw'),
    },
    {
      show: shot(['cl_tf_chouinard'], ['num', '1972', 'Climb, and leave no scar']),
      when: '1967 to 1972',
      tab: '1972',
      t: '“Clean” climbing',
      p: 'Hammering pitons in and out had scarred the cracks. Robbins brought the idea of metal nuts home from Britain and climbed the Nutcracker with them alone in 1967. In 1972 the catalog of Chouinard Equipment asked climbers to give up the hammer. Doug Robinson’s essay in it was called “The Whole Natural Art of Protection.” Here Yvon Chouinard wears the new gear.',
      spots: [
        [54, 54, 'Hexes', 'Six-sided tubes that jam in a crack without a hammer.', 2.6],
        [63, 81, 'Stoppers', 'Small wedges on wires, for thin cracks.', 2.6],
      ],
      link: link('cleanw'),
      more: ['See how the gear works', 'climbing.4'],
    },
    {
      show: ['num', '1973', 'The first team of women on El Capitan'],
      when: '1967 and 1973',
      tab: '1973',
      t: 'Women on the big walls',
      p: 'Liz Robbins was the first woman up the northwest face of Half Dome, in 1967. Six years later two women climbed El Capitan as a team for the first time; one of them was Sibylle Hechtel.',
      link: link('adventurers'),
    },
    {
      show: hill || words,
      when: 'September 1993',
      tab: '1993',
      t: 'Lynn Hill frees the Nose',
      p: 'Hill had spent summers camping in Camp 4 and become one of the best climbers in the world. With Brooke Sandahl, Hill climbed the whole Nose using only hands and feet to move up, which nobody had ever done. A year later Hill did it again in about 23 hours.',
      ...(hill
        ? {
            q: '“It goes, boys!”',
            by: 'Attributed to Lynn Hill. It ran in a shoe advertisement dated September 1993. Where it was first said is not certain.',
          }
        : {
            rows: [
              [
                'The line',
                'It ran in a shoe advertisement dated September 1993. Where it was first said is not certain.',
              ],
            ],
          }),
      link: link('goes'),
    },
    {
      show: shot(['cl_dawnwall'], ['num', '19 days', 'on the Dawn Wall, 2015']),
      when: 'January 2015',
      tab: '2015',
      t: 'The Dawn Wall goes free',
      p: 'Tommy Caldwell and Kevin Jorgeson free-climbed the very smooth southeast face of El Capitan, living on the wall for 19 days. It was called the longest and hardest free climb in the world.',
      spots: [
        [52, 42, 'The Dawn Wall', 'The pale, smooth face. Its other name is the Wall of Early Morning Light.', 2.2],
        [79, 36, 'A map of North America', 'Dark diorite in lighter granite. It gave the North America Wall its name.', 2.2],
      ],
      link: link('dawn15'),
    },
    {
      show: shot(['cl_honnold'], ['num', '3 h 56 min', 'alone, without a rope']),
      when: 'June 3, 2017',
      tab: '2017',
      t: 'Honnold, alone and without a rope',
      p: 'Alex Honnold climbed Freerider, a route of about 2,900 feet, with no rope, from 5:32 to 9:28 in the morning. He had trained for more than a year and practiced the route on a rope first. A fall would have killed him. The film of it, Free Solo, won an Academy Award.',
      link: link('natgeo'),
    },
    {
      show: ['num', '1:58:07', 'the fastest time on the Nose'],
      when: 'June 6, 2018',
      tab: '2018',
      t: 'Under two hours',
      p: 'Honnold and Tommy Caldwell ran up the Nose in 1 hour, 58 minutes and 7 seconds, the third record they set in eight days.',
      link: link('honnoldw'),
      more: ['See how the times fell', 'climbing.6'],
    },
    {
      show: shot(['cl_count'], ['num', 'Look', 'Follow the cracks and find the climbers']),
      when: 'From the Valley floor',
      tab: 'Find them',
      t: 'Find the climbers',
      p: 'This is El Capitan through a strong lens. There are at least five climbers here. To find people on a wall, follow the long cracks. Look for bright helmets, for bags that hang below people, and for dots that have moved since you last looked.',
      spots: [
        [75, 9, 'At the top right', 'In orange, on a crack as thin as a pencil line from here.', 3.4],
        [79, 20, 'Just below', 'The second of the team. The dark block underneath is the haul bag.', 3.4],
        [41, 63, 'In the long crack', 'A white helmet at the edge of the shadow.', 3.4],
        [29, 91, 'On the ledge', 'Two more, at the foot of the same crack.', 3.4],
      ],
      link: link('stewardship'),
    },
    {
      show: shot(['cl_camp4'], ['num', '2003', 'Camp 4 joins the National Register']),
      when: 'Today',
      t: 'A community on the rock',
      p: 'Camp 4, the walk-in camp where generations of climbers have lived, was officially called Sunnyside from about 1970 to 1999. It has been on the National Register of Historic Places since 2003, after Tom Frost and others fought a plan to build beside it. Climbing rangers answer questions at El Capitan Bridge on many afternoons in season.',
      link: link('camp4'),
    },
  ];
}

export function climbStory() {
  lend();
  A.room(450); // many of these pictures are upright
  return album(cards(), {
    next: 'Next',
    note: 'From the first scrambles to today. The source of each story is linked under it.',
  });
}
