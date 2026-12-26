// Painting that both prey pictures use: layers, blades of grass, and the light on an animal
import { clamp } from '../kit.js';

export const HALO = 'rgba(6,10,16,.78)';
export const density = () => Math.min(2, devicePixelRatio || 1);
// a picture that is painted once and then laid over the scene. d: pixels of the screen for each pixel of the page
export const layer = (W, H, d, fill) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(W * d));
  c.height = Math.max(1, Math.round(H * d));
  const x = c.getContext('2d');
  x.scale(d, d);
  x.imageSmoothingQuality = 'high';
  fill(x);
  return c;
};
// one leaf from (a, b): h high, w wide, its tip bent to the side
export const leaf = (x, a, b, h, w, bend, foot, top) => {
  const c = x.createLinearGradient(0, b, 0, b - h);
  c.addColorStop(0, foot);
  c.addColorStop(0.8, top);
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(a - w / 2, b);
  x.quadraticCurveTo(a - w / 2 + bend * 0.12, b - h * 0.62, a + bend, b - h);
  x.quadraticCurveTo(a + w / 2 + bend * 0.2, b - h * 0.56, a + w / 2, b);
  x.fill();
};
// an animal in the light of its hour: blue at night, golden when the sun is low. height: of the sun, in degrees
export const shaded = (pic, height) => {
  const night = clamp((3 - height) / 16, 0, 1),
    low = clamp(1 - Math.abs(height - 2) / 9, 0, 1),
    w = pic.naturalWidth,
    h = pic.naturalHeight;
  return layer(w, h, 1, x => {
    x.drawImage(pic, 0, 0);
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = `rgba(10,18,44,${0.5 * night})`;
    x.fillRect(0, 0, w, h);
    x.fillStyle = `rgba(255,150,50,${0.16 * low})`;
    x.fillRect(0, 0, w, h);
  });
};
