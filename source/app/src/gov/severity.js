// How hard the large fires of 40 years burned, year by year. The fires of the open year glow on the map, older burns stay
// as cool traces. A tap on the ground gives the history of that spot. Below the map: acres burned in the park each year.
import { H, tip } from '../chart.js';
import { LZ, img } from '../data.js';
import { env, alive, canvas, words, calm, clamp } from '../kit.js';
import { A } from '../tool.js';
import { el } from '../picture.js';
import { T, dark, dress, frames, whole } from './ground.js';
import { burns, sum, acres, percent, title, open as chosen, CLASSES, KINDS, OTHER, FIRST, LAST } from './burns.js';

// Each burn sheet holds, in four channels, how much of a square burned in each of the four classes, so that colors blend
// from afar as the ground itself does. tGround: hills and shadows, and the border of the park. tGlow: a small soft picture of
// the hardest burned parts, so that they glow. A map that stands still reads one state of each sheet, a fading one reads both.
const GROUND = `uniform sampler2D tGround,tNowA,tNowB,tOldA,tOldB,tGlow;uniform vec3 uVoid,uC[4];uniform float uMix,uTime,uRing;uniform vec2 uSize,uWide,uSpot;
vec3 tint(vec4 w){return (w.r*uC[0]+w.g*uC[1]+w.b*uC[2]+w.a*uC[3])/max(dot(w,vec4(1.)),.001);}
void main(){if(hidden())discard;vec2 k=km(),b=k/uSize,ground=texture2D(tGround,vUv).rg;vec3 see=texture2D(tSee,vUv).rgb;
 float light=ground.r,green=dot(see,vec3(.3,.59,.11));
 vec3 c=mix(vec3(.030,.052,.066),vec3(.36,.43,.465),pow(light,1.4))*(.74+green*.8);
 vec4 old,now,g=texture2D(tGlow,k/uWide);
 if(uMix<=0.){old=texture2D(tOldA,b);now=texture2D(tNowA,b);}
 else if(uMix>=1.){old=texture2D(tOldB,b);now=texture2D(tNowB,b);}
 else{old=mix(texture2D(tOldA,b),texture2D(tOldB,b),uMix);now=mix(texture2D(tNowA,b),texture2D(tNowB,b),uMix);}
 float was=min(1.,dot(old,vec4(1.))),is=min(1.,dot(now,vec4(1.)));
 c=mix(c,tint(old)*(.10+.42*light),was*.62);
 c=mix(c,tint(now)*(.34+.78*light),is*.97);
 vec2 hot=mix(g.rg,g.ba,uMix);float far=smoothstep(.02,.09,fwidth(k.x));
 if(hot.r+hot.g>.004)c+=(uC[3]*hot.r+uC[2]*hot.g)*(.86+.14*noise(k*1.7+vec2(uTime*.5,-uTime*.34)))*(1.-.62*is)*mix(.35,1.,far);
 float in_=inPark(),edge=ground.g;c=mix(c*.42,c,in_);
 c=mix(c,vec3(1.,.93,.70),mix(smoothstep(.55,.95,edge)*.75,min(1.,edge*1.5)*.72,far));
 float d=length(k-uSpot);c=mix(c,vec3(1.),uRing*(smoothstep(.16,.04,abs(d-.75))+smoothstep(.22,.10,d)));
 c=mix(uVoid,c,middle());gl_FragColor=vec4(c,1.);}`;

const color = c => new T.Vector3(...[1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255));

export async function severity() {
  const open = alive(),
    TR = env.TR,
    S = LZ('severity');
  A.map();
  A.tall(600);
  A.room(470);
  TR.set({});
  const [B, light] = await Promise.all([burns(), img(S.relief)]);
  if (!open()) return;

  // ---------- the burns as textures
  const texture = (t, sharp = 1) => {
      t.minFilter = T.LinearMipmapLinearFilter;
      t.magFilter = T.LinearFilter;
      t.generateMipmaps = true;
      t.anisotropy = sharp;
      t.needsUpdate = true;
      A.on(() => t.dispose());
      return t;
    },
    // step 2: four squares of a map go into one of the sheet
    sheet = (step, sharp) => {
      const w = Math.ceil(B.w / step),
        d = new Uint8Array(w * Math.ceil(B.h / step) * 4),
        full = step > 1 ? 63 : 255,
        at = (i, j, c) => (((j / step) | 0) * w + ((i / step) | 0)) * 4 + (c > 4 ? 0 : c - 1);
      return {
        d,
        t: texture(new T.DataTexture(d, w, d.length / w / 4, T.RGBAFormat), sharp),
        add: (i, j, c) => c < 6 && (d[at(i, j, c)] += full),
        take: (i, j, c) => c && c < 6 && (d[at(i, j, c)] -= full),
      };
    },
    slim = innerWidth < 700,
    // two states of the map, so that one can fade into the other
    now = [0, 1].map(() => sheet(slim ? 2 : 1, 2)),
    old = [0, 1].map(() => ({ ...sheet(2), last: new Uint8Array(B.w * B.h), at: 0 }));
  // the last burn before this year, at every spot
  const before = (s, year) => {
    if (year === s.at) return;
    if (year < s.at) {
      s.d.fill(0);
      s.last.fill(0);
      s.at = 0;
    }
    for (const f of B.fires)
      if (f.year >= s.at && f.year < year)
        B.each(f, (i, j, c) => {
          const q = j * B.w + i;
          s.take(i, j, s.last[q]);
          s.add(i, j, (s.last[q] = c));
        });
    s.at = year;
    s.t.needsUpdate = true;
  };
  // the glow of the open year: how much of each block of 16 by 16 squares burned at high and at moderate severity, blurred
  // once a little and once widely. The first two channels belong to the one state of the map, the last two to the other
  const BLOCK = 16,
    gw = Math.ceil(B.w / BLOCK),
    gh = Math.ceil(B.h / BLOCK),
    glow = new T.DataTexture(new Uint8Array(gw * gh * 4), gw, gh, T.RGBAFormat);
  glow.minFilter = glow.magFilter = T.LinearFilter;
  A.on(() => glow.dispose());
  // the mean of 2 r + 1 blocks, along the rows and then along the columns
  const blur = (v, r) => {
    for (const [lines, length, line, step] of [
      [gh, gw, gw, 1],
      [gw, gh, 1, gw],
    ]) {
      const out = new Float32Array(v.length);
      for (let q = 0; q < lines; q++)
        for (let i = 0, run = 0; i < length + r; i++) {
          if (i < length) run += v[q * line + i * step];
          if (i > 2 * r) run -= v[q * line + (i - 2 * r - 1) * step];
          if (i >= r) out[q * line + (i - r) * step] = run / (2 * r + 1);
        }
      v = out;
    }
    return v;
  };
  const shine = (state, blocks) =>
    [
      [1, 0.42, 0.5], // high severity: the strength of the narrow and of the wide glow
      [0, 0.12, 0.22],
    ].forEach(([high, near, wide], i) => {
      const v = blocks[high].map(q => q / BLOCK ** 2),
        a = blur(blur(v, 1), 1),
        b = blur(blur(v, 4), 4);
      for (let q = 0; q < v.length; q++) glow.image.data[q * 4 + state * 2 + i] = 255 * (a[q] * near + b[q] * wide);
      glow.needsUpdate = true;
    });
  // the hardest burn of all years at every spot
  let hardest = null;
  const worst = () => {
    if (hardest) return hardest;
    const rank = [0, 1, 2, 3, 4, 1, 0];
    hardest = new Uint8Array(B.w * B.h);
    for (const f of B.fires)
      B.each(f, (i, j, c) => {
        const q = j * B.w + i;
        if (rank[c] > hardest[q]) hardest[q] = rank[c];
      });
    return hardest;
  };
  // the fires of one year, or without a year the hardest burns
  const during = (state, year) => {
    const s = now[state],
      blocks = [0, 1].map(() => new Float32Array(gw * gh)),
      add = (i, j, c) => {
        s.add(i, j, c);
        if (c === 3 || c === 4) blocks[c - 3][((j / BLOCK) | 0) * gw + ((i / BLOCK) | 0)]++;
      };
    s.d.fill(0);
    if (year) for (const f of B.fires) f.year === year && B.each(f, add);
    else worst().forEach((c, q) => c && add(q % B.w, (q / B.w) | 0, c));
    s.t.needsUpdate = true;
    shine(state, blocks);
  };

  const U = {
    tGlow: { value: glow },
    tNowA: { value: now[0].t },
    tNowB: { value: now[1].t },
    tOldA: { value: old[0].t },
    tOldB: { value: old[1].t },
    uC: { value: CLASSES.map(c => color(c[1])) },
    uVoid: { value: dark() },
    uSize: { value: new T.Vector2(B.w * B.cell, B.h * B.cell) },
    uWide: { value: new T.Vector2(gw, gh).multiplyScalar(BLOCK * B.cell) },
    uMix: { value: 0 },
    uTime: { value: 0 },
    uSpot: { value: new T.Vector2(-99, -99) },
    uRing: { value: 0 },
  };
  // red: hills and shadows. Green: the border of the park, wide enough to stay whole from afar
  {
    const c = document.createElement('canvas');
    [c.width, c.height] = [1240, 1620];
    const x = c.getContext('2d');
    x.drawImage(light, 0, 0, 1240, 1620);
    x.globalCompositeOperation = 'multiply';
    x.fillStyle = '#f00';
    x.fillRect(0, 0, 1240, 1620);
    x.globalCompositeOperation = 'lighter';
    x.strokeStyle = '#0f0';
    x.lineWidth = 3;
    for (const b of env.D.bnd) {
      x.beginPath();
      for (let i = 0; i < b.length; i += 2) x.lineTo(b[i] / 50, 1620 - b[i + 1] / 50);
      x.closePath();
      x.stroke();
    }
    U.tGround = { value: texture(new T.CanvasTexture(c)) };
  }
  dress(GROUND, U);

  // ---------- what the map shows: a year, or null for all of them
  let want = 2013,
    shown,
    side = 1; // the state that is in view, 0 or 1
  const change = () => {
    shown = want;
    side = 1 - side;
    during(side, shown);
    before(old[side], shown || FIRST);
    U.uMix.value = 1 - side;
    if (calm() || shown === undefined) U.uMix.value = side;
    const L = B.fires
      .filter(f => f.year === shown && (f.total >= 50 || f.all > 5000))
      .sort((a, b) => b.total - a.total || b.all - a.all);
    TR.label(L.map(f => [title(f), ...f.at, 260]));
    TR.place(); // or the names lie in the corner until the next frame
  };
  let rest = 0; // the glow breathes so slowly that 20 pictures a second are enough for it
  frames(dt => {
    if (want !== shown) change();
    const d = side - U.uMix.value;
    if (d) {
      U.uMix.value = Math.abs(d) < 0.02 ? side : U.uMix.value + Math.sign(d) * Math.min(Math.abs(d), dt * 2.2);
      return true;
    }
    if (calm() || (rest += dt) < 0.05) return false;
    U.uTime.value += rest;
    rest = 0;
    return true;
  });

  // ---------- the strip: acres burned in the park each year
  const box = H('div', { class: 'under-map low' }, el.view);
  A.on(() => box.remove());
  const Y = S.years.map((v, i) => ({ year: FIRST + i, v, total: sum(v) })),
    most = 84000,
    lay = W => {
      const x0 = W < 560 ? 12 : 74,
        x1 = W - (W < 560 ? 12 : 20);
      return { x0, x1, one: (x1 - x0) / Y.length };
    };
  const g = canvas(
    box,
    (x, W, Hh) => {
      x.clearRect(0, 0, W, Hh);
      const { x0, x1, one } = lay(W),
        foot = Hh - 25,
        up = v => (v / most) * (foot - 30);
      for (const v of [40000, 80000]) {
        x.fillStyle = 'rgba(255,255,255,.16)';
        x.fillRect(x0, foot - up(v), x1 - x0, 1);
        if (W >= 560)
          words(x, v.toLocaleString('en-US'), x0 - 8, foot - up(v) + 5, { s: 15, w: 500, a: 'right', c: '#a3b5b2' });
      }
      x.fillStyle = 'rgba(255,255,255,.34)';
      x.fillRect(x0, foot, x1 - x0, 1);
      Y.forEach(({ year, v }, i) => {
        const on = !want || year === want,
          a = x0 + i * one,
          wide = Math.min(22, one - 2);
        if (year === want) {
          x.fillStyle = 'rgba(255,255,255,.13)';
          x.fillRect(a, 24, one, foot - 24);
        }
        let y = foot;
        CLASSES.forEach(([, c], k) => {
          const h = up(v[k] + (k ? 0 : v[4]));
          if (h < 0.4) return;
          x.globalAlpha = on ? 1 : 0.5;
          x.fillStyle = c;
          x.fillRect(a + (one - wide) / 2, y - h, wide, Math.max(1, h - (h > 6 ? 1 : 0)));
          y -= h;
        });
        x.globalAlpha = 1;
        if (year === want || (year % (W < 560 ? 10 : 5) === 0 && (!want || Math.abs(year - want) * one > 40)))
          words(x, String(year), a + one / 2, Hh - 6, {
            s: 15,
            w: year === want ? 700 : 500,
            a: 'center',
            c: year === want ? '#fff' : '#a3b5b2',
          });
      });
      words(x, W < 560 ? 'Acres in the park, by severity' : 'Acres burned in the park each year, by severity', x0, 17, {
        s: 15,
        w: 600,
        c: '#dfeaf0',
      });
    },
    { 'aria-label': `Acres burned in the park each year, ${FIRST} to ${LAST}, by severity` },
  );
  const home = whole(232, 26, 46, 5, box, [60, 60]);
  const yearAt = e => {
    const { x0, one } = lay(g.W);
    return clamp(FIRST + Math.floor((g.pos(e)[0] - x0) / one), FIRST, LAST);
  };
  g.cv.style.cursor = 'pointer';
  g.cv.addEventListener('click', e => set(yearAt(e)));
  g.cv.addEventListener('pointermove', e => {
    if (e.buttons && e.pointerType === 'mouse') set(yearAt(e));
    const q = Y[yearAt(e) - FIRST];
    tip(
      e,
      q.total
        ? [
            `${q.year}: ${acres(q.total)} acres in the park`,
            ...CLASSES.map(([l, c], k) => [acres(q.v[k]), l.toLowerCase(), c]).reverse(),
          ]
        : [`${q.year}: no large fire mapped in the park`],
    );
  });
  g.cv.addEventListener('pointerleave', () => tip(null));

  // ---------- words
  const list = L => (L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L.at(-1)),
    NUMBER = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
  let shares = null; // of the park: burned at least once, and burned at high severity at least once
  const say = () => {
    if (!want) {
      if (!shares) {
        const one = ((B.cell * 1000) ** 2 / 4046.8564 / S.park) * 100;
        shares = [0, 0];
        worst().forEach((c, q) => {
          if (!c || !B.inside(q % B.w, (q / B.w) | 0)) return;
          shares[0] += one;
          if (c === 4) shares[1] += one;
        });
      }
      return A.read(
        '40 years of fire on one map',
        `From ${FIRST} to ${LAST}, large fires burned ${Math.round(shares[0])}% of the park at least once. Only ${Math.round(shares[1])}% of the park burned at high severity.`,
      );
    }
    const { v, total } = Y[want - FIRST],
      L = B.inPark.filter(f => f.year === want).sort((a, b) => b.total - a.total),
      names = L.map(f => f.name);
    if (!total)
      return A.read(
        `${want}: no large fire in the park`,
        B.fires.some(f => f.year === want)
          ? 'Large fires burned outside the boundary. The faint colors mark earlier burns.'
          : 'Smaller fires are not on these maps. The faint colors mark earlier burns.',
      );
    A.read(
      L.length === 1
        ? `${want}: ${/^(Near|Unn)/.test(names[0]) ? 'one fire ' + names[0].replace(/^Unnamed, /, '').replace('Near', 'near') : 'the ' + title(L[0])}`
        : `${want}: ${NUMBER[L.length] || L.length} large fires`,
      `${acres(total)} acres in the park: ${percent(v[3], total)} burned at high severity, ${percent(v[2], total)} at moderate, ${percent(v[1], total)} at low. The rest barely burned.`,
    );
  };
  // one fire, chosen from the list
  const tell = f =>
    A.read(
      `${title(f)}, ${f.year}`,
      `${acres(f.total)} acres in the park, a ${KINDS[f.kind][1]}: ${percent(f.park[3], f.total)} burned at high severity, ${percent(f.park[2], f.total)} at moderate, ${percent(f.park[1], f.total)} at low. The rest barely burned.`,
    );
  const set = v => slide(v);
  let slide = () => {};
  const views = A.seg(
    [
      ['year', 'Year by year'],
      ['all', 'All years'],
    ],
    'year',
    k => {
      want = k === 'all' ? null : (last ?? 2013);
      U.uRing.value = 0;
      TR.moved && home();
      say();
      g.redraw();
    },
  );
  let last = 2013;
  slide = A.slider({
    min: FIRST,
    max: LAST,
    v: 2013,
    label: 'Year',
    play: 900,
    on: y => {
      want = last = y;
      U.uRing.value = 0;
      [...views.children].forEach((b, i) => b.setAttribute('aria-pressed', i === 0));
      say();
      g.redraw();
    },
  });
  // one fire, close up
  const visit = f => {
    set(f.year);
    tell(f);
    choose.value = B.inPark.indexOf(f);
    TR.view([...f.at, clamp(Math.sqrt(f.total) * 0.21, 13, 46), 232, 40]);
  };
  const choose = A.select(
    'Go to a fire',
    [
      ['', 'Whole park'],
      ...[...B.inPark]
        .sort((a, b) => a.name.localeCompare(b.name) || a.year - b.year)
        .map(f => [B.inPark.indexOf(f), `${f.name}, ${f.year}`]),
    ],
    '',
    v => (v === '' ? (home(), say()) : visit(B.inPark[v])),
  );
  // a fire that was picked in the picture beside this one
  if (chosen.fire) visit(B.inPark.find(f => f.name === chosen.fire.name && f.year === chosen.fire.year));
  chosen.fire = null;
  A.click(({ x, z }) => {
    const past = B.fires.map(f => [f, B.hard(f, x, z)]).filter(q => q[1]);
    U.uSpot.value.set(x, z);
    U.uRing.value = 1;
    TR.dirty = true;
    const word = c => (c > 4 ? OTHER[c] : CLASSES[c - 1][0].toLowerCase());
    A.read(
      past.length
        ? `Burned ${past.length === 1 ? 'once' : past.length === 2 ? 'twice' : past.length + ' times'}, ${FIRST} to ${LAST}`
        : `No large fire here, ${FIRST} to ${LAST}`,
      past.length
        ? past.map(([f, c]) => `${f.year}, ${title(f)}: ${word(c)}.`).join(' ')
        : 'Smaller fires, and fires before or after those years, are not on these maps.',
    );
  });
  A.legend([...CLASSES.map(([l, c]) => ({ l, c }))]);
  A.note(
    'Federal burn severity maps, 1984 to 2023, for fires of about 1,000 acres or larger. Most compare satellite images from before a fire and from the next growing season. Analysts set the limits between classes for each fire, so compare fires with care. Acres count ground inside the park, are this project’s calculation, and can differ slightly from park records. “All years” shows the hardest burn at every spot. Vertical elevation is exaggerated 1.35 times.',
  );
  A.table(
    ['Year', 'Acres in the park', 'Unburned to low', 'Low', 'Moderate', 'High', 'Greener', 'Not known'],
    [...Y].reverse().map(q => [q.year, q.total, ...q.v]),
  );
}
