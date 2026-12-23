// The five zones as a ribbon to pull along: a slider for the elevation, in the colors of the zones.
import { H } from '../chart.js';
import { LOW, HIGH, ZONES, zoneAt, feet } from './zones.js';

export function ribbon(host, on) {
  const rib = H('div', { class: 'rib zoned' });
  host.prepend(rib);
  const row = H('div', { class: 'ribs', 'aria-hidden': 'true' }, rib);
  ZONES.forEach(z =>
    H('b', {}, H('i', { style: `flex:${z.to - z.from} 0 0;background:${z.color}`, 'data-c': z.id }, row), z.name),
  );
  const dim = H('u', { 'aria-hidden': 'true' }, rib),
    range = H('input', { type: 'range', min: LOW, max: HIGH, step: 10, 'aria-label': 'Elevation in feet' }, rib);
  range.addEventListener('input', () => on(+range.value));
  return {
    // show a height. Leave the handle alone while the picture is still on its way there
    show(e, moving) {
      const high = Math.round(e / 10) * 10,
        z = zoneAt(e);
      if (!moving) range.value = high;
      range.setAttribute('aria-valuetext', `${feet(high)} feet. ${z.name}`);
      dim.style.left = ((e - LOW) / (HIGH - LOW)) * 100 + '%';
      for (const q of row.children) q.classList.toggle('on', q.dataset.c === z.id);
    },
  };
}
