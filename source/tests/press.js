// Use every slider, list, button and spot of the picture that is open. monkey.py and other_browsers.py run this in the page.
// Gives back how many things it did, and the first words that look broken: on the page, drawn in a picture, or a number that
// is none on its way to the graphics card. The file is one function, with no semicolon after it.
async () => {
  const MOST = 90, // actions for each picture
    skip = /^(Print|Full picture|Close full picture|Copy|Forget|Save|Search|Dark|Light|Open|Previous:|Next:)/,
    broken = /.{0,40}(undefined|NaN|\[object|Infinity).{0,30}/,
    home = location.hash.slice(1),
    used = new Map();
  let n = 0,
    wrong = null;
  const all = q => [...document.querySelectorAll(q)],
    seen = b => b.offsetParent !== null || b instanceof SVGElement,
    name = b =>
      [b.id, b.getAttribute('class'), b.textContent.trim().slice(0, 24), b.getAttribute('aria-label')].join('|');

  const watch = (kind, how, find) => {
    const real = kind.prototype[how];
    if (real.watched) return;
    kind.prototype[how] = function (...given) {
      const found = find(given);
      if (found) window.drawnWrong ??= found;
      return real.apply(this, given);
    };
    kind.prototype[how].watched = true;
  };
  for (const how of ['fillText', 'strokeText'])
    watch(CanvasRenderingContext2D, how, ([words]) => broken.test(words) && `drawn: ${words}`);
  for (const kind of [window.WebGLRenderingContext, window.WebGL2RenderingContext].filter(Boolean))
    for (const how of ['uniform1f', 'uniform2f', 'uniform3f', 'uniform4f'])
      watch(kind, how, given => given.slice(1).some(Number.isNaN) && `${how} got no number`);

  // Look after each action, because the next one may hide what went wrong. Then come back, if a link led to another page.
  const did = async (what, wait) => {
    n++;
    await nap(wait);
    const words = all('#read, #ctl, #pane, #note, #below').map(e => e.innerText);
    if (!wrong && (window.drawnWrong || broken.test(words.join(' '))))
      wrong = `${window.drawnWrong || words.join(' ').match(broken)[0]} (after ${what})`;
    if (location.hash.slice(1) !== home) {
      __yg.go(home);
      await nap(60);
    }
  };
  const press = async (where, times) => {
    // the buttons are looked up again each time: one of them may have changed the others
    const next = () =>
      all(where).find(b => !b.disabled && seen(b) && !skip.test(b.textContent.trim()) && !(used.get(name(b)) >= times));
    for (let b; n < MOST && (b = next()); ) {
      const it = name(b);
      used.set(it, (used.get(it) || 0) + 1);
      b.click ? b.click() : b.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await did(it, 16);
    }
  };

  window.drawnWrong = undefined;
  await nap(250); // some pictures unpack their data first
  for (let round = 0; round < 3 && n < MOST; round++) {
    for (const s of all('#ctl input[type=range]'))
      for (const f of [0, 0.33, 0.71, 1]) {
        if (!s.isConnected) break;
        s.value = +s.min + (s.max - s.min) * f;
        s.dispatchEvent(new Event('input', { bubbles: true }));
        await did(`the slider at ${s.value}`, 12);
      }
    for (const s of all('#ctl select, .filters select, #panel select'))
      for (const k of new Set([0, 1, s.options.length >> 1, s.options.length - 1])) {
        if (!s.isConnected || k >= s.options.length) continue;
        s.selectedIndex = k;
        s.dispatchEvent(new Event('change', { bubbles: true }));
        await did(`choice ${k} of the list`, 20);
      }
    await press('#ctl button', Math.min(2, round + 1));
    await press('#view button, #view [role=button], #below .show button', Math.min(2, round + 1));
    for (const c of all('#pane canvas, #map canvas, #chart canvas'))
      for (const [a, d] of [
        [0.3, 0.4],
        [0.62, 0.55],
        [0.5, 0.8],
      ]) {
        if (!c.isConnected || !c.offsetParent) break;
        const r = c.getBoundingClientRect(),
          o = { clientX: r.left + r.width * a, clientY: r.top + r.height * d, bubbles: true, pointerId: 1, button: 0 };
        for (const t of ['pointermove', 'pointerdown', 'pointerup']) c.dispatchEvent(new PointerEvent(t, o));
        c.dispatchEvent(new MouseEvent('click', o));
        await did('a tap in the picture', 10);
      }
  }
  const t = document.querySelector('#tbl');
  if (t) t.hidden = true;
  return [n, wrong || document.body.innerText.match(broken)?.[0] || null];
}
