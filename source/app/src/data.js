const J = k => JSON.parse(document.getElementById('d-' + k).textContent);
// big files are parsed the first time a scene asks for them
const CA = {};
export const LZ = k => CA[k] || (CA[k] = J(k));
const bytes = b => {
  const s = atob(b),
    u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u;
};
const inflate = async u =>
  new Uint8Array(
    await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(),
  );
export const un = async b => inflate(bytes(b));
export const grid = async g => {
  const a = new Int16Array((await un(g.d)).buffer),
    e = new Float32Array(a.length),
    { w, h } = g;
  for (let j = 0; j < h; j++) {
    let v = j ? e[(j - 1) * w] + a[j * w] : a[0];
    e[j * w] = v;
    for (let q = 1; q < w; q++) {
      v += a[j * w + q];
      e[j * w + q] = v;
    }
  }
  return { w, h, e };
};
const bits = (b, n) => {
  const o = new Uint8Array(n);
  for (let i = 0; i < n; i++) o[i] = (b[i >> 3] >> (7 - (i & 7))) & 1;
  return o;
};
// ---------- pictures
// In the one file they are at hand. On the website each one comes over the network, so it can be late or not come at all.
// pause: milliseconds before a lost picture is asked for again. watch: gets every picture that is on its way (picture.js)
export const net = { pause: 1500, watch: coming => coming };
const gone = () =>
  Object.assign(new Error('A picture did not arrive. Check the connection and load the page again.'), { lost: true });
const arrival = i =>
  new Promise((done, lost) => {
    let more = 2;
    i.addEventListener('load', () => done(i));
    i.addEventListener('error', () => {
      if (more--) setTimeout(() => (i.src = i.src), net.pause);
      else lost(gone());
    });
  });
// a picture to draw from
export const img = src => {
  const i = new Image();
  i.src = src;
  return net.watch(arrival(i));
};
// i: an <img> on the page. Settles when it can be shown, and also when it will not come: then its words stand there.
export const shown = i =>
  net
    .watch(arrival(i))
    .then(() => i.decode())
    .catch(() => {});
// Sounds and clouds of laser points are as heavy as pictures, so they come in the same way: "data:…" in the one file, an
// address on the website. Gives the bytes.
export const file = async src => {
  if (src.startsWith('data:')) return bytes(src.slice(src.indexOf(',') + 1));
  const ask = async more => {
    try {
      const r = await fetch(src);
      if (!r.ok) throw new Error(`${r.status} ${src}`);
      return new Uint8Array(await r.arrayBuffer());
    } catch (e) {
      if (!more) throw gone();
      await new Promise(done => setTimeout(done, net.pause));
      return ask(more - 1);
    }
  };
  return net.watch(ask(2));
};
export const unfile = async src => inflate(await file(src));
// Does a slow job once and keeps what it gives. After a failure the next call tries again.
export const once = job => {
  let kept = null;
  return () =>
    (kept ||= job().catch(e => {
      kept = null;
      throw e;
    }));
};
export async function load() {
  const D = {};
  for (const k of [
    'snow',
    'river',
    'climate',
    'air',
    'rockfall',
    'geo',
    'birds',
    'plants',
    'life',
    'fire',
    'people',
    'papers',
    'places',
    'names',
    'notes',
    'lines',
  ])
    D[k] = J(k);
  const g = J('grids'),
    x = J('extra'),
    ly = J('lyell'),
    im = J('img'),
    N = 1550 * 2025;
  D.hyps = x.hyps;
  D.tree = J('tree').d;
  const [dem, val, ice, icem, geo, park, mdw] = await Promise.all([
    grid(g.dem),
    grid(x.v),
    un(g.ice),
    un(g.icem),
    un(g.geo),
    un(g.park),
    un(x.mdw),
  ]);
  val.box = x.v.box;
  D.G = { dem, ice };
  D.V = val;
  D.icem = bits(icem, N);
  D.geog = new Uint16Array(geo.buffer);
  D.parkm = bits(park, N);
  D.mdw = bits(mdw, N);
  D.bnd = g.bnd;
  D.mask = new Uint8Array(N);
  for (let j = 0; j < 2025; j++)
    for (let i = 0; i < 1550; i++) D.mask[(2024 - j) * 1550 + i] = D.parkm[j * 1550 + i] * 255;
  const [summer, dry, wet, valley, lyell] = await Promise.all([im.summer, im.dry, im.wet, x.v.img, ly.img].map(img));
  D.L = await grid(ly);
  D.L.box = ly.box;
  D.im = { summer, dry, wet, valley, lyell };
  return D;
}
