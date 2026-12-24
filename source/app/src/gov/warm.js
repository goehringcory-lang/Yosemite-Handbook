// Two centuries of the park's temperature as light in the sky over Yosemite Valley: one stripe for each year since 1895,
// and after 2025 three rows for three futures. The land takes the light of the chosen year. The Valley was rendered in
// Blender with two lights, a low sun and a soft sky; they are colored and mixed here.
import { H, tip } from '../chart.js';
import { LZ, img } from '../data.js';
import { alive, canvas, words, calm, clamp } from '../kit.js';
import { A } from '../tool.js';
import { NOISE } from './ground.js';
import { glass } from './glass.js';

// degrees Fahrenheit above or below the mean of 1961 to 1990, and their light: the farther from it, the brighter
const RAMP = [
  [-2.6, [92, 176, 255]],
  [-1.2, [38, 98, 176]],
  [0, [40, 52, 66]],
  [1.6, [118, 44, 30]],
  [3.4, [206, 66, 26]],
  [6, [255, 122, 30]],
  [8.6, [255, 188, 62]],
  [12, [255, 246, 214]],
];
const color = t => {
  let i = 0;
  while (i < RAMP.length - 2 && t > RAMP[i + 1][0]) i++;
  const [a, p] = RAMP[i],
    [b, q] = RAMP[i + 1],
    k = clamp((t - a) / (b - a), 0, 1);
  return p.map((v, j) => v + (q[j] - v) * k);
};
const css = t => `rgb(${color(t).map(Math.round)})`;
const signed = t => `${Math.abs(t) < 0.05 ? '' : t > 0 ? '+' : '−'}${Math.abs(t).toFixed(1)} °F`;
const PATHS = [
  [
    'highest',
    'Highest',
    'If global carbon emissions double by 2050. Many scientists now view this path as unlikely.',
  ],
  ['high', 'High', 'If global carbon emissions double by 2100.'],
  ['middle', 'Middle', 'If global carbon emissions remain near today’s level until about 2050, then decline.'],
];
const MARGIN = 0.012; // of the width, left and right of the years

const LIGHT = `uniform vec3 uSize,uGlow;uniform vec4 uPic,uAt;uniform float uTime,uPick,uRow,uShow;
uniform sampler2D tYears,tSky,tSun,tFar;out vec4 o;${NOISE}
vec3 stripe(float i,float row){return texture(tYears,vec2((clamp(i,0.,uAt.x-1.)+.5)/256.,(row+.5)/4.)).rgb*smoothstep(-1.,7.,uShow-i);}
vec3 air(float i){float r=i<uAt.y?0.:uRow;return (stripe(i-5.,r)+stripe(i-2.,r)+stripe(i,r)+stripe(i+2.,r)+stripe(i+5.,r))*.2;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,uSize.y*uSize.z-gl_FragCoord.y)/uSize.z,q=p/uSize.xy;
 // the sky: the color of a year hangs in the air, brighter toward the land, with slow veils
 float u=(q.x-${MARGIN})/(1.-2.*${MARGIN})*uAt.x,i=clamp(floor(u),0.,uAt.x-1.),k=clamp((q.y-uAt.z)/(uAt.w-uAt.z)*3.,0.,2.99),row=i<uAt.y?0.:floor(k);
 vec3 c=stripe(i,row);float veil=noise(vec2(q.x*7.-uTime*.02,q.y*1.3+uTime*.03))*.6+noise(vec2(q.x*31.+uTime*.05,q.y*2.6))*.4;
 c*=.54+.62*smoothstep(-.05,.60,q.y)+.34*(veil-.5);
 float f=fract(u);c*=.90+.10*smoothstep(0.,.10,f)*smoothstep(1.,.90,f);
 float on=1.-smoothstep(.45,.9,abs(u-uPick-.5));if(i>=uAt.y)on*=step(abs(row-uRow),.4);
 c=mix(c,vec3(1.),on*.55);c=max(c,vec3(.024,.032,.046));
 // the land
 vec2 t=(p-uPic.xy)/uPic.zw;
 if(t.y>0.){
  t=clamp(t,.0005,.9995);vec4 a=texture(tSky,t);vec3 soft=a.rgb*a.rgb*.5;float l=dot(soft,vec3(.3,.59,.11));vec3 hue=mix(vec3(1.),soft/max(l,.004),.82);
  float s=texture(tSun,t).r;s*=s*.6;
  float d=texture(tFar,vec2(t.x,t.y*.4985)).r,low=texture(tFar,vec2(t.x,.5015+t.y*.4985)).r;d*=d*64.;
  vec3 w=air(u);
  vec3 g=hue*s*uGlow*3.3+soft*(mix(uGlow,w,.45)*1.25+vec3(.10,.13,.17));
  // air between here and there, and mist that drifts over the floor of the Valley
  vec2 at=vec2((t.x-.5)*1.507*d,d);float drift=noise(at*vec2(1.5,.8)+vec2(uTime*.045,uTime*.012))*.62+noise(at*vec2(4.6,2.3)-vec2(uTime*.07,0.))*.38;
  float fog=1.-exp(-max(d-2.2,0.)*.034),mist=low*(.16+.62*smoothstep(.28,.82,drift));
  g=pow(g,vec3(.86));g=mix(g,(w*.5+uGlow*.5)*.66+vec3(.012,.016,.021),clamp(fog+mist*(1.-fog),0.,.84));
  c=mix(c,g,smoothstep(.02,.98,a.a));
 }
 // on a wide screen the headline stands on the slope at the left
 c*=1.-.52*step(700.,uSize.x)*smoothstep(480.,110.,p.x)*smoothstep(.34,.58,q.y);
 o=vec4(pow(c,vec3(.94)),1.);}`;

export async function warm() {
  const open = alive(),
    S = LZ('warm'),
    P = LZ('valley'),
    first = S.y0,
    last = S.from + S.middle.length - 1,
    n = last - first + 1,
    cut = S.from - first;
  let year = 2025,
    path = 'high',
    row = 1,
    g = null,
    pane = null,
    flat = null,
    pics = null,
    show = calm() ? n + 20 : 0; // how many years have lit up so far
  // the light of every year, as a small picture: one column for each year, one row for each future
  const years = document.createElement('canvas');
  years.width = 256;
  years.height = 4;
  {
    const x = years.getContext('2d'),
      d = x.createImageData(256, 4);
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 256; i++) {
        const j = Math.min(i, n - 1),
          k = PATHS[Math.min(r, 2)][0];
        d.data.set([...color(j < cut ? S.measured[j] : S[k][j - cut]), 255], (r * 256 + i) * 4);
      }
    x.putImageData(d, 0, 0);
  }
  // where the Valley stands: the summit of El Capitan always has sky above it
  const place = (W, Hh) => {
    const slim = W < 900, // the headline is as wide as the picture
      top = Hh * (slim ? 0.4 : 0.17),
      w = Math.max(W, (Hh - top) * 2.5),
      h = w / 2,
      y = top - h * 0.125;
    return {
      x: clamp(W / 2 - w * (slim ? 0.42 : 0.5), W - w, 0),
      y,
      w,
      h,
      rows: [slim ? 0.31 : 0, (y + h * 0.25) / Hh],
    };
  };
  const value = (y, k = path) => (y < S.from ? S.measured[y - first] : S[k][y - S.from]);
  const X = (y, W) => W * (MARGIN + ((y - first + 0.5) / n) * (1 - 2 * MARGIN));
  // an average year has plain daylight. The farther from it, the more color
  const glow = [0, 0, 0],
    goal = [0, 0, 0];
  const light = (y, k = path) => {
    const t = value(clamp(y, first, last), k),
      a = clamp(Math.abs(t) / 2.2, 0, 1) * 0.92,
      hue = color(t).map(v => (v / 255) ** 1.1),
      gain = 0.62 / Math.max(...hue, 0.62);
    [0.4, 0.44, 0.49].forEach((v, i) => (goal[i] = v * (1 - a) + hue[i] * Math.max(1, gain) * a));
  };

  // without the graphics chip: the same picture, plainer
  const plain = (x, W, Hh) => {
    const p = place(W, Hh);
    x.fillStyle = '#0a1216';
    x.fillRect(0, 0, W, Hh);
    const wide = (W * (1 - 2 * MARGIN)) / n;
    for (let i = 0; i < n; i++)
      for (let r = 0; r < (i < cut ? 1 : 3); r++) {
        const a = i < cut || !r ? 0 : p.rows[0] + ((p.rows[1] - p.rows[0]) * r) / 3,
          b = i < cut || r === 2 ? 1 : p.rows[0] + ((p.rows[1] - p.rows[0]) * (r + 1)) / 3;
        x.fillStyle =
          i === year - first && (i < cut || r === row)
            ? '#fff'
            : css(i < cut ? S.measured[i] : S[PATHS[r][0]][i - cut]);
        x.fillRect(X(first + i, W) - wide / 2, a * Hh, wide + 0.5, (b - a) * Hh);
      }
    if (!pics) return;
    const k = document.createElement('canvas');
    k.width = pics[0].width;
    k.height = pics[0].height;
    const y = k.getContext('2d');
    y.drawImage(pics[0], 0, 0);
    y.globalCompositeOperation = 'source-atop';
    y.fillStyle = `rgba(${glow.map(v => Math.round(v * 190))},.5)`;
    y.fillRect(0, 0, k.width, k.height);
    x.drawImage(k, p.x, p.y, p.w, p.h);
  };
  const paint = time => {
    if (!pics) return;
    if (!pane) return flat?.redraw();
    const W = pane.cv.clientWidth,
      Hh = pane.cv.clientHeight;
    if (!W || !Hh) return;
    const p = place(W, Hh);
    pane.draw(W, Hh, {
      uPic: [p.x, p.y, p.w, p.h],
      uAt: [n, cut, ...p.rows],
      uGlow: glow,
      uTime: time,
      uPick: year - first,
      uRow: row,
      uShow: show,
    });
  };

  // ---------- the same years as a graph, in front of the forest
  const draw = (x, W, Hh) => {
    x.clearRect(0, 0, W, Hh);
    const foot = Hh - 24,
      top = 10,
      Y = t => foot - ((t + 3) / 15.5) * (foot - top),
      wide = Math.max(1, (W * (1 - 2 * MARGIN)) / n - 1);
    for (const t of [0, 5, 10]) {
      x.fillStyle = t ? 'rgba(190,206,210,.20)' : 'rgba(190,206,210,.55)';
      x.fillRect(W * MARGIN, Y(t), W * (1 - 2 * MARGIN), 1);
      if (t) words(x, `+${t} °F`, W * MARGIN + 2, Y(t) - 4, { s: 15, w: 550, c: '#c3d0ce', halo: 'rgba(6,13,16,.9)' });
    }
    S.measured.forEach((t, i) => {
      x.fillStyle = css(t);
      const a = Y(Math.max(0, t)),
        b = Y(Math.min(0, t));
      x.fillRect(X(first + i, W) - wide / 2, a, wide, Math.max(1.5, b - a));
    });
    for (const [k] of PATHS) {
      const on = k === path;
      x.lineWidth = on ? 3.5 : 2;
      x.globalAlpha = on ? 1 : 0.6;
      x.lineJoin = 'round';
      for (let i = 1; i < S[k].length; i++) {
        x.strokeStyle = css(S[k][i]);
        x.beginPath();
        x.moveTo(X(S.from + i - 1, W), Y(S[k][i - 1]));
        x.lineTo(X(S.from + i, W), Y(S[k][i]));
        x.stroke();
      }
      x.globalAlpha = 1;
    }
    for (const y of W < 560 ? [1900, 1950, 2000, 2050] : [1900, 1920, 1940, 1960, 1980, 2000, 2020, 2040, 2060, 2080])
      words(x, y, X(y, W), Hh - 6, { s: 15, w: 550, a: 'center', c: '#c3d0ce', halo: 'rgba(6,13,16,.9)' });
    const a = X(year, W);
    x.fillStyle = '#fff';
    x.fillRect(a - 1, 0, 2, foot);
    x.beginPath();
    x.arc(a, Y(value(year)), 5, 0, 7);
    x.fill();
  };
  // the last ten years of a path
  const mean = k => S[k].slice(-10).reduce((a, b) => a + b, 0) / 10;
  let tags = [],
    host = null;
  // the names of the futures stand in the sky, where it splits
  const label = () => {
    const W = host.clientWidth,
      Hh = host.clientHeight;
    if (!W || !Hh) return;
    const { rows } = place(W, Hh);
    tags.forEach((s, i) => {
      const [k, name] = PATHS[i];
      s.textContent = W < 900 ? `${name} +${mean(k).toFixed(1)} °F` : `${name}: +${mean(k).toFixed(1)} °F by the 2090s`;
      s.style.top = `${100 * (rows[0] + ((rows[1] - rows[0]) * (i + 0.5)) / 3)}%`;
    });
  };
  A.tall(480);
  A.pane(h => {
    host = h;
    pane = glass(h, LIGHT);
    if (!pane) flat = canvas(h, plain, { 'aria-hidden': 'true' });
    const names = H('div', { class: 'futures', 'aria-hidden': 'true' }, h);
    names.style.left = `calc(${(100 * X(S.from, 1)).toFixed(2)}% + 6px)`;
    tags = PATHS.map((_, i) => H('span', { class: i === row ? 'on' : '' }, names));
    g = canvas(H('div', { class: 'under-map low thin' }, h), draw, {
      'aria-label':
        'Park temperature compared with the 1961 to 1990 average: measured through 2025, with three projected pathways through 2099',
    });
  }, 'opener');
  label();
  const ro = new ResizeObserver(() => {
    label();
    paint(performance.now() / 1000);
  });
  ro.observe(host);
  A.on(() => ro.disconnect());

  const say = () => {
    const t = value(year),
      by = Math.abs(t).toFixed(1);
    A.read(
      `${year}: ${Math.abs(t) < 0.05 ? 'an average year' : `${by} °F ${t > 0 ? 'warmer' : 'cooler'}`}`,
      year < S.from
        ? 'Measured across the park and compared with the 1961 to 1990 average.'
        : `${PATHS.find(p => p[0] === path)[2]}${path === 'highest' ? '' : ' Modeled projection, not a measurement.'}`,
    );
  };
  let ready = false;
  const set = A.slider({
    min: first,
    max: last,
    v: year,
    label: 'Year',
    f: String,
    play: 110,
    on: y => {
      year = y;
      light(y);
      if (!ready) return;
      show = n + 20;
      if (calm() || !pane) glow.splice(0, 3, ...goal);
      say();
      g.redraw();
      if (calm() || !pane) paint(4);
    },
  });
  A.seg(
    [
      ['middle', 'Middle future'],
      ['high', 'High'],
      ['highest', 'Highest'],
    ],
    path,
    k => {
      path = k;
      row = PATHS.findIndex(p => p[0] === k);
      tags.forEach((t, i) => t.classList.toggle('on', i === row));
      set(Math.max(year, 2090));
    },
  );
  A.read(
    '131 years measured. Three possible futures.',
    innerWidth < 700
      ? 'Blue: cooler. Red and gold: warmer.'
      : 'Each stripe in the sky represents one year in the park. Blue means cooler than average; red and gold mean warmer. After 2025, the sky splits into three projections.',
  );
  A.legend([
    { c: css(-2), l: '2 °F cooler' },
    { c: css(0), l: '1961 to 1990 average' },
    { c: css(2.5), l: '2.5 °F warmer' },
    { c: css(6), l: '6 °F' },
    { c: css(11), l: '11 °F' },
  ]);
  A.note(
    'Measured years: NOAA weather station data mapped across every 3 miles of the park. Projected years: the average of California’s climate models across three greenhouse-gas pathways. Model averages look smoother than real years will be. Since 2016, the park has warmed slightly less than the models project. Yosemite Valley is a 3D rendering from lidar and satellite imagery. Its sky is a chart inspired by Ed Hawkins’s warming stripes, not a view of actual weather.',
  );
  A.table(
    ['Years', 'Compared with 1961 to 1990'],
    [
      ...[1895, 1905, 1915, 1925, 1935, 1945, 1955, 1965, 1975, 1985, 1995, 2005, 2016].map(y => {
        const s = S.measured.slice(y - first, y - first + 10),
          t = s.reduce((a, b) => a + b, 0) / s.length;
        return [`${y} to ${y + 9}`, signed(t)];
      }),
      ...PATHS.toReversed().map(([k, name]) => [`2090 to 2099, ${name.toLowerCase()}`, signed(mean(k))]),
    ],
  );
  // every point of the picture belongs to a year: the sky, the land under it and the graph
  const yearAt = e => {
    const b = host.getBoundingClientRect();
    return clamp(first + Math.floor((((e.clientX - b.left) / b.width - MARGIN) / (1 - 2 * MARGIN)) * n), first, last);
  };
  host.style.touchAction = 'pan-y';
  host.style.cursor = 'ew-resize';
  const down = e => !e.target.closest('button, a, input') && set(yearAt(e)),
    move = e => {
      if (e.target.closest('button, a, input')) return tip(null);
      const y = yearAt(e);
      if (e.buttons) set(y);
      tip(
        e,
        y < S.from
          ? [y, ['compared with 1961 to 1990', signed(value(y)), css(value(y))]]
          : [y, ...PATHS.map(([k, name]) => [name, signed(S[k][y - S.from]), css(S[k][y - S.from])])],
      );
    },
    out = () => tip(null);
  for (const [k, f] of [
    ['pointerdown', down],
    ['pointermove', move],
    ['pointerleave', out],
  ]) {
    host.addEventListener(k, f);
    A.on(() => host.removeEventListener(k, f));
  }

  light(year);
  glow.splice(0, 3, ...goal);
  ready = true;
  pics = await Promise.all([img(P.sky), img(P.sun), img(P.far)]);
  if (!open()) return;
  if (pane) {
    pane.table('tYears', years);
    ['tSky', 'tSun', 'tFar'].forEach((k, i) => pane.table(k, pics[i]));
  }
  if (calm() || !pane) return paint(4);
  // the years light up one after another, and the land takes the light of each
  let then = performance.now();
  const loop = now => {
    if (!open()) return;
    requestAnimationFrame(loop);
    if (document.hidden || now - then < (loop.cost > 40 ? 120 : 30)) return;
    const dt = Math.min(0.1, (now - then) / 1000);
    then = now;
    if (show < n + 8) {
      show += dt * 46;
      light(show >= n ? year : first + Math.floor(show));
    }
    glow.forEach((v, i) => (glow[i] = v + (goal[i] - v) * Math.min(1, dt * 4)));
    const a = performance.now();
    paint(now / 1000);
    loop.cost = (loop.cost || 0) * 0.8 + (performance.now() - a) * 0.2;
  };
  requestAnimationFrame(loop);
}
