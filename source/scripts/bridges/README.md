# How the pictures of the Stone bridges page were made

The page needs only `data/d_bridges.json`, and that file is finished. This folder is for changing a picture. All commands start here.

## What goes in

None of it is in this folder.

| What | Where it comes from | Rights |
|---|---|---|
| `PICTURES`: photographs `ca1642_photo_218129.jpg` (long side 1,024 pixels) and drawings `ca1642_drawing_00001.jpg` (2,400 pixels wide) | Historic American Engineering Record (HAER) at the Library of Congress. `ca1642` is the item: https://www.loc.gov/item/ca1642/ | Made for the US Government, "no known restrictions". The drawings ask for this credit: Historic American Engineering Record, National Park Service, name of delineator, date of the drawing |
| `ARCHIVE`: older photographs, named by their ids | Yosemite National Park Archives through NPGallery. `photos.json` has the address of each | Marked "Public domain" |
| `OVERTURE`: water and roads | Overture Maps layers of this project | OpenStreetMap contributors, Open Database License |

`photos.json` names the photographer of each picture. Do not copy the titles of the park archives: some hold slurs.

## In what order

    mkdir out
    python overlays.py PICTURES out                                                 # eight bridges, photograph and drawing
    python stones.py PICTURES/ca1642_drawing_00001.jpg 440 660 1312 880 3 500 left.json left.png
    python stones.py PICTURES/ca1642_drawing_00001.jpg 1290 660 2200 730 3 500 right.json right.png
    python geometry.py left.json right.json 1 geometry.json                         # the stones of Stoneman Bridge, in feet
    python bridge.py geometry.json steps A,B,C,D,E,F,G,H,I,J 1680 40 marks_in.json  # Blender, about 6 minutes on 4 cores
    python steps_pack.py steps out
    python river.py geometry.json rivers h12,a25,c40,s48,none 1500 30               # Blender, about 4 minutes
    python river_pack.py rivers out
    python map_pack.py OVERTURE out
    python photos_pack.py PICTURES ARCHIVE out
    python pack.py out ../../data/d_bridges.json

`bridge.py` and `river.py` need Blender as a Python module (`pip install bpy`, 5.0). The other scripts need `numpy`, `scipy`, `shapely`,
`pyproj`, `opencv-python-headless`, and `pillow`. Each script starts with what it reads and writes.

## Move a drawing on its photograph, or add a bridge

1. In `spec.json`, change or add the points and lines that show the same place on the drawing and on the photograph.
2. Run `python fit.py spec.json NAME`. It works out the view and prints by how many pixels the places miss each other: 0.7 to 3 on
   average for the eight bridges. Cascade Creek and Yosemite Creek fit least well, because their stones differ most from the drawing.
3. In `pairs.json`, set the part of the photograph to show, the part of the sheet to use, and the lettering to take off the drawing.
4. Run `overlays.py` and `pack.py`. The words belong into `app/src/bridges/pairs.js`.

## Measured and made up

- **Lines on the photographs:** the engineers' own lines from 1991. Lettering, dimensions, and north arrows were taken off.
- **Stoneman Bridge:** sizes, stones, piles, steel, and the order of work follow both sheets of the drawing (HAER CA-95). The far
  half of the arch mirrors the near one. Earth, trees, water, and people are made up. The dam of 1932 is left out, and the steel bars
  are fewer and thicker than the real ones.
- **River under four bridges:** the arch is always that of Stoneman Bridge. Only the width of the natural channel changes, by the
  shares that Milestone measured in 1978. Banks, depth, and trees are made up.
- **Older photographs:** `photos_pack.py` crops them, sets the contrast, and takes off a little film grain, so that the files stay
  small. Nothing in them was added or taken away. The color photograph of 2001 keeps its grain.
- **Bridges on the map:** they stand where OpenStreetMap has them. Their openings are drawn to one scale from the widths in the HAER
  records; walls and heights are simplified (`app/src/bridges/places.js`). `python map_pack.py OVERTURE out -119.56,37.73` prints a
  place in the form that this file needs.
