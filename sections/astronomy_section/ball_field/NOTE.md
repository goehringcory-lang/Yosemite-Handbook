# School ball field viewpoint (2026-12-23 UTC)

For the thread "Build immersive Yosemite learning tool". Only that thread edits the handbook.

Asked for: the walls-and-constellations sky should be seen from the elementary school baseball field, where
the Big Dipper goes almost into Yosemite Falls as it disappears.

## Add it
    python3 apply.py ../../working_files_v3     # safe to run twice; then app/assemble.py as usual

## What changes
- New viewpoint "Valley school ball field" (data/d_sky.json), first in the list and now the default for the live sky
  and the season tour. The darkness chart and "old light" keep the old Valley point; they do not use its skyline.
- Yosemite Falls is drawn on the wall and named. The part hidden behind the nearer ridge is not drawn.
- Button "Dipper at the Falls" (July 15, 9:40 p.m.) and an 18th step in the season tour.
- Words: "five places", "18 things". scripts/sky/make_sky.py makes the new viewpoint on a full rebuild.

## Checked
- Same method as make_sky.py. It reproduced the stored Valley skyline to 0.00 degrees.
- Field: the "pitch" next to Yosemite Valley School in the Overture Maps data (37.74837, -119.59149).
- Lip of the Upper Fall from there: azimuth 331.9, 36.6 degrees high.
- July 15, 2027, when each star goes behind the wall: Merak 9:54 p.m., Dubhe 10:21, Phecda 10:31, Megrez 11:12,
  Alioth 11:43, Mizar and Alkaid 12:07 a.m. (astronomy-engine, with refraction). Azimuth 308 to 325, so just left
  (west) of the fall; Dubhe comes closest, about 7 degrees.
- On a fresh copy of working_files_v3: applies twice without harm. The result builds, tests/content.py reports
  nothing wrong, and the night page opens at 1366 and 390 px without errors.

## Not checked
- Nobody has looked from the field itself. The skyline has no trees or buildings, and a few steps across the field
  move the fall by a degree or two.
- In late summer the fall is often dry; the picture draws it all year.
