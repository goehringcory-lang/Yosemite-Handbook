// Clouds of laser points. Every point is a small round dot. Where one thing stands in front of another, the edge goes dark,
// and that gives the shapes. cloud() lets the graphics chip draw them. It needs WebGL 2 and gives null without it. Then
// still() draws one picture that does not move.
import { H } from '../chart.js';
import { unfile } from '../data.js';
import { clamp } from '../kit.js';
import { A } from '../tool.js';

// The points come as the leaves of a tree with up to eight branches at each fork: one byte for each fork, level by level
// (scripts/gov/points.py). Gives the numbers of the filled cells along x, y and z.
export async function leaves(packed, levels) {
  const code = await unfile(packed),
    count = Uint8Array.from({ length: 256 }, (_, i) => [...i.toString(2)].filter(c => c === '1').length);
  let X = new Uint16Array(1),
    Y = new Uint16Array(1),
    Z = new Uint16Array(1),
    n = 1,
    at = 0;
  for (let l = 0; l < levels; l++) {
    let m = 0;
    for (let i = 0; i < n; i++) m += count[code[at + i]];
    const x = new Uint16Array(m),
      y = new Uint16Array(m),
      z = new Uint16Array(m);
    for (let i = 0, k = 0; i < n; i++)
      for (let c = code[at + i], q = 0; c; c >>= 1, q++)
        if (c & 1) {
          x[k] = X[i] * 2 + (q & 1);
          y[k] = Y[i] * 2 + ((q >> 1) & 1);
          z[k++] = Z[i] * 2 + (q >> 2);
        }
    at += n;
    n = m;
    X = x;
    Y = y;
    Z = z;
  }
  return { n, x: X, y: Y, z: Z };
}

// A camera that looks at a point from a distance: at [x, y, z], far, az (0: from the front, y goes away from us), el, fov.
// near and end: what lies closer or farther is not drawn
export function camera(
  { at, far, az, el, fov, near = Math.max(0.4, far - 500), end = far + 1500 },
  W,
  Hh,
  shift = [0, 0],
) {
  const D = Math.PI / 180,
    [sa, ca, se, ce] = [Math.sin(az * D), Math.cos(az * D), Math.sin(el * D), Math.cos(el * D)],
    f = [sa * ce, ca * ce, -se],
    r = [ca, -sa, 0],
    u = [sa * se, ca * se, ce],
    eye = at.map((v, i) => v - f[i] * far),
    F = 1 / Math.tan((fov * D) / 2),
    dot = v => -(v[0] * eye[0] + v[1] * eye[1] + v[2] * eye[2]),
    rows = [
      [...r, dot(r)].map((v, i) => (v * F * Hh) / W + shift[0] * 2 * [...f, dot(f)][i]),
      [...u, dot(u)].map((v, i) => v * F - shift[1] * 2 * [...f, dot(f)][i]),
      [...f, dot(f)].map((v, i) => (v * (end + near)) / (end - near) - (i === 3 ? (2 * end * near) / (end - near) : 0)),
      [...f, dot(f)],
    ];
  return {
    eye,
    near,
    end,
    far,
    unit: (Hh / 2) * F, // points of the page for one meter at a distance of one meter
    m: new Float32Array(16).map((_, i) => rows[i % 4][i >> 2]),
    // where a point of the world lands on the page, and how far away it is
    spot(x, y, z) {
      const q = rows.map(a => a[0] * x + a[1] * y + a[2] * z + a[3]);
      return [((q[0] / q[3] + 1) / 2) * W, ((1 - q[1] / q[3]) / 2) * Hh, q[3]];
    },
  };
}

// the colors of a height above the ground in meters, for still(). The shader has the same ones
const RAMP = [
  [0.3, 43, 84, 56],
  [9, 38, 120, 82],
  [24, 107, 173, 92],
  [46, 242, 212, 117],
  [78, 255, 242, 204],
];
// parts: { at, points: { n, two: numbers of two bytes, one: the same as single bytes } } as for cloud().dots
export function still(x, W, Hh, cam, parts, { cell, high, low, edge = 1, photo = false }) {
  const w = Math.round(W),
    h = Math.round(Hh),
    far = new Float32Array(w * h).fill(1e9),
    out = x.createImageData(w, h),
    px = out.data,
    m = cam.m;
  for (const { at, points } of parts)
    for (let i = 0; i < points.n; i++) {
      const a = at[0] + points.two[i * 6] * cell,
        b = at[1] + points.two[i * 6 + 1] * cell,
        c = at[2] + points.two[i * 6 + 2] * cell,
        d = m[3] * a + m[7] * b + m[11] * c + m[15],
        u = ((((m[0] * a + m[4] * b + m[8] * c + m[12]) / d + 1) / 2) * w) | 0,
        v = (((1 - (m[1] * a + m[5] * b + m[9] * c + m[13]) / d) / 2) * h) | 0,
        up = points.two[i * 6 + 3] * cell,
        light = (points.one[i * 12 + 8] / 255) * 1.5;
      let k = 0;
      while (k < 3 && up > RAMP[k + 1][0]) k++;
      const t = clamp((up - RAMP[k][0]) / (RAMP[k + 1][0] - RAMP[k][0]), 0, 1),
        size = clamp(Math.round(((photo ? up : 0.42) * cam.unit) / d), 1, 9);
      for (let q = 0; q < size * size; q++) {
        const e = u + (q % size),
          f = v + ((q / size) | 0),
          o = f * w + e;
        if (e < 0 || e >= w || f < 0 || f >= h || far[o] <= d) continue;
        far[o] = d;
        if (photo) for (let z = 0; z < 3; z++) px[o * 4 + z] = points.one[i * 12 + 8 + z];
        else
          for (let z = 0; z < 3; z++)
            px[o * 4 + z] =
              (up < 0.3 ? [110, 83, 60][z] : RAMP[k][z + 1] + (RAMP[k + 1][z + 1] - RAMP[k][z + 1]) * t) * light;
      }
    }
  for (let f = 0; f < h; f++)
    for (let e = 0; e < w; e++) {
      const o = f * w + e;
      px[o * 4 + 3] = 255;
      if (far[o] > 1e8)
        for (let z = 0; z < 3; z++) px[o * 4 + z] = 255 * (high[z] + ((low[z] - high[z]) * f) / h) ** 0.86;
      else {
        let s = 0;
        const l = Math.log2(far[o]);
        for (const [a, b] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
          [2, 1],
          [-2, 1],
        ]) {
          const r = o + b * w + a;
          if (r >= 0 && r < far.length) s += clamp(l - Math.log2(far[r]), 0, 0.05);
        }
        for (let z = 0; z < 3; z++) px[o * 4 + z] *= Math.exp(-s * edge * 1.3);
      }
    }
  return out;
}

const DOTS = `
layout(location=0) in vec4 p;   // the cell, and the height above the ground, in cells
layout(location=1) in vec4 c;   // light, number of the tree, chance, not used
uniform mat4 uM;uniform vec3 uAt;uniform float uCell,uDot,uPx,uGrow,uPick,uMode,uBare,uGone;
uniform vec3 uTone[8];
out vec3 col;
vec3 ramp(float h){
 vec3 a=mix(vec3(.17,.33,.22),vec3(.15,.47,.32),smoothstep(1.,9.,h));
 a=mix(a,vec3(.42,.68,.36),smoothstep(7.,24.,h));
 a=mix(a,vec3(.95,.83,.46),smoothstep(20.,46.,h));
 return mix(a,vec3(1.,.95,.80),smoothstep(46.,78.,h));
}
void main(){
 float h=p.w*uCell,t=floor(c.y*255.+.5);
 vec3 w=uAt+p.xyz*uCell;w.z-=h*(1.-uGrow);
 gl_Position=uM*vec4(w,1.);
 float s=uDot*uPx/gl_Position.w;
 bool soil=h<.3;
 if((soil?uGone:uBare)>c.z)gl_Position=vec4(2.,2.,2.,1.);
 gl_PointSize=clamp(s*(soil?1.5:1.),1.,60.);
 vec3 k=soil?vec3(.43,.325,.235):uMode>.5&&t<254.5?uTone[int(mod(t,8.))]*(.75+.35*smoothstep(2.,30.,h)):ramp(h);
 k*=c.x*1.55*(.90+.2*c.z);
 if(uPick>=0.&&!soil)k=abs(t-uPick)<.5?mix(k,vec3(1.,.93,.70),.62)*1.25:k*.55;
 col=k;
}`,
  DOT = `
in vec3 col;out vec4 o;
void main(){vec2 d=gl_PointCoord-.5;if(dot(d,d)>.25)discard;o=vec4(col,1.);}`,
  LAND = `
layout(location=0) in vec4 p;   // place, and how deep below the ground
layout(location=1) in float l;
uniform mat4 uM;uniform vec3 uAt;
out vec4 v;out vec3 w;
void main(){w=p.xyz+uAt;gl_Position=uM*vec4(w,1.);v=vec4(l,p.w,p.xy);}`,
  EARTH = `
in vec4 v;in vec3 w;out vec4 o;
uniform vec3 uLow;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
void main(){
 float d=v.y,s=n2(vec2((w.x+w.y)*.9,w.z*2.4))*.6+n2(vec2((w.x+w.y)*3.1,w.z*6.))*.4;
 vec3 top=vec3(.235,.185,.125)*v.x*(.8+.4*n2(w.xy*1.7));
 vec3 cut=mix(vec3(.30,.20,.13),vec3(.19,.17,.165),smoothstep(.2,2.6,d+s))*(.65+.7*s);
 vec3 c=d<=.001?top:mix(cut,uLow,smoothstep(1.4,7.5,d));
 o=vec4(c,1.);
}`,
  // the surface of a wall that was seen from one place. The colors and the shape in fine detail are two pictures
  SKIN = `
layout(location=0) in vec4 p;
layout(location=1) in vec2 u;
uniform mat4 uM;uniform vec3 uAt;uniform float uCell;
out vec2 uv;out vec3 w;
void main(){w=uAt+p.xyz*uCell;uv=u;gl_Position=uM*vec4(w,1.);}`,
  STONE = `
in vec2 uv;in vec3 w;out vec4 o;
uniform sampler2D tSkin,tForm;uniform vec3 uSun;uniform float uMode,uSweep;   // uSweep: where the laser points right now
void main(){
 float a=uSweep-atan(w.x,w.y);if(a<0.)discard;
 vec4 s=texture(tSkin,uv),f=texture(tForm,uv);
 vec3 n=normalize(f.xyz*2.-1.);float r=s.a*2.-1.,day=max(dot(n,uSun),0.),deep=f.a*1.6;
 // washed-out rock is a warm grey, never white
 vec3 raw=pow(s.rgb,vec3(1.8)),c=raw/(1.+.42*dot(raw,vec3(.33)))*vec3(1.05,1.,.93)*(.46+.72*day)*mix(.45,1.12,smoothstep(.2,1.25,deep));
 vec3 grey=vec3(.36,.37,.385),far=r>0.?mix(mix(grey,vec3(.93,.52,.17),smoothstep(0.,.5,r)),vec3(1.,.90,.62),smoothstep(.5,1.,r))
  :mix(mix(grey,vec3(.10,.34,.60),smoothstep(0.,.5,-r)),vec3(.04,.11,.30),smoothstep(.5,1.,-r));
 far*=(.25+.95*day)*mix(.4,1.15,smoothstep(.2,1.25,deep));
 c=mix(c,far,uMode);
 c+=vec3(.25,.9,.5)*exp(-a*240.)*1.4+c*2.*exp(-a*60.);
 o=vec4(c,1.);}`,
  WHOLE = 'layout(location=0) in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',
  LAST = `
uniform sampler2D tC;uniform highp sampler2D tD;
uniform vec3 uSize;uniform vec2 uZ;uniform float uEdge,uFar,uCalm;uniform vec3 uHigh,uLow;
out vec4 o;
float z(vec2 p){float d=texture(tD,p).r;return uZ.x*uZ.y/(uZ.y-d*(uZ.y-uZ.x));}
void main(){
 vec2 p=gl_FragCoord.xy/(uSize.xy*uSize.z),q=1./uSize.xy;
 float d=texture(tD,p).r,a=z(p);
 vec3 sky=mix(uLow,uHigh,smoothstep(.02,.95,p.y));
 vec3 c=sky;
 if(d<1.){
  float s=0.,l=log2(a);
  for(int i=0;i<8;i++){float t=float(i)*.7854,r=i%2==0?1.25:2.3;s+=clamp(l-log2(z(p+vec2(cos(t),sin(t))*r*q)),0.,.05);}
  c=texture(tC,p).rgb*exp(-s*uEdge);
  c=mix(c,sky,1.-exp(-max(0.,a-uFar)*.0011));
 }
 // calm behind the headline
 vec2 t=vec2(p.x*uSize.x,(1.-p.y)*uSize.y);
 c*=1.-uCalm*smoothstep(190.,40.,t.y)*smoothstep(.62,.30,t.x/max(uSize.x,700.));
 o=vec4(pow(max(c,0.),vec3(.86)),1.);
}`;

export function cloud(host) {
  const cv = H('canvas', { class: 'full', 'aria-hidden': 'true' }, host);
  cv.style.position = 'absolute';
  cv.style.inset = '0';
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  const no = why => {
    if (why) console.warn(why);
    cv.remove();
    return null;
  };
  if (!gl) return no();
  let bad = '';
  const program = (vs, fs) => {
    const p = gl.createProgram(),
      where = {};
    for (const [t, s] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ]) {
      const h = gl.createShader(t);
      gl.shaderSource(h, '#version 300 es\nprecision highp float;precision highp int;\n' + s);
      gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) bad ||= gl.getShaderInfoLog(h) || 'shader';
      gl.attachShader(p, h);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) bad ||= gl.getProgramInfoLog(p) || 'program';
    return u => {
      gl.useProgram(p);
      for (const [k, v] of Object.entries(u)) {
        const l = (where[k] ??= gl.getUniformLocation(p, k));
        if (typeof v === 'number') gl.uniform1f(l, v);
        else if (v.length === 16) gl.uniformMatrix4fv(l, false, v);
        else if (v.length === 24) gl.uniform3fv(l, v);
        else gl[`uniform${v.length}f`](l, ...v);
      }
      return where;
    };
  };
  const dots = program(DOTS, DOT),
    land = program(LAND, EARTH),
    skin = program(SKIN, STONE),
    last = program(WHOLE, LAST);
  if (bad) return no(bad);
  const buffer = (data, kind = gl.ARRAY_BUFFER) => {
      gl.bindBuffer(kind, gl.createBuffer());
      gl.bufferData(kind, data, gl.STATIC_DRAW);
    },
    layout = f => {
      const v = gl.createVertexArray();
      gl.bindVertexArray(v);
      f();
      gl.bindVertexArray(null);
      return v;
    },
    whole = layout(() => {
      buffer(new Float32Array([-1, -1, 3, -1, -1, 3]));
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    }),
    fb = gl.createFramebuffer(),
    texture = () => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
        [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
      ])
        gl.texParameteri(gl.TEXTURE_2D, k, v);
      return t;
    },
    tC = texture(),
    tD = texture();
  A.on(() => gl.getExtension('WEBGL_lose_context')?.loseContext());
  return {
    cv,
    // points: 12 bytes for each. Four numbers of two bytes (cell x, y, z, height), then four bytes (light, tree, chance, 0)
    dots: (bytes, n) => ({
      n,
      v: layout(() => {
        buffer(bytes);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 4, gl.UNSIGNED_SHORT, false, 12, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 12, 8);
      }),
    }),
    // a block of earth: x, y, z, depth and light for each corner, and three corners for each triangle
    land: (corners, triangles) => ({
      n: triangles.length,
      v: layout(() => {
        buffer(corners);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16);
        buffer(triangles, gl.ELEMENT_ARRAY_BUFFER);
      }),
    }),
    // corners: x, y, z in cells, one number that is not used, then the place on the pictures. pictures: [width, height, bytes]
    skin: (corners, triangles, pictures) => ({
      n: triangles.length,
      t: pictures.map(([w, h, data]) => {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const e = gl.getExtension('EXT_texture_filter_anisotropic');
        if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8);
        return t;
      }),
      v: layout(() => {
        buffer(corners);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 4, gl.UNSIGNED_SHORT, false, 12, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 2, gl.UNSIGNED_SHORT, true, 12, 8);
        buffer(triangles, gl.ELEMENT_ARRAY_BUFFER);
      }),
    }),
    // parts: { at: [x, y, z], dots, land, skin, u: numbers for the shader, share: how many of the points }
    draw(W, Hh, cam, parts, { fine = 2, high, low, calm = 0, edge = 1, dot = 0.26, tones, haze } = {}) {
      const d = Math.min(fine, devicePixelRatio || 1),
        w = Math.round(W * d),
        h = Math.round(Hh * d);
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
        gl.bindTexture(gl.TEXTURE_2D, tC);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindTexture(gl.TEXTURE_2D, tD);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tC, 0);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tD, 0);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.viewport(0, 0, w, h);
      gl.enable(gl.DEPTH_TEST);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      for (const p of parts)
        if (p.land) {
          land({ uM: cam.m, uAt: p.at, uLow: low });
          gl.bindVertexArray(p.land.v);
          gl.drawElements(gl.TRIANGLES, p.land.n, gl.UNSIGNED_SHORT, 0);
        }
      for (const p of parts)
        if (p.skin) {
          const where = skin({ uM: cam.m, uAt: p.at, ...p.u });
          ['tSkin', 'tForm'].forEach((k, i) => {
            gl.activeTexture(gl.TEXTURE0 + i);
            gl.bindTexture(gl.TEXTURE_2D, p.skin.t[i]);
            gl.uniform1i((where[k] ??= gl.getUniformLocation(gl.getParameter(gl.CURRENT_PROGRAM), k)), i);
          });
          gl.activeTexture(gl.TEXTURE0);
          gl.bindVertexArray(p.skin.v);
          gl.drawElements(gl.TRIANGLES, p.skin.n, gl.UNSIGNED_INT, 0);
        }
      for (const p of parts)
        if (p.dots) {
          dots({ uM: cam.m, uAt: p.at, uPx: cam.unit * d, uDot: dot, ...(tones && { 'uTone[0]': tones }), ...p.u });
          gl.bindVertexArray(p.dots.v);
          gl.drawArrays(gl.POINTS, 0, Math.round(p.dots.n * (p.share ?? 1)));
        }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.disable(gl.DEPTH_TEST);
      last({
        uSize: [W, Hh, d],
        uZ: [cam.near, cam.end],
        uEdge: edge,
        uFar: haze ?? cam.far,
        uCalm: calm,
        uHigh: high,
        uLow: low,
      });
      const where = last({});
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tC);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, tD);
      gl.uniform1i((where.tC ??= gl.getUniformLocation(gl.getParameter(gl.CURRENT_PROGRAM), 'tC')), 0);
      gl.uniform1i((where.tD ??= gl.getUniformLocation(gl.getParameter(gl.CURRENT_PROGRAM), 'tD')), 1);
      gl.bindVertexArray(whole);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
      gl.activeTexture(gl.TEXTURE0);
    },
  };
}
