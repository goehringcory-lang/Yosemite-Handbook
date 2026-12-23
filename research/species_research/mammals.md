# Yosemite mammals for the handbook

Written 23 December 2026. It covers 69 kinds of mammals, all 17 bats included, out of the park’s roughly 90. Two of them, the grizzly and the tule elk, are gone. No handbook file was changed.

## Read first (for the merge)

- **Facts** are in the README format, ready to paste. Every one is new, meaning I did not find it in `facts_and_sources.md`.
- **Source keys:** existing keys are reused. New ones are at the end in `sources.js` format.
- **Why tags:** Key = matters to the food web or the forest. At risk = listed or declining. Sierra = lives mainly or only in the Sierra Nevada. History = part of the park’s past. Asked = visitors ask about it.
- **Status:** FE / FT = federally endangered / threatened. CE / CT = state endangered / threatened. CSC = California species of special concern. CFP = California fully protected. From the [NPS special status list](https://www.nps.gov/yose/learn/nature/ss-animal-species.htm) (updated 4 March 2026) unless another key is given.
- **Places:** for rare and protected animals I give only elevation, habitat or county.
- **Elevations dated 1915–20** come from Grinnell & Storer. Their survey strip ran from the San Joaquin Valley to Mono Lake, wider than the park, and several animals have moved since. Keep the date when you use them.

### Fix or check before merging

1. **Red fox:** two NPS pages still say “proposed endangered”. It was listed as federally endangered in 2021 (`fwsfox`).
2. **Wolverine:** NPS pages say “proposed threatened”. It was listed as threatened in November 2023 (`fwswolv`).
3. **Special status count:** the NPS mammals page says 17 mammals, the special status list names 15. Quote neither.
4. **Gray wolf:** a September 2026 executive order asked for a decision on federal delisting by 3 December. [As of 15 December](https://biologicaldiversity.org/w/news/press-releases/letter-urges-interior-secretary-to-increase-protections-for-endangered-mexican-wolves-2026-12-15/) no decision had been announced. State protection stays either way.

## At a glance

| Animal | Why | Status | In the handbook now |
|---|---|---|---|
| American black bear | Key, History, Asked | not listed | own page |
| Mule deer | Key, Asked | not listed | shared page |
| Mountain lion | Key, Asked | not listed | shared page |
| Sierra Nevada bighorn sheep | At risk, Sierra, History | FE, CE, CFP | own page |
| Bobcat | Key, Asked | not listed | one mention |
| Coyote | Key, Asked | not listed | one mention |
| Gray wolf | At risk, History, Asked | FE, CE | one fact |
| Grizzly bear | History, Asked | gone | two sentences |
| Tule elk | History | gone from the park | one fact |
| Sierra Nevada red fox | At risk, Sierra, Asked | FE, CT | section |
| Gray fox | Key, Asked | not listed | one mention |
| Pacific fisher | At risk, Sierra, Asked | FE, CT | own page |
| Pacific marten | Key, Asked | not listed | one mention |
| California wolverine | At risk, History, Asked | FT, CT | one fact |
| American badger | At risk, Key | CSC | no |
| Ringtail | At risk, History, Asked | CFP | no |
| Raccoon | Asked | not listed | no |
| Striped and spotted skunks | Asked | not listed | no |
| Long-tailed weasel and ermine | Key, Asked | not listed | no |
| River otter | Asked (newcomer) | not listed | no |
| California ground squirrel | Key, Asked | not listed | one fact |
| Belding’s ground squirrel | Key, History, Asked | not listed | no |
| Golden-mantled ground squirrel | Asked | not listed | no |
| Western gray squirrel | Key, Asked | not listed | no |
| Douglas squirrel | Key, History, Asked | not listed | a few facts |
| Flying squirrel | Key, Asked | not listed | one mention |
| Yellow-bellied marmot | Key, Asked | not listed | one mention |
| Six chipmunks | Sierra, At risk, Asked | not listed | alpine only |
| American pika | At risk, Asked | not listed | own page |
| White-tailed jackrabbit | At risk, Sierra | CSC | no |
| Sierra Nevada snowshoe hare | At risk, Sierra | CSC | no |
| Pocket gophers, voles, deer mouse, woodrats | Key, Asked | not listed | no |
| Mountain beaver | At risk, Asked | CSC | no |
| Porcupine | At risk, Asked | not listed | no |
| Mount Lyell shrew | At risk, Sierra, History | CSC | no |
| Water shrew, montane shrew, mole | Key | not listed | one shrew fact |
| 17 bats | Key, At risk, Asked | 5 are CSC | own page |

## 1. Big animals

### American black bear, *Ursus americanus*
- **Why:** Key, History, Asked.
- **Status:** not listed.
- **Where:** in 1915–20, seldom above 9,000 or below 2,000 feet (`grinnell`).
- **Recognize:** often brown, blond or cinnamon, not black (already in the handbook).

```js
['Yosemite’s black bears used developed areas more, and were more active by day, when the park closed for three months in 2020.', 'Researchers followed 30 bears with GPS collars from 2014 to 2022.', 'green26'],
['In ordinary years, black bears near developed areas range more widely and are more active at night.', 'The same GPS study found this.', 'green26'],
['In 1915 to 1920, black bears here seldom went above 9,000 feet or below 2,000.', 'That is what Joseph Grinnell’s team recorded on the west side of the Sierra Nevada.', 'grinnell'],
```

### Mule deer, *Odocoileus hemionus*
- **Why:** Key (main prey of the mountain lion), Asked.
- **Status:** not listed.
- **Where:** in 1915–20, summer mostly 3,500 to 8,500 feet, winter mostly below 5,500 (`grinnell`).
- **Recognize:** very large ears (already in the handbook).

```js
['Yosemite’s mule deer move down the mountain when snow comes.', 'In 1915 to 1920 they summered mostly from 3,500 to 8,500 feet and wintered mostly below 5,500.', 'grinnell'],
['A mule deer cannot feed where the brush stands in snow more than about a foot and a half deep.', 'Grinnell’s team found that brush and snow depth decided where deer could live.', 'grinnell'],
```

### Mountain lion, *Puma concolor*
- **Why:** Key (top hunter), Asked.
- **Status:** not listed here; sport hunting banned (already in the handbook).
- **Where:** where the deer are (`grinnell`).
- **Recognize:** very large tan cat with a long, slender tail and blackish tail tip (`grinnell`).

```js
['Mountain lions follow Yosemite’s deer up and down the mountain with the seasons.', 'Grinnell’s team wrote that the lion’s range surely shifts with the deer.', 'grinnell'],
['Young black oaks have been scarce near the Yosemite Valley visitor center, perhaps because mountain lions stay away from crowds.', 'A 2008 study found about 2 oaks per hectare grown since 1920 within 2.5 miles, and 20 farther out. The lion explanation is a hypothesis.', 'ripple08'],
```

### Sierra Nevada bighorn sheep, *Ovis canadensis sierrae*
- **Why:** At risk, Sierra, History, Asked.
- **Status:** FE, CE, CFP.
- **Where:** the high crest, 10,000 to 14,000 feet in summer (`bighorn`).
- **Recognize:** rams carry heavy horns that keep growing (`bighorn`).
- No new facts. The handbook’s page covers it.

### Bobcat, *Lynx rufus*
- **Why:** Key (hunter of rodents and rabbits), Asked.
- **Status:** not listed.
- **Where:** foothills to about 6,500 feet, Yosemite Valley included (1915–20, `grinnell`).
- **Recognize:** short black-tipped tail, tufted ears, spotted or barred belly and inner legs; 8 to 19 pounds (`grinnell` `bobcatblog`).

```js
['A bobcat has a very short tail with a black tip, and black tufts on its ears.', 'Its belly and the insides of its legs are spotted or barred.', 'bobcatblog grinnell'],
['A bobcat’s coat is reddish brown in summer and gray in winter.', '', 'grinnell'],
['Bobcats are often out in daylight.', 'Grinnell’s team wrote that visitors were likely to catch sight of one.', 'grinnell'],
['Bobcats eat mostly rabbits and rodents, such as ground squirrels, woodrats and pocket gophers.', '', 'bobcatblog'],
```

### Coyote, *Canis latrans*
- **Why:** Key, Asked (mistaken for a wolf).
- **Status:** not listed.
- **Where:** almost everywhere; high-country animals came down to about 3,500 feet in winter (1915–20, `grinnell`).
- **Recognize:** looks like a large collie, with big upright ears and a bushy black-tipped tail carried low when running (`coyotenps` `grinnell`).

```js
['A running coyote holds its tail down.', 'A wolf holds its tail straight out, and a dog holds it up.', 'coyotenps'],
['A coyote weighs about 25 to 35 pounds and eats mostly rabbits and rodents.', 'It also takes fish, frogs, insects, snakes, deer and fruit.', 'coyotenps'],
['Yosemite’s rangers and trappers once called the big gray mountain coyote a “gray wolf”.', 'Grinnell’s team wrote that it was certainly a coyote.', 'grinnell'],
```

### Gray wolf, *Canis lupus*
- **Why:** At risk, History, Asked.
- **Status:** FE and CE as of December 2026 (`cdfwwolf`). See item 4 above.
- **Where:** no pack listed near the park; single wolves have been recorded in the counties next to it (`wolves26`).
- **Recognize:** up to 120 pounds, 26 to 34 inches at the shoulder, grizzled gray to black, tail straight or hanging and never curled (`cdfwwolf`).

```js
['A gray wolf can weigh up to 120 pounds, several times as much as a coyote.', 'A coyote weighs about 25 to 35 pounds.', 'cdfwwolf coyotenps'],
['Gray wolves are native to California and were probably gone by the 1920s.', 'They started coming back on their own in late 2011, when a wolf walked in from Oregon.', 'cdfwwolf'],
['The gray wolf called OR93 reached western Tuolumne County in March 2021.', 'He was found dead that November in Kern County, apparently hit by a vehicle.', 'wolves26'],
['Gray wolves were detected in Mono County, just east of Yosemite, in 2026.', 'The state lists two young males there in March and April, and a female that passed through in April and May.', 'wolves26'],
['As of December 2026, the gray wolf is listed as endangered under both California and federal law.', 'The state began a five-year review of its listing that month.', 'cdfwwolf wolfreview'],
```

### Grizzly bear, *Ursus arctos*
- **Why:** History, Asked.
- **Status:** gone. The last one in this region was shot in the early 1920s (already in the handbook).
- **Recognize:** dark brown, sometimes with pale-tipped hairs on the back (`grinnell`).

```js
['Grizzly bears were called “silver-tips” because some had pale ends on the long hairs of their backs.', 'Grinnell’s team recorded the name.', 'grinnell'],
['A 2026 bill to study bringing grizzly bears back to California did not pass.', 'Senate Bill 1305 was stopped in an Assembly committee in August 2026.', 'grizzlybill'],
```

### Tule elk, *Cervus canadensis nannodes*
- **Why:** History. A small herd lived in a Valley paddock from 1921 to 1933. The handbook’s fact covers it; nothing new.

## 2. Hunters

### Sierra Nevada red fox, *Vulpes vulpes necator*
- **Why:** At risk, Sierra, Asked.
- **Status:** FE (`fwsfox`), CT.
- **Where:** high country: red fir and lodgepole forest, alpine rock and meadows (`redfoxbio`).
- **Recognize:** small and slim, narrow muzzle, big pointed ears, long bushy tail with a white tip (`redfoxbio`).

```js
['The Sierra Nevada red fox is not always red.', 'It can also be black or silver.', 'redfoxbio'],
['A Sierra Nevada red fox weighs only about 4.5 to 9 pounds, less than the red foxes of the lowlands.', '', 'redfoxbio'],
['A Sierra Nevada red fox carries its long, white-tipped tail close to the ground.', 'The tops of its ears and its shins are dark brown, and its chest and belly are white.', 'redfoxbio'],
['The Sierra Nevada red fox was listed as federally endangered in 2021.', 'The US Fish and Wildlife Service then estimated only about 18 to 39 of them.', 'fwsfox'],
['Wildfire, drought, coyotes and breeding with foxes brought from elsewhere all threaten the Sierra Nevada red fox.', 'So does a drop in the number of its prey.', 'fwsfox'],
```

### Gray fox, *Urocyon cinereoargenteus*
- **Why:** Key (common brush-country hunter), Asked.
- **Status:** not listed.
- **Where:** mostly chaparral, up to the floor of Yosemite Valley (1915–20, `grinnell`).
- **Recognize:** iron-gray back, black stripe to the tail tip, rusty-yellow sides and legs; 7 to 10 pounds (`grinnell`).

```js
['The gray fox can climb trees.', 'It is the only member of the dog family in North America that does, to raid nests or escape danger.', 'ziongrayfox'],
['A gray fox has a black stripe down its back and along its tail to the tip.', 'A red fox’s tail ends in white.', 'grinnell redfoxbio'],
['Gray foxes spread to many more places in the southern Sierra during the drought of 2012 to 2015.', 'Camera surveys south of the Merced River estimated them at 37% of sites in 2012 and 62% in 2015.', 'tucker26'],
```

### Pacific fisher, *Pekania pennanti*
- **Why:** At risk, Sierra, Asked.
- **Status:** FE (southern Sierra population), CT.
- **Where:** forest with big old trees that have holes (`fishers`).
- **Recognize:** dark forest hunter in the weasel family, about as big as a house cat (already in the handbook).

```js
['Pacific fishers held steady in the southern Sierra through the drought of 2012 to 2015.', 'Camera surveys south of the Merced River found them at about 39% of sites in 2002 and 37% in 2015.', 'tucker26'],
```

### Pacific marten, *Martes caurina*
- **Why:** Key, Asked (mistaken for a fisher).
- **Status:** not listed.
- **Where:** 8,000 to 10,350 feet, mostly in rock slides in summer (1915–20, `grinnell`).
- **Recognize:** house-cat size but slimmer, brown, buff or orange throat patch, bushy tail (`grinnell`).

```js
['A marten is about the size of a small house cat but slimmer, with a bushy tail half as long as its head and body.', 'It is brown, with a buff or orange patch on its throat.', 'grinnell'],
['A marten stays brown all winter.', 'Yosemite’s weasels, its smaller cousins, can turn white.', 'grinnell'],
['In summer Yosemite’s martens live mostly in the high rock slides.', 'In 1915 to 1920 Grinnell’s team found them only between 8,000 and 10,350 feet.', 'grinnell'],
['A marten eats mostly meat.', 'In a study of southern Sierra martens, animals with backbones made up about 71% of the diet.', 'smith24'],
```

### California wolverine, *Gulo gulo luscus*
- **Why:** At risk, History, Asked.
- **Status:** FT (`fwswolv`), CT.
- **Where:** the highest, most remote country; the 1915 animals were at 10,000 to 11,000 feet (`grinnell`).
- **Recognize:** like a heavy dog with short legs and big feet; yellowish brown, darker on the lower back (`grinnell`).

```js
['A wolverine is built like a heavy dog, with short legs, big feet and a short tail.', 'Grinnell’s team gave its weight as 17 to 25 pounds.', 'grinnell'],
['In July 1915, Grinnell’s team trapped two wolverines high in Yosemite.', 'A female and a male were caught on two days running, at about 10,000 to 11,000 feet.', 'grinnell'],
['The wolverine has been federally listed as threatened since 2023.', 'The US Fish and Wildlife Service published the decision that November.', 'fwswolv'],
```

### American badger, *Taxidea taxus*
- **Why:** At risk, Key (digger).
- **Status:** CSC.
- **Where:** open ground with soil to dig, up to 10,350 feet (1915–20, `grinnell`).
- **Recognize:** low, flat body, white stripe from nose over head, black cheek patch; about 9 to 17 pounds (`grinnell`).

```js
['A badger has a white stripe from its nose over its head, and a black patch on each white cheek.', 'It is low and flat, with long, strong claws for digging.', 'grinnell'],
['Badgers live from the low country to high in the mountains.', 'In 1915 to 1920 Grinnell’s team recorded them up to 10,350 feet.', 'grinnell'],
```

### Ringtail, *Bassariscus astutus*
- **Why:** At risk (protected), History, Asked.
- **Status:** CFP.
- **Where:** rocky, brushy places near streams in the foothills; recorded once on the Valley floor (1915–20, `grinnell`).
- **Recognize:** black and white banded tail as long as its body, white around the eyes (`grinnell`).

```js
['Miners called the ringtail the “miner’s cat”.', 'Many gold-seekers in the Sierra kept one loose in the cabin to catch mice.', 'grinnell'],
['A ringtail has a long tail banded in black and white, and white around its eyes.', 'Its tail is about as long as its body, and it weighs about 2 pounds.', 'grinnell'],
['A ringtail can climb most walls.', 'Its claws can be partly pulled in, and it comes out only at night.', 'zionring'],
['Ringtails became more common in the southern Sierra between 2002 and 2015.', 'Camera surveys south of the Merced River found them at about 14% of sites, then 26%.', 'tucker26'],
['The ringtail is a fully protected animal in California.', '', 'ssanimals'],
```

### Raccoon, *Procyon lotor*
- **Why:** Asked (campgrounds).
- **Status:** not listed.
- **Where:** lower elevations, Yosemite Valley included today (`mrpdeis`).
- **Recognize:** black mask and ringed tail (common knowledge; **not sourced here**).

```js
['Raccoons are listed in Yosemite Valley today, but Grinnell’s team did not record them there a century ago.', 'Their records stopped at El Portal and Hazel Green. This comparison is ours.', 'grinnell mrpdeis'],
```

### Western spotted skunk, *Spilogale gracilis*, and striped skunk, *Mephitis mephitis*
- **Why:** Asked.
- **Status:** not listed.
- **Where:** both reached Yosemite Valley in 1915–20; the spotted skunk mostly lower (`grinnell`).
- **Recognize:** spotted is small with spots and broken stripes; striped has two white stripes down the back (`grinnell`).

```js
['A spotted skunk does a handstand before it sprays.', 'It can also climb trees.', 'sagu'],
['A spotted skunk is smaller than a ground squirrel, and black with white spots and short, broken stripes.', 'In 1915 to 1920 a few reached the floor of Yosemite Valley, on the warm north side.', 'grinnell'],
['A striped skunk can spray more than 10 feet.', '', 'sagu'],
```

### Long-tailed weasel, *Neogale frenata*, and American ermine, *Mustela richardsonii*
- **Why:** Key (hunters of mice and voles), Asked.
- **Status:** not listed.
- **Where:** long-tailed weasel common in the Valley and higher; ermine recorded at 9,200 to 10,350 feet (1915–20, `grinnell`).
- **Recognize:** brown above and pale below in summer; black tail tip (`grinnell`).

```js
['In winter Yosemite’s long-tailed weasel turns solid white, but the end of its tail stays black.', 'In summer it is brown above and creamy yellow below.', 'grinnell'],
['Long-tailed weasels are active all year and are often seen in Yosemite Valley.', 'Grinnell’s team called the weasel a fearless animal.', 'grinnell'],
['The American ermine, a tiny white-bellied weasel, weighs only about 2 ounces.', 'Grinnell’s team called it “our smallest carnivore” and recorded it at 9,200 and 10,350 feet in 1915.', 'grinnell mddermine'],
```

### North American river otter, *Lontra canadensis*
- **Why:** Asked; a newcomer that eats a rare frog.
- **Status:** not listed.
- **Where:** rivers and lakes.
- **Recognize:** long narrow body, flat head, webbed feet, long strong tail (`lavootter`).

```js
['River otters were first seen in Yosemite in 2014.', 'They may have moved in as water ran low elsewhere during the drought.', 'otteryc'],
['A river otter has webbed feet, a long, narrow body and a long, strong tail.', 'It weighs 11 to 31 pounds.', 'lavootter'],
['River otters eat the endangered Sierra Nevada yellow-legged frog.', 'Scientists do not yet know what otters will mean for the frogs’ comeback.', 'otteryc nps2025'],
['Scientists are tracing Yosemite’s river otters with cameras, droppings and DNA from the water.', '', 'otteryc nps2025'],
```

## 3. Squirrels and chipmunks

### California ground squirrel, *Otospermophilus beecheyi*
- **Why:** Asked (the one seen most), Key (prey).
- **Status:** not listed.
- **Where:** open ground up to about 8,000 feet (1915–20, `grinnell`).
- **Recognize:** yellowish brown, grizzled white shoulders with a dark wedge between, no side stripes (`grinnell`).

```js
['A California ground squirrel wears grizzled white patches on its shoulders, with a dark wedge between them.', 'Its sharp alarm note sounds like “clink”.', 'grinnell'],
['California ground squirrels that live where snow lies sleep through much of the winter.', 'In 1920 those in Yosemite Valley first came out about the middle of March.', 'grinnell'],
['Rodents here can carry plague, so never feed or touch a squirrel or chipmunk.', 'The park says wild rodents are the main source of plague in California. In 2015 two campgrounds were closed and treated.', 'nphealth plague15'],
```

### Belding’s ground squirrel, *Urocitellus beldingi*
- **Why:** Key (meadow prey), History (a classic study), Asked.
- **Status:** not listed.
- **Where:** high meadows, to 11,500 feet and a little higher (1915–20, `grinnell`).
- **Recognize:** stands upright like a stake; smaller than the California ground squirrel, shorter tail; a string of shrill whistles (`grinnell`).

```js
['Belding’s ground squirrel is nicknamed the “picket pin” for the way it stands bolt upright to watch for danger.', '', 'grinnell'],
['A well-known study near Tioga Pass concluded that Belding’s ground squirrels give alarm calls mainly to help relatives.', 'Paul Sherman watched marked squirrels there from 1974 to 1976.', 'sherman77'],
['Belding’s ground squirrels have vanished from 42% of the California places where they were once recorded.', 'Researchers checked 74 old sites. The squirrel did better where people add food or water, as at campgrounds and fields.', 'morelli12'],
```

### Golden-mantled ground squirrel, *Callospermophilus lateralis*
- **Why:** Asked (mistaken for a chipmunk).
- **Status:** not listed.
- **Where:** from about 5,500 feet up through the lodgepole forest (1915–20, `grinnell`).
- **Recognize:** coppery head, one white stripe edged with black on each side, no face stripes (`grinnell` `yellgmgs`).

```js
['A golden-mantled ground squirrel has no stripes on its face, but a chipmunk does.', 'Both have striped backs, so check the face.', 'yellgmgs grinnell'],
['The golden-mantled ground squirrel has a coppery-gold head and neck.', 'Each side of its back carries a broad white stripe edged in black.', 'grinnell'],
['The lowest home of the golden-mantled ground squirrel moved up about 800 feet in a century.', 'The resurvey of Grinnell’s sites measured it.', 'moritzrep'],
```

### Western gray squirrel, *Sciurus griseus*
- **Why:** Key (acorns and pine seeds), Asked.
- **Status:** not listed.
- **Where:** oak and pine forest of the foothills and lower mountains, the Valley included (`grinnell`).
- **Recognize:** large, all gray above, white below, broad bushy tail edged white (`grinnell`).

```js
['The western gray squirrel is gray above and pure white below, with a long, broad tail edged in white.', 'Its call is a hoarse, slow cough.', 'grinnell'],
['In October 1914, Grinnell’s team worked out that more than 4,000 gray squirrels lived on the floor and lower slopes of Yosemite Valley.', 'By spring 1916 there were far fewer on the floor.', 'grinnell'],
```

### Douglas squirrel (chickaree), *Tamiasciurus douglasii*
- **Why:** Key (cuts cones, spreads sequoia seed), History (Muir), Asked.
- **Status:** not listed.
- **Where:** conifer forest and sequoia groves.
- **Recognize:** small and dark, reddish back, black side line, pale belly (`grinnell`).

```js
['The Douglas squirrel does not hibernate.', 'It cuts cones while they are still green and stores them for winter.', 'npsdouglas grinnell'],
['A Douglas squirrel is dark brown above, with a black line along each side and a pale belly.', '', 'grinnell'],
['John Muir called the Douglas squirrel “the wildest animal I ever saw”.', 'He also called it “a fiery, sputtering little bolt of life”.', 'muirmts'],
['John Muir reckoned that Douglas squirrels handle more than half of all the cones ripened in the Sierra.', 'His words were “probably over fifty per cent”.', 'muirmts'],
```

### Flying squirrel, *Glaucomys oregonensis*
- **Why:** Key (owl prey), Asked (a surprise to most people).
- **Status:** not listed.
- **Where:** conifer and black oak forest, Yosemite Valley included; night only (`grinnell`).
- **Recognize:** big eyes, flat furry tail, gray above and white below, gliding skin (`grinnell`).
- **Name:** older lists say northern flying squirrel. See “Not confirmed”.

```js
['Yosemite has a squirrel that glides through the night: the flying squirrel.', 'It spends the day in tree holes and comes out after dark.', 'grinnell'],
['Grinnell’s team wrote that “a considerable population” of flying squirrels lived right in Yosemite Valley.', 'They used mostly black oaks and red firs.', 'grinnell'],
['A flying squirrel weighs only about 4 to 6 ounces.', 'It glides on a furry fold of skin that stretches between its front and back legs.', 'grinnell'],
['Yosemite’s flying squirrel is now counted as Humboldt’s flying squirrel, a species named in 2017.', 'Grinnell knew it as the Sierra form of the northern flying squirrel.', 'mddflying flythesis humboldtfs'],
```

### Yellow-bellied marmot, *Marmota flaviventris*
- **Why:** Key (high-country prey), Asked.
- **Status:** not listed.
- **Where:** rocks beside high meadows, 7,500 to 11,500 feet (1915–20, `grinnell`).
- **Recognize:** stout, grizzled yellowish brown, yellow feet, narrow pale band across the face (`grinnell`).

```js
['A marmot’s loud, sharp whistle is a warning, and other marmots may pass it on.', '', 'grinnell'],
['Marmots sleep through the whole winter in their dens.', 'Unlike the pika, they are not known to store food for it.', 'grinnell'],
['The yellow-bellied marmot is the largest member of the squirrel family in Yosemite, at about 5 pounds.', '', 'grinnell mammals'],
['A marmot often sprawls in the sun on a flat rock beside its burrow, watching for danger.', '', 'grinnell'],
```

### Six chipmunks, *Neotamias* (also written *Tamias*)
- **Why:** Sierra (the alpine chipmunk lives nowhere else), At risk (climate), Asked.
- **Status:** not listed.
- **Recognize:** all have stripes on back and face.

| Chipmunk | Scientific name | Where in 1915–20 | Clue |
|---|---|---|---|
| Merriam’s | *N. merriami* | up to about 5,000 feet; the only one then on the Valley floor | large, dull |
| Long-eared | *N. quadrimaculatus* | 5,000 to 7,300 feet | big white spot behind each ear |
| Shadow (Allen’s) | *N. senex* | 6,200 to 7,700 feet, thickets | stays low in brush and logs |
| Lodgepole | *N. speciosus* | 6,200 to 10,350 feet | climbs high into trees |
| Yellow-pine | *N. amoenus* | then east of the crest; now also at the crest (`moritzrep`) | **field mark not checked** |
| Alpine | *N. alpinus* | mostly above 8,500 feet, among rocks | smallest and palest |

```js
['Yosemite has six kinds of chipmunk.', 'They are Merriam’s, long-eared, shadow, lodgepole, yellow-pine and alpine. The resurvey added the yellow-pine to the park’s list.', 'grinnell moritzrep'],
['The alpine chipmunk lives nowhere but the high Sierra Nevada.', '', 'rubidge12 bi19'],
['The alpine chipmunk is the smallest and palest chipmunk in Yosemite and lives mostly among rocks.', 'In 1915 to 1920 it was seldom found below 8,500 feet.', 'grinnell'],
['The long-eared chipmunk has a large, clear white spot behind each ear.', '', 'grinnell'],
['As Yosemite warmed, the alpine chipmunk retreated upslope and lost genetic variety.', 'Its lower-living relative, the lodgepole chipmunk, held its range.', 'rubidge12'],
['Alpine chipmunks have split into more separate groups than they had a century ago.', 'Genetic tests found two clusters in old museum specimens and six in modern animals.', 'bi19'],
['The shadow chipmunk was common a century ago, but the resurvey found it at only one place.', '', 'moritzrep'],
```

## 4. Pika and hares

### American pika, *Ochotona princeps*
- **Why:** At risk (heat), Asked.
- **Status:** not listed.
- **Where:** broken rock, about 7,700 to 12,000 feet (1915–20, `grinnell`).
- **Recognize:** small, round ears, no visible tail, sharp squeak (`pika`).

```js
['A pika is about 7 to 8 inches long, with round ears and no tail that you can see.', 'It weighs about 5 to 6 ounces.', 'pika'],
['Yosemite’s pikas live in piles of broken rock in the high country.', 'In 1915 to 1920 Grinnell’s team found them from about 7,700 to 12,000 feet.', 'grinnell'],
```

### White-tailed jackrabbit, *Lepus townsendii*
- **Why:** At risk, Sierra high country.
- **Status:** CSC.
- **Where:** open high country, up to about 12,000 feet (`grinnell`).
- **Recognize:** large, black-rimmed ears, white tail; pale brown in summer, white in winter (`grinnell` `yelljack`).

```js
['The white-tailed jackrabbit turns pure white in winter.', 'Its tail and feet are white all year.', 'grinnell'],
['Yosemite’s white-tailed jackrabbit has been found up to about 12,000 feet.', 'Its furry feet earned it the nickname “snowshoe rabbit”, though the snowshoe hare is a different animal.', 'grinnell'],
```

### Sierra Nevada snowshoe hare, *Lepus americanus tahoensis*
- **Why:** At risk, Sierra.
- **Status:** CSC.
- **Where:** streamside thickets and young dense forest at middle and high elevations (`cdfwhare`).
- **Recognize:** mostly or completely white in winter (`cdfwhare`).

```js
['The Sierra Nevada snowshoe hare turns mostly or completely white in winter.', 'It lives by mountain streams and in young or dense conifer forest.', 'cdfwhare'],
```

## 5. Small mammals

### Pocket gophers, *Thomomys bottae* and *T. monticola*
- **Why:** Key (they turn over the soil).
- **Status:** not listed.
- **Where:** meadows and open ground; the mountain gopher higher up.
- **Recognize:** by the work: earth mounds, and ropes of soil after snowmelt (`grinnell`).

```js
['Pocket gophers move thousands of tons of soil in Yosemite every year.', 'Grinnell’s team made a rough estimate of it.', 'grinnell'],
['The ropes of earth lying on a meadow after the snow melts are the work of pocket gophers.', 'Gophers pack soil into their tunnels through the snow, and the cores settle to the ground when it melts.', 'grinnell'],
```

### Voles, *Microtus montanus*, *M. longicaudus*, *M. californicus*
- **Why:** Key (food for owls and many hunters).
- **Status:** not listed.
- **Where:** grassy meadows.
- **Recognize:** short tail, small ears; narrow runways through grass (`grinnell`).

```js
['Voles cut narrow runways, about an inch wide, through the meadow grass.', '', 'grinnell'],
['Voles and pocket gophers make up about 90% of what great gray owls eat in the Sierra.', 'A 2026 park report cites an earlier Yosemite study for this.', 'blois26'],
['In meadows around Yosemite, pocket gophers are scarcer where it is wet, and voles go with tall plants and corn lilies.', 'A 2026 park report cites an earlier study for this.', 'blois26'],
```

### Deer mouse, *Peromyscus maniculatus* (some now use *P. sonoriensis*)
- **Why:** Key (widespread prey), Asked (hantavirus).
- **Status:** not listed.
- **Where:** nearly everywhere, to at least 10,800 feet (1915–20, `grinnell`).
- **Recognize:** brown above, white below, white feet, two-colored tail (`grinnell`).

```js
['Deer mice live almost everywhere in Yosemite, from the lowest country to at least 10,800 feet.', 'Grinnell’s team found them in every kind of cover.', 'grinnell'],
['A deer mouse is brown above and pure white below, with white feet and a two-colored tail.', '', 'grinnell'],
['In 2012, a hantavirus carried by deer mice infected ten people who had stayed in Yosemite, and three died.', 'Nine of them had slept in tent cabins where mice were nesting inside the walls.', 'nunez14'],
['From 2013 to 2018, signs of hantavirus were rarer in deer mice in Yosemite Valley than in Tuolumne Meadows.', 'About 5% of mice tested near Valley buildings had antibodies, against about 15% in the Meadows.', 'danforth20'],
```

### Woodrats: big-eared, *Neotoma macrotis*, and bushy-tailed, *N. cinerea*
- **Why:** Key (prey for hunters), Asked (stick houses).
- **Status:** not listed.
- **Where:** big-eared in brush and oaks lower down; bushy-tailed in rock slides and logs (`grinnell`).
- **Recognize:** stick house; the bushy-tailed has a flat, brushy tail (`grinnell`).

```js
['A big-eared woodrat builds a cone-shaped house of sticks about 2 to 3 feet high.', 'Some are built in oak trees, as high as 15 feet off the ground.', 'grinnell'],
['The bushy-tailed woodrat has a flat brush of long hair along its tail and lives in rock slides and logs.', '', 'grinnell'],
['The bushy-tailed woodrat was common a century ago, but the resurvey found it at only five places.', '', 'moritzrep'],
```

### Mountain beaver, *Aplodontia rufa californica*
- **Why:** At risk, Asked (an odd animal with an odd name).
- **Status:** CSC.
- **Where:** brushy banks of fast streams, 5,800 to 10,000 feet (1915–20, `grinnell`).
- **Recognize:** stout, small-marmot size, almost no tail, small eyes and ears (`grinnell`).

```js
['The mountain beaver is not a beaver.', 'It is a stout rodent with almost no tail, and Grinnell’s team wrote that it had “no close living relatives anywhere so far as known”.', 'grinnell'],
['The mountain beaver digs burrows 6 to 7 inches wide along brushy banks of fast streams.', 'In 1915 to 1920 it lived among willow and creek dogwood, from 5,800 to 10,000 feet.', 'grinnell'],
['The mountain beaver comes out only at night.', 'It spends the day underground.', 'grinnell'],
```

### North American porcupine, *Erethizon dorsatum*
- **Why:** At risk (declining), Asked.
- **Status:** not listed.
- **Where:** conifer forest, chiefly lodgepole pine; rare on the Valley floor even in 1915–20 (`grinnell`).
- **Recognize:** large, slow rodent bristling with quills (`grinnell`).

```js
['A porcupine’s back and tail bristle with sharp, barbed, hollow quills.', '', 'grinnell'],
['Porcupines have become very hard to find in the Sierra Nevada.', 'State trail cameras at 750 stations recorded only seven sightings.', 'cdfwporc'],
['California asks people to report the porcupines they see, alive or dead.', '', 'cdfwporc'],
```

### Mount Lyell shrew, *Sorex lyelli*
- **Why:** At risk, Sierra, History (named for Mount Lyell).
- **Status:** CSC.
- **Where:** wet high country, about 7,900 to just over 10,000 feet (`moritzrep`).
- **Recognize:** tiny, under 4 inches; experts are needed to tell it from other shrews (**my judgment, not sourced**).

```js
['The Mount Lyell shrew was photographed alive for the first time in November 2024.', 'The pictures were released in January 2025. The species had been identified in 1902.', 'berkshrew'],
['A Mount Lyell shrew weighs only 2 to 3 grams, about as much as a penny.', 'It is under 4 inches long.', 'berkshrew'],
['A warming climate could take away 89% of the Mount Lyell shrew’s habitat by the 2080s.', 'That is a scientific projection.', 'berkshrew'],
['The Mount Lyell shrew was once known in the park from only five specimens at two places.', 'The resurvey found it at both, and at four more.', 'moritzrep'],
```

### Water shrew, *Sorex palustris* (some lists: *S. navigator*), and montane shrew, *S. monticolus*
- **Why:** Key (stream and meadow insect eaters).
- **Status:** not listed.
- **Where:** water shrew at the water’s edge, about 5,500 to 10,350 feet (1915–20, `grinnell`).
- **Recognize:** water shrew is dark above, pale below, with fringed hind toes (`grinnell`).
- The montane shrew’s move downhill is already in the handbook.

```js
['A water shrew looks silver when it swims underwater.', 'Its fur holds a coat of air and does not soak.', 'grinnell'],
['Grinnell’s team never found a water shrew more than four feet from water.', '', 'grinnell'],
['The water shrew’s lowest home moved up about 1,700 feet in a century.', 'The resurvey of Grinnell’s sites measured it.', 'moritzrep'],
```

### Broad-footed mole, *Scapanus latimanus*
- **Why:** Key (digger).
- **Status:** not listed.
- **Where:** meadows, up to 9,500 feet, common in the Valley (1915–20, `grinnell`).
- **Recognize:** no visible eyes or ears, shovel feet, low raised ridges (`grinnell`).

```js
['A broad-footed mole has huge shovel-like front feet and no eyes or ears that you can see.', 'Its low raised ridges were common in the meadows of Yosemite Valley.', 'grinnell'],
```

### How the small mammals have changed

```js
['Surveys from 2003 to 2008 added five small mammals to Yosemite’s list.', 'They are the western harvest mouse, piñon mouse, California pocket mouse, Inyo shrew and yellow-pine chipmunk.', 'moritzrep'],
['The western jumping mouse seems to be gone from Yosemite Valley.', 'In Grinnell’s day it lived at the foot of Yosemite Falls.', 'moritzrep'],
['The heather vole was known from only four specimens in the park before the resurvey.', 'The resurvey found it at most sites above 8,000 feet.', 'moritzrep'],
```

## 6. Bats (17)

- **Why:** Key (night insect eaters), At risk (five CSC, and white-nose syndrome), Asked.
- **Where:** all over the park; most kinds below about 6,000 feet (`rainey09`).

| Bat | Scientific name | Status | How to tell it | Source |
|---|---|---|---|---|
| Western mastiff | *Eumops perotis* | CSC | largest; wingspan almost 2 feet; calls you can hear | `batcon` `bats` |
| Spotted | *Euderma maculatum* | CSC | three white spots, huge ears; calls you can hear | `bats` |
| Mexican free-tailed | *Tadarida brasiliensis* | not listed | tail sticks out past the tail skin; calls you can hear | `labe` |
| Pallid | *Antrozous pallidus* | CSC | very long ears; walks on the ground; skunk-like smell | `labe` `sekibats` |
| Townsend’s big-eared | *Corynorhinus townsendii* | CSC | ears a third of body length; two lumps on the nose | `labe` |
| Western red | *Lasiurus frantzii* (older lists: *blossevillii*) | CSC | brownish yellow to bright orange; roosts in trees | `labe` |
| Hoary | *Lasiurus cinereus* | not listed | large, frosted-looking fur; roosts in trees | `sekibats` `labe` |
| Silver-haired | *Lasionycteris noctivagans* | not listed | dark fur with silver tips | `labe` |
| Big brown | *Eptesicus fuscus* | not listed | most common here; often around buildings | `bats` `labe` |
| Canyon | *Parastrellus hesperus* | not listed | smallest; 3 to 6 grams; weak flier | `labe` |
| Little brown | *Myotis lucifugus* | not listed | eats midges; raises young up to 8,000 feet | `bats` |
| Yuma myotis | *Myotis yumanensis* | not listed | near open water; looks like the little brown | `labe` |
| California myotis | *Myotis californicus* | not listed | 3 to 5 grams; eats mostly beetles | `labe` `bats` |
| Small-footed myotis | *Myotis ciliolabrum* | not listed | 4 to 6 grams | `labe` |
| Long-eared myotis | *Myotis evotis* | not listed | ears reach past the nose when folded forward | `labe` |
| Fringed myotis | *Myotis thysanodes* | not listed | fringe of short hairs on the tail skin | `labe` |
| Long-legged myotis | *Myotis volans* | not listed | quick flier, good in cool air | `labe` |

```js
['River insects help feed Yosemite’s bats.', 'Bats studied on the Merced and Tuolumne rivers got 61% to 82% of their energy, on average by species, from food that started in the water.', 'jackson20'],
['The Yuma myotis gets about 80% of its energy from food that started in the river.', 'Scientists measured it in blood samples from bats on the Merced and Tuolumne.', 'jackson20'],
['The western mastiff bat needs a drop of at least 6 to 10 feet to get into the air.', 'It has a wingspan of almost 2 feet and roosts in cracks high on cliffs.', 'batcon'],
['The western mastiff bat often hunts 100 to 200 feet above the ground.', '', 'batcon'],
['Bats used every giant sequoia that researchers watched in two of Yosemite’s groves.', 'Long-eared and fringed bats raised their young in hollows at the bases of the trees.', 'pierson06'],
['The big brown bat is the most common bat in Yosemite.', '', 'bats'],
['The California myotis eats mostly beetles and lives at lower elevations.', '', 'bats'],
['Yosemite has the most kinds of bat below about 6,000 feet.', 'A survey found bat activity and variety falling higher up, though little brown bats stayed busiest up high.', 'rainey09'],
['The pallid bat walks along the ground to hunt, and scorpions are among its favorite prey.', 'Its ears are almost half as long as its body.', 'labe'],
['Townsend’s big-eared bat has ears about a third as long as its body.', '', 'labe'],
['A long-eared myotis has been recorded living 22 years.', '', 'labe'],
['A silver-haired bat usually has twins.', '', 'labe'],
['The hoary bat roosts in trees, not caves, and spreads its wings about 15 inches.', '', 'labe sekibats'],
['The western small-footed myotis chews its food thoroughly before swallowing, which is unusual for a bat.', '', 'labe'],
```

## Not confirmed

- **Bear GPS study (`green26`):** I read only a summary of its abstract, on a citation site. Check the paper before printing it.
- **Flying squirrel’s name:** the move to Humboldt’s flying squirrel rests on the mammal database and a thesis list of Mariposa County specimens. I did not check the park’s own species list, and one university news summary still put the Sierra under the northern flying squirrel.
- **Resurvey report (`moritzrep`):** read from the copy in the project’s `Yosemite-DaDa` folder. Its web link does not open from here.
- **Grinnell & Storer:** read from the scanned text in the project files. Check any number against the book before printing it large.
- **Gopher soil:** the book’s own arithmetic does not quite multiply out, so I say only “thousands of tons”.
- **Wolf news** changes fast. The state pages I read were saved copies from October to December 2026.
- **Raccoon field marks** and telling shrews apart are not sourced.
- **Lava Beds and Sequoia pages** describe the same bat species, but in other parks.

## Left out, and why

- **American beaver:** in 1915–20 found only along the lower Merced and Tuolumne, west of the foothills (`grinnell`). Its status in the park today is not confirmed.
- **American mink:** recorded in only one place in the park in 1915 (`grinnell`). Present status not confirmed.
- **Black-tailed jackrabbit, cottontail, brush rabbit:** lowland or east-side animals with little of the park.
- **Kit fox, kangaroo rats, sagebrush-side mice:** in Grinnell’s survey strip but outside the park.
- **House mouse, black rat, feral pig:** not native. The pig is seen near the park (`mrpdeis`).

## New source keys for `sources.js`

Already there and reused: `mammals`, `bats`, `grinnell`, `bighorn`, `fishers`, `pika`.

```js
  // ---------- mammals research, December 2026
  ssanimals: ['NPS: Special status animals', NAT + 'ss-animal-species.htm'],
  redfoxbio: ['NPS: Sierra Nevada red fox biology', NAT + 'redfox-biology.htm'],
  fwsfox: ['US Fish and Wildlife Service 2021: red fox listed', 'https://www.fws.gov/press-release/2021-08/us-fish-and-wildlife-service-lists-rare-california-fox-endangered'],
  fwswolv: ['US Fish and Wildlife Service 2023: wolverine listed', 'https://www.fws.gov/press-release/2023-11/north-american-wolverine-receives-federal-protection-threatened-species-under'],
  wolves26: ['California Fish and Wildlife: known wolves, October 2026', 'https://nrm.dfg.ca.gov/FileHandler.ashx?DocumentID=247779'],
  cdfwwolf: ['California Fish and Wildlife: Gray wolf', 'https://wildlife.ca.gov/Conservation/Mammals/Gray-Wolf'],
  wolfreview: ['California Fish and Wildlife: wolf review, December 2026', 'https://wildlife.ca.gov/News/Archive/cdfw-seeks-information-for-five-year-species-review-of-gray-wolves-in-california'],
  grizzlybill: ['CalMatters, August 2026: grizzly bill', 'https://calmatters.org/politics/2026/08/lawmakers-kill-grizzly-bill/'],
  coyotenps: ['NPS: Coyote', 'https://www.nps.gov/articles/000/coyote-info.htm'],
  bobcatblog: ['NPS: Bobcat (park blog, 2012)', Y + 'blogs/bobcat.htm'],
  green26: ['Green and others 2026, Journal of Wildlife Management', DOI + '10.1002/jwmg.70229'],
  ripple08: ['Ripple & Beschta 2008, Biological Conservation', 'https://trophiccascades.forestry.oregonstate.edu/sites/default/files/Ripple%20and%20Beschta%20Yosemite%202008.pdf'],
  tucker26: ['Tucker and others 2026: hunters and drought', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13375444/'],
  smith24: ['Smith and others 2024, Food Webs: what fishers and martens eat', 'https://www.fs.usda.gov/rm/pubs_journals/2024/rmrs_2024_smith_b001.pdf'],
  ziongrayfox: ['NPS, Zion: Gray fox', 'https://www.nps.gov/zion/learn/nature/gray-fox.htm'],
  zionring: ['NPS, Zion: Ringtail', 'https://www.nps.gov/zion/learn/nature/ringtail.htm'],
  sagu: ['NPS, Saguaro: Badgers and skunks', 'https://www.nps.gov/sagu/learn/nature/badgers-and-skunks.htm'],
  mrpdeis: ['NPS: Merced River Plan, draft environmental study', 'https://parkplanning.nps.gov/showFile.cfm?sfid=147571&projectID=18982'],
  mddermine: ['Mammal Diversity Database: American ermine', 'https://mammaldiversity.org/taxon/1006533'],
  lavootter: ['NPS, Lassen Volcanic: River otter', 'https://www.nps.gov/lavo/learn/nature/otter.htm'],
  otteryc: ['Yosemite river otter study', 'https://yosemite.org/projects/river-otter-inventory-and-monitoring-project/'],
  nps2025: ['NPS: 2025 science and stewardship', 'https://www.nps.gov/articles/000/2025-science-and-stewardship-highlights.htm'],
  nphealth: ['NPS: Health and safety', VIS + 'health.htm'],
  plague15: ['NPS 2015: plague in two campgrounds', Y + 'learn/news/california-department-of-public-health-investigates-second-case-of-human-plague.htm'],
  sherman77: ['Sherman 1977, Science: ground squirrel alarm calls', 'https://science.umd.edu/faculty/wilkinson/BIOL608W/Sherman77.pdf'],
  morelli12: ['Morelli and others 2012: Belding’s ground squirrel', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3441072'],
  yellgmgs: ['NPS, Yellowstone: Golden-mantled ground squirrel', 'https://www.nps.gov/yell/learn/nature/golden-mantled-ground-squirrel.htm'],
  npsdouglas: ['NPS: Muir’s wildest creature (park blog)', 'https://home.nps.gov/yose/blogs/the-wildest-creature-that-john-muir-ever-saw.htm'],
  muirmts: ['J. Muir 1894, The Mountains of California, chapter 9', 'https://www.yosemite.ca.us/john_muir_writings/the_mountains_of_california/chapter_9.html'],
  mddflying: ['Mammal Diversity Database: Humboldt’s flying squirrel', 'https://www.mammaldiversity.org/taxon/1001620/'],
  flythesis: ['Cal Poly Humboldt thesis: Humboldt’s flying squirrel', 'https://digitalcommons.humboldt.edu/cgi/viewcontent.cgi?article=1408&context=etd'],
  humboldtfs: ['Cal Poly Humboldt 2017: a new flying squirrel', 'https://now.humboldt.edu/news/new-flying-squirrel-species-discovered-along-north-americas-pacific-coast'],
  rubidge12: ['Rubidge and others 2012, Nature Climate Change', 'https://nature.berkeley.edu/BrasharesGroup/wp-content/uploads/2015/06/Rubidge-et-al.-2012-Climate-Induced-Range-Contraction.pdf'],
  bi19: ['Bi and others 2019, PLoS Genetics', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6519841'],
  moritzrep: ['Moritz and others 2011, Yosemite vertebrate resurvey report', 'https://irma.nps.gov/DataStore/Reference/Profile/2169758'],
  yelljack: ['NPS, Yellowstone: White-tailed jackrabbit', 'https://www.nps.gov/yell/learn/nature/white-tailed-jackrabbit.htm'],
  cdfwhare: ['California Fish and Wildlife: Snowshoe hare', 'https://www.wildlife.ca.gov/Conservation/Mammals/Snowshoe-Hare'],
  blois26: ['Blois 2026, NPS report on great gray owl prey', DOI + '10.36967/2317846'],
  nunez14: ['Núñez and others 2014: hantavirus in Yosemite', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3944872'],
  danforth20: ['Danforth and others 2020: deer mice and hantavirus', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7045852'],
  cdfwporc: ['California Fish and Wildlife: porcupine sightings', 'https://wildlife.ca.gov/Science-Institute/News/ArticlePage/9/aid/547'],
  berkshrew: ['UC Berkeley 2025: Mount Lyell shrew photographed', 'https://nature.berkeley.edu/news/2025/01/california-s-most-elusive-mammal-photographed-first-time'],
  labe: ['NPS, Lava Beds: bat species', 'https://www.nps.gov/labe/learn/nature/bat-species.htm'],
  sekibats: ['NPS, Sequoia and Kings Canyon: Bats', 'https://www.nps.gov/seki/learn/nature/bats.htm'],
  batcon: ['Bat Conservation International: western mastiff bat', 'https://www.batcon.org/livin-large-western-mastiff-bats/'],
  jackson20: ['Jackson and others 2020, Ecosphere: river food webs', 'https://birdpop.org/docs/pubs/Jackson_et_al_2020_River_Food_Chains.pdf'],
  pierson06: ['Pierson and others 2006: bats in giant sequoias', 'https://www.savetheredwoods.org/wp-content/uploads/pdf_pierson.pdf'],
  rainey09: ['Rainey and others 2009: bat survey for the park', NAT + 'upload/bats-usgs-2009.pdf'],
```
