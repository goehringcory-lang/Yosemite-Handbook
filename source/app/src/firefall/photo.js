// The first picture of the Firefall page: the one photograph of it that the handbook shows. See history/visuals.js.
import { H } from '../chart.js';
import { A } from '../tool.js';
import { firefallPhoto } from '../history/visuals.js';

export function photograph() {
  A.pane(h => {
    const v = H('div', { class: 'v ff-pic' }, h),
      t = H('div', { class: 't' }, h),
      p = firefallPhoto();
    v.append(p.el);
    H('h3', {}, t, 'Let the fire fall!');
    H('p', {}, t, 'The show began with a shout from Camp Curry, 3,200 feet below the cliff.');
    H('p', {}, t, '“Hello Glacier Point, is the fire ready?” “The fire is ready.” “Let the fire fall!”');
    H('p', {}, t, 'Then a person with a long rake pushed the coals over the edge. Done well, it gave one unbroken stream of light.');
    const size = () => p.fit(v.clientWidth - 32, v.clientHeight - 28),
      ro = new ResizeObserver(size);
    ro.observe(v);
    size();
    A.on(() => ro.disconnect());
  }, 'duo');
}
