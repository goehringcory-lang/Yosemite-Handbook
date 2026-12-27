# The film "How Yosemite formed", made in Blender

129 seconds in ten parts, from the ancient sea to Yosemite Valley today. `story.py` holds the clock. The same seconds and ages
stand in `app/src/making/story.js`: change them in both places.

What is measured, what is drawn, and what is exaggerated stands in `facts_v3.md` under "The film How Yosemite formed".

## Files

| File | What it does |
|---|---|
| `story.py` | The ten parts: seconds, ages, and small helpers |
| `fetch_dtm.py`, `fetch_sierra.py`, `fetch_valley.py` | Get the heights and colors of today from open data |
| `fetch_river.py` | Gets the course of the Merced River from the National Hydrography Dataset |
| `relief.py` | The land on the slice for every age: volcanic range, worn hills, today |
| `prep_valley.py` | Yosemite Valley for every age: before the river, before the ice, the rock under the sand, the last glacier, today |
| `kit.py` | Tools for Blender: materials, meshes, camera, render settings |
| `earth.py`, `slice.py` | The slice of the Earth (0 to 85 seconds): plate, mantle, magma, granites, volcanoes, erosion, tilt |
| `crystals.py` | The close-up of growing crystals (35 to 41 seconds) |
| `valley.py` | Yosemite Valley, cut open (84 seconds to the end) |
| `run.py`, `plan.py` | Render one stretch, or all of them. Both can be stopped and started again |
| `grade.py`, `film.py` | Light and color, the pictures in between, the dissolves from scene to scene, one film |
| `labels.py` | The names on the film and where they lie in every quarter of a second |
| `encode.sh`, `pack.py` | The three sizes of the film, and `d_film.json` for the handbook |
| `chapters.mjs`, `titles.py` | A copy of the film with ages, headlines, names, and credits written on the picture, to show in a program |
| `focus.json` | Which part of the film a phone shows, because its sides are cut off there: second, place from 0 to 1 |

## Steps

Needs Python 3.13 with `bpy` (Blender 5 as a Python module), `numpy`, `scipy`, `numba`, `scikit-image`, `opencv-python-headless`,
`rasterio`, `pillow`, and ffmpeg with VP9 and H.264. No graphics card is needed. On four processor cores the pictures take about
four hours.

    mkdir -p data out
    python fetch_dtm.py 261500 4173000 284500 4189000 5 data/dtm5.npy
    python fetch_sierra.py && python fetch_valley.py
    python fetch_river.py NHD_H_1804_HU4_GPKG.gpkg  # the first lines of the script say where the file is
    python relief.py && python prep_valley.py
    python plan.py                                  # 1,066 pictures into raw_slice/, raw_crystals/, raw_valley/
    python labels.py out/names.json
    python film.py out/master.mkv 1600 24
    sh encode.sh                                    # the small film, the two for the website, and the still picture
    python pack.py out/small.webm out/still.webp ../../data/d_film.json

The film with titles, for a screen without the handbook. It needs the two typefaces of the handbook as .ttf files:

    mkdir -p fonts                                  # fonttools and brotli turn a .woff2 into a .ttf: TTFont(f), flavor = None, save
    #   ../../fonts/national-park-latin-wght-normal.woff2 -> fonts/np.ttf
    #   ../../fonts/source-sans-3-latin-wght-normal.woff2 -> fonts/ss.ttf
    node chapters.mjs ../../app/src/making/story.js out/story.json
    python titles.py out/master.mkv out/How_Yosemite_formed.mp4

To look at one moment: `python run.py valley look_valley 640 3 113 113.1 8`, then `RAW=look python film.py still 113 640 out/113.jpg`.
To check the names: `python labels.py draw raw_slice out/names.png 6`.

The renderer works at 6 to 16 pictures per second, more where things move fast. `film.py` fills in the pictures between them by
following how each point of the picture moves, and writes 24 per second.

The laser scan stays on 5 m squares. Please keep it that coarse on the floor of the Valley.
