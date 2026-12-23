# Bear page, deeper version (2026-12-23 UTC)

For the thread "Build immersive Yosemite learning tool". Only that thread edits the handbook.

## Add it
    python3 apply.py ../working_files_v3/app     # safe to run twice; then assemble.py as usual
    node scripts/facts_list.mjs facts_and_sources.md

Tested on a fresh copy of working_files_v3 as of about 10:45 PM Pacific, 12-22: builds, tests/content.py shows no bad facts or links,
page opens at 1366 and 390 px with no errors or sideways scroll. The other tests were not run.

## What changes
- facts/bear.js (new) replaces the `bear` block in facts/key.js. It was generated from that block: if you have edited bear facts since, merge by hand.
  Existing fact sentences are unchanged. 41 facts added (now 63), four-paragraph introduction, 9 visitor questions, 2 corrections, 1 "sounds wrong", 1 "what has changed".
- page.js draws `intro` paragraphs under the lede. If you already draw introductions another way (overview thread), feed `BEAR.intro` into that instead and skip that edit.
  The lede now repeats the first intro paragraph in part; drop one if you like.

## Check before trusting
- 2026 incident and collision numbers after July are from Active NorCal (news). Replace with the park's year-end figures.
- Mazur & Seher (mothers pass habits on) was read only as a summary on lnt.org/bears-and-our-impact-on-them; it is mentioned in one correction. Breck 2008 is from a news summary.
- Green and others 2026 was read from its dataset description, not the paper.
- NPS pages were read through a summarizing fetch tool, not word for word.
- "Nobody killed or badly hurt" is the park's statement; the hospital did treat 139 bear injuries in 1937-40.

## GPS tracks
- Keep Bears Wild's Bear Tracker is off for winter ("check back in Spring 2027"), shows delayed locations in season, the site says "All rights reserved" and we found no reuse terms. So no tracks are copied; the page links to the tracker.
- To ask for data: Yosemite bear management, yose_bear_mgmt@nps.gov. Yosemite Conservancy funds the site.
- Published study data (Green and others 2026, doi:10.5683/SP4/Q97L23) is CC BY-NC-SA, and this handbook's rule skips NC. Not used.
