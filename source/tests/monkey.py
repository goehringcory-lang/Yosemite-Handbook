"""Press everything: on every page and picture use every button, slider, list and spot of the picture.

monkey.py K N   part K of N. Half of the parts run with motion switched on.
"""

import asyncio
import sys

from common import addresses, go, guide

PRESS = r"""async () => {
  const skip = /^(Print|Full picture|Close full picture|Copy|Forget|Save|Search|Dark|Light|Open|Back:|Next:)/, used = new Map();
  let n = 0;
  const all = q => [...document.querySelectorAll(q)], here = location.hash.split('.')[0];
  const seen = b => b.offsetParent !== null || b instanceof SVGElement;
  const id = b => [b.id, b.getAttribute('class'), b.textContent.trim().slice(0, 24), b.getAttribute('aria-label')].join('|').slice(0, 90);
  for (let round = 0; round < 3 && n < 90; round++) {
    for (const s of all('#ctl input[type=range]'))
      for (const f of [0, 0.33, 0.71, 1]) {
        if (!s.isConnected) break;
        s.value = +s.min + (s.max - s.min) * f;
        s.dispatchEvent(new Event('input', { bubbles: true }));
        n++;
        await nap(12);
      }
    for (const s of all('#ctl select, .filters select, #panel select'))
      for (const k of new Set([0, 1, s.options.length >> 1, s.options.length - 1])) {
        if (!s.isConnected || k >= s.options.length) continue;
        s.selectedIndex = k;
        s.dispatchEvent(new Event('change', { bubbles: true }));
        n++;
        await nap(20);
      }
    for (const b of all('#stage button, #stage [role=button], #below .show button')) {
      const key = id(b), times = used.get(key) || 0;
      if (times > 1 || !b.isConnected || b.disabled || !seen(b) || skip.test(b.textContent.trim())) continue;
      used.set(key, times + 1);
      b.click ? b.click() : b.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      n++;
      await nap(16);
      if (n > 90 || location.hash.split('.')[0] !== here) break;
    }
    if (location.hash.split('.')[0] !== here) __yg.go(here.slice(1));
    for (const c of all('#pane canvas, #map canvas, #chart canvas')) {
      if (!c.offsetParent) continue;
      const r = c.getBoundingClientRect();
      for (const [a, d] of [[0.3, 0.4], [0.62, 0.55], [0.5, 0.8]]) {
        const o = { clientX: r.left + r.width * a, clientY: r.top + r.height * d, bubbles: true, pointerId: 1, button: 0 };
        for (const t of ['pointermove', 'pointerdown', 'pointerup']) c.dispatchEvent(new PointerEvent(t, o));
        c.dispatchEvent(new MouseEvent('click', o));
        n++;
        await nap(10);
      }
    }
  }
  const t = document.querySelector('#tbl');
  if (t) t.hidden = true;
  const m = document.body.innerText.match(/.{0,40}(undefined|NaN|\[object|Infinity).{0,30}/);
  return [n, m && m[0]];
}"""


async def main():
    part, parts = int(sys.argv[1]), int(sys.argv[2])
    async with guide("1300x780", motion="reduce" if part % 2 else "no-preference") as (page, errors):
        # setPointerCapture refuses pointers that a script made up
        await page.evaluate("Element.prototype.setPointerCapture = () => {}; 0")
        todo, total = (await addresses(page))[part::parts], 0
        for address in todo:
            before = len(errors)
            await go(page, address)
            await page.wait_for_timeout(50)
            try:
                n, words = await asyncio.wait_for(page.evaluate(PRESS), 45)
                total += n
                if words:
                    print(address, "broken words:", words)
            except Exception as e:
                print(address, "stopped:", str(e)[:300])
            if len(errors) > before:
                print(address, errors[before : before + 2])
        print(f"part {part}: {len(todo)} pages and pictures, {total} actions, {len(errors)} errors")


asyncio.run(main())
