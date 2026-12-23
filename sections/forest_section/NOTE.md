# Trees page (Living park, before: Forest)

Turns the Forest page into the Trees page: the trees of Yosemite and the elevation zones they stand in. Nothing about
fire is left on it. `preview.jpg` shows the pictures.

It has been in the handbook since 2026-12-23, 10:40 UTC. **Second delivery, 11:10 UTC:** built and tested on the
working files of 10:40 UTC. Run apply.py once more to get it. New in it:

- Behind the climb now stands the real view from nine places on the way up (El Portal, Yosemite Valley, Tunnel View,
  Wawona Point, Glacier Point, Tenaya Lake, Tuolumne Meadows, Tioga Pass, Donohue Peak), with the names of the
  mountains. It is computed from USGS elevation data. Before, the hills were invented.
- The strip with the heights names 22 places instead of seven.
- The handle of the colored ribbon rides on its edges and no longer covers the name of a zone (climb and leaf key).
- Files: `trees/backdrop.js`, `climb.js`, `zones.js`, the forest entry in chapters.js, the block in page.css,
  `data/d_trees.json` (743 KB, before 548 KB), `scripts/trees/`, one line each in about.js and README.md.

## To add it

    python3 -I apply.py /path/to/working_files_v3
    cd /path/to/working_files_v3
    python3 app/assemble.py OUTPUT.html
    node scripts/trivia_snapshots.mjs
    node scripts/facts_list.mjs facts_and_sources.md

apply.py can be run twice. It stops, having written nothing, if a line that it needs has changed. It prints a note if
the old page, facts or cards were changed after the new ones were written.

It copies `app/src/trees/`, `app/src/facts/trees.js`, `app/src/field/forest.js`, `data/d_trees.json` and
`scripts/trees/`, and edits: assemble.py (data key `trees`), app.js, chapters.js (the whole forest entry), page.css
(the block between "the pictures of the trees" and "end of the pictures of the trees"), guide.js, facts/life.js,
facts/sources.js, facts/intros.js, field/cards.js, questions.js, myths.js, stops.js, moved.js, trivia_questions.js,
species.js, about.js, history/albums.js, page_names.mjs and README.md.

## What it holds

- Five pictures: a climb past the trees drawn to scale beside a ranger with the real mountains behind, every tree's
  range side by side, two sides of one mountain, a 3D map of which tree leads where, and a key (leaf and elevation give
  the likely tree).
- 46 facts, a four paragraph introduction, 2 visitor questions, 2 corrections, and tips.
- 27 tree cards, each with a drawing of the tree, its leaf and its cone or fruit, and its elevation as a strip through
  the five zones.

## Good to know

- The page keeps its address, `forest`, so old links, saved facts and saved notes still work. Only its name changes.
- `moved.js` sends saved facts to their new numbers. Three old ones are about fire. They drop out here, and the Fire
  page has them.
- The second delivery changes no fact, so the counts stay: 2,267 facts, 88 pages.

## Where pages did not agree

- Tree line. Park pages start the alpine zone at about 9,500 feet and say that no trees grow there. The scientists who
  sorted the park's forests put it near 10,800, and crews found whitebark pine on 40 of 100 plots near 10,500. The Trees
  page uses 10,800 and explains both numbers.
- So apply.py rewords one fact on Plants, "Above about 9,500 feet, no trees.", to "Alpine, above the last trees."
- Not changed: the zone list `ZN` in stages.js still ends the subalpine forest at 9,500. Plants (first picture) and
  Climate (warming picture) use it. If they should agree with Trees, set it to 10,800 and check the percentages in the
  warming picture.
- Not changed: the group "From the bottom to the top" on Plants names mostly trees. It could name shrubs and flowers.
- Two facts moved from Plants to Trees: buckeye drops its leaves in early summer, and blue oaks drop theirs in a drought.

## Where the numbers come from

- 711 vegetation plots that park crews measured in 1988 to 1993 (NPS DataStore 2288594) and in 1998 and 1999 (2312926).
- The park's vegetation map of 1997 (NPS DataStore 1047770). Its makers found it right in 75 to 80 of 100 places.
- The ranges, the acres and the difference between sunny and shady slopes (about 500 feet) are our own counts. They are
  not published, and the page says so.
- The mountains behind the climb: the elevation grid of the USGS 3D Elevation Program (1/3 arc-second, tile n38w120, public
  domain). The heights that came out agree with the known ones to about 25 feet (Half Dome 8,834, El Capitan 7,570).
  Forest is laid over the bare ground wherever the 1997 map shows it. Snow and buildings are not drawn.
- The four steps in `data_scripts/` make `d_trees.json` again. Step 3 explains every key in it and the codes of the map,
  step 4 explains the views. The few places of single-leaf pinyon are left out of the map on purpose.
- Every tree, leaf and cone is drawn by code in `app/src/trees/`. No photo was added.

## Checks run on the finished file (second delivery)

- `content.py`: no bad links, no fact without a source. `trivia_snapshots.mjs`: 0 problems.
- `pages.py` at 390 x 780 (dark) and 1366 x 768 (light): 238 pages and pictures each, 0 errors.
- `no_3d.py`: 0 errors. `tools.py`: 0 troubles. `prints.py`: 0 errors; it says only that the printed facts of the Fire
  page take 6 pages, which is not from here.
- Every button, slider and list on this page, at two sizes: 0 errors. `monkey.py` over the whole handbook was run on the
  first delivery only (6,492 presses, 0 errors).
- The climb looked at by eye at ten heights, from 390 x 780 to 1920 x 1080, light and dark, and in the full picture view.
- Not run: Firefox, Safari.
