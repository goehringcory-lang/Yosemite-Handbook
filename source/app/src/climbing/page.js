// The climbing page. It takes the place of CLIMBING in newpages.js.
import { sourceOf } from '../facts/sources.js';
import { climbingBelow } from './below.js';

export const CLIMBING = {
  id: 'climbing',
  nav: 'Climbing',
  short: 'The story of climbing in Yosemite, from the first scrambles to today, and how to read what you see on the walls.',
  s: [
    {
      k: 'climb_story',
      t: 'The story, 1865 to today',
      b: ['150 years', 'of firsts, in pictures'],
      p: 'Go through it card by card: the first scrambles, Half Dome, El Capitan, the golden age, the argument over bolts, Lynn Hill, the Dawn Wall and Alex Honnold.',
    },
    {
      k: 'climb_frost',
      t: 'Tom Frost’s photographs',
      b: ['A roll of film a day', 'for seven days on the Nose, in 1960'],
      p: 'The golden age of the 1960s in black and white, by a climber who was on the rope. Look closer at the gear, the beds and the people, and find the ones who hide in the rock.',
    },
    {
      k: 'climb_nose',
      t: 'Up the Nose of El Capitan',
      b: ['2,900 feet', 'climbed first in 45 days, in 1958'],
      p: 'Follow the first ascent up the wall, place by place, on a drawing made from a laser survey of El Capitan.',
    },
    {
      k: 'climb_gear',
      t: 'Nuts, cams and pitons',
      b: ['About 2 to 1', 'how much harder a cam pushes on each wall than you pull'],
      p: 'Put a piece of gear into a crack, choose the shape of the crack and pull. See what holds and why.',
    },
    {
      k: 'climb_rope',
      t: 'How a team gets up a wall',
      b: ['Twice', 'as far as you are above the last piece: that is how far you fall'],
      p: 'Free, aid and solo climbing, leading and following, hauling, sleeping on the wall and what a fall does.',
    },
    {
      k: 'climb_speed',
      t: 'Faster and faster',
      b: ['1:58:07', 'on June 6, 2018'],
      p: 'From 45 days to under two hours: the records on the Nose, the first free climbs and the fastest teams of women.',
    },
  ],
  hook: 'In 1865 a report said that nobody would ever stand on top of Half Dome. It took ten years to prove that wrong.',
  door: 'Tonight, after dark, look at the wall again. The small lights are people who are going to sleep up there.',
  arrive: 'Look up at the wall, and find something that moves.',
  leave: 'Climbers find their way up this wall by following its cracks. What made the cracks?',
  know: 'Climbers keep their own lists of who climbed what, when and how fast. Older climbs are known from reports, photographs and the people who did them. The drawing of El Capitan is made from a laser survey of the ground (USGS 3DEP, 2019): its shape is measured, and its light, color and trees are drawn.',
  sure: [
    ['Strong', 'The years of the first climbs of Half Dome and El Capitan.'],
    ['Probable', 'The fastest times. Climbers time themselves, and lists differ, for 1975 by more than an hour.'],
    ['Debated', 'Where and when “It goes, boys!” was first said.'],
    ['Limits', '“First” means the first that was written down.'],
  ],
  deep: [
    'The first team on El Capitan used about 675 pitons and 125 bolts, most of them to pull up on.',
    'In 1973 two women climbed El Capitan as a team for the first time; one of them was Sibylle Hechtel.',
    'Camp 4 has been on the National Register of Historic Places since 2003.',
    'Harding’s team climbed about 3,400 feet on a wall 2,900 feet high, because they had to swing from crack to crack.',
  ],
  jumps: [
    ['Stories', '#stories'],
    ['Photographs', '#photos'],
  ],
  below: climbingBelow,
  src: ['climbing', 'halfdome', 'elcap', 'nose', 'walls', 'adventurers', 'frostCollection'].map(sourceOf).filter(Boolean),
};
