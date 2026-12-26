// Where weeds grew in the summers of 1998 and 1999, on the 3D map. For all weeds together, a seed head stands for a part of
// the park: one seed for each kind of weed, in the color of its flower. Close to the ground it comes apart into the places
// that crews searched. For one weed, every place that had it gets a head, larger where more plants grew.
// Below the map the 99 places stand in a row, from the lowest to the highest.
// Data: data/d_weeds.json, made by scripts/weeds/build_data.py.
import { H, tip, fmt } from '../chart.js';
import { LZ, shown } from '../data.js';
import { env, canvas, words, clamp } from '../kit.js';
import { A } from '../tool.js';
import { el } from '../picture.js';
import { T, dark, dress, frames, space, whole } from '../gov/ground.js';
import { bed } from './heads.js';
import { placeNames } from './names.js';
import { FLOWERS, NOTES, MANY, FIRST, low, list } from './text.js';

const WEST = 266; // the camera looks from El Portal up to the crest

const GROUND = `uniform vec3 uVoid;
void main(){if(hidden())discard;vec3 n=normalize(vN);float sun=max(dot(n,normalize(vec3(-.40,.50,-.62))),0.);
 vec3 see=texture2D(tSee,vUv).rgb;float gray=dot(see,vec3(.3,.59,.11));
 vec3 c=mix(stone()*vec3(.34,.40,.38),mix(vec3(gray),see,.75)*.82,.55)*(.24+1.12*sun)*vec3(1.02,.98,.90);
 c*=mix(.26,1.,inPark());
 // close to the ground the land gets its own colors, as in the last light of a day
 vec3 land=see*(.40+.80*sun)*vec3(1.,.96,.88);
 c=mix(c,land,(1.-smoothstep(11.,40.,distance(cameraPosition,vW)))*.9);
 c=mix(c,vec3(.97,.93,.76),border()*.55);c=mix(uVoid,c,middle());gl_FragColor=vec4(c,1.);}`;

const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255),
  GREEN = [0.8, 0.92, 0.7], // the stem of a head with many kinds of weeds
  BARE = [0.86, 0.92, 0.88, 0.22], // a stem without a head: searched, and nothing found
  TYPES = ['Campgrounds', 'Corrals', 'Developed areas', 'Roads', 'Trails'];

export function weedmap() {
  const TR = env.TR,
    { w: WEEDS, p, a: AREAS } = LZ('weeds'),
    PHOTOS = LZ('weedpics'),
    places = p.map(([name, kind, x, z, feet, years, found, up, area]) => {
      const has = new Map();
      for (let j = 0; j < found.length; j += 2) has.set(found[j], found[j + 1]);
      return { name, kind, x, z, feet, years, has, up: up.map(v => v * 1.55), foot: TR.P(x, z, 0), area };
    }),
    counts = WEEDS.map((_, k) => places.filter(q => q.has.has(k)).length),
    N = places.length,
    // the grasses first, so that a head shows bands of color
    ORDER = Object.keys(FLOWERS),
    rows = set => [...set].sort((a, b) => ORDER.indexOf(WEEDS[a][2]) - ORDER.indexOf(WEEDS[b][2]) || a - b),
    color = k => FLOWERS[WEEDS[k][2]].c,
    kinds = n => `${n} ${n === 1 ? 'kind' : 'kinds'}`;
  places.forEach(q => (q.kinds = rows(q.has.keys())));
  const areas = AREAS.map(([name, x, z, up, side], i) => {
    const inside = places.filter(q => q.area === i);
    return { name, x, z, up, side, inside, foot: TR.P(x, z, 0), kinds: rows(new Set(inside.flatMap(q => q.kinds))) };
  });
  A.map();
  A.tall(560);
  A.room(440);

  // ---------- the ground and the seed heads
  dress(GROUND, { uVoid: { value: dark() } });
  const G = space(),
    uT = { value: 1 },
    uFar = { value: 100 },
    shared = { uT, uFar, uPx: { value: TR.r.getPixelRatio() } },
    parts = bed(G, areas, 96, 5.6, shared),
    single = bed(G, places, 60, 4.8, shared);

  let weed = -1, // the number of the weed, or -1 for all
    chosen = null, // a place or a part of the park
    order = 'height',
    close = 0, // 0: the whole park, 1: near the ground
    apart = 0; // 0: one head for each part of the park, 1: one for each place
  const out = q => chosen && chosen !== q && !chosen.inside?.includes(q),
    amount = q =>
      weed < 0 ? q.kinds.length : q.inside ? q.inside.filter(s => s.has.has(weed)).length : +q.has.has(weed),
    paint = () => {
      const one = weed < 0 ? null : rgb(color(weed)),
        paints = q => ({ color: i => one || rgb(color(q.kinds[i])) });
      if (!one)
        parts.paint(q => ({
          ...paints(q),
          n: q.kinds.length,
          r: 0.4 * Math.sqrt(q.kinds.length),
          alpha: 0.97,
          stem: [...GREEN, 0.75],
        }));
      single.paint(q => {
        const n = q.kinds.length,
          many = one && q.has.has(weed) ? MANY[q.has.get(weed)].head : [0, 0],
          [seeds, r] = one ? many : [n, 0.62 + 0.24 * Math.sqrt(n)];
        return {
          ...paints(q),
          n: seeds,
          r,
          alpha: out(q) ? 0.2 : 0.97,
          stem: seeds ? [...(one || GREEN), out(q) ? 0.14 : 0.7] : BARE,
        };
      });
      uT.value = TR.reduced ? 1 : 0;
      TR.dirty = true;
    };

  // how much smaller a head gets near the ground, and where its middle is
  const small = q => clamp(TR.cam.position.distanceTo(q.foot) / uFar.value, 0.1, 1.2),
    middle = (q, v = new T.Vector3()) => {
      const s = small(q);
      return v.set(q.foot.x + s * q.up[0], q.foot.y + s * q.up[1], q.foot.z + s * q.up[2]);
    };

  // Names beside the heads (names.js). They follow their heads when the map moves, and find their best places when it rests
  let named = [],
    lies = 0, // where the headline, the buttons and the row of places lay when the names were placed
    quiet = 0; // seconds since the map moved
  const right = new T.Vector3(),
    above = new T.Vector3(),
    was = new T.Vector3(),
    turned = new T.Quaternion(),
    follow = (again, moving = false) => {
      const { cam, host, fitted, moved } = TR,
        W = host.clientWidth,
        Hh = host.clientHeight,
        over = TR.above(),
        lie = over.flat().reduce((s, v, i) => s + Math.round(v) * (i + 1), W * 1e4 + Hh),
        pixel = (2 * Math.tan((cam.fov * Math.PI) / 360)) / Hh; // in km, for each km of distance
      // seeds as large as the map: smaller on a phone
      shared.uPx.value = (TR.r.getPixelRatio() * clamp(0.56 / pixel / uFar.value, 3, 8)) / 5.6;
      // the map gives a camera its place first and turns it one frame later
      const still =
        lie === lies && was.distanceToSquared(cam.position) < 1e-6 && Math.abs(turned.dot(cam.quaternion)) > 1 - 1e-7;
      if (!again && still) return false;
      TR.dirty = true;
      lies = lie;
      cam.updateMatrixWorld();
      was.copy(cam.position);
      turned.copy(cam.quaternion);
      right.setFromMatrixColumn(cam.matrixWorld, 0);
      above.setFromMatrixColumn(cam.matrixWorld, 1);
      const [x0, y0, x1, y1] = (fitted && TR.room) || [0, 0, W, Hh],
        [left, top, end] = fitted && moved ? [x0 - 14, Math.max(26, y0 + 8), x1 + 14] : [0, 26, W],
        foot = Math.min(Hh - 30, y1),
        // where a head stands on the screen, and how large it is
        seen = q => {
          const m = middle(q),
            px = pixel * cam.position.distanceTo(m),
            [x, y] = TR.scr(m),
            r = (small(q) * (q.r || 0.4)) / px,
            part = areas[q.area] || q;
          return { q, part, m, px, x, y, r, clear: part.side ? r * (q.inside ? 0.8 : 0.5) : 0 };
        },
        heads = (apart < 0.5 ? areas : places).filter(amount).map(seen),
        names = named.map(([q, , was], i) => {
          const { offsetWidth: w = 0, offsetHeight: h = 0 } = TR.labels[i]?.e || {},
            own = c => c.q === q || c.part === q; // one head, or all heads of this part of the park
          return {
            ...seen(q),
            w,
            h: h + 2,
            mine: heads.filter(own),
            others: heads.filter(c => !own(c)),
            part: !!q.inside,
            side: q.side,
            was,
          };
        });
      placeNames(names, { left, top, end, foot, width: W, over, moving }).forEach((spot, i) => {
        const v = TR.labels[i]?.v,
          { m, px, x, y } = names[i];
        if (!v) return;
        if (spot)
          v.copy(m)
            .addScaledVector(right, (spot.x - x) * px)
            .addScaledVector(above, (y - spot.y) * px);
        else v.setFromMatrixColumn(cam.matrixWorld, 2).multiplyScalar(9).add(cam.position); // behind the reader
        named[i][2] = spot?.side;
      });
      return !still;
    },
    sign = () => {
      const near = close >= 0.5,
        of = near ? places.filter(q => !out(q)) : areas.filter(q => q.side),
        first = q =>
          (q === chosen ? 1e6 : 0) +
          (near && weed >= 0 ? (q.has.get(weed) ?? 0) * 100 : 0) +
          (near ? q.kinds.length : amount(q));
      named = of
        .filter(amount)
        .sort((a, b) => first(b) - first(a))
        .map(q => [q, near ? q.name : `${q.name}: ${amount(q)}`]);
      TR.label(named.map(([q, text]) => [text, q.x, q.z, 0]));
      follow(true);
    };
  frames(dt => {
    const far = TR.cam.position.distanceTo(TR.c.target) / uFar.value,
      now = 1 - clamp((far - 0.5) / 0.16, 0, 1),
      goal = weed < 0 ? now : 1,
      changes = now >= 0.5 !== close >= 0.5,
      step = TR.reduced ? 1 : dt / 0.5,
      moves = apart !== goal || uT.value < 1;
    close = now;
    if (changes) sign();
    if (follow(moves, true) || moves) quiet = 0;
    else if (quiet < 0.3 && (quiet += dt) >= 0.3) follow(true);
    if (!moves) return false;
    apart = goal > apart ? Math.min(goal, apart + step) : Math.max(goal, apart - step);
    parts.show(1 - apart);
    single.show(apart);
    uT.value = Math.min(1, uT.value + dt / 0.9);
    return true;
  });
  parts.show(1);
  single.show(0);

  // ---------- the row of places below the map
  const box = H('div', { class: 'under-map low' }, el.view);
  A.on(() => box.remove());
  let row = [],
    over = null;
  const strip = canvas(
    box,
    (x, W, Hh) => {
      const slim = W < 560,
        l = slim ? 12 : 24,
        gap = order === 'kind' ? (slim ? 7 : 26) : 0,
        of = order === 'kind' ? TYPES.flatMap((_, t) => places.filter(q => q.kind === t)) : places,
        w = (W - l * 2 - gap * (TYPES.length - 1)) / N,
        thick = Math.max(1.6, w - (w > 6 ? 2 : 0.8)),
        foot = Hh - 25,
        unit = (foot - 26) / Math.max(...places.map(q => q.kinds.length)),
        lit = over || (chosen && !chosen.inside ? chosen : null),
        part = !over && chosen?.inside;
      let left = l;
      row = of.map((q, i) => {
        if (order === 'kind' && i && of[i - 1].kind !== q.kind) left += gap;
        left += w;
        return { q, x: left - w, w };
      });
      x.clearRect(0, 0, W, Hh);
      for (const { q, x: a } of row) {
        let y = foot;
        x.globalAlpha = (lit && q !== lit) || (part && !part.includes(q)) ? 0.38 : 1;
        if (!q.kinds.length) {
          x.fillStyle = '#9fb3ae';
          x.fillRect(a, foot - 2, thick, 2);
        }
        for (let i = 0, j; i < q.kinds.length; i = j) {
          for (j = i; j < q.kinds.length && WEEDS[q.kinds[j]][2] === WEEDS[q.kinds[i]][2]; ) j++;
          x.fillStyle = weed < 0 ? color(q.kinds[i]) : q.has.has(weed) ? color(weed) : '#33464a';
          x.fillRect(a, y - (j - i) * unit, thick, (j - i) * unit + 0.5);
          y -= (j - i) * unit;
        }
      }
      x.globalAlpha = 1;
      const small = { s: 15, w: 500, c: '#a9bbb7' };
      if (order === 'kind')
        TYPES.forEach((t, k) => {
          const mine = row.filter(c => c.q.kind === k),
            mid = (mine[0].x + mine.at(-1).x + w) / 2;
          words(x, slim ? ['Camps', 'Corrals', 'Built-up', 'Roads', 'Trails'][k] : t, mid, Hh - 7, {
            ...small,
            a: 'center',
          });
        });
      else {
        let free = l;
        for (const f of [2000, 4000, 5000, 6000, 7000, 8000, 10000]) {
          const c = row.find(r => r.q.feet >= f);
          if (!c || c.x < free) continue;
          const t = slim ? `${f / 1000}` : `${fmt(f)} ft`;
          x.font = '500 15px "Source Sans 3", sans-serif';
          const wide = x.measureText(t).width;
          x.fillStyle = '#6f827e';
          x.fillRect(c.x, foot + 1, 1, 6);
          words(x, t, Math.min(c.x, W - l - wide), Hh - 7, small);
          free = c.x + wide + 12;
        }
      }
      const title =
        weed >= 0
          ? `Places with ${low(WEEDS[weed][0])}: ${counts[weed]} of ${N}`
          : order === 'kind'
            ? 'Kinds of weeds at each place, by type of place'
            : slim
              ? 'Kinds of weeds, lowest place first (1,000 ft)'
              : 'Kinds of weeds at each place, from the lowest place to the highest';
      words(x, title, W - l, 20, { s: 15, c: '#dfeaf0', a: 'right', halo: 'rgba(6,13,16,.7)' });
    },
    { 'aria-label': 'Number of kinds of weeds at each of the 99 places, from the lowest place to the highest' },
  );

  // ---------- words
  const label = q => {
      if (q.inside)
        return [q.name, `${kinds(q.kinds.length)} of weeds at ${q.inside.length} places`, 'Select to look closer'];
      const what =
        weed < 0
          ? q.kinds.length
            ? `${kinds(q.kinds.length)} of weeds`
            : 'No weeds found'
          : q.has.has(weed)
            ? `${WEEDS[weed][0]}: ${MANY[q.has.get(weed)].t}`
            : `No ${low(WEEDS[weed][0])} found`;
      return [q.name, `${fmt(q.feet)} feet, searched in ${q.years.join(' and ')}`, what];
    },
    // what the headline says about: a part of the park, a place, all weeds, or one weed
    aboutPart = ({ name, inside, kinds: all }) => {
      const top = [...inside].sort((a, b) => b.kinds.length - a.kinds.length)[0],
        n = inside.length;
      A.read(
        `${name}: ${kinds(all.length)}`,
        n > 1
          ? `Crews searched ${n} places here. Most kinds grew at ${top.name}: ${top.kinds.length}.`
          : `Crews searched one place here, at ${fmt(top.feet)} feet.`,
      );
    },
    aboutPlace = q => {
      const n = q.kinds.length,
        most = [...q.has].sort((a, b) => b[1] - a[1] || counts[b[0]] - counts[a[0]]).map(e => low(WEEDS[e[0]][0])),
        found = n ? `${n < 5 ? 'Found: ' : 'Most common: '}${list(most.slice(0, 4))}.` : '';
      A.read(
        `${q.name}: ${n ? kinds(n) : 'no weeds found'}`,
        `${fmt(q.feet)} feet, searched in ${q.years.join(' and ')}. ${found}`,
      );
    },
    aboutAll = () =>
      A.read(
        `${counts.filter(Boolean).length} kinds of weeds at ${N} places`,
        'In the summers of 1998 and 1999, crews searched roads, trails, corrals, campgrounds, and developed areas. Each seed on a seed head is one kind of non-native plant.',
      ),
    aboutWeed = k => {
      const [name, latin] = WEEDS[k],
        at = places.filter(q => q.has.has(k)),
        [a, b] = [at[0], at.at(-1)],
        where =
          at.length === 1
            ? `Found only at ${a.name}, at ${fmt(a.feet)} feet.`
            : `Found from ${fmt(a.feet)} to ${fmt(b.feet)} feet.`;
      A.read(`${name}: ${counts[k]} of ${N} places`, [where, NOTES[latin]].filter(Boolean).join(' '));
      const photo = LZ('field').p[PHOTOS[latin]] || PHOTOS[latin]; // some are on a species card already
      if (!photo) return;
      const f = H('figure', { class: 'weedphoto' }, el.read);
      shown(H('img', { src: photo.p, alt: name }, f));
      const by = H('figcaption', {}, f, 'Photo: ');
      if (photo.i)
        H(
          'a',
          { href: `https://www.inaturalist.org/photos/${photo.i}`, target: '_blank', rel: 'noopener' },
          by,
          photo.by,
        );
      else by.append(photo.by);
      by.append(`, ${photo.l.replace('-', ' ')}`);
    },
    tell = () => {
      if (chosen && !chosen.inside) aboutPlace(chosen);
      else if (weed >= 0) aboutWeed(weed);
      else if (chosen) aboutPart(chosen);
      else aboutAll();
    },
    legend = () =>
      A.legend(
        weed < 0
          ? ORDER.map(k => ({ c: FLOWERS[k].c, l: FLOWERS[k].t }))
          : [
              { c: color(weed), l: 'One seed head for each place that had it. A larger head means more plants' },
              { c: '#7e8c89', l: 'Bare stem: searched, none found' },
            ],
      ),
    // the button for the numbers opens all places, or all weeds of one place
    numbers = () => {
      if (chosen && !chosen.inside && chosen.kinds.length)
        return A.table(
          ['Weed', 'Scientific name', 'Plants'],
          [...chosen.has]
            .sort((a, b) => b[1] - a[1] || a[0] - b[0])
            .map(([k, many]) => [WEEDS[k][0], WEEDS[k][1], MANY[many].t]),
          'the weeds here',
        );
      A.table(
        ['Place', 'Type', 'Elevation (feet)', 'Searched', 'Kinds of weeds'],
        places.map(q => [q.name, TYPES[q.kind].replace(/s$/, ''), q.feet, q.years.join(', '), q.kinds.length]),
        'the places',
      );
    };
  const fresh = () => {
    paint();
    tell();
    legend();
    sign();
    numbers();
    strip.redraw();
  };

  // ---------- controls
  const number = FIRST.map(([latin]) => WEEDS.findIndex(q => q[1] === latin)),
    choose = k => {
      weed = k;
      chosen = null;
      fresh();
      park();
    },
    seg = A.seg([[-1, 'All weeds'], ...FIRST.map(([, short], i) => [number[i], short])], -1, k => {
      pick.value = '';
      choose(k);
    }),
    pick = A.select(
      'Any weed',
      [['', 'Select one'], ...WEEDS.map((q, k) => [k, `${q[0]} (${counts[k]})`]).filter(([k]) => counts[k])],
      '',
      k => {
        if (k === '') return;
        [...seg.children].forEach((b, i) => b.setAttribute('aria-pressed', number[i - 1] === +k));
        choose(+k);
      },
    );
  A.seg(
    [
      ['height', 'By elevation'],
      ['kind', 'By type'],
    ],
    order,
    k => {
      order = k;
      strip.redraw();
    },
  );

  TR.set();
  tell();
  const park = whole(WEST, 37, 58, 4, box, [90, 40]);
  uFar.value = TR.cam.position.distanceTo(TR.c.target);
  fresh();
  A.note(
    'Surveys by the US Geological Survey and the National Park Service, June 1998 to September 1999 (Gerlach and others 2003). Seed heads are drawn far larger than any plant. This is a record of those two summers: some weeds have spread since, and others have been driven back.',
  );

  // ---------- point at a seed head or a column, or select it
  const at = e => {
    const b = TR.host.getBoundingClientRect(),
      px = e.clientX - b.left,
      py = e.clientY - b.top;
    let near = 1.15,
      best = null;
    for (const q of apart < 0.5 ? areas : places) {
      const m = middle(q),
        [a, c, z] = TR.scr(m);
      if (z > 1) continue;
      const rim = TR.scr(m.addScaledVector(above, small(q) * (q.r || 0.4))),
        d = Math.hypot(a - px, c - py) / Math.max(10, Math.hypot(rim[0] - a, rim[1] - c));
      if (d < near) {
        near = d;
        best = q;
      }
    }
    return best;
  };
  const hover = (q, e) => {
    const place = q && !q.inside ? q : null;
    if (place !== over) {
      over = place;
      strip.redraw();
    }
    TR.host.style.cursor = q ? 'pointer' : '';
    tip(e, q ? label(q) : null);
  };
  const select = q => {
    if (!q) return;
    chosen = chosen === q ? null : q;
    fresh();
    if (!chosen) return park();
    const wide = q.inside ? Math.max(...q.inside.map(s => Math.hypot(s.x - q.x, s.z - q.z))) : 0;
    TR.view([q.x, q.z, clamp(10 + wide * 3.6, 13, 34), WEST - 20, 34]);
    TR.turn(false);
  };
  let down = null;
  const on = {
    pointermove: e => e.buttons || hover(at(e), e),
    pointerleave: () => hover(null),
    pointerdown: e => (down = [e.clientX, e.clientY]),
    pointerup: e => {
      if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) select(at(e));
    },
  };
  for (const k in on) TR.host.addEventListener(k, on[k]);
  A.on(() => {
    for (const k in on) TR.host.removeEventListener(k, on[k]);
    TR.host.style.cursor = '';
  });
  const column = e => {
    const [px] = strip.pos(e);
    return row.find(c => px >= c.x && px < c.x + c.w)?.q || null;
  };
  strip.cv.addEventListener('pointermove', e => hover(column(e), e));
  strip.cv.addEventListener('pointerleave', () => hover(null));
  strip.cv.addEventListener('click', e => select(column(e)));
}
