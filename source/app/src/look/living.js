// The living mountain: a photograph for each plant and animal, as high as people find it and in the month they find it most
import { H } from '../chart.js';
import { LZ, img } from '../data.js';
import { canvas, words, alive, MO, MONTH, rng } from '../kit.js';
import { A } from '../tool.js';
import { el } from '../picture.js';

const KINDS = [
  ['', 'Everything'],
  ['f', 'Wildflowers'],
  ['ts', 'Trees and shrubs'],
  ['b', 'Birds'],
  ['m', 'Mammals'],
  ['iw', 'Insects'],
  ['h', 'Reptiles and frogs'],
];
// the belts of the park in feet, as on the Trees page
const BELTS = [
  ['Foothills', 1800, '#6b5a24'],
  ['Lower montane forest', 3900, '#2f5a35'],
  ['Upper montane forest', 6500, '#24504f'],
  ['Subalpine forest', 8000, '#2f4a6b'],
  ['Alpine', 10800, '#5b6478'],
];
const LOW = 1800,
  HIGH = 12200;
const feet = v => v.toLocaleString('en-US') + ' feet';

export function living() {
  const here = alive(),
    all = LZ('sp').sp.filter(s => s.e && s.e[1] != null);
  let kind = innerWidth < 760 ? 'f' : '',
    dots = [],
    g = null,
    card = null,
    lit = null,
    settled = '';
  // the opening page of the section has its name over the top of the picture
  const titled = !!el.bar.querySelector('.over') || !A.panel.childElementCount;
  A.tall(520);
  const faces = new Map(); // species: its round photo
  const box = (W, H) => ({ x0: W < 760 ? 12 : 70, x1: W - 14, y0: W < 760 ? (titled ? 150 : 100) : 78, y1: H - 34 });
  // put every photo at its month and height, then push apart those that lie on each other
  const settle = (W, H) => {
    const L = all.filter(s => !kind || kind.includes(s.g)),
      p = box(W, H),
      r = Math.max(9, Math.min(34, Math.sqrt(((p.x1 - p.x0) * (p.y1 - p.y0) * 0.42) / (L.length * Math.PI)))),
      R = rng(7);
    dots = L.map(s => {
      const total = s.m.reduce((a, b) => a + b, 0);
      // the middle of the season, on a circle, so that December and January are neighbors
      let a = 0,
        b = 0;
      s.m.forEach((v, i) => {
        a += v * Math.cos((i / 12) * 2 * Math.PI);
        b += v * Math.sin((i / 12) * 2 * Math.PI);
      });
      const month = total ? (((Math.atan2(b, a) / (2 * Math.PI)) * 12 + 12) % 12) + 0.5 : 6.5,
        y = p.y1 - ((s.e[1] - LOW) / (HIGH - LOW)) * (p.y1 - p.y0);
      return { s, r, x: p.x0 + (month / 12) * (p.x1 - p.x0) + R(), y: y + R(), home: y };
    });
    for (let k = 0; k < 160; k++) {
      for (let i = 0; i < dots.length; i++)
        for (let j = i + 1; j < dots.length; j++) {
          const a = dots[i],
            b = dots[j],
            dx = b.x - a.x,
            dy = b.y - a.y,
            d = Math.hypot(dx, dy) || 0.01,
            o = r * 2.06 - d;
          if (o <= 0) continue;
          // sideways first: the height is the better measurement
          const ux = ((dx / d) * o) / 2,
            uy = ((dy / d) * o) / 5;
          a.x -= ux;
          b.x += ux;
          a.y -= uy;
          b.y += uy;
        }
      dots.forEach(d => {
        d.y += (d.home - d.y) * 0.03;
        d.x = Math.max(p.x0 + r, Math.min(p.x1 - r, d.x));
        d.y = Math.max(p.y0 - 8, Math.min(p.y1 - r, d.y));
      });
    }
    settled = `${W} ${H} ${kind}`;
  };
  const draw = (x, W, H) => {
    if (settled !== `${W} ${H} ${kind}`) settle(W, H);
    const p = box(W, H),
      Y = ft => p.y1 - ((ft - LOW) / (HIGH - LOW)) * (p.y1 - p.y0);
    x.clearRect(0, 0, W, H);
    // the belts as ridges, one behind the other
    const sky = x.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0a1420');
    sky.addColorStop(1, '#16242b');
    x.fillStyle = sky;
    x.fillRect(0, 0, W, H);
    BELTS.toReversed().forEach(([, from, c], k) => {
      const next = BELTS[BELTS.length - k]?.[1] ?? HIGH,
        top = Y(next),
        shade = x.createLinearGradient(0, top - 20, 0, Y(from) + 60);
      shade.addColorStop(0, c + 'dd');
      shade.addColorStop(1, c + '33');
      x.beginPath();
      x.moveTo(0, H);
      for (let q = 0; q <= W; q += 6)
        x.lineTo(
          q,
          top + Math.sin(q / 83 + k * 2) * 7 + Math.sin(q / 31 + k * 5) * 4 + Math.abs(((q / 19 + k) % 2) - 1) * 4,
        );
      x.lineTo(W, H);
      x.closePath();
      x.fillStyle = shade;
      x.fill();
    });
    dots.forEach(d => {
      const f = faces.get(d.s),
        on = d === lit;
      x.globalAlpha = lit && !on ? 0.45 : 1;
      if (f) x.drawImage(f, d.x - d.r, d.y - d.r, d.r * 2, d.r * 2);
      x.beginPath();
      x.arc(d.x, d.y, d.r, 0, 7);
      if (!f) {
        x.fillStyle = 'rgba(255,255,255,.14)';
        x.fill();
      }
      x.lineWidth = on ? 3 : 1;
      x.strokeStyle = on ? '#ffd98a' : 'rgba(255,255,255,.55)';
      x.stroke();
    });
    x.globalAlpha = 1;
    // a height that would stand under the name of the section is left to the legend
    if (W > 760)
      BELTS.filter(([, from]) => !titled || Y(from) > el.bar.offsetHeight).forEach(([, from]) =>
        words(x, from.toLocaleString('en-US'), p.x0 - 8, Y(from) + 5, {
          s: 15,
          a: 'right',
          c: '#dfeaf0',
          halo: 'rgba(8,16,20,.7)',
        }),
      );
    if (lit) {
      // how high and how low it is found
      const [a, , b] = lit.s.e;
      x.strokeStyle = '#ffd98a';
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(p.x0, Y(a));
      x.lineTo(p.x0, Y(b));
      x.stroke();
    }
    MO.forEach((m, i) => {
      if (W < 760 && i % 2) return;
      words(x, m, p.x0 + ((i + 0.5) / 12) * (p.x1 - p.x0), H - 10, {
        s: 15,
        a: 'center',
        c: '#dfeaf0',
        halo: 'rgba(8,16,20,.7)',
      });
    });
  };
  A.pane(h => {
    g = canvas(h, draw, { 'aria-label': 'Photographs of Yosemite plants and animals arranged by elevation and peak observation month' });
    card = H('div', { class: 'living-card', hidden: '' }, h);
  }, 'opener');
  const headline = () => {
    const n = kind ? all.filter(s => kind.includes(s.g)).length : all.length;
    A.read(
      `${n} species on one mountain`,
      'Higher on the chart means higher elevation in the park. Left to right runs from January to December.',
    );
  };
  headline();
  A.seg(KINDS, kind, v => {
    kind = v;
    show(null);
    headline();
    g.redraw();
  });
  A.legend(
    BELTS.map(([l, from, c]) => ({ c, l: `${l}, from ${feet(from)}` })),
    1,
  );
  A.note(
    'Each photo sits at the median elevation and peak season of observations shared on iNaturalist, nudged slightly so all remain visible. The chart reflects when and where visitors look, not actual population size. Select a photo to open its profile.',
  );
  A.table(
    ['Species', 'Typical low elevation (feet)', 'Typical high elevation (feet)', 'Median elevation (feet)', 'Peak observation month'],
    all.map(s => [s.n, s.e[0], s.e[2], s.e[1], MONTH[s.m.indexOf(Math.max(...s.m))]]),
    'the list',
  );
  function show(d) {
    if (d === lit) return;
    lit = d;
    card.hidden = !d;
    g.redraw();
    if (!d) return;
    card.textContent = '';
    H('img', { src: d.s.p, alt: '' }, card);
    H('strong', {}, card, d.s.n);
    H('span', {}, card, `${d.s.e[0].toLocaleString('en-US')} to ${feet(d.s.e[2])}`);
    H('span', {}, card, `Most observations in ${MONTH[d.s.m.indexOf(Math.max(...d.s.m))]}`);
    H('span', {}, card, `Photo: ${d.s.by}, ${d.s.l.replace(/^CC-/, 'CC ')}`);
    const w = card.offsetWidth,
      h = card.offsetHeight,
      left = d.x + d.r + 12 + w > g.W ? d.x - d.r - 12 - w : d.x + d.r + 12;
    card.style.left = Math.max(6, left) + 'px';
    card.style.top = Math.max(6, Math.min(g.H - h - 6, d.y - h / 2)) + 'px';
  }
  const under = e => {
    const [px, py] = g.pos(e);
    return dots.find(d => Math.hypot(d.x - px, d.y - py) < d.r) || null;
  };
  g.cv.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const d = under(e);
    g.cv.style.cursor = d ? 'pointer' : '';
    show(d);
  });
  g.cv.addEventListener('pointerleave', () => show(null));
  g.cv.addEventListener('click', e => {
    const d = under(e);
    // a finger sees the card first, and opens the page with a second touch
    if (d && d === lit) A.go('now.' + d.s.id);
    else show(d);
  });
  // cut the photos to circles a few at a time, so that the page stays quick
  (async () => {
    for (let i = 0; i < all.length; i += 20) {
      await Promise.all(
        all.slice(i, i + 20).map(async s => {
          const p = await img(s.p),
            c = document.createElement('canvas'),
            x = c.getContext('2d');
          c.width = c.height = 128;
          x.arc(64, 64, 64, 0, 7);
          x.clip();
          const q = Math.min(p.width, p.height);
          x.imageSmoothingQuality = 'high';
          x.drawImage(p, (p.width - q) / 2, (p.height - q) / 2, q, q, 0, 0, 128, 128);
          faces.set(s, c);
        }),
      );
      if (!here()) return;
      g.redraw();
    }
  })();
}
