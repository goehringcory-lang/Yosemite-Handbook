// Eleven centuries of the Merced River as a slab of wood. One ring for each year, as wide as that year's river. The river
// itself runs across the rings.
import { tip } from '../chart.js';
import { LZ, un } from '../data.js';
import { alive, canvas, words, calm, clamp } from '../kit.js';
import { A } from '../tool.js';
import { glass } from './glass.js';

const HALO = 'rgba(10,8,6,.88)',
  GAUGE = 1901; // the first year of the gauge near Merced Falls, which the trees were compared with
const STORIES = [
  {
    name: 'Driest year',
    from: 1562,
    to: 1598,
    year: 1580,
    t: [
      '1580: one-tenth of a river',
      'The narrowest ring in the record. Tree rings indicate the river carried only about 10% of its normal annual flow.',
    ],
  },
  {
    name: 'Twelve dry years',
    from: 1440,
    to: 1472,
    year: 1457,
    mark: [1450, 1461],
    tag: '1450 to 1461: twelve dry years',
    up: 34,
    t: [
      '1450 to 1461: twelve dry years in a row',
      'Not one year reached the median. On average, the river carried 69% of its normal flow.',
    ],
  },
  {
    name: 'Twenty wet years',
    from: 1312,
    to: 1351,
    year: 1330,
    mark: [1322, 1341],
    tag: '1322 to 1341: wet',
    up: 0,
    t: ['1322 to 1341: the wettest twenty years', 'On average, the river carried 130% of its normal flow.'],
  },
  {
    name: 'Muir’s first visit',
    from: 1850,
    to: 1882,
    year: 1868,
    t: [
      '1864 and 1868',
      'The Yosemite Grant became law in the eighth driest year of these eleven centuries. John Muir first visited in the second wettest.',
    ],
  },
  {
    name: '1924 to 1933',
    from: 1914,
    to: 1944,
    year: 1924,
    mark: [1924, 1933],
    tag: '1924 to 1933: the driest ten',
    up: 38,
    t: [
      '1924 to 1933: the driest ten years',
      'The river carried 64% of its normal flow. No other ten-year span in the record was as dry.',
    ],
  },
];

const WOOD = `
uniform vec3 uSize;     // width and height of the picture, points in each of its units
uniform vec3 uView;     // radius at the left edge, radius in one unit of the picture, height of the middle line
uniform vec4 uPick;     // the chosen ring: from, to, strength; how much of the river is drawn
uniform float uT,uLamp,uRing;
uniform sampler2D tCum,tIdx,tTone,tRiver;
out vec4 o;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float at(sampler2D t,int i){return texelFetch(t,ivec2(i,0),0).r;}
vec2 ring(float r){int i=int(at(tIdx,clamp(int(r*4096.),0,4095)));for(int k=0;k<12;k++){if(r<at(tCum,i+1))break;i++;}
 float a=at(tCum,i),b=at(tCum,i+1);return vec2(i,clamp((r-a)/(b-a),0.,1.));}
float tallest(float h){return clamp(h*.076,16.,40.);}
void main(){
 vec2 q=vec2(gl_FragCoord.x,uSize.y*uSize.z-gl_FragCoord.y)/uSize.z;           // points of the page, from the top left
 vec2 p=vec2(uView.x+q.x*uView.y,(q.y-uView.z)*uView.y);
 float a=atan(p.y,p.x),r0=length(p);
 // no tree is round: the rings swing a little, but not on the middle line, where the years are read
 float off=1.-exp(-a*a*18.);
 float r=r0*(1.+off*(.035*sin(a*3.+.6)+.016*sin(a*7.+2.)+.010*(n2(vec2(a*9.,r0*5.))-.5)));
 float px=uView.y/uSize.z;
 vec3 c=vec3(0.);
 // grain and fibers keep their size on the screen, however close the view is
 float L=max(0.,log2(.0009/uView.y)),L0=floor(L),L1=fract(L),z0=exp2(L0);
 float grain=mix(n2(vec2(p.y*900.*z0,r0*240.*z0)),n2(vec2(p.y*1800.*z0,r0*480.*z0)),L1)-.5;
 float ray=mix(n2(vec2(a*520.*z0,r0*9.*z0)),n2(vec2(a*1040.*z0,r0*18.*z0)),L1)*.6+mix(n2(vec2(a*130.*z0,r0*3.*z0)),n2(vec2(a*260.*z0,r0*6.*z0)),L1)*.4-.5;
 float cloud=n2(vec2(a*6.,r0*7.))-.5;
 r+=(n2(vec2(p.y*1113.*.16,r0*1113.*.10))-.5)*.55/1113.;
 if(r<1.){
  const int N=5;
  for(int k=0;k<N;k++){
   float s=r+(float(k)+.5-float(N)*.5)/float(N)*px*1.15;
   vec2 g=ring(clamp(s,0.,.99999));
   float tone=at(tTone,int(g.x)),own=h1(vec2(g.x,7.));
   float late=pow(smoothstep(.40,1.,g.y),1.5);
   vec3 early=mix(mix(vec3(.30,.095,.042),vec3(.70,.37,.165),smoothstep(.60,.98,tone)),vec3(.98,.76,.45),smoothstep(.96,1.30,tone));
   early*=.94+.12*own;
   float lift=smoothstep(3.,9.,uRing)*smoothstep(0.,.06,g.y)*(1.-smoothstep(.06,.30,g.y))*.14;
   c+=mix(early,early*vec3(.40,.31,.27),late*.88)*(1.+lift);
  }
  c/=float(N);
  c*=1.+(.12+.22*smoothstep(3.,14.,uRing))*ray+(.07+.10*smoothstep(3.,14.,uRing))*grain+.16*cloud;
  // the lamp: polished wood shines across its rings
  float sheen=pow(abs(cos(a-uLamp)),26.)*.42+pow(abs(cos(a-uLamp)),4.)*.16;
  c*=.80+sheen*(.8+.5*ray);
  // cracks, from the heart outward and from the bark inward
  float w1=.0065*smoothstep(.40,.02,r0)*smoothstep(.0,.03,r0),w2=.0060*smoothstep(.70,1.,r0),w3=.0045*smoothstep(.52,.86,r0);
  float k1=abs(sin(a-.62-.10*(n2(vec2(r0*16.,1.))-.5)))*r0,k2=abs(a+.128-.03*(n2(vec2(r0*22.,5.))-.5))*r0,k3=abs(a-.150-.03*(n2(vec2(r0*19.,9.))-.5))*r0;
  float crack=min(1.,smoothstep(w1,w1*.35,k1)*step(.0001,w1)+smoothstep(w2,w2*.35,k2)*step(.0001,w2)+smoothstep(w3,w3*.35,k3)*step(.0001,w3));
  c=mix(c,vec3(.045,.022,.014),crack*.92);
  c*=mix(1.,.72,smoothstep(.988,1.,r));
 }else{
  float b=(r-1.)/.040;
  float t=n2(vec2(a*210.,r*46.))*.6+n2(vec2(a*620.,r*150.))*.4;
  float edge=1.+.5*(n2(vec2(a*70.,3.))-.5);
  vec3 bark=mix(vec3(.060,.034,.024),vec3(.34,.185,.115),t*t)*(1.15-.6*b);
  vec3 out_=mix(vec3(.020,.034,.038),vec3(.010,.016,.019),smoothstep(0.,.10,r-1.));
  c=mix(bark,out_,smoothstep(edge-.06,edge+.02,b));
 }
 // the chosen ring glows
 if(uPick.z>0.){float d=max(uPick.x-r,r-uPick.y)/uView.y;float wide=smoothstep(4.,22.,(uPick.y-uPick.x)/uView.y);c=mix(c,vec3(1.,.95,.80),uPick.z*(1.-smoothstep(.2,1.6,d))*mix(.92,.0,wide));c=mix(c,c*1.5+vec3(.07,.05,.03),uPick.z*wide*step(d,0.));c+=vec3(.55,.42,.20)*uPick.z*exp(-abs(d)*.22)*.5;}
 // the river
 float half_=texelFetch(tRiver,ivec2(clamp(int(q.x/uSize.x*2048.),0,2047),0),0).r,y=q.y-uView.z,e=abs(y)-half_;
 if(uPick.w>0.&&half_>0.){
  float wob=(n2(vec2(q.x*.045,2.+sign(y)*9.))-.5)*min(3.,half_*.35);
  e+=wob;
  float show=uPick.w;
  c*=1.-show*.62*(1.-smoothstep(0.,11.,e))*step(0.,e+1.);
  float in_=(1.-smoothstep(-.9,.6,e))*show,k=clamp(-e/max(half_,1.),0.,1.);
  float bend=y/max(half_,2.)*tallest(uSize.y),f1=n2(vec2(q.x*.011-uT*.62,bend*.13+3.*n2(vec2(q.x*.007-uT*.24,bend*.04)))),f2=n2(vec2(q.x*.026-uT*1.45,bend*.36+2.*n2(vec2(q.x*.012-uT*.5,3.)))),f3=n2(vec2(q.x*.070-uT*3.1,bend*.80));
  vec3 water=mix(vec3(.012,.120,.190),vec3(.050,.430,.600),.25+.75*smoothstep(0.,.9,k)*(.35+.65*f1));
  water+=vec3(.50,.84,.96)*(pow(f2,4.5)*.62+pow(f3,8.)*.60)*(.35+.65*k);
  water+=vec3(.60,.86,.92)*smoothstep(-2.6,-.4,e)*.38;
  c=mix(c,water,in_*.95);
 }
 // calm and dark behind the headline, softer toward the edges
 float calm=smoothstep(168.,18.,q.y)*smoothstep(.74,.30,q.x/max(uSize.x,760.));
 c*=1.-.86*calm;
 c*=1.-.42*smoothstep(uSize.y*.80,uSize.y*1.04,q.y);
 o=vec4(pow(max(c,0.),vec3(.90)),1.);
}`;

export async function rings() {
  const open = alive(),
    S = LZ('rings'),
    raw = new Uint16Array((await un(S.d)).buffer);
  if (!open()) return;
  const n = S.n,
    y0 = S.y0,
    last = y0 + n - 1,
    flow = raw.subarray(0, n),
    low = raw.subarray(n, 2 * n),
    high = raw.subarray(2 * n),
    sum = flow.reduce((a, b) => a + b, 0),
    cum = new Float32Array(n + 1),
    idx = new Float32Array(4096),
    tone = new Float32Array(n);
  for (let i = 0, s = 0; i < n; i++) {
    s += flow[i];
    cum[i + 1] = s / sum;
  }
  for (let k = 0, i = 0; k < 4096; k++) {
    while (i < n - 1 && cum[i + 1] <= k / 4096) i++;
    idx[k] = i;
  }
  for (let i = 0; i < n; i++) {
    let s = 0,
      w = 0;
    for (let j = Math.max(0, i - 6); j <= Math.min(n - 1, i + 6); j++) {
      const k = 1 - Math.abs(i - j) / 7;
      s += flow[j] * k;
      w += k;
    }
    tone[i] = s / w / 100;
  }
  // for a mean over any number of years
  const upto = new Float64Array(n + 1);
  flow.forEach((v, i) => (upto[i + 1] = upto[i] + v));
  const mean = (a, b) => {
    const at = v => {
      const c = clamp(v, 0, n),
        i = Math.min(n - 1, Math.floor(c));
      return upto[i] + (c - i) * flow[i];
    };
    const p = clamp(a, 0, n),
      q = clamp(b, 0, n);
    return q > p ? (at(q) - at(p)) / (q - p) : 0;
  };
  const ringAt = r => {
    let a = 0,
      b = n;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      cum[m] <= r ? (a = m) : (b = m);
    }
    return a;
  };
  const river = new Float32Array(2048),
    order = [...flow.keys()].sort((a, b) => flow[a] - flow[b]);
  let g = null,
    wood = null,
    W = 0,
    Hh = 0,
    v = { l: -0.02, s: 0.001 }, // radius at the left edge, radius in one point of the page
    from = null,
    to = null,
    k = 1,
    year = 1580,
    story = null,
    whole = true,
    lamp = 0.1,
    lampTo = 0.16,
    opening = true,
    t0 = performance.now();
  const mid = () => (W < 700 ? Hh * 0.66 : Hh * 0.62),
    tall = () => (W < 700 ? clamp(Hh * 0.062, 16, 30) : clamp(Hh * 0.076, 20, 40)),
    X = r => (r - v.l) / v.s;
  const full = () => {
    const l = W < 700 ? -0.03 : -0.018,
      r = 1.055;
    return { l, s: (r - l) / W };
  };
  const near = (a, b) => {
    const p = cum[clamp(a - y0, 0, n)],
      q = cum[clamp(b + 1 - y0, 0, n)];
    return { l: p, s: (q - p) / W };
  };
  const goal = () => (story ? near(story.from, story.to) : whole ? full() : aim(year));
  // forty years around one year, half of that on a phone
  const aim = y => {
    const s = (W < 700 ? 18 : 42) / n / W;
    return { l: (cum[y - y0] + cum[y - y0 + 1]) / 2 - (s * W) / 2, s };
  };
  const banks = () => {
    for (let i = 0; i < 2048; i++) {
      const r = v.l + ((i + 0.5) / 2048) * W * v.s;
      if (r <= 0 || r >= 1) {
        river[i] = 0;
        continue;
      }
      const j = ringAt(r),
        at = j + (r - cum[j]) / (cum[j + 1] - cum[j]);
      // the river is as wide as the mean of the years that lie within a few points of the page
      const half = Math.max(0.5, (ringAt(Math.min(0.99999, r + v.s * 9)) - ringAt(Math.max(0, r - v.s * 9))) / 2);
      river[i] = Math.max(1.4, (mean(at - half, at + half) / 100) * tall());
    }
    // soft bends in place of steps: three passes of a short mean
    const reach = Math.round(clamp(7 + (0.1 / n / v.s) * 1, 6, 16) * (2048 / W) * 0.6);
    for (let pass = 0; pass < 3; pass++) {
      const was = river.slice();
      let s = 0,
        c = 0;
      for (let i = -reach; i < 2048; i++) {
        const a = i + reach,
          b = i - reach - 1;
        if (a < 2048 && was[a]) ((s += was[a]), c++);
        if (b >= 0 && was[b]) ((s -= was[b]), c--);
        if (i >= 0 && was[i]) river[i] = s / c;
      }
    }
    wood.table('tRiver', river);
  };
  const paint = now => {
    if (!wood || !W) return;
    const i = year - y0;
    wood.draw(W, Hh, {
      uView: [v.l, v.s, mid()],
      uPick: [cum[i], cum[i + 1], 1, 1],
      uT: calm() ? 4 : (now - t0) / 1000,
      uLamp: lamp,
      uRing: 1 / n / v.s,
    });
  };
  // a name on a dark plate, which can be read on light wood too. y: the lower edge of the plate
  const plate = (x, text, px, y, c, w) => {
    x.font = "650 16px 'Source Sans 3',sans-serif";
    const wide = x.measureText(text).width + 18,
      l = clamp(px - wide / 2, 8, w - wide - 14);
    x.fillStyle = 'rgba(14,12,10,.80)';
    x.beginPath();
    x.roundRect(l, y - 27, wide, 27, 7);
    x.fill();
    words(x, text, l + 9, y - 8, { s: 16, w: 650, c });
  };
  // words over the wood
  const marks = (x, w, h) => {
    const moved = w !== W || h !== Hh;
    W = w;
    Hh = h;
    if (moved) {
      if (opening && wood && !calm()) {
        // the picture opens at the heart of the tree, in the year 900, and draws back to the whole slab
        v = near(900, 940);
        from = { ...v };
        to = full();
        k = 0;
        travel.ms = 3600;
        travel.t = performance.now() + 500;
      } else if (k >= 1) v = goal();
      opening = false;
      if (wood) {
        banks();
        paint(performance.now());
      }
    }
    x.clearRect(0, 0, w, h);
    if (!wood) plain(x, w, h);
    const m = mid(),
      T = tall(),
      wide = 1 / n / v.s, // points for an average ring
      close = wide > 6,
      reach = T * (close ? 2.4 : 1.5); // how far the river can reach from its middle
    // the years along the river
    const step = [1, 2, 5, 10, 20, 50, 100, 200].find(q => q * wide > (step1(q) ? 46 : 64)) || 200;
    const here = X((cum[year - y0] + cum[year - y0 + 1]) / 2);
    for (let y = Math.ceil(y0 / step) * step, before = -99; y <= last; y += step) {
      const px = X((cum[y - y0] + cum[y - y0 + 1]) / 2);
      if (px < 18 || px > w - 18 || px - before < 44 || Math.abs(px - here) < 44) continue;
      before = px;
      x.fillStyle = 'rgba(255,255,255,.55)';
      x.fillRect(px - 0.5, m + reach, 1, w < 700 ? 5 : 9);
      words(x, y, px, m + reach + (w < 700 ? 20 : 25), { s: 15, w: 600, a: 'center', c: '#f4ead8', halo: HALO });
    }
    // where the plate of the chosen year will stand
    const i = year - y0,
      px = X((cum[i] + cum[i + 1]) / 2),
      chosen = `${year}: ${flow[i]}% of average`,
      up = close && w >= 700;
    x.font = "700 17px 'Source Sans 3',sans-serif";
    const tw = x.measureText(chosen).width + 22,
      bx = clamp(px - tw / 2, 6, w - tw - 6);
    // the part that was measured
    const a = X(cum[GAUGE - y0]),
      b = X(1);
    if (a < w - 60 && b > 60) {
      const Y = close ? h - 10 : m - T * 1.62 - 6,
        q = Math.max(8, a),
        z = Math.min(w - 8, b);
      x.strokeStyle = '#8fd8ee';
      x.lineWidth = 2;
      x.beginPath();
      const hook = close ? -8 : 8;
      if (a >= 8) {
        x.moveTo(q, Y + hook);
        x.lineTo(q, Y);
      } else x.moveTo(q, Y);
      x.lineTo(z, Y);
      if (b <= w - 8) x.lineTo(z, Y + hook);
      x.stroke();
      const text =
        w < 700 ? 'Measured' : z - q < 220 ? `Measured since ${GAUGE}` : `Measured by stream gauge since ${GAUGE}`;
      // on a phone, close up, it shares its row with the plate of the chosen year and takes the wider side
      const row =
        !close || up
          ? [q, z]
          : [
              [q, Math.min(z, bx - 8)],
              [Math.max(q, bx + tw + 8), z],
            ].sort((c, d) => d[1] - d[0] - c[1] + c[0])[0];
      if (row[1] - row[0] > 96) plate(x, text, (row[0] + row[1]) / 2, Y - 4, '#bfeaf6', w);
    }
    // the periods of the buttons, on a wide stage
    if (whole && k >= 1 && w >= 900)
      STORIES.forEach(({ mark, tag, up }) => {
        if (!tag) return;
        const p = X(cum[mark[0] - y0]),
          q = X(cum[mark[1] + 1 - y0]),
          Y = m - T * 1.62 - 6 - up;
        x.fillStyle = '#ffd98a';
        x.fillRect(p, Y, Math.max(3, q - p), 3);
        x.fillRect((p + q) / 2 - 0.5, Y, 1, m - T - Y);
        plate(x, tag, (p + q) / 2, Y - 4, '#ffe7b8', w);
      });
    if (story?.mark) {
      const p = X(cum[story.mark[0] - y0]),
        q = X(cum[story.mark[1] + 1 - y0]);
      x.strokeStyle = '#ffd98a';
      x.lineWidth = 2;
      x.strokeRect(p, m - reach, q - p, reach * 2);
    }
    // the chosen year
    if (px > -5 && px < w + 5) {
      const by = up ? m - reach - 42 : close ? h - 36 : Math.min(h - 40, m + T * 2.5 + 6);
      x.strokeStyle = '#fff';
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(px, m);
      x.lineTo(px, up ? by + 32 : by);
      x.stroke();
      x.fillStyle = 'rgba(10,18,20,.92)';
      x.strokeStyle = 'rgba(255,255,255,.4)';
      x.lineWidth = 1;
      x.beginPath();
      x.roundRect(bx, by, tw, 32, 8);
      x.fill();
      x.stroke();
      words(x, chosen, bx + 11, by + 22, { s: 17, w: 700, c: '#fff' });
    }
  };
  const step1 = q => q < 10;
  // without WebGL: one straight stripe for each year
  const plain = (x, w, h) => {
    for (let i = 0; i < n; i++) {
      const a = X(cum[i]),
        b = X(cum[i + 1]);
      if (b < 0 || a > w) continue;
      const t = clamp((tone[i] - 0.6) / 0.7, 0, 1);
      x.fillStyle = `rgb(${90 + 150 * t},${32 + 150 * t},${16 + 92 * t})`;
      x.fillRect(a, 90, Math.max(0.5, b - a - 0.4), h - 90);
    }
    const m = mid();
    x.fillStyle = '#14789c';
    x.beginPath();
    for (const s of [1, -1])
      for (let q = 0; q <= w; q += 3) {
        const r = v.l + (s > 0 ? q : w - q) * v.s;
        if (r <= 0 || r >= 1) continue;
        const at = ringAt(r);
        x.lineTo(s > 0 ? q : w - q, m - s * Math.max(1.5, (mean(at - 4, at + 5) / 100) * tall()));
      }
    x.fill();
  };
  A.pane(h => {
    wood = glass(h, WOOD, { tCum: cum, tIdx: idx, tTone: tone, tRiver: river });
    g = canvas(h, marks, {
      'aria-label':
        'A cross-section of wood with one ring for each year from 900 to 2012. Wider rings represent wetter years on the Merced River',
    });
    g.cv.style.position = 'relative';
    g.cv.style.touchAction = 'pan-y';
    g.cv.style.cursor = 'crosshair';
  }, 'opener');

  const say = () => {
    spoke = performance.now();
    if (story) return A.read(...story.t);
    if (whole)
      return A.read(
        `${n.toLocaleString('en-US')} years. Gauges measured the last ${last - GAUGE + 1}.`,
        'Each ring represents one year on the Merced River. Wide rings mark wet years; narrow, dark rings mark drought.',
      );
    const i = year - y0,
      place = order.indexOf(i) + 1;
    A.read(
      `${year}: ${flow[i] < 60 ? 'a dry year' : flow[i] < 85 ? 'drier than usual' : flow[i] < 116 ? 'a typical river year' : flow[i] < 150 ? 'wetter than usual' : 'a very wet year'}`,
      place <= 100
        ? `Ranked #${place} driest of ${n.toLocaleString('en-US')} years.`
        : n - place < 100
          ? `Ranked #${n - place + 1} wettest of ${n.toLocaleString('en-US')} years.`
          : 'The river carried about ' + flow[i] + '% of its average flow.',
    );
  };
  const travel = (ms = 1900) => {
    from = { ...v };
    to = goal();
    k = calm() || !wood ? 1 : 0;
    travel.ms = ms;
    travel.t = performance.now();
    if (k === 1) v = to;
    settle();
  };
  const settle = () => {
    if (wood) banks();
    g.redraw();
    paint(performance.now());
  };
  let quiet = true,
    later = 0,
    spoke = 0;
  const set = A.slider({
    min: y0,
    max: last,
    v: year,
    label: 'Year',
    play: 45,
    f: String,
    on: y => {
      year = y;
      if (quiet || !W) return;
      if (story && (y < story.from || y > story.to)) {
        story = null;
        whole = false;
      }
      if (!story && !whole) {
        to = goal();
        if (k >= 1 && (calm() || !wood)) v = to;
      }
      // while the years run by, the words change at most once in a second
      clearTimeout(later);
      if (performance.now() - spoke > 1000) say();
      else later = setTimeout(() => open() && say(), 300);
      if (whole || calm() || !wood) settle();
    },
  });
  A.btn('Whole slab', () => {
    story = null;
    whole = true;
    say();
    travel();
  });
  A.btn('Closer', () => {
    story = null;
    whole = false;
    say();
    travel();
  });
  for (const s of STORIES)
    A.btn(s.name, () => {
      story = s;
      whole = false;
      quiet = true;
      set(s.year);
      quiet = false;
      say();
      travel();
    });
  quiet = false;
  say();
  A.note(
    'The wood slab is illustrated. Its ring widths show annual flow of the entire Merced River where it leaves the foothills at Lake McClure, reconstructed from tree rings by the California Department of Water Resources and the University of Arizona. The tree-ring record accounts for about three-quarters of the variation in gauged river flow. The record ends in 2012.',
  );
  A.table(
    ['Years', 'Flow compared with average'],
    [
      ['1580, the driest year', '10%'],
      ['1924, the second driest', '18%'],
      ['1864, the Yosemite Grant', '23%'],
      ['1450 to 1461', '69%'],
      ['1924 to 1933', '64%'],
      ['1322 to 1341', '130%'],
      ['1868, Muir’s first visit', '233%'],
      ['1023, the wettest year', '236%'],
    ],
  );

  const yearAt = e => {
    const r = v.l + g.pos(e)[0] * v.s;
    return r > 0 && r < 1 ? y0 + ringAt(r) : null;
  };
  g.cv.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') lampTo = clamp((g.pos(e)[1] - mid()) / Hh, -0.6, 0.6) * 0.9;
    const y = yearAt(e);
    if (!y || e.pointerType !== 'mouse') return tip(null);
    const i = y - y0;
    tip(e, [y, ['of average flow', flow[i] + '%'], ['likely range', `${low[i]}% to ${high[i]}%`]]);
  });
  g.cv.addEventListener('pointerleave', () => tip(null));
  g.cv.addEventListener('click', e => {
    const y = yearAt(e);
    if (y) set(y);
  });

  let then = 0,
    follow = 0;
  const loop = now => {
    if (!open()) return;
    requestAnimationFrame(loop);
    const slow = loop.cost > 40 ? 120 : 30;
    if (document.hidden || now - then < slow || !W) return;
    const dt = Math.min(0.1, (now - then) / 1000);
    then = now;
    const a = performance.now();
    lamp += (lampTo - lamp) * Math.min(1, dt * 2.2);
    if (k < 1) {
      k = clamp((now - travel.t) / travel.ms, 0, 1);
      const e = k * k * (3 - 2 * k),
        c0 = from.l + (from.s * W) / 2,
        c1 = to.l + (to.s * W) / 2,
        far = Math.abs(c1 - c0) / (W * Math.max(from.s, to.s)),
        same = Math.abs(Math.log(to.s / from.s)) < 0.4,
        // between two close views the picture first draws back
        s = from.s * (to.s / from.s) ** e * (same ? 1 + Math.sin(Math.PI * e) * clamp(far * 0.5 - 0.3, 0, 14) : 1),
        share = same ? e : (from.s - s) / (from.s - to.s);
      v = { s, l: c0 + (c1 - c0) * share - (s * W) / 2 };
      if (k >= 1) v = to;
      banks();
      g.redraw();
    } else if (!story && !whole) {
      // the close view follows the chosen year
      const gap = to.l - v.l;
      if (Math.abs(gap) > v.s * 0.3) {
        v = { s: to.s, l: v.l + gap * Math.min(1, dt * 7) };
        banks();
        g.redraw();
      } else if (follow !== year) g.redraw();
      follow = year;
    }
    paint(now);
    loop.cost = (loop.cost || 0) * 0.8 + (performance.now() - a) * 0.2;
  };
  if (!calm() && wood) requestAnimationFrame(loop);
}
