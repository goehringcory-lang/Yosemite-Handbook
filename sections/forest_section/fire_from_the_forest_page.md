# Fire material that leaves the Forest page

For the thread that builds the Fire page (`fire_section/`). Asked for on December 22: everything about fire goes into the Fire section under Living park.

The Forest page becomes "Trees" and will not mention fire. Everything below is free for the Fire page. The facts are in the handbook's own format: `['The fact.', 'What stands behind it.', 'source keys']`. All keys without a note are already in `app/src/facts/sources.js`.

## 1. Facts that leave `facts/life.js` → `forest`

Take these as they are. I am deleting them from the forest page (old fact ids: `forest.f9`, `forest.f12`, `forest.f15`, `forest.f17`, `forest.f19`).

```js
['Big ponderosa pines are far more common where fire has come back.', 'Scientists found about 8 for every hectare where fire had returned and one for every two hectares where it had not. A hectare is about two football fields.', 'lutz'],
['In one plot near Crane Flat the count went from 1,545 living trees to 59.', 'Scientists counted in 2008 and again in 2013. A fire burned there in 2009. Most of the trees that died were small.', 'plots'],
['Drought did not kill every dead tree you see.', 'Much of the dead wood in the park’s 2022 forest survey was left by fire. That is our own reading of the data and it is not published.', 'health'],
['Without fire, incense-cedar and fir fill in the shade.', 'Their young can wait in the dark under big pines. Their share of the forest has grown since fires were stopped, around 1900.', 'silvcedar redfir'],
['Most lodgepole pines here open their cones without a fire.', 'In the Rocky Mountains many of them stay shut until one comes.', 'lodgepole'],
```

The number box `['1,545 to 59', 'living trees in one plot, before and after a fire']` in `glance` goes too.

## 2. Text that leaves `chapters.js` → `forest`

- **Opening line for a program:** "Put your back against the biggest tree you can reach. Guess how many fires it has lived through."
- **Story:** "Scientists visit the same trees here every five years. Same trees, same tags. They write down who is alive. At one plot near Crane Flat they counted 1,545 living trees in 2008. A fire came through. Five years later there were 59. That sounds like a disaster. But ask a different question: how many trees belonged there in the first place?"
- **Question to ask:** "Count the trees thicker than your arm-span, then the ones thinner than your leg. Which would you expect to survive a fire, and why?"
- **Numbers (`deep`):**
  - Large ponderosa pines: 8.1 per hectare where fire had returned and 0.5 where it had not (Lutz and others 2009, https://doi.org/10.1016/j.foreco.2009.03.009).
  - Hodgdon Meadow plot: 2,718 living trees in 2006, 506 in 2011 and 241 in 2016. Fire passed through in 2007 and again in 2013.
  - Much of the dead wood in the park's 2022 forest health survey is old fire kill, not new drought death (our own reading, preliminary).
- **How sure:** counts inside each plot are nearly complete. Each plot is about two football fields, and a few plots cannot stand for the whole park.
- **Tip (`care`):** "Before you say “drought”, look for burned bark and for beetle holes."

## 3. A myth and a visitor question

- `myths.js` line 289, "Drought killed all these dead trees" (points at `forest`). It names fire. Point it at `fire`, or I can keep it on Trees without the fire half. My advice: point it at `fire`.
- `questions.js` line 328, "Why are so many trees dead?" (points at `forest`). It stays with Trees. I am cutting its last sentence about fire and "because we kept fire out for a century".

## 4. The two old pictures (`stand`, `trees`)

`app/src/stages.js` lines 1318 to 1505, data `data/d_forest.json` (five USGS plots, every tree with position, thickness, species and the visits it was alive at). The `stand` picture did not work. Please do not bring that picture back. The numbers are still good as facts:

| Plot | Living trees at each visit | Fire |
|---|---|---|
| Crane Creek, ponderosa and incense-cedar, near Crane Flat | 1,545 in 2008, 59 in 2013 | 2009 |
| Hodgdon Meadow, ponderosa and incense-cedar | 2,718 in 2006, 506 in 2011, 241 in 2016 | 2007 and 2013 |

Source: USGS Sierra Nevada Forest Dynamics Plot Network, https://www.sciencebase.gov/catalog/item/6941c550d4be0266e9e22fa7 (key `plots`). All visits and counts are in `d_forest.json` (`p.CRCRPIPO`, `p.YOHOPIPO`: `y` years, `alive` living trees, `big` those two feet thick or more).

## 5. How each tree and shrub meets fire

From `species_research/trees_shrubs.md`. The new source keys are defined at the end of that file.

```js
['Even a ground fire can kill a lodgepole pine.', 'Its bark is very thin and often carries resin, which helps flames run up the trunk.', 'cones'],
['A knobcone pine holds its cones shut until a fire comes.', 'The cones stay on the tree for years. Heat opens them, and the seeds start new trees.', 'cones'],
['Thick bark helps old incense-cedars survive fire.', 'It can be 6 to 8 inches thick and holds little pitch.', 'cones'],
['A burned California nutmeg can sprout new branches from its trunk.', 'Few conifers can do that.', 'cones'],
['Bigleaf maple usually sprouts again from its base after a fire.', 'Buds at the root crown survive when the top is killed.', 'feisacemac'],
['Yosemite Valley used to be mostly open ground.', 'A 1939 park book says Native people lit spring fires to hold back young pines. After the burning stopped, the Valley went from about three-quarters open to nearly three-quarters forest.', 'cones'],
['Sugar pine is named for a real sugar.', 'Sweet white sap can ooze from fire scars. A 1939 park book says local Native people used it as medicine.', 'cones'],
['In 2023 blister rust turned up in fewer burned plots than unburned ones.', 'It was in 21 of 33 unburned sugar pine plots and 6 of 23 plots burned by the 2013 Rim Fire.', 'sugarstudy'],
['Sugar pines in Yosemite, Sequoia and Kings Canyon have been declining for about 30 years.', 'Long-term plots show it. A 2026 study names fire, blister rust and crowding as key drivers.', 'battles26'],
['In northern California, aspen stands grew back after wildfire.', 'Unburned stands shrank by about three-quarters from 1941 to 1993. Burned stands grew by 60 to 75%. The study was not in Yosemite.', 'brewen21'],
['Forests in western Yosemite are denser than they were in 1911.', 'Where there had been no recent fire, or only a light one, there were more trees. Pines made up more of the forest in 1911, and firs less.', 'collins11'],
['Fire kills buckbrush, and it comes back from seed.', 'Heat helps wake the seeds that were waiting in the soil.', 'feisceacun'],
['Fire often kills whiteleaf manzanita, and a new crop starts from seed.', 'Its hard seeds wait in the soil, and fire breaks their rest.', 'manzwhite'],
['Greenleaf manzanita can sprout again 10 days to 3 weeks after a fire.', 'Buds in a woody burl at its base survive the heat.', 'feisarcpat'],
['Mountain misery sprouts back from its roots after a fire.', 'Its resinous leaves burn easily and help carry the fire.', 'feischafol'],
['Fire helps mountain whitethorn.', 'It can sprout from its stump, and heat wakes its seeds.', 'feisceacor'],
['Native people burned hazel patches to get nuts and straight shoots.', 'Light fires roasted fallen nuts, and the next year’s shoots went into baskets. This is from hazel country in general, not only Yosemite.', 'feiscorcor'],
['Fire can clear the shrubs out of a long-unburned forest.', 'In a plot near Crane Flat, shrub cover fell from 15% to under 1% after a fire was set there.', 'lutz17'],
```

The two blister rust and decline facts have a tree half that I am keeping on the Trees page without the word fire (rust and crowding only). The nutmeg and knobcone facts carry no place, please keep it that way: both trees are on the park's list of rare plants.

## 6. Which tree leads where, if you want fire by forest type

The file is `data/d_trees.json` in this folder. Its `map` is the park's 1997 vegetation map on the handbook's own grid (1550 × 2025 cells of 40 m, box 242.5 to 304.5 km east, 4150 to 4231 km north, UTM zone 11), one byte for the tree that leads in each cell, packed with deflate and base64 (read it with `un()` from `data.js`). A value from 1 to 29 is the place in `order` plus 1; 40 water, 41 rock, 42 meadow and grass, 43 brush and willows, 44 young planted or returning conifers, 45 buildings and roads, 0 outside the park. Laid over your fire maps it answers "which tree's forest has burned, and how often" cell by cell.

Acres led in the park by the 1997 map: red fir 110,971; lodgepole 79,766; western white pine 67,689; Jeffrey pine 61,063; white fir 48,507; whitebark pine 43,200; mountain hemlock 41,476; ponderosa pine 39,421; juniper 22,767; canyon live oak 22,431; Douglas-fir 5,895; black oak 5,608; giant sequoia 329. Our own count from the park's map (National Park Service, https://irma.nps.gov/DataStore/Reference/Profile/1047770), not published.
