// The page about bridges: the words around its pictures. Facts and tips are in facts.js.
import { sourceOf } from '../facts/sources.js';
import { tile } from './compare.js';

export const BRIDGES_PAGE = {
  id: 'bridges',
  nav: 'Stone bridges',
  name: 'Yosemite’s stone bridges',
  short: 'Look inside the bridges of Yosemite Valley: engineers’ drawings laid over photographs, a bridge built step by step, and the river below.',
  s: [
    {
      k: 'bridge_photo',
      t: 'Photograph and drawing',
      b: ['8 bridges', 'opened up by engineers’ drawings'],
      p: 'In 1991, engineers and architects measured Yosemite’s bridges and drew what stands inside them. Here their lines lie on photographs of the same bridges. Drag the line, or select another bridge.',
    },
    {
      k: 'bridge_steps',
      t: 'Built in ten steps',
      b: ['Stone first', 'then steel, then concrete'],
      p: 'Stoneman Bridge rises again, in the order that the engineers wrote on their drawing. The masons came before the concrete crew: their granite walls stood on their own and became the mold for the arch.',
    },
    {
      k: 'bridge_map',
      t: 'Find eleven bridges',
      b: ['11 bridges', 'along nine miles of river'],
      p: 'Fly down the Merced River from Happy Isles to the lower end of the valley. Each bridge has its own shape, and most have stone faces, but no two solve the same problem in the same way.',
    },
    {
      k: 'bridge_river',
      t: 'A bridge squeezes the river',
      b: ['Nearly half', 'of the channel taken by Sugar Pine Bridge'],
      p: 'Every bridge leaves the Merced River less room than it had. Watch the current speed up under the arch, then take the bridge away. The more a bridge narrows the channel, the harder the river works on its banks and bed.',
    },
    {
      k: 'bridge_then',
      t: 'Bridges and floods',
      b: ['160 years', 'of building, losing, and building again'],
      p: 'Yosemite’s first bridges were made of logs, and one flood took them all. Follow 160 years of bridges in photographs: masons and carpenters at work, contractors under arrest, and five great floods that tested everything they built.',
    },
  ],
  pict: true,
  tile,
  hook: 'Look at the bridge in front of you. Which part of it do you think is holding up the road?',
  door: 'Which parts of a historic bridge matter most: the way it looks, the way it was built, or the way people use it?',
  arrive: 'Stand on the bank before you step onto the bridge, and look for the line where the arch begins.',
  leave: 'The stone that visitors photograph is a wall. The part that carries them stays out of sight.',
  voice: {
    q: 'I do not favor the use of cement finished structures in the Park. I think [they] would ruin the appearance of these beautiful stream crossings.',
    by: 'Nathan W. Morgan, engineer of the National Park Service, October 9, 1925',
    now: 'The bridges were built of concrete after all, and then dressed in granite, so that no one would see it.',
  },
  know: 'In 1991, historians, engineers, and architects of the Historic American Engineering Record measured Yosemite’s bridges, read the old construction reports, and drew what stands inside. Most drawings and modern photographs here are theirs. Older photographs come from the park’s archives. The 3D model of Stoneman Bridge follows two of the drawings, and flood heights come from the gauge at Pohono Bridge.',
  sure: [
    ['Strong', 'The dates, sizes, and order of construction of Stoneman Bridge, which its builders reported and engineers measured again.'],
    [
      'Probable',
      'Which bridges the photographs of 1927 and 1928 show. The archive’s titles leave the question open in places; the captions say where the reading is this project’s own.',
    ],
    [
      'Debated',
      'How much each bridge changes the river. The shares of the channel come from one study of 1978, and another study found that the slope of the riverbed matters, too.',
    ],
    [
      'Limits',
      'The drawings were fitted to the photographs by hand for this handbook, so a line can lie a foot or two beside the stone it stands for. For Clark’s and Happy Isles Bridges, the sources disagree about the cost.',
    ],
  ],
  src: 'br_overview br_stoneman br_roads br_floods br_restore br_usgs br_rod br_trust br_register'.split(' ').map(sourceOf),
};
