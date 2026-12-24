// Where in the park peregrines breed, region by region, in the numbers that the park itself publishes. No cliff is shown.
import { tip } from '../chart.js';
import { env } from '../kit.js';
import { A } from '../tool.js';
import { T, EX, clear, dark, dress, frames, space, whole } from '../gov/ground.js';

// known pairs in 2025, by region, from the park's page on climbing closures. The light stands over the middle of a region
const REGIONS = [
  ['Yosemite Valley', 15, 27.5, 51.6],
  ['Wawona', 2, 24.6, 71.6],
  ['Tuolumne', 1, 46.6, 38.0],
  ['Hetch Hetchy', 1, 18.6, 27.4],
  ['Lake Eleanor', 1, 11.6, 23.2],
  ['Grand Canyon of the Tuolumne', 1, 33.0, 29.8],
];
const GROUND = `uniform vec3 uVoid;uniform vec3 uAt[6];uniform float uGrow;
void main(){if(hidden())discard;vec2 k=km();vec3 n=normalize(vN);float sun=max(dot(n,normalize(vec3(.62,.50,.42))),0.);
 vec3 c=stone()*vec3(.20,.205,.25)*(.28+1.2*sun);
 float near=0.;for(int i=0;i<6;i++){float d=distance(k,uAt[i].xy);near+=exp(-d*d/(uAt[i].z*uAt[i].z))*uGrow;}
 c+=stone()*vec3(1.,.62,.24)*near*(.20+.85*sun)*.55;
 c*=mix(.38,1.,inPark());c=pow(c,vec3(.74));c=mix(c,vec3(1.,.93,.80),border()*.6);c=mix(uVoid,c,middle());gl_FragColor=vec4(c,1.);}`;
const BEAM_V = `varying float vH;varying vec3 vP;void main(){vH=uv.y;vP=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const BEAM_F = `precision highp float;varying float vH;varying vec3 vP;uniform float uGrow;
void main(){float k=pow(abs(normalize(vP).z),1.6);gl_FragColor=vec4(vec3(1.,.70,.32)*k*(.85-.80*vH)*uGrow,1.);}`;

export function falconland() {
  const TR = env.TR;
  A.map();
  A.tall(480);
  clear();
  const U = {
    uVoid: { value: dark() },
    uGrow: { value: TR.reduced ? 1 : 0 },
    uAt: { value: REGIONS.map(([, n, x, z]) => new T.Vector3(x, z, 1.6 + Math.sqrt(n) * 1.25)) },
  };
  dress(GROUND, U);
  const G = space();
  REGIONS.forEach(([, n, x, z]) => {
    const h = 2.2 + n * 0.62,
      r = 0.34 + Math.sqrt(n) * 0.1,
      b = new T.Mesh(
        new T.CylinderGeometry(r, r, h, 28, 1, true),
        new T.ShaderMaterial({
          vertexShader: BEAM_V,
          fragmentShader: BEAM_F,
          uniforms: { uGrow: U.uGrow },
          transparent: true,
          depthWrite: false,
          side: T.DoubleSide,
          blending: T.AdditiveBlending,
        }),
      ),
      p = TR.P(x, z, 0);
    b.position.set(p.x, p.y + h / 2 - 0.3, p.z);
    b.renderOrder = 2;
    G.add(b);
  });
  // most names stand on top of their light. Two stand at its foot, where they do not touch a neighbor
  const FOOT = { 'Yosemite Valley': 1, 'Lake Eleanor': 1 };
  TR.set({
    labels: REGIONS.map(([name, n, x, z]) => [
      `${name}: ${n}`,
      x,
      z,
      ((FOOT[name] ? -3.6 : 2.2 + n * 0.62) * 1000) / EX,
      'hotname',
    ]),
  });
  if (!TR.reduced)
    frames(dt => {
      if (U.uGrow.value >= 1) return false;
      U.uGrow.value = Math.min(1, U.uGrow.value + dt / 1.8);
      return true;
    });
  A.read(
    'Fifteen of the 21 known pairs nest in Yosemite Valley',
    'No other area of the park packs so many tall, steep cliffs so close together. The park identifies 129 cliffs suitable for peregrine falcons.',
  );
  A.legend([{ c: '#ffb454', l: 'Known peregrine falcon pairs, 2025' }]);
  A.note(
    'Regional counts from Yosemite National Park’s climbing closures page. Each glow marks the center of a broad region, never a specific cliff: we do not show peregrine falcon nest locations. Routes near active nests close from March 1 to about July 15. Closures shift through spring, so check the park’s current closures page before climbing.',
  );
  A.table(
    ['Region', 'Known pairs (2025)'],
    REGIONS.map(q => [q[0], q[1]]),
  );
  whole(236, 30, 42, 7);
  tip(null);
}
