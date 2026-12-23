# Fire page (Living park)

Made by the thread "Add fire maps to handbook" to be one Fire section that is really comprehensive.
Built and tested on the working files as saved on 2026-12-23 at about 07:25 UTC (with the Ecology and sequoia sections in).

## What it holds
- Eight pictures: every mapped fire since 1930 (by age, kind or times burned, with a tap report), a drawn tree and its
  fire scars, how overdue each forest is (and gaps then and now), the Washburn Fire, a drawn forest that you can light,
  whether fire stops fire, where and when fires start (with snow and lightning), and a timeline.
- 109 facts in 14 groups, a four paragraph introduction, a quote from To-tu-ya (Maria Lebrado), 8 visitor questions,
  4 corrections, 2 true lines, 2 lines that need an update, and tips.

## To add it
    python3 -I apply.py /path/to/working_files_v3
    python3 app/assemble.py OUTPUT.html          # in the working files
    node scripts/trivia_snapshots.mjs            # in the working files

apply.py can be run twice. It stops, having written nothing, if a line that it goes by has changed.

It copies `app/src/facts/fire.js`, `app/src/fire/scenes.js` and `data/d_fire2.json`, and edits: assemble.py (data key
`fire2`), app.js, chapters.js (the whole fire entry), facts/life.js (the fire block), facts/sources.js,
facts/intros.js, questions.js, myths.js and teach.js.

## Good to know
- Every old fire fact is kept, so the trivia questions still find theirs (267 used a fact, 0 problems).
- Do not also add `fire_intro.md` from the overview thread. The page has its own introduction, with two of that
  draft's points folded in.
- Nine tree facts are also on the species cards. They are worded differently here so that no sentence shows twice.
- The myth "Drought killed all these dead trees" now points at Fire, as the Trees thread asked. Nothing else on the
  Forest page is touched.
- The first four pictures keep their places (`fire.1` to `fire.4`), so old links still work. firemap, fireint and frid
  in stages.js are replaced by the new ones and could be deleted. Washburn still comes from stages.js.
- Figures marked "our count" or "our calculation" are not published.
- `build_fire2.py` remakes d_fire2.json from the project's fire ecology atlas page and the handbook's own data.

## Checks run
- The FACTS and page checks of tests/content.py, ported to Node: 2071 facts, 77 pages, nothing reported.
- Every picture and control at 1366 x 768 (light and dark) and at 390 px wide, and the forest fire animation: no
  errors, no network requests, no sideways scrolling.
- Not run: the Python test scripts themselves, Firefox, Safari.
