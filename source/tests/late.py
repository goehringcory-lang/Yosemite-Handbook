"""The handbook as a website, on a slow connection and on a broken one.

late.py K N slow [WHICH]     everything is late. Leave each picture at once, and look whether any of it lands on the next
                             page. Then come back to it twice in a hurry: its controls must be there once, not twice.
late.py K N fresh [WHICH]    the same, with the handbook opened again for each one, so that nothing is kept from the one before
late.py K N press [WHICH]    press each button below a picture, and leave
late.py K N broken [WHICH]   no picture comes any more. Every page must still open without an error.

Part K of N, for running several at once. WHICH is a pattern for the pages to test, for example ^timeline.
The website is this same page with every picture in a file of its own. The test serves it like that, from memory.
"""

import asyncio
import os
import re
import sys
from base64 import b64decode

from common import NO_3D, PAGE, addresses, go
from playwright.async_api import async_playwright

SITE = "http://handbook.test/"
NEXT = "snow"  # the page that the reader goes to. It waits for nothing.
STATE = """() => Object.fromEntries([
  ['address', location.hash],
  ...['read', 'note', 'ctl', 'leg', 'tblbtn', 'pane', 'chart', 'map', 'inset', 'wipe', 'wait'].map(id => {
    const e = document.getElementById(id);
    if (!e || e.hidden) return [id, ''];
    return [id, id === 'chart' || id === 'map' ? 'open' : `${e.className} ${e.children.length} ${e.textContent}`];
  })])"""
COUNT = "() => ['ctl', 'leg', 'pane'].map(id => document.getElementById(id).querySelectorAll('*').length)"
BUTTONS = """() => [...document.querySelectorAll('#ctl button')].filter(b => b.offsetParent && !b.disabled)"""
# window.slow: how many milliseconds later everything is unpacked. window.busy: how much is being unpacked now
SLOW_UNPACKING = """{
  const real = Response.prototype.arrayBuffer;
  window.busy = 0;
  Response.prototype.arrayBuffer = async function () {
    window.busy++;
    const bytes = await real.call(this);
    if (window.slow) await new Promise(done => setTimeout(done, window.slow));
    window.busy--;
    return bytes;
  };
}"""


def website():
    """The page with an address in place of every picture, sound and cloud of points, and these by address."""
    pictures = {}

    def out(found):
        address = f"p/{len(pictures)}"
        pictures[address] = (found[1], found[2])
        return address

    kinds = r"data:(image/[a-z]+|audio/mpeg|application/octet-stream);base64,([A-Za-z0-9+/=]+)"
    page = re.sub(kinds, out, PAGE.read_text(encoding="utf-8"))
    return page, pictures


async def main():
    part, parts, mode = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
    which = sys.argv[4] if len(sys.argv) > 4 else ""
    html, pictures = website()
    now = {"ready": False, "coming": 0}
    errors = []

    async def serve(route):
        address = route.request.url.removeprefix(SITE)
        if not address:
            return await route.fulfill(body=html, content_type="text/html; charset=utf-8")
        if address not in pictures:
            return await route.fulfill(status=404)
        if now["ready"] and mode == "broken":
            return await route.abort()
        now["coming"] += 1
        if now["ready"]:
            await asyncio.sleep(0.4)
        kind, data = pictures[address]
        try:
            await route.fulfill(body=b64decode(data), content_type=kind)
        finally:
            now["coming"] -= 1

    async with async_playwright() as p:
        browser = await p.chromium.launch(
            executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"),
            args=[*NO_3D, "--no-sandbox", "--mute-audio"],
        )
        context = await browser.new_context(
            viewport={"width": 1366, "height": 768}, reduced_motion=os.environ.get("MOTION", "reduce")
        )
        await context.route(SITE + "**", serve)
        await context.add_init_script(SLOW_UNPACKING)
        page = await context.new_page()
        page.on("pageerror", lambda e: errors.append(str(e)[:300]))

        async def settled():
            """Wait until nothing is on its way, and nothing new was asked for."""
            quiet = 0
            for _ in range(400):  # the tree of life brings its 390 photos 16 at a time
                await page.wait_for_timeout(40)
                quiet = 0 if now["coming"] or await page.evaluate("window.busy") else quiet + 1
                if quiet == 3:
                    return
            errors.append("still loading after 16 seconds")

        async def open_handbook():
            now["ready"] = False
            await page.goto(SITE)
            await page.wait_for_function("window.__ready", timeout=90000)
            await go(page, NEXT)
            await settled()
            now["ready"] = True
            if mode == "broken":
                await page.evaluate("__yg.net.pause = 10")
            else:
                await page.evaluate("window.slow = 200")

        async def leave():
            """Go to the next page. What is on it then that does not belong there?"""
            await go(page, NEXT)
            await settled()
            after = await page.evaluate(STATE)
            return [f"{k}: {after[k][:90]!r}" for k in after if after[k] != before[k]]

        await open_handbook()
        before = await page.evaluate(STATE)
        todo = [a for a in (await addresses(page))[part::parts] if re.search(which, a) and a.split(".")[0] != NEXT]
        trouble = told = 0
        for address in todo:
            if mode == "fresh":
                await open_handbook()
            errors.clear()
            await go(page, address)
            found = []
            if mode == "broken":
                await page.wait_for_timeout(350)
                told += await page.evaluate("!document.querySelector('#wait').hidden")
                words = await page.evaluate(
                    "document.body.innerText.match(/.{0,40}(undefined|NaN|\\[object).{0,30}/)?.[0]"
                )
                found = [f"broken words: {words}"] if words else []
            elif mode == "press":
                await settled()
                for i in range(await page.evaluate(f"({BUTTONS})().length")):
                    await go(page, address)
                    await settled()
                    name = await page.evaluate(
                        f"i => {{ const b = ({BUTTONS})()[i]; b && b.click(); return b && b.textContent; }}", i
                    )
                    await page.wait_for_timeout(20)
                    await go(page, NEXT)
                    await page.wait_for_timeout(420)  # some things happen a moment after a press
                    found += [f"after “{name}”, {line}" for line in await leave()]
            else:
                await page.wait_for_timeout(160)
                found = await leave()
                if mode == "fresh":
                    await open_handbook()
                for a in (address, NEXT, address):
                    await go(page, a)
                    await page.wait_for_timeout(30)
                await settled()
                hurried = await page.evaluate(COUNT)
                await go(page, NEXT)
                await go(page, address)
                await settled()
                calm = await page.evaluate(COUNT)
                if any(a > b * 1.5 + 4 for a, b in zip(hurried, calm)):
                    found.append(f"there twice: {hurried} pieces and not {calm}")
            found += errors
            if found:
                trouble += 1
                print(address, found[:4])
        said = f", {told} say that a picture is missing" if mode == "broken" else ""
        print(f"part {part}: {len(todo)} pages and pictures, {trouble} with trouble{said}")
        await browser.close()


asyncio.run(main())
