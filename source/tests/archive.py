"""Test the photo archive in the finished page.   archive.py SIZE light|dark [FOLDER_FOR_SHOTS]

Opens every album, selects each small picture, and looks for words cut off, wrong counts and pictures that do not load. Then
the archive page: subjects, search, the large view with its keys, and addresses.
"""

import asyncio
import sys

from common import go, guide

SIZE, THEME = sys.argv[1], sys.argv[2]
SHOTS = sys.argv[3] if len(sys.argv) > 3 else None
PAGES = "first grant army rangers mather roads oldvillage people hetch pictures".split()


async def main():
    bad, seen = [], 0
    async with guide(SIZE, THEME) as (p, errors):

        async def shot(name):
            if SHOTS:
                await p.screenshot(path=f"{SHOTS}/{name}_{SIZE}_{THEME}.png")

        for page in PAGES:
            n = await p.evaluate("id => __yg.ALL.find(c => c.id === id).s.length", page)
            await go(p, f"{page}.{n}")
            await p.wait_for_selector(".al-strip button")
            await p.wait_for_timeout(300)
            await shot(page)
            got = await p.evaluate("""async () => {
                  const bad = [], B = [...document.querySelectorAll('.al-strip button')];
                  for (const b of B) {
                    b.click();
                    for (let i = 0; i < 40 && !(document.querySelectorAll('.al-im').length === 1 && document.querySelector('.al-im').naturalWidth); i++) await nap(15);
                    const im = document.querySelector('.al-im'), a = document.querySelector('.al-pic').getBoundingClientRect(), r = im.getBoundingClientRect();
                    if (!im.naturalWidth || r.width < 90) bad.push('no picture: ' + b.ariaLabel);
                    if (r.left < a.left - 1 || r.right > a.right + 1 || r.top < a.top - 1 || r.bottom > a.bottom + 1) bad.push('picture cut: ' + b.ariaLabel);
                    const t = document.querySelector('.al-t');
                    if (t.scrollWidth > t.clientWidth + 1) bad.push('words too wide: ' + b.ariaLabel);
                    if (!t.querySelector('a[href^="https://"]')) bad.push('no link: ' + b.ariaLabel);
                    const y = b.querySelector('b');
                    if (y && y.scrollWidth > y.clientWidth + 1) bad.push('date cut: ' + b.ariaLabel);
                  }
                  return [B.length, bad];
                }""")
            seen += got[0]
            bad += got[1]
        await go(p, "archive")
        await p.wait_for_timeout(500)
        await shot("archive")
        first = await p.locator(".arc-b").count()
        total = 0
        for i in range(1, await p.locator(".sp-chips button").count()):
            await p.locator(".sp-chips button").nth(i).click()
            total += await p.locator(".arc-b").count()
        await p.locator(".sp-chips button").first.click()
        await p.fill(".sp-bar input", "roosevelt")
        hits = await p.locator(".arc-b").count()
        await p.fill(".sp-bar input", "zzz")
        await shot("nothing")
        await p.fill(".sp-bar input", "")
        await p.locator(".arc-b").first.click()
        views = await p.evaluate("""async () => {
              const bad = [], v = document.querySelector('.arc-v'), next = [...v.querySelectorAll('.arc-bar button')][1], keys = new Set();
              for (;;) {
                const im = v.querySelector('img'), t = v.querySelector('.arc-t');
                for (let i = 0; i < 60 && !im.naturalWidth; i++) await nap(10);
                if (!im.naturalWidth) bad.push('no picture: ' + location.hash);
                if (t.scrollWidth > t.clientWidth + 1) bad.push('words too wide: ' + location.hash);
                keys.add(location.hash);
                if (next.disabled) break;
                next.click();
              }
              return [keys.size, bad];
            }""")
        bad += views[1]
        await p.keyboard.press("ArrowLeft")
        left = await p.locator(".arc-bar span").inner_text()
        await p.keyboard.press("Escape")
        await p.wait_for_timeout(200)
        shut = await p.evaluate("!document.querySelector('.arc-v').open && location.hash")
        await go(p, "archive.rl02432")
        await p.wait_for_timeout(400)
        await shot("large")
        opened = await p.evaluate(
            "document.querySelector('.arc-v').open && document.querySelector('.arc-v h3').innerText"
        )
        await p.locator(".arc-w .btn").click()
        moved = await p.evaluate("location.hash + ' ' + !!document.querySelector('.arc-v')")
        print(
            SIZE,
            THEME,
            dict(
                albums=seen,
                first=first,
                by_subject=total,
                roosevelt=hits,
                large=views[0],
                left=left,
                shut=shut,
                opened=opened,
                moved=moved,
            ),
        )
        for line in bad + errors:
            print("TROUBLE", line)


asyncio.run(main())
