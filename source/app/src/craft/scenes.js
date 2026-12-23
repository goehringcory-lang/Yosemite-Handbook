// The pictures of the page about running a program.
import { album } from '../history/album.js';
import { shape } from './shape.js';
import { stand } from './stand.js';
import { ask } from './ask.js';
import { THEMES, SITUATIONS } from './cards.js';

export const CRAFT_SCENES = {
  craft_shape: shape,
  craft_stand: stand,
  craft_ask: ask,
  craft_theme: () =>
    album(THEMES, {
      next: 'Next subject',
      note: 'A subject is only a word. A theme is a whole sentence, and it says why the subject matters.',
    }),
  craft_place: () =>
    album(SITUATIONS, {
      next: 'Next situation',
      note: 'Collected from handbooks for naturalists and from training material of the National Park Service and California State Parks.',
    }),
};
