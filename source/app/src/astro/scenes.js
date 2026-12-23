// Every interactive picture of the astronomy pages, by the name a page asks for.
import { HOP_SCENES } from './hop.js';
import { SKY_SCENES } from './sky.js';
import { EVENT_SCENES } from './events.js';
import { MORE_SCENES } from './more.js';

export const ASTRO_SCENES = { ...HOP_SCENES, ...SKY_SCENES, ...EVENT_SCENES, ...MORE_SCENES };
