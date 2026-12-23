# Every mammal, on the map

A new first picture for the Mammals page. It replaces the seven-animal "then and now" map (`mamband`) and keeps
those seven as a switch inside the new one. Built and tested on December 23, 2026.

## Add it to the handbook

Copy this folder and `working_files_v3` to a local disk, then:

```
python3 add_to_handbook.py /path/to/working_files_v3
cd /path/to/working_files_v3/app && python3 assemble.py ../The_Yosemite_Handbook.html
```

The script copies `scenes.js` to `app/src/mammals/`, `picker.js` to `app/src/`, `d_mamm.json` to `data/`, and edits
`assemble.py` (adds `mamm` to the data), `app.js` (registers the scene), `chapters.js` (new first scene and sources,
and repairs the dead Grinnell and Storer link), `about.js` (one credit line) and `facts/life.js` (the scene title).
If a place it needs has changed, it says which and changes nothing. A second run is safe.

`mamband()` in `stages.js` is then unused and can be deleted.

## What is in it

87 mammals: the 83 marked present on a 2023 copy of the park's species list, the ornate shrew, and three that are
gone (grizzly, tule elk, gray wolf). The park says about 90.

| | Animals |
|---|---|
| With record dots (1 km squares) | 66 |
| With a height band | 78 |
| Protected: band or words only, no records at all in the data | 16 |
| No band and no dots (words only) | yellow-pine chipmunk, snowshoe hare, tule elk, gray wolf |

Where the heights come from is written on each animal's card and in the table ("Show all the mammals"):
24 from the park records (our own count), 7 from the 2003 to 2006 resurvey, the rest from published statements
(Grinnell and Storer, park sources, and California Fish and Wildlife accounts, which describe the whole state).

## Choices to know about

- 23 records far outside an animal's known heights are left off as likely mistakes (a Belding's ground squirrel
  in Yosemite Valley, for example). The card says how many. Specimens of the Museum of Vertebrate Zoology are kept.
- The then-and-now heights are Table 1 of Moritz and others 2008 (west side), the same numbers as the Grinnell side
  view. Today's band for the alpine chipmunk runs on to the summits, because the survey trapped no higher than about
  11,000 feet. "Apparently gone from Yosemite Valley" (jumping mouse) is from the 2011 resurvey report, page 28.
- The handbook's terrain stops just short of the park's far eastern edge. The few record squares past it are counted
  but not drawn, and Mono Pass (yellow-pine chipmunk) is named in words.
- Bear GPS tracks are not here. The bear section covers that.
- The mammal cards under the map are not touched.

## Files

| File | What it is |
|---|---|
| `scenes.js` | The picture |
| `picker.js` | The animal picker, written so the fish and frogs map can use it too |
| `d_mamm.json` | The data |
| `species_table.py` | One line of facts for each animal, names, status, published heights |
| `build_data.py` | Makes `d_mamm.json`. Its first lines say how to run it and which rules it enforces |

The GBIF file it reads is in the local research library (`Yosemite-DaDa/data_mammals/gbif_mammalia.csv`). Do not copy that file
into the project: it holds places of protected animals.

## Tested

Built on the working files as they stood on December 23. In Chrome: all 87 animals open, then and now, search, taps,
table, light and dark, phone and laptop sizes, no 3D graphics, no page errors. The handbook's `content.py` finds no
bad links. At 1024 by 640 the map is 298 pixels high for the seven surveyed twice, 2 under the `pages.py` limit.
Safari and Firefox are not tried.
