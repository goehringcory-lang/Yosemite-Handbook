"""Use the tools of the guide the way a person would, and check what comes back.

tools.py K N   the six parts are shared between N runs: search, quizzes, lists, builder, kept, keys
"""

import asyncio
import sys

from common import OUT, go, guide

BROKEN = r"/undefined|NaN|\[object|Infinity/"


async def search(page, say):
    """What people type, and the page that should come first or among the first three."""
    wanted = {
        "bear": "bear", "mather": "mather", "hetch hetchy": "hetch", "sierra club": "club", "muir": "muir",
        "1864": "grant", "mariposa battalion": "battalion", "buffalo soldiers": "army", "milky way": "night",
        "north star": "night", "farallon": "making", "el capitan": "rock", "half dome": "rock", "firefall": "firefall",
        "pika": "pika", "moonbow": "", "snow plant": "snowplant", "wapama": "", "tenaya": "", "why is the fall dry": "ask",
        "how tall": "numbers", "rim fire": "fire", "grizzly": "", "acorn": "oak", "lichen": "", "quartz": "", "zzzz": None,
    }  # fmt: skip
    for text, first in wanted.items():
        await page.keyboard.press("/")
        await page.fill("#find input", text)
        found = await page.evaluate(
            "[...document.querySelectorAll('#find .fl button')].map(b => b.querySelector('strong').textContent.slice(0, 44))"
        )
        if first is None:
            if found:
                say("search: found something for", text, found[:2])
            await page.keyboard.press("Escape")
            continue
        if not found:
            say("search: nothing for", text)
            await page.keyboard.press("Escape")
            continue
        opened = []
        for k in range(min(3, len(found))):
            if k:
                await page.keyboard.press("/")
                await page.fill("#find input", text)
            await page.evaluate("k => document.querySelectorAll('#find .fl button')[k].click()", k)
            await page.wait_for_timeout(60)
            opened.append(await page.evaluate("location.hash.slice(1)"))
        # the astronomy pages have ids that begin with 'sky' and answer the sky words as well as the night page does
        sky = first == "night" and any(a.startswith("sky") for a in opened)
        if first and not sky and not any(a.split(".")[0] == first for a in opened):
            say("search:", text, "opened", opened, "and not", first)
    n = await page.evaluate(
        """async () => {
          let n = 0;
          for (const q of ['a', 'ye', 'fire', 'lake', 'star', 'park']) {
            const open = () => { document.querySelector('#findbtn').click(); const i = document.querySelector('#find input');
              i.value = q; i.dispatchEvent(new Event('input')); return document.querySelectorAll('#find .fl button'); };
            const k = open().length;
            document.querySelector('#find').close();
            for (let j = 0; j < k; j++) { open()[j].click(); n++; await nap(2); }
          }
          return n;
        }"""
    )
    print("search: opened", n, "results")


async def quizzes(page, say):
    """Play every quiz to its end and start it again."""
    play = f"""async () => {{
      let n = 0;
      while (n < 40) {{
        const o = [...document.querySelectorAll('.qz-o button:not(:disabled)')];
        if (!o.length) break;
        o[n % o.length].click();
        await nap(4);
        const next = [...document.querySelectorAll('.qz-r .btn.main')].at(-1), text = document.querySelector('.qz').innerText;
        if (!next) return 'no way on after question ' + (n + 1);
        if ({BROKEN}.test(text)) return 'broken words: ' + text.slice(0, 200);
        next.click();
        n++;
        await nap(4);
      }}
      const again = [...document.querySelectorAll('.qz button')].at(-1), end = document.querySelector('.qz').innerText.replace(/\\n+/g, ' | ');
      if (again) again.click();
      await nap(60);
      return [n, end.slice(0, 90), !!document.querySelector('.qz-o')];
    }}"""
    for address, before in [("names.2", ""), ("muir.4", ""), ("minds.1", ""), ("check", "button.main"), ("trivia", "")]:
        await go(page, address)
        if before:
            await page.evaluate("[...document.querySelectorAll('.quizp button')][0].click()")
        await page.wait_for_timeout(100)
        result = await page.evaluate(play)
        print(address, result)
        if isinstance(result, str) or not result[0] or not result[2]:
            say("quiz", address, result)
    bad = await page.evaluate(
        """async () => {
          const bad = [];
          for (const m of [0, 1, 2]) {
            __yg.go('eye');
            document.querySelectorAll('#ctl .seg button')[m].click();
            const n = document.querySelector('#ctl select').options.length;
            for (let g = 0; g < n; g++) {
              const s = document.querySelector('#ctl select');
              s.selectedIndex = g;
              s.dispatchEvent(new Event('change'));
              await nap(5);
              if (!document.querySelectorAll('.qz-o button').length) bad.push([m, g]);
            }
          }
          return bad;
        }"""
    )
    if bad:
        say("picture quiz without questions:", bad)


async def lists(page, say):
    """Every question, correction, species, place name, notebook day and calendar day, one by one."""
    bad = await page.evaluate(
        f"""async () => {{
          const bad = [], broken = {BROKEN}, D = __yg.D;
          const look = (h, q, least = 60) => {{
            const e = document.querySelector(q), t = e ? e.innerText : '';
            if (broken.test(t) || t.length < least) bad.push([h, t.slice(0, 80)]);
          }};
          __yg.go('ask');
          const asks = document.querySelectorAll('#below .rows article').length;
          for (let i = 1; i <= asks; i++) look('ask.' + i, '#ask\\\\.' + i);
          __yg.go('check');
          const checks = document.querySelectorAll('#below .rows article').length;
          for (let i = 1; i <= checks; i++) look('check.' + i, '#check\\\\.' + i);
          for (const h of ['ask.40', 'check.20']) {{ __yg.go(h); if (!document.querySelector('.hit')) bad.push([h, 'not marked']); }}
          for (let i = 0; i < D.names.length; i++) {{ __yg.go('names.1.' + i); await nap(2); look('names.1.' + i, '#stage', 20); }}
          for (let i = 1; i <= D.notes.n.length; i++) {{ __yg.go('day.n' + i); look('day.n' + i, '#stage'); }}
          for (const s of __yg.LZ('sp').sp) {{ __yg.go('now.' + s.id); look('now.' + s.id, '#pane'); }}
          __yg.go('day');
          const s = document.querySelector('#ctl input[type=range]');
          for (let i = +s.min; i <= +s.max; i++) {{ s.value = i; s.dispatchEvent(new Event('input')); look('day ' + i, '#stage'); }}
          return [asks, checks, D.names.length, D.notes.n.length, bad];
        }}"""
    )
    print("lists: questions, corrections, names, notebook days:", bad[:4])
    if bad[4]:
        say("lists:", bad[4][:8])


async def builder(page, say):
    """Every ready-made program in every length and for every kind of group; then one of your own."""
    result = await page.evaluate(
        f"""async () => {{
          const bad = [], broken = {BROKEN};
          __yg.go('build');
          const ids = [...document.querySelector('#panel select').options].map(o => o.value).filter(Boolean);
          for (const id of ids) {{
            __yg.go('build.' + id);
            for (let i = 0; i < document.querySelectorAll('#ctl .seg button').length; i++) {{
              document.querySelectorAll('#ctl .seg button')[i].click();
              if (broken.test(document.querySelector('.progp').innerText)) bad.push([id, i]);
            }}
          }}
          for (const c of __yg.ALL.filter(c => c.tell)) {{
            document.querySelectorAll('#panel button').forEach(b => b.textContent === 'Start with nothing' && b.click());
            __yg.go('build.with.' + c.id);
            const t = document.querySelector('.progp').innerText;
            if (broken.test(t) || !t.includes('Facts to use') || !t.includes(c.nav)) bad.push(['with ' + c.id, t.slice(0, 80)]);
          }}
          __yg.go('build.with.bear');
          __yg.go('build.with.oak');
          const stops = [...document.querySelectorAll('.stl li span')].map(s => s.textContent);
          document.querySelectorAll('.stl li')[2].querySelectorAll('button')[0].click();
          document.querySelectorAll('.stl li')[0].querySelectorAll('button')[2].click();
          const after = [...document.querySelectorAll('.stl li span')].map(s => s.textContent);
          [...document.querySelectorAll('#ctl .btn')].find(b => b.textContent === 'Rehearse it').click();
          let cards = 0;
          while (cards < 60) {{
            const b = document.querySelector('.rh .btn.main');
            if (!b || b.textContent.startsWith('Back')) break;
            if (broken.test(document.querySelector('.rh').innerText)) bad.push(['card', cards]);
            b.click();
            cards++;
            await nap(2);
          }}
          return [ids.length, stops, after, cards, bad];
        }}"""
    )
    print("builder: programs, stops, stops after moving, cards:", result[:4])
    if result[4]:
        say("builder:", result[4][:6])


async def kept(page, say):
    """Keep facts, write a note, find them again after a reload and in the builder, then forget everything."""
    await page.evaluate(
        """() => {
          for (const a of ['bear', 'night', 'hetch']) { __yg.go(a); document.querySelectorAll('#below .keep')[1].click(); }
          __yg.go('kept');
          const t = document.querySelector('.mynote textarea');
          t.value = 'Ask about the smell';
          t.dispatchEvent(new Event('input'));
        }"""
    )
    await page.reload()
    await page.wait_for_function("window.__ready", timeout=90000)
    state = await page.evaluate(
        """() => {
          window.print = () => {};
          __yg.go('kept');
          const n = document.querySelectorAll('.keptl .fact').length, note = document.querySelector('.mynote textarea').value;
          __yg.go('build.with.night');
          const inBuilder = document.querySelector('.progp').innerText.includes('The facts that you kept');
          __yg.go('about');
          const b = [...document.querySelectorAll('button')].find(b => /Forget/.test(b.textContent));
          b.click();
          const left = Object.keys(localStorage);
          __yg.go('kept');
          return [n, note, inBuilder, left, document.querySelectorAll('.keptl .fact').length];
        }"""
    )
    print("kept:", state)
    if state[0] != 3 or state[1] != "Ask about the smell" or not state[2] or state[4]:
        say("kept facts:", state)


async def keys(page, say):
    """Arrow keys, the full picture, Escape, the back button, the theme and the red light."""
    await go(page, "bear")
    await page.keyboard.press("ArrowRight")
    if await page.evaluate("location.hash") != "#bear.2":
        say("keys: right arrow", await page.evaluate("location.hash"))
    await page.click("#bigbtn")
    await page.wait_for_timeout(250)
    if "bigp" not in await page.evaluate("document.body.className"):
        say("keys: no full picture")
    await page.screenshot(path=OUT / "full_picture.jpg", type="jpeg", quality=70)
    # on from the second picture past the last one, however many the bear page has
    pictures = await page.evaluate("__yg.ALL.find(c => c.id === 'bear').s.length")
    for _ in range(pictures - 1):
        await page.keyboard.press("ArrowRight")
    after = await page.evaluate("__yg.ALL[__yg.ALL.findIndex(c => c.id === 'bear') + 1].id")
    if await page.evaluate("location.hash") != "#" + after:
        say("keys: after the last picture", await page.evaluate("location.hash"))
    await page.keyboard.press("Escape")
    await page.wait_for_timeout(200)
    if "bigp" in await page.evaluate("document.body.className"):
        say("keys: Escape did not close the full picture")
    await go(page, "owl")
    await go(page, "fire")
    await page.go_back()
    await page.wait_for_timeout(120)
    if await page.evaluate("location.hash") != "#owl":
        say("keys: back button", await page.evaluate("location.hash"))
    before = await page.evaluate("document.documentElement.dataset.theme")
    await page.click("#theme")
    if await page.evaluate("document.documentElement.dataset.theme") == before:
        say("keys: theme")
    await go(page, "night.2")
    await page.evaluate("[...document.querySelectorAll('#ctl .btn')].find(b => b.textContent === 'Red light').click()")
    await go(page, "bear")
    red = await page.evaluate("document.documentElement.classList.contains('red')")
    await page.screenshot(path=OUT / "red_light.jpg", type="jpeg", quality=70)
    await page.evaluate("[...document.querySelectorAll('button')].find(b => b.closest('.redoff') || b.classList.contains('redoff')).click()")
    if not red or await page.evaluate("document.documentElement.classList.contains('red')"):
        say("red light: on elsewhere", red)


async def main():
    part, parts = int(sys.argv[1]), int(sys.argv[2])
    for test in [search, quizzes, lists, builder, kept, keys][part::parts]:
        async with guide() as (page, errors):
            trouble = []
            await test(page, lambda *words: trouble.append(" ".join(map(str, words))))
            for line in trouble + errors[:4]:
                print("TROUBLE", line)
            print(f"{test.__name__}: {len(trouble)} troubles, {len(errors)} errors")


asyncio.run(main())
