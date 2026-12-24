import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
export const EX = 1.35,
  KM = 1000; // height exaggeration
// in a narrow picture the map stands farther away, so that its whole width can be seen
export const stepBack = aspect => Math.max(1, 1.35 / Math.max(0.55, aspect));
const VS = `varying vec2 vUv;varying float vE;varying vec3 vN;varying vec3 vW;
void main(){vUv=uv;vE=position.y/${EX.toFixed(3)}*1000.;vN=normal;vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FS = `precision highp float;varying vec2 vUv;varying float vE;varying vec3 vN;varying vec3 vW;
uniform sampler2D tA,tB,tH,tOv,tMask;uniform float uWipe,uRelief,uOv,uHi,uMaskOn,uDim,uBandOp,uDark;uniform vec4 uBox;uniform vec2 uRes;uniform int uNB;uniform vec2 uBR[6];uniform vec4 uBC[6];uniform vec3 uFog;uniform float uFogD;uniform float uSnow,uRiv;uniform vec3 uSwe;uniform int uCut;uniform float uOnly;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
// inches of water in the snow at a height, between the three sensors at 7,050, 8,600 and 9,800 feet
float swe(float ft){return ft<7050.?uSwe.x*clamp((ft-4200.)/2850.,0.,1.):ft<8600.?mix(uSwe.x,uSwe.y,(ft-7050.)/1550.):mix(uSwe.y,uSwe.z,min(1.,(ft-8600.)/1200.));}
vec3 relief(float e){vec3 a=vec3(.50,.56,.50),b=vec3(.68,.70,.66),c=vec3(.90,.90,.89);float t=clamp((e-600.)/3000.,0.,1.);return t<.5?mix(a,b,t*2.):mix(b,c,t*2.-1.);}
void main(){vec2 k=vec2(vUv.x*62.,(1.-vUv.y)*81.);
 // the coarse ground goes on a little below the fine ground of the Valley, so that no gap opens between them
 bool inBox=k.x>uBox.x+.12&&k.x<uBox.z-.12&&k.y>uBox.y+.12&&k.y<uBox.w-.12;
 if(uCut==1&&inBox)discard;if(uOnly>.5&&texture2D(tMask,vUv).r<.5)discard;
 vec3 n=normalize(vN);float l=dot(n,normalize(vec3(-.55,.62,-.55)));float am=.5+.5*n.y;
 vec3 im;if(uHi>.5){im=texture2D(tH,vec2((k.x-uBox.x)/(uBox.z-uBox.x),1.-(k.y-uBox.y)/(uBox.w-uBox.y))).rgb;}else im=texture2D(tA,vUv).rgb;
 float sx=gl_FragCoord.x/uRes.x;if(uWipe>=0.&&sx>uWipe)im=texture2D(tB,vUv).rgb;
 im*=.74+.36*clamp(l,0.,1.);
 vec3 re=relief(vE)*(.38+.80*clamp(l,0.,1.))+.05*am;
 vec3 c=mix(im,re,uRelief);
 for(int i=0;i<6;i++){if(i>=uNB)break;if(vE>=uBR[i].x&&vE<uBR[i].y){float a=uBC[i].a;if(a>1.){a-=1.;float s=step(.5,fract((vW.x+vW.z)*2.2));a*=mix(.35,1.,s);}
   vec3 bc=uBC[i].rgb*(.50+.72*clamp(l,0.,1.));c=mix(c,bc,a*uBandOp);}}
 if(uSnow>.5){float s=swe(vE*3.28084);s*=1.-.45*n.z;s+=(noise(vUv*vec2(620.,810.))-.5)*min(s,5.)*1.3;
   float cover=smoothstep(.25,2.6,s)*smoothstep(.22,.5,n.y);
   vec3 white=mix(vec3(.56,.70,.86),vec3(1.),clamp(l*1.15,0.,1.));c=mix(c,white*(.72+.30*clamp(l,0.,1.)),cover*.96);}
 vec4 o=texture2D(tOv,vUv);vec3 oc=o.a>0.?o.rgb/max(o.a,.004):vec3(0.);
 if(uRiv>=0.){float t=mix(.80,.06,uRiv);c=mix(c,mix(vec3(.20,.50,.86),vec3(.52,.86,1.),uRiv),smoothstep(t,t+.10,o.a));}
 else c=mix(c,oc*(.55+.62*clamp(l,0.,1.)),o.a*uOv);
 float m=texture2D(tMask,vUv).r;if(uMaskOn>.5){float g=dot(c,vec3(.3,.59,.11));c=mix(mix(vec3(g),uFog,uDim),c,smoothstep(.35,.65,m)*1.);
   float e=1.-smoothstep(.0,.16,abs(m-.5));c=mix(c,uDark>.5?vec3(1.,.93,.70):vec3(.10,.16,.17),e*.85);}
 float d=gl_FragCoord.z/gl_FragCoord.w;c=mix(c,uFog,smoothstep(uFogD,uFogD*2.6,d));
 gl_FragColor=vec4(c,1.);}`;
const IVS = `attribute float th;uniform float uLine;varying float vT;varying vec3 vN;varying vec3 vP;varying float vS;
void main(){float g=position.y/${EX.toFixed(3)}*1000.;float f=smoothstep(uLine-350.,uLine+350.,g);float t=th*f;vT=t;vS=g+t;vec3 p=position;p.y+=t/1000.*${EX.toFixed(3)}+(t>0.?.004:-.03);vN=normal;vP=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const IFS = `precision highp float;varying float vT;varying vec3 vN;varying vec3 vP;varying float vS;uniform vec3 uFog;uniform float uFogD;
void main(){if(vT<8.)discard;vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));if(n.y<0.)n=-n;float l=clamp(dot(n,normalize(vec3(-.55,.62,-.55))),0.,1.);
 vec3 c=mix(vec3(.80,.90,.95),vec3(.42,.66,.80),clamp(vT/1250.,0.,1.));c*=.55+.62*l;float s=abs(fract(vS/100.)-.5);c*=mix(.93,1.,smoothstep(.0,.06,s));
 float d=gl_FragCoord.z/gl_FragCoord.w;c=mix(c,uFog,smoothstep(uFogD,uFogD*2.6,d));gl_FragColor=vec4(c,mix(.78,.95,clamp(vT/300.,0.,1.)));}`;
const PVS = `attribute float size;attribute vec3 col;uniform float uPx;varying vec3 vC;void main(){vC=col;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_Position.z-=.0012*gl_Position.w;gl_PointSize=size*uPx;}`;
const PFS = `precision highp float;varying vec3 vC;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;float e=smoothstep(.36,.42,r);gl_FragColor=vec4(mix(vC,vec3(1.),e),smoothstep(.5,.46,r));}`;

export class Terrain {
  constructor(host, G, V, imgs, mask, L) {
    this.host = host;
    this.G = G;
    this.dirty = true;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const r = (this.r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false }));
    r.outputColorSpace = T.LinearSRGBColorSpace;
    r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    host.appendChild(r.domElement);
    r.domElement.setAttribute('role', 'img');
    r.domElement.setAttribute('aria-label', 'Three-dimensional map of Yosemite National Park');
    this.scene = new T.Scene();
    this.cam = new T.PerspectiveCamera(38, 1, 0.15, 400);
    const c = (this.c = new OrbitControls(this.cam, r.domElement));
    c.enableDamping = !this.reduced;
    c.dampingFactor = 0.09;
    c.maxPolarAngle = 1.42;
    c.minDistance = 2.5;
    c.maxDistance = 150;
    c.addEventListener('change', () => (this.dirty = true));
    this.wheel();
    c.addEventListener('start', () => {
      this.fly = null;
      this.leave(true);
      this.turn(false);
    });
    const tex = im => {
      const t = new T.Texture(im);
      t.needsUpdate = true;
      t.anisotropy = 8;
      t.generateMipmaps = true;
      t.minFilter = T.LinearMipmapLinearFilter;
      return t;
    };
    this.tex = {};
    for (const k in imgs) this.tex[k] = tex(imgs[k]);
    this.ov = document.createElement('canvas');
    this.ov.width = 1550;
    this.ov.height = 2025;
    this.ovt = new T.CanvasTexture(this.ov);
    this.ovt.premultiplyAlpha = true;
    this.ovt.generateMipmaps = false;
    this.ovt.minFilter = T.LinearFilter;
    const mt = new T.DataTexture(mask, 1550, 2025, T.RedFormat);
    mt.magFilter = mt.minFilter = T.LinearFilter;
    mt.unpackAlignment = 1;
    mt.needsUpdate = true;
    const b = V.box,
      box = new T.Vector4(b[0] / 1000, (81000 - b[3]) / 1000, b[2] / 1000, (81000 - b[1]) / 1000);
    this.box = box;
    this.U = {
      tA: { value: this.tex.summer },
      tB: { value: this.tex.summer },
      tH: { value: this.tex.valley },
      tOv: { value: this.ovt },
      tMask: { value: mt },
      uWipe: { value: -1 },
      uRelief: { value: 0 },
      uOv: { value: 1 },
      uMaskOn: { value: 1 },
      uDim: { value: 0.45 },
      uBandOp: { value: 1 },
      uDark: { value: 0 },
      uBox: { value: box },
      uRes: { value: new T.Vector2() },
      uNB: { value: 0 },
      uBR: { value: Array.from({ length: 6 }, () => new T.Vector2()) },
      uBC: { value: Array.from({ length: 6 }, () => new T.Vector4()) },
      uFog: { value: new T.Color() },
      uFogD: { value: 95 },
      uSnow: { value: 0 }, // 1: snow by height, from the inches of water in uSwe
      uSwe: { value: new T.Vector3() },
      uOnly: { value: 0 }, // 1: the park alone, without the land around it
      uRiv: { value: -1 }, // 0 to 1: how full the rivers are that riverLines() has drawn
    };
    const mk = cut =>
      new T.ShaderMaterial({
        vertexShader: VS,
        fragmentShader: FS,
        uniforms: { ...this.U, uHi: { value: 0 }, uCut: { value: cut } },
      });
    this.mPark = mk(1);
    this.mVal = mk(0);
    this.mVal.uniforms.uHi.value = 1;
    const geo = (g, x0, z0, w, h) => {
      const { w: W, h: H, e } = g,
        p = new Float32Array(W * H * 3),
        uv = new Float32Array(W * H * 2);
      for (let j = 0, i = 0; j < H; j++)
        for (let q = 0; q < W; q++, i++) {
          const x = x0 + ((q + 0.5) * w) / W,
            z = z0 + ((j + 0.5) * h) / H;
          p[i * 3] = x - 31;
          p[i * 3 + 1] = (e[i] / 1000) * EX;
          p[i * 3 + 2] = z - 40.5;
          uv[i * 2] = x / 62;
          uv[i * 2 + 1] = 1 - z / 81;
        }
      const ix = new Uint32Array((W - 1) * (H - 1) * 6);
      let k = 0;
      for (let j = 0; j < H - 1; j++)
        for (let q = 0; q < W - 1; q++) {
          const a = j * W + q;
          ix[k++] = a;
          ix[k++] = a + W;
          ix[k++] = a + 1;
          ix[k++] = a + 1;
          ix[k++] = a + W;
          ix[k++] = a + W + 1;
        }
      const nrm = new Float32Array(W * H * 3),
        dx = w / W,
        dz = h / H;
      for (let j = 0, i = 0; j < H; j++)
        for (let q = 0; q < W; q++, i++) {
          const l = e[q ? i - 1 : i],
            rr = e[q < W - 1 ? i + 1 : i],
            u = e[j ? i - W : i],
            d = e[j < H - 1 ? i + W : i];
          let nx = ((-(rr - l) / 1000) * EX) / (2 * dx),
            nz = ((-(d - u) / 1000) * EX) / (2 * dz),
            n = 1 / Math.hypot(nx, 1, nz);
          nrm[i * 3] = nx * n;
          nrm[i * 3 + 1] = n;
          nrm[i * 3 + 2] = nz * n;
        }
      const B = new T.BufferGeometry();
      B.setAttribute('position', new T.BufferAttribute(p, 3));
      B.setAttribute('uv', new T.BufferAttribute(uv, 2));
      B.setAttribute('normal', new T.BufferAttribute(nrm, 3));
      B.setIndex(new T.BufferAttribute(ix, 1));
      return B;
    };
    this.gp = geo(G.dem, 0, 0, G.dem.w * 0.12, G.dem.h * 0.12);
    this.scene.add((this.park = new T.Mesh(this.gp, this.mPark)));
    // the valley patch is widened by half a cell so its rim overlaps the park mesh
    const vg = geo(V, box.x - 0.02, box.y - 0.02, box.z - box.x + 0.04, box.w - box.y + 0.04);
    this.scene.add((this.val = new T.Mesh(vg, this.mVal)));
    this.V = V;
    {
      const q = L.box,
        bx = new T.Vector4(q[0] / 1000, (81000 - q[3]) / 1000, q[2] / 1000, (81000 - q[1]) / 1000);
      this.mLy = new T.ShaderMaterial({
        vertexShader: VS,
        fragmentShader: FS,
        uniforms: {
          ...this.U,
          uHi: { value: 1 },
          uCut: { value: 0 },
          uBox: { value: bx },
          tH: { value: this.tex.lyell },
        },
      });
      this.ly = new T.Mesh(geo(L, bx.x, bx.y, bx.z - bx.x, bx.w - bx.y), this.mLy);
      this.ly.position.y = 0.03;
      this.ly.visible = false;
      this.scene.add(this.ly);
    }
    const ig = new T.BufferGeometry();
    ig.setAttribute('position', this.gp.attributes.position);
    ig.setAttribute('normal', this.gp.attributes.normal);
    ig.setIndex(this.gp.index);
    const th = new Float32Array(G.ice.length);
    for (let i = 0; i < th.length; i++) th[i] = G.ice[i] * 6;
    ig.setAttribute('th', new T.BufferAttribute(th, 1));
    this.ice = new T.Mesh(
      ig,
      new T.ShaderMaterial({
        vertexShader: IVS,
        fragmentShader: IFS,
        transparent: true,
        uniforms: { uLine: { value: 0 }, uFog: this.U.uFog, uFogD: this.U.uFogD },
      }),
    );
    this.ice.visible = false;
    this.scene.add(this.ice);
    this.pts = null;
    this.labels = [];
    this.lab = document.createElement('div');
    this.lab.className = 'labels';
    host.appendChild(this.lab);
    // a map that has been scrolled away does not have to be drawn
    this.inView = true;
    new IntersectionObserver(([e]) => (this.inView = e.isIntersecting)).observe(host);
    this.view('park', true);
    new ResizeObserver(() => this.size()).observe(host);
    this.size();
    this.over = { at: -1e9, boxes: [] };
    const grown = new ResizeObserver(() => {
      this.over.at = -1e9;
      this.dirty = true;
    });
    document.querySelectorAll('#read, #mapbtns, #tblbtn, #inset').forEach(e => grown.observe(e));
    let dn = null;
    r.domElement.addEventListener('pointerdown', e => (dn = [e.clientX, e.clientY]));
    r.domElement.addEventListener('pointerup', e => {
      if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 5 && this.onclick) {
        const q = this.pick(e);
        q && this.onclick(q, e);
      }
      dn = null;
    });
    r.domElement.addEventListener('pointermove', e => {
      if (e.buttons) return;
      this.onhover && this.onhover(this.nearPt(e), e);
    });
    r.domElement.addEventListener('pointerleave', e => this.onhover && this.onhover(null, e));
    const loop = () => {
      requestAnimationFrame(loop);
      this.tick();
    };
    loop();
  }
  // a texture from a canvas or image, made or refreshed by name
  // The page scrolls with the wheel and with one finger, also over the map. The wheel zooms after a click on the map,
  // with the Ctrl or Command key, and when the picture fills the screen. One finger sideways turns the map.
  wheel() {
    const dom = this.r.domElement;
    let used = false;
    dom.style.touchAction = 'pan-y';
    dom.addEventListener('pointerdown', e => (used = e.pointerType === 'mouse'));
    dom.addEventListener('pointerleave', () => (used = false));
    this.host.addEventListener(
      'wheel',
      e => {
        const zoom = used || e.ctrlKey || e.metaKey || document.body.classList.contains('bigp');
        this.c.enableZoom = zoom;
        setTimeout(() => (this.c.enableZoom = true));
        if (!zoom && this.hint) this.hint();
      },
      { capture: true, passive: true },
    );
  }
  // closer or farther by a factor, from the zoom buttons
  zoom(by) {
    this.leave(true);
    const t = this.c.target,
      d = this.cam.position.clone().sub(t),
      far = Math.min(this.c.maxDistance, Math.max(this.c.minDistance, d.length() * by));
    this.fly = {
      a: this.cam.position.clone(),
      b: t.clone().add(d.setLength(far)),
      ta: t.clone(),
      tb: t.clone(),
      s: performance.now(),
      d: this.reduced ? 1 : 350,
    };
    this.dirty = true;
  }
  paint(name, src) {
    let t = this.tex[name];
    if (!t) {
      t = this.tex[name] = new T.Texture(src);
      t.anisotropy = 8;
      t.generateMipmaps = true;
      t.minFilter = T.LinearMipmapLinearFilter;
    }
    t.image = src;
    t.needsUpdate = true;
    this.dirty = true;
  }
  // laser-scan block: L={box,w,h,e(metres),hs(image),trees:[Float32Array x,z,ground,height]}
  addLidar(L) {
    const [x0, y0, x1, y1] = L.box.map(v => v / 1000),
      X0 = x0 - 242.5,
      Z0 = 4231 - y1,
      W = x1 - x0,
      H = y1 - y0,
      { w, h, e } = L,
      p = new Float32Array((w * h + 2 * (w + h) * 2) * 3),
      uv = new Float32Array((w * h + 2 * (w + h) * 2) * 2);
    const Y = m => (m / 1000) * EX;
    for (let j = 0, i = 0; j < h; j++)
      for (let q = 0; q < w; q++, i++) {
        p[i * 3] = X0 + ((q + 0.5) * W) / w - 31;
        p[i * 3 + 1] = Y(e[i]);
        p[i * 3 + 2] = Z0 + ((j + 0.5) * H) / h - 40.5;
        uv[i * 2] = (q + 0.5) / w;
        uv[i * 2 + 1] = 1 - (j + 0.5) / h;
      }
    const ix = [];
    for (let j = 0; j < h - 1; j++)
      for (let q = 0; q < w - 1; q++) {
        const a = j * w + q;
        ix.push(a, a + w, a + 1, a + 1, a + w, a + w + 1);
      }
    // side walls, so the block reads as a slice cut out of the park
    let n = w * h;
    const wall = (list, flip) => {
      const s = n;
      list.forEach(i => {
        for (let k = 0; k < 2; k++) {
          p[n * 3] = p[i * 3];
          p[n * 3 + 1] = k ? Y(880) : p[i * 3 + 1];
          p[n * 3 + 2] = p[i * 3 + 2];
          uv[n * 2] = -1;
          uv[n * 2 + 1] = k;
          n++;
        }
      });
      for (let k = 0; k < list.length - 1; k++) {
        const a = s + k * 2;
        flip ? ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) : ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
      }
    };
    const row = j => [...Array(w).keys()].map(q => j * w + q),
      col = q => [...Array(h).keys()].map(j => j * w + q);
    wall(row(h - 1), false);
    wall(row(0), true);
    wall(col(0), false);
    wall(col(w - 1), true);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.setIndex(new T.BufferAttribute(new Uint32Array(ix), 1));
    const tx = new T.Texture(L.hs);
    tx.needsUpdate = true;
    tx.anisotropy = 8;
    tx.generateMipmaps = true;
    tx.minFilter = T.LinearMipmapLinearFilter;
    this.lidU = { uT: { value: 1 }, uDark: this.U.uDark };
    const m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        side: T.DoubleSide,
        uniforms: { t: { value: tx }, ...this.lidU },
        vertexShader:
          'varying vec2 v;varying float y;void main(){v=uv;y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `precision highp float;varying vec2 v;varying float y;uniform sampler2D t;void main(){vec3 c;if(v.x<-.2){float b=fract(y*5.);c=mix(vec3(.46,.42,.38),vec3(.53,.49,.44),smoothstep(.4,.6,b));}else{float g=texture2D(t,v).r;float e=clamp((y/${EX.toFixed(3)}-1.15)/1.5,0.,1.);c=g*mix(vec3(.93,.90,.80),vec3(1.04,1.02,1.0),e);}gl_FragColor=vec4(c,1.);}`,
      }),
    );
    // trees: one little five-sided cone each
    const cone = new T.ConeGeometry(0.5, 1, 5, 1, true);
    cone.translate(0, 0.5, 0);
    const ig = new T.InstancedBufferGeometry();
    ig.index = cone.index;
    ig.setAttribute('position', cone.attributes.position);
    ig.setAttribute('normal', cone.attributes.normal);
    const N = L.trees.length / 4,
      o = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) {
      o[i * 4] = L.trees[i * 4] - 31;
      o[i * 4 + 1] = Y(L.trees[i * 4 + 2]);
      o[i * 4 + 2] = L.trees[i * 4 + 1] - 40.5;
      o[i * 4 + 3] = L.trees[i * 4 + 3];
    }
    ig.setAttribute('o', new T.InstancedBufferAttribute(o, 4));
    ig.instanceCount = N;
    const tr = new T.Mesh(
      ig,
      new T.ShaderMaterial({
        uniforms: this.lidU,
        vertexShader: `attribute vec4 o;uniform float uT;varying vec3 c;void main(){float h=o.w/1000.*uT;float r=(3.2+o.w*.13)/1000.*min(1.,uT*3.);vec3 p=vec3(position.x*r*2.,position.y*h*${EX.toFixed(3)},position.z*r*2.)+o.xyz;float l=clamp(dot(normalize(normal+vec3(0.,.35,0.)),normalize(vec3(-.55,.62,-.55))),0.,1.);float k=fract(sin(dot(o.xz,vec2(12.98,78.2)))*43758.5);vec3 b=mix(vec3(.16,.33,.17),vec3(.33,.47,.20),k*.55+clamp(1.-o.w/45.,0.,.45));c=b*(.55+.75*l)*(.75+.35*position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
        fragmentShader: 'precision mediump float;varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}',
      }),
    );
    tr.frustumCulled = false;
    this.lid = new T.Group();
    this.lid.add(m, tr);
    this.lid.visible = false;
    this.lidTrees = tr;
    this.scene.add(this.lid);
  }
  lidar(on) {
    this.park.visible = this.val.visible = !on;
    if (this.lid) this.lid.visible = on;
    if (on) {
      this.ice.visible = this.ly.visible = false;
    }
    this.dirty = true;
  }
  trees(v) {
    if (!this.lid) return;
    this.lidU.uT.value = Math.max(0.001, v);
    this.lidTrees.visible = v > 0.01;
    this.dirty = true;
  }
  size() {
    const w = this.host.clientWidth,
      h = this.host.clientHeight;
    if (!w || !h) return;
    this.r.setSize(w, h);
    this.drawn = [w, h];
    const k = stepBack(w / h) / stepBack(this.cam.aspect);
    if (k !== 1) {
      const from = (eye, target) => eye.sub(target).multiplyScalar(k).add(target),
        fly = this.fly;
      from(this.cam.position, this.c.target);
      if (fly) {
        from(fly.a, fly.ta);
        from(fly.b, fly.tb);
      }
      this.U.uFogD.value = Math.max(60, this.U.uFogD.value * k);
    }
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
    if (this.fitted && !this.moved) this.refit(!!this.fly);
    else if (this.cam.view?.enabled) this.aside(...this.asideNow());
    this.r.getDrawingBufferSize(this.U.uRes.value);
    this.dirty = true;
  }
  tick() {
    // A page change can measure the map halfway through its layout. When the frame then goes back to its old height,
    // the ResizeObserver sees no change, so compare here as well.
    const { clientWidth: w, clientHeight: h } = this.host;
    if (this.drawn && w && h && (w !== this.drawn[0] || h !== this.drawn[1])) this.size();
    if (this.host.offsetParent === null || !this.inView) return;
    if (this.fly) {
      const f = this.fly;
      f.t = Math.min(1, (performance.now() - f.s) / f.d);
      const k = f.t < 0.5 ? 4 * f.t ** 3 : 1 - (-2 * f.t + 2) ** 3 / 2;
      this.cam.position.lerpVectors(f.a, f.b, k);
      this.c.target.lerpVectors(f.ta, f.tb, k);
      if (f.off) this.aside(...f.off[0].map((v, i) => v + (f.off[1][i] - v) * k));
      if (f.t >= 1) this.fly = null;
      this.dirty = true;
    }
    // a fitted map swings to and fro
    if (this.swing && this.c.autoRotate) {
      const off = this.c.getAzimuthalAngle() - this.swing.at;
      if (Math.abs(off) > this.swing.far) this.c.autoRotateSpeed = Math.sign(off) * Math.abs(this.c.autoRotateSpeed);
    }
    this.c.update();
    if (!this.dirty) return;
    this.dirty = false;
    this.r.render(this.scene, this.cam);
    this.place();
  }
  h(x, z) {
    // metres at km coords
    const V = this.V,
      b = this.box;
    let g = this.G.dem,
      fx = x / 0.12,
      fz = z / 0.12;
    if (x > b.x && x < b.z && z > b.y && z < b.w) {
      g = V;
      fx = (x - b.x) / 0.03;
      fz = (z - b.y) / 0.03;
    }
    const q = Math.max(0, Math.min(g.w - 1, Math.floor(fx))),
      j = Math.max(0, Math.min(g.h - 1, Math.floor(fz)));
    return g.e[j * g.w + q];
  }
  P(x, z, up = 0) {
    return new T.Vector3(x - 31, ((this.h(x, z) + up) / 1000) * EX, z - 40.5);
  }
  // Shows the whole park, as large as the free part of the picture allows. The land around the park is left out.
  // room: gives that free part as [left, top, right, bottom] in pixels of the map. az, el: where the camera stands, in
  // degrees; el can also be a function of the room's width and height. sway: how far the map swings to either side; the
  // park stays inside the room at both ends of the swing. fly: go there from where the camera is now
  fit(room, az, el, sway = 0, fly = false) {
    this.fitted = { room, az, el, sway };
    this.U.uOnly.value = 1;
    this.refit(fly);
  }
  // Has the reader left the view of the whole park? Then the ground can lie behind the words of the page, and they get
  // a dark background (.near in page.css).
  leave(yes) {
    this.moved = yes;
    this.host.classList.toggle('near', yes);
  }
  unfit() {
    this.fitted = this.swing = null;
    this.leave(false);
    this.c.maxDistance = 150;
    this.cam.clearViewOffset();
  }
  // the picture stands to the side of the middle by so many pixels
  aside(x, y) {
    const w = this.host.clientWidth,
      h = this.host.clientHeight;
    x || y ? this.cam.setViewOffset(w, h, x, y, w, h) : this.cam.clearViewOffset();
  }
  asideNow() {
    const v = this.cam.view;
    return v?.enabled ? [v.offsetX, v.offsetY] : [0, 0];
  }
  // from the middle of the stage to the middle of the room that the words and the buttons leave free
  free([x0, y0, x1, y1]) {
    this.room = [x0, y0, x1, y1];
    return [this.host.clientWidth / 2 - (x0 + x1) / 2, this.host.clientHeight / 2 - (y0 + y1) / 2];
  }
  refit(fly = false) {
    const { room, az, el, sway } = this.fitted,
      w = this.host.clientWidth,
      h = this.host.clientHeight;
    if (!w || !h) return;
    const free = room(w, h),
      [x0, y0, x1, y1] = free,
      lift = typeof el === 'function' ? el(x1 - x0, y1 - y0) : el,
      rad = Math.PI / 180;
    // the border: its points count meters from the southwest corner, the map counts from the north
    this.rim ||= this.bnd.flatMap(b => {
      const L = [];
      for (let i = 0; i < b.length; i += 4) L.push(this.P(b[i] / 1000, 81 - b[i + 1] / 1000));
      return L;
    });
    const turns = (sway ? [-sway, 0, sway] : [0]).map(s => {
      const a = (az + s) * rad,
        e = lift * rad,
        back = new T.Vector3(Math.cos(e) * Math.sin(a), Math.sin(e), -Math.cos(e) * Math.cos(a)),
        right = new T.Vector3(0, 1, 0).cross(back).normalize();
      return { back, right, up: back.clone().cross(right) };
    });
    const k = h / 2 / Math.tan((this.cam.fov * rad) / 2),
      target = this.P(31, 42),
      v = new T.Vector3();
    let d = 90;
    for (let n = 0; n < 24; n++) {
      let [l, r, b, t] = [1e9, -1e9, 1e9, -1e9];
      for (const { back, right, up } of turns)
        for (const p of this.rim) {
          v.subVectors(p, target);
          const s = k / (d - v.dot(back)),
            x = v.dot(right) * s,
            y = v.dot(up) * s;
          l = Math.min(l, x);
          r = Math.max(r, x);
          b = Math.min(b, y);
          t = Math.max(t, y);
        }
      const m = turns[(turns.length - 1) / 2];
      target.addScaledVector(m.right, (((l + r) / 2) * d) / k).addScaledVector(m.up, (((b + t) / 2) * d) / k);
      d *= Math.max((r - l) / (x1 - x0), (t - b) / (y1 - y0)) ** 0.8;
    }
    const front = turns[(turns.length - 1) / 2].back,
      at = Math.atan2(front.x, front.z);
    // a map that is swinging goes on from where it is
    if (sway && this.swing && !this.moved) {
      const eye = this.cam.position.clone().sub(this.c.target),
        far = sway * rad;
      front.applyAxisAngle(this.cam.up, T.MathUtils.clamp(Math.atan2(eye.x, eye.z) - at, -far, far));
    }
    const eye = target.clone().addScaledVector(front, d),
      off = this.free(free);
    this.c.maxDistance = Math.max(150, d * 1.3);
    this.cam.far = Math.max(400, d + 200);
    if (fly && !this.reduced) this.flyTo(eye, target, [this.asideNow(), off]);
    else {
      this.fly = null;
      this.aside(...off);
      this.c.target.copy(target);
      this.cam.position.copy(eye);
    }
    this.U.uFogD.value = Math.max(60, d * 1.5);
    this.leave(false);
    this.swing = sway ? { at, far: sway * rad } : null;
    this.dirty = true;
  }
  // off: where the picture stands beside the middle, before and after
  flyTo(eye, target, off = null) {
    this.fly = {
      a: this.cam.position.clone(),
      b: eye,
      ta: this.c.target.clone(),
      tb: target,
      off,
      s: performance.now(),
      d: 1700,
    };
  }
  // down: how many pixels below the middle the place stands, where a headline covers the upper part of the map
  view(v, now, down = null) {
    let off = down == null ? null : [this.asideNow(), [0, -down]];
    if (this.fitted) {
      if (v === 'park') return this.refit(true);
      off = [this.asideNow(), this.free(this.fitted.room(this.host.clientWidth, this.host.clientHeight))];
      this.leave(true);
    }
    const W =
      {
        park: [31.5, 42, 97, 180, 50],
        tuol: [45, 40, 40, 205, 40],
        valley: [29.6, 51.2, 15.5, 250, 30],
        valleyW: [28.5, 51.4, 17, 262, 22],
        ice: [36, 40, 78, 205, 42],
        lyell: [56.9, 51.1, 7.6, 352, 34],
        grove: [27.4, 75.4, 15, 200, 42],
        lid: [29.2, 52.3, 17, 228, 33],
        hetch: [18.6, 27.4, 19, 215, 34],
        crest: [47, 35, 47, 235, 38],
        south: [31.5, 55, 70, 180, 46],
        rim: [16, 33, 46, 200, 46],
        high: [40, 41, 62, 190, 40],
      }[v] || v;
    let [x, z, d, az, el] = W;
    d *= stepBack(this.cam.aspect);
    const t = this.P(x, z),
      a = (az * Math.PI) / 180,
      e = (el * Math.PI) / 180,
      p = new T.Vector3(
        t.x + d * Math.cos(e) * Math.sin(a),
        t.y + d * Math.sin(e),
        t.z - d * Math.cos(e) * Math.cos(a),
      );
    this.U.uFogD.value = Math.max(60, d * 1.5);
    if (now || this.reduced) {
      if (off) this.aside(...off[1]);
      this.cam.position.copy(p);
      this.c.target.copy(t);
      this.fly = null;
    } else this.flyTo(p, t, off);
    this.dirty = true;
  }
  set(o = {}) {
    const u = this.U;
    u.tA.value = this.tex[o.a || 'summer'];
    u.tB.value = this.tex[o.b || 'summer'];
    u.uWipe.value = o.wipe ?? -1;
    u.uRelief.value = o.relief ?? 0;
    this.mVal.uniforms.uHi.value = o.a && o.a !== 'summer' ? 0 : 1;
    u.uMaskOn.value = o.mask === false ? 0 : 1;
    this.bands(o.bands || []);
    u.uSnow.value = 0;
    u.uOnly.value = 0;
    this.unfit();
    u.uRiv.value = -1;
    this.turn(false);
    this.ice.visible = !!o.ice;
    this.ly.visible = !!o.lyell;
    this.lidar(false);
    this.clearOv();
    this.points(null);
    this.label(o.labels || []);
    this.dirty = true;
  }
  bands(B) {
    const u = this.U;
    u.uNB.value = B.length;
    B.forEach((b, i) => {
      u.uBR.value[i].set(b[0] / 3.28084, b[1] / 3.28084);
      const c = new T.Color(b[2]);
      c.convertLinearToSRGB();
      u.uBC.value[i].set(c.r, c.g, c.b, (b[3] ?? 0.6) + (b[4] ? 1 : 0));
    });
    this.dirty = true;
  }
  clearOv() {
    this.ov.getContext('2d').clearRect(0, 0, 1550, 2025);
    this.ovt.needsUpdate = true;
    this.dirty = true;
  }
  draw(fn) {
    const x = this.ov.getContext('2d');
    x.clearRect(0, 0, 1550, 2025);
    fn(x);
    this.ovt.needsUpdate = true;
    this.dirty = true;
  }
  // the snow on one day: inches of water at Gin Flat, Tuolumne Meadows and Dana Meadows. river: how full, 0 to 1
  season(inches, river) {
    this.U.uSnow.value = 1;
    this.U.uSwe.value.set(...inches);
    this.U.uRiv.value = river;
    this.dirty = true;
  }
  // rivers as soft bands, so that season() can make them wider and narrower. Each is a flat list x, z, x, z in km
  riverLines(rivers) {
    this.draw(x => {
      x.lineJoin = x.lineCap = 'round';
      x.strokeStyle = 'rgba(120,200,255,.2)';
      for (let w = 17; w > 0; w -= 2) {
        x.lineWidth = w;
        for (const L of rivers) {
          x.beginPath();
          for (let i = 0; i < L.length; i += 2) x.lineTo(L[i] * 25, L[i + 1] * 25);
          x.stroke();
        }
      }
    });
  }
  // turn slowly until somebody touches the map
  turn(on) {
    this.c.autoRotate = on && !this.reduced;
    this.c.autoRotateSpeed = 0.22;
  }
  iceLine(m) {
    this.ice.material.uniforms.uLine.value = m;
    this.dirty = true;
  }
  fog(css, dark) {
    const c = new T.Color(css);
    c.convertLinearToSRGB();
    this.U.uFog.value.copy(c);
    this.scene.background = c;
    this.U.uDark.value = dark ? 1 : 0;
    this.dirty = true;
  }
  points(A) {
    if (this.pts) {
      this.scene.remove(this.pts);
      this.pts.geometry.dispose();
      this.pts = null;
    }
    this.pd = A;
    if (A && A.length) {
      const n = A.length,
        p = new Float32Array(n * 3),
        s = new Float32Array(n),
        c = new Float32Array(n * 3);
      A.forEach((a, i) => {
        const v = a.v || (a.v = this.P(a.x, a.z, 6));
        p.set([v.x, v.y, v.z], i * 3);
        s[i] = a.s || 7;
        const k = new T.Color(a.c);
        k.convertLinearToSRGB();
        c.set([k.r, k.g, k.b], i * 3);
      });
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(p, 3));
      g.setAttribute('size', new T.BufferAttribute(s, 1));
      g.setAttribute('col', new T.BufferAttribute(c, 3));
      this.pts = new T.Points(
        g,
        new T.ShaderMaterial({
          vertexShader: PVS,
          fragmentShader: PFS,
          transparent: true,
          depthWrite: false,
          uniforms: { uPx: { value: this.r.getPixelRatio() } },
        }),
      );
      this.pts.frustumCulled = false;
      this.scene.add(this.pts);
    }
    this.dirty = true;
  }
  // the points on the map have new x and z: put them back on the ground
  move() {
    if (!this.pts) return;
    const p = this.pts.geometry.attributes.position;
    this.pd.forEach((a, i) => {
      const v = (a.v = this.P(a.x, a.z, 6));
      p.setXYZ(i, v.x, v.y, v.z);
    });
    p.needsUpdate = true;
    this.dirty = true;
  }
  scr(v) {
    const q = v.clone().project(this.cam);
    return [((q.x + 1) / 2) * this.host.clientWidth, ((1 - q.y) / 2) * this.host.clientHeight, q.z];
  }
  nearPt(e) {
    if (!this.pd || !this.pd.length) return null;
    const b = this.host.getBoundingClientRect(),
      x = e.clientX - b.left,
      y = e.clientY - b.top;
    let m = 14,
      o = null;
    for (const a of this.pd) {
      const s = this.scr(a.v);
      if (s[2] > 1) continue;
      const d = Math.hypot(s[0] - x, s[1] - y);
      if (d < m) {
        m = d;
        o = a;
      }
    }
    return o;
  }
  pick(e) {
    const b = this.host.getBoundingClientRect(),
      n = new T.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2),
      R = new T.Raycaster();
    R.setFromCamera(n, this.cam);
    const o = R.ray.origin,
      d = R.ray.direction;
    let last = 0;
    for (let t = 1; t < 260; t += 0.06 + t * 0.0008) {
      const x = o.x + d.x * t + 31,
        z = o.z + d.z * t + 40.5,
        y = o.y + d.y * t;
      if (x < 0 || x > 61.8 || z < 0 || z > 80.9) continue;
      if (y < (this.h(x, z) / 1000) * EX) return { x, z };
      last = t;
    }
    return null;
  }
  label(L) {
    this.lab.textContent = '';
    this.labels = L.map(l => {
      const e = document.createElement('span');
      e.textContent = l[0];
      if (l[4]) e.className = l[4];
      this.lab.appendChild(e);
      return { e, v: this.P(l[1], l[2], l[3] ?? 120) };
    });
    this.dirty = true;
  }
  // the boxes of what lies over the map: the headline, the buttons, a graph. Measured four times a second at most
  above() {
    const now = performance.now();
    if (now - this.over.at > 250) {
      const m = this.host.getBoundingClientRect();
      this.over = {
        at: now,
        boxes: [...document.querySelectorAll('#read, #mapbtns, #tblbtn, #inset, .under-map.low')]
          .filter(e => e.offsetWidth)
          .map(e => e.getBoundingClientRect())
          .map(b => [b.left - m.left, b.top - m.top, b.right - m.left, b.bottom - m.top]),
      };
    }
    return this.over.boxes;
  }
  place() {
    const W = this.host.clientWidth,
      H = this.host.clientHeight,
      over = this.above(),
      used = [];
    // names stay clear of the edges, and of everything that lies over the map
    let [left, top, right, foot] = [0, 26, W, H - 30];
    if (this.fitted) {
      const [x0, y0, x1, y1] = this.room;
      foot = Math.min(foot, y1);
      // close to the ground the words and the buttons lie over the map, and names stand only between them
      if (this.moved) [left, top, right] = [x0 - 14, Math.max(top, y0 + 8), x1 + 14];
    }
    for (const l of this.labels) {
      const s = this.scr(l.v);
      const w = l.e.offsetWidth || 90,
        h = l.e.offsetHeight + 2;
      let ok =
        s[2] < 1 &&
        s[0] - w / 2 > left &&
        s[0] + w / 2 < right &&
        s[1] > top &&
        s[1] < foot &&
        !over.some(b => s[0] + w / 2 + 5 > b[0] && s[0] - w / 2 - 5 < b[2] && s[1] > b[1] && s[1] - h < b[3]);
      if (ok)
        for (const u of used)
          if (Math.abs(u[0] - s[0]) < (u[2] + w) / 2 + 4 && Math.abs(u[1] - s[1]) < 24) {
            ok = false;
            break;
          }
      l.e.style.visibility = ok ? 'visible' : 'hidden';
      if (ok) {
        used.push([s[0], s[1], w]);
        l.e.style.transform = `translate(${s[0]}px,${s[1]}px) translate(-50%,-100%)`;
      }
    }
  }
}
