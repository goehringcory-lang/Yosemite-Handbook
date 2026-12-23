# Climbing page, rebuilt around its history

A finished replacement for the Climbing page under Cultural history. Built and checked on a copy of
`working_files_v3` as it was on 23 December 2026 at about 09:35 UTC. Nothing in the handbook's own files was changed.

## What is in it

- Five pictures: the story from 1865 to today (18 steps), up the Nose on a drawing made from the 2019 laser survey,
  a gear bench (chockstone, nut, hex, cam, piton, bolt), how a team gets up a wall, and the speed records.
- A four paragraph Overview (`overview.md`), 26 facts, program tips, six stories to tell, and 21 photographs.

## How to add it

1. Copy `src/climbing/` to `app/src/climbing/`, and `data/d_climb.json` to `data/`.
2. In the source folder run `python3 wire.py app`.
3. Build as usual.

`wire.py` swaps the old `CLIMBING` object in `newpages.js` for the new one, registers the `climb_*` scenes, adds the
facts, the Overview (`facts/intros.js`) and the sources, and adds `climb` to `DATA_KEYS`. It stops with a message if a
line it expects has moved, and running it twice does no harm.

## Please also do

- Delete the old climbing scenes and their data: `climb_race`, `climb_time`, `TEAMS` and `FASTEST` in `stages3.js`,
  and the old `climbing` block in `facts/human.js`. The new page does not use them, and they name people who died in
  accidents, which the handbook's rules forbid.
- Size: this adds about 1.5 MB to the handbook, which puts it near 49.5 MB. GitHub warns above 50 MB. If that
  matters, drop photographs (next section).

## Photographs

- All 21 are Creative Commons pictures from Flickr, fetched from two public research collections (the Yahoo Flickr
  Creative Commons 100 million on AWS, and Google's Open Images). Credits and license links show on the page, and are
  listed in `photo_credits.md`.
- 9 are CC BY-SA 2.0 and 12 are CC BY 2.0. To leave out the share-alike ones, delete their entries from
  `photos/credits.json` and run `python3 make_data.py data/d_climb.json photos`.
- The licenses are the ones those collections recorded. The Flickr pages could not be opened from here to recheck.
- Most are 500 pixels wide, the size the collection holds.
- Still to come: Tom Frost's black and white photographs, and Wikimedia Commons and NPS pictures. They are
  downloading on the project owner's computer. Add them to `photos/` with an entry each in `credits.json`
  (card ids for Frost: `cl_frost_salathe`, `cl_frost_spire`, `cl_frost_team`, `cl_frost_robbins`).
- Linked, not copied: National Geographic's photographs of Alex Honnold by Jimmy Chin are copyrighted. Permission
  would come from National Geographic and Jimmy Chin.

## Where the record differs from how the story is often told

"It goes, boys!" is attributed to Lynn Hill and ran in a shoe advertisement dated September 1993. No source checked
puts it in Camp 4, or has her setting down her gear to say it. A 2019 interview says it came up as a joke during a
photo shoot. The page tells it as the line that summed up the climb.

## Checked

- The handbook's page and press checks on the Climbing page, desktop and phone, light and dark: no errors.
- `tests/content.py` passes. `scripts/trivia_snapshots.mjs`: 0 problems.
- The fact openings the quiz and other pages rely on are kept ("A report from 1865", "The first climb took 45 days,
  spread over about 18 months.", "In 1993 Lynn Hill", "On June 6, 2018", "One person has climbed El Capitan").
- `render/` holds the two scripts behind the El Capitan drawing. They belong in `scripts/climbing/`, beside
  `scripts/laser/`.
