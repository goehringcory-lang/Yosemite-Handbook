// The climbing page. It takes the place of CLIMBING in newpages.js.
import { sourceOf } from '../facts/sources.js';
import { people } from '../lives/cards.js';
import { climbingBelow, stylesOfClimbing } from './below.js';
import { lend } from './common.js';
import { CLIMBERS, CLIMBER_TAGS, climberCount } from './climbers.js';
import { LZ } from '../data.js';

export const CLIMBING = {
  id: 'climbing',
  nav: 'Climbing',
  short: 'The story of Yosemite climbing from 1865 to today, and how to read the action on the granite walls.',
  s: [
    {
      k: 'climb_story',
      t: 'The story, 1865 to today',
      b: ['150 years', 'of milestones in pictures'],
      p: 'Step through Yosemite climbing history card by card: early scrambles, Half Dome, El Capitan, the golden age, the bolt debate, Lynn Hill, the Dawn Wall, and Alex Honnold.',
    },
    {
      k: 'climb_styles',
      t: 'Styles of climbing',
      b: ['Four styles', 'from pads on the ground to ladders of webbing'],
      p: 'Compare bouldering, sport, traditional, and aid climbing side by side. Open a style to see its gear, let the climber slip to learn what catches a fall, and answer three questions to name the style of any climber you spot.',
    },
    {
      k: 'climb_frost',
      t: 'Tom Frost’s photographs',
      b: ['A roll of film a day', 'for seven days on the Nose in 1960'],
      p: 'The golden age of the 1960s in black and white, photographed by a climber on the rope. Inspect the gear, wall camps, and climbers, and spot figures tucked into the granite.',
    },
    {
      k: 'climb_nose',
      t: 'Up the Nose of El Capitan',
      b: ['2,900 feet', 'first climbed in 45 days in 1958'],
      p: 'Trace the 1958 first ascent pitch by pitch across a rendering built from an airborne laser survey of El Capitan.',
    },
    {
      k: 'climb_gear',
      t: 'Nuts, cams, and pitons',
      b: ['About 2 to 1', 'outward force a cam exerts against each crack wall compared with your pull'],
      p: 'Place a piece of climbing protection into a crack, adjust the crack’s shape, and pull to test what holds and why.',
    },
    {
      k: 'climb_rope',
      t: 'How a team ascends a big wall',
      b: ['Twice', 'your distance above the last piece: how far you fall'],
      p: 'Follow a team on a big wall: leading and following, hauling gear, sleeping on ledges, and the physics of a climbing fall.',
    },
    {
      k: 'climb_speed',
      t: 'Faster and faster',
      b: ['1:58:07', 'set on June 6, 2018'],
      p: 'From 45 days to under two hours: compare speed records on the Nose, the first free ascents, and the fastest women’s teams.',
    },
  ],
  hook: 'In 1865, a state geological report declared that no human would ever stand atop Half Dome. Ten years later, someone proved it wrong.',
  door: 'Look back at El Capitan after dark tonight. Those tiny pinpoints of light are climbers settling in to sleep high on the granite.',
  arrive: 'Scan the granite cliff overhead until you spot something moving.',
  leave: 'Climbers ascend these vertical walls by linking natural cracks. What geologic forces created those cracks?',
  know: 'Climbers maintain their own records of routes, dates, and times. Earlier ascents come from published reports, historic photographs, and firsthand accounts. The El Capitan illustration uses measured topography from a USGS 3DEP airborne laser survey (2019), with lighting, rock tones, and trees artistically rendered. The climbers in “Styles of climbing” are 3D figures, not real people. The Valley behind them is built from the same survey, colors from a satellite image (July 2025), and a map of tree heights (Meta and World Resources Institute).',
  sure: [
    ['Strong', 'The years of the first ascents of Half Dome and El Capitan.'],
    ['Probable', 'Speed records. Climbers time their own ascents, and published lists differ (for 1975, by more than an hour).'],
    ['Debated', 'Exactly where and when “It goes, boys!” was first spoken.'],
    ['Limits', '“First” refers only to the earliest recorded ascent.'],
  ],
  deep: [
    'The first team to climb El Capitan placed about 675 pitons and 125 bolts, pulling directly on most of them for upward progress.',
    'In 1973, two women completed the first all-female ascent of El Capitan; Beverly Johnson and Sibylle Hechtel were eight days on the wall.',
    'Camp 4 earned a place on the National Register of Historic Places in 2003.',
    'Harding’s team climbed roughly 3,400 feet of rock on a 2,900-foot wall because they had to pendulum across blank sections between crack systems.',
  ],
  jumps: [
    ['Styles', '#styles'],
    ['Stories', '#stories'],
    ['Photographs', '#photos'],
  ],
  below: climbingBelow,
  // the styles and the climbers stand between the overview and the facts (page.js)
  cards: (p, c) => {
    lend();
    stylesOfClimbing(p);
    people(p, {
      page: c.id,
      title: `${climberCount} climbers to meet`,
      lede: 'Select a card to read a life in climbing: what this person did in Yosemite, why it matters, where you can see it today, and how to share the story with a group.',
      find: 'Find a climber, a route, or a word',
      groups: CLIMBERS,
      portraits: LZ('climb').faces,
      tags: CLIMBER_TAGS,
    });
  },
  cardCount: climberCount,
  cardWord: 'climbers',
  src: ['climbing', 'halfdome', 'elcap', 'nose', 'walls', 'adventurers', 'frostCollection'].map(sourceOf).filter(Boolean),
};
