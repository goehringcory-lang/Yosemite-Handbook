// Red light for the whole guide, to read it outdoors without losing the night vision of a group.
import { H } from '../chart.js';

const root = document.documentElement;
let button = null,
  before = ''; // the theme to go back to

export const redIsOn = () => !!button;
export function redLight(on) {
  if (on === redIsOn()) return;
  root.classList.toggle('red', on);
  if (on) {
    before = root.dataset.theme;
    root.dataset.theme = 'dark';
    button = H('button', { type: 'button', class: 'redoff' }, document.body, 'Red light is on. Turn it off');
    button.addEventListener('click', () => redLight(false));
  } else {
    root.dataset.theme = before;
    button.remove();
    button = null;
  }
  dispatchEvent(new Event('yg-theme'));
  dispatchEvent(new CustomEvent('yg-red', { detail: on }));
}
