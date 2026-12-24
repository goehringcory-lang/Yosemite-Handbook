// The facts and tips of the climbing page, in the form of facts/human.js. This block takes the place of "climbing" there.
// Some facts keep their first words, because facts/tools.js and trivia_questions.js find them by those words:
// “A report from 1865”, “The first climb took 45 days”, “In 1993 Lynn Hill”, “On June 6, 2018” and
// “One person has climbed El Capitan”.
import { factsOnCards } from '../lives/facts_on_cards.js';
import { CLIMBERS } from './climbers.js';

export const CLIMBING_FACTS = {
  what: 'Yosemite’s towering granite walls have shaped world rock climbing for more than 150 years. Across generations, climbers have moved from drilled iron bolts and hammered pitons to removable nuts, spring-loaded cams, and free ascents powered by hands and feet alone.',
  glance: [
    ['1875', 'George Anderson reaches the summit of Half Dome'],
    ['45 days', 'climbing time for the first ascent of El Capitan, 1958'],
    ['1993', 'Lynn Hill makes the first free ascent of the Nose'],
    ['3 h 56 min', 'Alex Honnold’s ropeless ascent of El Capitan, 2017'],
    ['1:58:07', 'fastest recorded ascent of the Nose, 2018'],
    ['2,900 feet', 'vertical length of the Nose route on El Capitan'],
  ],
  facts: [
    [
      'The granite canvas',
      [
        [
          'Yosemite climbers trace natural cracks up sheer granite walls.',
          'Fractures along rock joints and curved exfoliation sheets hold fingers, feet, and removable climbing protection.',
          'sheeting hut cleanw',
        ],
        [
          'El Capitan has unusually few joints, which helped it resist glacial quarrying.',
          'That massive, unfractured granite solidified about 105 million years ago and still rises roughly 3,000 feet above the valley floor.',
          'elcapw',
        ],
      ],
    ],
    [
      'The styles of climbing',
      [
        [
          'Bouldering, sport climbing, and traditional climbing are all free climbing.',
          'Only hands and feet move the climber up. In aid climbing, the fourth style, gear carries the climber where the rock offers nothing to hold.',
          'cb_freew cb_aidw',
        ],
        [
          'Most climbing in Yosemite is done without fixed bolts.',
          'Leaders set cams and nuts in natural cracks and clip in the rope. The second climber takes the gear out again.',
          'cb_lp cb_tradw',
        ],
        [
          'Yosemite Valley holds about 700 established boulder problems.',
          'Boulderers climb them without a rope, above foam pads. A partner, called a spotter, steers a falling climber onto the pads.',
          'cb_lp cb_boulderw',
        ],
        [
          'Bouldering pads protect ankles but can crush fragile plants.',
          'The National Park Service asks boulderers to follow established trails, to consider an extra spotter in place of a pad where the ground looks fragile, and to clean chalk marks off the rock.',
          'walls',
        ],
        [
          'Climbers may drill bolts in Yosemite only by hand.',
          'Power drills are prohibited, and the National Park Service does not inspect, maintain, or repair the bolts on climbs.',
          'walls',
        ],
        [
          'The Yosemite Decimal System was worked out in Southern California.',
          'Royal Robbins, Don Wilson, and Chuck Wilts developed the scale at Tahquitz Peak in the early 1950s. They meant 5.9 to be the hardest free climb possible. The scale now reaches 5.15.',
          'cb_yds',
        ],
        [
          'On the hardest aid climbs, many pieces in a row hold nothing more than body weight.',
          'At the top of the scale, A5, a single failure means a fall of at least 66 feet (20 meters).',
          'cb_aidw',
        ],
      ],
    ],
    [
      'Half Dome',
      [
        [
          'A report from 1865 called Half Dome “perfectly inaccessible.”',
          'On October 12, 1875, Scottish blacksmith and trail builder George Anderson reached the summit after spending about a week drilling holes and setting iron eyebolts up the smooth east flank, standing on each bolt to drill the next.',
          'halfdome anderson climbing',
        ],
        [
          'Sally Dutcher reached the top of Half Dome that same month, October 1875.',
          'An assistant to photographer Carleton Watkins, Dutcher became the first woman known to stand on the summit.',
          'adventurers women',
        ],
        [
          'Climbers completed the first ascent of Half Dome’s sheer northwest face in June 1957.',
          'Royal Robbins, Jerry Gallwas, and Mike Sherrick spent five days on the wall, where rival climber Warren Harding hiked up the cables route to greet them on the summit.',
          'nwface',
        ],
        [
          'The Half Dome cables were first installed in 1919.',
          'Built originally by the Sierra Club along the final 400 vertical feet, the cable system is erected by park crews each May and taken down each October.',
          'halfdome seasons',
        ],
        [
          'The Half Dome hike spans 14 to 16 miles round trip and climbs 4,800 vertical feet.',
          'Hikers need a permit whenever the cables are up. Nearly all fatal falls on the route have occurred on wet granite.',
          'halfdome',
        ],
      ],
    ],
    [
      'El Capitan',
      [
        [
          'The first climb took 45 days on the wall, spread over about 18 months.',
          'Warren Harding, Wayne Merry, and George Whitmore topped out on the Nose of El Capitan at 6 am on November 12, 1958.',
          'harding59 nose elcap',
        ],
        [
          'El Capitan’s first ascent team placed about 675 pitons and 125 bolts, relying primarily on direct aid.',
          'Crew members even forged wide pitons from old stove legs to fit cracks two to three inches across.',
          'harding59',
        ],
        [
          'The second ascent of El Capitan took about a week in 1960, completed in a single continuous push.',
          'Royal Robbins, Joe Fitschen, Chuck Pratt, and Tom Frost made that ascent; by 1975, three climbers completed the Nose in a single day.',
          'nose',
        ],
        [
          'In 1973, two women completed the first all-female ascent of El Capitan.',
          'Beverly Johnson and Sibylle Hechtel climbed the Triple Direct route from September 25 to October 2.',
          'adventurers cb_hechtel',
        ],
        [
          'In 1993 Lynn Hill climbed the Nose free, using only hands and feet on the rock to ascend.',
          'The rope served strictly to catch falls, a feat no climber of any gender had achieved before. A year later, Hill free-climbed the entire route in about 23 hours.',
          'nose hill94',
        ],
        [
          'On June 6, 2018, Alex Honnold and Tommy Caldwell climbed the Nose in 1 hour, 58 minutes, and 7 seconds.',
          'The ascent marked their third speed record on the route in just eight days.',
          'elcap honnoldw',
        ],
        [
          'One person has climbed El Capitan alone without a rope.',
          'On June 3, 2017, Alex Honnold free-soloed the Freerider route in 3 hours and 56 minutes after more than a year of meticulous rehearsal.',
          'honnoldw natgeo',
        ],
        [
          'Tommy Caldwell and Kevin Jorgeson completed the first free ascent of the Dawn Wall in January 2015.',
          'The pair lived on El Capitan’s blank southeast face for 19 days to finish the climb.',
          'dawn15',
        ],
      ],
    ],
    [
      'Clean climbing and ethics',
      [
        [
          'In 1971 Royal Robbins began chopping bolts from Warren Harding’s Dawn Wall route, then stopped after two pitches.',
          'Harding and Dean Caldwell had spent 27 nights in 1970 placing heavy bolt ladders on the Wall of Early Morning Light, but Robbins gained respect for the difficulty and quality of the climbing.',
          'hardingw robbinsw dawn71',
        ],
        [
          'The earliest climbing nuts were salvaged steel machine nuts collected beside British railway tracks.',
          'Climbers threaded slings through the nuts and wedged them into narrowing cracks, a clean-climbing technique Royal Robbins introduced to Yosemite.',
          'nutw cleanw',
        ],
        [
          'A 1972 gear catalog urged climbers to stop hammering pitons that scarred Yosemite granite.',
          'The Chouinard Equipment catalog featured a call to action by Yvon Chouinard and Tom Frost alongside Doug Robinson’s influential essay, “The Whole Natural Art of Protection.”',
          'cleanw',
        ],
        [
          'A spring-loaded cam presses outward against crack walls with roughly twice the force pulling down on it.',
          'Because its curved lobes contact granite at about a 14-degree angle, a stronger tug creates a firmer hold. Ray Jardine’s “Friends” reached climbers in 1978.',
          'camw patent',
        ],
      ],
    ],
    [
      'Big-wall craft and stewardship',
      [
        [
          'Big-wall climbers sleep on narrow natural ledges or suspended cots called portaledges.',
          'Climbers haul all food, water, gear, and human waste up and off the wall, leaving nothing behind and throwing nothing down.',
          'walls',
        ],
        [
          'Overnight big-wall permits are free, with no cap on total permits issued.',
          'During peak seasons, climbing rangers staff El Capitan Bridge on many afternoons to answer visitor questions and share stewardship practices.',
          'walls stewardship',
        ],
        [
          'Modern roped belaying arrived relatively late in Yosemite climbing history.',
          'Harvard professor Robert Underhill introduced dynamic rope technique to the Sierra Club in 1931; earlier climbers ascended Yosemite peaks largely unroped.',
          'climbing eichorn',
        ],
        [
          'Camp 4 holds a place on the National Register of Historic Places.',
          'A hub for pioneering climbers since the 1950s and widely credited as the birthplace of slacklining, the campground gained historic listing in 2003.',
          'climbing camp4',
        ],
        [
          'Park biologists temporarily close selected climbing routes each spring to protect nesting peregrine falcons.',
          '',
          'raptor',
        ],
        [
          'A 2025 federal law affirms that rock climbing with fixed anchors can be an appropriate activity in designated wilderness.',
          'The EXPLORE Act directs land-management agencies to issue guidance consistent with the Wilderness Act while allowing existing routes to remain.',
          'explore',
        ],
        [
          'Volunteers have removed more than one million pounds of trash from Yosemite since 2004.',
          'The Yosemite Climbing Association organizes the annual Yosemite Facelift cleanup each September alongside the park and operates a climbing museum in Mariposa.',
          'facelift museum',
        ],
      ],
    ],
    ...factsOnCards(CLIMBERS),
  ],
  tips: {
    fact: 'El Capitan’s first ascent took 45 days of climbing. In 2018, two climbers scaled the same route in under two hours.',
    where:
      'El Capitan Meadow with binoculars by day, or after dark when tiny headlamp beams appear on the wall. In season, climbing rangers answer questions at El Capitan Bridge from 12:30 pm to 4:30 pm.',
    care: 'Never speculate about ongoing rescues or accidents, and never reveal falcon nesting sites. Avoid presenting ropeless climbing as a goal to imitate; Honnold trained for more than a year and rehearsed the route extensively on ropes.',
    tricks: [
      'Spot one climbing team through binoculars, note their landmark on the cliff, and check back an hour later so visitors can gauge their progress.',
      'Lean two hardcover books together to form a V-shaped crack, drop a wooden wedge on a string inside, and let a visitor pull down to feel how a climbing nut holds.',
    ],
    ask: 'If you had to live on that sheer granite wall for four nights, what essential items would you haul up?',
    do: 'Outline a two-by-six-foot ledge on the ground with rope. Invite two volunteers to act out cooking, sleeping, and packing gear without stepping outside the line while the group calls out items they would hate to drop.',
    theme: 'Each generation of Yosemite climbers has redefined what the previous generation called impossible.',
    story:
      'In 1865 a state survey called Half Dome perfectly inaccessible. Ten years later, George Anderson spent a week drilling iron bolts up its smooth back and stood on the summit. In the 1950s observers insisted El Capitan could never be climbed; Warren Harding’s team spent 45 days over 18 months proving otherwise. By 1975 three climbers finished the Nose in one day. In 1993 Lynn Hill climbed it free with hands and feet alone, and in 2018 two climbers sped up the entire route in less than two hours. The granite stayed the same. What changed was human skill, equipment, and imagination.',
    school: [
      [
        'Grade 3',
        'History 3.3',
        'Place four landmark climbs in chronological order. Identify what changed each time: the tools, the training, or the idea.',
      ],
      [
        'Grade 4',
        '4-ESS2-1',
        'Scan El Capitan with binoculars for cracks and ledges. Discuss what forces formed them and how weathering continues to reshape them.',
      ],
      ['Middle school', 'MS-ESS2-2', 'Explain why climbing routes follow granite cracks and what geological forces created those fractures.'],
    ],
    epc: 'III',
  },
};
