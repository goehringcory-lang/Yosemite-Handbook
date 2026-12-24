// The page about the Firefall: the words around its pictures. Facts and tips are in facts/firefall.js.
import { sourceOf } from '../facts/sources.js';

export const FIREFALL_PAGE = {
  id: 'firefall',
  nav: 'The Firefall',
  name: 'The Firefall',
  short: 'A bonfire pushed over Glacier Point for nearly a century, and the natural waterfall that glows in February.',
  s: [
    {
      k: 'firefall_photo',
      t: 'The Firefall, summer 1962',
      b: ['890 feet', 'vertical drop of glowing coals from the rim to a ledge'],
      p: 'An authentic photograph of the historic spectacle. Using a long iron rake, an attendant slowly pushed glowing red fir bark embers over the edge of Glacier Point.',
    },
    {
      k: 'firefall_years',
      t: '96 years, and the crowds that came',
      b: ['413 times', 'as many park visits in 1967 as in 1906'],
      p: 'Each bar represents one year. The nightly bonfire stayed the same, while Yosemite’s crowds grew dramatically.',
    },
    {
      k: 'firefall_horsetail',
      t: 'Why Horsetail Fall glows in February',
      b: ['February 10 to 26', 'the park’s predicted viewing window for 2026'],
      p: 'Choose a date and play the final hour of sunlight across the real topography of cliff, horizon, and Sun. Watch how tightly sunlight narrows onto Horsetail Fall in mid-February.',
    },
  ],
  hook: 'Every summer night at 9 pm, attendants pushed glowing embers off Glacier Point while thousands watched below. Why did Yosemite end the tradition?',
  door: 'Which park activities we take for granted today might seem strange to visitors 50 years from now?',
  arrive:
    'Look up to the rim of Glacier Point, then let your eyes drop about a quarter of the way down the cliff. That ledge is where the glowing coals landed.',
  leave: 'One sentence ended the human-made Firefall. Horsetail Fall was already here, and no one ever had to light it.',
  voice: {
    q: 'It was a spectacular sight, but as appropriate to the majesty of Yosemite Valley as horns on a rabbit.',
    by: 'George Hartzog, Director of the National Park Service, on ending the Firefall',
    now: 'Since 1968, Yosemite’s only “firefall” is a seasonal waterfall illuminated by the setting Sun.',
  },
  know: 'This history draws on the National Park Service’s administrative history of Yosemite, Yosemite Nature Notes, and the park employees’ newspaper. Cliff geometry comes from the 2019 airborne laser survey; Horsetail Fall illumination is calculated from solar angles and measured terrain.',
  sure: [
    ['Strong', 'The drop distance of the coals: a weighted string in 1949 and an airborne laser scan in 2019 yielded nearly identical figures.'],
    ['Strong', 'The date of the final Firefall (January 25, 1968) and the reasons the National Park Service ended it.'],
    ['Uncertain', 'Who first staged the Firefall and in which exact year; the earliest written accounts appeared decades afterward.'],
    [
      'Preliminary',
      'Modeled sunset colors and illumination times on Horsetail Fall, calculated for this handbook under clear skies. They align with published park dates but have not been field-verified against a clock on site.',
    ],
  ],
  src: 'greene nn1934 nn1949 sentinel68 firefall horsetail hf2026 westgap'.split(' ').map(sourceOf),
};
