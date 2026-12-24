// The page about running a program: the words around its pictures. Facts and tips are in facts/craft.js.
import { sourceOf } from '../facts/sources.js';
import { craftBelow } from './below.js';

export const CRAFT_PAGE = {
  id: 'craft',
  nav: 'Running a program',
  name: 'How to run a program',
  short: 'Practical techniques for interpretive talks, walks, and campfires, minute by minute.',
  tool: true, // about the work of rangers, not about the park: the program builder does not offer it as a stop
  s: [
    {
      k: 'craft_shape',
      t: 'The shape of a program, minute by minute',
      b: ['5 parts', 'built around one moment that shifts perspective'],
      p: 'Select a talk, walk, or campfire program and set its length. Move the hiker along the ridge to see what each phase accomplishes, complete with concrete examples.',
    },
    {
      k: 'craft_stand',
      t: 'Where to stand',
      b: ['4 factors', 'that need to align at once'],
      p: 'Drag the ranger figure around the group until visitors can see you, hear you, take in the landscape, and stay out of direct glare. Then shift the time of day.',
    },
    {
      k: 'craft_ask',
      t: 'Ask, and then wait',
      b: ['1 second', 'average pause before most teachers jump back in'],
      p: 'Ask your group an open question. Press the button again at the moment you would naturally start speaking to measure how long you truly waited.',
    },
    {
      k: 'craft_theme',
      t: 'From a topic to a theme',
      b: ['12 topics', 'each paired with a complete interpretive theme'],
      p: 'A strong interpretive theme links a tangible resource visitors can see or touch to an intangible meaning they feel. Study these examples, then craft your own.',
    },
    {
      k: 'craft_place',
      t: 'Fifteen field situations and what helps',
      b: ['15 situations', 'from shuttle tours to starless nights'],
      p: 'A tour bus, roaring waterfall, campfire circle, school group, smoky sky, or silent audience: pick the scenario you will face next.',
    },
  ],
  jumps: [
    ['The park’s 13 themes', '#thirteen'],
    ['A school lesson in five steps', '#lesson'],
  ],
  below: craftBelow,
  know: 'Interpretation researchers have observed hundreds of ranger programs and surveyed visitors afterward, while education studies measured wait time and exhibit effectiveness. The remaining guidance draws on National Park Service and California State Parks training manuals and field handbooks written by working naturalists.',
  sure: [
    ['Strong', 'Longer wait time after a question consistently produces more frequent and deeper responses across numerous studies.'],
    ['Probable', 'Traits shared by high-impact programs; observational studies reveal associations rather than strict cause and effect.'],
    ['Advice', 'Suggested timings, stop counts, and the 35-foot speaking range are guidelines; experienced interpreters adapt them in the field.'],
  ],
  src: ['tilden', 'fivee', 'tenpercent'].map(sourceOf),
};
