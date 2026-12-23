# The Astronomy tab

Eleven new pages beside Night sky, with 22 interactive sky pictures, season plans, questions and answers, common mistakes and sources.

![Six of the pages](preview.jpg)

## Add it

    python3 apply.py ../working_files_v3

Then rebuild with `app/assemble.py` and run `tests/content.py`.

The script copies `astro/` to `app/src/astro/` and joins it to these files: `facts/sources.js`, `facts/index.js`, `facts/intros.js`, `guide.js`, `questions.js`, `myths.js`, `app.js`, `night/scenes.js` (exports `skyIn`), `night/tour.js` (one sentence at the North Star stop) and `page.css` (the block from `astro.css`, between two marker comments). It is safe to run again. If a line it joins to has gone, it says so and changes nothing.

## Pages

| id | tab | what is on it |
|---|---|---|
| skyseasons | Seasons | why the sky changes, a sky wheel, Earth's orbit |
| skynorth | Dippers | the Dipper clock beside Yosemite Falls, the Dipper in three dimensions |
| skyspring | Arcturus | star hop through the spring sky, what a star's color says |
| skysummer | Summer Triangle | Vega, Deneb and Altair, brightness against distance |
| skydraco | Draco | star hop around the dragon, the wobble of the pole |
| skyfall | Fall sky | from the W to the Andromeda Galaxy, the winking star Algol |
| skymeteors | Meteor showers | the year of showers, a meteor watch with the walls and the Moon |
| skyplanets | Planets and Moon | the evening planets through 2027, the Moon's month |
| skystories | Star stories | one shape seen many ways, the weaver and the herdsman |
| skydeep | Deep space | how far the light has come, the lives of stars |
| skyprogram | Sky programs | a planner for any date, eyes in the dark, three season plans, two timed outlines, closing words, field kit |

Night sky gets a longer introduction. `guide.js` already has the Astronomy group.

## Checked

- `tests/content.py` passes with the pages added: no bad source keys and no punctuation faults.
- The page checks of `tests/pages.py`, run on the 28 astronomy pages and pictures at 1366×768 and 390×844: no errors.
- Screenshots looked over on a laptop size, a phone size and the dark theme.
- Times and positions are for 2027 from the Valley school ball field, worked out with the night sky code and the elevation data, without trees.

## Not checked

- Firefox, Safari and a real phone.
- The sightlines on the ground. From the middle of the ball field Polaris comes out just behind the rim, so it is worth a look on the first clear night.
