// A story in pictures: one large picture at a time with its words beside it, and all pictures as a strip below.
// A card is { show, when, t, p, q, by, spots, more, link }:
//   show   what visuals.js can draw: ['hist', key], ['pics', key], ['hero', key], ['map', now, before], ['num', big, words] ... or
//          ['draw', f, label, moving] for a picture of its own: f(x, W, H, seconds)
//   when   the date, t the title, p the words, q and by a quotation, rows a short list of [name, words]
//   spots  places to look at closely: [left %, top %, name, words, zoom]
//   more   [label, address] of a page that says more;  link  [label, url] for the original
import { H } from '../chart.js';
import { LZ, shown as arrived } from '../data.js';
import { calm, clamp } from '../kit.js';
import { A } from '../tool.js';
import { pictureOf, creditOf, visual, miniature, board, thumbKey } from './visuals.js';

const PHOTO = ['hist', 'pics', 'stereo', 'hero'],
  isPhoto = c => PHOTO.includes(c.show[0]),
  // what stands on the strip for a card without a picture: [class, text, ground]
  SIGN = {
    num: v => {
      const text = v.replace(/, .*/, '');
      return text.length < 5 ? ['', text] : text.length < 12 ? ['long', text] : ['', text.split(' ')[0]];
    },
    people: v => ['', v],
    words: () => ['q', '“'],
    sides: (a, b) => ['two', '', `linear-gradient(90deg, ${a[1]} 49%, #213635 49% 51%, ${b[1]} 51%)`],
  };

export function album(cards, { note = '', next = 'Next picture', start = 0 } = {}) {
  let at = -1,
    turn = 0, // counts changes, so that a picture that loads too late is dropped
    shown = null, // a map, chart or drawing that is up now
    close = null, // the spot that is shown large: [left %, top %, name, words, zoom]
    area,
    words,
    strip;
  const small = LZ('thumb'),
    say = H('span', { class: 'al-n', 'aria-live': 'polite' });

  A.pane(host => {
    const v = H('div', { class: 'v al' }, host);
    area = H('div', { class: 'al-pic' }, v);
    strip = H('div', { class: 'al-strip', role: 'group', 'aria-label': 'All pictures' }, v);
    words = H('div', { class: 't al-t' }, host);
    cards.forEach((c, i) => {
      const b = H('button', { type: 'button', 'aria-label': [c.when, c.t].filter(Boolean).join(': ') }, strip),
        key = c.thumb || thumbKey(c);
      if (key && small[key]) H('img', { src: small[key], alt: '', decoding: 'async' }, b);
      else if (c.show[0] === 'draw') {
        const cv = H('canvas', { width: 192, height: 124, 'aria-hidden': 'true' }, b);
        Promise.resolve(c.ready && c.ready()).then(() => c.show[1](cv.getContext('2d'), 192, 124, 99, true));
      } else if (SIGN[c.show[0]]) {
        const [cl, text, ground] = SIGN[c.show[0]](c.show[1], c.show[2]);
        H('i', { class: cl, 'aria-hidden': 'true', style: ground ? `background:${ground}` : '' }, b, text);
      } else miniature(c, H('canvas', { width: 192, height: 124, 'aria-hidden': 'true' }, b));
      if (c.when)
        H(
          'b',
          {},
          b,
          c.tab ||
            c.when.replace(
              /^(January|February|March|April|May|June|July|August|September|October|November|December)( \d+)?,? /,
              '',
            ),
        );
      b.addEventListener('click', () => set(i));
    });
    swipe(area);
  }, 'duo story');
  const back = A.btn('Back', () => set(at - 1)),
    on = A.btn(next, () => set(at + 1), true);
  on.after(say);
  A.note(note);
  A.keys(e => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by || !cards[at + by]) return false;
    e.preventDefault();
    set(at + by);
    return true;
  });
  const watch = new ResizeObserver(place);
  watch.observe(area);
  A.on(() => {
    watch.disconnect();
    turn++;
    shown && shown.stop && shown.stop();
  });

  // ---------- the picture
  // puts a photograph in the middle, as large as it fits, or larger with one spot of it in the middle
  function place() {
    const im = area.querySelector('img.al-im');
    if (!im) return shown && shown.fit && shown.fit(area.clientWidth, area.clientHeight);
    const p = pictureOf(...cards[at].show),
      half = im.dataset.half,
      [pw, ph] = half ? [p.w * 0.478, p.h * 0.955] : [p.w || 900, p.h || 868],
      W = area.clientWidth,
      Hh = area.clientHeight,
      zoom = close ? close[4] || 2.4 : 1,
      f = Math.min((W - 24) / pw, (Hh - 24) / ph, 1.6) * zoom,
      w = pw * f,
      h = ph * f,
      put = (c, room, size) => (size <= room ? (room - size) / 2 : clamp(room / 2 - c * size, room - size, 0));
    im.parentNode.style.cssText = `left:${put(close ? close[0] / 100 : 0.5, W, w)}px;top:${put(close ? close[1] / 100 : 0.5, Hh, h)}px;width:${w}px;height:${h}px`;
  }
  function photograph(c) {
    const p = pictureOf(...c.show),
      half = c.show[1] === 'party',
      frame = H('div', { class: 'al-frame' + (half ? ' half' : '') }, area),
      im = H('img', { class: 'al-im', alt: [p.t || c.t, p.a].filter(Boolean).join('. '), draggable: 'false' }, frame);
    if (half) im.dataset.half = 1;
    im.src = p.u || p.l;
    im.addEventListener('click', e => {
      if (moved) return;
      const b = im.parentNode.getBoundingClientRect();
      look(
        close ? null : [((e.clientX - b.left) / b.width) * 100, ((e.clientY - b.top) / b.height) * 100, '', '', 2.4],
      );
    });
    (c.spots || []).forEach(s => {
      const d = H(
        'button',
        { type: 'button', class: 'mt-dot', 'aria-label': s[2], style: `left:${s[0]}%;top:${s[1]}%` },
        frame,
      );
      d.addEventListener('click', () => look(s));
    });
    place();
    return arrived(im);
  }
  function look(s) {
    close = s;
    area.classList.toggle('close', !!s);
    write();
    place();
  }

  // ---------- the words beside it
  function write() {
    const c = cards[at];
    words.textContent = '';
    if (c.when) H('p', { class: 'al-when' }, words, c.when);
    H('h3', {}, words, c.t);
    if (c.p) H('p', {}, words, c.p);
    if (c.rows) {
      const d = H('dl', { class: 'al-rows' }, words);
      c.rows.forEach(([name, text]) => {
        H('dt', {}, d, name);
        H('dd', {}, d, text);
      });
    }
    if (c.q) {
      const q = H('blockquote', {}, words);
      H('p', {}, q, c.q);
      if (c.by) H('cite', {}, q, c.by);
    }
    if (c.spots) {
      H('h4', {}, words, c.spots.length > 1 ? 'Look closer' : 'Look closely');
      c.spots.forEach(s => {
        const open = close === s,
          b = H('button', { type: 'button', class: 'look' + (open ? ' on' : ''), 'aria-expanded': open }, words);
        H('strong', {}, b, s[2]);
        if (open) H('span', {}, b, s[3]);
        b.addEventListener('click', () => look(open ? null : s));
      });
    }
    if (close) {
      const b = H('button', { type: 'button', class: 'btn' }, words, 'See the whole picture');
      b.addEventListener('click', () => look(null));
    }
    if (c.more) {
      const b = H('button', { type: 'button', class: 'btn' }, words, c.more[0]);
      b.addEventListener('click', () => A.go(c.more[1]));
    }
    if (isPhoto(c)) {
      const s = H('p', { class: 'al-cr' }, words, creditOf(...c.show) + ' '),
        p = pictureOf(...c.show),
        url = p.page || p.l;
      if (/^https/.test(url)) H('a', { href: url, target: '_blank', rel: 'noopener' }, s, 'Original');
    }
    if (c.link)
      H('a', { class: 'al-link', href: c.link[1], target: '_blank', rel: 'noopener' }, H('p', {}, words), c.link[0]);
  }

  async function set(i) {
    if (i < 0 || i >= cards.length || i === at) return;
    at = i;
    close = null;
    const mine = ++turn,
      c = cards[i],
      old = [...area.children];
    area.classList.remove('close');
    write();
    words.scrollTop = 0;
    say.textContent = `${i + 1} of ${cards.length}`;
    back.disabled = !i;
    on.disabled = i === cards.length - 1;
    [...strip.children].forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    const b = strip.children[i];
    strip.scrollTo({
      left: b.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2,
      behavior: calm() || old.length === 0 ? 'auto' : 'smooth',
    });
    let next = null;
    if (isPhoto(c)) await photograph(c);
    else {
      next = c.show[0] === 'draw' ? await drawing(c) : await visual(c.show);
      if (mine !== turn || !area.isConnected) return next.stop && next.stop();
      area.append(next.el);
    }
    if (mine !== turn || !area.isConnected) return;
    shown && shown.stop && shown.stop();
    shown = next;
    old.forEach(e => e.remove());
    place();
    // on a phone the buttons stay in reach while the words are read: come back up to the picture
    const stage = area.closest('#stage');
    if (old.length && stage.getBoundingClientRect().top < 0)
      stage.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
  }
  async function drawing(c) {
    if (c.ready) await c.ready();
    return board(c.show[1], c.show[2], c.show[3]);
  }

  // ---------- a finger can push the pictures along
  let moved = false;
  function swipe(e) {
    let from = null;
    e.addEventListener('pointerdown', ev => {
      from = [ev.clientX, ev.clientY];
      moved = false;
    });
    e.addEventListener('pointerup', ev => {
      if (!from || ev.pointerType === 'mouse' || close) return;
      const dx = ev.clientX - from[0],
        dy = ev.clientY - from[1];
      from = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
        moved = true;
        set(at + (dx < 0 ? 1 : -1));
      }
    });
  }
  set(clamp(start, 0, cards.length - 1));
  return { set };
}
