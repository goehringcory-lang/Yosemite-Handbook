// A flat picture that the graphics chip draws, point by point. It needs WebGL 2 and gives null without it.
import { H } from '../chart.js';
import { A } from '../tool.js';

const VS = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

export function glass(host, code, tables = {}) {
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
  const pr = gl.createProgram();
  for (const [t, s] of [
    [gl.VERTEX_SHADER, VS],
    [gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;precision highp sampler2D;\n' + code],
  ]) {
    const h = gl.createShader(t);
    gl.shaderSource(h, s);
    gl.compileShader(h);
    if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) return no(gl.getShaderInfoLog(h));
    gl.attachShader(pr, h);
  }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return no(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const where = {},
    place = n => (where[n] ??= gl.getUniformLocation(pr, n)),
    unit = {};
  // a table is a row of numbers, or a picture
  const table = (name, data, w = data.length, h = 1) => {
    let u = unit[name];
    if (!u) {
      u = unit[name] = { i: Object.keys(unit).length, t: gl.createTexture() };
      gl.uniform1i(place(name), u.i);
    }
    gl.activeTexture(gl.TEXTURE0 + u.i);
    gl.bindTexture(gl.TEXTURE_2D, u.t);
    const smooth = !(data instanceof Float32Array);
    for (const [k, v] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, smooth ? gl.LINEAR : gl.NEAREST],
      [gl.TEXTURE_MAG_FILTER, smooth ? gl.LINEAR : gl.NEAREST],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    if (smooth) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, data);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, w, h, 0, gl.RED, gl.FLOAT, data);
  };
  for (const [k, v] of Object.entries(tables)) table(k, v);
  A.on(() => gl.getExtension('WEBGL_lose_context')?.loseContext());
  return {
    cv,
    table,
    // draws the picture W by H points; the numbers go to the uniforms of the same name
    draw(W, H, u, fine = 2) {
      const d = Math.min(fine, devicePixelRatio || 1),
        w = Math.round(W * d),
        h = Math.round(H * d);
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform3f(place('uSize'), W, H, d);
      for (const [k, v] of Object.entries(u)) {
        const l = place(k);
        if (typeof v === 'number') gl.uniform1f(l, v);
        else gl[`uniform${v.length}f`](l, ...v);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
