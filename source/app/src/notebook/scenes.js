// The pictures made from old field notes (data/d_notes.json). Their captions are in human.js.
import { env } from '../kit.js';
import { A } from '../tool.js';
import { calendar } from './calendar.js';
import { notesMap } from './map.js';

export const NOTE_SCENES = {
  rang_notes: calendar,
  // where the browser has no 3D graphics, the map says so by itself, and the headline still tells what it would have shown
  notes_map(arg) {
    if (env.TR.scene) return notesMap(arg);
    A.map();
    A.read('Notes on the map', 'Select “Show the notes” to read what people wrote about each place.');
  },
};
