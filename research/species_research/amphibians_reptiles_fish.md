# Amphibians, reptiles and fish of Yosemite: the most important species

Research for The Yosemite Handbook, written 2026-12-23 (UTC). Nothing in the handbook itself was changed. The thread that builds the handbook merges this file.

This covers 49 species: 13 amphibians, 21 reptiles and 15 fish. Of the fish, 6 are native, 7 are introduced and still here, and 2 were introduced and are gone. The species that matter most have full entries. The rest are in short tables.

## How to read it

- Facts use the handbook’s format: `['The fact in one sentence.', 'What stands behind it.', 'source keys']`.
- Source keys that already exist in `app/src/facts/sources.js` are used as they are. New keys are listed at the end with their links.
- **Where** is elevation and habitat only. No site of a protected animal is named.
- **In the handbook** says what is already there. The facts here are new.
- **UNCONFIRMED** marks anything I could not check, or where sources disagree.
- Sizes, colors and elevations come from statewide or Sierra-wide sources unless the line says Yosemite.
- Three old park books are used: Grinnell & Storer 1924, M. V. Walker’s reptile booklet (1946), and Evans & Wallis, *Fishes of Yosemite National Park* (1949 edition). They are good for how to recognize an animal. What they say about numbers and places is old.

## Fix or watch in the current handbook

1. **“Only one of Yosemite’s 13 snakes is venomous.”** The night snake and the Sierra gartersnake also have a mild venom that is not considered dangerous to people. Safer: “Only one of Yosemite’s 13 snakes is dangerous to people.”
2. **Red-legged frog.** The handbook says it was gone and came back. Two papers (Barry & Fellers 2013; Adams and others 2023) say it is not certain that it was ever native to Yosemite. A fact for this is below.
3. **The park’s special status page is out of date.** It lists no federal protection for the foothill yellow-legged frog, which has been federally endangered in the southern Sierra since 2023. It calls the Mount Lyell salamander a Species of Special Concern. The state’s own list has it on the Watch List.
4. **Fish and Hetch Hetchy.** The park’s fish page says waterfalls kept fish out of Hetch Hetchy Valley. The 1949 fish book says rainbow trout reached it, below the falls above the valley. Do not state either as settled.
5. **Amphibian count.** The park counts 11 native amphibians plus the bullfrog. Its species list has 12 native names. One of them is left out of the count, and the page does not say which.

## The list

| Group | Species | Status | Why it matters |
|---|---|---|---|
| Amphibian | Sierra Nevada yellow-legged frog | Federal endangered; state threatened | Main animal of the high lakes; Sierra species |
| Amphibian | Yosemite toad | Federal threatened; state special concern | Lives only in the Sierra; bears the park’s name |
| Amphibian | California red-legged frog | Federal threatened; state special concern | Largest native frog in the West; restored here |
| Amphibian | Foothill yellow-legged frog | Federal and state endangered | Gone from the park; being brought back |
| Amphibian | Sierran (Pacific) treefrog | Not listed | The most common amphibian; the voice people hear |
| Amphibian | Sierra newt | Not listed | Easy to see; poisonous |
| Amphibian | Mount Lyell salamander | State watch list | Lives only in the Sierra; discovered in Yosemite |
| Amphibian | American bullfrog | Introduced | Harmed native frogs and turtles |
| Amphibian | Ensatina | Not listed | Famous example of evolution |
| Amphibian | California toad | Not listed | The other toad |
| Amphibian | Arboreal salamander and two slender salamanders | Not listed | Foothill animals |
| Reptile | Northern Pacific rattlesnake | Not listed | The one dangerous snake |
| Reptile | Northwestern pond turtle | Federal proposed threatened; state special concern | Only native turtle; being restored |
| Reptile | Western (Sierra) fence lizard | Not listed | The reptile visitors see most |
| Reptile | Sierra and mountain gartersnakes | Not listed | The snakes most often seen; tied to frogs |
| Reptile | Sierra mountain kingsnake | Not listed | Mistaken for a coral snake |
| Reptile | Rubber boa | Not listed | Yosemite’s only boa; met on trails |
| Reptile | Two alligator lizards | Not listed | Almost as common as the fence lizard |
| Reptile | Gopher snake | Not listed | Mistaken for a rattlesnake |
| Reptile | Coast horned lizard | State special concern | Very rare here |
| Reptile | 10 others | Not listed | Short table |
| Native fish | Rainbow trout | Not listed | The only native trout |
| Native fish | Sacramento sucker | Not listed | With the rainbow, one of two natives that reached the Valley |
| Native fish | Sacramento pikeminnow | Not listed | Big native hunter of the lower Merced |
| Native fish | Hardhead, California roach, riffle sculpin | State special concern | Native fish few people know |
| Introduced fish | Brook, brown, golden and cutthroat trout | Not native | Changed the high lakes |
| Introduced fish | Kokanee, smallmouth bass, bluegill | Not native | Named by the park |
| Gone | Arctic grayling, Dolly Varden | Not native | Stocking history |

---

# Amphibians

## Sierra Nevada yellow-legged frog
*Rana sierrae*

- **Why on the list:** Once the most common backboned animal in the high lakes. Trout and chytrid fungus cut it by about 95%. A Sierra species and one of the handbook’s key species.
- **Status:** Federally endangered (listed 2014) and state threatened. The federal review of August 2026 keeps it endangered.
- **Where:** High mountain lakes, ponds, tarns and streams. It is rarely more than a few feet from water.
- **Know it by:** Up to about 3½ inches. Yellow under the hind legs. Fairly smooth eardrum, and a folded hind leg usually does not reach past the nostril.
- **In the handbook:** Has its own page: decline, trout, chytrid, winter under ice, tadpoles, moving frogs, recovery.

```js
['In 1924 Grinnell and Storer called the yellow-legged frog the most common amphibian in most of the Yosemite region.', 'They wrote that at high altitudes its numbers “far exceed” those of the treefrog.', 'grinnell'],
['The Sierra Nevada yellow-legged frog calls mostly under water.', 'The call is short and rasping, and the frog has no vocal sacs.', 'chsnylf'],
['A handled Sierra Nevada yellow-legged frog smells like garlic.', 'It is a protected animal, so leave the handling to researchers.', 'chsnylf fr2014frogs'],
['About 1,400 yellow-legged frogs raised by people have been released at six places in Yosemite.', 'The federal status review of 2026 counts them.', 'fws5yr26'],
['At one place in Yosemite where wild frogs had been moved, a 2023 survey found 227 adults and about 13,600 tadpoles.', 'Moving frogs to water where they had vanished is called translocation.', 'fws5yr26'],
['Of the 302 places on federal land where adult mountain yellow-legged frogs still live, 243 are in Yosemite, Kings Canyon and Sequoia.', 'That is 80%. The count covers both kinds of mountain yellow-legged frog.', 'fws5yr26'],
['In 2020 the frog fungus reached the last group of Yosemite frogs that had never met it.', 'The federal review of 2026 says that no native frogs have been found there since.', 'fws5yr26'],
['Yellow-legged frogs die off when the amount of fungus on their skin gets very high.', 'Groups crash when the average skin swab reaches about 10,000 to 100,000 spores. Where frogs hang on, the loads stay low.', 'briggs10'],
['Old museum specimens show that the chytrid fungus was in the Yosemite area by 1972.', '12 of 26 specimens tested positive, and a wave of disease followed in the mid to late 1970s.', 'vred19'],
```

## Yosemite toad
*Anaxyrus canorus*

- **Why on the list:** Lives only in the Sierra Nevada and carries the park’s name. It has disappeared from at least half of its old sites. A key animal of wet meadows.
- **Status:** Federally threatened (listed 2014) and a state Species of Special Concern.
- **Where:** Shallow snowmelt pools and wet meadows, about 6,500 to 11,200 feet.
- **Know it by:** 3 inches or less. Males olive green with fine dots. Females with black patches edged in white. A faint back stripe or none. The two glands behind the eyes are close together, no more than one gland’s width apart. The call is a long, high trill.
- **In the handbook:** Sierra only, sexes differ in color, lost half its sites, zoo releases in 2024 and 2025, radio tags, gartersnakes eat many.

```js
['The Yosemite toad’s scientific name, canorus, means “tuneful.”', 'The males call with a clear, high-pitched trill.', 'eoltoad amphib'],
['A male Yosemite toad is olive green, and a female is covered in black patches edged in white.', 'Grinnell and Storer wrote in 1924 that the two “might be taken as belonging to distinct species.”', 'grinnell'],
['A Yosemite toad’s trill is hard to trace to the toad that makes it.', 'Grinnell and Storer wrote that the call has a “ventriloquial quality.”', 'grinnell'],
['Yosemite toads breed as the snow melts, between late April and late June.', 'The males reach the pools before the females.', 'usfstoad grinnell'],
['Yosemite toad eggs take about seven to nine weeks to become tiny toads.', 'The whole change takes 48 to 63 days.', 'usfstoad'],
['A female Yosemite toad can live about 15 years.', 'Males live about 12. Females first breed at 4 to 6 years old.', 'usfstoad'],
['Yosemite toads spend the winter underground, in rodent burrows, among willow roots or in cracks in rock.', 'Grinnell and Storer also saw them using gopher tunnels in meadows.', 'usfstoad grinnell'],
['In one study, bees, wasps and their relatives were nearly 80% of the food items eaten by adult Yosemite toads.', 'Other work found that brand-new toadlets ate mostly spider mites and one-year-olds mostly ants.', 'usfstoad'],
['Clark’s nutcrackers hunt Yosemite toads.', 'At one study site they caused about a quarter of the known adult deaths over four years.', 'usfstoad'],
['Frost, water mold and flatworms can kill many Yosemite toad eggs.', 'Research found that freezing killed embryos from 1996 to 2001, and that embryo deaths were often high.', 'sadinski20'],
['The chytrid fungus builds up on young Yosemite toads while they rest through the winter.', 'In a 2026 study about 23% of young toads carried it going into winter, and more than 90% did in spring, some badly.', 'daversa26'],
```

## California red-legged frog
*Rana draytonii*

- **Why on the list:** Largest native frog in the western United States. The state amphibian. A flagship restoration in Yosemite Valley.
- **Status:** Federally threatened and a state Species of Special Concern.
- **Where:** Ponds, pools, streams and wet meadows in Yosemite Valley.
- **Know it by:** 2 to 5 inches. Two raised ridges down the back, a dark mask through the eyes, red under the legs and belly.
- **In the handbook:** Gone about 50 years, bullfrogs, the 10,000th frog released in 2026, Mark Twain’s jumping frog.

```js
['The California red-legged frog is California’s official state amphibian.', 'The state wildlife department says so.', 'redleg'],
['A red-legged frog’s call is a few short, soft grunts.', 'The park says to look for it in ponds, pools, streams and wet meadows.', 'npscrlf'],
['A red-legged frog has a dark mask through the eyes, two ridges down its back and red under its legs.', 'Yellow-legged frogs have no mask and are yellow under the legs.', 'chfrogsid'],
['Nobody is sure that the red-legged frog was native to Yosemite.', 'Reliable old records are few, and some biologists think that it was brought in as food in the early 1900s.', 'barry13 adams23'],
```

## Foothill yellow-legged frog
*Rana boylii*

- **Why on the list:** Disappeared from the park. Eggs were collected in 2025 to raise frogs for release.
- **Status:** Federally endangered in the southern Sierra (2023). State endangered there (2019).
- **Where:** Lower, rocky streams of the western foothills. The park had not documented it for many years, but it was found recently just outside.
- **Know it by:** Yellow under the hind legs, faint ridges on the back, tiny bumps on the eardrum, long hind legs.
- **In the handbook:** “A third frog on its way.”
- **UNCONFIRMED:** I found no report that the release planned for 2026 has happened.

```js
['The foothill yellow-legged frog of the southern Sierra became a federally endangered species in 2023.', 'California had listed it as endangered in 2019.', 'fwsfylf cbdfylf'],
['A foothill yellow-legged frog has tiny bumps on its eardrum and longer hind legs than the mountain kind.', 'Grinnell and Storer used this to tell it from the mountain frog, whose eardrum is fairly smooth.', 'grinnell'],
['Foothill yellow-legged frogs are known for sitting on the bottom of clear, shallow streams.', 'They live lower down than the mountain yellow-legged frogs.', 'chfrogsid'],
```

## Sierran treefrog (Pacific treefrog)
*Pseudacris regilla* (some scientists use *P. sierra*)

- **Why on the list:** The most common amphibian in the park, and the frog voice visitors hear.
- **Status:** Not listed.
- **Where:** All elevations, near almost any water, and in rock cracks.
- **Know it by:** ¾ to 2 inches. A dark stripe through the eye, sticky pads on the toes, green or brown.
- **In the handbook:** Most common amphibian, all heights, cracks on El Capitan.

```js
['A Sierran treefrog can be green or brown, and some can change from one to the other.', 'Some stay one color, and others switch over days or weeks.', 'wente03'],
['The “ribbit” that frogs make in movies is the call of a close relative of Yosemite’s treefrog.', 'It is the Baja California treefrog, whose call is the same as the Sierran treefrog’s.', 'chtreefrog'],
['In summer, treefrogs can live in deep cracks in the granite where water only drips.', 'A steady drip is enough for them.', 'npstreefrog'],
['In the laboratory, some treefrogs carried up to ten times the load of fungus that kills yellow-legged frogs.', 'At study sites in Kings Canyon, treefrogs stayed at every one, while yellow-legged frogs vanished from 72%.', 'reeder12'],
```

## Sierra newt
*Taricha sierrae*

- **Why on the list:** Visitors often find it and pick it up. It is poisonous.
- **Status:** Not listed.
- **Where:** Foothill streams, ponds and woods, up to about 6,500 feet. Seen most from November to May.
- **Know it by:** 5 to 8 inches. Rough brown back, burnt orange belly. Breeding males turn smooth, with flat tails.
- **In the handbook:** Walks to breeding ponds between November and May.

```js
['A Sierra newt is poisonous: its body holds a nerve poison called tetrodotoxin.', 'Look, but do not pick it up.', 'chnewt'],
['A frightened Sierra newt bends into a swayback pose that shows its orange belly.', 'The warning posture is called the unken reflex.', 'chnewt'],
['Male Sierra newts reach the breeding water before the females.', 'In the Sierra they breed from about March to May.', 'chnewt'],
['Some Sierra gartersnakes can eat newts that would kill most other animals.', 'In the southern Sierra they became resistant through a change in a single protein.', 'feldman09'],
```

## Mount Lyell salamander
*Hydromantes platycephalus*

- **Why on the list:** Lives only in the Sierra Nevada, was discovered in Yosemite and is named for its highest peak.
- **Status:** On the state Watch List. **UNCONFIRMED:** the park’s page calls it a Species of Special Concern.
- **Where:** Wet rock near melting snow and seeps, about 4,000 to 12,000 feet. It comes out at night.
- **Know it by:** Under 5 inches. Broad flat head, wider than the body. Short tail. Small webs between the toes. Dark chocolate with gray, lichen-like marks.
- **In the handbook:** Sierra only, discovered 1915.

```js
['The Mount Lyell salamander was discovered when two of them walked into one mousetrap.', 'On July 18, 1915, Grinnell’s team had set the trap for a rare mouse.', 'grinnell'],
['Grinnell and Storer called finding the Mount Lyell salamander the greatest scientific event of their whole Yosemite survey.', 'It was an animal new to science.', 'grinnell'],
['The Mount Lyell salamander uses its short tail like a walking stick on wet rock.', 'The tail has been called its “fifth leg.”', 'calwild'],
['The Mount Lyell salamander has no lungs.', 'It breathes through its skin, so it needs damp places.', 'calwild'],
['A Mount Lyell salamander can curl into a ball and roll downhill to escape.', 'It may roll up to about a foot and a half.', 'berkeleytongue'],
['Salamanders of the Mount Lyell’s group can shoot out the tongue about 80% of their body length in about a hundredth of a second.', 'It was measured on relatives. Scientists expect the California kinds to do the same.', 'berkeleytongue'],
['The Mount Lyell salamander is active from about May to August, at night.', 'It hunts on wet rock near melting snow.', 'eollyell'],
```

## American bullfrog (introduced)
*Lithobates catesbeianus*

- **Why on the list:** Not native. It ate and replaced native frogs and ate young turtles. Removing it from Yosemite Valley is a success story.
- **Status:** Introduced.
- **Where:** Ponds and slow water. Removed from Yosemite Valley; the last adult was taken in 2019.
- **Know it by:** A very large frog, body up to 8 inches. A big round eardrum. No ridges down the back. A deep “jug-o’-rum” call.
- **In the handbook:** First seen 1955, more than 8,000 removed from 2005 to 2019.

```js
['A female American bullfrog can lay up to 20,000 eggs at once.', 'The bullfrog is native to eastern North America, not to California.', 'bullfrog chbull'],
['Most of the bullfrogs ever recorded in Yosemite’s removal work were taken out in its first year, 2005.', 'That year took 86% of them, but finding the last ones took until 2019.', 'kamoroff20 bullfrog'],
['A male bullfrog’s eardrum is bigger than its eye.', 'A female’s is about the size of the eye or smaller.', 'chbull'],
['Bullfrogs eat almost anything they can swallow, including other bullfrogs.', 'Their food includes insects, fish, birds, mammals, reptiles and frogs.', 'chbull'],
```

## Ensatina
*Ensatina eschscholtzii*

- **Why on the list:** A textbook example of how species form. Two forms are in the park: the Sierra Nevada ensatina and the yellow-eyed ensatina.
- **Status:** Not listed.
- **Where:** Damp forest and woodland, under logs and bark. The Sierra form reaches about 11,000 feet.
- **Know it by:** A tail pinched in at the base. The Sierra form has orange spots. The yellow-eyed form has a bright yellow patch in the eye.

```js
['The ensatina is a famous case of evolution: its forms make a ring around California’s Central Valley.', 'Two of them meet in the central Sierra foothills, where they interbreed only in narrow zones.', 'wake97'],
['An ensatina has no lungs and breathes through its skin and the lining of its mouth.', 'That is why it needs damp places.', 'chensatina'],
['An ensatina can drop its tail to escape, and the tail gives off a milky fluid.', 'The tail is pinched in where it joins the body.', 'chensatina'],
['Ensatinas lay their eggs on land, and the young hatch as tiny salamanders.', 'There is no tadpole stage and no pond.', 'chensatina'],
```

## California toad and the small salamanders

- **Why on the list:** The California toad is the one to tell apart from the Yosemite toad. The salamanders complete the park’s amphibians.
- **Status:** None of these four is listed.

| Species | Scientific name | Know it by | Where |
|---|---|---|---|
| California toad | *Anaxyrus boreas halophilus* | Light stripe down the back; long glands set wide apart; up to 4 inches or more | Lower elevations of the west slope, including Yosemite Valley |
| Arboreal salamander | *Aneides lugubris* | Climbs trees; bites hard | Foothill oak woods, to about 5,000 feet |
| Hell Hollow slender salamander | *Batrachoseps diabolicus* | Tiny and worm-like; four toes on each hind foot | Western foothills only |
| Gregarious slender salamander | *Batrachoseps gregarius* | Tiny and worm-like (**UNCONFIRMED:** no further field marks checked) | Western foothills |

**UNCONFIRMED:** How common the California toad is now. A park amphibian dataset notes only one seen in 19 years. Old records call it common.

```js
['A California toad has a light stripe down the middle of its back, and a Yosemite toad has a faint one or none.', 'The California toad lives lower down.', 'chtoads'],
['California toads walk more than they hop.', 'Grinnell and Storer read their tracks in dusty roads: rows of little toe pits joined by drag marks.', 'grinnell'],
['Museum records show the California toad and the treefrog as the most common amphibians of Yosemite Valley.', 'Adams and others went through the records in 2023.', 'adams23'],
['The arboreal salamander climbs trees, and one was found 59 feet up.', 'It can give a painful bite, and it often lays eggs in holes in live oaks.', 'charboreal'],
['The Hell Hollow slender salamander lives only in the western Sierra foothills.', 'It is named for Hell Hollow in Mariposa County, and it has four toes on each hind foot.', 'chhellhollow'],
```

---

# Reptiles

The park counts 22 reptiles: 1 turtle, 7 lizards, 1 skink and 13 snakes.

## Northern Pacific rattlesnake
*Crotalus oreganus*

- **Why on the list:** The one dangerous snake, and a top visitor question. A major hunter of ground squirrels.
- **Status:** Not listed.
- **Where:** Up to about 9,000 feet, around rocks, logs and woodpiles.
- **Know it by:** 2 to 4 feet, brownish gray, triangle-shaped head, slit pupils, rattle.
- **In the handbook:** Only venomous snake (see fix 1), to 9,000 feet, no confirmed death, kingsnakes eat them.

```js
['Rattlesnakes usually stay still and silent instead of rattling.', 'The park says they rarely rattle, even near predators, so do not count on a warning.', 'snakes'],
['Baby rattlesnakes have no rattle but are just as venomous as adults.', 'An adult’s rattle can break off too.', 'snakes'],
['A rattlesnake can strike only about half the length of its body.', 'Keep your distance, and do not put hands or feet where you cannot see.', 'snakes'],
['About 30% of adult rattlesnake bites inject no venom, but every bite is an emergency.', 'Get to an emergency room. Do not use a tourniquet or ice, and do not cut or suck the wound.', 'snakes'],
['California ground squirrels are the main food of adult rattlesnakes.', 'Young rattlesnakes eat smaller mammals.', 'snakes'],
['California ground squirrels warm their tails and wave them at rattlesnakes.', 'Rattlesnakes can sense heat. In tests the squirrels did not warm their tails for gopher snakes, which cannot.', 'rundus07'],
['Ground squirrels that live among many rattlesnakes can resist their venom.', 'UC Davis researchers found strong resistance in squirrels from two areas where rattlesnakes are common.', 'ucdvenom'],
```

## Northwestern pond turtle
*Actinemys marmorata*

- **Why on the list:** Yosemite’s only native turtle, in decline, and being restored after bullfrog removal.
- **Status:** State Species of Special Concern. Proposed as federally threatened in 2023, with no final decision.
- **Where:** Ponds, streams and meadows below about 6,500 feet.
- **Know it by:** Up to 8 inches. Olive to brown-black with dark flecks. No red-orange stripe by the head.
- **In the handbook:** Only turtle, bullfrogs ate the young, ponds without bullfrogs had more turtles, repaired meadow, the turtle Chomp.

```js
['A northwestern pond turtle can live at least 55 years.', 'It grows to about 8 inches.', 'npsturtle'],
['The warmth of the nest decides whether a pond turtle hatches male or female.', 'Warmer nests produce more females.', 'npsturtle'],
['Pond turtles can spend months of the winter resting in mud or on land.', 'This winter rest of reptiles is called brumation.', 'npsturtle'],
['A pond turtle can swallow only under water.', 'It eats invertebrates, fish, tadpoles and frogs.', 'npsturtle'],
['Pond turtles take 3½ to 12 years to grow up.', 'Their eggs take 75 to 134 days to hatch.', 'frturtle'],
['The northwestern pond turtle was proposed for federal protection as a threatened species in 2023.', 'No final decision had come by September 2026, when a group sued to get one.', 'frturtle cbdturtle'],
```

## Western fence lizard (the park calls it the Sierra fence lizard)
*Sceloporus occidentalis*

- **Why on the list:** The reptile visitors see most.
- **Status:** Not listed.
- **Where:** Sunny rocks, logs and walls, from the foothills into the high country.
- **Know it by:** Rough, spiny scales. Males have blue on the belly and throat. Body up to about 4 inches.
- **In the handbook:** Most seen, push-ups.

```js
['A tick that feeds on a western fence lizard loses the Lyme disease bacteria it carries.', 'The lizard’s blood kills the bacteria, as Lane and Quistad showed in 1998.', 'lane98 ucblizard'],
['Male fence lizards have bright blue bellies and throats.', 'Females have little or no blue.', 'chfence'],
['A fence lizard can break off its tail, which keeps wriggling while the lizard gets away.', 'A new tail grows.', 'chfence'],
['Yosemite’s “Sierra fence lizard” is a form of the western fence lizard.', 'Most experts no longer treat it as a separate subspecies.', 'chfence reptiles'],
```

## Gartersnakes
Sierra gartersnake (*Thamnophis couchii*) and mountain gartersnake (*Thamnophis elegans elegans*)

- **Why on the list:** The snakes most often seen. They depend on frogs and toads, so trout affect them too.
- **Status:** Not listed.
- **Where:** Streams, meadows, ponds and lakes. The Sierra gartersnake to about 8,000 feet; the mountain gartersnake higher.
- **Know it by:** Sierra: 18 to 38 inches, olive brown to blackish, faint back stripe. Mountain: three clear light stripes on dark, the middle one yellow, orange or white.
- **In the handbook:** Most likely snake to meet, three kinds, the Sierra one swims after fish and frogs, eats Yosemite toads.

```js
['In the high Sierra, mountain gartersnakes live almost entirely on amphibians, mostly treefrogs.', 'Elsewhere they eat a wider range, from slugs to small mammals.', 'chelegans'],
['A mountain gartersnake has three light stripes on a dark body.', 'The middle stripe is yellow, orange or white.', 'chelegans'],
['The Sierra gartersnake hunts in the water and often drags its catch ashore to eat it.', 'It eats mostly fish, frogs, tadpoles and salamander larvae.', 'chcouchii'],
['Gartersnakes were about 30 times more likely to be found in Sierra lakes with amphibians than in lakes without them.', 'The survey covered 2,103 lakes. Stocked trout take away the amphibians.', 'matthews02'],
['In Yosemite, mountain gartersnakes are much scarcer in waters that have trout.', 'A study of 2,655 water bodies found it, and a weaker pattern for the Sierra gartersnake.', 'knapp05bc'],
```

## Sierra mountain kingsnake
*Lampropeltis zonata* (some lists use *L. multicincta*)

- **Why on the list:** The park calls it its most eye-catching snake. People take it for a coral snake.
- **Status:** Not listed.
- **Where:** Forest and rocky places, often near shaded streams.
- **Know it by:** Rings of red, black and off-white. Black snout.
- **In the handbook:** Eats rattlesnakes, red-black-cream bands, no coral snakes here.

```js
['A Sierra mountain kingsnake has a black snout and red bands that are wider than its black ones.', 'Its white bands are wider than the black too, and some Sierra snakes have little or no red.', 'chkingsnake'],
['A saying quoted by the park separates coral snakes from look-alikes: “red-on-black is a friend of Jack’s.”', 'No coral snakes live in Yosemite.', 'reptiles'],
['On very hot days, mountain kingsnakes come out mostly at night.', 'They are normally active between about 55 and 85 °F.', 'chkingsnake'],
```

## Rubber boa
*Charina bottae*

- **Why on the list:** An unusual snake that hikers meet on trails.
- **Status:** Not listed.
- **Where:** Under logs, fallen wood and other cover, often in cool weather.
- **Know it by:** Smooth gray or brown skin, loose-looking, with a tail as blunt as the head.
- **In the handbook:** Looks like a giant earthworm.

```js
['Rubber boas can be active when it is as cool as about 43 °F.', 'A Canadian wildlife assessment gives a range of about 43 to 82 °F.', 'cosewicboa'],
['A rubber boa that raids a nest of baby rodents uses its blunt tail against the parents.', 'The tail works as a decoy or a weapon while the snake eats the young.', 'cosewicboa'],
['A wild rubber boa often lives 20 to 30 years.', 'It feeds at night and is rarely seen.', 'cosewicboa'],
```

## Alligator lizards
Sierra alligator lizard (*Elgaria coerulea palmeri*) and San Diego alligator lizard (*Elgaria multicarinata webbii*)

- **Why on the list:** The park says they are almost as common as the fence lizard, but they hide.
- **Status:** Not listed.
- **Where:** Under rocks and logs. The Sierra one lives in woods and forest and can reach about 10,500 feet. The southern kind lives mostly lower down, to about 5,000 feet.
- **Know it by:** Long body, short legs, very long tail. Sierra: dark eyes. San Diego: pale yellow eyes.

```js
['The Sierra alligator lizard has dark eyes, and the San Diego alligator lizard has pale yellow ones.', 'Yosemite has both.', 'chsalligator walker46 reptiles'],
['The Sierra alligator lizard gives birth to live young, but the southern alligator lizard lays eggs.', 'The San Diego alligator lizard of Yosemite is a southern alligator lizard.', 'chsalligator chsoalligator'],
['An alligator lizard that is picked up may bite hard and hang on.', 'It rarely breaks the skin. Leave it be.', 'chsalligator'],
['A Sierra alligator lizard’s tail can be twice as long as its body.', 'That is for a tail that has never been broken off and grown again.', 'chsalligator'],
```

## Gopher snake
*Pituophis catenifer*

- **Why on the list:** The snake most likely to be mistaken for a rattlesnake, and often killed for it.
- **Status:** Not listed.
- **Where:** Lower elevations of the park, in open grassland and sandy foothill ground (1946 park booklet).
- **Know it by:** Yellow to dark brown with dark spots, 2½ to 7 feet, round pupils, no rattle.

```js
['A gopher snake can act like a rattlesnake: it hisses loudly, puffs up, flattens its head and shakes its tail.', 'In dry leaves the tail can sound like a rattle, but the snake has no venom.', 'npsgopher'],
['A gopher snake has round pupils, but a rattlesnake’s pupils are upright slits.', 'Do not get close enough to check.', 'sekirept'],
```

## Coast horned lizard
*Phrynosoma blainvillii*

- **Why on the list:** Very rare here, and a state Species of Special Concern.
- **Status:** State Species of Special Concern. Recorded in the park only once or twice.
- **Where:** **UNCONFIRMED** for the park.
- **Know it by:** A flat, wide, oval body with a crown of horns.
- **In the handbook:** Recorded once or twice.

```js
['As a last resort, a coast horned lizard can squirt blood from the corners of its eyes.', 'First it relies on its color and its spines.', 'samohorn'],
['Coast horned lizards eat mostly ants.', 'Harvester ants are a favorite.', 'samohorn'],
```

## The other reptiles

- **Why on the list:** They complete the park’s reptiles.
- **Status:** None of these is listed.

| Species | Scientific name | Know it by | Where |
|---|---|---|---|
| Sagebrush lizard | *Sceloporus graciosus* | Like a small fence lizard, often with a black mark ahead of each front leg | Up to about 10,500 feet |
| Gilbert’s skink | *Plestiodon gilberti* | Shiny, smooth scales; young have blue tails | Foothills and middle elevations, to about 7,300 feet |
| Western whiptail | *Aspidoscelis tigris* | Very fast; young have blue tails | Far western edge, barely to lower Yosemite Valley (1946) |
| Common (California) kingsnake | *Lampropeltis californiae* | Black and white rings only | **UNCONFIRMED** |
| Night snake | *Hypsiglena* species | Small, pale with dark spots, upright pupils | **UNCONFIRMED** |
| Sharp-tailed snake | *Contia tenuis* | Very small; tail ends in a sharp point | To about 6,600 feet; rare (1946) |
| Ring-necked snake | *Diadophis punctatus* | Light ring on the neck; orange-red belly | Widely spread, under rocks and logs (1946) |
| Striped racer (whipsnake) | *Masticophis lateralis* | Long, slim, dark brown, a light line along each side | **UNCONFIRMED** |
| Western racer | *Coluber constrictor* | Adults plain bluish brown with a yellow belly; young blotched | **UNCONFIRMED** |
| Valley gartersnake | *Thamnophis sirtalis* | Light side stripes with red spots | **UNCONFIRMED** |

**UNCONFIRMED:** The names in this table come partly from a 1946 park booklet. Check the current scientific names, and which lizard makes up the park’s count of seven lizards and one skink (my list has one lizard fewer).

```js
['Sagebrush lizards live as high as about 10,500 feet in the Sierra.', 'They look like small fence lizards, often with a black mark in front of each front leg.', 'usfsherps chsage'],
['Young Gilbert’s skinks have bright blue tails that keep wriggling after they break off.', 'These skinks live in the foothills and middle elevations, up to about 7,300 feet.', 'chskink'],
['Western whiptails are very fast lizards of the foothills and can live up to about 7,000 feet.', 'The young have blue tails.', 'usfsherps'],
['The night snake has a mild venom that does not harm people.', 'It has enlarged teeth at the back of the mouth.', 'chnightsnake'],
['The sharp-tailed snake eats slugs and slender salamanders.', 'Its tail ends in a sharp point.', 'chsharptail'],
['In 1946 the sharp-tailed snake was the smallest and rarest snake known in Yosemite.', 'Only four had been recorded.', 'walker46'],
['The night snake has upright slit pupils, like a rattlesnake, but it is a very small snake with no rattle.', 'Adults are seldom longer than 15 to 20 inches.', 'walker46 sekirept'],
['A ring-necked snake that is uncovered may coil its tail to show the bright orange-red underside.', 'The park’s 1946 reptile booklet describes this.', 'walker46'],
['A cornered common kingsnake may shake its tail in dry leaves until it buzzes like a rattlesnake.', 'It is a bluff.', 'walker46'],
['Young western racers are blotched and are often mistaken for young gopher snakes.', 'Adults turn a plain bluish brown with a yellow belly.', 'walker46'],
```

---

# Fish

Six kinds are native, and all of them lived only at lower elevations. The high lakes had no fish. The park says at least nine non-native kinds live here now, among them bluegill, smallmouth bass, five trout and two trout hybrids.

**In the handbook:** Waterfalls kept fish out; only rainbow trout and suckers reached the Valley; stocking by mule and airplane; 33 million fish from 1877 to 1990; trout in 245 of 2,655 waters; fish removal and frogs; Happy Isles hatchery.

**UNCONFIRMED:** The park’s page does not say which five trout and which two hybrids it counts.

Facts on how lakes recover once trout are gone are in `invertebrates.md` (Knapp and others 2005), so they are not repeated here.

```js
['No fish are native to the upper Merced River watershed above Yosemite Valley.', 'In the Valley itself, rainbow trout and the Sacramento sucker are probably the only native fish.', 'mrpwild'],
['Stocked rainbow trout interbred with and pushed out the Merced River’s own strain of rainbow trout.', 'A park river plan reports this.', 'mrpwild'],
```

## Native fish

### Rainbow trout
*Oncorhynchus mykiss*

- **Why on the list:** The only native trout.
- **Status:** Not listed.
- **Where:** Merced River and its waters below the big falls. Stocked far above them.
- **Know it by:** Many tiny black spots and a rose-colored band along each side.

```js
['The rainbow trout is the only trout native to Yosemite.', 'Every other kind of trout here was brought in.', 'evansfish'],
['The first recorded fish stocking in what is now the park was rainbow trout in 1877.', 'Settlers put them into fishless lakes in the northwest.', 'evansfish'],
['A rainbow trout has a rose-colored band along each side and many tiny black spots.', 'The spots cover its back and sides.', 'evansfish'],
```

### Sacramento sucker
*Catostomus occidentalis*

- **Why on the list:** A native that reached Yosemite Valley.
- **Status:** Not listed.
- **Where:** Merced River, including the Valley.
- **Know it by:** Yellow-brown, with a thick upper lip that sticks out. Over a foot long.

```js
['The Sacramento sucker has a flat upper lip that sticks out like a disc.', 'It is a bottom feeder, yellow-brown, and adults grow longer than a foot.', 'evansfish'],
['The suckers in Tenaya Lake are thought to have arrived with stocked trout.', 'The sucker is probably not native above the big waterfalls.', 'evansfish'],
```

### Sacramento pikeminnow
*Ptychocheilus grandis*

- **Why on the list:** A big native hunter of the lower Merced.
- **Status:** Not listed.
- **Where:** The lower Merced River up to about El Portal.
- **Know it by:** Big head and mouth, long pike-like body, muddy green. Older books use a name for this fish that is a slur. Do not repeat it.

```js
['The Sacramento pikeminnow is one of the largest minnows in North America and can grow past three feet.', 'It has a big head and mouth and a long body like a pike’s, but it is not a pike.', 'evansfish'],
```

### Hardhead
*Mylopharodon conocephalus*

- **Why on the list:** A native fish of concern in California, and rarely found in the park.
- **Status:** State Species of Special Concern.
- **Where:** The lower Merced River, near the park’s western edge.
- **Know it by:** Like a pikeminnow with a smaller mouth and a deeper body.

```js
['The hardhead is a native minnow that California lists as a species of special concern.', 'It is a poor swimmer, and introduced bass are a major threat to it.', 'cdfwhardhead cdfwlist'],
['The park’s 1949 fish book knew of only one hardhead caught inside the park, in 1934.', 'It was saved in the Yosemite Museum.', 'evansfish'],
```

### California roach
*Hesperoleucus symmetricus* (the state also uses *Lavinia symmetricus*)

- **Why on the list:** A native fish of concern in California.
- **Status:** State Species of Special Concern (the central California form).
- **Where:** Lower Merced River; also Hetch Hetchy Reservoir.
- **Know it by:** A speckled, finger-length minnow with large eyes and a pointed snout.

```js
['The California roach can live in warm water with very little oxygen.', 'It usually stays under 4 inches long, and few live past three years.', 'cdfwroach'],
['Roach were first noticed in the park in Hetch Hetchy Reservoir, in 1930.', 'A state fish account reports a large population there.', 'evansfish cdfwroach'],
```

### Riffle sculpin
*Cottus gulosus*

- **Why on the list:** A native fish of concern in California, built for fast water.
- **Status:** State Species of Special Concern.
- **Where:** Fast, rocky riffles of the lower Merced River.
- **Know it by:** A small, dark, mottled fish with a broad flat head, small eyes set high and big side fins.

```js
['The riffle sculpin has a broad, flat head with small eyes on top, and it lives among the rocks of fast riffles.', 'It has no scales.', 'evansfish'],
['Riffle sculpins need cool water, no warmer than about 79 °F for long.', 'Most adults are only about 2½ to 3 inches long.', 'cdfwsculpin'],
```

## Introduced fish

### Brook trout
*Salvelinus fontinalis*, from eastern North America

- **Why on the list:** The most abundant fish in the park.
- **Status:** Introduced.
- **Where:** High streams and lakes, mostly above 7,000 feet (1949).
- **Know it by:** Mottled, worm-like marks on the back; light spots on a dark side; orange lower fins edged white and black.

```js
['Brook trout are by far the most abundant fish in Yosemite.', 'They are native to eastern North America.', 'npsfishfaq evansfish'],
['A brook trout has mottled, worm-like marks on its back that no other Yosemite fish has.', 'Its lower fins are reddish orange with white and black edges.', 'evansfish'],
['Brook trout can breed so well that all the fish in a water stay small.', 'The park’s 1949 fish book says this happens especially in small streams.', 'evansfish'],
```

### Brown trout
*Salmo trutta*, from Europe

- **Why on the list:** A big introduced hunter in the Merced River.
- **Status:** Introduced.
- **Where:** Merced River, including Yosemite Valley, and lower lakes and streams.
- **Know it by:** Brownish yellow with black and red spots, many ringed with a pale halo.

```js
['The brown trout is the only trout in Yosemite with both black and red spots on its sides.', 'It came from Europe and was first planted here in 1897.', 'evansfish'],
['By 1948 brown trout had become abundant in Yosemite Valley, where rainbow trout once dominated.', 'Below the Valley, in faster water, rainbows were still more common.', 'evansfish'],
['The biggest brown trout on record in the park weighed 12 pounds 9 ounces.', 'It was caught in the Merced River in 1932 (as of the 1949 fish book).', 'evansfish'],
```

### Golden trout
*Oncorhynchus mykiss aguabonita*, from the Kern River country

- **Why on the list:** Anglers ask about it, and it is California’s state freshwater fish.
- **Status:** Introduced here. A state Species of Special Concern in its home streams.
- **Where:** A few very high lakes and streams.
- **Know it by:** Bright golden sides, reddish belly and fins, a row of dark upright bars.

```js
['The golden trout is California’s state freshwater fish, but it does not belong in Yosemite.', 'It is native only to a few streams of the Kern River country and has been planted widely elsewhere.', 'cdfwgolden cdfwgolden2 evansfish'],
['Golden trout were planted in Yosemite lakes above 10,000 feet starting in 1919.', 'Their sides are bright golden yellow with a row of dark bars.', 'evansfish'],
```

### Cutthroat, kokanee, smallmouth bass and bluegill

- **Why on the list:** The park names kokanee, smallmouth bass and bluegill among today’s non-native fish. Cutthroat are part of the stocking story.
- **Status:** Introduced.

| Species | Scientific name | Know it by | Where |
|---|---|---|---|
| Cutthroat trout | *Oncorhynchus clarkii* | Red slash under the jaw; no red stripe on the side | Never well established (1949) |
| Kokanee | *Oncorhynchus nerka* | Silver with a blue back; bright red when spawning | **UNCONFIRMED** |
| Smallmouth bass | *Micropterus dolomieu* | Greenish brown with upright bars; jaw ends about under the back of the eye | Merced River at El Portal |
| Bluegill | *Lepomis macrochirus* | Round, flat sunfish with a dark tab on the gill cover | **UNCONFIRMED** |

```js
['Cutthroat trout were planted in Yosemite as early as 1892 but never became well established.', 'A red slash under the jaw gives them their name.', 'evansfish'],
['Kokanee are sockeye salmon that live their whole lives in fresh water.', 'When they spawn in fall, their bodies turn bright red while their heads stay olive green.', 'cdfwkokanee npsfishfaq'],
['Smallmouth bass, brought from eastern North America, live in the Merced River at El Portal.', 'Bass are a major threat to the native hardhead.', 'mrpwild cdfwhardhead cdfwbass'],
['A smallmouth bass’s upper jaw stops at about the back of its eye.', 'A largemouth bass’s jaw reaches well past the eye.', 'mdcbass'],
['A bluegill has a dark tab on its gill cover, like a little ear.', 'It is a round, flat sunfish with an orange breast.', 'npsbluegill'],
```

## Introduced and gone

```js
['Arctic grayling were planted in a high Yosemite lake in 1930, and none have been reported since 1942.', 'A grayling has a very tall fin on its back.', 'evansfish'],
```

The 1949 fish book also says that Dolly Varden were probably put in at an early date and had not been reported in recent years.

## Fishing rules

Check these each spring, like other rules.

```js
['Anyone 16 or older needs a California license to fish in Yosemite.', 'The limit is five trout a day and ten in possession, all kinds together.', 'npsfishing'],
['Live, dead and scented bait are banned in Yosemite.', 'Lead weights must be a quarter ounce or less.', 'npsfishing'],
['Anglers and boaters should clean, drain and dry their gear before coming to Yosemite.', 'This helps keep invaders such as New Zealand mud snails out.', 'npsfishing invasive'],
```

Some waters also require that native fish be released. The park’s Superintendent’s Compendium has the details.

---

# New sources

Keys already in `sources.js` and used above: `amphib`, `reptiles`, `snakes`, `invasive`, `grinnell`, `redleg`, `bullfrog`. The link behind `grinnell` is broken; `birds.md` gives the working one.

```js
npscrlf: ['NPS: California red-legged frog', NAT + 'caredfrog.htm'],
npsfishfaq: ['NPS: Aquatic questions', NAT + 'aquaticfaq.htm'],
npsfishing: ['NPS: Fishing', VIS + 'fishing.htm'],
npsturtle: ['NPS: Northwestern pond turtle', 'https://www.nps.gov/articles/000/northwestern-pond-turtle.htm'],
npstreefrog: ['NPS blog: Sierra treefrog in summer', 'https://www.nps.gov/yose/blogs/Summer-Vacation-for-the-Sierra-Tree-Frog.htm'],
npsgopher: ['NPS: Gopher snake', 'https://www.nps.gov/articles/000/gopher-snake.htm'],
npsbluegill: ['NPS Mississippi River: Bluegill', 'https://www.nps.gov/miss/learn/nature/bluegill.htm'],
mrpwild: ['NPS 2013: Merced River Plan, wildlife', 'https://www.nps.gov/yose/learn/management/upload/mrp-deis-ch-9-nr-4-wildlife-web.pdf'],
sekirept: ['NPS Sequoia and Kings Canyon: Reptiles', 'https://www.nps.gov/seki/learn/nature/reptiles.htm'],
samohorn: ['NPS Santa Monica Mountains: Horned lizard', 'https://www.nps.gov/samo/learn/nature/hornedlizard.htm'],
usfstoad: ['US Forest Service: Yosemite Toad Conservation Assessment', 'https://www.fs.usda.gov/sites/nfs/files/legacy-media/r05/Yosemite%20Toad%20Conservation%20Assessment.pdf'],
usfsherps: ['US Forest Service: Sierra reptile guide (2022)', 'https://www.fs.usda.gov/media/236943'],
sadinski20: ['USGS 2020: Yosemite toad eggs and climate', 'https://www.usgs.gov/publications/climates-cascading-effects-disease-predation-and-hatching-success-anaxyrus-canorus'],
fws5yr26: ['US Fish and Wildlife Service 2026: yellow-legged frog review', 'https://ecosphere-documents-production-public.s3.amazonaws.com/sams/public_docs/species_nonpublish/38952.pdf'],
fr2014frogs: ['Federal Register 2014: frog and toad listing', 'https://www.federalregister.gov/documents/2014/04/29/2014-09488/endangered-and-threatened-wildlife-and-plants-endangered-species-status-for-sierra-nevada'],
fwsfylf: ['US Fish and Wildlife Service 2023: foothill yellow-legged frog', 'https://www.fws.gov/press-release/2023-08/foothill-yellow-legged-frog-receives-esa-protections'],
cbdfylf: ['Center for Biological Diversity 2019: state listing of the foothill frog', 'https://biologicaldiversity.org/w/news/press-releases/imperiled-yellow-legged-frogs-protected-under-californias-endangered-species-act-2019-12-11/'],
frturtle: ['Federal Register 2023: pond turtle proposal', 'https://www.govinfo.gov/content/pkg/FR-2023-10-03/html/2023-21685.htm'],
cbdturtle: ['Center for Biological Diversity 2026: pond turtle lawsuit', 'https://biologicaldiversity.org/w/news/press-releases/lawsuit-seeks-endangered-species-protection-for-two-west-coast-pond-turtles-2026-09-09/'],
cdfwlist: ['California Fish and Wildlife: Special Animals List, 2026', 'https://nrm.dfg.ca.gov/FileHandler.ashx?DocumentID=109406&inline='],
cdfwhardhead: ['California Fish and Wildlife: hardhead', 'https://nrm.dfg.ca.gov/FileHandler.ashx?DocumentID=104323&inline'],
cdfwroach: ['California Fish and Wildlife: California roach', 'https://nrm.dfg.ca.gov/FileHandler.ashx?DocumentID=104278&inline'],
cdfwsculpin: ['California Fish and Wildlife: riffle sculpin', 'https://nrm.dfg.ca.gov/FileHandler.ashx?DocumentID=104363&inline'],
cdfwgolden: ['California Fish and Wildlife: golden trout conservation', 'https://wildlife.ca.gov/Conservation/Fishes/California-Golden-Trout'],
cdfwgolden2: ['California Fish and Wildlife: fishing for golden trout', 'https://wildlife.ca.gov/Fishing/Inland/California-Golden-Trout'],
cdfwkokanee: ['California Fish and Wildlife: kokanee', 'https://wildlife.ca.gov/Fishing/Inland/Kokanee'],
cdfwbass: ['California Fish and Wildlife: black bass', 'https://wildlife.ca.gov/Fishing/Inland/Black-Bass'],
mdcbass: ['Missouri Department of Conservation: smallmouth bass', 'https://mdc.mo.gov/discover-nature/field-guide/smallmouth-bass'],
ucdvenom: ['UC Davis: ground squirrels and rattlesnakes', 'https://www.ucdavis.edu/news/feisty-squirrels-hold-clues-treatment-rattlesnake-bites-0'],
evansfish: ['Evans & Wallis, Fishes of Yosemite National Park (1949)', LIB + 'fishes/fishes.pdf'],
walker46: ['M. V. Walker, Reptiles and Amphibians of Yosemite (1946)', LIB + 'reptiles/reptiles.pdf'],
daversa26: ['Science News 2026: Yosemite toads and chytrid', 'https://www.sciencenews.org/article/yosemite-toads-fungus-chytrid-winter'],
briggs10: ['Briggs and others 2010, PNAS', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2906864'],
vred19: ['Vredenburg and others 2019, PLOS ONE', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6752790'],
reeder12: ['Reeder and others 2012, PLOS ONE', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3299797'],
wente03: ['Wente & Phillips 2003, American Naturalist', 'https://www.journals.uchicago.edu/doi/10.1086/378253'],
feldman09: ['Feldman and others 2009, PNAS', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2726340'],
wake97: ['Wake 1997, PNAS', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC33701'],
lane98: ['Lane & Quistad 1998, Journal of Parasitology', 'https://pubmed.ncbi.nlm.nih.gov/9488334/'],
ucblizard: ['UC Berkeley 1998: lizard blood and Lyme disease', 'https://newsarchive.berkeley.edu/news/berkeleyan/1998/0429/lizard.html'],
rundus07: ['Rundus and others 2007, PNAS', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1950100'],
matthews02: ['Matthews, Knapp & Pope 2002, Journal of Herpetology', 'https://research.fs.usda.gov/treesearch/9749'],
knapp05bc: ['Knapp 2005, Biological Conservation', 'https://www.waterboards.ca.gov/water_issues/programs/tmdl/records/state_board/2006/ref679.pdf'],
barry13: ['Barry & Fellers 2013, Herpetological Conservation and Biology', 'https://www.herpconbio.org/Volume_8/Issue_2/Barry_Fellers_2013.pdf'],
adams23: ['Adams and others 2023, Northwestern Naturalist', 'https://escholarship.org/content/qt10t6s4s0/qt10t6s4s0.pdf'],
kamoroff20: ['Kamoroff and others 2020, Biological Invasions', 'https://link.springer.com/doi/10.1007/s10530-019-02116-4'],
eoltoad: ['Encyclopedia of Life: Yosemite toad', 'https://media.eol.org/pages/1019251/articles'],
eollyell: ['Encyclopedia of Life: Mount Lyell salamander', 'https://media.eol.org/pages/1038855/articles'],
calwild: ['California Wild 2002: salamander habitats', 'https://research.calacademy.org/calwild/2002fall/stories/habitats.html'],
berkeleytongue: ['UC Berkeley 1997: how salamanders catch prey', 'https://newsarchive.berkeley.edu/news/media/releases/97legacy/salamander.html'],
chsnylf: ['CaliforniaHerps: Sierra Nevada yellow-legged frog', 'https://www.californiaherps.com/frogs/pages/r.sierrae.html'],
chbull: ['CaliforniaHerps: American bullfrog', 'https://californiaherps.com/frogs/pages/l.catesbeianus.html'],
chtreefrog: ['CaliforniaHerps: treefrog calls', 'https://californiaherps.com/frogs/pages/p.sierra.sounds.html'],
chfrogsid: ['CaliforniaHerps: red-legged and yellow-legged frogs', 'https://californiaherps.com/identification/frogsid/redandyellowleggedfrogs.html'],
chtoads: ['CaliforniaHerps: telling toads apart', 'https://californiaherps.com/identification/frogsid/toads.id.html'],
chnewt: ['CaliforniaHerps: Sierra newt', 'https://californiaherps.com/salamanders/pages/t.sierrae.html'],
chensatina: ['CaliforniaHerps: Sierra Nevada ensatina', 'https://californiaherps.com/salamanders/pages/e.e.platensis.html'],
chhellhollow: ['CaliforniaHerps: Hell Hollow slender salamander', 'https://californiaherps.com/salamanders/pages/b.diabolicus.html'],
charboreal: ['CaliforniaHerps: arboreal salamander', 'https://californiaherps.com/salamanders/pages/a.lugubris.html'],
chcouchii: ['CaliforniaHerps: Sierra gartersnake', 'https://californiaherps.com/snakes/pages/t.couchii.html'],
chelegans: ['CaliforniaHerps: mountain gartersnake', 'https://californiaherps.com/snakes/pages/t.e.elegans.html'],
chkingsnake: ['CaliforniaHerps: mountain kingsnake', 'https://californiaherps.com/snakes/pages/l.zonata.html'],
chnightsnake: ['CaliforniaHerps: night snake', 'https://californiaherps.com/snakes/pages/h.o.nuchalata.html'],
chsharptail: ['CaliforniaHerps: sharp-tailed snake', 'https://californiaherps.com/snakes/pages/c.tenuis.html'],
chfence: ['CaliforniaHerps: Sierra fence lizard', 'https://www.californiaherps.com/lizards/pages/s.o.taylori.html'],
chsage: ['CaliforniaHerps: fence and sagebrush lizards', 'https://californiaherps.com/identification/lizardsid/fencesagebrushcomparison.html'],
chsalligator: ['CaliforniaHerps: Sierra alligator lizard', 'https://californiaherps.com/lizards/pages/e.c.palmeri.html'],
chsoalligator: ['CaliforniaHerps: southern alligator lizard', 'https://www.californiaherps.com/lizards/pages/e.multicarinata.html'],
chskink: ['CaliforniaHerps: Gilbert’s skink', 'https://californiaherps.com/lizards/pages/p.g.gilberti.html'],
cosewicboa: ['COSEWIC (Canada): rubber boa assessment', 'https://www.canada.ca/en/environment-climate-change/services/species-risk-public-registry/cosewic-assessments-status-reports/rubber-boa/chapter-6.html'],
```

## Things I could not confirm

- The five trout and two hybrids in the park’s count of non-native fish.
- Whether foothill yellow-legged frogs were released in 2026.
- A final federal decision on the pond turtle (none found as of today).
- How common the California toad is now.
- The Mount Lyell salamander’s tongue speed, which was measured on relatives.
- The Daversa and others 2026 paper on toads and chytrid: the publisher’s page would not open, so the numbers come from Science News.
- The names and current science in the short table of other reptiles, and the seventh lizard in the park’s count.
- Where several of the less common snakes and two of the introduced fish live in the park.
