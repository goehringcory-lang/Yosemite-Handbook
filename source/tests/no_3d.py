"""Open the guide in a browser without 3D graphics: everything except the maps has to go on working, and the guide says so."""

import asyncio

from common import NO_3D, OUT, addresses, go, guide


async def main():
    async with guide("1366x700", args=NO_3D) as (page, errors):
        errors.clear()  # the failed start of the 3D map is reported once
        await go(page, 'snow')
        said = await page.evaluate("document.body.innerText.includes('could not start 3D graphics')")
        for address in await addresses(page):
            await go(page, address)
            await page.wait_for_timeout(30)
        await go(page, "rockfall")
        await page.screenshot(path=OUT / "no_3d.jpg", type="jpeg", quality=70)
        print("says so:", said, "| errors:", len(errors), errors[:4])


asyncio.run(main())
