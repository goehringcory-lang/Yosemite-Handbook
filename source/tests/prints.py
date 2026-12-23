"""Make a PDF of every sheet that the guide can print, and count its pages.

prints.py K N   part K of N. The sheets are written to OUT/print_*.pdf
"""

import asyncio
import sys

from common import OUT, guide
from pypdf import PdfReader

PRESS = "window.press = (words, where = 'body') => { const b = [...document.querySelectorAll(where + ' button')].find(b => b.textContent.trim().startsWith(words)); if (!b) throw Error('no button: ' + words); b.click(); }; 0"
LIMIT = {"facts": 4, "tips": 2, "program": 5}  # pages


async def main():
    part, parts = int(sys.argv[1]), int(sys.argv[2])
    async with guide() as (page, errors):
        await page.evaluate(PRESS)
        subjects = await page.evaluate("__yg.ALL.filter(c => c.tell).map(c => c.id)")
        await page.evaluate("__yg.go('build')")
        programs = await page.evaluate(
            "[...document.querySelector('#panel select').options].map(o => o.value).filter(Boolean)"
        )
        jobs = [("facts", s, f"__yg.go('{s}'); press('Print the facts')") for s in subjects]
        jobs += [("tips", s, f"__yg.go('{s}'); press('Print these tips')") for s in subjects]
        jobs += [("program", p, f"__yg.go('build.{p}'); press('Print it')") for p in programs]
        jobs += [
            ("other", "two_hours", "__yg.go('build.still'); press('2 hours'); press('People who want'); press('Print it')"),
            ("other", "walk", "__yg.go('line.3'); press('Print')"),
            (
                "other",
                "kept",
                "for (const a of ['bear', 'night', 'hetch']) { __yg.go(a); document.querySelectorAll('#below .keep')[1].click() } __yg.go('kept'); press('Print')",
            ),
            (
                "other",
                "pack",
                "__yg.go('props'); document.querySelectorAll('.prw button')[0].click(); document.querySelector('.duo .btn.main').click(); __yg.go('props'); press('Print', '#panel')",
            ),
        ]
        counts = {}
        for kind, name, script in jobs[part::parts]:
            try:
                await page.evaluate("async () => {" + script + "; await nap(260) }")
            except Exception as e:
                print("TROUBLE", kind, name, str(e)[:200])
                continue
            file = OUT / f"print_{kind}_{name}.pdf"
            await page.pdf(path=file, prefer_css_page_size=True)
            n = len(PdfReader(file).pages)
            counts.setdefault(kind, []).append(n)
            if n > LIMIT.get(kind, 6) or not n:
                print("TROUBLE", kind, name, n, "pages")
        print(f"part {part}:", counts, len(errors), "errors", errors[:2])


asyncio.run(main())
