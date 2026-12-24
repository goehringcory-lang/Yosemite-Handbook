// The page on pictures: a viewer for stereo cards, and a gallery to look into
import { H } from './chart.js';
import { LZ, img } from './data.js';
import { env, calm, clamp } from './kit.js';
const A = new Proxy({}, { get: (_, k) => env.A[k] });
const CARDS = {
  cav: [
    'Troop D, 9th Cavalry',
    'H. C. White Company, published 1905. National Museum of African American History and Culture',
    [
      [
        'They are standing on a tree.',
        'The upper row is mounted on the Fallen Monarch, a giant sequoia. Nobody knows when it fell, and it still lies there today.',
      ],
      [
        'Two women are riding with them.',
        'Look at the near end of the front row. The museum has not been able to identify them.',
      ],
      ['Look at the hats.', 'Pinching the crown was a US Army habit. Park rangers still wear the crease today.'],
    ],
  ],
  studio: [
    'The Flying Studio',
    'Eadweard Muybridge, 1868. National Museum of American History',
    [
      ['The tent is a darkroom.', 'A glass plate had to be coated, exposed, and developed while still wet.'],
      ['The bottles hold his chemicals.', 'Muybridge carried all of this gear up the trail alongside his bedding and food.'],
      ['Find the word HELIOS.', 'Look on the log at the bottom. Muybridge signed his early photographs with that name.'],
    ],
  ],
  nevada: [
    'Nevada Fall',
    'Strohmeyer and Wyman, 1894. Smithsonian American Art Museum',
    [
      [
        'Watch the water turn.',
        'Partway down, the water strikes a ledge and shoots sideways. The name recorded for this waterfall in 1851 was Yo-wy-we, explained as “the twist” of the falling water.',
      ],
      ['The card says 700 feet.', 'The park lists 594 feet. Early height estimates were often generous.'],
      ['Find the single tree on the skyline.', 'Use it as a ruler to judge the height of the waterfall by eye.'],
    ],
  ],
};
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
// eye(): walk from the nearest depth to the farthest and stop at the first surface that covers this pixel
const FS = `precision highp float;varying vec2 v;uniform sampler2D L,R,D;uniform float t,lo,rg,red;
vec3 eye(vec2 u){vec2 s=u;for(int i=0;i<=44;i++){float k=1.-float(i)/44.;s=vec2(u.x+t*(lo+rg*k),u.y);if(texture2D(D,clamp(s,0.,1.)).r>=k-.0001)break;}return texture2D(L,clamp(s,0.,1.)).rgb;}
void main(){vec2 u=.5+(v-.5)*.94;if(red>.5){vec3 g=vec3(.3,.59,.11);float a=dot(texture2D(L,u).rgb,g),b=dot(texture2D(R,u).rgb,g);gl_FragColor=vec4(a,b,b,1.);}else gl_FragColor=vec4(eye(u),1.);}`;
function glView(cv) {
  const gl = cv.getContext('webgl', { preserveDrawingBuffer: true, antialias: false });
  if (!gl) return null;
  const pr = gl.createProgram();
  [
    [gl.VERTEX_SHADER, VS],
    [gl.FRAGMENT_SHADER, FS],
  ].forEach(([t, s]) => {
    const h = gl.createShader(t);
    gl.shaderSource(h, s);
    gl.compileShader(h);
    gl.attachShader(pr, h);
  });
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(pr, n);
  const T = ['L', 'R', 'D'].map((n, i) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, t);
    [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ].forEach(q => gl.texParameteri(gl.TEXTURE_2D, ...q));
    gl.uniform1i(u(n), i);
    return t;
  });
  let ok = false;
  return {
    load(ims, p) {
      ims.forEach((im, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, T[i]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      });
      gl.uniform1f(u('lo'), p.lo / p.w);
      gl.uniform1f(u('rg'), p.rng / p.w);
      ok = true;
    },
    draw(t, red) {
      if (!ok) return;
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform1f(u('t'), t);
      gl.uniform1f(u('red'), red ? 1 : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    end() {
      const x = gl.getExtension('WEBGL_lose_context');
      x && x.loseContext();
    },
  };
}
export function stereo(keys) {
  A.tall(500);
  const P = LZ('pics').stereo;
  let k = keys[0],
    mode = 'look',
    t = 0.5,
    live = !calm(),
    raf = 0,
    V,
    cv,
    flat,
    pair,
    tx,
    set = () => {};
  const paint = () => {
    if (V) V.draw(mode === 'red' ? 0 : t, mode === 'red');
    else if (flat) flat.src = t < 0.5 ? P[k].l : P[k].r;
  };
  const show = () => {
    const [name, by, look] = CARDS[k],
      p = P[k];
    cv.hidden = !V || mode === 'pair';
    flat.hidden = !!V || mode === 'pair';
    pair.hidden = mode !== 'pair';
    cv.setAttribute('aria-label', `${name}, a stereo photograph`);
    pair.textContent = '';
    [p.l, p.r].forEach(s => H('img', { src: s, alt: '' }, pair));
    H('span', {}, pair, name);
    tx.textContent = '';
    H('h3', {}, tx, name);
    H('p', { class: 'dim' }, tx, by);
    look.forEach(([a, b]) => {
      H('strong', {}, tx, a);
      H('p', {}, tx, b);
    });
    H(
      'p',
      { class: 'dim' },
      tx,
      mode === 'look'
        ? 'Move across the image or drag the slider. Nearby objects shift past distant ones, just as they do when you move your head.'
        : mode === 'red'
          ? 'Place the red lens over your left eye. Close one eye, then the other, to compare the two photographs.'
          : 'Look past the screen, as if focusing on a distant point, until two images merge into three. Focus on the center image.',
    );
    if (V)
      Promise.all([p.l, p.r, p.d].map(img)).then(i => {
        V && P[k] === p && (V.load(i, p), paint());
      });
    else paint();
    size();
  };
  let size = () => {};
  A.pane(h => {
    const v = H('div', { class: 'v stv' }, h);
    tx = H('div', { class: 't' }, h);
    cv = H('canvas', { class: 'stx', role: 'img' }, v);
    flat = H('img', { class: 'stx', alt: 'A stereo photograph', hidden: '' }, v);
    pair = H('div', { class: 'scard', hidden: '' }, v);
    V = glView(cv);
    size = () => {
      const p = P[k],
        W = v.clientWidth - 28,
        Hh = v.clientHeight - 28,
        s = Math.min(W / p.w, Hh / p.h),
        w = Math.max(40, Math.round(p.w * s)),
        hh = Math.max(40, Math.round(p.h * s)),
        d = Math.min(2, devicePixelRatio || 1);
      [cv, flat].forEach(e => (e.style.cssText = `width:${w}px;height:${hh}px`));
      cv.width = w * d;
      cv.height = hh * d;
      paint();
    };
    const ro = new ResizeObserver(size);
    ro.observe(v);
    const mv = e => {
      const b = v.getBoundingClientRect();
      if (mode === 'look') {
        live = false;
        set(clamp(((e.clientX - b.left) / b.width) * 100, 0, 100));
      }
    };
    v.addEventListener('pointermove', mv);
    v.addEventListener('pointerdown', mv);
    A.on(() => {
      live = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      V && V.end();
      V = null;
    });
  }, 'duo');
  A.seg(
    [
      ['look', 'Look around'],
      ['red', 'Red and blue glasses'],
      ['pair', 'The card itself'],
    ],
    mode,
    m => {
      mode = m;
      show();
    },
  );
  if (keys.length > 1)
    A.seg(
      keys.map(q => [q, CARDS[q][0]]),
      k,
      q => {
        k = q;
        show();
      },
    );
  set = A.slider({
    min: 0,
    max: 100,
    v: 50,
    label: 'Move your head',
    on: q => {
      t = -0.6 + (q / 100) * 2.2;
      paint();
    },
  });
  document.querySelector('#ctl .sld input').addEventListener('input', () => (live = false));
  const sway = n => {
    if (!live) return;
    t = 0.5 + 0.6 * Math.sin(n / 1300);
    if (mode === 'look') paint();
    raf = requestAnimationFrame(sway);
  };
  if (live) raf = requestAnimationFrame(sway);
  show();
  A.note(
    'These Smithsonian stereo cards are in the public domain. A computer algorithm compared the left and right photographs to estimate depth, so slender details such as branches may bend slightly.',
  );
}

// [key, the first thing to say, spots: [x %, y %, title, text, zoom]]
const GAL = [
  [
    'grizzly',
    'Carleton Watkins photographed this tree in 1861. Many people in the East doubted giant sequoias were real until they saw his prints.',
    [
      [
        46,
        89.4,
        'A person at the foot of the tree',
        'Someone in a pale shirt stands by the roots. Photographers placed a person in the frame because few viewers would otherwise believe the tree’s scale.',
        4,
      ],
      [
        38,
        49,
        'One limb',
        'This single branch is thicker than most trees in the forest behind it, and it remains intact today. Climbers visited in 2026 and found two small sugar pines growing on its branches.',
        3,
      ],
      [
        42,
        98.6,
        'The label',
        '“33 feet diameter, nearly 300 feet high.” The tree actually measures about 209 feet tall. The label also credits Taber, who acquired Watkins’s negatives after Watkins lost his gallery and sold the prints under his own name.',
        2.4,
      ],
    ],
  ],
  [
    'elcap',
    'A handmade print from one of the giant glass plates.',
    [
      [
        53,
        44,
        'The pines give the scale',
        'The tall pines at the foot of the wall may reach 150 feet high, while the granite behind them rises about 3,000 feet. Cover the trees with your thumb and the cliff seems to shrink.',
        2.6,
      ],
      [
        60,
        84,
        'A slow river',
        'Still water holds a crisp reflection. A fast current would have blurred into white mist during a long exposure.',
        2.4,
      ],
    ],
  ],
  [
    'yfalls',
    'Made about 1870 by Carleton Watkins.',
    [
      [
        60,
        20,
        'Water that turned to silk',
        'The glass plate needed so much light that the water fell far during the exposure, blending many moments of falling water into one.',
        3,
      ],
      [28, 98.8, 'The label says 2,550 feet', 'The park’s current measurement is 2,425 feet.', 2.4],
      [
        52,
        60,
        'The line in the middle',
        'Half of this photograph is a reflection on water. Turn your head upside down and try to tell which half is real.',
        2,
      ],
    ],
  ],
  [
    'mirror',
    'Charles Weed took the first photographs of Yosemite Valley in 1859. He returned with a larger camera to make this view in 1865.',
    [
      [
        66,
        57,
        'Sand on the far shore',
        'The creek carries sand into this pool every spring. The lake has been filling in ever since and is gradually turning into a meadow.',
        2.6,
      ],
      [
        46,
        15,
        'The mountain in the mirror',
        'This peak is Mount Watkins, named for Weed’s rival. Popular photographs of this view helped fix the name.',
        2.2,
      ],
    ],
  ],
  [
    'union',
    'Eadweard Muybridge, 1872. Accounts say he cut down trees that stood in his way.',
    [
      [
        67.5,
        79,
        'Open ground',
        'Notice how open the valley floor appears. Stand at Union Point on the Four Mile Trail and compare it with today’s view.',
        3.2,
      ],
      [
        32,
        22,
        'A tower in the way',
        'Most photographers would have stepped around Sentinel Rock. Muybridge placed it in the foreground so viewers feel the drop; cover it with your hand and the image flattens.',
        1.8,
      ],
      [59.5, 70, 'The river', 'Follow the bright line: that is the Merced River.', 3.4],
    ],
  ],
  [
    'council',
    '“Indians in Council, California,” by Albert Bierstadt, about 1872. Few painters of the era depicted the Indigenous people who lived here at all.',
    [
      [
        51,
        69,
        'Houses of bark',
        'Slabs of bark leaned together into a conical shelter. Park materials call this structure an umacha, covered with incense-cedar bark.',
        2.8,
      ],
      [
        61,
        71.5,
        'The only person standing',
        'She wears red while everyone else sits. Bierstadt titled the painting a council, though we do not know what the people themselves would have called the gathering.',
        4,
      ],
      [
        77,
        87,
        'The fire',
        'Bierstadt wrote that Native life was “rapidly passing away.” He was wrong. Seven Tribes remain traditionally associated with Yosemite today.',
        3.4,
      ],
    ],
  ],
  [
    'gates',
    'Albert Bierstadt, about 1882.',
    [
      [
        66,
        38,
        'Would you know where to stand?',
        'Bierstadt sketched outdoors and painted in a distant studio, shifting mountains when it helped the composition. In another painting, he moved the foot of Yosemite Falls far to the south. Mark Twain wrote that painting had “more the atmosphere of Kingdom Come than of California.”',
        2,
      ],
      [
        62,
        76,
        'The light does the work',
        'Follow the light from the water up to the cliffs. What does it make you feel before you even analyze it?',
        2.4,
      ],
    ],
  ],
  [
    'fiske',
    'George Fiske, about 1885.',
    [
      [
        30,
        63,
        'Snow on the ledges',
        'It is winter, a season few early visitors saw. George Fiske lived here year-round, allowing him to wait for skies like this.',
        2.8,
      ],
      [3.6, 95, 'Number 371', 'Every view carried a catalog number so buyers could order prints.', 4],
    ],
  ],
  [
    'fiskes',
    'George Fiske and Myra Fiske, about 1890.',
    [
      [
        33,
        40,
        'Sidesaddle',
        'Myra Fiske rides sidesaddle in a long skirt and hat, following the custom expected of women traveling these trails.',
        2.8,
      ],
      [
        65,
        42,
        'The photographer',
        'George Fiske made his living photographing Yosemite Valley and stayed through the winters.',
        2.8,
      ],
    ],
  ],
  [
    'muybridge',
    'Eadweard Muybridge photographed himself in 1872.',
    [
      [
        48,
        92,
        'Cones from another tree',
        'These long cones did not drop from the giant sequoia above them. A sequoia cone is the size of an egg; these large cones come from a sugar pine.',
        3.2,
      ],
      [
        61,
        70,
        'The photographer',
        'Muybridge sits in his own frame to show scale. Cover him with your thumb and the trunk seems to shrink.',
        3,
      ],
    ],
  ],
  [
    'artist',
    'Detroit Photographic Company, about 1900.',
    [
      [
        14,
        38,
        'The color was added later',
        'The camera recorded only light and dark. Printers added color afterward in layers of ink, making that orange an artistic choice.',
        2.2,
      ],
      [
        78,
        78,
        'Bridalveil Fall',
        'You recognize this view: it lies close to Tunnel View, photographed more than thirty years before the tunnel existed.',
        2.8,
      ],
    ],
  ],
  [
    'vernal',
    'Carleton Watkins stood at Glacier Point, about 1870.',
    [
      [
        44,
        51,
        'Two giant steps',
        'The river drops over Nevada Fall and then Vernal Fall below. Glaciers quarried blocks from the granite here, leaving a staircase.',
        2.6,
      ],
      [
        85,
        19,
        'Mount Starr King',
        'This rounded dome honors a minister whose Yosemite letters, published in a Boston newspaper in 1860 and 1861, introduced many readers to the valley.',
        2.8,
      ],
    ],
  ],
  [
    'navy',
    'An envelope from the US Navy hospital at the Ahwahnee Hotel, 1945.',
    [
      [
        82,
        10,
        'One word in place of a stamp',
        'In wartime, service members in uniform could write “Free” in the corner and mail a letter without postage.',
        2.6,
      ],
      [
        27,
        17,
        'The return address',
        'U.S.N. Convalescent Hospital, Yosemite. The US Navy operated the Ahwahnee Hotel as a hospital from June 1943 to December 1945 and treated 6,752 patients.',
        2.2,
      ],
    ],
  ],
  [
    'muir',
    'John Muir, by Orlando Rouland.',
    [
      [
        44,
        30,
        'Painted after his death',
        'Muir died in December 1914. Rouland painted this portrait about 1917 from a 1909 photograph. A portrait can keep someone present in the room.',
        2,
      ],
    ],
  ],
];
export function gallery() {
  A.tall(500);
  const P = LZ('pics').pics;
  let k = 0,
    z = null,
    im,
    dl,
    v,
    tx,
    th;
  const lay = () => {
    if (!v) return;
    const p = P[GAL[k][0]],
      W = v.clientWidth,
      Hh = v.clientHeight - th.offsetHeight,
      f = Math.min((W - 20) / p.w, (Hh - 20) / p.h),
      s = z ? z[4] || 2.4 : 1,
      w = p.w * f * s,
      h = p.h * f * s,
      fit = (c, q, S) => (S <= q ? (q - S) / 2 : clamp(c, q - S, 0)),
      X = fit(W / 2 - (z ? z[0] / 100 : 0.5) * w, W, w),
      Y = fit(Hh / 2 - (z ? z[1] / 100 : 0.5) * h, Hh, h);
    im.style.cssText = `left:${X}px;top:${Y}px;width:${w}px;height:${h}px`;
    [...dl.children].forEach((d, i) => {
      const q = GAL[k][2][i];
      d.style.left = X + (q[0] / 100) * w + 'px';
      d.style.top = Y + (q[1] / 100) * h + 'px';
      d.hidden = !!z;
    });
  };
  const side = () => {
    const [q, lead, sp] = GAL[k],
      p = P[q];
    tx.textContent = '';
    H('h3', {}, tx, p.t);
    H('p', { class: 'dim' }, tx, `${p.a ? p.a + ', ' : ''}${p.d}. ${p.s}`);
    H('p', {}, tx, lead);
    H('h4', {}, tx, sp.length > 1 ? 'Look closer' : 'Look closely');
    sp.forEach(s => {
      const on = z === s,
        b = H('button', { type: 'button', class: 'look' + (on ? ' on' : ''), 'aria-expanded': on }, tx);
      H('strong', {}, b, s[2]);
      if (on) H('span', {}, b, s[3]);
      b.addEventListener('click', () => zoom(on ? null : s));
    });
    if (z) {
      const b = H('button', { type: 'button', class: 'btn' }, tx, 'See the whole picture');
      b.addEventListener('click', () => zoom(null));
    }
  };
  const zoom = s => {
    z = s;
    side();
    lay();
  };
  const set = i => {
    k = i;
    z = null;
    const p = P[GAL[k][0]];
    im.style.transition = 'none';
    im.src = p.u;
    im.alt = `${p.t}, ${p.a || 'unknown maker'}, ${p.d}`;
    dl.textContent = '';
    GAL[k][2].forEach(s => {
      const d = H('button', { type: 'button', class: 'mt-dot', 'aria-label': s[2] }, dl);
      d.addEventListener('click', () => zoom(s));
    });
    [...th.children].forEach((t, j) => t.setAttribute('aria-pressed', j === k));
    const t = th.children[k];
    th.scrollLeft = t.offsetLeft - th.clientWidth / 2 + 30;
    side();
    lay();
    requestAnimationFrame(() => (im.style.transition = ''));
  };
  A.pane(h => {
    v = H('div', { class: 'v gal' }, h);
    tx = H('div', { class: 't' }, h);
    im = H('img', {}, v);
    dl = H('div', {}, v);
    th = H('div', { class: 'gth' }, v);
    GAL.forEach(([q], j) => {
      const b = H('button', { type: 'button', 'aria-label': P[q].t }, th);
      H('img', { src: P[q].u, alt: '' }, b);
      b.addEventListener('click', () => set(j));
    });
    im.addEventListener('click', e => {
      if (z) return zoom(null);
      const b = im.getBoundingClientRect();
      z = [((e.clientX - b.left) / b.width) * 100, ((e.clientY - b.top) / b.height) * 100, '', '', 2.6];
      side();
      lay();
    });
    const ro = new ResizeObserver(lay);
    ro.observe(v);
    A.on(() => {
      ro.disconnect();
      v = null;
    });
    set(0);
  }, 'duo');
  A.btn('Back', () => set((k + GAL.length - 1) % GAL.length));
  A.btn('Next picture', () => set((k + 1) % GAL.length), true);
  A.note('Select a dot, or click anywhere on the image to zoom in. All images are public-domain holdings from Smithsonian museums.');
}
