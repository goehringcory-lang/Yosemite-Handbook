"""Shared by all tests: open the guide in a browser and collect what goes wrong.

G    the page to test (default: ../../The_Yosemite_Handbook.html beside the working files)
OUT  the folder for pictures and prints (default: /tmp/guide_tests)
"""

import os
import re
from contextlib import asynccontextmanager
from pathlib import Path

from playwright.async_api import async_playwright

HERE = Path(__file__).resolve().parent
PAGE = Path(os.environ.get("G", HERE.parent.parent / "The_Yosemite_Handbook.html")).resolve()
OUT = Path(os.environ.get("OUT", "/tmp/guide_tests"))
OUT.mkdir(parents=True, exist_ok=True)
SOFTWARE_3D = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
# the films and their small pictures are the only things that come from the internet
FILMS = re.compile(r"i\.ytimg\.com|youtube-nocookie\.com|nps\.gov/nps-audiovideo")
NO_3D = ["--disable-gpu", "--disable-3d-apis"]


@asynccontextmanager
async def guide(size="1366x768", theme="light", motion="reduce", args=SOFTWARE_3D, touch=False):
    """Yield (page, errors): the open guide and the list that page errors and network requests are added to."""
    width, height = map(int, size.split("x"))
    errors = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(
            executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"),
            args=[*args, "--no-sandbox", "--autoplay-policy=no-user-gesture-required", "--mute-audio"],
        )
        context = await browser.new_context(
            viewport={"width": width, "height": height},
            color_scheme=theme,
            reduced_motion=motion,
            has_touch=touch,
            is_mobile=touch,
        )
        page = await context.new_page()
        page.on("pageerror", lambda e: errors.append(f"page error: {str(e)[:400]}"))
        page.on("console", lambda m: m.type == "error" and not FILMS.search(m.location.get("url", "") + m.text) and errors.append(f"console: {m.text[:300]}"))
        page.on("request", lambda r: r.url.startswith("http") and not FILMS.search(r.url) and errors.append(f"network: {r.url[:200]}"))
        await page.goto(PAGE.as_uri())
        await page.wait_for_function("window.__ready", timeout=90000)
        await page.evaluate("window.print = () => {}; window.nap = ms => new Promise(r => setTimeout(r, ms)); 0")
        yield page, errors
        await browser.close()


def go(page, address):
    return page.evaluate("a => __yg.go(a)", address)


async def addresses(page):
    """Every page and every picture: home, about, the groups, bear, bear.2, bear.3 …"""
    return await page.evaluate(
        """() => ['home', 'about', ...__yg.GR.map(g => g.id),
        ...__yg.ALL.flatMap(c => (c.s ? c.s.map((s, i) => c.id + '.' + (i + 1)) : [c.id]))]"""
    )
