// The timeline as a page of the handbook: it opens the section Cultural history. The line itself is in dragline.js, and
// home.js puts it at the top, with a tile for every other page of the section below it.
import { EVENTS } from './events.js';

export const TIMELINE = {
  id: 'timeline',
  kind: 'wide',
  nav: 'Timeline',
  title: 'Cultural history',
  short: 'Every key date, from the first peoples to today.',
  words: 'timeline history dates years when chronology time machine',
  list: `${EVENTS.length} dates with their sources`,
};
