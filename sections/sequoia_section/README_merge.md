# Giant sequoias section: how to add it

Asked for by voice (2026-12-22, Pacific): a big, deep section on giant sequoias, its intro telling the
Galen Clark story and the sequoia on Park Service uniforms, pictures of cones, seeds per cone, and fire.

## Files
- `sequoia.js`: section intro (4 paragraphs), 6 quick numbers, 7 subject pages (3 to 4 paragraph intro and facts each,
  58 facts), program tips, visitor questions, myths, and the new source keys (other keys are already in `sources.js`).
- `photos/` and `photos.json`: CC0 and CC BY pictures from iNaturalist with photographer, license and link.
  `in_yosemite: false` pictures must keep "photographed outside the park" in the caption.
- Already in the handbook and reused: `d_pics.hero` sequoia, sequp, cone; `d_hist` r_clark, r_monarch, r_wawona, r_merced, r_grove.
- `preview.py` builds `Giant_sequoias_preview.html`; its FIG table says which picture goes on which page, with captions.

## Suggested merge
1. A tab group "Giant sequoias" of its own, with the seven pages in the order given.
2. Keep the id `sequoia` for the first page (put the section intro, glance and the existing hands-on scenes there)
   and remove the sequoia page from Key species, or leave a link. Many facts repeat the old page word for word,
   so saved facts should still be found (kept.js).
3. Keep the drawing of one cone's 200 seeds (`seeds()` in preview.py).
4. Add the questions and myths to questions.js and myths.js; skip ones already there.
5. Fire material stays here as well as on the Fire page: it was asked for in this section.

## Checked against what was asked
- Sequoia on "every badge": not so. The badge is a gold shield with the Interior buffalo seal. The sequoia is on the
  arrowhead patch; cones are on the hat band and belt. Not every employee wears the flat hat.
- "Every ranger": written as "a ranger who wears the flat hat".

## Not confirmed
- No specialist or tribal review. Native use of and names for the trees are left out: nothing solid was found.
- Cone photos were identified by eye from records tagged giant sequoia.
- "Raymond wrote the letter" rests on the handbook's existing sources (huth).
