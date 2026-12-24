"""Look for words in the pictures that lie on other words, are cut off at the edge, or stand below it.

words.py K N [WIDTHxHEIGHT] [light|dark] [addresses with commas]   part K of N, for running several at once
Every picture is looked at as it opens and again after each use of its buttons, lists and sliders, because its words change.
A browser knows where the words of the page stand, but not those that were drawn on a canvas. So every fillText is noted,
from the last time the canvas was emptied, and compared with the others and with all words of the page above the picture.
"""

import asyncio
import sys

from common import addresses, go, guide

NOTE = r"""() => {
  window.drawn = new Map();
  const pen = CanvasRenderingContext2D.prototype,
    box = (x, a, b, w, h) => {
      const m = x.getTransform(),
        p = [[a, b], [a + w, b], [a, b + h], [a + w, b + h]].map(([u, v]) => [m.a * u + m.c * v + m.e, m.b * u + m.d * v + m.f]);
      return [Math.min, Math.min, Math.max, Math.max].map((f, i) => f(...p.map(q => q[i % 2])));
    },
    // what is wiped or covered afterwards is gone
    wiped = (c, b) => drawn.has(c) && drawn.set(c, drawn.get(c).filter(q => q[1] < b[0] - 1 || q[2] < b[1] - 1 || q[3] > b[2] + 1 || q[4] > b[3] + 1));
  for (const how of ['clearRect', 'fillRect']) {
    const real = pen[how];
    pen[how] = function (...given) {
      if (how === 'clearRect' || (this.globalAlpha > 0.95 && /^#/.test(this.fillStyle))) wiped(this.canvas, box(this, ...given));
      return real.apply(this, given);
    };
  }
  const copy = pen.drawImage;
  pen.drawImage = function (picture, ...at) {
    const [a, b, w, h] = at.length > 4 ? at.slice(4) : at;
    if (this.globalAlpha > 0.95) wiped(this.canvas, box(this, a, b, w ?? picture.width, h ?? picture.height));
    return copy.call(this, picture, ...at);
  };
  for (const side of ['width', 'height']) {
    const real = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, side);
    Object.defineProperty(HTMLCanvasElement.prototype, side, {
      ...real,
      set(v) {
        drawn.set(this, []);
        real.set.call(this, v);
      },
    });
  }
  const write = pen.fillText;
  pen.fillText = function (text, a, b, ...rest) {
    const m = this.measureText(text),
      l = -m.actualBoundingBoxLeft,
      t = -m.actualBoundingBoxAscent;
    if (String(text).trim() && this.globalAlpha > 0.25) {
      if (!drawn.has(this.canvas)) drawn.set(this.canvas, []);
      const place = box(this, a + l, b + t, m.actualBoundingBoxRight - l, m.actualBoundingBoxDescent - t);
      drawn.get(this.canvas).push([String(text), ...place]);
    }
    return write.call(this, text, a, b, ...rest);
  };
  // a story that tells itself step by step does so ten times as fast
  const every = window.setInterval;
  window.setInterval = (f, ms, ...rest) => every(f, ms / 10, ...rest);
}"""
READ = r"""() => {
  const out = [],
    view = document.querySelector('#view'),
    near = (a, b) => Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 3 && Math.min(a[4], b[4]) - Math.max(a[2], b[2]) > 3,
    line = document.createRange(),
    above = [],
    walk = document.createTreeWalker(document.querySelector('#stage'), NodeFilter.SHOW_TEXT);
  // the words of the page itself, line by line, as far as they are to be seen
  for (let n; (n = walk.nextNode()); ) {
    const e = n.parentElement,
      text = n.textContent.trim();
    if (!/[\p{L}\d]/u.test(text) || e.closest('option, .picks, #tbl, #ctl, #leg, #note, [hidden]')) continue;
    if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    let clip = view.getBoundingClientRect(),
      roll = false; // in a box that the reader can move, or cut short with an ellipsis
    for (let p = e; p && p !== view; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (!/auto|scroll|hidden|clip/.test(s.overflowX + s.overflowY)) continue;
      if (s.textOverflow === 'ellipsis' || /auto|scroll/.test(s.overflowX + s.overflowY)) roll = true;
      const r = p.getBoundingClientRect();
      clip = {
        left: Math.max(clip.left, r.left),
        top: Math.max(clip.top, r.top),
        right: Math.min(clip.right, r.right),
        bottom: Math.min(clip.bottom, r.bottom),
      };
    }
    line.selectNodeContents(n);
    for (const r of line.getClientRects()) {
      if (r.width < 3 || r.height < 6) continue;
      const slack = r.height * 0.18,
        a = [text.slice(0, 40), r.left, r.top + slack, r.right, r.bottom - slack, e];
      const inside = [Math.min(a[3], clip.right) - Math.max(a[1], clip.left), Math.min(a[4], clip.bottom) - Math.max(a[2], clip.top)];
      if (view.contains(e)) {
        if (Math.min(...inside) < 3) continue; // not to be seen at all
        const cut = Math.max(clip.left - a[1], a[3] - clip.right, clip.top - a[2], a[4] - clip.bottom);
        if (cut > 2 && !roll) out.push(`cut off by ${Math.round(cut)} points: “${a[0]}”`);
      }
      above.push(a);
    }
  }
  above.forEach((a, i) => {
    for (const b of above.slice(i + 1))
      if (a[5] !== b[5] && !a[5].contains(b[5]) && !b[5].contains(a[5]) && near(a, b)) out.push(`“${a[0]}” on “${b[0]}”`);
  });
  const before = new Map(drawn);
  drawn.clear();
  dispatchEvent(new Event('yg-theme')); // every canvas draws itself anew, so only words that stand there now count
  for (const [c, list] of before) if (!drawn.get(c)?.length) drawn.set(c, list);
  // a sheet of the page that lies over the canvas hides what is drawn there
  const hidden = (a, b, c) => {
    const x = (Math.max(a[1], b[1]) + Math.min(a[3], b[3])) / 2,
      y = (Math.max(a[2], b[2]) + Math.min(a[4], b[4])) / 2;
    for (const e of document.elementsFromPoint(x, y)) {
      if (e === c) return false;
      const paint = getComputedStyle(e).backgroundColor.match(/[\d.]+/g) || [0, 0, 0, 0];
      if (!e.contains(c) && (paint[3] ?? 1) > 0.9) return true;
    }
    return false;
  };
  for (const [c, list] of drawn) {
    if (!c.isConnected || !c.offsetWidth) continue;
    const at = c.getBoundingClientRect(),
      k = at.width / c.width,
      once = new Map(list.map(q => [q[0] + Math.round(q[1]) + '|' + Math.round(q[2]), q])),
      all = [...once.values()].map(q => [q[0], at.left + q[1] * k, at.top + q[2] * k, at.left + q[3] * k, at.top + q[4] * k]);
    all.forEach((a, i) => {
      if (a[3] < at.left + 3 || a[1] > at.right - 3 || a[4] < at.top + 3) return;
      if (a[2] > at.bottom) return void (a[2] < at.bottom + 260 && out.push(`below the edge: “${a[0]}”`));
      const cut = Math.max(at.left - a[1], a[3] - at.right, at.top - a[2], a[4] - at.bottom);
      if (cut > 2) out.push(`cut off by ${Math.round(cut)} points: “${a[0]}”`);
      for (const b of all.slice(i + 1)) if (a[0] !== b[0] && near(a, b)) out.push(`“${a[0]}” on “${b[0]}”`);
      for (const b of above) if (near(a, b) && !hidden(a, b, c)) out.push(`“${a[0]}” drawn under “${b[0]}”`);
    });
  }
  // numbers that went wrong, and one of something with an s
  const head = [...document.querySelectorAll('#read:not([hidden]), #ctl output')].map(e => e.innerText).join(' '),
    wrong = head.match(/NaN|undefined|null|Infinity|(^|[^\d.,½¼¾])1 (inch|foot|step|year|day|hour|minute|mile|acre|pair|bird|bear|fire|flash|visitor|visit)(e?s)\b|\b1 feet\b/);
  if (wrong) out.push(`the headline says “${wrong[0].trim()}”`);
  return [...new Set(out)];
}"""
USE = (
    r"""async () => {
  const look = """
    + READ
    + r""",
    found = {},
    all = q => [...document.querySelectorAll(q)].filter(e => e.offsetParent && !e.disabled),
    tell = (e, what) => e.dispatchEvent(new Event(what, { bubbles: true })),
    see = async (what, ms = 110) => {
      await nap(ms);
      for (const f of look()) found[f] ||= what;
    };
  await see('at the start', 450);
  await see('a little later', 700);
  for (const f of [0, 0.25, 0.5, 0.75, 1])
    for (const s of all('#ctl input[type=range]')) {
      s.value = +s.min + (s.max - s.min) * f;
      tell(s, 'input');
      await see(`slider at ${s.value}`);
    }
  for (const s of all('#ctl select'))
    for (let k = 0, step = Math.max(1, Math.floor(s.options.length / 7)); k < s.options.length; k += step) {
      s.selectedIndex = k;
      tell(s, 'change');
      await see(`list at “${s.options[k].text}”`);
    }
  for (const b of all('#ctl button'))
    if (b.isConnected && !/^(Play|Pause|Print|Full picture|Listen|Next|Back|Earlier|Later)/.test(b.textContent.trim())) {
      const name = b.textContent.trim();
      b.click();
      await see(`“${name}”`, 260);
    }
  for (let k = 0; k < 20; k++) {
    const next = all('#stage button').find(b => /^(Next|Climb higher)/.test(b.textContent.trim()));
    if (!next) break;
    next.click();
    await see(`Next, ${k + 1}`, 160);
  }
  return Object.entries(found);
}"""
)


async def main():
    part, parts = int(sys.argv[1]), int(sys.argv[2])
    size = sys.argv[3] if len(sys.argv) > 3 else "1366x768"
    theme = sys.argv[4] if len(sys.argv) > 4 else "light"
    async with guide(size, theme) as (page, errors):
        await page.evaluate(NOTE)
        todo = sys.argv[5].split(",") if len(sys.argv) > 5 else await addresses(page)
        for address in todo[part::parts]:
            await page.evaluate("drawn.clear()")
            await go(page, address)
            for found, when in (await page.evaluate(USE))[:9]:
                print(f"{address} [{when[:40]}] {found[:170]}", flush=True)
        print(f"part {part}: {len(todo[part::parts])} pages and pictures, {len(errors)} errors", errors[:2])


asyncio.run(main())
