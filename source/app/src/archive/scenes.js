// The archive photographs on the subject pages of Cultural history: one more picture at the end of each page, an album.
// guide.js adds ARCHIVE_PICTURES to the pages, app.js adds ARCHIVE_SCENES to the others.
import { album } from '../history/album.js';
import { SUBJECTS } from './photos.js';

const card = ([key, when, t, p]) => ({ show: ['nps', key], when, t, p, tab: (when.match(/\d{4}s?/) || [''])[0] }),
  onPages = SUBJECTS.filter(s => s.page);

export const ARCHIVE_PICTURES = Object.fromEntries(
  onPages.map(s => [s.page, { k: 'arch_' + s.id, t: s.t, b: s.b, p: s.p }]),
);
export const ARCHIVE_SCENES = Object.fromEntries(
  onPages.map(s => ['arch_' + s.id, () => album(s.list.map(card), { note: 'Tap a picture to look closer.' })]),
);
