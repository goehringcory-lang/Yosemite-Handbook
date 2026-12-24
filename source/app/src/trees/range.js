// "Every tree's range": one row for each tree, from the lowest to the highest. The thicker the shape, the more of the
// field plots at that height had the tree.
import { env, canvas, clamp, css, dark } from '../kit.js';
import { stamp } from './draw.js';
import { ZONES, data, at, nameOf, soft, feet, about } from './zones.js';
import { range as words } from './card.js';

const FROM = 1400,
  TO = 12200,
  FEW = 8; // a tree met in fewer plots than this is shown plot by plot

export function ranges() {
  const { A } = env,
    d = data(),
    middle = k => (k === 'seq' ? d.sp[k].aq[2] : d.sp[k].q[3]),
    rows = [...d.order].sort((a, b) => middle(a) - middle(b));
  let e = 6500,
    picked = env.tree || null,
    set = null,
    place = {}; // where the chart lies in the picture
  env.tree = null;
  const phone = () => innerWidth <= 700;
  if (phone()) A.tall(860);
  A.room(470);

  let g;
  A.pane(host => {
    g = canvas(host, draw, { 'aria-label': 'The elevation range of every tree' });
    const rowAt = b => rows[Math.floor((b - place.top) / place.row)];
    let down = false;
    const look = ev => {
      const [a] = g.pos(ev);
      if (a > place.left - 8) set(clamp(Math.round((FROM + ((a - place.left) / place.wide) * (TO - FROM)) / 50) * 50, 1500, 12000));
    };
    g.cv.addEventListener('pointerdown', () => (down = true));
    g.cv.addEventListener('pointermove', ev => (ev.pointerType === 'mouse' || down) && look(ev));
    addEventListener('pointerup', up);
    function up() {
      down = false;
    }
    A.on(() => removeEventListener('pointerup', up));
    g.cv.addEventListener('click', ev => {
      const [a, b] = g.pos(ev),
        k = rowAt(b);
      if (a > place.left) look(ev);
      picked = k && k !== picked ? k : null;
      headline();
      g.redraw();
    });
  }, 'plain treerows');
  set = A.slider({
    min: 1500,
    max: 12000,
    step: 50,
    v: e,
    label: 'Elevation',
    f: v => feet(v) + ' feet',
    on: v => {
      e = v;
      headline();
      g.redraw();
    },
  });
  A.btn('Show all trees', () => {
    picked = null;
    headline();
    g.redraw();
  });
  if (phone()) A.legend(ZONES.map(z => ({ c: z.color, l: z.name })));
  A.note(
    'Thick: common in the field plots there. Dots: in a few plots only. Foothill trees go lower than shown.',
  );
  A.table(
    ['Tree', 'Scientific name', 'Field plots', 'Lowest, feet', 'One in ten below', 'Middle', 'One in ten above', 'Highest'],
    rows.map(k => {
      const { s, c, q } = d.sp[k];
      return [nameOf(k), s, c, q[0], q[2], q[3], q[4], q[6]].map(v => (typeof v === 'number' && v > 999 ? feet(v) : v));
    }),
  );

  function headline() {
    if (picked) {
      const s = d.sp[picked],
        most = Math.max(...s.f),
        high = d.b[0] + s.f.indexOf(most) * d.b[1];
      A.read(
        nameOf(picked),
        `Mostly at ${words(picked)}.` +
          (picked === 'seq' ? ' From the park’s map of its groves.' : s.c < FEW ? '' : ` Most common near ${about(high)} feet, in ${Math.round(most)} of 100 plots.`),
      );
    } else {
      const here = rows.filter(k => d.sp[k].c >= FEW && at(d.sp[k].f, e) >= 1).sort((a, b) => at(d.sp[b].f, e) - at(d.sp[a].f, e));
      A.read(
        `${feet(e)} feet: ${here.length ? here.length + ' tree species' : 'no trees'}`,
        here.length ? 'Most often ' + (here.length === 2 ? here.map(soft).join(' and ') : here.slice(0, 3).map(soft).join(', ').replace(/, ([^,]*)$/, ', and $1')) : 'Cushion plants, broken rock, and lichen',
      );
    }
  }

  function draw(x, W, H) {
    if (!W || !H) return;
    const narrow = phone(),
      read = document.querySelector('#read'),
      ink = css('--ink'),
      quiet = css('--mut'),
      left = narrow ? 172 : 226,
      top = narrow ? read.offsetTop + read.offsetHeight + 10 : 32,
      row = (H - top - 26) / rows.length,
      wide = W - left - 14,
      X = v => left + ((v - FROM) / (TO - FROM)) * wide;
    place = { left, top, row, wide };
    x.clearRect(0, 0, W, H);
    // the zones
    const fill = x.createLinearGradient(X(FROM), 0, X(TO), 0);
    for (const z of ZONES) {
      const a = X(z.id === 'foothill' ? FROM : z.from),
        b = z.id === 'alpine' ? X(TO) : X(z.to);
      x.globalAlpha = dark() ? 0.2 : 0.13;
      x.fillStyle = z.color;
      x.fillRect(a, narrow ? top : 0, b - a, H - (narrow ? top : 0) - 22);
      x.globalAlpha = 1;
      const [p, q] = [(a - left) / wide, (b - left) / wide].map(v => clamp(v, 0, 1));
      fill.addColorStop(Math.min(1, p + 0.012), z.color);
      fill.addColorStop(Math.max(0, q - 0.012), z.color);
      if (!narrow) {
        x.font = "650 15.5px 'National Park','Source Sans 3',sans-serif";
        x.textAlign = 'center';
        x.fillStyle = ink;
        const name = z.name.replace(/ (woodland|forest)/, '');
        x.fillText(x.measureText(name).width < b - a - 8 ? name : name.split(' ')[0], (a + b) / 2, 21);
      }
    }
    // heights
    x.font = "500 15px 'Source Sans 3',sans-serif";
    x.fillStyle = quiet;
    x.textAlign = 'center';
    for (let v = 2000; v <= 12000; v += narrow ? 4000 : 2000) {
      x.fillText(feet(v) + ' ft', clamp(X(v), 30, W - 30), H - 6);
      x.globalAlpha = 0.25;
      x.fillRect(X(v), top, 1, H - top - 22);
      x.globalAlpha = 1;
    }
    // the rows
    rows.forEach((k, i) => {
      const s = d.sp[k],
        mid = top + row * (i + 0.5),
        off = picked && picked !== k;
      x.globalAlpha = off ? 0.28 : 1;
      if (picked === k) {
        x.fillStyle = css('--soft');
        x.fillRect(4, mid - row / 2, left - 10, row);
      }
      if (!narrow) {
        const wideTree = ['ilo', 'blu', 'vlo', 'buc', 'clo', 'blo', 'wbp', 'jun', 'map', 'dog', 'bay'].includes(k);
        stamp(x, k, 19, mid + row * 0.46, row * (wideTree ? 0.86 : 1.16), {});
      }
      x.textAlign = 'left';
      x.textBaseline = 'middle';
      x.fillStyle = ink;
      x.font = `${picked === k ? 700 : 500} ${phone() ? 15 : clamp(row * 0.97, 12.5, 17)}px 'Source Sans 3',sans-serif`;
      x.fillText(narrow ? nameOf(k).replace(/^(California|Sierra|Pacific|Quaking) (.)/, (_, a, b) => b.toUpperCase()) : nameOf(k), narrow ? 8 : 34, mid + 0.5);
      const tall = row * 1.55;
      x.fillStyle = fill;
      if (s.c < FEW && k !== 'seq') {
        for (const v of s.e) {
          x.beginPath();
          x.arc(X(v), mid, 3.6, 0, 7);
          x.fill();
        }
      } else if (k === 'seq') {
        x.beginPath();
        x.roundRect(X(s.aq[0]), mid - 3.5, X(s.aq[4]) - X(s.aq[0]), 7, 3.5);
        x.fill();
      } else {
        x.beginPath();
        const [a, b] = [s.q[0], s.q[6]],
          half = v => Math.max(0.9, (at(s.f, v) / 100) * tall * 0.68);
        for (let v = a; v <= b; v += 40) x.lineTo(X(v), mid - half(v));
        x.lineTo(X(b), mid);
        for (let v = b; v >= a; v -= 40) x.lineTo(X(v), mid + half(v));
        x.lineTo(X(a), mid);
        x.fill();
      }
      const share = at(s.f, e);
      if (share >= 1 && s.c >= FEW) {
        x.textAlign = 'right';
        x.fillStyle = ink;
        x.font = `650 ${phone() ? 15 : clamp(row * 0.97, 12.5, 15)}px 'Source Sans 3',sans-serif`;
        x.fillText(Math.round(share) + '%', left - 10, mid + 0.5);
      }
      x.globalAlpha = 1;
      x.textBaseline = 'alphabetic';
    });
    // the line at the chosen height
    x.strokeStyle = css('--c2');
    x.lineWidth = 2.5;
    x.beginPath();
    x.moveTo(X(e), narrow ? top - 4 : 28);
    x.lineTo(X(e), H - 22);
    x.stroke();
  }
}
