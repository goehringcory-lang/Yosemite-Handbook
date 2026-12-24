// The words about the styles of climbing: STYLES for the picture (styles.js), DESCRIPTIONS and GRADES for the section below
// it (below.js). The two sentences on free climbing and free soloing were in the picture “How a team ascends a big wall”.

// One style in the picture.
//   line, net     what it is and what catches a fall, in a few words
//   look          how to recognize it from the ground (DESCRIPTIONS may do without)
//   slip          what the button “Slip” shows: a headline and a sentence. slipSrc: its sources, if they are not those of p
//   more          a button: its words and an address, or one of Tom Frost’s photographs
//   real          a photograph for the corner
//   gear          names in the picture: [place in d_styles.json, name, side, how far away as parts of the height]
//   ruler         the side of the climber where the length of the fall stands, if it is not the right one
export const STYLES = [
  {
    id: 'boulder',
    name: 'Bouldering',
    line: 'Low rock, no rope',
    net: 'Pads and a spotter',
    when: 'No rope, no harness',
    p: [
      'Boulderers climb short, hard sequences, called problems, on rocks low enough to try without a rope. Shoes, chalk, and foam pads are all the gear they need.',
    ],
    look: 'pads carried like oversized backpacks, white chalk on the rock, and a friend with raised arms.',
    slip: [
      'The pads caught the fall.',
      'Every fall in bouldering ends on the ground. The spotter steers the climber’s hips and shoulders onto the pads.',
    ],
    more: ['Meet Ron Kauk, first up Midnight Lightning', 'climbing.sp-ron-kauk'],
    real: ['cl_ml', 'Midnight Lightning'],
    src: ['cb_types', 'cb_boulderw'],
    gear: [
      ['spotter', 'spotter', 'left', 0.12],
      ['pads', 'foam pads', 'left', 0.2],
      ['hold', 'chalk on a hold', 'right', 0.16],
    ],
  },
  {
    id: 'sport',
    name: 'Sport',
    line: 'Bolts in the rock',
    net: 'The last bolt',
    when: 'Bolts stay in the rock',
    p: [
      'Bolts drilled into the rock protect a sport climb. The leader hangs a quickdraw, two carabiners joined by a short sling, on each bolt and clips in the rope. Most climbing in Yosemite is done without fixed bolts.',
    ],
    look: 'a line of metal hangers on a face without cracks, and a harness with little more than quickdraws.',
    slip: [
      'The last bolt caught the fall.',
      'The climber dropped past the bolt until the rope came tight. The stretch of the rope softened the stop.',
    ],
    more: ['Read what John Bachar thought of bolts', 'climbing.sp-john-bachar'],
    real: ['cl_bolt', 'A real bolt'],
    src: ['cb_types', 'cb_sportw', 'cb_lp'],
    gear: [
      ['next', 'the next bolt', 'left', 0.16],
      ['draw', 'quickdraw on a bolt', 'left', 0.16],
      ['chalk', 'chalk bag', 'right', 0.12],
    ],
  },
  {
    id: 'trad',
    name: 'Traditional',
    line: 'Gear set in cracks',
    net: 'A cam or a nut',
    when: 'Gear goes in and comes out',
    p: [
      'In traditional, or “trad,” climbing, climbers carry their own protection. The leader slides cams and nuts into cracks and clips in the rope. The second climber takes every piece out again. Most climbing in Yosemite is done this way.',
    ],
    look: 'a harness hung with metal, hands and feet in a crack, and a leader who often stops to set gear.',
    slip: [
      'The cam caught the fall.',
      'A pull on the stem drives the lobes of the cam harder into the crack. That is how a small piece of metal holds a falling climber.',
    ],
    more: ['See how a cam holds', 'climbing.5'],
    real: ['cl_trad', 'A leader sets a cam'],
    src: ['cb_types', 'cb_tradw', 'cb_lp'],
    slipSrc: ['camw', 'cb_tradw'],
    gear: [
      ['rack', 'gear for the next cracks', 'right', 0.15],
      ['cam', 'cam', 'left', 0.12],
      ['nut', 'nut', 'left', 0.12],
    ],
  },
  {
    id: 'aid',
    name: 'Aid',
    line: 'Standing on the gear',
    net: 'The piece below',
    when: 'The gear carries the climber',
    p: [
      'In aid climbing, climbers pull on or stand in their gear, often using webbing ladders. The leader sets a piece, clips a ladder to it, steps up, and reaches high to set the next one. Warren Harding’s team opened El Capitan mostly this way in 1958.',
    ],
    look: 'a climber who stands in loops of webbing, a haul bag on its own rope, and very slow progress.',
    slip: [
      'The top piece pulled out, and the one below it held.',
      'On the hardest aid climbs, many pieces in a row hold nothing more than body weight.',
    ],
    more: ['See Royal Robbins aid climbing in 1961', 'cl_tf_coolaid'],
    real: ['cl_tf_coolaid', 'Aid, in 1961'],
    src: ['cb_types', 'cb_aidw', 'harding59'],
    gear: [
      ['next', 'the next piece', 'right', 0.16],
      ['ladder', 'webbing ladders', 'left', 0.14],
      ['bag', 'haul bag', 'right', 0.12],
    ],
    ruler: 'left',
  },
];

// “Which style is it?”: a question, its answers, and where each answer leads: to another question or to a style (=).
// left: the styles that are still possible
export const ASK = {
  rope: {
    q: 'Do you see a rope?',
    left: ['boulder', 'sport', 'trad', 'aid'],
    a: [
      ['Yes, a rope', 'ladder'],
      ['No rope', 'high'],
    ],
  },
  high: {
    q: 'How high is the rock?',
    left: ['boulder'],
    a: [
      ['Low, with pads below', '=boulder'],
      ['High on a wall', '=solo'],
    ],
  },
  ladder: {
    q: 'Does the climber stand in ladders of webbing?',
    left: ['sport', 'trad', 'aid'],
    a: [
      ['Yes', '=aid'],
      ['No, on the rock itself', 'clip'],
    ],
  },
  clip: {
    q: 'What is the rope clipped to?',
    left: ['sport', 'trad'],
    a: [
      ['Bolts in the rock', '=sport'],
      ['Gear set in a crack', '=trad'],
    ],
  },
};
export const SOLO = {
  name: 'Free soloing',
  p: 'In free soloing, a climber uses no rope at all, and a fall from any height can be fatal. Alex Honnold trained for more than a year and practiced on a rope before free-soloing El Capitan.',
  more: ['Meet Alex Honnold', 'climbing.sp-alex-honnold'],
  src: ['natgeo'],
};

// The section below the picture. id: the style in the picture above
export const DESCRIPTIONS = [
  {
    when: 'No rope, low rock',
    t: 'Bouldering',
    id: 'boulder',
    p: [
      'Bouldering strips climbing down to movement. Climbers work out short, hard sequences, called problems, on rocks usually less than 20 feet high. A fall always ends on the ground, so foam pads go down first, and a partner, the spotter, steers a falling climber onto them.',
      'Yosemite Valley has about 700 known problems. A lightning bolt drawn in chalk marks the most famous, Midnight Lightning, a climb of 25 feet in Camp 4.',
    ],
    look: 'Pads carried like oversized backpacks, white chalk on a boulder, and a friend with raised arms.',
    src: ['cb_types', 'cb_boulderw', 'cb_lp', 'cb_ml'],
  },
  {
    when: 'Bolts stay in the rock',
    t: 'Sport climbing',
    id: 'sport',
    p: [
      'Sport climbers clip their rope to bolts that were drilled into the rock before. Because the protection is already there, they can concentrate on hard moves and try them again and again. Most sport climbs are a single rope length.',
      'The style took hold in France in the early 1980s and reached the United States at Smith Rock, Oregon, in 1983. Many American climbers objected to the bolts, and also to practicing a climb before leading it. Yosemite remains mostly a place for cracks and removable gear.',
    ],
    look: 'A line of metal hangers on a face without cracks, and a harness with little more than quickdraws.',
    src: ['cb_types', 'cb_sportw', 'cb_lp'],
  },
  {
    when: 'Gear goes in and comes out',
    t: 'Traditional climbing',
    id: 'trad',
    p: [
      'In traditional, or “trad,” climbing, climbers carry their own protection and place it as they go. The leader slides cams and nuts into cracks and clips the rope to each one. The second climber takes every piece out again and leaves the crack clean for the next team.',
      'Most climbing in Yosemite is done this way. In 1967, Royal and Liz Robbins showed how little it takes: they climbed Nutcracker with nuts alone, without a single piton or bolt.',
    ],
    look: 'A harness hung with metal, hands and feet deep in a crack, and a leader who stops to set one piece after another.',
    src: ['cb_types', 'cb_tradw', 'cb_lp', 'cb_lizw'],
  },
  {
    when: 'The gear carries the climber',
    t: 'Aid climbing',
    id: 'aid',
    p: [
      'Where the rock offers nothing to hold, gear can take the place of hands and feet. An aid climber places a piece, clips a ladder of webbing, called an aider or étrier, to it, climbs the steps, and reaches high to place the next one.',
      'Warren Harding’s team opened the Nose of El Capitan mostly this way in 1958, with about 675 pitons and 125 bolts. Today, “clean” aid climbers leave the hammer behind and use only pieces that they can take out again.',
    ],
    look: 'A climber who stands in loops of webbing, a haul bag on its own rope, and very slow progress.',
    src: ['cb_types', 'cb_rei', 'cb_aidw', 'harding59'],
  },
  {
    when: 'Two terms that sound alike',
    t: 'Free climbing and free soloing',
    p: [
      'In free climbing, only hands and feet move climbers upward; the rope and gear serve only to catch a fall. Traditional climbing, sport climbing, and bouldering are all free climbing.',
      'In free soloing, a climber uses no rope at all, and a fall from any height can be fatal. Alex Honnold trained for more than a year and practiced on a rope before free-soloing El Capitan.',
    ],
    look: 'If a rope runs from the climber to a partner, it is not free soloing.',
    src: ['cb_freew', 'natgeo'],
  },
  {
    when: 'Days on the rock',
    t: 'Big wall climbing',
    p: [
      'A big wall is so long that climbers normally sleep on it. Many teams mix styles: they free climb where the rock allows it and use aid where it does not. Water, food, and beds follow in a haul bag, and all trash and human waste must come down again with the climbers.',
      'The Nose of El Capitan shows how one route can hold several styles. Warren Harding’s team climbed it mostly on aid in 1958. Lynn Hill climbed all of it free in 1993.',
    ],
    look: 'Bright haul bags and portaledges high on El Capitan by day, and small lights after dark.',
    src: ['cb_types', 'cb_bigw', 'walls', 'nose'],
  },
  {
    when: 'The same walls, adapted gear',
    t: 'Adaptive climbing',
    p: [
      'Adaptive climbing is climbing for people with disabilities. Assistive devices help them in every style, from boulders to big walls.',
      'In July 1989, park ranger Mark Wellman, who uses a wheelchair, climbed El Capitan with Mike Corbett. Corbett led and set the ropes, and Wellman pulled himself up them, a few inches at a time.',
    ],
    src: ['cb_types', 'cb_wellmanw'],
  },
];

// How to read a grade such as VI 5.9 C2: the part, its question, and the answer
export const GRADES = [
  ['VI', 'How long will it take?', 'Grade VI stands for two or more days of hard climbing.'],
  [
    '5.9',
    'How hard is the free climbing?',
    'The Yosemite Decimal System runs from 5.0 to 5.15. From 5.10 on, the letters a to d mark finer steps. Climbed free all the way, the Nose is 5.14a.',
  ],
  [
    'C2',
    'How hard is the aid?',
    'Aid grades run from 0 to 5. At 2, the placements are good but can be tricky to find. C stands for clean climbing, without a hammer. An A in its place allows one.',
  ],
  [
    'V8',
    'How hard is the boulder problem?',
    'Boulder problems have a scale of their own, from V0 to V17. Midnight Lightning is V8.',
  ],
];
export const GRADE_SRC = ['cb_bigw', 'cb_yds', 'cb_aidw', 'cb_boulderw', 'cb_ml'];
