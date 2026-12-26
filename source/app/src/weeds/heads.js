// Seed heads like a dandelion's, standing on the 3D map: a stem, thin rays, and a round seed at the end of each ray.
import { T } from '../gov/ground.js';

const TURN = Math.PI * (3 - Math.sqrt(5)),
  JOINTS = 10; // pieces of a stem

// foot: the place on the ground. up: from there to the middle of the head, in km. Near the ground everything gets smaller,
// so that a head keeps its size on the screen and stands over its own place
const SMALL = `uniform float uFar,uShow;attribute vec3 foot,up;
float small(){return clamp(length((modelViewMatrix*vec4(foot,1.)).xyz)/uFar,.10,1.2);}`;
const SEED_V = `${SMALL}
attribute vec3 was,to;attribute vec4 cWas,cTo;uniform float uT,uPx,uBig;varying vec4 vC;
void main(){float s=small(),e=smoothstep(0.,1.,uT);vC=mix(cWas,cTo,e)*vec4(1.,1.,1.,uShow);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(foot+s*(up+mix(was,to,e)),1.);gl_PointSize=vC.a<.01?0.:uBig*uPx;}`;
const SEED_F = `precision highp float;varying vec4 vC;
void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.||vC.a<.01)discard;
 gl_FragColor=vec4(vC.rgb*(.78+.40*(1.-r)),vC.a*smoothstep(1.,.62,r));}`;
const RAY_V = `${SMALL}
attribute vec3 was,to;attribute vec4 cWas,cTo;uniform float uT;attribute float end;varying vec4 vC;
void main(){float s=small(),e=smoothstep(0.,1.,uT);vec4 c=mix(cWas,cTo,e);
 vC=vec4(mix(vec3(1.),c.rgb,.35),c.a*mix(.16,.40,end)*uShow);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(foot+s*(up+mix(was,to,e)*end),1.);}`;
// the stem goes straight up at first, then toward the head
const STEM_V = `${SMALL}
attribute float end;attribute vec4 cWas,cTo;uniform float uT;varying vec4 vC;
void main(){float s=small();vC=mix(cWas,cTo,smoothstep(0.,1.,uT))*vec4(1.,1.,1.,.8*uShow);
 vec3 b=vec3(up.x*end*end,up.y*end,up.z*end*end);gl_Position=projectionMatrix*modelViewMatrix*vec4(foot+s*b,1.);}`;
const LINE_F = `precision highp float;varying vec4 vC;void main(){if(vC.a<.004)discard;gl_FragColor=vC;}`;

// seed i of n, spread evenly over a ball
const seat = (i, n, r) => {
  if (n === 1) return [0, r, 0];
  const y = 1 - (2 * i + 1) / n,
    q = Math.sqrt(1 - y * y);
  return [Math.cos(i * TURN) * q * r, y * r, Math.sin(i * TURN) * q * r];
};

// A bed of heads. of: the places, each with foot (a point on the map) and up. most: how many seeds a head can need. big: the
// size of a seed in pixels. shared: uT (0 to 1, how far the last change has come), uFar (the distance at which a head has its
// full size), and uPx (pixels of the screen for each pixel of the page)
export function bed(group, of, most, big, shared) {
  const own = { ...shared, uShow: { value: 0 }, uBig: { value: big } },
    spread = (g, name, size, count, f) => {
      const a = new Float32Array(count * size);
      for (let i = 0; i < count; i++) a.set(f(i), i * size);
      g.setAttribute(name, new T.BufferAttribute(a, size));
    },
    make = (Shape, corners, per, vertexShader, fragmentShader, end) => {
      const g = new T.BufferGeometry(),
        count = of.length * per * corners,
        place = i => of[Math.floor(i / per / corners)];
      spread(g, 'position', 3, count, () => [0, 0, 0]);
      spread(g, 'foot', 3, count, i => place(i).foot.toArray());
      spread(g, 'up', 3, count, i => place(i).up);
      if (end) spread(g, 'end', 1, count, i => [end(i)]);
      for (const k of ['cWas', 'cTo']) spread(g, k, 4, count, () => [1, 1, 1, 0]);
      if (per === most) for (const k of ['was', 'to']) spread(g, k, 3, count, () => [0, 0, 0]);
      const m = new Shape(
        g,
        new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms: own, transparent: true, depthWrite: false }),
      );
      m.frustumCulled = false;
      group.add(m);
      return m;
    },
    stems = make(T.LineSegments, 2, JOINTS, STEM_V, LINE_F, i => ((Math.floor(i / 2) % JOINTS) + (i % 2)) / JOINTS),
    rays = make(T.LineSegments, 2, most, RAY_V, LINE_F, i => i % 2),
    seeds = make(T.Points, 1, most, SEED_V, SEED_F),
    all = [stems, rays, seeds],
    put = (mesh, name, values) => {
      const q = mesh.geometry.attributes[name];
      q.array.set(values);
      q.needsUpdate = true;
    },
    // a line has two corners, and both get what the seed has
    twice = (a, size) => {
      const b = new Float32Array(a.length * 2);
      for (let i = 0; i < a.length; i += size) {
        const one = a.subarray(i, i + size);
        b.set(one, i * 2);
        b.set(one, i * 2 + size);
      }
      return b;
    };
  all.forEach((m, i) => (m.renderOrder = 2 + i));
  return {
    // how much of the bed can be seen, from 0 to 1
    show(part) {
      own.uShow.value = part;
      all.forEach(m => (m.visible = part > 0.01));
    },
    // Every head gets a new look, and the old one changes into it. f(place) gives n seeds, r (the radius in km), color(i) as
    // three numbers, alpha, and stem: three numbers and an alpha. The radius is kept in place.r
    paint(f) {
      for (const m of all) {
        const g = m.geometry.attributes;
        put(m, 'cWas', g.cTo.array);
        if (g.was) put(m, 'was', g.to.array);
      }
      const c = new Float32Array(of.length * most * 4),
        to = new Float32Array(of.length * most * 3),
        st = new Float32Array(of.length * JOINTS * 2 * 4);
      of.forEach((q, j) => {
        const { n, r, color, alpha, stem } = f(q);
        q.r = r;
        for (let i = 0; i < most; i++) {
          // a seed that is not needed waits in the middle of the head
          to.set(i < n ? seat(i, n, r) : [0, 0, 0], (j * most + i) * 3);
          c.set(i < n ? [...color(i), alpha] : [1, 1, 1, 0], (j * most + i) * 4);
        }
        for (let i = 0; i < JOINTS * 2; i++) st.set(stem, (j * JOINTS * 2 + i) * 4);
      });
      put(seeds, 'cTo', c);
      put(seeds, 'to', to);
      put(rays, 'cTo', twice(c, 4));
      put(rays, 'to', twice(to, 3));
      put(stems, 'cTo', st);
    },
  };
}
