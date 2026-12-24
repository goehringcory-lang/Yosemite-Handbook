// Films to watch on the page: a small window that plays when it is pressed. The films themselves are in list.js.
// Nothing of a film is stored in the handbook, so they need the internet. The still comes from YouTube too. Without the
// internet the window stays dark, with the title on it.
//
// On the website YouTube plays the film. In the handbook that is opened as a file it does not: YouTube wants to know which
// website asks (error 153), and a file has none. There the window plays the copy on nps.gov, and a film that has none
// opens on YouTube in a new tab.
import { H } from '../chart.js';
import { A, para } from '../tool.js';
import { FILMS, GROUPS, filmsOn, series, youtube, player, still, npsPage, npsFilm } from './list.js';

const website = /^https?:$/.test(location.protocol);
const NONET = 'This film needs an internet connection.';
let stop = null; // closes the film that is playing

function link(p, label, url) {
  return H('a', { href: url, target: '_blank', rel: 'noopener' }, p, label);
}

function screen(parent, f) {
  const box = H('div', { class: 'fm-s' }, parent);
  // the arrow keys belong to the film while it plays, not to the pictures of the page
  box.addEventListener('keydown', e => e.target.matches('video') && e.stopPropagation());
  const away = !website && !npsFilm(f);
  const closed = () => {
    box.textContent = '';
    const b = H(
      away ? 'a' : 'button',
      away ? { href: youtube(f), target: '_blank', rel: 'noopener' } : { type: 'button' },
      box,
    );
    b.setAttribute('aria-label', `${away ? 'Watch on YouTube' : 'Play'}: ${f.t}${f.min ? `, ${f.min} minutes` : ''}`);
    H('span', { class: 'fm-t' }, b, f.t);
    const i = H('img', { alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' }, b);
    i.addEventListener('error', () => i.remove());
    i.src = still(f);
    H('span', { class: 'fm-p' }, b);
    if (f.min) H('span', { class: 'fm-m' }, b, f.min);
    if (!away) b.addEventListener('click', play);
    return b;
  };
  const sorry = () => {
    if (stop === close) stop = null;
    box.textContent = '';
    const p = para(box, NONET + ' ', 'fm-no');
    link(p, 'Try it on YouTube', youtube(f));
  };
  const close = () => closed();
  function play() {
    if (stop) stop();
    stop = null;
    stop = close;
    box.textContent = '';
    if (website) {
      const e = H(
        'iframe',
        {
          title: `${series(f)}: ${f.t}`,
          allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture',
          allowfullscreen: '',
          referrerpolicy: 'strict-origin-when-cross-origin',
        },
        box,
      );
      e.src = player(f);
      e.addEventListener('load', () => e.focus({ preventScroll: true }));
    } else {
      const v = H('video', { controls: '', autoplay: '', playsinline: '', 'aria-label': f.t }, box);
      v.addEventListener('error', sorry);
      v.src = npsFilm(f);
      v.focus({ preventScroll: true });
    }
  }
  closed();
}

export function film(parent, f) {
  const a = H('article', { class: 'fm', id: 'film-' + f.id }, parent);
  screen(a, f);
  const d = H('div', {}, a);
  H('h3', {}, d, f.t);
  para(d, series(f), 'fm-by');
  para(d, f.w);
  const p = para(d, '', 'fsrc');
  link(p, 'Watch on YouTube', youtube(f));
  if (npsPage(f)) {
    p.append('; ');
    link(p, 'nps.gov', npsPage(f));
  }
  if (f.also) {
    p.append('; ');
    link(p, ...f.also);
  }
  if (f.by) p.append(`. Credit: ${f.by}`);
  return a;
}

// the films of one subject page
export function films(p, c) {
  const L = filmsOn(c.id);
  if (!L.length) return;
  const s = H('section', { class: 'films', id: 'films' }, p);
  H('h2', {}, s, L.length > 1 ? 'Watch the films' : 'Watch the film');
  const w = H('div', { class: 'fmg' + (['', ' one', ' two'][L.length] || '') }, s);
  L.forEach(f => film(w, f));
}
export const filmJump = id => {
  const n = filmsOn(id).length;
  return n ? [[n > 1 ? `${n} films` : 'Film', '#films']] : [];
};

// the page with all of them. arg: the film that an address such as films.half-dome asks for
export function filmsPage(p, arg) {
  GROUPS.forEach(([g, name]) => {
    const s = H('section', { class: 'films' }, p);
    H('h2', {}, s, name);
    const w = H('div', { class: 'fmg' }, s);
    FILMS.filter(f => f.g === g).forEach(f => film(w, f));
  });
  const f = arg && document.getElementById('film-' + arg);
  if (f) setTimeout(() => A.show(f));
}
const nn = FILMS.filter(f => !f.other).length;
export const FILMS_TOOL = {
  id: 'films',
  nav: 'Films',
  title: 'Films to watch',
  kind: 'wide',
  wide: filmsPage,
  short: `${nn} short films by the National Park Service, and one about the Firefall.`,
  words: 'video videos film films movie watch youtube yosemite nature notes episode ' + FILMS.map(f => f.t).join(' '),
  tile: b => {
    const s = H('span', { class: 'tn' }, b);
    H('strong', {}, s, nn);
    H('em', {}, s, 'Yosemite Nature Notes films');
  },
  what: 'Yosemite Nature Notes is a series of short films by the National Park Service about the park’s nature, people, and stories. Select a film to play it here. Films need an internet connection.',
  tips: {
    do: 'Watch one film before a walk. Ask each person to name one thing to look for outside, and stop when somebody finds it.',
    tricks: [
      'Most films run less than ten minutes, so one fits at the start of a class or on a rainy afternoon.',
      'Watch a film with a new coworker, then go to the place it shows.',
    ],
    care: 'Some films are more than ten years old. Compare the numbers in them with the facts on the subject page before you repeat them.',
  },
};
