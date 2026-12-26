# The data and pictures of the Meadows page

| File | What it does |
|---|---|
| `make_data.py` | Counts everything for the four pictures from the wetland monitoring tables, into `data/d_meadow.json` |
| `find_photos.sh` | Finds openly licensed photographs of meadow insects and plants in the iNaturalist Open Dataset |
| `choose_photos.py` | Contact sheets to choose from, the list of the 38 chosen photographs, and their download |
| `render/` | The 3D meadow in Blender: every script, and what in it is real |
| `pack_pictures.py` | Packs the renderings and the photographs into `data/d_meadowpics.json` |

## Make everything again

    python3 make_data.py TABLES ../../data/d_meadow.json      a few seconds
    sh find_photos.sh PHOTOS                                  about 20 minutes, reads 35 GB as a stream
    python3 choose_photos.py take PHOTOS                      a minute
    bash render/render_all.sh RENDERINGS PHOTOS/photos        about 45 minutes, and packs the pictures

TABLES is a folder with the files `SIEN_WEI_*.csv` of the National Park Service
([irma.nps.gov/DataStore/Reference/Profile/2321627](https://irma.nps.gov/DataStore/Reference/Profile/2321627), public domain).
`make_data.py` needs pandas and colour-science, the photographs need pandas and pillow, the pictures need Blender as a Python
package (`bpy`), numpy, scikit-image, and pillow.

## What `d_meadow.json` holds

| Key | What it is |
|---|---|
| `pair` | The one wetland where a fen well and a wet meadow well were read five times: month, centimeters to water, elevation |
| `cores` | 21 soil cores: type (`f` fen, `m` wet meadow), elevation, total peat, water readings, and layers as `[from, to, color, kind, marks]`. Marks: `c` charcoal, `a` ash, `w` wood, `r` living roots |
| `net` | Groups, how many of each, the largest families, and 48 samples as `[type, elevation, day, kinds, counts by group]` |
| `kinds`, `ground`, `squares` | Plant names, how many of the last ones are ground and not plants, and 188 squares as `[type, elevation, month, kinds, [[name, cover in percent], ...]]` |
| `found`, `inside` | Kinds listed in all wetlands, and how many of them stood in a square |

No wetland has a name, a number, or a place in this file. Elevations are rounded to a hundred feet. Please keep it that way.
