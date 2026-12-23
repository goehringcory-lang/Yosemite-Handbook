// The 3D map under another light: night, a low sun, smoke, heat. A scene borrows the two meshes of the map, puts its own
// material on them, and everything goes back when the scene closes.
import * as T from 'three';
import { EX } from '../terrain.js';
import { env, calm } from '../kit.js';
import { A } from '../tool.js';

export { T, EX };
export const VS = `varying vec2 vUv;varying vec3 vN;varying vec3 vW;
void main(){vUv=uv;vN=normal;vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
export const NOISE = `
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float cloud(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}`;
// what every ground material can ask: the place in km, the park and its border, and the shade of the rock
const HEAD = `precision highp float;varying vec2 vUv;varying vec3 vN;varying vec3 vW;
uniform sampler2D tMask,tSee;uniform vec4 uBox;uniform int uCut;
vec2 km(){return vec2(vUv.x*62.,(1.-vUv.y)*81.);}
bool hidden(){vec2 k=km();return uCut==1&&k.x>uBox.x&&k.x<uBox.z&&k.y>uBox.y&&k.y<uBox.w;}
float inPark(){return smoothstep(.35,.65,texture2D(tMask,vUv).r);}
float border(){return 1.-smoothstep(.0,.16,abs(texture2D(tMask,vUv).r-.5));}
float height(){return vW.y/${EX.toFixed(3)}*1000.;}
// 1 inside the map, 0 at its four edges, so that the ground can melt into the dark
float middle(){vec2 k=km(),e=min(k,vec2(62.,81.)-k);return smoothstep(.0,1.,min(e.x,e.y)/7.);}
vec3 stone(){float t=clamp((height()-600.)/3000.,0.,1.);return mix(vec3(.46,.50,.47),vec3(.92,.92,.90),t);}
${NOISE}`;

// main: the body of a fragment shader that ends in "gl_FragColor=". uniforms: its own
export function dress(main, uniforms) {
  const TR = env.TR,
    meshes = [TR.park, TR.val],
    before = meshes.map(m => m.material),
    shared = { ...uniforms, tMask: TR.U.tMask, uBox: TR.U.uBox, tSee: { value: TR.tex.summer } };
  meshes.forEach((m, i) => {
    m.material = new T.ShaderMaterial({
      vertexShader: VS,
      fragmentShader: `${HEAD}\n${main}`,
      uniforms: { ...shared, uCut: { value: i ? 0 : 1 } },
    });
  });
  A.on(() => {
    meshes.forEach((m, i) => {
      m.material.dispose();
      m.material = before[i];
    });
    TR.dirty = true;
  });
}
// the dark around the map, as three numbers for a material
export const dark = () => {
  const { r, g, b } = env.TR.U.uFog.value;
  return new T.Vector3(r, g, b);
};
// the sky around the map: uVoid below the map, two colors above the horizon. light: how bright the clouds are
export function heaven(low, high) {
  const u = {
      uVoid: { value: dark() },
      uLow: { value: new T.Vector3(...low) },
      uHigh: { value: new T.Vector3(...high) },
      uLight: { value: 0 },
    },
    m = new T.Mesh(
      new T.SphereGeometry(190, 48, 24),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        depthTest: false,
        uniforms: u,
        vertexShader:
          'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `precision highp float;varying vec3 vD;uniform vec3 uVoid,uLow,uHigh;uniform float uLight;${NOISE}
void main(){vec3 d=normalize(vD);vec3 c=mix(uLow,uHigh,smoothstep(0.,.42,d.y));
 vec2 p=d.xz/(.16+max(d.y,0.))*1.1;float f=smoothstep(.36,.80,cloud(p))*smoothstep(.0,.09,d.y);
 c+=c*f*.55+vec3(.42,.54,.86)*f*uLight*smoothstep(.75,.12,d.y);
 gl_FragColor=vec4(mix(uVoid,c,smoothstep(-.20,.02,d.y)),1.);}`,
      }),
    );
  m.renderOrder = -10;
  m.frustumCulled = false;
  // the sky stays around the reader, however far they go
  m.onBeforeRender = (r, sc, cam) => {
    m.position.copy(cam.position);
    m.updateMatrixWorld();
    m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld);
  };
  return { mesh: m, u };
}
// the map lies a little to the side of the middle, or higher, in parts of the width and height: right and down are positive.
// at(width, height) gives both, so that a picture can choose by its size
export function shift(at) {
  const { cam, host } = env.TR,
    go = () => {
      const w = host.clientWidth,
        h = host.clientHeight;
      if (!w || !h) return;
      const [x, y] = at(w, h);
      cam.setViewOffset(w, h, -x * w, -y * h, w, h);
      env.TR.dirty = true;
    },
    ro = new ResizeObserver(go);
  go();
  ro.observe(host);
  A.on(() => (ro.disconnect(), cam.clearViewOffset()));
}
// the names of places stay away from the headline, the buttons and the strip below the map
export function clear() {
  const TR = env.TR,
    place = TR.place;
  let no = [],
    read = 0;
  TR.place = function () {
    place.call(TR);
    const now = performance.now();
    if (now - read > 250) {
      read = now;
      const m = TR.host.getBoundingClientRect();
      no = [...document.querySelectorAll('#read, #mapbtns, #tblbtn, .under-map.low')]
        .filter(e => e.offsetWidth)
        .map(e => e.getBoundingClientRect())
        .map(b => [b.left - m.left, b.top - m.top, b.right - m.left, b.bottom - m.top]);
    }
    for (const l of TR.labels) {
      if (l.e.style.visibility !== 'visible') continue;
      const [x, y] = TR.scr(l.v),
        w = l.e.offsetWidth / 2 + 5,
        h = l.e.offsetHeight + 2;
      if (no.some(b => x + w > b[0] && x - w < b[2] && y > b[1] && y - h < b[3])) l.e.style.visibility = 'hidden';
    }
  };
  A.on(() => delete TR.place);
}
// things of a scene's own in the space of the map
export function space() {
  const g = new T.Group();
  env.TR.scene.add(g);
  A.on(() => {
    env.TR.scene.remove(g);
    g.traverse(o => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
    env.TR.dirty = true;
  });
  return g;
}
// f(seconds since the last frame) runs with every frame while the map can be seen. It gives back true to draw again
export function frames(f) {
  let here = true,
    last = performance.now();
  const go = now => {
    if (!here) return;
    requestAnimationFrame(go);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (env.TR.inView && !document.hidden && f(dt)) env.TR.dirty = true;
  };
  requestAnimationFrame(go);
  A.on(() => (here = false));
}
// the map swings slowly from side to side until somebody takes hold of it
export function sway(degrees = 9, seconds = 64) {
  if (calm()) return;
  const { c, cam } = env.TR,
    up = new T.Vector3(0, 1, 0),
    hold = () => (free = false);
  let free = true,
    t = 0,
    was = 0;
  c.addEventListener('start', hold);
  A.on(() => c.removeEventListener('start', hold));
  frames(dt => {
    if (!free || env.TR.fly) return false;
    t += dt;
    const now = (degrees * Math.PI * Math.sin((t * 2 * Math.PI) / seconds)) / 180;
    cam.position
      .sub(c.target)
      .applyAxisAngle(up, now - was)
      .add(c.target);
    was = now;
    return true;
  });
}
// lighter runs once when the first seconds show that this computer is too slow for the full picture
export function ease(lighter) {
  const { r } = env.TR,
    full = r.getPixelRatio();
  let n = 0,
    sum = 0;
  frames(dt => {
    if (n > 50 || document.hidden) return false;
    if (n++ > 10) sum += dt;
    if (n === 50 && sum / 39 > 0.034) {
      r.setPixelRatio(Math.min(full, 1));
      env.TR.size();
      lighter();
      A.on(() => {
        r.setPixelRatio(full);
        env.TR.size();
      });
    }
    return false;
  });
}
// a texture of one byte for each cell, soft between the cells
export function field(bytes, w, h) {
  const t = new T.DataTexture(bytes, w, h, T.RedFormat);
  t.magFilter = t.minFilter = T.LinearFilter;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  A.on(() => t.dispose());
  return t;
}
