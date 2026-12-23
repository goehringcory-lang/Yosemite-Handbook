// The pictures of the Giant sequoias section: one story in pictures for each page.
import { album } from '../history/album.js';
import { rng } from '../kit.js';

const TAP = 'Tap a picture to look closer.';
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
  x.fillText('200 seeds. A drawing, not to scale.', W / 2, H - 12);
}

const CLARK = [
  old('r_clark', 'Galen Clark', 'The first guardian of the Yosemite Grant, from 1866 to 1880 and again from 1889.'),
  {
    show: [
      'words',
      '“I went to the mountains to take my chances of dying or growing better, which I thought were about even.”',
      'Galen Clark',
    ],
    t: 'Why he came',
    p: 'He moved to the mountains with a lung disease, and lived more than fifty years longer.',
    link: ['Source: Wikipedia, Galen Clark', 'https://en.wikipedia.org/wiki/Galen_Clark'],
  },
  photo('clark_tree', 'The Galen Clark Tree', 'A giant sequoia in the Mariposa Grove carries his name. Here it stands in burned forest.'),
  number('1864', 'a law sets aside the Valley and the Mariposa Grove', 'Held for public use', 'President Lincoln signed the law on June 30, during the Civil War.'),
];

const EMBLEM = [
  photo('cones_hand', 'The cone on the hat band', 'Around 1920 the National Park Service took the giant sequoia cone as its emblem.'),
  number('1930', 'sequoia cones on the ranger’s hat band', 'The hat band', 'Tooled leather with cones and foliage, and a metal cone at each end: silver at first, brass today.'),
  number('1940', 'the uniform belt, tooled the same way', 'The belt', 'It was written into the uniform rules, and it is still worn.'),
  number('1951', 'the arrowhead is approved', 'The arrowhead', 'A sequoia, a bison, a snowy mountain and water inside an arrowhead. It became a patch in 1952.'),
  number('0', 'sequoias on the ranger badge', 'Not on the badge', 'The badge is a gold shield with the buffalo seal of the Department of the Interior.'),
];

const CONES = [
  photo('cones_hand', 'Small enough to hold', 'Two cones in one hand. Between the scales of each one lie about 200 seeds.'),
  photo('cones_green', 'Green and shut', 'Cones take two seasons to ripen. Then they can wait on the branch, still green, for years.'),
  photo('cone_palm', 'A dry cone', 'As a cone dries, its scales pull apart.'),
  photo('cone_open', 'On the forest floor', 'An open cone among the needles and twigs.'),
  photo('cone_seeds_hand', 'What opens them', 'Heat from a fire, a Douglas squirrel, a small beetle, or a break in wind or snow.'),
  photo('cone_cache', 'A pile of cones', 'A Douglas squirrel can cut hundreds of cones in less than an hour.'),
  {
    show: ['draw', seeds, 'Two hundred seeds, drawn'],
    t: 'One cone’s worth',
    p: 'About 200 seeds, each like a flake of oatmeal. It takes about 5,000 of them to make an ounce.',
  },
];

const FIRE = [
  photo('seedlings_fire', 'After a fire', 'Young sequoias coming up thick where a fire burned.'),
  photo('seedling', 'One seedling', 'A seed needs to touch soil. Seedlings are far more common on burned ground than on a thick forest floor.'),
  { show: ['hero', 'sequoia'], t: 'The old tree lives on', p: 'Thick bark with almost no resin protects it. Fire burned into this one, and it is still standing.' },
  number('15 to 17 years', 'between fires at the foot of one tree, before fires were stopped', 'How often fire came', 'Scientists read it from scars in the rings.'),
];

const GROVES = [
  photo('tunnel_tree', 'The California Tunnel Tree', 'Cut in 1895. The tree is alive, and you can walk through it.'),
  old('r_wawona', 'The Wawona Tree', 'Cut through in 1881. It fell in the winter of 1968 to 1969.'),
  old('r_monarch', 'The Fallen Monarch', 'A stage and its team stand on a tree that was already down when the first photographers came.'),
  old('r_merced', 'The Merced Grove', 'A stage beside one of the trees, in a grove that people now reach on foot.'),
  old('r_grove', 'On the Mariposa Grove road', 'Visitors came by stage. Roads inside the grove have since become trails.'),
];

const NOW = [
  photo('grizzly', 'The Grizzly Giant', 'Every full-grown sequoia in the Mariposa Grove lived through the Washburn Fire of 2022.'),
  number('1 in 6', 'large sequoias killed by wildfire since 2015', 'What has been lost', 'Most of them died in 2020 and 2021, in groves south of Yosemite.'),
  number('82%', 'of the groves’ area burned from 2015 to 2024', 'More fire than before', 'In the hundred years before, it was 24%.'),
  number('65,000', 'seedlings planted in one southern grove in 2024', 'Planting', 'Where fire left few seedlings, crews have planted. Some people argue against it, above all in wilderness.'),
];

export const SEQ_SCENES = {
  sq_clark: () => album(CLARK, { note: TAP }),
  sq_emblem: () => album(EMBLEM, { note: TAP }),
  sq_cones: () => album(CONES, { note: TAP }),
  sq_fire: () => album(FIRE, { note: TAP }),
  sq_groves: () => album(GROVES, { note: TAP }),
  sq_now: () => album(NOW, { note: TAP }),
};
