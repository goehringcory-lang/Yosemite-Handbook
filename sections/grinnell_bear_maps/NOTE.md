# Grinnell's slice and the bear food map

Two new pictures for the handbook (preview.png).

1. **Grinnell's slice across the Sierra** (Mammals, second picture). A side view along one line from Snelling to Mono Lake, with stations of the 1914 to 1920 survey. Pick one of seven small mammals to see its heights then and what had changed by 2003 to 2006.
2. **Where bear food grows** (Bear page). The 3D map with a season slider and Play: meadows in spring, brush in late summer, oak, pine with black oak and brush in fall, nothing painted in winter. A tap says what grows there. The picture says it is a model, not tracks.

## Add it

    python3 -I apply.py PATH/TO/working_files_v3

Then assemble as usual. It copies four files and makes small edits in assemble.py, app.js, chapters.js, species.js, facts/life.js and facts/bear.js. If it cannot find a place, it writes nothing. Running it twice is safe. It adds about 100 kB.

## Needs your eye: two sets of heights on the Mammals page

The side view uses Table 1 of Moritz and others 2008, where then and now were measured the same way. The mammal map (`tn()` in mammal_map/species_table.py, copied from `mamband` in stages.js) takes its "then" heights from Grinnell and Storer's words and adds resurvey shifts to them. So the two pictures give different numbers for the same animals.

Suggested: change the map to the Table 1 numbers, or drop its then-and-now views and leave that to the side view.

| Lower edge, feet (then, now) | Side view (Table 1) | Map |
|---|---|---|
| Alpine chipmunk | 7,570, 9,630 | 7,800, 9,860 |
| Golden-mantled ground squirrel | 5,400, 6,200 | 5,500, 6,300 |
| Long-tailed vole | 2,040, 4,060 | 3,900, 5,900 |
| Western jumping mouse | 4,240, 4,760 | 3,950, 4,470 |
| Montane shrew | 7,260, 3,970 | 6,900, 4,000 |
| Water shrew | 5,440, 7,120 | 5,500, 7,180 |
| Lodgepole chipmunk | 5,800, no clear change | 6,200, no change |

Table 1 upper edges: 11,000; 10,500; 10,780; 10,450 then and 10,240 now; 10,780; 10,350; 10,350.

The map's "Gone from Yosemite Valley" (jumping mouse) is not in the 2008 paper, so check its source. The facts that say the alpine chipmunk went from about 7,800 to 9,800 feet match the park's website, and the side view says so under that animal.

## Sources and choices

- Route: an approximate line by the old Coulterville Road, the Valley, Tuolumne Meadows, Tioga Pass and Lee Vining Canyon. Ground from AWS Terrain Tiles.
- Stations: 16 of the 40, those with a sure place name. Heights from Table S1 of Moritz and others 2008, places from GNIS.
- Ranges: Table 1 of the same paper, west side, metres turned into feet, to the nearest 10.
- Bear map: the park's 1997 vegetation map (the grid made for the Trees page) and USGS 3DEP heights, 80 m cells, 2,000 to 9,000 feet (Grinnell and Storer's black bear account). Foods by season from Graber and White 1983. Our reading, not published.

## Rebuild the data

    python build_grinnell.py fetch TILE_DIR
    python build_grinnell.py build TILE_DIR PARK_GEOJSON src/mammals/slice_data.js
    python build_bearfood.py D_TREES_JSON DEM_30M_TIF data/d_bearfood.json

## Tested

On a copy of the current source: content checks pass (2,071 facts, 77 pages, no bad links, no page errors). Looked at wide, phone and dark. The animation, Play, and leaving part way through all work.
