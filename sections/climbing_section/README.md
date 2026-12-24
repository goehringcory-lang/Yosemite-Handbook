# Climbing page: Tom Frost and Park Service photographs

**Merged into `next_version/source` on 23 December 2026.** Make further changes there, in `app/src/climbing/` and
`scripts/climbing/`, not in this folder.

An update of the Climbing page under Cultural history. Built and tested in `next_version/source` (the new look) as it
was on 23 December 2026, 19:02 UTC. It has not been tried in the old look. Nothing in the handbook's own files was
changed.

## What is new

- A new second picture, "Tom Frost's photographs": 18 of his black and whites from 1960 to 1996, each with its story
  and details to look at up close.
- The story has 19 cards (it had 18) with better photographs. The new card is "Find the climbers".
- On the drawings of the Nose, the gear and the rope, a small photo button opens the real thing: a real nut, cam, hex
  and piton, real climbers, and four places on the Nose.
- 40 photographs instead of 21. 36 are new, 4 stayed. The list under the page is in five groups, each picture with
  maker, date, license and a link to the original. On a phone the groups are closed at first.
- Fixed on the rope drawings: labels that lay over each other, or were cut off on a phone.

The facts, the Overview and the program tips did not change. The quiz is not affected.

## How to add it

1. Replace `app/src/climbing/` with `src/climbing/`. `frost.js` is new.
2. Replace `data/d_climb.json` with the one in `data/`.
3. In `scripts/climbing/`, replace `make_data.py`, `photo_credits.md` and the whole `photos/` folder. 17 old pictures go
   out, so delete the old folder first.
4. Please add this line to `app/src/about.js`, under "People and history", after the one about climbing times:
   `'Climbing photographs: Tom Frost and others, from Wikimedia Commons and Flickr, under Creative Commons licenses, and the National Park Service, free of rights. They were made smaller for this handbook. The Climbing page names the maker, the license and the original of each one.',`
5. Build as usual. No other file needs a change.

- Size: the handbook with this update has 52,368,842 bytes, about 310 KB more than before and about 60 KB under the
  point where GitHub warns (52,428,800).
- The pictures moved by one. `climbing.2` is now Tom Frost, and the Nose, gear, rope and speed are `.3` to `.6`. Nothing
  else in the handbook links to them by number.

## Photographs

- `photo_credits.md` lists all 40. `make_data.py` writes it, together with the data file:
  `python3 make_data.py data/d_climb.json photos src/climbing`. To take a picture out or put one in, change
  `photos/credits.json` and run it again. It stops if a license is not one the handbook may use, or if the page asks for a
  picture that is not there.
- Tom Frost (22): Creative Commons, 14 CC BY 3.0 and 8 CC BY-SA 3.0. They are not in the public domain, so his name and
  the license have to stand beside each one. For all 22, Wikimedia has the permission on record.
- National Park Service (5): public domain.
- Others (13): CC BY, CC BY-SA, CC0 or public domain.
- Left out: pictures that show or name people who died in accidents, two Park Service photographs of injured climbers,
  pictures from outside Yosemite, and files whose permission could not be confirmed.
- Linked, not copied: National Geographic's photographs of Alex Honnold by Jimmy Chin are copyrighted. Permission would
  come from National Geographic and Jimmy Chin.

## Where the words come from

- Tom Frost's own notes on each picture, on his website, and a talk with him in Photographer's Forum, 2018.
- The American Alpine Journal: Royal Robbins on the North America Wall (1965), and a life of Tom Frost.
- Alpinist on the RURP. Stanford Magazine on the camera. The National Park Service and Wikipedia for the rest. The link
  stands under each card.
- "Tenement flat" is a composite that Frost made from two negatives, and the card says so.

## Where the record differs from how the story is often told

"It goes, boys!" is attributed to Lynn Hill and ran in a shoe advertisement dated September 1993. No source checked puts
it in Camp 4, or has her setting down her gear to say it. A 2019 interview says it came up as a joke during a photo
shoot. The page tells it as the line that summed up the climb.

## Checked

- Looked at: every card at 1366 x 768, 1366 x 650, 1280 x 720 and 390 x 780, every close-up, and every photo button.
- The handbook's own tests: all pages and pictures at 1366 x 768; the climbing pictures at eight sizes, light and dark;
  every button pressed, with and without motion; slow and broken connections (`tests/late.py`); printing;
  `tests/tools.py`; `tests/content.py`. No errors.

## In this folder

| | |
|---|---|
| `src/climbing/` | the code of the page |
| `data/d_climb.json` | the drawing of El Capitan, the photographs and the small pictures for the strips |
| `photos/`, `make_data.py`, `photo_credits.md` | the photographs, the script that puts them into the data, and the credits |
| `overview.md` | the Overview as text |
| `render/` | the two scripts behind the drawing of El Capitan |
| `screenshots/` | how it looks, and one sheet with all 40 photographs |
