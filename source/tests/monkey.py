"""Press everything: on every page and picture use every button, slider, list and spot of the picture.

monkey.py K N   part K of N. Half of the parts run with motion switched on.
"""

import asyncio
import sys

from common import HERE, addresses, go, guide

PRESS = (HERE / "press.js").read_text()


async def main():
    part, parts = int(sys.argv[1]), int(sys.argv[2])
    async with guide("1300x780", motion="reduce" if part % 2 else "no-preference") as (page, errors):
        # setPointerCapture refuses pointers that a script made up
        await page.evaluate("Element.prototype.setPointerCapture = () => {}; 0")
        todo, total = (await addresses(page))[part::parts], 0
        for address in todo:
            before = len(errors)
            await go(page, address)
            await page.wait_for_timeout(50)
            try:
                n, words = await asyncio.wait_for(page.evaluate(PRESS), 120)
                total += n
                if words:
                    print(address, "broken words:", words)
            except Exception as e:
                print(address, "stopped:", str(e)[:300])
            if len(errors) > before:
                print(address, errors[before : before + 2])
        print(f"part {part}: {len(todo)} pages and pictures, {total} actions, {len(errors)} errors")


asyncio.run(main())
