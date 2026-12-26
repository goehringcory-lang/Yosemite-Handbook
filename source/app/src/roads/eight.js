// Eight roads around the park, on a model of the Sierra Nevada that was rendered in Blender. Lights stand on each road where
// the birds of an average June morning were counted. scripts/bird_survey/block.py holds the scene.
import { H, tip, fmt } from '../chart.js';
import { img } from '../data.js';
import { alive, calm, canvas, clamp, css, env, headRoom, words } from '../kit.js';
import { picker } from '../picker.js';
import { birds, face, headFace, inText, many, survey } from './common.js';

const LAND = {
    oak: ['Oak foothills', '#ffbe4d'],
    fir: ['Forest', '#7ff0a0'],
    high: ['High country', '#9fdcff'],
    pine: ['East side pine forest', '#c9f27a'],
    sage: ['Sagebrush', '#f3a6ff'],
  },
  // over the mountains: from the foothills in the west to the desert in the east. Where the name stands: right, down
  ROADS = {
    'Bass Lake': ['oak', 0.05, 0.05],
    Coulterville: ['oak', 0.055, 0.03],
    Wawona: ['oak', -0.02, 0.055],
    Strawberry: ['fir', 0.0, 0.055],
    'Tuolumne Grove': ['fir', 0.075, 0.02],
    Dardanelle: ['high', -0.03, 0.06],
    Crestview: ['pine', 0.065, 0.02],
    Bodie: ['sage', -0.065, -0.02],
  },
  KINDS = [
    ['Foothills', ['Acorn Woodpecker', 'Spotted Towhee', 'Oak Titmouse', 'California Scrub-Jay', 'Lesser Goldfinch', 'California Quail', 'Wrentit', 'White-throated Swift']],
    ['Forest', ['Dark-eyed Junco', 'Western Tanager', 'Hermit Warbler', 'Red-breasted Nuthatch', 'Steller’s Jay', 'Yellow-rumped Warbler', 'Black-headed Grosbeak', 'American Robin', 'Mountain Chickadee']],
    ['High country', ['Fox Sparrow', 'Cassin’s Finch', 'White-crowned Sparrow', 'Clark’s Nutcracker', 'Mountain Bluebird']],
    ['Sagebrush', ['Green-tailed Towhee', 'Brewer’s Sparrow', 'Sage Thrasher', 'Rock Wren', 'Brewer’s Blackbird', 'Pinyon Jay']],
  ]; // prettier-ignore

// where most of the birds at one stop belong to one kind
const TOWERS = [
  ['Coulterville', 10, 'Cliff swallows'],
  ['Wawona', 7, 'White-throated swifts'],
];

const feet = r => [Math.min(...r.ft), Math.max(...r.ft)].map(v => fmt(Math.round(v / 100) * 100)).join(' to ');
const list3 = a => `${a[0]}, ${a[1]}, and ${a[2]}`;

export async function eight() {
  const { A } = env,
    open = alive(),
    R = survey(),
    roads = Object.keys(ROADS).map(name => ({ ...R.roads.find(r => r.name === name), land: ROADS[name][0] })),
    tall = R.block.size[1] / R.block.size[0];
  A.tall(560);
  A.room(480);
  let bird = null, // null: every bird
    road = null,
    grown = 1,
    raf = 0,
    ground = null,
    g,
    spot = null;
  const rows = new Map();

  // birds counted at each stop on all mornings together, and birds on an average morning
  const counted = r => (bird ? r.seen[R.birds.indexOf(bird)] || Array(50).fill(0) : r.all),
    total = r => counted(r).reduce((a, b) => a + b, 0) / r.runs;
  // as many lights as birds on an average morning. A light stands where the count reaches the next whole bird
  const lights = r => {
    let left = r.runs / 2;
    return counted(r).map(v => {
      left += v;
      const n = Math.floor(left / r.runs);
      left -= n * r.runs;
      return n;
    });
  };

  function draw(x, W, Hh) {
    x.clearRect(0, 0, W, Hh);
    const phone = innerWidth <= 900,
      top = phone ? headRoom() : 6,
      w = Math.min(W - 8, (Hh - top - 8) / tall),
      h = w * tall,
      p = (spot = { x: (W - w) / 2, y: top + (Hh - top - h) / 2, w, h });
    x.imageSmoothingQuality = 'high';
    if (ground) x.drawImage(ground, p.x, p.y, w, h);
    const at = (a, b) => [p.x + (a / 1e4) * w, p.y + (b / 1e4) * h];
    // the border of the park, where no mountain hides it
    const line = (flat, style, width) => {
      x.strokeStyle = style;
      x.lineWidth = width;
      x.lineJoin = x.lineCap = 'round';
      x.beginPath();
      let on = false;
      for (let i = 0; i < flat.length; i += 3) {
        const [a, b] = at(flat[i], flat[i + 1]);
        if (!flat[i + 2]) on = false;
        else if (on) x.lineTo(a, b);
        else {
          x.moveTo(a, b);
          on = true;
        }
      }
      x.stroke();
    };
    line(R.block.park, 'rgba(8,14,16,.5)', w > 600 ? 4 : 2.4);
    line(R.block.park, 'rgba(255,255,255,.85)', w > 600 ? 1.5 : 1);
    const size = clamp(w / 72, 10, 13.5),
      place = (name, dx, dy, text = name) => {
        const [a, b] = at(...R.block.spots[name]);
        words(x, text, a + dx * w, b + dy * w, { s: size, w: 600, a: 'center', c: 'rgba(255,255,255,.92)', halo: 'rgba(8,16,20,.62)' });
      }; // prettier-ignore
    if (w > 460) {
      place('Mono Lake', 0.0, 0.006);
      place('Yosemite Valley', 0.045, 0, 'Yosemite National Park');
    }
    // the roads from the back to the front, each with its lights
    const r = clamp((w / 936) * (bird ? 2.9 : 1.75), bird ? 1.5 : 0.85, 3.4);
    [...roads]
      .sort((a, b) => a.at[1] - b.at[1])
      .forEach(q => {
        const [, color] = LAND[q.land],
          faint = road && road !== q;
        x.globalAlpha = faint ? 0.28 : bird && total(q) < 0.5 ? 0.6 : 1;
        line(q.line, 'rgba(6,12,14,.75)', Math.max(3, w / 230));
        line(q.line, color, Math.max(1.4, w / 560));
        const n = lights(q),
          stops = n.map((v, s) => [v, ...at(q.at[s * 3], q.at[s * 3 + 1])]).sort((a, b) => a[2] - b[2]);
        for (const [v, a, b] of stops)
          for (let k = 0; k < v * grown; k++) {
            const y = b - r * 1.2 - k * r * 2.15;
            x.fillStyle = 'rgba(6,12,14,.6)';
            x.beginPath();
            x.arc(a, y, r + 0.8, 0, 7);
            x.fill();
            x.fillStyle = color;
            x.beginPath();
            x.arc(a, y, r, 0, 7);
            x.fill();
          }
        x.globalAlpha = 1;
      });
    // two towers that need a word
    if (w > 460 && !bird && !road && grown === 1)
      TOWERS.forEach(([name, stop, text]) => {
        const q = roads.find(k => k.name === name),
          [a, b] = at(q.at[stop * 3 - 3], q.at[stop * 3 - 2]);
        words(x, text, a, b - lights(q)[stop - 1] * r * 2.15 - r * 5, { s: size, w: 600, a: 'center', c: '#ffe9c4', halo: 'rgba(8,16,20,.8)' });
      }); // prettier-ignore
    if (w > 460)
      roads.forEach(q => {
        const [, dx, dy] = ROADS[q.name],
          mid = 25 * 3,
          [a, b] = at(q.at[mid], q.at[mid + 1]);
        x.globalAlpha = road && road !== q ? 0.45 : 1;
        words(x, q.name, a + dx * w, b + dy * w, { s: size + 1.5, w: 700, a: 'center', c: LAND[q.land][1], halo: 'rgba(8,16,20,.8)' });
        x.globalAlpha = 1;
      }); // prettier-ignore
  }

  function show(again = true) {
    const most = Math.max(...roads.map(total));
    rows.forEach(([b, bar, number], q) => {
      const n = total(q);
      b.setAttribute('aria-pressed', q === road);
      bar.style.width = `${(n / most) * 100}%`;
      number.textContent = n && n < 1 ? 'under 1' : fmt(Math.round(n));
    });
    const ahead = [...roads].sort((a, b) => total(b) - total(a))[0];
    if (road)
      A.read(
        `${road.name}: ${feet(road)} feet`,
        bird
          ? total(road) >= 1
            ? `${birds(Math.round(total(road)), bird)} on an average June morning.`
            : total(road)
              ? `Fewer than one ${inText(bird)} on an average June morning.`
              : `No ${many(bird)} on any of ${road.runs} June mornings.`
          : `${road.species} species on an average June morning. Counted most: ${list3(road.top.map(t => many(t[0])))}.`,
      );
    else if (bird)
      A.read(
        bird,
        `${ahead.name} leads with ${Math.round(total(ahead))} on an average June morning. Regular on ${roads.filter(q => total(q) >= 1).length} of the 8 roads.`,
      );
    else A.read('Birds of a June morning', 'Each light is one bird, at the stop where it was counted on an average morning.');
    if (bird) headFace(bird);
    A.legend([
      ...Object.values(LAND).map(([l, c]) => ({ l, c })),
      { c: '#ffffff', l: 'Park boundary' },
      ...(bird && face(bird) ? [{ l: face(bird).credit }] : []),
    ]);
    cancelAnimationFrame(raf);
    if (!g) return;
    if (!again || calm()) {
      grown = 1;
      return g.redraw();
    }
    const from = performance.now(),
      step = now => {
        grown = clamp((now - from) / 500, 0, 1);
        g.redraw();
        if (grown < 1) raf = requestAnimationFrame(step);
      };
    raf = requestAnimationFrame(step);
  } // prettier-ignore

  A.pane(host => {
    const t = H('div', { class: 't rd-8' }, host),
      v = H('div', { class: 'v rd-m' }, host);
    roads.forEach(q => {
      const b = H('button', { type: 'button', 'aria-pressed': false }, t);
      b.style.setProperty('--dot', LAND[q.land][1]);
      H('strong', {}, b, q.name);
      const n = H('output', {}, b);
      H('span', {}, b, `${feet(q)} ft`);
      const bar = H('i', {}, H('b', {}, b));
      b.addEventListener('click', () => {
        road = road === q ? null : q;
        show(false);
      });
      rows.set(q, [b, bar, n]);
    });
    g = canvas(v, draw, {
      'aria-label':
        'A model of the Sierra Nevada seen from the southwest: orange foothills in front, a green forest belt, the snowy crest, and Mono Lake in the desert behind. Eight roads are lit where birds were counted',
    });
  }, 'duo');
  const pick = picker(document.getElementById('ctl'), {
    groups: [
      { name: 'All birds', items: [{ key: 'all', label: 'Every bird' }] },
      ...KINDS.map(([name, items]) => ({ name, items: items.map(k => ({ key: k, label: k, img: face(k)?.src })) })),
    ],
    value: 'all',
    search: false,
    on: k => {
      bird = k === 'all' ? null : k;
      show();
    },
  });
  void pick;
  A.note(
    'Select a bird, or a road. The lights show the average of all June counts since 1997. Different people counted on different roads, so compare which birds a road has rather than its totals. The names are the survey’s own: the Wawona road runs through foothills south of the park. The model was made in Blender from open elevation data and a Sentinel-2 satellite image of June 14, 2024. Vertical elevation is exaggerated about two times.',
  );
  A.table(
    ['Road', 'Elevation (feet)', 'June mornings', 'Years', 'Birds on an average morning', 'Species', 'Counted most'],
    roads.map(r => [r.name, feet(r), r.runs, `${r.from} to ${r.to}`, Math.round(total(r)), r.species, list3(r.top.map(t => `${many(t[0])} (${Math.round(t[1] / r.runs)})`))]),
  ); // prettier-ignore
  // the road and the stop under the pointer
  const near = e => {
    if (!spot) return null;
    const [a, b] = g.pos(e);
    let best = null;
    roads.forEach(q => {
      for (let s = 0; s < 50; s++) {
        const d = Math.hypot(spot.x + (q.at[s * 3] / 1e4) * spot.w - a, spot.y + (q.at[s * 3 + 1] / 1e4) * spot.h - b);
        if (d < 16 && (!best || d < best.d)) best = { q, s, d };
      }
    });
    return best;
  }; // prettier-ignore
  g.cv.addEventListener('pointermove', e => {
    const n = near(e);
    g.cv.style.cursor = n ? 'pointer' : '';
    if (!n) return tip(null);
    const v = counted(n.q)[n.s] / n.q.runs;
    tip(e, [
      `${n.q.name}, stop ${n.s + 1}`,
      [`${fmt(n.q.ft[n.s])} feet`, 'above sea level'],
      [v.toFixed(1), `${bird ? many(bird) : 'birds'} on an average morning`],
    ]);
  });
  g.cv.addEventListener('pointerleave', () => tip(null));
  g.cv.addEventListener('click', e => {
    const n = near(e);
    tip(null);
    road = n && road !== n.q ? n.q : null;
    show(false);
  });
  A.on(() => cancelAnimationFrame(raf));
  show(false);
  ground = await img(R.block.pic);
  if (open()) g.redraw();
}
