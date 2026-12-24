// The pictures of the pages about giant sequoias: one story in pictures for each page.
import { album } from '../history/album.js';
import { rng } from '../kit.js';

const TAP = 'Select an image to view it larger.';
const photo = (key, t, p) => ({ show: ['hero', 'sq_' + key], t, p });
const old = (key, t, p) => ({ show: ['hist', key], t, p });
const number = (big, words, t, p) => ({ show: ['num', big, words], t, p });

// one cone's worth of seeds, drawn: a pale wing around a darker middle
function seeds(x, W, H, seconds, small) {
  const cols = Math.max(8, Math.round(Math.sqrt((200 * W) / H))),
    rows = Math.ceil(200 / cols),
    foot = small ? 0 : 34,
    cell = Math.min((W - 24) / cols, (H - 24 - foot) / rows),
    left = (W - cols * cell) / 2,
    top = (H - foot - rows * cell) / 2,
    r = rng(3);
  for (let i = 0; i < 200; i++) {
    x.save();
    x.translate(left + ((i % cols) + 0.5 + (r() - 0.5) * 0.3) * cell, top + (Math.floor(i / cols) + 0.5) * cell);
    x.rotate(r() * Math.PI);
    x.fillStyle = '#d6ab62';
    x.beginPath();
    x.ellipse(0, 0, cell * 0.4, cell * 0.22, 0, 0, 7);
    x.fill();
    x.fillStyle = '#8a5a2b';
    x.beginPath();
    x.ellipse(0, 0, cell * 0.24, cell * 0.07, 0, 0, 7);
    x.fill();
    x.restore();
  }
  if (small) return;
  x.font = '16px system-ui, sans-serif';
  x.textAlign = 'center';
  x.fillStyle = '#7d8480';
  x.fillText('200 seeds. Drawn illustration, not to scale.', W / 2, H - 12);
}

const CLARK = [
  old('r_clark', 'Galen Clark', 'First guardian of the Yosemite Grant, serving from 1866 to 1880 and again starting in 1889.'),
  {
    show: [
      'words',
      '“I went to the mountains to take my chances of dying or growing better, which I thought were about even.”',
      'Galen Clark',
    ],
    t: 'Why he came',
    p: 'Clark moved to the Sierra Nevada with a severe lung illness and lived more than 50 years longer.',
    link: ['Source: Wikipedia, Galen Clark', 'https://en.wikipedia.org/wiki/Galen_Clark'],
  },
  photo('clark_tree', 'The Galen Clark Tree', 'A giant sequoia in the Mariposa Grove bears his name, seen here standing amid burned forest.'),
  number('1864', 'federal law protects Yosemite Valley and the Mariposa Grove', 'Held for public use', 'President Abraham Lincoln signed the Yosemite Grant Act on June 30, during the Civil War.'),
];

const EMBLEM = [
  photo('cones_hand', 'The cone on the hat band', 'Around 1920, the National Park Service adopted the giant sequoia cone as its emblem.'),
  number('1930', 'sequoia cones appear on the ranger hat band', 'The hat band', 'Tooled leather displays sequoia cones and foliage, finished with metal cones at each end: silver originally, brass today.'),
  number('1940', 'matching sequoia-cone belt added to uniform rules', 'The belt', 'Official uniform regulations added the matching tooled leather belt, which rangers still wear.'),
  number('1951', 'the National Park Service arrowhead is approved', 'The arrowhead', 'A giant sequoia, bison, snow-capped mountain, and lake sit inside an arrowhead. It became a uniform patch in 1952.'),
  number('0', 'sequoias on the ranger badge', 'Not on the badge', 'The ranger badge is a gold shield bearing the bison seal of the Department of the Interior.'),
];

const CONES = [
  photo('cones_hand', 'Small enough to hold', 'Two cones fit easily in one palm. About 200 seeds tuck between the scales of each cone.'),
  photo('cones_green', 'Green and sealed', 'Cones need two growing seasons to mature, then can cling unopened to branches for years.'),
  photo('cone_palm', 'A drying cone', 'As a cone loses moisture, its woody scales shrink and pull apart.'),
  photo('cone_open', 'On the forest floor', 'An opened cone rests among fallen needles and twigs.'),
  photo('cone_seeds_hand', 'What opens them', 'Radiant heat from fire, a feeding Douglas squirrel, a cone-boring beetle, or wind and snow breakage.'),
  photo('cone_cache', 'A squirrel’s cache', 'One Douglas squirrel can clip hundreds of green cones from the canopy in under an hour.'),
  {
    show: ['draw', seeds, 'Two hundred seeds, drawn'],
    t: 'Inside one cone',
    p: 'About 200 seeds, each resembling a flake of rolled oats. Roughly 5,000 seeds weigh a single ounce.',
  },
];

const FIRE = [
  photo('seedlings_fire', 'After a fire', 'Young giant sequoias sprout thickly where fire cleared bare mineral soil.'),
  photo('seedling', 'One seedling', 'Sequoia seeds require direct contact with bare soil. Far more seedlings survive on burned ground than on thick forest duff.'),
  { show: ['hero', 'sequoia'], t: 'An ancient survivor', p: 'Thick, fibrous bark with almost no flammable resin shields the tree. Fire carved into this trunk, yet it still thrives.' },
  number('15 to 17 years', 'between fires at the base of one tree before fire suppression', 'How often fire returned', 'Scientists reconstruct historical fire frequency from scars preserved inside tree rings.'),
];

const GROVES = [
  photo('tunnel_tree', 'The California Tunnel Tree', 'Workers cut this passage in 1895. The tree remains alive, and visitors walk through it today.'),
  old('r_wawona', 'The Wawona Tree', 'Cut through in 1881, this famous tunnel tree toppled during the heavy winter of 1968 to 1969.'),
  old('r_monarch', 'The Fallen Monarch', 'A stagecoach and team pose atop a giant trunk that already lay fallen when the earliest photographers arrived.'),
  old('r_merced', 'The Merced Grove', 'A stagecoach passes beside a giant sequoia in a quiet grove visitors now reach only on foot.'),
  old('r_grove', 'On the Mariposa Grove road', 'Early visitors toured by stagecoach. Roads inside the grove have since been restored to footpaths.'),
];

const NOW = [
  photo('grizzly', 'The Grizzly Giant', 'Every mature giant sequoia in the Mariposa Grove survived the 2022 Washburn Fire.'),
  number('1 in 6', 'large sequoias killed by wildfire since 2015', 'Recent losses', 'Most deaths occurred in 2020 and 2021 in groves south of Yosemite.'),
  number('82%', 'of all giant sequoia grove area burned from 2015 to 2024', 'A sharp rise in wildfire', 'In the previous hundred years, only 24% of grove area burned.'),
  number('65,000', 'seedlings planted in one southern grove in 2024', 'Debate over planting', 'Where severe fire left too few natural seedlings, crews planted nursery trees. Some conservationists oppose planting, particularly inside designated wilderness.'),
];

export const SEQ_SCENES = {
  sq_clark: () => album(CLARK, { note: TAP }),
  sq_emblem: () => album(EMBLEM, { note: TAP }),
  sq_cones: () => album(CONES, { note: TAP }),
  sq_fire: () => album(FIRE, { note: TAP }),
  sq_groves: () => album(GROVES, { note: TAP }),
  sq_now: () => album(NOW, { note: TAP }),
};
