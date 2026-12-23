# Who lives in which water

A new first picture for the "Fish and frogs" page (`water.1`). It replaces the grid of random dots (`lakes()`).
Built and tested on December 23, 2026. **Merged into the handbook the same day**, so `apply.py` is only needed if the
working files are rolled back or `fishfrog.js` or the data change.

## Add it to the handbook

Copy this folder, `mammal_map/` and `working_files_v3` to a local disk, then:

```
python3 apply.py /path/to/working_files_v3
cd /path/to/working_files_v3/app && python3 assemble.py ../The_Yosemite_Handbook.html
```

The script copies `fishfrog.js` to `app/src/` and `d_fishfrog.json` to `data/`, and edits `assemble.py` (adds
`fishfrog` to the data), `app.js` (registers the scene), `chapters.js` (words and three sources), `facts/life.js`
(the scene title), `about.js` (one credit line) and `stages.js` (takes out the old `lakes()`). If a place it needs has
changed, it says which and changes nothing. A second run is safe. It uses the mammal map's `picker.js`, which the
sources already have.

## What is in it

A 3D map of the park's water, with 29 animals in five groups, plus "Before 1877" and "Today".

| What the map shows | Animals |
|---|---|
| Range only (heights, and the kind of water) | yellow-legged frog, Yosemite toad, Mount Lyell salamander, pond turtle |
| Yosemite Valley only | red-legged frog, bullfrog (marked as removed) |
| Record dots, 1 km squares | treefrog, California toad, ensatina, brook, brown, golden and cutthroat trout |
| Record dots and a height band | newt, arboreal, Hell Hollow and gregarious salamanders |
| The stretch of river | pikeminnow, hardhead, roach, riffle sculpin, smallmouth bass |
| The stretch of river and record dots | rainbow trout, Sacramento sucker |
| Words only | foothill yellow-legged frog, kokanee, bluegill, Arctic grayling, Dolly Varden |

A click on the map says which animals could live at that height and whether fish were native there. "Show the
animals" lists all 29.

## Protected animals

`make_data.py` keeps only the species named in `RECORDED`. The rows of every other species, so of every protected frog,
toad and the turtle, are dropped before anything else is done with them. The page and the data hold no site of any of
them. Their colors come from height and water type alone.

## Please check

- **Yosemite toad heights.** The map uses 6,500 to 11,200 feet, from the species research file. The park's
  [Yosemite toad page](https://www.nps.gov/articles/000/yosemitetoad.htm) says "up to 12,000 ft". If you change it,
  change the card and the map together (`ytoad` in `fishfrog.js`).
- **Native fish water** is cut from the USGS river lines after Colonel Benson (1924) and Evans & Wallis: the Merced up
  to Vernal Fall, the South Fork to just east of Wawona, the Tuolumne to Hetch Hetchy. Above the dam site is dashed,
  "accounts differ". The cut points are estimates made from those words.
- **Record licenses.** Many of the public records are licensed for noncommercial use (CC BY-NC), as with the mammal
  map. The credit line on the About page says so.
- The species cards under the map are not touched.

## Files

| File | What it is |
|---|---|
| `fishfrog.js` | The picture |
| `d_fishfrog.json` | The data: water, record squares, height ranges |
| `make_data.py` | Makes the data. Its first lines say how to run it. Takes about 10 minutes |
| `apply.py` | Adds it all to the working files |
| `preview.jpg` | A picture of the map |

The record files that `make_data.py` reads are in the local research library (`Yosemite-DaDa/data_herps_fish/`). Do not copy them
into the project: they hold places of protected animals.

## Tested

On the working files as they stood on December 23 at about 9:35 UTC, with the mammal map already in. In Chrome: all
29 animals and both years open, search, clicks and pointing work, the table, light and dark, a phone, 1024 by 640 and
1366 by 768, without 3D graphics, and random button pressing, all without page errors. The handbook's own page checks
pass on the water page at those sizes, and `content.py` finds nothing wrong. Safari and Firefox are not tried.
