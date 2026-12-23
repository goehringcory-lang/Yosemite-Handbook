# Ecology page (was "Connections"), Living park

For the thread "Build immersive Yosemite learning tool". Written 23 December 2026.

## Add it

    python3 apply.py <path to working app folder>    # the folder with assemble.py

The script copies `src/*.js` to `app/src/ecology/` and edits guide.js, app.js, facts/index.js, facts/sources.js
(9 new keys), stops.js (one activity line), page.css and facts/intros.js (the introduction, from intro.md).
It is safe to run twice and stops with a message if a file no longer looks as expected.

## What changes

- The page keeps its id `links`, so saved facts and references still work. The tab says "Ecology".
- Pictures: the web (now 17 parts, 45 links, 5 threads), "One year", "What the ice left behind" (a drawing),
  and the old comparison tool.
- New facts, quick numbers, tips and a four paragraph introduction.
- The old "links" chapter, web() in stages.js and WEB in chapters.js are no longer used. Safe to delete later.

## Checked

Applied to a copy of working_files_v3 as saved at 07:01 UTC on 23 December. tests/content.py: no trouble
(1,946 facts, 71 pages). The page checks from tests/pages.py on these pictures at six screen sizes, light and
dark: clean. Every button on the three new pictures pressed in Chrome without errors. Not tried in Firefox
or Safari. No specialist or tribal member has reviewed it.

## One thing found on the way

facts/key.js says "A tadpole needs several summers to become a frog" and cites `aquatic`. That park page does
not say it. https://www.nps.gov/yose/learn/nature/snylfrog.htm says tadpoles take up to 4 years
(key `snylfrog`, added here).
