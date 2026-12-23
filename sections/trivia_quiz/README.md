# Trivia quiz for Program development

A new page, `trivia` ("Trivia"), after Train your eye. 268 questions in five subjects that match the handbook's
sections. Ten at a time, four answers each. After an answer the fact appears with its sources and a Keep button.
Missed questions come back. Leaving for another page and returning carries on the same round.

## Add it
1. Copy `app/src/trivia.js`, `trivia_questions.js` and `trivia_snapshots.js` into `app/src/`.
2. Copy `scripts/trivia_snapshots.mjs` into `scripts/`.
3. Make the small edits in `shared_edits.patch` (`patch -p1 --dry-run < shared_edits.patch` from the working files).
   It was made against working_files_v3 as of 9:43 PM Pacific on Dec 22, before the tab renames, so check by hand if it fails:
   - `learn.js`: import `TRIVIA_SCENES, TRIVIA_TOOL`; add `TRIVIA_TOOL` to `PROGRAMS` after `eye`; add `...TRIVIA_SCENES` to `LS`.
   - `quiz.js`: `quiz()` takes `o.got`, so a half-finished round carries on. Other quizzes behave as before.
   - `about.js`: add `yg-trivia` to the "Forget everything" keys.
   - `facts/tools.js`: add `TOOL.trivia`; in `GROUP.prog.what`, "a picture quiz" becomes "two quizzes".
   - `style.css`: the `.qz-r .fact` and `.tv-miss` rules.
   - `tests/tools.py`: add `("trivia", "")` to the quizzes it plays.

## Run this after facts change
`node scripts/trivia_snapshots.mjs`

Each question names its fact by page and first words. 47 name species-research facts that were not in the handbook
yet; those show a copy from `trivia_snapshots.js` until the handbook has a fact that starts the same way.

- `NO FACT`: a fact was rewritten. That question is left out of the quiz until its first words are fixed in
  `trivia_questions.js`. Bear, Sequoia, Climbing, Trees and Ecology rewrites are the likely cases.
- `COPY`: still showing the research copy. After the species merge, check these: if a fact was merged with new
  wording, point the question at it.
- `MOVED`: fine, found on another page. A species fact that moves to a new page keeps working as long as its first
  words stay the same.

## Two handbook statements worth checking
- "Only one of Yosemite's 13 snakes is venomous": the reptile research says the night snake and Sierra gartersnake
  have mild venom. The question asks which one is dangerous to people.
- "The largest bat in North America lives here": southern Mexico has a larger bat, so "in the United States" may be
  safer. The question only asks for the largest of the park's bats.

## Tested on a copy
`content.py` clean; `tools.py` 0 troubles with trivia added; full rounds in Chrome at 1366x768 and 390x780 dark with
no errors, no sideways scroll and no text under 15px; Forget everything clears it; search finds it.
`pages.py` and `monkey.py` were not run.
