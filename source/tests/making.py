"""Test the film "How Yosemite formed" in the finished page.   making.py SIZE light|dark [FOLDER_FOR_SHOTS]

Plays the film, stops at every second one, and looks for a film that stays behind, a headline or words of another chapter,
names that cover each other or the controls, and words that do not fit. Then it presses every button and key, pulls the
picture sideways, leaves the page while the film runs, and opens it once in a browser that cannot show the film.
"""

import asyncio
import sys

from common import go, guide

SIZE, THEME = sys.argv[1], sys.argv[2]
SHOTS = sys.argv[3] if len(sys.argv) > 3 else None
WIDE = int(SIZE.split("x")[0]) > 900

TOOLS = r"""() => {
  const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  window.t = {
    bad: [],
    say(where, what) { this.bad.push(where + ': ' + what); },
    async until(test) { for (let i = 0; i < 400; i++) { if (test()) return true; await nap(20); } return false; },
    button(words) { return all('#ctl button').find(b => b.textContent.startsWith(words)); },
    film: () => $('.vf video'),
    clock: () => +$('.rib input').value / 10,
    pull(s) { const r = $('.rib input'); r.value = s * 10; r.dispatchEvent(new Event('input', { bubbles: true })); },
    there(s) { return this.until(() => !this.film().seeking && Math.abs(this.film().currentTime - s) < 0.1); },
    chapter() { const on = all('.ribs .on'); return on.length === 1 ? on[0].textContent : `${on.length} chapters`; },
    box: e => e.getBoundingClientRect(),
    meet: (p, q) => p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1,
  };
  0;
}"""

SECONDS = """async wide => {
  const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)], seen = new Set(), names = new Set(), end = +$('.rib input').max / 10;
  for (let s = 0; s <= end; s += 1.5) {
    t.pull(s);
    const where = `second ${s}`;
    if (!(await t.there(Math.min(s, end - 0.02)))) { t.say(where, `the film stands at ${t.film().currentTime}`); continue; }
    await nap(240);
    seen.add(t.chapter());
    const head = t.box($('#read')), words = all('.vfwords > .on'), rib = t.box($('.rib')), table = t.box($('#tblbtn')), film = t.box($('.vfbox'));
    if (words.length !== 1 || words[0].textContent.length < 80) t.say(where, `${words.length} texts`);
    else if (wide && t.box(words[0]).top < head.bottom + 4) t.say(where, 'the words touch the headline');
    if ($('#read').scrollWidth > $('#read').clientWidth + 1) t.say(where, 'the headline is too wide');
    const L = all('.vfname').filter(e => !e.hidden && +getComputedStyle(e).opacity > 0.1).map(e => [e.textContent, t.box(e.firstChild)]);
    L.forEach(([a, p], i) => {
      names.add(a);
      L.slice(0, i).forEach(([b, q]) => t.meet(p, q) && t.say(where, `${a} covers ${b}`));
      if (p.left < film.left - 1 || p.right > film.right + 1 || p.top < film.top - 1 || p.bottom > film.bottom + 1) t.say(where, `${a} is cut off`);
      [['headline', head], ['timeline', rib], ['button', table]].forEach(([b, q]) => t.meet(p, q) && t.say(where, `${a} lies on the ${b}`));
    });
  }
  return [seen.size, names.size, all('.vfname').map(e => e.textContent).filter(q => !names.has(q))];
}"""

PRESS = """async () => {
  const $ = s => document.querySelector(s), v = t.film();
  t.pull(0);
  await t.there(0);
  for (let i = 1; i < 10; i++) { t.button('Next').click(); await nap(60); }
  if (t.chapter() !== 'Today') t.say('Next', `nine times leads to ${t.chapter()}`);
  for (let i = 0; i < 12; i++) { t.button('Back').click(); await nap(60); }
  if (t.chapter() !== 'Ancient sea') t.say('Back', `leads to ${t.chapter()}`);
  await t.there(t.clock());
  t.button('Play').click();
  if (!(await t.until(() => v.currentTime > 1.2 && t.clock() > 1))) t.say('Play', `the film stands at ${v.currentTime}, the timeline at ${t.clock()}`);
  if (!t.button('Pause')) t.say('Play', 'the button does not say Pause');
  t.button('Pause')?.click();
  t.pull(128);
  await t.there(128);
  t.button('Play').click();
  if (!(await t.until(() => t.button('Play') && v.currentTime > 128.8))) t.say('the end', `the film stands at ${v.currentTime}`);
  t.button('Play').click();
  if (!(await t.until(() => t.button('Pause') && v.currentTime > 0.3 && v.currentTime < 5))) t.say('the end', 'Play does not start from the beginning');
  t.button('Pause').click();
  $('#tblbtn').click();
  const rows = document.querySelectorAll('#tbl tbody tr').length;
  if (rows !== 10) t.say('table', `${rows} rows`);
  $('#tblbtn').click();
}"""


async def main():
    async with guide(SIZE, THEME, touch=not WIDE) as (page, errors):
        await page.evaluate(TOOLS)
        shot = lambda name: page.screenshot(path=f"{SHOTS}/making_{SIZE}_{THEME}_{name}.png") if SHOTS else asyncio.sleep(0)
        bad = lambda: page.evaluate("t.bad.splice(0)")
        await go(page, "making.1")
        await page.wait_for_function("document.querySelector('.vf video')?.readyState >= 2", timeout=20000)
        await page.wait_for_timeout(500)
        await shot("opening")
        await page.click(".filmplay")
        await page.wait_for_function("document.querySelector('.vf video').currentTime > 1.5", timeout=20000)
        await shot("playing")
        chapters, names, never = await page.evaluate(SECONDS, WIDE)
        found = await bad()
        if chapters != 10:
            found.append(f"{chapters} chapters instead of 10")
        print(f"{SIZE} {THEME}: {chapters} chapters, {names} names seen, never seen: {', '.join(never) or 'none'}")
        await page.evaluate(PRESS)
        found += await bad()

        # the space bar
        await page.evaluate("document.activeElement.blur(); t.pull(30); t.there(30)")
        for wish in ("start", "stop"):
            await page.keyboard.press("Space")
            await page.wait_for_timeout(500)
            if await page.evaluate("t.film().paused") != (wish == "stop"):
                found.append(f"the space bar does not {wish} the film")

        # press the picture, then pull it sideways
        box = await page.evaluate("(() => { const b = t.box(document.querySelector('.vfbox')); return [b.left + b.width / 2, b.top + b.height / 2]; })()")
        await page.evaluate("t.pull(50); t.there(50)")
        await page.mouse.click(*box)
        if not await page.evaluate("t.until(() => !t.film().paused && t.film().currentTime > 50.3)"):
            found.append("pressing the picture does not start the film")
        await page.mouse.click(*box)
        await page.wait_for_timeout(200)
        if not await page.evaluate("t.film().paused"):
            found.append("pressing the picture does not stop the film")
        before = await page.evaluate("t.clock()")
        await page.mouse.move(*box)
        await page.mouse.down()
        for i in range(8):
            await page.mouse.move(box[0] + 12 * (i + 1), box[1])
        await page.mouse.up()
        after = await page.evaluate("t.clock()")
        if after <= before + 1:
            found.append(f"pulling the picture sideways moves the film from {before} to {after}")

        # leave while the film runs, and come back
        await page.evaluate("t.button('Play').click()")
        await page.wait_for_timeout(400)
        await go(page, "making.2")
        await page.wait_for_timeout(400)
        await go(page, "making.1")
        await page.wait_for_function("document.querySelector('.vf video')?.readyState >= 2", timeout=20000)

        # a browser that cannot show the film still tells the story
        await go(page, "home")
        await page.evaluate("HTMLMediaElement.prototype.canPlayType = () => ''; 0")
        await go(page, "making.1")
        await page.wait_for_timeout(600)
        await page.evaluate("t.pull(20)")
        text = await page.evaluate("[document.querySelector('.filmhint')?.textContent, t.chapter(), !!document.querySelector('.filmplay')]")
        if not (text[0] or "").startswith("The film cannot") or text[1] != "Sinking plate" or text[2]:
            found.append(f"without the film the page says {text}")
        await shot("without")
        print(*found, *errors, sep="\n") if found or errors else print("no troubles")


asyncio.run(main())
