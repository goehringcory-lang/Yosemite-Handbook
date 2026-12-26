// “Five feet down”: the soil at 21 wells, in the colors that crews matched to a soil color book.
// d_meadow.json, cores: t f fen or m wet meadow, ft elevation, peat how many centimeters of it lie in the core,
// rows [from, to (cm), color or null, kind of soil, marks: c charcoal, a ash, w wood, r living roots],
// water [visit, depth in cm, a minus is above the ground, null: the well was dry, then how deep it reached, if noted],
// pair: the two wells of the first picture
import { LZ, img } from '../data.js';
import { alive, canvas, headRoom, rng, words } from '../kit.js';
import { A } from '../tool.js';
import { inches, kindOf, place } from './common.js';

const DEEP = 160, // cm
  BLUE = '#86d2ff',
  HALO = 'rgba(14, 17, 15, 0.9)',
  KINDS = {
    peat: 'Peat',
    loam: 'Loam',
    clay: 'Clay loam',
    sand: 'Sandy soil',
    gravel: 'Gravel',
    ash: 'Silt, maybe volcanic ash',
    none: 'Not described',
  },
  // a layer without a color in the record gets the usual one of its kind, and thin lines over it
  USUAL = {
    peat: '#443a33',
    clay: '#4a413a',
    loam: '#4f4338',
    sand: '#6b5a45',
    gravel: '#6b5a45',
    ash: '#a79072',
    none: '#5d5348',
  };
const many = n => `${n} ${n === 1 ? 'inch' : 'inches'}`;
let look = 'soil';
// opens the next visit to this picture with one of its views
export const showCores = v => (look = v);

export function cores() {
  const here = alive(),
    { cores: C } = LZ('meadow'),
    fens = C.filter(c => c.t === 'f'),
    noPeat = C.filter(c => c.t === 'm' && c.peat === 0).length,
    readings = t => C.filter(c => c.t === t).flatMap(c => c.water),
    near = t => readings(t).filter(q => q[1] != null && q[1] <= 30.5).length, // within a foot of the surface
    burned = C.filter(c => c.rows.some(r => /[ca]/.test(r[4]) && !(c.pair === 'fen' && r[3] === 'ash'))),
    skins = new Map(); // the drawn soil of each core, kept for its size
  let g,
    at = -1, // the core that is open
    lay = null,
    meadow = null, // the 3D meadow behind the cores
    back = null;
  A.tall(520);
  A.room(440);
  A.pane(host => {
    g = canvas(host, paint, {});
  }, 'meadow cores');
  A.seg(
    [
      ['soil', 'Soil'],
      ['peat', 'Peat'],
      ['water', 'Water'],
      ['fire', 'Signs of fire'],
    ],
    look,
    v => {
      look = v;
      at = -1;
      write();
      g.redraw();
    },
  );
  img(LZ('meadowpics').dry).then(i => {
    meadow = i;
    if (here()) g.redraw();
  });
  const step = by => {
    at = (at + by + C.length) % C.length;
    write();
    g.redraw();
  };
  A.btn('Next core', () => step(1));
  A.keys(e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return false;
    step(e.key === 'ArrowRight' ? 1 : -1);
    return true;
  });
  const find = e => {
    if (!lay) return -1;
    const [px, py] = g.pos(e),
      i = lay.x.findIndex(q => px > q - lay.gap / 2 && px < q + lay.w + lay.gap / 2);
    return py > lay.top - 30 ? i : -1;
  };
  g.cv.addEventListener('click', e => {
    const i = find(e);
    at = i === at ? -1 : i;
    write();
    g.redraw();
  });
  g.cv.addEventListener('pointermove', e => (g.cv.style.cursor = find(e) >= 0 ? 'pointer' : ''));

  // ---------- one core, drawn like a round stick of soil
  function skin(c, i, w, h) {
    const key = `${i} ${w} ${h}`;
    if (skins.has(key)) return skins.get(key);
    const d = Math.min(2, devicePixelRatio || 1),
      cv = document.createElement('canvas'),
      x = cv.getContext('2d'),
      r = rng(i * 997 + 13),
      s = h / DEEP;
    cv.width = Math.ceil(w * d);
    cv.height = Math.ceil(h * d);
    x.scale(d, d);
    const end = c.rows.at(-1)[1] + 1;
    x.beginPath();
    x.roundRect(0, 0, w, end * s, [3, 3, w / 2.6, w / 2.6]);
    x.clip();
    c.rows.forEach(([a, b, color, kind], n) => {
      const y0 = a * s,
        y1 = (b + 1) * s;
      x.fillStyle = color || USUAL[kind];
      // the border between two layers is never quite straight
      x.beginPath();
      x.moveTo(-1, y1 + 2);
      x.lineTo(-1, y0 + (n ? (r() - 0.5) * 3 : 0));
      for (let q = 0; q <= 4; q++) x.lineTo((w * q) / 4, y0 + (n ? (r() - 0.5) * 4 : 0));
      x.lineTo(w + 1, y1 + 2);
      x.fill();
      const grains = Math.round((w * (y1 - y0)) / 9);
      if (kind === 'peat') {
        // fibers of old stems and leaves
        for (let q = 0; q < grains * 0.55; q++) {
          const px = r() * w,
            py = y0 + r() * (y1 - y0),
            l = 3 + r() * 9;
          x.strokeStyle = r() < 0.55 ? 'rgba(190, 150, 105, 0.30)' : 'rgba(0, 0, 0, 0.35)';
          x.lineWidth = 0.7 + r() * 0.6;
          x.beginPath();
          x.moveTo(px, py);
          x.quadraticCurveTo(px + l / 2, py + (r() - 0.5) * 5, px + l, py + (r() - 0.5) * 4);
          x.stroke();
        }
      } else {
        const big = { sand: 1.1, gravel: 1.2, clay: 0.7, loam: 0.9, ash: 0.6, none: 0.8 }[kind];
        for (let q = 0; q < grains * (kind === 'clay' ? 0.6 : 1.1); q++) {
          x.fillStyle = r() < 0.5 ? 'rgba(255, 240, 215, 0.16)' : 'rgba(0, 0, 0, 0.24)';
          const z = big * (0.6 + r());
          x.fillRect(r() * w, y0 + r() * (y1 - y0), z, z);
        }
        if (kind === 'gravel' || kind === 'sand')
          for (let q = 0; q < (grains * (kind === 'gravel' ? 1 : 0.18)) / 9; q++) {
            const z = 1.6 + r() * (kind === 'gravel' ? 3.4 : 1.4);
            x.fillStyle = ['#b9ad9a', '#9a8d7b', '#d0c6b4', '#857a6b'][Math.floor(r() * 4)];
            x.beginPath();
            x.ellipse(r() * w, y0 + 2 + r() * Math.max(1, y1 - y0 - 4), z, z * 0.72, r() * 3, 0, 7);
            x.fill();
          }
      }
    });
    // round: light on the left, shade on the right
    const f = x.createLinearGradient(0, 0, w, 0);
    f.addColorStop(0, 'rgba(0,0,0,0.42)');
    f.addColorStop(0.24, 'rgba(255,244,224,0.26)');
    f.addColorStop(0.5, 'rgba(255,255,255,0)');
    f.addColorStop(1, 'rgba(0,0,0,0.60)');
    x.fillStyle = f;
    x.fillRect(0, 0, w, h);
    skins.set(key, cv);
    return cv;
  }

  function paint(x, W, h) {
    if (!W) return;
    const small = W < 620,
      top = Math.min(headRoom() + (small ? 44 : 50), h * 0.46),
      foot = h - (small ? 34 : 30),
      left = small ? 30 : 78,
      right = W - (small ? 8 : 26),
      split = small ? 8 : 34, // between the fens and the wet meadows
      pitch = (right - left - split) / C.length,
      w = Math.max(9, pitch * 0.76),
      s = (foot - top) / DEEP;
    ground(x, W, h, top);
    lay = {
      x: C.map((c, i) => left + i * pitch + (c.t === 'm' ? split : 0) + (pitch - w) / 2),
      w,
      gap: pitch - w,
      top,
    };
    // the ground, and a line for every foot
    for (let f = 0; f <= 5; f++) {
      const y = top + f * 30.48 * s;
      x.fillStyle = f ? 'rgba(255,255,255,0.13)' : 'rgba(160, 200, 110, 0.55)';
      x.fillRect(left - 6, y, right - left + 6, f ? 1 : 2);
      words(x, f ? (small ? `${f}′` : `${f} ${f > 1 ? 'feet' : 'foot'}`) : small ? '' : 'Ground', left - 10, y + 5, {
        a: 'right',
        s: small ? 14 : 16,
        c: '#cfd8cf',
        w: 500,
      });
    }
    const said = [];
    C.forEach((c, i) => {
      const px = lay.x[i],
        on = at < 0 || at === i;
      x.globalAlpha = on ? 1 : 0.42;
      x.drawImage(skin(c, i, Math.round(w), Math.round(foot - top)), px, top, w, foot - top);
      c.rows.forEach(([a, b, color, kind, marks]) => {
        const y0 = top + a * s,
          y1 = top + (b + 1) * s;
        const hush =
          (look === 'peat' && kind !== 'peat') || (look === 'fire' && !/[ca]/.test(marks)) || look === 'water';
        if (hush) {
          x.fillStyle = look === 'water' ? 'rgba(27, 33, 28, 0.35)' : 'rgba(27, 33, 28, 0.66)';
          x.fillRect(px - 0.5, y0, w + 1, y1 - y0);
        }
        if (!color && look === 'soil') {
          // no color in the record
          x.save();
          x.beginPath();
          x.rect(px, y0, w, y1 - y0);
          x.clip();
          x.strokeStyle = 'rgba(255, 255, 255, 0.13)';
          x.lineWidth = 1;
          x.beginPath();
          for (let q = y0 - w; q < y1; q += 7) {
            x.moveTo(px, q + w);
            x.lineTo(px + w, q);
          }
          x.stroke();
          x.restore();
        }
        if (look === 'fire' && /[ca]/.test(marks)) {
          const fire = /c/.test(marks);
          x.strokeStyle = fire ? '#ff9d3c' : '#e6d3a6';
          x.lineWidth = 2;
          x.strokeRect(px - 2, y0, w + 4, Math.max(4, y1 - y0));
        }
      });
      if (look === 'water') flood(x, c, px, w, top, s, said);
      if (at === i) {
        x.globalAlpha = 1;
        x.strokeStyle = '#fff';
        x.lineWidth = 2;
        x.strokeRect(px - 4, top - 4, w + 8, (c.rows.at(-1)[1] + 1) * s + 8);
      }
    });
    x.globalAlpha = 1;
    const mid = t => {
      const L = C.map((c, i) => (c.t === t ? lay.x[i] : null)).filter(v => v != null);
      return (L[0] + L.at(-1) + w) / 2;
    };
    const y = top - (small ? 12 : 16);
    words(x, small ? 'Fens' : `${fens.length} fens`, mid('f'), y, {
      a: 'center',
      s: small ? 16 : 19,
      w: 650,
      c: '#fff',
      halo: HALO,
    });
    words(x, small ? 'Wet meadows' : `${C.length - fens.length} wet meadows`, mid('m'), y, {
      a: 'center',
      s: small ? 16 : 19,
      w: 650,
      c: '#fff',
      halo: HALO,
    });
  }
  // The cut meadow of the first picture stands behind the cores, dark, with its ground at their upper end
  function ground(x, W, h, top) {
    x.fillStyle = '#1b211c';
    x.fillRect(0, 0, W, h);
    if (!meadow) return;
    const size = `${W} ${h} ${top}`;
    if (back?.size !== size) {
      const pw = meadow.naturalWidth,
        ph = meadow.naturalHeight,
        level = ph * 0.561,
        s = Math.max(W / pw, (h - top) / (ph - level), top / level),
        cv = Object.assign(document.createElement('canvas'), { width: Math.ceil(W), height: Math.ceil(h) }),
        y = cv.getContext('2d');
      y.drawImage(meadow, (pw - W / s) * 0.42, level - top / s, W / s, h / s, 0, 0, W, h);
      // the two wells of the first picture do not belong here: the ground beside each one covers it
      const l = (pw - W / s) * 0.42,
        m = pw / 7.6, // pixels in a meter
        pipe = 0.13 * m;
      [-1.55, 1.18].forEach(q => {
        const from = (3.8 + q) * m - pipe / 2;
        y.drawImage(meadow, from + pipe, 0, pipe, ph, (from - l) * s, top - level * s, pipe * s, ph * s);
      });
      const f = y.createLinearGradient(0, top - 6, 0, top + 14);
      f.addColorStop(0, 'rgba(10, 15, 11, 0.30)');
      f.addColorStop(1, 'rgba(10, 15, 11, 0.80)');
      y.fillStyle = f;
      y.fillRect(0, 0, W, h);
      back = { size, cv };
    }
    x.drawImage(back.cv, 0, 0, W, h);
  }
  // between the highest and the lowest water that a crew found in this well
  // said: where the word “dry” stands already
  function flood(x, c, px, w, top, s, said) {
    const wet = c.water.filter(q => q[1] != null).map(q => q[1]),
      dry = c.water.filter(q => q[1] == null).map(q => q[2] || 150)[0],
      y = v => top + v * s;
    if (wet.length || dry) {
      const a = wet.length ? Math.min(...wet) : dry,
        b = dry || Math.max(...wet);
      x.fillStyle = 'rgba(80, 170, 226, 0.50)';
      x.fillRect(px, y(a), w, Math.max(3, y(b) - y(a)));
    }
    x.fillStyle = BLUE;
    wet.forEach(v => x.fillRect(px - 3, y(v) - 1.5, w + 6, 3));
    if (!dry) return;
    const spot = [px + w / 2, y(dry) + 14];
    while (said.some(q => Math.abs(q[0] - spot[0]) < 26 && Math.abs(q[1] - spot[1]) < 14)) spot[1] += 7;
    said.push(spot);
    words(x, 'dry', ...spot, { a: 'center', s: 14, c: BLUE, w: 650 });
  }

  function write() {
    const c = C[at];
    if (c) {
      const wet = c.water.filter(q => q[1] != null).map(q => q[1]),
        lo = Math.min(...wet),
        hi = Math.max(...wet),
        say = v =>
          v < 0 ? `${many(inches(-v) || 1)} above the ground` : v < 2 ? 'the surface' : `${many(inches(v))} down`,
        dry = c.water.filter(q => q[1] == null).length;
      A.read(
        `${place(c.t, c.ft)}: ${c.peat ? `${inches(c.peat)} inches of peat` : 'no peat'}`,
        (c.rows.length > 1 ? `The crew described ${c.rows.length} layers. ` : '') +
          (wet.length > 1
            ? `Water stood from ${say(lo)} to ${say(hi)} in ${wet.length} readings${dry ? ', and the well was dry once' : ''}.`
            : wet.length
              ? `Water stood ${lo >= 0 && lo < 2 ? 'at ' : ''}${say(lo)} in the one reading${dry ? ' with water, and the well was dry once' : ''}.`
              : dry
                ? 'The well was dry when the crew came.'
                : 'No water reading.'),
      );
    } else
      A.read(
        ...{
          soil: [
            'The soil under 21 wetland plots, five feet deep',
            'Each stick is one core in its real colors. Select one to read about it.',
          ],
          peat: [
            `Fens hold ${inches(Math.min(...fens.map(q => q.peat)))} to ${inches(Math.max(...fens.map(q => q.peat)))} inches of peat`,
            `Peat is dead plants that water keeps from rotting. Of ${C.length - fens.length} wet meadows, ${noPeat} had none.`,
          ],
          water: [
            'In a fen, water usually stays near the surface',
            `Each blue line is one reading. Water stood within a foot of the surface in ${near('f')} of ${readings('f').length} readings from fens and ${near('m')} of ${readings('m').length} from wet meadows.`,
          ],
          fire: [
            `${burned.length} of ${C.length} cores hold charcoal or other signs of fire`,
            'Orange marks them. Nobody has dated these layers, so how old the fires are is unknown.',
          ],
        }[look],
      );
    A.note(
      look === 'water'
        ? 'Crews read each well once a summer, one to five times in all, from June to September of 2015 to 2020.'
        : 'Colors follow the crew’s soil color book. Thin lines mark layers without a color in the record. The texture and the meadow behind are illustrated.',
    );
    A.legend(
      look === 'soil'
        ? []
        : look === 'water'
          ? [{ c: BLUE, l: 'one reading' }]
          : look === 'fire'
            ? [
                { c: '#ff9d3c', l: 'charcoal or burned wood' },
                { c: '#e6d3a6', l: 'ash, perhaps volcanic' },
              ]
            : [],
    );
    if (look === 'water')
      A.table(
        ['Core', 'Type', 'Elevation (feet)', 'Visit', 'Water below the ground (in)'],
        C.flatMap((q, i) =>
          q.water.map(([when, v]) => [
            i + 1,
            kindOf(q.t),
            q.ft || 'not recorded',
            when,
            v == null ? 'dry' : v < 0 ? `${inches(-v) || 'less than 1'} above it` : inches(v),
          ]),
        ),
        'the readings',
      );
    else
      A.table(
        ['Core', 'Type', 'Elevation (feet)', 'From (in)', 'To (in)', 'Soil', 'Notes'],
        C.flatMap((q, i) =>
          q.rows.map(([a, b, , kind, m]) => [
            i + 1,
            kindOf(q.t),
            q.ft || 'not recorded',
            inches(a),
            inches(b),
            KINDS[kind],
            [
              /c/.test(m) && 'charcoal or signs of fire',
              /a/.test(m) && 'ash',
              /w/.test(m) && 'wood',
              /r/.test(m) && 'roots',
            ]
              .filter(Boolean)
              .join(', '),
          ]),
        ),
        'the layers',
      );
    g.cv.setAttribute(
      'aria-label',
      `Twenty-one soil cores side by side, ${fens.length} from fens and ${C.length - fens.length} from wet meadows, down to five feet.`,
    );
  }
  write();
}
