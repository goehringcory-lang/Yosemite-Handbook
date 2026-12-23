// Daily records of the Valley and the river, unpacked once: one row for each year, 366 days in each
import { LZ, un, once } from '../data.js';

export const NONE = -128, // no temperature
  DRY = 65535; // no river reading
export const daily = once(async () => {
  const d = LZ('day'),
    [low, high, flow] = await Promise.all([un(d.tn), un(d.tx), un(d.q)]);
  return {
    y0: d.y0,
    ny: d.ny,
    low: new Int8Array(low.buffer),
    high: new Int8Array(high.buffer),
    flow: new Uint16Array(flow.buffer),
  };
});
const at = i => new Date(Date.UTC(2024, 0, 1 + i));
export const dayName = i => at(i).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
export const monthStarts = Array.from({ length: 12 }, (_, m) => (Date.UTC(2024, m, 1) - Date.UTC(2024, 0, 1)) / 864e5);
