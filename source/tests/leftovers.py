"""Look for pictures that draw over their old words and marks instead of wiping them first.

leftovers.py K N [WIDTHxHEIGHT] [light|dark] [addresses with commas]   part K of N, for running several at once
Uses the sliders, lists and switches of a picture and keeps what its canvas shows. Then the window grows a little and shrinks
again, which empties the canvas and has it drawn anew. Where the two differ, something old was still standing.
"""

import asyncio
import sys

from common import addresses, go, guide

USE = r"""async () => {
  const all = q => [...document.querySelectorAll(q)].filter(e => e.offsetParent),
    tell = (e, what) => e.dispatchEvent(new Event(what, { bubbles: true }));
  for (const b of all('#ctl button'))
    if (b.isConnected && !/^(Play|Pause|Print|Full picture|Start|Listen)/.test(b.textContent.trim())) {
      b.click();
      await nap(40);
    }
  for (const s of all('#ctl select'))
    for (const k of [s.options.length - 1, Math.min(1, s.options.length - 1)]) {
      s.selectedIndex = k;
      tell(s, 'change');
      await nap(40);
    }
  for (const f of [1, 0.1, 0.45, 0.8, 0.62])
    for (const s of all('#ctl input[type=range]')) {
      s.value = +s.min + (s.max - s.min) * f;
      tell(s, 'input');
      await nap(40);
    }
}"""
LOOK = r"""() => [...document.querySelectorAll('#view canvas')].filter(c => c.offsetParent && c.width).map(c => {
  const small = document.createElement('canvas');
  small.width = c.offsetWidth;
  small.height = c.offsetHeight;
  const x = small.getContext('2d');
  x.fillStyle = '#808080';
  x.fillRect(0, 0, small.width, small.height);
  x.drawImage(c, 0, 0, small.width, small.height);
  return x.getImageData(0, 0, small.width, small.height).data;
})"""
KEEP = "() => { window.kept = (" + LOOK + ")(); }"
COMPARE = "() => { const now = (" + LOOK + r""")();
  return Math.max(0, ...now.map((b, k) => {
    const a = window.kept[k];
    if (!a || a.length !== b.length) return 0;
    let n = 0;
    for (let i = 0; i < a.length; i += 4)
      if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 60) n++;
    return n;
  }));
}"""
FEW = 150  # points that may differ: a clock or a cloud that moves on by itself


async def main():
    part, parts = int(sys.argv[1]), int(sys.argv[2])
    size = sys.argv[3] if len(sys.argv) > 3 else "1366x768"
    theme = sys.argv[4] if len(sys.argv) > 4 else "light"
    width, height = map(int, size.split("x"))
    async with guide(size, theme) as (page, errors):
        todo = sys.argv[5].split(",") if len(sys.argv) > 5 else await addresses(page)
        for address in todo[part::parts]:
            before = len(errors)
            await go(page, address)
            await page.wait_for_timeout(250)
            await page.evaluate(USE)
            await page.wait_for_timeout(500)
            await page.evaluate(KEEP)
            await page.set_viewport_size({"width": width, "height": height + 24})
            await page.wait_for_timeout(120)
            await page.set_viewport_size({"width": width, "height": height})
            await page.wait_for_timeout(350)
            old = await page.evaluate(COMPARE)
            if old > FEW:
                print(address, "differs from a clean drawing in", old, "points")
            if len(errors) > before:
                print(address, errors[before])
        print(f"part {part}: {len(todo[part::parts])} pages and pictures, {len(errors)} errors")


asyncio.run(main())
