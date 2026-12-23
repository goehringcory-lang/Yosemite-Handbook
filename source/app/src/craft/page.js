// The page about running a program: the words around its pictures. Facts and tips are in facts/craft.js.
import { sourceOf } from '../facts/sources.js';
import { craftBelow } from './below.js';

export const CRAFT_PAGE = {
  id: 'craft',
  nav: 'Running a program',
  name: 'How to run a program',
  short: 'What works, minute by minute, and what helps when it does not.',
  tool: true, // about the work of rangers, not about the park: the program builder does not offer it as a stop
  s: [
    {
      k: 'craft_shape',
      t: 'The shape of a program, minute by minute',
      b: ['5 parts', 'and one of them changes how people see the place'],
      p: 'Choose a talk, a walk or a campfire, and how long it is. Then pull the hiker along the ridge. Every part tells you what to do and gives you an example.',
    },
    {
      k: 'craft_stand',
      t: 'Where to stand',
      b: ['4 things', 'have to be right at the same time'],
      p: 'You are the figure with the hat. Drag yourself around the group until people can see you, hear you, enjoy the view, and keep the Sun out of their eyes. Then change the hour.',
    },
    {
      k: 'craft_ask',
      t: 'Ask, and then wait',
      b: ['1 second', 'is all that most teachers wait'],
      p: 'Ask the group a question. Press the button again at the moment when you would start to speak. The page tells you how long you really waited.',
    },
    {
      k: 'craft_theme',
      t: 'From a subject to a theme',
      b: ['12 subjects', 'with a theme for each one'],
      p: 'A theme joins something that people can touch to something that they can only feel. Look at how it is done, and then write your own.',
    },
    {
      k: 'craft_place',
      t: 'Fifteen situations, and what helps',
      b: ['15 situations', 'from the bus to a night without stars'],
      p: 'A bus, a waterfall, a campfire, a class, smoke in the sky, a group that does not answer. Choose the one that you will meet next.',
    },
  ],
  jumps: [
    ['The park’s 13 themes', '#thirteen'],
    ['A school lesson in five steps', '#lesson'],
  ],
  below: craftBelow,
  know: 'Researchers have watched hundreds of programs and asked visitors about them afterward. Other studies measured how long teachers wait, and which signs work. The rest is experience: training books of the National Park Service and of California State Parks, and handbooks that naturalists wrote for each other.',
  sure: [
    ['Strong', 'That waiting longer brings more and longer answers. Many studies have found it.'],
    ['Probable', 'What the best programs have in common. The study shows what went together, not what caused it.'],
    ['Advice', 'The minutes, the number of stops and the 35 feet. Good guides break these rules every day.'],
  ],
  src: ['tilden', 'fivee', 'tenpercent'].map(sourceOf),
};
