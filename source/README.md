# The Yosemite Handbook: working files for the third version

Result: `../The_Yosemite_Handbook.html`, one file of about 100 MB that needs no internet. Last updated December 27, 2026.
Until December 22 it was called "Yosemite Fact Guide". The code and its comments still say "the guide".

Two earlier versions and their working files are not in this repository.

What it holds: 93 pages in 6 sections. 2,580 facts, each with a link to its source, 812 of them on 364 species cards and 52 on 40
cards of climbers.
130 visitor questions, 62 lines that need care and 20 that only sound wrong, 34 "what has changed" lines, a timeline of
261 dates to drag across, 24 things to carry and show, 15 ready programs, 8 learning paths and a trivia quiz.

## What the handbook is meant to be

- Facts first. Every page opens with what the subject is, quick numbers and pictures, and then the facts.
- At the bottom of every page, one colored band with tips for programs and classes. Nothing about teaching above it.
- For any educator in the park. No organization is named as its maker, and nothing in it belongs to one employer.
- Tabs across the top. One large picture on each page. Plain, direct words.

- December 23: the handbook should feel like "an immersive visual experience", with the text to read below the picture.
  Blender renderings wherever they bring the data to life.

## How a page is laid out

1. `#bar`: the name of the page and one button for each picture, over the picture (`scenes()` in `page.js`).
2. `#stage`: the picture, as wide as the window. It is dark in both themes, except on tool pages. Drawings take their
   colors from `css()` in `kit.js`, which reads them from `#stage`. Do not read them from the root of the document.
3. `#panel`, below it: what the open picture shows, then the overview and the quick numbers.
4. The facts, and last the band with tips.

A picture made of words, such as a vote or a table, gets the class `grow`: on a phone it grows with its words, and the page
scrolls as one. A picture is at least 384 pixels high in a low window. One that needs more asks for it with `A.room(height)`,
and on a phone with `A.tall(height)`. On a phone a map stands between its headline and its small chart (`A.inset`), so that
neither of them covers it. Drawings keep their words below `headRoom()` from `kit.js`, where the headline ends.
Check every new picture at 1366 x 768, 1366 x 650, 1280 x 720, 1024 x 768 and 390 x 780.

A relief map that shows the whole park, or one whole region, gets its camera from `whole()` in `gov/ground.js`: nothing of it
is then cut off or stands behind words, buttons or a graph. `TR.rim` holds the points that have to be seen. Where the corners
of the map are empty, `spare` lets it reach under the headline and the buttons, and it becomes larger.

Tool pages (class `k-tool`) keep their words on the left. The home page and groups with a `hero` picture (`HERO` in
`guide.js`) carry their name over the picture (`.over`).

## Build the page again

Copy this folder to a local disk first. The project folder is a network drive and too slow for `npm`.

```
cd app
npm install
python3 assemble.py ../The_Yosemite_Handbook.html
```

Needs Node 18 or newer and Python 3.9 or newer. After `npm install` this step uses no internet.

## Where to change things

| To change | Open |
|---|---|
| The name and the line under it | `app/src/name.json` |
| Facts, quick numbers and program tips | `app/src/facts/`: `land`, `night`, `life`, `key`, `human`, `history`, `parkhistory`, `time`, `craft`, `village`, `firefall` |
| Sources: one short key for each | `app/src/facts/sources.js` |
| Words on the tool pages, the front page and the group pages | `app/src/facts/tools.js` |
| Visitor questions | `app/src/questions.js` |
| Common mistakes | `app/src/myths.js` |
| What has changed, things to carry, programs, learning paths | `app/src/teach.js` |
| Captions of the pictures | `app/src/chapters.js`, `species.js`, `human.js`, `time.js`, and `page.js` in each folder below |
| Order of the tabs | `app/src/guide.js` |
| How a subject page is laid out | `app/src/page.js` |
| About page and credits | `app/src/about.js` |
| Layout, colors, printing | `app/style.css`, `app/page.css` |

A fact is written `['The fact in one sentence.', 'What stands behind it.', 'source keys']`. The first sentence has to be
clear without the page around it, because the search and the printed lists show it alone.

The moving pictures have their own folders:

| Folder | Pictures |
|---|---|
| `app/src/making/` | The film "How Yosemite formed": `story.js` holds the words and the clock of its ten parts, `film.js` plays it, lays names over it, and draws the timeline. `chamber.js`: one magma chamber to heat and cool |
| `app/src/history/` | The timeline, the march of 1851, the borders for five dates, Hetch Hetchy, letters and votes, the picture albums |
| `app/src/night/` | The night sky for any hour and date, with the real skyline of four places |
| `app/src/village/` | The Old Village: a map with a year slider, the 1920 map, Main Street, and the hours of sun |
| `app/src/firefall/` | The photograph of the Firefall, visits by year, and the light on Horsetail Fall |
| `app/src/look/` | The large opening pictures: the whole park in 3D on the front page (`parkmap.js`, rendered in Blender by `scripts/render/park/`, data `d_parkmap`), a winter over the park, every night since 1907, a century of the river, the living mountain, and the two pictures rendered in Blender (the Valley under ice, the park as a block of rock) |
| `app/src/gov/` | The pictures made from government data: a lightning storm, the smoke of the Washburn Fire, the Dome Fire, earthquakes below the park, the Merced in tree rings, the heat of the ground, two centuries of temperature, the city lights. Their data are `d_domefire`, `d_heat`, `d_nightlights`, `d_quakes`, `d_rings`, `d_smoke`, `d_storms`, `d_valley`, `d_warm`, made by `scripts/gov/` |
| `app/src/gov/`, second set | Ten real forests and El Capitan made of laser points, the homes of the campers, recorded sounds drawn as mountains, how loud the park is, the journeys of 83 deer, and the snow of two winters. Their data are `d_campers`, `d_deer`, `d_quiet`, `d_sounds`, `d_stands`, `d_wall`, `d_winters`, made by `scripts/gov/`. Each script there starts with what it reads and where that comes from |
| `app/src/gov/burns.js`, `severity.js`, `mosaics.js`, `nexttime.js` | How hard the large fires of 1984 to 2023 burned: the map with a year slider, the 72 fires side by side, and how hard the same ground burned the next time (a view of the picture about reburns in `app/src/fire/scenes.js`). Their data are `d_severity`, made by `scripts/gov/severity_pack.py` |
| `app/src/observer/` | The pictures made from the park's own maps: the Valley in flood and between cliffs and river (rendered in Blender), the hour of rockfalls, springs, all lakes at one scale, the forest of the 1930s and of 1997, falcon regions, wilderness rules. A map in these pictures always shows the whole park (`whole()` in `gov/ground.js`). Their data are `d_lakeall`, `d_rockclock`, `d_rules`, `d_springs`, `d_squeeze`, `d_veg37`, `d_vflood`, made by `scripts/observer/` from copies of the park's map layers. The script that made the copies is not in this folder |
| `app/src/owlprey/` | What the great gray owl eats: its prey at one true scale, by weight, in owl pellets, and in the plots of a survey (`menu.js`), and 3,909 photos of voles as grass in a meadow from midnight to midnight (`clock.js`). Data `d_owlprey` and `d_owlpics`, made by `scripts/owlprey/` |
| `app/src/trees/` | The Trees page: the climb, the ranges, the two sides of a mountain, the map, the leaf key, and the drawings on the tree cards |
| `app/src/roads/` | The North American Breeding Bird Survey: one road before and after the Rim Fire, eight roads on a model of the Sierra Nevada (rendered in Blender), and who was counting. Their data are `d_bbs`, made by `scripts/bird_survey/` |
| `app/src/counts/` | Falcon pairs, spotted owls after the Rim Fire, a falcon's spring, and songbirds in nets |
| `app/src/notebook/` | Old field notes from Yosemite Nature Notes and historic books: on the cards of species and people, at the foot of the pages, by date on the page Rangers, and on a 3D map on the page Place names. `notes.js` starts with the form of a note in `data/d_notes.json` |
| `app/src/craft/` | How to run a program: its shape, where to stand, asking and waiting |

On the website the pictures arrive one by one. Load them with `img()` or `shown()` from `app/src/data.js`, and ask `alive()` from
`app/src/kit.js` before drawing anything that had to wait. Otherwise it lands on the page the reader opened next. `tests/late.py` checks this.
Sounds and clouds of points are heavy too. They stand in the data as `data:audio/mpeg;base64,…` or
`data:application/octet-stream;base64,…` and are loaded with `file()` or `unfile()` from `app/src/data.js`. The website can then
keep each one in a file of its own, and a reader who never opens the picture never waits for them.

After a change, run `node scripts/facts_list.mjs facts_and_sources.md` in this folder. It writes all facts with their links to one list.

If facts are added in the middle of a page, their numbers move. The list "Facts I kept" also saves the words of each
fact and finds it again by them (`app/src/kept.js`), so nothing has to be done.

## Data

`data/d_*.json` is everything the page needs. It is finished, so you only need `scripts/` to make new data. New in this version:

| File | What it holds | Source | Script |
|---|---|---|---|
| `d_film` | The film "How Yosemite formed" (VP9, 960 x 540), its still picture, and where the names lie on it | rendered in Blender. Today's land from AWS Terrain Tiles, the USGS laser scan of 2019, and Sentinel-2. Older landscapes and everything underground are drawings | `scripts/making` |
| `d_hist`, `d_thumb` | 83 historic pictures with credits | books and journals printed before 1931 in the Biodiversity Heritage Library (public domain), Smithsonian Open Access (CC0) | `scripts/museum` |
| `d_border` | Relief map with the borders of 1864, 1890, 1905, 1906 and today | laws of those years, NPS boundary, USGS | `scripts/borders` |
| `d_us` | Outline of the United States, and the towns that letters about Hetch Hetchy came from | US Census Bureau through the package us-atlas; places typed in by hand | `scripts/letters` |
| `d_sky` | Stars, constellation lines, the Milky Way and four skylines | Hipparcos catalog, USGS | `scripts/sky` |
| `d_weeds` | 125 kinds of non-native plants at 99 places, and the log of about 91,600 weeds removed in the summer of 1998 | Gerlach and others 2003 (USGS and NPS), survey tables | `scripts/weeds/build_data.py` |
| `d_weedpics` | A photograph of each weed, with its photographer, its license, and the number of the original | iNaturalist Open Dataset (CC0 and CC BY) | chosen by hand |
| `d_weedsock` | The sock with nine kinds of seeds, and each seed up close | rendered in Blender from published measurements | `scripts/weeds/render/sock.py`, `closeups.py`, `pack.py` |
| `d_weedfield` | 27 weeds and two tufts of grass, each alone, and the view from Sentinel Meadow to Half Dome | rendered in Blender; USGS laser scan 2019, Sentinel-2, canopy heights by Meta and WRI | `scripts/weeds/render/plants.py`, `pack_plants.py`, `backdrop.py`, `pack_backdrop.py` |
| `d_bridges` | Eight bridges as photograph and engineers' drawing, a model of Stoneman Bridge in ten steps, a river under four bridges, places of eleven bridges, 34 photographs | Historic American Engineering Record at the Library of Congress, park archives through NPGallery, National Bridge Inventory | `scripts/bridges` |
| `d_village` | Old Village and today's village on one map, skylines, the 1920 map | Hall's Guide 1920, OpenStreetMap through Overture, USGS | `scripts/village` |
| `d_ffphoto` | The photograph of the Firefall, byte for byte, with its credit. Do not resize or re-save it (CC BY-ND) | Cliff Stone, 1962, from Flickr | `scripts/firefall/make_photo.py` |
| `d_bbs` | Birds at the 50 stops of eight survey roads, strips of satellite color along one of them, a model of the Sierra Nevada, six bird photographs | North American Breeding Bird Survey 1966 to 2025 (USGS, CC0), Landsat, Sentinel-2, open terrain tiles, iNaturalist open data (CC0, CC BY) | `scripts/bird_survey` |
| `d_walls`, `d_west` | Two cliffs from the laser scan, and the western horizon of Horsetail Fall | USGS laser scan 2019 | `scripts/firefall` |

The other files came with version 2, which is not in this repository.

`scripts/` is a record of how the data was made. Each file starts with what it reads and what it writes. `work/` and
`library/` in those paths stand for folders on the machine that made the guide: point them at your own copies before a rerun.

`facts_v3.md` holds the notes from the research: what each source says, our own calculations, and what we left out and why.

## Where the newer parts are

| Part | Files |
|---|---|
| Species cards | `app/src/field/`, one file for each subject page that shows them. `cards.js` draws them |
| Tree of life, the opening of Plants and animals | `app/src/life/tree.js`, `data/d_tree.json`. After a card is added or renamed: put it into `scripts/life/cards_in_tree.py` and run `scripts/life/species_seen.py`, then `scripts/life/build_tree.py`. The first lists the species that iNaturalist has from the park and no card is about; both say what they need |
| All the cards in eleven groups, below the tree | `app/src/field/all.js`. The list `KINDS` says which cards belong to a group |
| The sections, their tiles in parts, and the tabs that unfold | `SECTIONS` in `app/src/guide.js`. Addresses of sections that were joined to another one still work: `JOINED` |
| Cards of people | `app/src/lives/`, `data/d_lives.json` |
| Photos on the cards | `data/d_field.json`, made by `scripts/field/field_photos.py` from `scripts/field/picks.json` |
| Long introductions | `app/src/facts/intros_long.js`, shown through `facts/intros.js` and `facts/overviews.js` |
| Bear page | `app/src/facts/bear.js` |
| Giant sequoia pages | `app/src/sequoia/` |
| Ecology page | `app/src/ecology/` |
| Meadows page | `app/src/meadow/`, `data/d_meadow.json` (numbers) and `data/d_meadowpics.json` (3D renderings and photographs), made by `scripts/meadow/`. Its fifth picture, the map of all meadows, is in `app/src/stages.js` |
| Fire page | `app/src/fire/`, `app/src/facts/fire.js`, `data/d_fire2.json` |
| Mammal map | `app/src/mammals/`, `app/src/picker.js`, `data/d_mamm.json` |
| Grinnell's slice (Mammals) and the bear food map (Bear) | `app/src/mammals/slice.js`, `app/src/bear/habitat.js`, `data/d_bearfood.json`, `scripts/grinnell_bear/` |
| Climbing page | `app/src/climbing/`, `data/d_climb.json`, made by `scripts/climbing/make_data.py` from `scripts/climbing/photos/` |
| “Styles of climbing” on that page | `app/src/climbing/styles.js` draws the picture, `styles_text.js` holds every word and every place on it, `data/d_styles.json` is rendered in Blender by `scripts/climbing/styles/` |
| Pictures rendered in Blender | `app/src/look/render.js`, `data/d_render.json`, made by `scripts/render/all.sh` |
| Film “How Yosemite formed” | `app/src/making/film.js` and `story.js`, `data/d_film.json`, made in Blender by `scripts/making/` (start with its `README.md`). The website plays a sharper film, `docs/films/how_yosemite_formed.webm` |
| Trees page | `app/src/trees/`, `app/src/facts/trees.js`, `data/d_trees.json`, made by `scripts/trees/` in four steps |
| Fish and frogs map | `app/src/fishfrog.js`, `data/d_fishfrog.json`, made by `scripts/fishfrog/make_data.py` |
| Astronomy pages beside Night sky | `app/src/astro/`, and the block between two marker comments in `app/page.css` |
| Timeline at the head of Cultural history | `app/src/history/dragline.js`, `dragline_dates.js` |
| Films to watch on the pages, and the Films page | `app/src/films/`: `list.js` says which film stands on which page |
| Photo archive, and the album of archive photographs at the end of ten pages of Cultural history | `app/src/archive/`, `data/d_nps.json`, `data/d_npsthumb.json`, made by `scripts/archive/make_data.py` from the captions beside it. The titles in the archive can hold slurs: never show them |
| Weeds of 1998 and 1999, three pictures on the Plants page | `app/src/weeds/`: `map.js` (the 3D map with seed heads; `names.js` places the names beside them), `sock.js` (nine seeds on a sock), `summer.js` and `field.js` (the meadow with one plant for each weed removed in 1998). `text.js` holds the words. Data `d_weeds`, `d_weedpics`, `d_weedsock`, `d_weedfield`, made by `scripts/weeds/` |
| Stone bridges page | `app/src/bridges/`: words in `facts.js`, `pairs.js`, `steps_text.js`, `places.js`, `river_text.js`, and `then_text.js`; pictures in `compare.js`, `steps.js`, `valley.js`, `river.js`, and `then.js`. `data/d_bridges.json` is made by `scripts/bridges/` (start with its `README.md`) |
| Trivia quiz | `app/src/trivia*.js`. After a fact is rewritten, run `node scripts/trivia_snapshots.mjs` |

## Rules built into the data. Please keep them.

- Owls, hawks, falcons, eagles, Willow Flycatcher and Black Swift are left out of every finder and list.
- Nothing shows or stores where peregrines nest, or where bighorn, red fox, fisher, frogs, turtles or rare plants live. Pictures of protected animals carry no date and no place.
- No village or archaeological site is mapped or named by location. The Valley floor from the laser scan stays at 5 m. Only bare cliffs are drawn finer, for the Firefall page.
- Native history uses published history, park pages and tribal members' own public words. The seven associated tribes are named as they are today. No sacred story is retold. Slurs in old books are never shown or quoted. No tribe has reviewed the guide, and the About page says so.
- The meadows of the owl prey survey (`d_owlprey`) are not named, mapped, or described, to protect the owls. The data hold only times and counts. Cite the report under the label it has (`blois26`, `preycount`), and nothing else.
- iNaturalist and GBIF show where people looked. They are never used as a trend.
- Our own calculations say so, and unpublished findings say "preliminary" or "not published".
- Anything drawn, simulated or invented says so on the picture.
- Only pictures under CC0, CC BY, CC BY-SA or in the public domain are used, with credit and a link to the license.
- The photograph of the Firefall is CC BY-ND, the one exception. Show it whole and unchanged: no cropping, no filter, and no words or shading over it.
- Nobody who died in an accident is named, and closed routes are not described as places to go.
- The picture with the recorded sounds says that using a recording to attract wildlife is against the rules in Yosemite. Keep that line.
- The map of the campers leaves out the ZIP code of Yosemite Valley, 95389, because many of those bookings were probably made at the desk.

## How the text is written

The text follows the style of the National Park Service and its Harpers Ferry Center. Please keep it in new text.

- Clear, short sentences in active voice, with the park's own terms: visitors, Yosemite Valley or the valley floor, Sierra Nevada, melt-out date, reservations, First Peoples, Tribal partners. "National Park Service" does the work, not "they".
- Serial commas, "US" without periods, "am" and "pm" in lowercase without periods, numerals with "%", lowercase common names of species unless they hold a name.
- A picture says what to do with "Select", "Press Play" or "Move the slider", what is "illustrated", and how much height is exaggerated.
- A caption links what can be seen in the park to what it means, in 60 to 90 words.
- Words such as "preliminary", "estimated" and "debated" stay where they are. Numbers, dates and quotations are never smoothed.
- Sentences may grow, so names in a picture ask `covered()` in `app/src/kit.js` where the headline lies, and `words()` keeps a name inside the picture. After longer sentences, run `tests/words.py`.
- Two places in the code go by words. If the words change, change them there too: `KINDS` in `app/src/field/all.js` finds the cards of a group by the headings on the subject pages, and `caption()` in `app/src/app.js` takes the sentence "Tap the dots to explore closer" out of the text beside a full picture.

## Tests

`tests/` drives the finished page in Chrome with Playwright. Set `G` to the path of the page and `OUT` to a folder for pictures.
`tests/four.sh TEST …` runs one test in four parts at the same time.

| Test | What it looks for |
|---|---|
| `content.py` | Every fact has a source, no link leads nowhere, no text is repeated or left over |
| `pages.py 390x780 dark shots` | Opens every page and picture: errors, things wider than the screen, letters below 15 pixels, empty tables |
| `cards.py 390x780 dark` | Opens every species card, by group, by tag and by address, and checks that the numbers add up |
| `late.py 0 4 slow` | The handbook as a website on a slow connection (`slow`, `fresh`, `press`) and on one that breaks (`broken`): nothing may land on the next page, and every page must open |
| `monkey.py` | Uses every control, and looks after each press for broken words, on the page and in drawings, and for a number that is none |
| `words.py 0 4 390x780 dark` | Uses every slider, list and button, and looks each time for words that lie on other words, are cut off, or stand below the edge, also those drawn on a canvas. Long sentences do this first on a phone |
| `leftovers.py 0 4 1366x768 light` | Uses the controls and compares each drawing with a clean one: old words or marks that were never wiped show up |
| `tools.py` | Quizzes, lists, search, program builder, saved facts, keyboard |
| `styles.py 390x780 dark` | “Styles of climbing”: each view, each slip, and the whole hunt “Which is it?” |
| `bridges.py 1366x768 light` | “Stone bridges”: every drawing, building step, bridge on the map, river, and photograph |
| `tree.py 1366x768 light` | The tree of life: presses hundreds of places on the wheel. A press must open a whole group, never skip past it to one species |
| `making.py 1366x768 light` | The film “How Yosemite formed”: every second of its timeline, every name, button, and key, and a browser that cannot play it |
| `prints.py` | Everything that prints, and how many pages it takes |
| `notes.py` | Old field notes: every address leads somewhere, each note opens, and no quotation holds a word that must not be shown |
| `no_3d.py` | A computer without 3D graphics still gets the page and a message |
| `other_browsers.py webkit 0 4` | Opens every page and picture in WebKit, the engine behind Safari, or in `firefox`. Add `phone` for the size of a phone and `press` to use every control |

Newest version, December 30, 2026: the tree of life on Plants and animals. A press on the wheel or on a name in it now opens the whole
group, and never leads past it to a single species; a group of up to 60 species names all of its members in the list. 3,098 species that
iNaturalist has from the park and no card is about were added as dots, 1,105 of them marked as not confirmed (`scripts/life/species_seen.csv`).
They have no place and no number of sightings. The search finds them too. The About page has a link to the one file on the website.
No fact, page, or address changed.

- Chrome: `pages.py` at 1366 x 768. `tree.py` at laptop, tablet, and phone size, `cards.py`, `content.py`, and `no_3d.py`: no troubles.
  Plants and animals and About in WebKit (laptop and phone) and Firefox: no troubles.

The version before it, December 27, 2026: a new film, “How Yosemite formed” (`making.1`), rendered in Blender (`app/src/making/`, `scripts/making/`,
`data/d_film.json`). It takes the place of the film that the browser drew. The website plays a sharper copy. No fact, page, or address
changed: 93 pages, 300 pages and pictures. The one file is now almost 100 million bytes: nothing large fits any more.

- Chrome: all of them at 1366 x 768 (light) and 390 x 780 (dark), no errors. `making.py`, `content.py`, `tools.py`, `prints.py`,
  `no_3d.py`, `late.py`, `words.py`, and `leftovers.py`: nothing new. The film in WebKit (laptop and phone) and Firefox: no troubles.

Before that, December 26, 2026: a new page, Yosemite’s stone bridges (`app/src/bridges/`), in Cultural history after Roads: eight bridges as photograph
and engineers' drawing, Stoneman Bridge built in ten steps, eleven bridges on the 3D map, a river under four bridges, and photographs from
1868 to 2001. 33 facts, two visitor questions, four trivia questions, and four dates on the timeline. Two captions of the photo archive were
corrected. 93 pages, 300 pages and pictures.

- Chrome: all of them at 1366 x 768 (light) and 390 x 780 (dark), no errors. `bridges.py`, `content.py`, `tools.py`, `prints.py`,
  `no_3d.py`, `late.py`, `words.py`, and `leftovers.py`: nothing new. The Stone bridges page in WebKit and Firefox: no troubles.

Before that: a new page, Meadows (`app/src/meadow/`), with four pictures from the park's wetland monitoring. The map of
all meadows, the film, and 14 facts moved there from the Plants page. The Plants page has three pictures from the weed surveys of 1998 and
1999 (`app/src/weeds/`). 34 more facts, three visitor questions, and four trivia questions. 295 pages and pictures.
The park border on the sightings maps of the species cards was upside down. It is corrected, and the data were cut out again (43,508 sightings).

- Chrome: all of them at 1366 x 768 (light) and 390 x 780 (dark), no errors. `weeds.py`, `notes.py`, `cards.py`, `content.py`, `tools.py`,
  `prints.py`, `no_3d.py`, `late.py`, `words.py`, and `leftovers.py`: nothing new. The Meadows and Plants pages in WebKit (laptop and phone)
  and Firefox: no troubles.

Before that: 307 more notes by early naturalists, travelers, and rangers, 340 in all (`app/src/notebook/`,
`data/d_notes.json`). They stand on 203 species cards, on people cards, and at the foot of 31 pages. The notebook on the Rangers page
(`rangers.2`) has a new form, and “Written on the spot” (`names.3`) is a new 3D map. Birds along eight roads now uses one exact number for each
bird and road. 288 pages and pictures.

- Chrome: all of them at 1366 x 768 (light) and 390 x 780 (dark), no errors. `notes.py`, `cards.py`, `people.py`, `content.py`, `tools.py`,
  `prints.py`, `no_3d.py`, `late.py`, `words.py`, and `leftovers.py`: nothing new. `rangers.2`, `names.3`, and `birds.7` in WebKit (laptop
  and phone) and Firefox: no troubles.

The version before it: what the great gray owl eats, on the Owl page (`owl.2` and `owl.3`; the later pictures moved by two), with 18
facts, a visitor question, three quiz questions, an activity, and a common mistake. 287 pages and pictures.

- Chrome: all of them at 1366 x 768 (light) and 390 x 780 (dark), no errors. `content.py`, `tools.py`, `prints.py`, `no_3d.py`, `late.py`,
  `words.py`, and `leftovers.py`: nothing new. The Owl page in WebKit (laptop and phone) and Firefox: no troubles.

The version before it: the North American Breeding Bird Survey on the Birds page. One road before and after the Rim Fire, birds
along eight roads on a model of the Sierra Nevada, and who was counting (`birds.6` to `birds.8`), with 11 facts, one tip, one visitor
question, and one common mistake. 285 pages and pictures.

- Chrome: all of them at 1366 x 768 (light) and 390 x 780 (dark), no errors. `content.py`, `tools.py`, `prints.py`, `no_3d.py`, `late.py`,
  `words.py`, and `leftovers.py`: nothing new. The three pictures in WebKit (laptop and phone) and Firefox: no troubles.

Six burn severity numbers on the Fire page were corrected after a second calculation (Foresta, patch sizes, the Washburn Fire, and seedlings).

The version before it: how hard Yosemite's fires burned, 1984 to 2023, on the Fire page. A 3D map with a year slider, 72 large
fires side by side, a third view in the picture about reburns, 13 facts, one visitor question, and one common mistake. The two new
pictures are `fire.3` and `fire.4`, so the pictures after them moved by two. 282 pages and pictures.

- Chrome: all of them at 1366 x 768 (light) and 390 x 780 (dark), no errors. `content.py`, `tools.py`, `prints.py`, `no_3d.py`, `late.py`,
  `words.py`, and `leftovers.py`: nothing new. The Fire page in WebKit (laptop and phone) and Firefox (without 3D): no troubles.

The version before it: every page sorted into its section again. Fire moved from Plants and animals to
Geology and climate. From space, Under the trees and One long line moved from Cultural history to Geology and climate, with the overview
“How to read Yosemite’s clocks”, their facts and one classroom task. The 1890s map and People now stand in the part Life in the park of
Cultural history, and the part The same ground through time is gone. Page addresses did not change. The five quiz questions about fire
belong to Geology and climate too. The wide tiles of that section are set in `app/page.css` (`.wall.of-land`). 280 pages and pictures.

- Chrome: all of them at 1366 x 768 (light) and 390 x 780 (dark), no errors. `content.py`, `tools.py`, `prints.py`, `no_3d.py`, and
  `late.py` on the Fire page: nothing new. The section openings and the moved pages in WebKit (laptop and phone) and Firefox: no troubles.

The version before it: the styles of climbing (`app/src/climbing/styles.js`, `styles_text.js`, `data/d_styles.json`,
`scripts/climbing/styles/`), a picture with four climbers rendered in Blender and a section of descriptions. 280 pages and pictures.

- Chrome: all of them at 1366 x 768 (light) and 390 x 780 (dark), no errors. `styles.py`, `climbers.py`, `content.py`, `tools.py`,
  `no_3d.py`, and `late.py` on the Climbing page: no troubles. The Climbing page in WebKit and Firefox with its controls: no troubles.

The version before it: 354 photographs from the park archives (`app/src/archive/`, `data/d_nps.json`,
`data/d_npsthumb.json`), with a page of their own and an album at the end of ten pages of Cultural history. Ten classroom tasks and three
tips that were lost when the sections were joined are back. 279 pages and pictures.

- Chrome: all of them at 1366 x 768 (light) and 390 x 780 (dark), no errors. `archive.py` (every photograph, in the albums and in the
  large view) at three sizes, `late.py` on seven of these pages, `content.py`, `tools.py`, `no_3d.py`: no troubles.
- The archive page and the ten pages with an album in WebKit (laptop and phone) and Firefox, with every control used: no troubles.
- The titles in the archive can hold slurs. They are not in this folder and must not be shown.

The version before it: the People page (`app/src/lives/`, `data/d_lives.json`), 58 cards of people with 39 public domain
portraits, and 13 portraits on the climber cards. 268 pages and pictures.

- Chrome: all of them at 1366 x 768 (light) and 390 x 780 (dark), no errors. `people.py` at three sizes, `climbers.py`, `content.py`,
  `tools.py`, `no_3d.py`: no troubles. `late.py` on this page and its neighbors, and every control of the page in WebKit and Firefox: no
  troubles. The earlier version of the same day was tested in full, see below.

The version before it: Living park, Key species and Sequoias became one section, Plants and animals, which opens on the
tree of life. Cultural history opens on the timeline and took over the pages of Time machine. The Climbing page has 40 cards of climbers.
The front page shows the park as a 3D map rendered in Blender (`scripts/render/park/`), and its old picture of snow and melt opens the Snow
page. The border of the block on the Rock page was corrected. 266 pages and pictures.

- Chrome: all of them at 1366 x 768 and 1366 x 650 and 768 x 1024 (light), 1024 x 768 and 390 x 780 (dark), no errors. `monkey.py`: 9,214
  presses, no errors. `cards.py` (every branch of the tree and all 364 cards, laptop and phone), `climbers.py`, `tools.py`, `content.py`,
  `no_3d.py`: no troubles. `words.py` at three sizes: what it still reports was there before.
- `late.py`: `slow`, `broken` and `press` on 56 pages and pictures. It found one error, in the hunt on the 1890s map in a browser without 3D
  graphics. That was repaired after the runs above, and the test was run again on that page and on the tree of life.
- WebKit (at 390 x 780) and Firefox: all of them, no errors. WebKit also took 202 presses on the front page, the tree, the timeline and
  Climbing. Firefox had no 3D graphics on the test machine. Safari itself has not been tried.
- `prints.py`: the printed facts of the Fire page take 8 pages, over the limit of 4. That is left as it is.

Later on December 24, 2026: the film windows (`app/src/films/`) and the maps of iNaturalist sightings on the species cards
(`app/src/field/sightings.js`, `data/d_inat.json`, `scripts/inat/`) were added: 268 pages and pictures.

- Chrome: all of them at 1366 x 768 and 390 x 780, no errors. `cards.py`: all 364 cards opened at three sizes. `monkey.py`: 9,573
  presses, no errors. `tools.py`, `content.py`, `no_3d.py`: no troubles. WebKit (at 390 x 780) and Firefox: all of them, no errors.
- The films are the only thing in the handbook that needs the internet. YouTube and nps.gov cannot be reached from the test machine, so a
  real film has not been played there. The windows were tested with stand-ins.
- Nothing about a species under HIDDEN or NEVER in `scripts/inat/species.py` is stored in the handbook, not even a count.

Version of December 24, 2026 (the park service wording of pull request 4, joined with seven pictures from government data): 267 pages
and pictures.

- Chrome: all of them at 1366 x 768 and 1366 x 650 (light), 1024 x 768, 768 x 1024 and 390 x 780 (dark), no errors. `monkey.py`:
  9,068 presses, no errors. `cards.py`: 364 cards in 11 groups, all open, the numbers add up. `tools.py`, `content.py`, `no_3d.py`: no
  troubles. `words.py` at four sizes: what it still reports was looked at and is meant to be so. `late.py`: `broken` on all pages, `slow`
  and `press` on 83 of them, no troubles; `fresh` was not run this time.
- WebKitGTK 2.52: all of them at 390 x 780, no errors, and 9,054 presses at 1366 x 768 without an error. The relief maps are drawn
  there. Safari itself, on an iPhone or a Mac, has not been tried.
- Firefox 162: all of them, no errors. It had no 3D graphics on the test machine, so the relief maps have not been seen there.
- Until December 23 `press.js` often pressed the names of the pictures first and then missed the controls of the open one. Now it uses
  the controls first and looks for broken words after each press.
- `monkey.py`, `late.py` and `other_browsers.py … press` need more than the 170 seconds that `four.sh` gives: run them in 6 parts with
  a longer limit.
- Firefox has to be the program itself, `FirefoxApp/firefox` in the conda package, not the script beside it.

`prints.py`: the printed facts of the Fire page take 6 pages, over the limit of 4. It is a long page, and that is left as it is.
Older results, December 22: 194 pages and pictures at five window sizes, light and dark, 4,676 presses, no errors, no requests to the internet.

## Open points

- Tribal partners have not reviewed the pages on first people. They should, before these are used in training.
- Findings marked preliminary should be read by a subject specialist before anyone puts them on a sign.
- "Yosemite Science 2026" is cited by title. A few of its numbers differ from the park's own pages: see `facts_v3.md`.
- Numbers for 2026 and 2027 (road rules, reservations, falcon counts) have to be checked again each spring.
