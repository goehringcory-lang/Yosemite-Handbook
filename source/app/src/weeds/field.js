// A meadow in Yosemite Valley on a summer evening with a hundred thousand plants. Every plant is a small picture that stands
// upright and faces the reader; the graphics chip draws them all. field() needs WebGL 2 and gives null without it. One unit is
// one foot: x points to the right, y ahead toward Half Dome, z up.
import { H } from '../chart.js';
import { A } from '../tool.js';

const NOISE = `
const vec3 HAZE=vec3(.25,.27,.31);   // the air of the evening
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`,
  WHOLE = 'layout(location=0) in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,.9999,1.);}',
  // the rendered view, and the ground before it: grass, and the soil of the bed where the weeds stand
  EVENING = `
in vec2 v;out vec4 o;
uniform vec3 uEye,uLens,uBack;uniform vec4 uBed;uniform float uAside;uniform sampler2D tBack;${NOISE}
void main(){
 vec2 q=vec2(v.x*uLens.x,(v.y-uLens.z)*uLens.y);               // the way from the eye: aside and up, for one step ahead
 vec3 k=texture(tBack,vec2((q.x-uAside)/uBack.x*.5+.5,(uBack.y-q.y)/(uBack.y+uBack.z)),-.7).rgb;
 if(q.y<0.){
  float t=uEye.z/-q.y;vec2 g=uEye.xy+vec2(q.x,1.)*t;
  float a=n2(g*.045)*.5+n2(g*.21)*.3+n2(g*1.7)*.2,b=n2(g*vec2(6.,2.))*exp(-t*.02);
  vec3 grass=mix(vec3(.080,.115,.060),vec3(.150,.190,.090),a)*(1.+.5*b);
  vec3 soil=mix(vec3(.125,.098,.070),vec3(.190,.150,.108),a)*(1.+.7*b);
  vec2 e=smoothstep(vec2(-1.5),vec2(1.5),min(g-uBed.xy,uBed.zw-g));
  grass=mix(mix(grass,soil,e.x*e.y),HAZE,1.-exp(-t*.00055));
  k=mix(grass,k,smoothstep(500.,1900.,t));
 }
 o=vec4(k,1.);
}`,
  PLANT = `
layout(location=0) in vec4 a;   // where the plant stood, and where it goes
layout(location=1) in vec4 b;   // which picture, the day, and two chances
uniform mat4 uM;uniform vec3 uEye;uniform vec4 uBed;uniform vec2 uLit;uniform float uMove,uDay,uTime,uWind,uGrass;
uniform vec2 uTall[48];
out vec3 v;out vec3 s;flat out float cell;
void main(){
 float k=smoothstep(0.,1.,clamp(uMove*1.7-b.z*.5-.2*b.w,0.,1.));
 vec2 p=mix(a.xy,a.zw,k);
 float grow=clamp(uDay-b.y+1.,0.,1.);
 bool grass=b.x>=uGrass;
 if(grass){vec2 e=min(p-uBed.xy,uBed.zw-p);grow=min(e.x,e.y)>0.?0.:1.;}   // no grass in the bed
 float h=uTall[int(b.x)].x*(.80+.38*b.w)*grow,x=float(gl_VertexID&1),y=float(gl_VertexID>>1);
 vec3 w=vec3(p.x+(x-.5)*h*.5,p.y,y*h);
 w.x+=(sin(uTime*1.35-p.x*.045+p.y*.02)+.6*sin(uTime*2.6+b.z*6.3))*uWind*.026*h*y*y;
 w.z+=sin(3.1416*k)*(3.+9.*b.z)*step(.01,distance(a.xy,a.zw));          // on the way they fly low over the meadow
 gl_Position=grow>0.?uM*vec4(w,1.):vec4(2.,2.,2.,1.);
 v=vec3(b.z>.5?x:1.-x,1.-y,y);
 float lit=uLit.x>uLit.y?1.:grass?.7:p.x>=uLit.x&&p.x<=uLit.y?1.1:.46;
 s=vec3((.84+.34*fract(b.z*7.3))*lit*(grass?.66:1.),distance(w,uEye),h);
 cell=b.x;
}`,
  LEAF = `
in vec3 v;in vec3 s;flat in float cell;out vec4 o;
uniform highp sampler2DArray tAll;uniform vec2 uSize;${NOISE}
void main(){
 vec2 d=max(abs(dFdx(v.xy)),abs(dFdy(v.xy)))*uSize;
 float l=max(0.,log2(max(d.x,d.y)));
 vec4 t=texture(tAll,vec3(v.xy,cell));
 float a=t.a*(1.+.22*l);                                       // small copies would get too thin
 if(a<.06)discard;
 vec3 c=t.rgb/t.a*s.x*mix(.30,1.15,smoothstep(0.,.62,v.z));    // the foot of a plant stands in the shade of the others
 c=mix(c,HAZE,1.-exp(-s.y*.00055));
 o=vec4(c,clamp(a,0.,1.));
}`;

// sheet: the picture with all plants, cells: [how many across, width, height], tall: how high each picture is, in feet. view: the
// picture of the Valley, reach: how far it goes aside, up, and down for one step ahead. grass: number of the first tuft of grass
export function field(host, { sheet, cells: [across, cw, ch], tall, view, reach, grass }) {
  const cv = H('canvas', { class: 'full', 'aria-hidden': 'true' }, host);
  cv.style.position = 'absolute';
  cv.style.inset = '0';
  const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) {
    cv.remove();
    return null;
  }
  let bad = '';
  const program = (vs, fs) => {
    const p = gl.createProgram(),
      where = {};
    for (const [kind, text] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ]) {
      const s = gl.createShader(kind);
      gl.shaderSource(s, '#version 300 es\nprecision highp float;precision highp int;\n' + text);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) bad ||= gl.getShaderInfoLog(s) || 'shader';
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) bad ||= gl.getProgramInfoLog(p) || 'program';
    // start the program and hand it its values; names that begin with t are textures
    return values => {
      gl.useProgram(p);
      for (const [k, v] of Object.entries(values)) {
        const l = (where[k] ??= gl.getUniformLocation(p, k));
        if (k[0] === 't') gl.uniform1i(l, v);
        else if (typeof v === 'number') gl.uniform1f(l, v);
        else if (v.length === 16) gl.uniformMatrix4fv(l, false, v);
        else if (v.length > 4) gl.uniform2fv(l, v);
        else gl[`uniform${v.length}f`](l, ...v);
      }
    };
  };
  const evening = program(WHOLE, EVENING),
    plant = program(PLANT, LEAF);
  if (bad) {
    console.warn(bad);
    cv.remove();
    return null;
  }
  A.on(() => gl.getExtension('WEBGL_lose_context')?.loseContext());

  const floats = (place, buffer, size, each) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(place);
      gl.vertexAttribPointer(place, size, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(place, each);
    },
    texture = (unit, kind, small, wrap) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(kind, gl.createTexture());
      gl.texParameteri(kind, gl.TEXTURE_MIN_FILTER, small);
      gl.texParameteri(kind, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(kind, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(kind, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    },
    whole = gl.createVertexArray(),
    all = gl.createVertexArray(),
    corners = gl.createBuffer(),
    ways = gl.createBuffer(),
    facts = gl.createBuffer(),
    heights = new Float32Array(tall.flatMap(t => [t, 0]));
  let n = 0;
  gl.bindVertexArray(whole);
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  floats(0, corners, 2, 0);
  gl.bindVertexArray(all);
  floats(0, ways, 4, 1);
  floats(1, facts, 4, 1);

  texture(0, gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.MIRRORED_REPEAT);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, view);
  gl.generateMipmap(gl.TEXTURE_2D);
  // each plant gets a layer of its own, so that small copies do not mix with their neighbors on the sheet
  const one = document.createElement('canvas'),
    x = one.getContext('2d', { willReadFrequently: true });
  one.width = cw;
  one.height = ch;
  texture(1, gl.TEXTURE_2D_ARRAY, gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(Math.max(cw, ch))) + 1, gl.RGBA8, cw, ch, tall.length);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  tall.forEach((_, i) => {
    x.clearRect(0, 0, cw, ch);
    x.drawImage(sheet, (i % across) * cw, Math.floor(i / across) * ch, cw, ch, 0, 0, cw, ch);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, cw, ch, 1, gl.RGBA, gl.UNSIGNED_BYTE, one);
  });
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);

  return {
    cv,
    // four numbers for every plant: which picture, the day, and two chances between 0 and 1
    plants(list) {
      n = list.length / 4;
      gl.bindBuffer(gl.ARRAY_BUFFER, facts);
      gl.bufferData(gl.ARRAY_BUFFER, list, gl.STATIC_DRAW);
    },
    // four numbers for every plant: from where to where
    move(list) {
      gl.bindBuffer(gl.ARRAY_BUFFER, ways);
      gl.bufferData(gl.ARRAY_BUFFER, list, gl.DYNAMIC_DRAW);
    },
    // horizon: how far below the middle it lies, as a share of the height. aside: how far to the right Half Dome stands, for
    // one step ahead. bed: left, front, right, back
    draw(W, Hh, cam, { horizon, aside, bed, lit, move, day, time, wind }) {
      const d = Math.min(2, devicePixelRatio || 1),
        [w, h] = [Math.round(W * d), Math.round(Hh * d)],
        high = Hh / 2 / cam.unit;
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      evening({
        uEye: cam.eye,
        uLens: [(high * W) / Hh, high, -2 * horizon],
        uBed: bed,
        uBack: reach,
        uAside: aside,
        tBack: 0,
      });
      gl.bindVertexArray(whole);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!n) return;
      gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      plant({
        uM: cam.m,
        uEye: cam.eye,
        uBed: bed,
        uLit: lit || [1, 0],
        uMove: move,
        uDay: day,
        uTime: time,
        uWind: wind,
        uGrass: grass,
        'uTall[0]': heights,
        uSize: [cw, ch],
        tAll: 1,
      });
      gl.bindVertexArray(all);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    },
  };
}
