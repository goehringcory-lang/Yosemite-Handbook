"""Test the page about bridges in the finished page.   bridges.py SIZE light|dark [FOLDER_FOR_SHOTS]

Opens every drawing, building step, bridge on the map, river, and photograph. Looks for pictures that stay empty, missing
links to the original, names that cover each other, and words that do not fit beside the picture. In a window narrower than
1,200 pixels the words may scroll.
"""

import asyncio
import sys

from common import go, guide

SIZE, THEME = sys.argv[1], sys.argv[2]
SHOTS = sys.argv[3] if len(sys.argv) > 3 else None
WIDE = int(SIZE.split("x")[0]) >= 1200

TOOLS = r"""() => {
  const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  window.t = {
    bad: [],
    say(where, what) { this.bad.push(where + ': ' + what); },
    async until(test) { for (let i = 0; i < 200; i++) { if (test()) return true; await nap(20); } return false; },
    button(words) { return all('#ctl button').find(b => b.textContent.startsWith(words)); },
    // how many different colors a canvas shows: a picture that never came is one flat color
    colors(c) {
      const s = document.createElement('canvas'); s.width = s.height = 40;
      const x = s.getContext('2d'); x.drawImage(c, 0, 0, 40, 40);
      const d = x.getImageData(0, 0, 40, 40).data, seen = new Set();
      for (let i = 0; i < d.length; i += 4) seen.add((d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4));
      return seen.size;
    },
    words(where) {
      const b = $('.al-t');
      if (!b.querySelector('h3').textContent || !b.querySelector('p:not(.al-when)').textContent) this.say(where, 'no words');
      if (b.scrollWidth > b.clientWidth + 1) this.say(where, 'words too wide');
      if (b.scrollHeight > b.clientHeight + 90) this.say(where, `${b.scrollHeight - b.clientHeight} pixels of words are hidden`);
    },
    links(where, box) { if (!$(box).querySelector('a[href^="https://"]')) this.say(where, 'no link to a source'); },
    apart(where) {
      const L = all('.labels .tag').filter(e => e.offsetParent && +getComputedStyle(e).opacity > .1).map(e => [e.textContent, e.getBoundingClientRect()]);
      L.forEach(([a, p], i) => L.slice(0, i).forEach(([b, q]) =>
        p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom && this.say(where, `${a} covers ${b}`)));
      return L.length;
    },
  };
  0;
}"""

DRAWINGS = """async () => {
  const names = [...document.querySelectorAll('#ctl .seg button')], slider = document.querySelector('#ctl input[type=range]');
  for (const b of names) {
    b.click();
    await nap(120);
    const cut = v => { slider.value = v; slider.dispatchEvent(new Event('input', { bubbles: true })); return t.colors(document.querySelector('.br-cut canvas')); };
    if (!(await t.until(() => cut(0) > 12))) t.say(b.textContent, 'no photograph');
    if (cut(100) < 8) t.say(b.textContent, 'no drawing');
    t.words(b.textContent);
    t.links(b.textContent, '#note');
  }
  return names.length;
}"""

STEPS = """async () => {
  const slider = document.querySelector('#ctl input[type=range]'), n = +slider.max + 1;
  for (const large of [false, true]) {
    for (let i = 0; i < n; i++) {
      slider.value = i;
      slider.dispatchEvent(new Event('input', { bubbles: true }));
      const where = `step ${i + 1}${large ? ', photograph' : ''}`, im = () => document.querySelector(large ? '.br-large img' : '.br-then img');
      if (!(await t.until(() => im()?.naturalWidth > 300))) t.say(where, 'no photograph');
      else if (!im().alt) t.say(where, 'no description of the photograph');
      const model = () => document.querySelector(large ? '.br-then canvas' : '.br-steps canvas');
      if (!(await t.until(() => t.colors(model()) > 12))) t.say(where, 'no model');
      if (large) t.links(where, '.br-large');
      t.words(where);
    }
    t.button('Photographs').click();
    await nap(60);
  }
  return n;
}"""

MAP = """async () => {
  const tabs = [...document.querySelectorAll('.br-strip button')], card = document.querySelector('.br-card');
  await t.until(() => document.querySelectorAll('.labels .tag').length >= tabs.length);
  await nap(400);
  const seen = t.apart('whole valley');
  if (seen !== tabs.length) t.say('whole valley', `${seen} of ${tabs.length} numbers in sight`);
  for (const b of tabs) {
    b.click();
    await nap(150);
    const im = card.querySelector('img');
    if (card.hidden || !(await t.until(() => im?.naturalWidth > 300))) t.say(b.textContent, 'no photograph');
    if (card.scrollWidth > card.clientWidth + 1) t.say(b.textContent, 'words too wide');
    if (card.scrollHeight > card.clientHeight + 40) t.say(b.textContent, `${card.scrollHeight - card.clientHeight} pixels of the card are hidden`);
    t.links(b.textContent, '#note');
    card.querySelector('.btn').click();
    await nap(60);
    if (!card.hidden) t.say(b.textContent, 'the card stays open');
  }
  return tabs.length;
}"""

RIVERS = """async () => {
  const names = [...document.querySelectorAll('#ctl .seg button')], c = document.querySelector('.br-river canvas'), heads = new Set();
  const look = async where => {
    if (!(await t.until(() => t.colors(c) > 12))) t.say(where, 'no picture');
    t.words(where);
    t.links(where, '#note');
    heads.add(document.querySelector('.al-t h3').textContent);
  };
  for (const b of names) { b.click(); await look(b.textContent); }
  t.button('Take').click(); await look('without the bridge');
  t.button('Put').click(); await look('with the bridge again');
  t.button('Keep').click(); await look('keep or remove');
  if (heads.size !== names.length + 2) t.say('rivers', `${heads.size} different headlines`);
  return names.length;
}"""

ALBUM = """async () => {
  const B = [...document.querySelectorAll('.al-strip button')];
  for (const b of B) {
    b.click();
    await nap(60);
    const where = b.ariaLabel || b.textContent, im = () => document.querySelector('.al-im');
    if (!(await t.until(() => (im() ? im().naturalWidth > 300 : t.colors(document.querySelector('.al-pic canvas') || b.querySelector('canvas')) > 2)))) t.say(where, 'no picture');
    if (im() && !im().alt) t.say(where, 'no description of the photograph');
    t.words(where);
    if (im()) t.links(where, '.al-t');
  }
  return B.length;
}"""


async def main():
    seen = {}
    async with guide(SIZE, THEME) as (page, errors):
        await page.evaluate(TOOLS)
        for n, (name, look) in enumerate(
            (("drawings", DRAWINGS), ("steps", STEPS), ("bridges", MAP), ("rivers", RIVERS), ("photographs", ALBUM)), 1
        ):
            await go(page, f"bridges.{n}")
            await page.wait_for_timeout(900)
            if SHOTS:
                await page.screenshot(path=f"{SHOTS}/bridges{n}_{SIZE}_{THEME}.png")
            seen[name] = await page.evaluate(look)
        bad = await page.evaluate("t.bad")
        if not WIDE:
            bad = [line for line in bad if "words are hidden" not in line]
        print(SIZE, THEME, seen)
        for line in bad + errors:
            print("TROUBLE", line)


asyncio.run(main())
