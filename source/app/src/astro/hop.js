// Star-hops: one step at a time across the sky over the Valley school ball field, the way you would with a laser.
// The walls hide what they hide. A line that runs behind the rim is drawn faint and dashed.
import { H, fmt } from '../chart.js';
import { env, calm, clamp } from '../kit.js';
import { Dome } from '../night/dome.js';
import { skyIn } from '../night/scenes.js';
import { at, clock, moment, above } from '../night/ephemeris.js';
import { opening, named, say, vec, radec, arc, GOLD, YEAR } from './view.js';

const M31 = [10.68, 41.27],
  M13 = [250.42, 36.46],
  CENTER = [266.42, -29.01];

// each step: title, words, where to look [ra, dec], width of the view, lit constellations, named stars,
// lines to draw (star names or [ra, dec]), ring [ra, dec, label, radius], a distance for the big number
const SPRING = {
  date: [4, 20, 21.75],
  when: 'May 20',
  steps: [
    {
      t: 'Start with the Big Dipper',
      p: 'In late spring, it stands almost overhead in the north, upside down. Locate the bowl first, then trace the curved handle.',
      at: [180, 58],
      fov: 92,
      lit: ['dipper'],
      show: ['Dubhe', 'Merak', 'Mizar', 'Alkaid'],
    },
    {
      t: 'Arc to Arcturus',
      p: 'Follow the curve of the handle outward. The first bright star you reach is Arcturus, an orange giant about 25 times wider than the Sun.',
      at: [205, 35],
      fov: 100,
      lit: ['dipper', 'Boo'],
      show: ['Arcturus', 'Alkaid'],
      path: [['Alioth', 'Mizar', 'Alkaid', 'Arcturus']],
      far: [37, 'light-years to Arcturus'],
    },
    {
      t: 'Speed on to Spica',
      p: 'Continue the arc past Arcturus to Spica, the brightest star in Virgo. Blue-white to the eye, it is actually two stars orbiting each other every four days.',
      at: [206, 5],
      fov: 92,
      lit: ['Boo', 'Vir'],
      show: ['Arcturus', 'Spica'],
      path: [['Arcturus', 'Spica']],
      far: [250, 'light-years to Spica, about'],
    },
    {
      t: 'West to the Lion',
      p: 'Imagine the Dipper’s bowl leaking water onto Leo below. Its head forms a backward question mark, the Sickle, anchored by Regulus. In May and June 2027, Jupiter and Mars appear here too.',
      at: [160, 20],
      fov: 82,
      lit: ['Leo', 'dipper'],
      show: ['Regulus', 'Denebola'],
      path: [['Megrez', 'Phecda', 'Denebola'], ['Megrez', 'Phecda', 'Regulus']],
      far: [79, 'light-years to Regulus'],
    },
    {
      t: 'The Northern Crown',
      p: 'Return to Arcturus and move a short distance east to find a neat semicircle of stars. One star in the Crown, T Coronae Borealis, erupts about every 80 years. Learning the shape helps you notice an extra star if it brightens.',
      at: [228, 28],
      fov: 66,
      lit: ['CrB', 'Boo'],
      show: ['Arcturus', 'Alphecca'],
      path: [['Arcturus', 'Alphecca']],
    },
    {
      t: 'Hercules and its ball of stars',
      p: 'East of the Crown, four stars form a lopsided square called the Keystone. Along one side sits M13, several hundred thousand stars packed into one ball. Vega, the next bright star, remains behind the north wall until about 10:10 pm.',
      at: [252, 34],
      fov: 74,
      lit: ['CrB', 'Her'],
      show: ['Alphecca', 'Vega'],
      path: [['Alphecca', M13]],
      ring: [...M13, 'M13', 13],
      far: [22000, 'light-years to M13, at least'],
    },
  ],
};
const SUMMER = {
  date: [7, 31, 21.5],
  when: 'August 31',
  steps: [
    {
      t: 'Three corners',
      p: 'Look high overhead for three widely spaced bright stars: Vega (the brightest), Deneb, and Altair. They belong to three constellations and together form the Summer Triangle.',
      at: [296, 30],
      fov: 100,
      lit: ['triangle'],
      show: ['Vega', 'Deneb', 'Altair'],
    },
    {
      t: 'The little harp',
      p: 'Vega sits at the top of a small slanted box of stars: Lyra, the lyre of Orpheus. Only 25 light-years away, Vega served as the North Star about 14,000 years ago.',
      at: [282, 36],
      fov: 48,
      lit: ['Lyr'],
      show: ['Vega', 'Sheliak', 'Sulafat'],
      ring: [279.23, 38.78, '', 14],
      far: [25, 'light-years to Vega'],
    },
    {
      t: 'The Swan on the river',
      p: 'Deneb marks the tail of Cygnus, the Swan, flying along the Milky Way. Its body and wings form the Northern Cross. Deneb is so distant that its exact distance remains uncertain.',
      at: [305, 40],
      fov: 70,
      lit: ['Cyg'],
      show: ['Deneb', 'Sadr', 'Albireo'],
      path: [['Deneb', 'Sadr', 'Albireo']],
      far: [1400, 'light-years to Deneb, or more'],
    },
    {
      t: 'The Eagle and the dark rift',
      p: 'Altair sits flanked by two fainter stars. Between Cygnus and Altair, the Milky Way splits in two. The dark lane is the Great Rift: not an empty gap, but clouds of dust and gas blocking starlight behind them.',
      at: [292, 16],
      fov: 76,
      lit: ['Aql'],
      show: ['Altair', 'Tarazed', 'Deneb'],
      path: [['Deneb', 'Altair']],
      far: [17, 'light-years to Altair'],
    },
    {
      t: 'South to the Scorpion',
      p: 'Follow the Milky Way down to the southwest. The orange star is Antares, so huge that Mars could orbit inside it. From the field, the Scorpion’s stinger stays behind the south wall.',
      at: [250, -26],
      fov: 80,
      lit: ['Sco'],
      show: ['Antares'],
      far: [550, 'light-years to Antares, about'],
    },
    {
      t: 'The Teapot and the center of the galaxy',
      p: 'East of the Scorpion, a group of stars outlines a teapot. The Milky Way rises like steam from its spout, and the center of our galaxy lies just off the tip. Earlier in summer, the south wall hides the Teapot from the field.',
      at: [274, -24],
      fov: 66,
      lit: ['teapot'],
      show: ['Nunki', 'Kaus Borealis'],
      ring: [...CENTER, 'Center of the galaxy', 16],
      far: [26000, 'light-years to the center'],
    },
  ],
};
// the dragon from its head to its tail, as the constellation lines run
const HEAD = [
    [268.4, 56.9],
    [269.2, 51.5],
    [262.6, 52.3],
    [263.1, 55.2],
    [268.4, 56.9],
  ],
  NECK = [
    [268.4, 56.9],
    [288.1, 67.7],
    [275.2, 71.3],
  ],
  BODY = [
    [275.2, 71.3],
    [257.2, 65.7],
    [246.0, 61.5],
    [240.5, 58.6],
    [231.2, 59.0],
  ],
  TAIL = [
    [231.2, 59.0],
    [211.1, 64.4],
  ],
  END = [
    [211.1, 64.4],
    [188.4, 69.8],
    [172.9, 69.3],
  ];
const DRACO = {
  date: [6, 3, 22],
  when: 'July 3',
  steps: [
    {
      t: 'Start at Vega',
      p: 'On a summer evening, Vega shines high in the east with the dragon’s head right beside it.',
      at: [276, 46],
      fov: 80,
      show: ['Vega'],
      ring: [279.23, 38.78, 'Vega', 14],
    },
    {
      t: 'The head',
      p: 'Four stars form a small, lopsided square. Eltanin and Rastaban are the two brightest, often pictured as the dragon’s eyes.',
      at: [268, 54],
      fov: 58,
      show: ['Eltanin', 'Rastaban', 'Vega'],
      path: [['Vega', 'Eltanin'], HEAD],
    },
    {
      t: 'The neck reaches north',
      p: 'From the head, the dragon stretches north to Altais and makes a sharp turn near the Little Dipper.',
      at: [272, 64],
      fov: 66,
      show: ['Eltanin', 'Altais'],
      path: [HEAD, NECK],
    },
    {
      t: 'The body swings back',
      p: 'The body then curves back between the two Dippers. Its stars are faint, so trace them slowly, one at a time.',
      at: [245, 66],
      fov: 76,
      lit: ['UMi', 'dipper'],
      show: ['Kochab', 'Pherkad'],
      path: [HEAD, NECK, BODY],
    },
    {
      t: 'Thuban, the old North Star',
      p: 'Look midway between the Little Dipper’s bowl and the Big Dipper’s handle for this modest star. About 5,000 years ago, when the first pyramids were built, Earth’s north celestial pole lay close to Thuban.',
      at: [208, 62],
      fov: 64,
      lit: ['UMi', 'dipper'],
      show: ['Kochab', 'Mizar', 'Thuban'],
      path: [BODY, TAIL],
      ring: [211.1, 64.4, 'Thuban', 14],
      far: [303, 'light-years to Thuban'],
    },
    {
      t: 'The tip of the tail',
      p: 'The tail ends between the Big Dipper and the Little Dipper. You have traced the eighth-largest of the 88 constellations.',
      at: [200, 68],
      fov: 80,
      lit: ['dipper', 'UMi', 'Dra'],
      show: ['Dubhe', 'Thuban'],
      path: [TAIL, END],
    },
  ],
};
const FALL = {
  date: [9, 1, 21.5],
  when: 'October 1',
  steps: [
    {
      t: 'Find the W',
      p: 'High in the northeast, five bright stars form an upright W: Cassiopeia. It shines every autumn evening after the Big Dipper drops behind the valley wall.',
      at: [12, 60],
      fov: 66,
      lit: ['Cas'],
      show: ['Schedar', 'Caph'],
    },
    {
      t: 'The Great Square',
      p: 'South of the W, four stars of nearly equal brightness form the Great Square, the body of Pegasus. Counting the stars visible inside it is a reliable test of sky darkness.',
      at: [356, 24],
      fov: 66,
      lit: ['Peg'],
      show: ['Alpheratz', 'Scheat', 'Markab', 'Algenib'],
      path: [['Alpheratz', 'Scheat', 'Markab', 'Algenib', 'Alpheratz']],
    },
    {
      t: 'The corner that is not Pegasus’s',
      p: 'The corner star Alpheratz belongs to Andromeda rather than Pegasus. From it, two hops along a curve lead to Mirach, a reddish star.',
      at: [14, 33],
      fov: 62,
      lit: ['And', 'Peg'],
      show: ['Alpheratz', 'Mirach', 'Almach'],
      path: [['Alpheratz', [9.83, 30.9], 'Mirach']],
      far: [200, 'light-years to Mirach, about'],
    },
    {
      t: 'Two more steps to a galaxy',
      p: 'From Mirach, turn toward the W past two faint stars to find a soft smudge: the Andromeda Galaxy. Look slightly beside it, because peripheral vision detects faint light better than the center of your eye.',
      at: [11, 40],
      fov: 44,
      lit: ['And'],
      show: ['Mirach'],
      path: [['Mirach', [14.19, 38.5], [12.45, 41.08], M31]],
      ring: [...M31, 'Andromeda Galaxy', 18],
      far: [2500000, 'years ago this light left'],
    },
    {
      t: 'The W points the way too',
      p: 'The deeper point of the W aims directly at the same smudge, giving you two ways to find it.',
      at: [10, 49],
      fov: 58,
      lit: ['Cas', 'And'],
      show: ['Schedar'],
      path: [['Schedar', M31]],
      ring: [...M31, 'Andromeda Galaxy', 18],
      far: [2500000, 'light-years away'],
    },
  ],
};

async function hop(plan) {
  const { A } = env;
  let v, text;
  const open = await opening('duo story astro', host => {
    v = H('div', { class: 'v skyv' }, host);
    text = H('div', { class: 't al-t' }, host);
  });
  if (!open) return;
  const { data } = open,
    place = named(data),
    dome = new Dome(data),
    [month, day, hour] = plan.date;
  dome.ms = at(YEAR, month, day, hour);
  dome.marks = false;
  const point = p => vec(...(typeof p === 'string' ? place[p].slice(0, 2) : p));
  let i = 0,
    shown = 0, // how much of the lines of this step has been drawn, 0 to 1
    raf = 0;
  const draw = dome.draw.bind(dome);
  dome.draw = (x, W, Hh, beat) => {
    draw(x, W, Hh, beat);
    lines(x);
  };
  const g = skyIn(v, dome);
  // the lines of one step, drawn along great circles, with an arrow at the end
  function lines(x) {
    const s = plan.steps[i];
    if (!s.path) return;
    const all = s.path.map(line => {
      const out = [];
      for (let k = 1; k < line.length; k++) out.push(...arc(point(line[k - 1]), point(line[k]), 30).slice(k > 1 ? 1 : 0));
      return out;
    });
    const total = all.reduce((n, l) => n + l.length, 0);
    let left = Math.round(total * shown);
    x.lineCap = x.lineJoin = 'round';
    for (const line of all) {
      const part = line.slice(0, Math.max(0, left));
      left -= line.length;
      let last = null;
      part.forEach(p => {
        const q = dome.project(dome.m, ...p),
          up = q && isUp(p);
        if (q && last) {
          x.setLineDash(up && last.up ? [] : [3, 7]);
          x.strokeStyle = up && last.up ? 'rgba(255,211,77,.95)' : 'rgba(255,211,77,.55)';
          x.lineWidth = up && last.up ? 2.6 : 2;
          x.beginPath();
          x.moveTo(last.q[0], last.q[1]);
          x.lineTo(q[0], q[1]);
          x.stroke();
        }
        last = q && { q, up };
      });
      x.setLineDash([]);
      if (part.length > 3 && part.length === line.length) {
        const a = dome.project(dome.m, ...part[part.length - 4]),
          b = dome.project(dome.m, ...part[part.length - 1]);
        if (a && b) head(x, a, b);
      }
    }
  }
  const isUp = p => {
    const [ra, dec] = radec(p),
      u = above(ra, dec, moment(dome.ms), dome.spot);
    return u.alt > dome.ground(u.az);
  };
  function head(x, [a, b], [c, d]) {
    const t = Math.atan2(d - b, c - a);
    x.fillStyle = GOLD;
    x.beginPath();
    x.moveTo(c + 3 * Math.cos(t), d + 3 * Math.sin(t));
    x.lineTo(c - 11 * Math.cos(t - 0.45), d - 11 * Math.sin(t - 0.45));
    x.lineTo(c - 11 * Math.cos(t + 0.45), d - 11 * Math.sin(t + 0.45));
    x.fill();
  }
  function grow() {
    cancelAnimationFrame(raf);
    if (calm()) return ((shown = 1), g.redraw());
    const t0 = performance.now();
    shown = 0;
    const step = now => {
      shown = clamp((now - t0 - 700) / 900, 0, 1);
      g.redraw();
      if (shown < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  A.on(() => cancelAnimationFrame(raf));
  const back = A.btn('Back', () => set(i - 1)),
    next = A.btn('Next', () => set(i + 1), true),
    count = H('span', { class: 'al-n', 'aria-live': 'polite' });
  next.after(count);
  const names = A.btn('Lines and names', b => {
    dome.lines = dome.names = !dome.names;
    b.setAttribute('aria-pressed', dome.names);
    g.redraw();
  });
  names.setAttribute('aria-pressed', true);
  A.keys(e => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (by && plan.steps[i + by]) {
      e.preventDefault();
      set(i + by);
      return true;
    }
    if (by || !g.keys(e)) return false;
    e.preventDefault();
    return true;
  });
  A.note(
    `Sky over the Yosemite Valley school ball field on ${plan.when}, ${YEAR}, at ${clock(dome.ms).replace(/\.$/, '')}. Skylines use elevation data without trees. Drag to look around.`,
  );
  function set(k) {
    const s = plan.steps[k];
    if (!s) return;
    i = k;
    dome.lit = s.lit || [];
    dome.show = s.show || [];
    dome.ring = s.ring || null;
    const u = above(...s.at, moment(dome.ms), dome.spot);
    g.turn(u.az, clamp(u.alt - 4, 14, 72), v.clientWidth < 520 ? s.fov * 1.12 : s.fov);
    grow();
    text.textContent = '';
    text.scrollTop = 0;
    H('p', { class: 'al-when' }, text, `Step ${k + 1} of ${plan.steps.length}`);
    H('h3', {}, text, s.t);
    H('p', {}, text, s.p);
    if (s.far) {
      const b = H('p', { class: 'skyfar' }, text);
      H('strong', {}, b, s.far[0] >= 1e6 ? `${s.far[0] / 1e6} million` : fmt(s.far[0]));
      H('span', {}, b, s.far[1]);
    }
    count.textContent = `${k + 1} of ${plan.steps.length}`;
    back.disabled = !k;
    next.disabled = k === plan.steps.length - 1;
  }
  set(0);
  if (!calm()) g.run();
}

export const HOP_SCENES = {
  ax_hop_spring: () => hop(SPRING),
  ax_hop_summer: () => hop(SUMMER),
  ax_hop_draco: () => hop(DRACO),
  ax_hop_fall: () => hop(FALL),
};
