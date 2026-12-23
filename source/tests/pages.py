"""Open every page and every picture and look for trouble.

pages.py K N [WIDTHxHEIGHT] [light|dark] [shots]   part K of N, for running several at once
Reports page errors, anything wider than the screen, broken words such as "undefined", letters below 15 pixels,
empty tables, buttons that lead nowhere, and pictures that are too low.
"""

import asyncio
import sys

from common import OUT, addresses, go, guide

LOOK = r"""address => {
  const bad = [], seen = new Set(), root = document.documentElement;
  if (root.scrollWidth > innerWidth) bad.push('wider than the screen: ' + root.scrollWidth);
  const text = document.body.innerText, m = text.match(/.{0,40}(undefined|NaN|\[object|Infinity|null ).{0,30}/);
  if (m) bad.push('broken words: ' + m[0]);
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const e = walk.currentNode.parentElement;
    if (!walk.currentNode.data.trim() || !e.offsetParent && !(e instanceof SVGElement)) continue;
    const size = parseFloat(getComputedStyle(e).fontSize);
    if (size && size < 14.9 && !e.closest('sup, sub')) {
      const key = e.tagName + '.' + (e.className.baseVal ?? e.className) + ' ' + size;
      if (!seen.has(key)) bad.push('small letters: ' + key + ' “' + walk.currentNode.data.trim().slice(0, 30) + '”');
      seen.add(key);
    }
  }
  const known = new Set(['home', 'about', ...__yg.ALL.map(c => c.id), ...__yg.GR.map(g => g.id)]);
  document.querySelectorAll('[data-go]').forEach(b => {
    const [id, rest] = b.dataset.go.split('.'), page = __yg.ALL.find(c => c.id === id);
    if (!known.has(id)) bad.push('leads nowhere: ' + b.dataset.go);
    else if (page && page.s && /^\d+$/.test(rest || '') && +rest > page.s.length) bad.push('no such picture: ' + b.dataset.go);
  });
  const view = document.querySelector('#view'), page = __yg.ALL.find(c => c.id === address.split('.')[0]);
  const high = Math.max(view.offsetHeight, ...[...view.querySelectorAll('canvas, svg, img, div')].map(e => e.clientHeight));
  if (page && page.s && high < 300) bad.push('low picture: ' + high);
  const stage = document.querySelector('#stage').getBoundingClientRect();
  if (page && page.s)
    document.querySelectorAll('#ctl > *, #note').forEach(e => {
      const r = e.getBoundingClientRect();
      if (r.width && r.right > stage.right + 2) bad.push('sticks out: ' + e.className + ' “' + e.textContent.slice(0, 30) + '”');
    });
  return bad;
}"""
TABLE = r"""async () => {
  const b = document.querySelector('#tblbtn');
  if (!b || b.hidden) return [];
  b.click();
  await nap(20);
  const t = document.querySelector('#tbl'), bad = [];
  if (!t.querySelector('td')) bad.push('empty table');
  const m = t.innerText.match(/.{0,30}(undefined|NaN|\[object|Infinity).{0,20}/);
  if (m) bad.push('table: ' + m[0]);
  b.click();
  return bad;
}"""


async def main():
    part, parts = int(sys.argv[1]), int(sys.argv[2])
    size = sys.argv[3] if len(sys.argv) > 3 else "1366x768"
    theme = sys.argv[4] if len(sys.argv) > 4 else "light"
    shots = "shots" in sys.argv
    async with guide(size, theme) as (page, errors):
        todo = (await addresses(page))[part::parts]
        for address in todo:
            before = len(errors)
            await go(page, address)
            await page.wait_for_timeout(260)
            bad = await page.evaluate(LOOK, address) + await page.evaluate(TABLE) + errors[before:]
            if bad:
                print(address, bad[:6])
            if shots:
                name = f"{size}_{theme}_{address}.jpg"
                await page.screenshot(path=OUT / name, type="jpeg", quality=70)
        print(f"part {part}: {len(todo)} pages and pictures, {len(errors)} errors")


asyncio.run(main())
