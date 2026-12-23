"""Take a picture of the stage of every page that has one.

shots.py K N [WIDTHxHEIGHT] [light|dark] [only,these,pages]   writes OUT/stage_<size>_<theme>_<page>.jpg
"""

import asyncio
import sys

from common import OUT, addresses, go, guide


async def main():
    part, parts = int(sys.argv[1]), int(sys.argv[2])
    size = sys.argv[3] if len(sys.argv) > 3 else "390x780"
    theme = sys.argv[4] if len(sys.argv) > 4 else "light"
    only = sys.argv[5].split(",") if len(sys.argv) > 5 else None
    async with guide(size, theme) as (page, errors):
        todo = [a for a in await addresses(page) if not only or a.split(".")[0] in only][part::parts]
        for address in todo:
            await go(page, address)
            await page.evaluate("document.querySelector('#stage').scrollIntoView(); 0")
            await page.wait_for_timeout(320)
            if await page.evaluate("document.querySelector('#stage').offsetHeight"):
                name = f"stage_{size}_{theme}_{address}.jpg"
                await page.screenshot(path=OUT / name, type="jpeg", quality=66)
        print(f"part {part}: {len(todo)} pictures, {len(errors)} errors", errors[:3])


asyncio.run(main())
