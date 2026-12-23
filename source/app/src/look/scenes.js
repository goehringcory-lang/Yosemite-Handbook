import { winter } from './winter.js';
import { everyDay } from './days.js';
import { century } from './century.js';
import { living } from './living.js';
import { iceValley, rockBlock } from './render.js';

export const LOOK_SCENES = {
  home: () => winter({ day: 20, play: true }),
  winter: () => winter({ day: 36 }),
  everyday: everyDay,
  century,
  living,
  icevalley: iceValley,
  rockblock: rockBlock,
};
