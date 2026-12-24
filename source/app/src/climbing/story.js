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
      p: 'In 1865, a California geological survey report called Half Dome “perfectly inaccessible.” Four years later, its director, Josiah Whitney, wrote in a guidebook that it had never been, and never would be, trodden by human foot.',
      link: link('anderson'),
    },
    {
      show: ['hist', 's_cathedral'],
      when: '1869',
      t: 'Before climbing gear',
      p: 'During his summer tending sheep in the high country, John Muir climbed Cathedral Peak alone and sketched this view of it. Without ropes or metal hardware, early climbers ascended only as high as hands and feet could carry them.',
      link: link('climbhist'),
    },
    {
      show: shot(['cl_anderson'], ['num', '1875', 'First recorded ascent of Half Dome']),
      when: 'October 12, 1875',
      tab: '1875',
      t: 'George Anderson drills to the top',
      p: 'George Anderson, a Scottish blacksmith and trail builder, hand-drilled holes up Half Dome’s smooth east shoulder, set forged iron bolts, and stood on each bolt to drill the next. From the summit he waved a flag, and others soon climbed a rope fixed to his bolts.',
      spots: [
        [26, 21, 'George Anderson', 'Photographed a few years later on the tip of the brow. The book that published this view called it “a precipice of 5,000 feet.”', 3],
      ],
      link: link('anderson'),
    },
    {
      show: shot(['cl_dutcher'], ['hist', 'r_clark']),
      when: 'October 1875',
      tab: 'Oct 1875',
      t: 'Sally Dutcher follows',
      p: 'Sally Dutcher, who worked for photographer Carleton Watkins, climbed Half Dome later that month alongside Anderson and Yosemite Grant guardian Galen Clark. Dutcher became the first woman known to reach the summit.',
      link: link('adventurers'),
    },
    {
      show: ['hist', 'p_cables'],
      when: '1919',
      t: 'Cables on Half Dome',
      p: 'The Sierra Club installed a cable route along Anderson’s historic line. Today, park crews raise the cables each May and lower them in October, and hikers must carry a permit to ascend.',
      link: link('halfdome'),
    },
    {
      show: shot(['cl_pitons34'], ['num', '1934', 'Ropes arrive: Higher Cathedral Spire']),
      when: '1931 to 1934',
      tab: '1934',
      t: 'Ropes and pitons',
      p: 'In 1931, Harvard professor Robert Underhill introduced European rope techniques in the Sierra Club Bulletin. Three years later, Jules Eichorn, Bestor Robinson, and Dick Leonard used ropes and pitons to climb Higher Cathedral Spire, Yosemite Valley’s first major technical ascent. The pitons and carabiner shown here went up with them.',
      link: link('eichorn'),
    },
    {
      show: shot(['cl_tf_salathe'], ['num', '1947', 'Forged steel pitons on Lost Arrow Chimney']),
      when: 'September 1947',
      tab: '1947',
      t: 'A blacksmith forges tougher pitons',
      p: 'Swiss-born blacksmith John Salathé forged pitons from tough alloy steel, similar to car axles, that could be hammered in and removed repeatedly. With Anton Nelson, Salathé climbed Lost Arrow Chimney from the ground up in five days. Shown here on the left in Camp 4 in 1964 with Yvon Chouinard, who taught himself to forge pitons.',
      link: link('salathe'),
    },
    {
      show: shot(['cl_tf_robbins'], ['num', '5 days', 'on the northwest face of Half Dome']),
      when: 'June 1957',
      tab: '1957',
      t: 'Robbins climbs the face of Half Dome',
      p: 'Royal Robbins, Jerry Gallwas, and Mike Sherrick spent five days climbing Half Dome’s sheer northwest face using hard-steel pitons crafted by Gallwas. Warren Harding, who had hoped to climb it first, hiked up the back side to congratulate them on top.',
      link: link('nwface'),
    },
    {
      show: shot(['cl_tf_elcap'], ['hist', 'w_capitan']),
      when: 'July 1957 to November 1958',
      tab: '1958',
      t: 'Harding climbs the Nose',
      p: 'Harding’s team fixed ropes and established wall camps as if besieging a Himalayan peak. Worried about roadside traffic jams of onlookers, rangers asked them to stay off the wall during summer. After 45 days of climbing over 18 months, Harding drilled through the final night and topped out at 6 am on November 12, 1958.',
      spots: [
        [34, 44, 'The Nose', 'The prow where sunlight meets shadow. The route climbs it for about 2,900 feet.', 2.6],
        [21, 36, 'The Salathé Wall', 'The sunlit face. Robbins, Chuck Pratt, and Tom Frost climbed it in 1961.', 2.6],
        [50, 40, 'The North America Wall', 'In shadow here. A team of four completed its first ascent in 1964.', 2.6],
      ],
      link: link('harding59'),
      more: ['Walk up the route', 'climbing.4'],
    },
    {
      show: shot(['cl_tf_team'], ['num', '1960s', 'The golden age']),
      when: '1960 to 1964',
      tab: '1960s',
      t: 'The golden age',
      p: 'In 1960, Royal Robbins, Joe Fitschen, Chuck Pratt, and Tom Frost completed the second ascent of the Nose in a single weeklong push. Iconic new routes followed, including the Salathé Wall in 1961 and the North America Wall in 1964. Here Frost, Robbins, Pratt, and Yvon Chouinard, from left, stand on the summit after climbing the North America Wall. Frost’s black-and-white photographs remain among the finest records of that era.',
      link: link('naWall'),
      more: ['See Tom Frost’s photographs', 'climbing.3'],
    },
    {
      show: [
        'sides',
        [
          'Warren Harding',
          '#c2700f',
          [
            'Used fixed ropes and wall camps on the Nose',
            'Drilled bolts wherever natural cracks ran out',
            'Called Robbins the “Carrie Nation” of climbing',
          ],
        ],
        [
          'Royal Robbins',
          '#2f7fc1',
          [
            'Argued that how you climb matters as much as reaching the top',
            'Championed “clean” climbing without pitons',
            'Chopped Harding’s bolts on two pitches, then stopped',
          ],
        ],
      ],
      when: '1970 to 1971',
      tab: '1970',
      t: 'Harding and Robbins clash over style',
      p: 'In late 1970, Harding and Dean Caldwell spent 27 nights establishing the Wall of Early Morning Light, placing numerous bolts and turning away park rescuers who rappelled to them. Early in 1971, Robbins and Don Lauria repeated the route while chopping bolts behind them, but stopped after two pitches out of respect for the climb’s difficulty and quality.',
      link: link('hardingw'),
    },
    {
      show: shot(['cl_tf_chouinard'], ['num', '1972', 'Climb, and leave no scar']),
      when: '1967 to 1972',
      tab: '1972',
      t: '“Clean” climbing',
      p: 'Repeatedly hammering pitons in and out was scarring Yosemite’s cracks. Robbins brought removable metal nuts back from Britain and used them exclusively to climb the Nutcracker in 1967. In 1972, the Chouinard Equipment catalog, featuring essays by Yvon Chouinard, Tom Frost, and Doug Robinson, urged climbers to leave hammers behind. Robinson’s manifesto was titled “The Whole Natural Art of Protection.” Here Yvon Chouinard wears the new gear.',
      spots: [
        [54, 54, 'Hexes', 'Six-sided tubes that jam securely in a crack without a hammer.', 2.6],
        [63, 81, 'Stoppers', 'Small metal wedges on wires, designed for thin cracks.', 2.6],
      ],
      link: link('cleanw'),
      more: ['See how the gear works', 'climbing.5'],
    },
    {
      show: ['num', '1973', 'First all-women team on El Capitan'],
      when: '1967 and 1973',
      tab: '1973',
      t: 'Women on the big walls',
      p: 'Liz Robbins became the first woman to climb the northwest face of Half Dome in 1967. Six years later, two women completed the first all-female ascent of El Capitan; one of them was Sibylle Hechtel.',
      link: link('adventurers'),
    },
    {
      show: hill || words,
      when: 'September 1993',
      tab: '1993',
      t: 'Lynn Hill frees the Nose',
      p: 'Having spent summers camping in Camp 4, Lynn Hill became one of the world’s premier climbers. Partnered with Brooke Sandahl, Hill climbed the entire Nose using only hands and feet to advance, a feat no one had ever achieved. One year later, Hill repeated the free ascent in about 23 hours.',
      ...(hill
        ? {
            q: '“It goes, boys!”',
            by: 'Attributed to Lynn Hill. It appeared in a shoe advertisement dated September 1993; exactly where it was first spoken remains uncertain.',
          }
        : {
            rows: [
              [
                'The line',
                'It appeared in a shoe advertisement dated September 1993; exactly where it was first spoken remains uncertain.',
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
      p: 'Tommy Caldwell and Kevin Jorgeson free-climbed the glassy southeast face of El Capitan, living on portaledges for 19 days. Climbers hailed it as the longest and hardest free climb in the world.',
      spots: [
        [52, 42, 'The Dawn Wall', 'The pale, smooth granite face, also known as the Wall of Early Morning Light.', 2.2],
        [79, 36, 'A map of North America', 'Dark diorite contrasting with lighter granite, giving the North America Wall its name.', 2.2],
      ],
      link: link('dawn15'),
    },
    {
      show: shot(['cl_honnold'], ['num', '3 h 56 min', 'alone, without a rope']),
      when: 'June 3, 2017',
      tab: '2017',
      t: 'Honnold climbs solo without a rope',
      p: 'Alex Honnold climbed Freerider, an approximately 2,900-foot route, with no rope from 5:32 to 9:28 am. He had trained for more than a year and rehearsed the route on a rope beforehand. Any slip would have been fatal. The documentary film Free Solo won an Academy Award.',
      link: link('natgeo'),
    },
    {
      show: ['num', '1:58:07', 'fastest ascent of the Nose'],
      when: 'June 6, 2018',
      tab: '2018',
      t: 'Under two hours',
      p: 'Honnold and Tommy Caldwell sped up the Nose in 1 hour, 58 minutes, and 7 seconds, their third speed record in eight days.',
      link: link('honnoldw'),
      more: ['See how the times fell', 'climbing.7'],
    },
    {
      show: shot(['cl_count'], ['num', 'Look', 'Follow the cracks and find the climbers']),
      when: 'From the Yosemite Valley floor',
      tab: 'Find them',
      t: 'Find the climbers',
      p: 'Through a telephoto lens, at least five climbers appear on El Capitan’s face. To spot people on a big wall, trace the long vertical cracks and watch for bright helmets, haul bags hanging below, and tiny figures that shift between glances.',
      spots: [
        [75, 9, 'At the top right', 'Wearing orange on a crack as thin as a pencil line from the valley floor.', 3.4],
        [79, 20, 'Just below', 'The second climber on the team, with a dark haul bag hanging underneath.', 3.4],
        [41, 63, 'In the long crack', 'A white helmet catching the light along the edge of shadow.', 3.4],
        [29, 91, 'On the ledge', 'Two more climbers resting at the foot of the same crack.', 3.4],
      ],
      link: link('stewardship'),
    },
    {
      show: shot(['cl_camp4'], ['num', '2003', 'Camp 4 joins the National Register']),
      when: 'Today',
      t: 'A community on the granite',
      p: 'Camp 4, the walk-in campground home to generations of climbers, was officially named Sunnyside from about 1970 to 1999. After Tom Frost and fellow advocates opposed development plans beside it, Camp 4 joined the National Register of Historic Places in 2003. Climbing rangers greet visitors and answer questions at El Capitan Bridge on many afternoons in season.',
      link: link('camp4'),
    },
  ];
}

export function climbStory() {
  lend();
  A.room(450); // many of these pictures are upright
  return album(cards(), {
    next: 'Next',
    note: 'From early scrambles to modern big-wall climbs. Each card links to its source.',
  });
}
