// "What tree is this?": say what the leaf looks like, set the elevation, and see which trees it can be.
// The chances come from the field plots. Needles, leaves and cones lie side by side at one scale.
import { H } from '../chart.js';
import { env } from '../kit.js';
import { data, at, nameOf, soft, feet, about, zoneAt } from './zones.js';
import { SPEC, ICON, lay } from './specimen.js';
import { ribbon } from './ribbon.js';
import { card, range } from './card.js';

// icon, label, the words in a sentence, and the trees from the lowest to the highest
const KINDS = [
  ['three', '3 needles in a bundle', 'three-needle pine', ['gra', 'kno', 'pon', 'jef']],
  ['five', '5 needles in a bundle', 'five-needle pine', ['sug', 'wwp', 'wbp']],
  ['two', '2 needles, or 1', 'pine with one or two needles', ['pin', 'lod']],
  ['single', 'Single needles', 'tree with single needles', ['nut', 'dfi', 'wfi', 'rfi', 'hem']],
  ['scales', 'Scales', 'tree with scales', ['ced', 'seq', 'jun']],
  ['oak', 'Oak leaf', 'oak', ['ilo', 'blu', 'vlo', 'clo', 'blo']],
  ['broad', 'Other broad leaf', 'broadleaf tree other than an oak', ['buc', 'map', 'ald', 'bay', 'cot', 'dog', 'asp']],
];
// the mark that settles it
const CHECK = {
  gra: 'The trunk forks, the crown is thin and gray, and the heavy cone has claws.',
  kno: 'The cones stay shut and cling to the trunk and branches for years.',
  pon: 'Cone prickles point outward and feel sharp to the touch.',
  jef: 'Cone prickles curve inward, making the cone gentle to hold; bark smells sweet.',
  sug: 'The longest cones of any pine, hanging from the tips of long, level limbs.',
  wwp: 'A slim, curved cone, about half as long as a sugar pine’s.',
  wbp: 'A purple cone that never opens by itself. Often several stems from one root.',
  lod: 'The only pine here with two needles. Thin, scaly bark.',
  pin: 'One round, stiff needle. Very rare in the park.',
  nut: 'Needle tips prick like pins; the seed resembles a green plum.',
  dfi: 'Three-pointed tags stick out between the scales of the cone.',
  wfi: 'Flat needles in two neat rows. Gray bark.',
  rfi: 'Needles curve up like hockey sticks. Dark red bark.',
  hem: 'The top of the tree droops. The needles stand like small stars.',
  ced: 'Flat sprays that smell of pencils. The cone opens like a duck’s bill.',
  seq: 'Sharp scales all around the twig. It grows wild in only three groves.',
  jun: 'Blue-black berry-like cones and a stout trunk anchored on bare granite.',
  ilo: 'Shiny above and yellow-green below. A pointed acorn in a scaly cup.',
  blu: 'Blue-green, with a wavy or smooth edge. Pale, flaky bark.',
  vlo: 'Deep, round lobes with no bristles. A long acorn.',
  clo: 'Golden dust under young leaves, and golden wool on the cup.',
  blo: 'A bristle at the tip of every lobe. A deep cup.',
  buc: 'Five leaflets, like a hand. Bare by late summer.',
  map: 'The biggest leaf of all, up to a foot wide.',
  ald: 'A saw-toothed edge, tiny woody cones, and water close by.',
  bay: 'Crush a leaf. It smells sharply of camphor.',
  cot: 'Dark above and silvery below. Cotton flies in midsummer.',
  dog: 'Leaf veins curve smoothly toward the tip; tight clusters of red seeds appear in fall.',
  asp: 'A round leaf on a flat stem. It trembles in the lightest wind.',
};
const SPOTS = [
  ['El Portal', 2000],
  ['Hetch Hetchy', 3850],
  ['Yosemite Valley', 4000],
  ['Wawona', 4000],
  ['Mariposa Grove', 5900],
  ['Crane Flat', 6200],
  ['Glacier Point', 7200],
  ['White Wolf', 7900],
  ['Tenaya Lake', 8150],
  ['Tuolumne Meadows', 8600],
  ['Tioga Pass', 9950],
];
const PAPER = '#f6f0e2';

export function keyed() {
  const { A } = env,
    d = data();
  const parts = {},
    phone = () => innerWidth <= 700;
  let kind = KINDS[0],
    e = 7000;
  if (phone()) A.tall(520);
  A.room(340);

  A.pane(host => {
    parts.host = host;
    parts.table = H('div', { class: 'specs' }, host);
  }, 'treekey');
  const chips = H('div', { class: 'treechips leafs', role: 'group', 'aria-label': 'What the leaf looks like' }, document.querySelector('#ctl'));
  KINDS.forEach(k => {
    const b = H('button', { type: 'button', 'data-c': k[0] }, chips),
      cv = H('canvas', { 'aria-hidden': 'true', width: 68, height: 60 }, b),
      x = cv.getContext('2d');
    x.scale(2, 2);
    lay(x, ICON[k[0]], 17, 28, 8.8);
    b.append(k[1]);
    b.addEventListener('click', () => {
      kind = k;
      lines();
      show();
    });
  });
  parts.ribbon = ribbon(document.querySelector('#ctl'), v => {
    e = v;
    spot.value = '';
    show();
  });
  const spot = A.select('Where are you?', [['', 'Pull the ribbon, or pick a place'], ...SPOTS.map(([n, v], i) => [i, `${n}, ${feet(v)} feet`])], '', i => {
    if (i === '') return;
    e = SPOTS[i][1];
    show();
  });
  // the leaves first, then the place, then the ribbon
  const ctl = document.querySelector('#ctl');
  ctl.prepend(chips);
  ctl.append(ctl.querySelector('.rib'));
  A.note('Based on 711 field plots surveyed from 1988 to 1999. Leaves and cones are drawn to a single scale, in inches.');
  // every card again when the room for it changes
  const watch = new ResizeObserver(() => paint());
  watch.observe(parts.table);
  A.on(() => {
    watch.disconnect();
    card(parts.host, null);
  });
  lines();
  show();

  // ---------- the cards of one kind of leaf
  function lines() {
    [...chips.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.c === kind[0]));
    parts.table.textContent = '';
    card(parts.host, null);
    parts.cards = kind[3].map(k => {
      const b = H('button', { type: 'button', class: 'spec', 'data-k': k }, parts.table),
        paper = H('canvas', { 'aria-hidden': 'true' }, H('span', { class: 'paper' }, b));
      const w = H('span', { class: 'say' }, b);
      H('b', {}, w, nameOf(k));
      const odds = H('span', { class: 'odds' }, w);
      const bar = H('i', {}, odds),
        num = H('em', {}, w);
      H('small', {}, w, CHECK[k]);
      b.addEventListener('click', () => card(parts.host, k, () => card(parts.host, null)));
      return { k, b, paper, bar, num };
    });
    A.table(
      ['Elevation, feet', ...kind[3].map(k => nameOf(k) + ', % of plots')],
      d.sp.pon.f.map((_, i) => [feet(d.b[0] + i * d.b[1]), ...kind[3].map(k => d.sp[k].f[i])]).filter((_, i) => i && i < 45),
    );
  }
  // ---------- the chances at this height
  function show() {
    const share = kind[3].map(k => at(d.sp[k].f, e)),
      all = share.reduce((a, b) => a + b, 0),
      odds = all >= 0.4 ? hundred(share) : share.map(() => 0),
      order = odds.map((v, i) => [v, kind[3][i]]).sort((a, b) => b[0] - a[0]),
      [[most, first], [next, second] = [0, null]] = order,
      a = /^[aeiou]/.test(kind[2]) ? 'an' : 'a';
    parts.ribbon.show(e);
    parts.cards.forEach((c, i) => {
      const v = odds[i];
      c.bar.style.width = v + '%';
      c.num.textContent = v ? `${v} of 100` : all < 0.4 ? 'Not here' : 'Not seen here';
      c.b.classList.toggle('best', v > 0 && v === most);
      c.b.classList.toggle('off', !v);
      c.b.hidden = !v && (phone() ? all >= 0.4 : kind[3].length > 5);
      c.b.setAttribute('aria-label', `${nameOf(c.k)}, ${c.num.textContent}`);
    });
    const open = parts.cards.filter(c => !c.b.hidden).length;
    parts.table.style.setProperty('--n', Math.max(kind[3].length > 5 ? 3 : 1, open));
    parts.table.classList.toggle('many', open > 3);
    const high = `${about(e)} feet`;
    if (all < 0.4) {
      const seen = d.sp.pon.f.map((_, i) => kind[3].some(k => d.sp[k].f[i] >= 0.4)),
        top = d.b[0] + seen.lastIndexOf(true) * d.b[1],
        low = d.b[0] + seen.indexOf(true) * d.b[1];
      A.read(
        `No ${kind[2]} at ${high}`,
        e > top ? `Field crews recorded none above about ${about(top, 100)} feet.` : `Field crews recorded none below about ${about(low, 100)} feet.`,
      );
    } else {
      const words = most >= 95 ? 'Almost surely ' : most >= 75 ? 'Most likely ' : most >= 58 ? 'Probably ' : '';
      A.read(
        words ? words + soft(first) : `${cap(soft(first))} or ${soft(second)}`,
        all < 4
          ? `Crews seldom recorded ${a} ${kind[2]} near ${high}. When they did, ${most} times in 100 it was ${soft(first)}.`
          : `When crews recorded ${a} ${kind[2]} near ${high}, ${most} times in 100 it was ${soft(first)}.`,
      );
    }
    const head = document.querySelector('#read');
    parts.host.style.setProperty('--rt', head.offsetTop + head.offsetHeight + 8 + 'px');
    paint();
  }
  // ---------- needles and cones on paper, with a ruler
  function paint() {
    const open = parts.cards.filter(c => !c.b.hidden);
    if (!open.length) return;
    const dpr = Math.min(2, devicePixelRatio || 1),
      sizes = open.map(c => [c.paper.parentNode.clientWidth, c.paper.parentNode.clientHeight]),
      least = i => Math.min(...sizes.map(s => s[i]));
    if (least(0) < 40 || least(1) < 40) return;
    // one scale for all of them, so that the cones can be compared
    const rule = 26,
      u = Math.min((least(1) - 24) / Math.max(...open.map(c => SPEC[c.k][1])), (least(0) - rule - 12) / Math.max(...open.map(c => SPEC[c.k][0]))),
      step = [0.5, 1, 2, 5, 10].find(s => s * u >= 30);
    for (const [i, c] of open.entries()) {
      const [W, Hh] = sizes[i],
        key = [W, Hh, u.toFixed(3), dpr].join();
      if (c.drawn === key) continue;
      c.drawn = key;
      c.paper.width = W * dpr;
      c.paper.height = Hh * dpr;
      const x = c.paper.getContext('2d'),
        floor = Hh - 9;
      x.scale(dpr, dpr);
      x.fillStyle = PAPER;
      x.fillRect(0, 0, W, Hh);
      // the ruler on the left, one mark for each inch
      x.strokeStyle = '#8a7b5c';
      x.fillStyle = '#5c5038';
      x.font = "600 15px 'Source Sans 3',sans-serif";
      x.lineWidth = 1;
      const parts = step >= 5 ? 5 : 2;
      x.beginPath();
      for (let n = 0; (n * step * u) / parts < floor - 4; n++) {
        const b = Math.round(floor - (n * step * u) / parts) + 0.5,
          big = n % parts === 0;
        x.moveTo(0, b);
        x.lineTo(big ? 8 : 5, b);
      }
      x.stroke();
      for (let v = step; v * u < floor - 8; v += step) x.fillText((v === 0.5 ? '½' : v) + (v === step ? ' in' : ''), 11, floor - v * u + 5);
      x.strokeStyle = '#d9ceb4';
      x.beginPath();
      x.moveTo(rule, floor + 0.5);
      x.lineTo(W - 6, floor + 0.5);
      x.stroke();
      lay(x, SPEC[c.k], rule + (W - rule) / 2, floor, u);
    }
  }
}
const cap = s => s[0].toUpperCase() + s.slice(1);
// shares as whole numbers that add up to 100
const hundred = list => {
  const all = list.reduce((a, b) => a + b, 0),
    exact = list.map(v => (100 * v) / all),
    out = exact.map(Math.floor),
    left = 100 - out.reduce((a, b) => a + b, 0);
  const rest = exact.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0]);
  for (let i = 0; i < left; i++) out[rest[i][1]]++;
  return out;
};
