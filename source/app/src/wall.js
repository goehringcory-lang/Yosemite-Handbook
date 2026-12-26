// Landing page for a group of tabs: one tile for each page, with a picture or its best number
import { H } from './chart.js';
import { LZ } from './data.js';
import { get } from './guide.js';
import { credit } from './meet.js';
import { env } from './kit.js';
import { A } from './tool.js';
import { pictureOf, creditOf, miniature } from './history/visuals.js';
import { DRAWN } from './look/tiles.js';
import { Dome, sky } from './night/dome.js';
import { at } from './night/ephemeris.js';
// where each tile finds its picture: a file and a key, or a piece of a map in kilometers [x0,z0,x1,z1]
const PIC = {
  making: ['form', 'still'],
  rock: ['pics', 'elcap'],
  ice: ['im', 'lyell'],
  rockfall: ['pics', 'brothers'],
  birds: ['sp', 'Cyanocitta stelleri'],
  forest: ['sp', 'Juniperus grandis'],
  rivers: ['pics', 'vernal'],
  night: ['sky', 'glacier'],
  fire: ['im', 'summer', [2, 24, 24, 40]],
  plants: ['hero', 'oakleaf'],
  meadows: ['meadow'],
  mammals: ['hero', 'pika'],
  water: ['hero', 'frog'],
  pictures: ['pics', 'union'],
  oldvillage: ['hist', 'w_hotel'],
  lives: ['pics', 'fiskes'],
  roads: ['hist', 'r_wawona'],
  army: ['stereo', 'cav'],
  names: ['old', '', [24, 45, 40, 56.5]],
  timeline: ['hist', 'r_monarch'],
  battalion: ['hist', 's_tenaya'],
  grant: ['hist', 'w_valley'],
  muir: ['pics', 'muir'],
  park: ['hist', 's_meadow'],
  club: ['hist', 'c_walk'],
  borders: ['map', ['1905', '1890']],
  hetch: ['hist', 'hh_yosemite'],
  mather: ['hist', 'p_guide'],
  rangers: ['hist', 'p_patrol'],
  minds: ['pics', 'artist'],
  people: ['stereo', 'nevada'],
  climbing: ['pics', 'elcap2'],
  small: ['sp', 'Adelpha californica'],
  first: ['pics', 'fiske'],
  sat: ['two', ['wet', 'summer'], [20, 36, 48, 56]],
  oldmap: ['old', '', [22, 46, 36, 56]],
  lidar: ['lid', '', [24, 48.5, 33, 55]],
  place: ['im', 'summer', [22, 37, 46, 53]],
  craft: ['hist', 'p_guide'],
  seq_clark: ['hist', 'r_clark'],
  seq_emblem: ['hero', 'sq_cones_hand'],
  seq_cone: ['hero', 'sq_cone_palm'],
  seq_fire: ['hero', 'sq_seedlings_fire'],
  seq_groves: ['hero', 'sq_tunnel_tree'],
  seq_future: ['hero', 'sq_grizzly'],
};
// for some photographs, the part that shows the animal above the words: left, top, width, height in pixels
const crop = {
  bear: [170, 440, 680, 400],
  falcon: [60, 86, 1060, 840],
  fisher: [150, 350, 610, 484],
  eye: [60, 90, 1000, 790],
};
const pos = {
  muir: '50% 18%',
  roads: '50% 78%',
  army: '50% 30%',
  bear: '50% 40%',
  sequoia: '50% 40%',
  owl: '45% 35%',
  granary: '50% 40%',
  nutcracker: '70% 20%',
  deer: '50% 25%',
  meadows: '86% 50%',
  dipper: '35% 25%',
  snowplant: '50% 45%',
  bats: '50% 45%',
};
const cut = (b, im, x, y, w, h) => {
  const c = H('canvas', { 'aria-hidden': 'true' }, b);
  c.width = 640;
  c.height = Math.round((640 * h) / w);
  c.getContext('2d').drawImage(im, x, y, w, h, 0, 0, c.width, c.height);
  return c;
};
const late = (b, src, f) => {
  const i = new Image();
  i.onload = () => b.prepend(f(i));
  i.src = src;
};
export function art(b, id, c, D) {
  if (DRAWN[id]) return DRAWN[id](b, D);
  if (c.tile) {
    if (!c.pict) b.classList.add('num');
    c.tile(b, D);
    return;
  }
  const q = c.pics ? ['hero', c.pics[0]] : PIC[id];
  if (!q) {
    b.classList.add('num');
    if (c.glance) {
      const n = H('span', { class: 'tn' }, b);
      H('em', {}, n, c.glance[0][0]);
      H('small', {}, n, c.glance[0][1]);
    }
    return;
  }
  const [f, k, box] = q;
  if (f === 'form') {
    H('img', { src: LZ('form')[k], alt: '' }, b);
    b.classList.add('double');
    return;
  }
  if (f === 'meadow') {
    H('img', { src: LZ('meadowpics').dry, alt: '', style: `object-position:${pos[id]}` }, b);
    return;
  }
  if (f === 'sp') {
    H('img', { src: LZ('sp').sp.find(x => x.s === k).p, alt: '' }, b);
    return;
  }
  // the summer Milky Way over one of the skylines
  if (f === 'sky') {
    b.classList.add('wide3');
    const cv = H('canvas', { width: 1400, height: 420, 'aria-hidden': 'true' }, b);
    sky().then(d => {
      const dome = new Dome(d);
      Object.assign(dome, { spot: d.spots[k], ms: at(2027, 6, 5, 23), az: 176, alt: 24, fov: 92 });
      dome.lines = dome.names = dome.marks = dome.compass = false;
      dome.draw(cv.getContext('2d'), 1400, 420);
    });
    return;
  }
  // the borders of two years on the relief map
  if (f === 'map') {
    miniature({ show: [f, ...k] }, H('canvas', { width: 640, height: 420, 'aria-hidden': 'true' }, b));
    return;
  }
  if (f === 'hero' || f === 'pics' || f === 'stereo' || f === 'hist') {
    const p = pictureOf(f, k);
    if (crop[id]) {
      late(b, p.u, i => cut(H('span'), i, ...crop[id]));
      return;
    }
    const i = H('img', { src: p.u || p.l, alt: '', loading: 'lazy', decoding: 'async' }, b);
    if (pos[id]) i.style.objectPosition = pos[id];
    return;
  }
  // the same ground twice, winter on the left and summer on the right
  if (f === 'two') {
    const c = H('canvas', { 'aria-hidden': 'true' }, b),
      x = c.getContext('2d'),
      im = D.im[k[0]],
      s = im.width / 62,
      sy = im.height / 81,
      [a, z, a2, z2] = box;
    c.width = 800;
    c.height = Math.round((800 * (z2 - z)) / (a2 - a));
    k.forEach((n, j) =>
      x.drawImage(
        D.im[n],
        (a + (j * (a2 - a)) / 2) * s,
        z * sy,
        ((a2 - a) / 2) * s,
        (z2 - z) * sy,
        j * 400,
        0,
        400,
        c.height,
      ),
    );
    x.fillStyle = '#fff';
    x.fillRect(398, 0, 4, c.height);
    return;
  }
  if (f === 'im') {
    const im = D.im[k];
    box
      ? cut(
          b,
          im,
          (box[0] / 62) * im.width,
          (box[1] / 81) * im.height,
          ((box[2] - box[0]) / 62) * im.width,
          ((box[3] - box[1]) / 81) * im.height,
        )
      : cut(b, im, 0, 0, im.width, im.height);
    return;
  }
  if (f === 'old') {
    const o = LZ('old');
    late(b, o.img, i => {
      const [a, z, a2, z2] = box.map(v => v * 50);
      return cut(H('span'), i, a, z, a2 - a, z2 - z);
    });
    return;
  }
  if (f === 'lid') {
    const o = LZ('lid'),
      x0 = o.box[0] / 1000 - 242.5,
      z0 = 4231 - o.box[3] / 1000;
    late(b, o.hs, i => {
      const s = i.width / ((o.box[2] - o.box[0]) / 1000),
        [a, z, a2, z2] = box;
      return cut(H('span'), i, (a - x0) * s, (z - z0) * s, (a2 - a) * s, (z2 - z) * s);
    });
  }
}
// the picture for a printed sheet, if this page has a real photograph
export function photo(c) {
  const q = c.pics ? ['hero', c.pics[0]] : PIC[c.id] || [],
    p = ['hero', 'pics', 'hist'].includes(q[0]) && pictureOf(q[0], q[1]);
  return p
    ? {
        u: p.u,
        w: p.w,
        h: p.h,
        t: q[0] === 'hero' ? `${c.pics ? c.name + '. ' : ''}${credit(p, q[1])}.` : creditOf(q[0], q[1]) + '.',
      }
    : null;
}
// the tiles of some pages
function tiles(host, ids, name) {
  const w = H('div', { class: `wall n${ids.length} of-${name}` }, host);
  ids.forEach(id => {
    const c = get(id),
      b = H('button', { type: 'button', class: `tile is-${id}` }, w);
    art(b, id, c, env.D);
    const s = H('span', { class: 'tx' }, b);
    H('strong', {}, s, c.nav);
    // under a picture stands the first number of the page; where the tile already shows a number, the second one
    const q = c.glance && c.glance[b.classList.contains('num') ? 1 : 0],
      line = H('span', {}, s, q ? '' : c.short);
    if (q) {
      H('b', {}, line, q[0]);
      line.append(' ' + q[1]);
    }
    b.addEventListener('click', () => A.go(id));
  });
}
// all the pages of a section, in its parts
export function wall(host, g) {
  g.parts.forEach(([title, ids]) => {
    if (title) H('h2', { class: 'wall-h' }, host, title);
    tiles(host, ids, g.id);
  });
}
