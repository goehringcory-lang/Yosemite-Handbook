# Drag-across timeline at the head of the Time machine page

One strip from "Since time immemorial" to June 2026: **257 dates** (85 from the handbook's Timeline page and 172 new ones).
Drag it with a mouse or a finger, or use the arrow keys. The date in the middle is shown large above, with one or two
sentences, its sources and a button to the page about it. Chips jump to a time, buttons show one story, and a small bar
shows the whole line. `#time.battalion` opens on one date, and the search box finds the new dates.

Screenshots: `screenshot_laptop.png`, `screenshot_phone.png`.

**It is in the handbook now** (December 23). Edit the installed files in `working_files_v3/app/`, not the copies here.
If you change a copy here and run `apply.py --force`, first bring over any edits made there since. The styles are scoped
to `section.dl`, because chart labels also have the class `dl`.

## How to add it

    python3 apply.py ../working_files_v3
    cd ../working_files_v3 && python3 app/assemble.py ../The_Yosemite_Handbook.html

`apply.py` writes nothing unless every change fits, can be run twice safely, and `--check` only reports. It adds
`app/src/history/dragline.js` and `dragline_dates.js`, changes a few lines in `home.js`, `app.js` and `search.js`,
rewrites the one line of text under "Time machine" (only if it has not been changed since), and appends a block to
`page.css`.

Tested on the handbook source as it was at 07:32 UTC on December 23: `tests/content.py` finds no bad links, all 257
dates were stepped through, and layout (five screen sizes), dragging, keys, filters, links and search gave no errors.
On the 07:05 copy, `tests/pages.py` (1366x768, light) and all of `tests/tools.py` also passed, and every photograph
on the line fit at four screen sizes.

## Changing things

- **The name of the oldest stretch** ("Since time immemorial"): `EARLIEST` at the top of `dragline_dates.js`.
  `EARLIEST_SHORT` ("Always") is its short form on the first card. The wording is not confirmed.
- **A new date:** add it to `MORE` in `dragline_dates.js`, or to `events.js` to show it on the Timeline page too.
  Not to both. `apply.py --check` warns if an id is in both.
- **A further timeline** to merge has not arrived yet. When it does, check each date against a source and merge what is new.

## Good to know

- The new dates follow the rules in the build notes: published sources only, no site mapped, no sacred story, no place
  of a protected species. No tribe has reviewed them.
- Numbers elsewhere that say "a timeline of 86 dates" are about the Timeline page, which is unchanged.
- The first card says people were hunting here "nearly 10,000 years ago" (NPS archaeology page). Other pages say
  "at least 8,000 years". Both can be true, but you may want one wording.
- Unrelated to this folder: the `grinnell` link in `facts/sources.js` gives a 404. The timeline uses a working one
  (`https://npshistory.com/publications/yose/grinnell-storer/contents.htm`).
