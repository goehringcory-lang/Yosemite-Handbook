# Wildflowers and other non-woody plants, fungi and lichens of Yosemite

Research file for The Yosemite Handbook, written 2026-12-23 (UTC). It covers wildflowers, rare plants, grasses and sedges, ferns, mosses, weeds, fungi and lichens. Trees, shrubs and animals are in the other files of this folder.

## Read this first

**How species were chosen.** “Most important” here means at least one of these. It is our choice. No park list ranks species this way.

| Code | Meaning |
|---|---|
| K | Ecologically key: common enough or connected enough that much depends on it |
| P | Protected, rare or at risk |
| S | Found mainly or only in the Sierra Nevada |
| H | Part of the park’s history, including Native use and the history of science |
| V | Visitors ask about it, or it affects their safety |

**How to merge.** Each `js` line is in the handbook’s fact format: first sentence, support, source keys. Keys that are new are listed at the end in the form `sources.js` uses. Keys already in `sources.js` that are reused: `bloom`, `lichen`, `rules`, `seqfs`, `ynn`. Facts already in the handbook were not repeated.

**Rare plants.** Only general habitat and broad height belts are given. Several sources name exact places. Do not copy any place from them.

**How sure.** Each fact rests on the source named. Most web pages were read as summaries made by a fetch tool, not line by line. The 2010 rare plant report, the old flora, fern and Nature Notes books and the wetland data were read in the parts that matter, from the project library. Lines marked **(field)** are general botany knowledge that was not checked against a source here. **Our count** means counted here from the park’s wetland monitoring data (16 Yosemite wetlands, 2014 to 2022). Treat it as preliminary.

## Check these against the handbook before merging

1. **Bog-orchid date.** The handbook says “An orchid new to science was found here in 2003.” That follows the NPS meadows page. The NPS 2007 news release says the Yosemite bog-orchid was first collected in 1923, found again in 1993 and named in 2007. A safer line is the second bog-orchid fact below.
2. **Lichen climbers.** The handbook says experts and climbers began to collect lichens in 2008. The NPS lichen page says climbers helped beginning in 2007, and more than 100 species were added to the park list in 2008.
3. **Blackberry at its peak.** The NPS invasive plants page says about 80 acres of the Valley. The 2024 work plan says 130 canopy acres. They probably measure different things.
4. **How many rare plants.** NPS (2015) says 109 of the park’s plants have a special status. The 2010 survey report lists 151 kinds. The Foundation document, which the handbook uses, says more than 160 are rare.
5. **Congdon’s lewisia.** NPS lists it among four state-rare plants of the park, and the park’s species list has it as present and rare. The 2010 surveys found no documented population inside the park itself.
6. **Owls.** One mistletoe fact below mentions that spotted owls nest on mistletoe brooms. It gives no place. Drop it if owls should not appear at all.

## Checked against the park’s species list

The [NPS species list for Yosemite](https://irma.nps.gov/NPSpecies/Reports/SpeciesList/Species%20Full%20List/YOSE/11/true) was read on 2026-12-23 for most plants named here (not mosses, fungi or lichens). It uses older names such as *Mimulus*, *Dodecatheon* and *Polygonum bistortoides*.

- **Common:** showy milkweed, cow parsnip, Parish’s yampah, soaproot, yarrow, Sierra lessingia, Gray’s lupine, western bistort, corn lily, Jeffrey’s shooting star, tinker’s penny, Macloskey’s violet, little elephant’s head, Lewis’ monkeyflower, crimson columbine, fireweed, fiddleneck (*Amsinckia menziesii* var. *intermedia*), mountain pride, pussy paws, spreading phlox, alpine gold, alpine buttercup, white mariposa (*Calochortus venustus*), Sierra tiger lily (*Lilium parvum*), pinedrops, spotted coralroot, horsetails, bracken, goldback fern, bird’s-foot fern, Bridges’ cliff brake, tufted hairgrass, shorthair sedge, bull thistle, Kentucky bluegrass.
- **Uncommon:** California poppy, tufted poppy, spider lupine, harlequin lupine, owl’s clover, baby blue eyes, Leichtlin’s mariposa, Washington lily, scarlet monkeyflower, alpine columbine, Applegate’s paintbrush, elephant’s head, monkshood, steer’s head, Sierra primrose, sky pilot, shorthair reedgrass, deergrass, giant chain fern, coffee fern, Brewer’s cliff brake, yellow star-thistle, oxeye daisy, cheatgrass, velvet grass, reed canary grass, mullein, Himalayan and cut-leaved blackberry.
- **Rare (give no places):** Yosemite bog-orchid, both woolly sunflowers, Yosemite onion, both lewisias, short-leaved hulsea, mountain lady’s slipper, **round-leaved sundew, sugar stick**, pansy and slender-stemmed monkeyflowers, slender lupine, Bolander’s clover, Tompkins’ sedge, mountain bent grass.
- **Not on the list:** *Carex barbarae* (Santa Barbara sedge), *Lilium pardalinum* (leopard lily), *Perideridia gairdneri*.

## Quick index

| Species or group | Why | Status |
|---|---|---|
| Tufted and California poppy | V H | native |
| Lupines | V H | native |
| Fiddleneck, popcorn flower, owl’s clover, baby blue eyes | V | native |
| Soaproot | H V | native |
| Showy milkweed | K H V | native |
| Cow parsnip | V | native, sap burns skin |
| Mariposa lilies | H V | native |
| Sierra tiger lily and Washington lily | V | native |
| Parish’s yampah | K H | native |
| Western bistort and common wetland flowers | K | native |
| Shooting stars | K V | native |
| Corn lily | K V H | native, poisonous |
| Larkspur and monkshood | V | native, poisonous |
| Elephant’s heads | V | native |
| Paintbrushes | V | native |
| Monkeyflowers | H V | native |
| Columbines | H V | native |
| Fireweed | K V | native |
| Sierra lessingia | H | native |
| Yarrow | H | native |
| Mountain pride, pussy paws, spreading phlox | V | native |
| Sierra primrose | V | native, uncommon here |
| Sky pilot, alpine gold | S V | native |
| Alpine buttercup, steer’s head | V | native |
| Pinedrops, coralroot, sugar stick | V | native; sugar stick is rare |
| Dwarf mistletoes | K | native parasites |
| Yosemite bog-orchid | P S | rare |
| Yosemite woolly sunflower | P S | rare |
| Congdon’s woolly sunflower | P S | state rare |
| Yosemite onion | P S | state rare |
| Congdon’s lewisia | P S | state rare |
| Yosemite lewisia | P S | rare |
| Short-leaved hulsea | P S | rare |
| Mountain lady’s slipper | P V | watch list, Forest Service sensitive |
| Round-leaved sundew | P V | rare here |
| Pansy and slender-stemmed monkeyflowers | P S | rare |
| Slender lupine, Bolander’s clover | P S | rare |
| Tompkins’ sedge | P S | state rare |
| Mountain bent grass | P | rare in California |
| Shorthair sedge and shorthair reedgrass | K | native |
| Wetland sedges, rushes and grasses | K | native |
| Deergrass, Santa Barbara sedge | H | native |
| Bracken, giant chain fern | K H V | native |
| Goldback, coffee, bird’s-foot and cliff brake ferns | V H | native |
| Horsetails, moonworts | H V P | native |
| Wetland mosses, peat moss, fens | K | native |
| Bryologists’ finds | H P | one species new to science |
| Yellow star-thistle | K V | invasive |
| Himalayan blackberry | K V | invasive |
| Velvet grass, bull thistle, cheatgrass | K | invasive |
| Rush skeletonweed, spotted knapweed, other watch-list weeds | K | invasive |
| Mullein, Kentucky bluegrass, reed canary grass | K | introduced |
| Morels | K V | native |
| Death cap | V | deadly poison |
| Oyster mushroom and worm-trapping fungi | V | native |
| Truffles and root partner fungi | K | native |
| Root fungi of giant sequoias | K | native |
| Annosus root disease | K V | native pathogen |
| White pine blister rust | K P | introduced pathogen |
| Honey mushroom, shelf fungi, snowbank fungi | K V | native |
| Lichens as a group, Solorina | K P | hundreds of kinds; some rare |
| Wolf lichen, rock tripe, orange and crust lichens | V K | native |
| Horsehair and beard lichens | K | pollution-sensitive |
| Watermelon snow (an alga) | V | native |

---

## 1. Flowers of the low slopes and the Valley

Low slopes here means the western foothills and river canyons, about 1,800 to 4,500 feet **(field)**.

### Poppies: tufted poppy (*Eschscholzia caespitosa*) and California poppy (*E. californica*)
- **Why:** V H. The California poppy is the state flower. **Status:** native; both are on the park’s species list as uncommon.
- **Where:** dry grassy and rocky slopes, low elevation.
- **Recognize:** four orange petals and finely cut blue-green leaves. The California poppy has a flat pink rim under the flower that the tufted poppy lacks **(field)**.

```js
['Tufted poppies are among the first flowers on Yosemite’s low slopes.', 'The park’s flower guide lists them from March to May.', 'bloom'],
['The California poppy, the state flower, closes every night.', 'It stays shut on cloudy days too.', 'fspoppy'],
```

### Lupines (*Lupinus*)
- **Why:** V H. **Status:** native (the rare slender lupine is in section 5).
- **Where:** spider and harlequin lupines on low slopes. Other lupines climb high into the mountains **(field)**.
- **Recognize:** leaflets spread like fingers from one point; pea-like flowers in spikes **(field)**.

```js
['Harlequin lupine is the only lupine in Yosemite with both yellow and pink petals.', 'It grows at the lower elevations.', 'commonfl'],
['Gray’s lupine was first described from plants collected at Wawona.', 'Botanists call such a place the type locality of a species.', 'commonfl'],
['A lupine that William Brewer collected near Yosemite Valley in June 1863 now carries his name.', 'Its scientific name is Lupinus breweri.', 'botany78'],
```

### Spring annuals: fiddlenecks, popcorn flowers, purple owl’s clover, baby blue eyes
- **Why:** V. **Status:** native. **Where:** low grassy slopes.
- **Recognize:** fiddlenecks carry orange-yellow flowers on a coiled tip; popcorn flowers are tiny and white; owl’s clover makes purple-pink brushes; baby blue eyes are sky-blue cups **(field)**.

```js
['Fiddlenecks, popcorn flowers and owl’s clover open on Yosemite’s low slopes from March to May.', 'Baby blue eyes are out by mid-May.', 'bloom'],
```

### Soaproot (*Chlorogalum pomeridianum*)
- **Why:** H V. **Status:** native. **Where:** dry foothill slopes and open woods.
- **Recognize:** a clump of long wavy leaves, then a tall branched stalk of small white flowers that open late in the day.

```js
['Soaproot flowers open in the evening.', 'Each has six white parts with a green midline, on a stalk that can reach 6 feet.', 'fssoaproot'],
['Soaproot gave California Indian people soap, brushes and glue.', 'Miwok brushes were made from the fibers of the bulb, with bulb paste for a handle.', 'soapbrush nrcsuses'],
['Raw soaproot bulbs are poisonous, but baked ones are sweet.', 'Miwok people baked them.', 'fssoaproot bulbs'],
```

### Showy milkweed (*Asclepias speciosa*)
- **Why:** K H V. Food plant for monarch butterflies. **Status:** native. **Where:** meadows and open ground, low to middle elevation.
- **Recognize:** gray-green velvety leaves in opposite pairs, 4 to 7 inches long; round heads of rose-purple flowers; fat woolly pods.

```js
['Monarch butterflies lay their eggs only on milkweeds, such as Yosemite’s showy milkweed.', 'The sap holds heart poisons, and caterpillars that eat it taste bad to birds.', 'milkweedguide trailvalley'],
['Showy milkweed sends silky seeds out of woolly pods in autumn.', 'The pods are 3 to 5 inches long.', 'milkweedguide trailvalley'],
```

### Cow parsnip (*Heracleum maximum*)
- **Why:** V, safety. **Status:** native. **Where:** moist meadows and streambanks.
- **Recognize:** very tall coarse stalks, huge toothed leaves, flat lacy white heads.

```js
['Cow parsnip sap can make skin blister in sunlight.', 'The plant’s chemicals make skin very sensitive to the sun, so keep it off bare skin.', 'cowparsnip'],
['Cow parsnip holds broad, flat heads of creamy flowers over wet meadows.', 'Each head is made of 15 to 30 smaller clusters, and the plant grows up to about 8,000 feet.', 'trailvalley'],
```

### Mariposa lilies (*Calochortus*)
- **Why:** H V. **Status:** native. **Where:** gravelly ground, foothills to high country **(field)**.
- **Recognize:** three broad petals forming a cup, often marked inside; a few grass-like leaves that wither early.

```js
['The mariposa lily takes its name from the Spanish word for butterfly.', 'Leichtlin’s mariposa, white with a dark purple spot on each petal, keeps to gravelly ground.', 'trailsub'],
['Miwok people roasted mariposa lily bulbs in hot ashes.', 'After about twenty minutes they were soft like boiled potatoes.', 'bulbs'],
```
Educator note: digging or picking is not allowed in the park (`rules`).

### Sierra tiger lily, also called leopard lily (*Lilium parvum*), and Washington lily (*L. washingtonianum*)
- **Why:** V. **Status:** native.
- **Where:** tiger lily in wet meadows and along streams; Washington lily in open forest and brush **(field)**.
- **Recognize:** the tiger lily has small orange flowers with dark spots **(field)**; the Washington lily is tall, white and fragrant.
- **Name:** the park’s flower guide says leopard lily, which usually means *Lilium pardalinum*. The park’s species list has *L. parvum* and no *L. pardalinum*.

```js
['Leopard lilies bloom in Yosemite’s wet meadows.', 'The park’s flower guide lists them beside corn lily and shooting stars.', 'bloom'],
['The Washington lily is named for Martha Washington, not for the state.', 'Albert Kellogg named it in 1859.', 'fswashlily'],
['The Washington lily can grow as tall as a person and smells sweet.', 'It reaches about 6.5 feet and grows from about 1,300 to 7,200 feet in its range.', 'fswashlily'],
```

## 2. Meadows and wet places

### Parish’s yampah (*Perideridia parishii*)
- **Why:** K H. **Status:** native. **Where:** wet and moist meadows.
- **Recognize:** small flat-topped white flower clusters on thin stems, with few narrow leaflets **(field)**.

```js
['Parish’s yampah is one of the most common plants in Yosemite’s monitored wetlands.', 'It turned up in 13 of 16 (our count from the monitoring data, preliminary).', 'sienwet'],
['Miwok people boiled yampah roots and ate them like potatoes.', 'Barrett and Gifford recorded that the root is white inside.', 'bulbs'],
```
Note: the old book lists the plant as *Carum gairdneri*, an old name used for yampah, and gives it a slur as a common name. Which yampah was meant is not certain. Do not quote the old common name.

### Western bistort (*Bistorta bistortoides*)
- **Why:** K. **Status:** native. **Where:** wet meadows, middle to high elevation.
- **Recognize:** a short white to pale pink bottlebrush on a slender stem **(field)**.

```js
['Western bistort was found in more of Yosemite’s monitored wetlands than any other flowering plant.', 'It grew in 14 of 16 (our count, preliminary).', 'sienwet'],
```

### Other common wetland flowers: tinker’s penny, Macloskey’s violet, alpine aster, primrose monkeyflower
- **Why:** K. **Status:** native. **Scientific names:** *Hypericum anagalloides*, *Viola macloskeyi*, *Oreostemma alpigenum*, *Erythranthe primuloides*.
- **Where:** wet meadows and fens.
- **Recognize:** tinker’s penny is a low mat with small salmon-yellow flowers; Macloskey’s violet is small and white; alpine aster carries one purple head; primrose monkeyflower is a tiny yellow flower on a hair-thin stalk **(field)**.

```js
['Tinker’s penny, Macloskey’s violet, alpine aster and primrose monkeyflower are common in Yosemite’s wetlands.', 'Each turned up in 11 or more of 16 (our count, preliminary).', 'sienwet'],
```

### Shooting stars (*Primula jeffreyi*, long called *Dodecatheon*, and relatives)
- **Why:** K V. **Status:** native. **Where:** wet meadows, middle elevation to subalpine.
- **Recognize:** nodding magenta flowers with petals swept back and a dark point below.

```js
['Bees shake pollen out of shooting stars by buzzing.', 'The buzz shakes the pollen loose.', 'commonfl cebrshoot'],
['Jeffrey’s shooting star is the most common shooting star in Yosemite.', 'It grew in 8 of 16 monitored wetlands (our count, preliminary).', 'commonfl sienwet'],
```

### Corn lily (*Veratrum californicum*)
- **Why:** K V H. **Status:** native, poisonous. **Where:** damp meadows and seeps.
- **Recognize:** tall thick stalk with broad ribbed leaves like a young corn plant; cream-white flowers at the top.

```js
['Corn lily roots are 5 to 10 times as poisonous as its leaves.', 'The plant stands about 5 to 6.5 feet tall in damp meadows and seeps.', 'arsveratrum'],
['A chemical from corn lily helped open a new way to treat cancer.', 'Sheep that ate it in Idaho in the 1950s bore lambs with one eye; the cause, cyclopamine, blocks a growth signal that two cancer drugs now target.', 'cyclopamine'],
```

### Larkspurs (*Delphinium*) and monkshood (*Aconitum columbianum*)
- **Why:** V, safety. **Status:** native, poisonous. **Where:** wet meadows and streambanks; some larkspurs on drier ground **(field)**.
- **Recognize:** spikes of blue to purple spurred flowers above deeply cut leaves **(field)**.

```js
['Larkspurs are poisonous from root to flower.', 'They have killed many grazing cattle.', 'arslarkspur'],
['Larkspur flowers carry a spur, while monkshood flowers wear a hood.', 'Both are tall, with blue to purple flowers.', 'arslarkspur'],
```
Monkshood is also poisonous **(field)**.

### Elephant’s head (*Pedicularis groenlandica*) and little elephant’s head (*P. attollens*)
- **Why:** V. **Status:** native. **Where:** wet meadows, subalpine.
- **Recognize:** a spike of small pink-purple flowers, each shaped like an elephant’s head.

```js
['Each tiny flower of elephant’s head looks like an elephant’s head.', 'You can see the broad forehead, two floppy ears and a raised trunk.', 'trailsub'],
['Little elephant’s head takes some of its food from the roots of other plants.', 'The park’s flower guide calls it a root parasite.', 'commonfl'],
```

### Paintbrushes (*Castilleja*)
- **Why:** V. **Status:** native. **Where:** from dry slopes to wet subalpine meadows.
- **Recognize:** brushes of red or orange; most of the color is in leaf-like bracts, not petals **(field)**.

```js
['Paintbrushes are partial parasites that tap the roots of other plants.', 'They still make some of their own food.', 'commonfl'],
```

### Monkeyflowers (*Erythranthe*, long called *Mimulus*)
- **Why:** H V. Yosemite is where classic experiments on how new species arise were run. **Status:** native (two rare kinds are in section 5).
- **Where:** seeps, streambanks and moist gravel, foothills to high country.
- **Recognize:** two-lipped flowers, yellow, pink or red; the lips look a bit like a face **(field)**.

```js
['Yosemite has 28 species of monkeyflower.', 'Researchers there have studied how wet or dry a spot each kind can take.', 'monkeyblog'],
['A monkeyflower’s two-lipped stigma closes when something touches it.', 'The stigma is the part that catches pollen.', 'commonfl'],
['Near Wawona, bees and hummingbirds chose different monkeyflowers.', 'In a test with hybrid plants, bees favored large, pale flowers, and hummingbirds favored red ones rich in nectar.', 'schemske99'],
['Changing one color gene changed which animals came to a monkeyflower.', 'At Mather, the swap gave the red species 74 times as many bee visits, and the pink species 68 times as many hummingbird visits.', 'bradshaw03'],
['The pink Lewis’ monkeyflower and the scarlet monkeyflower rarely cross, partly because each draws its own visitors.', 'A 2003 study found that natural barriers stop about 99.9% of gene flow between them.', 'ramsey03'],
['The pink Lewis’ monkeyflower mostly grows higher than the scarlet one.', 'In herbarium records it averages about 7,400 feet, against about 3,700 feet for the scarlet.', 'ramsey03'],
```

### Columbines: crimson (*Aquilegia formosa*) and alpine (*A. pubescens*)
- **Why:** H V. **Status:** native. **Where:** crimson in moist forest and streamsides; alpine columbine in high rocky places.
- **Recognize:** five long spurs. Red and yellow below, pale and upright up high.

```js
['Crimson columbine is built for hummingbirds, and alpine columbine for hawk moths.', 'The red one has long spurs; the alpine one holds pale flowers upright.', 'commonfl'],
['Crimson and alpine columbine stay apart partly because each suits a different place and a different pollinator.', 'A study along a slope from lower crimson to higher alpine columbines found their genetic markers followed the habitat.', 'hodges94'],
```
Where that study was done was not confirmed from its abstract.

### Fireweed (*Chamaenerion angustifolium*)
- **Why:** K V. **Status:** native. **Where:** burned and disturbed ground, moist places.
- **Recognize:** tall spikes of rose-pink flowers, narrow leaves whose veins do not reach the edge.

```js
['Fireweed is quick to colonize burned ground.', 'One plant can produce 80,000 seeds, each with a tuft of silk.', 'fsfireweed'],
['Fireweed leaf veins stop short of the leaf edge.', 'Its pink spikes bloom from June to September.', 'fsfireweed'],
```

### Sierra lessingia (*Lessingia leptoclada*)
- **Why:** H. **Status:** native. **Where:** roadsides and dry flats.
- **Recognize:** small lavender flower heads on wiry gray stems **(field)**.

```js
['Sierra lessingia was first discovered in Yosemite Valley.', 'It grows along roadsides and in dry flats.', 'commonfl'],
```

### Yarrow (*Achillea millefolium*)
- **Why:** H. The plant in a famous field experiment. **Status:** native. **Where:** nearly everywhere, low to high.
- **Recognize:** feathery leaves, flat white flower heads **(field)**.

```js
['Yarrow helped show that plants are fitted to the places they live.', 'Scientists grew yarrow from the coast to the Sierra side by side in gardens near sea level, at Mather (4,500 feet) and at 10,000 feet near the park’s eastern edge.', 'clausen dirzo'],
['Scientists are re-running a famous yarrow study about 90 years later.', 'They want to see how the plants’ fit to their places holds up as the climate changes.', 'dirzo'],
```

## 3. High country and bare rock

### Mountain pride (*Penstemon newberryi*)
- **Why:** V. **Status:** native. **Where:** rocky places and granite gravel.
- **Recognize:** low mats with deep pink, two-lipped tubes.

```js
['Mountain pride splashes deep pink across rocky places in summer.', 'It grows about a foot tall, blooms from June to August and draws bees.', 'mtnpride'],
```

### Pussy paws (*Calyptridium umbellatum*)
- **Why:** V. **Status:** native. **Where:** open sandy and gravelly flats, up to tree line.
- **Recognize:** a flat rosette with soft round heads of pink to white flowers at the ends of leaning stems.

```js
['Pussy paws stand up in the warmth of day and lie down in the cool of evening.', 'The soft pink and white heads look like a kitten’s paw, and the plant grows up to tree line.', 'trailvalley'],
```

### Spreading phlox (*Phlox diffusa*) and sulfur buckwheat (*Eriogonum umbellatum*)
- **Why:** V. **Status:** native. **Where:** gravelly slopes. **Recognize:** phlox in low white or lilac mats; buckwheat in round yellow heads **(field for the buckwheat)**.

```js
['Spreading phlox makes low mats of white to lilac flowers on gravel slopes.', 'Each mat is about 3 to 10 inches across.', 'hubbard'],
```

### Sierra primrose (*Primula suffrutescens*)
- **Why:** V. **Status:** native. An old park account calls it rare here, so it is treated like a rare plant: no places.
- **Where:** cracks in granite near high summits.
- **Recognize:** creeping woody stems, spoon-shaped toothed leaves, rose-purple to crimson flowers.

```js
['Sierra primrose is a small, shrubby plant with crimson to purple flowers that smell sweet.', 'Helen Sharsmith called it one of the rarest and most beautiful of the park’s small alpine plants (1934).', 'ynn'],
```
The source is Yosemite Nature Notes 13(9), read from the project library copy. The page also names places. Do not copy them.

### Sky pilot (*Polemonium eximium*)
- **Why:** S V. **Status:** native. Endemic to the Sierra Nevada **(field)**.
- **Where:** the highest peaks only.
- **Recognize:** dense blue-lavender heads, tiny crowded leaflets, sticky, with a musky smell.

```js
['Sky pilot grows only on or near the tops of the highest peaks.', 'Its blue-lavender heads smell musky and sweet, and it can hang on in cracks with almost no soil.', 'trailalp'],
```

### Alpine gold (*Hulsea algida*)
- **Why:** S V. **Status:** native. **Where:** rocky peaks above tree line.
- **Recognize:** like a large yellow dandelion with long toothed leaves; sticky. The handbook already says it blooms in July.

```js
['Alpine gold looks like a giant dandelion on the high peaks.', 'It grows from about 10,000 to 13,000 feet, smells of balsam, and was first collected on Mount Dana in 1865.', 'trailalp'],
```

### Alpine buttercup (*Ranunculus eschscholtzii*) and steer’s head (*Dicentra uniflora*)
- **Why:** V. **Status:** native. **Where:** high gravel, streamlets and snowbank edges.
- **Recognize:** steer’s head is a single tiny pink flower shaped like a cow skull on a leafless stem **(field for the shape)**.

```js
['Alpine buttercup can bloom right beside melting snowbanks.', 'Its flowers, up to three quarters of an inch wide, also line gravelly streamlets in July and August.', 'commonfl hubbard'],
['Steer’s head is a tiny flower that is easy to walk past.', 'Its leafless stems stand only 1 to 3 inches high, and it is among the first flowers of the high country.', 'bloom hubbard'],
```

## 4. Forest plants, and plants that live off others

The handbook already has the snow plant and says pinedrops, coralroot and sugar stick live the same way.

### Pinedrops (*Pterospora andromedea*)
- **Why:** V. **Status:** native. **Where:** conifer forest.
- **Recognize:** tall, unbranched, sticky reddish stalks with hanging urn-shaped flowers. Dry brown stalks mark the spot later.

```js
['Pinedrops send up tall, sticky, reddish stalks hung with small urn-shaped flowers.', 'The dried stalks stay standing long after flowering.', 'fspinedrops'],
```

### Spotted coralroot (*Corallorhiza maculata*)
- **Why:** V. An orchid. **Status:** native. **Where:** conifer forest floor.
- **Recognize:** leafless reddish-brown stems with small spotted orchid flowers **(field)**.

```js
['Coralroot orchids mostly do not make their own food.', 'Most have no working green and live off fungi in their roots.', 'fscoralroot'],
```

### Sugar stick (*Allotropa virgata*)
- **Why:** V. **Status:** native; rare on the park’s species list, so give no places. **Where:** conifer forest.
- **Recognize:** stems striped red and white like a candy stick **(field)**. No new fact; see the snow plant page.

### Dwarf mistletoes (*Arceuthobium*)
- **Why:** K. **Status:** native parasites of conifers. **Where:** forest.
- **Recognize:** small yellow-green jointed shoots on branches; thick tangles of twigs called brooms **(field)**. Oak mistletoe is a different plant **(field)**.

```js
['Fishers in the southern Sierra often rest in big trees full of mistletoe.', 'In one study the rest trees were large and often infested.', 'purcell09'],
['California spotted owls sometimes nest on mistletoe brooms.', 'A broom is a thick tangle of branches that the mistletoe causes.', 'spotowl'],
```

## 5. Rare and protected plants

No places. Heights are broad belts. Status is as written in the 2010 report (surveys of 2003 and 2004) unless noted. Current state and native plant society lists were not checked because those pages would not load. Status words: **state rare** is California’s legal “rare” listing; **CNPS 1B** means rare in California and elsewhere; **CNPS 2** rare in California but more common elsewhere; **CNPS 4** a watch list; **FS sensitive** is a Forest Service list.

### Yosemite bog-orchid (*Platanthera yosemitensis*)
- **Why:** P S. **Status:** rare; nine known sites when named (2007). **Where:** wet meadows and seeps.
- **Recognize:** a thin wand of very small yellowish-green flowers **(field for the color)**.

```js
['The Yosemite bog-orchid is the only orchid found only in the Sierra Nevada.', 'Botanists Peggy Moore, Alison Colwell and Charles Sheviak named it as a new species in 2007.', 'yborchid'],
['The Yosemite bog-orchid was collected in 1923 and then went unnoticed for seventy years.', 'George Henry Grinnell collected it, and botanists found it again in 1993.', 'yborchid'],
['The Yosemite bog-orchid smells so strong that people compare it to horse corrals or strong cheese.', 'The smell may draw mosquitoes or flies to pollinate it.', 'yborchid'],
```

### Yosemite woolly sunflower (*Eriophyllum nubigenum*)
- **Why:** P S. **Status:** CNPS 1B, FS sensitive. **Where:** open benches of fine granite gravel.
- **Recognize:** a tiny woolly-white annual with small yellow heads **(field)**.

```js
['The Yosemite woolly sunflower was believed extinct until a botanist found it again in 1980.', 'Katherine Brandegee first collected it in 1883.', 'rare2010'],
['The Yosemite woolly sunflower is a tiny annual of granite gravel.', 'It lives only in the central Sierra, in fewer than twenty known places, often in the shelter of shrubs or boulders.', 'rare2010'],
```

### Congdon’s woolly sunflower (*Eriophyllum congdonii*)
- **Why:** P S. **Status:** state rare, CNPS 1B, FS sensitive. **Where:** foothill grassland and live oak woodland.
- **Recognize:** a small annual with woolly stems and yellow daisy heads **(field)**.

```js
['Congdon’s woolly sunflower lives only in a small part of the Sierra foothills.', 'California listed it as rare in 1982, and a weed, yellow star-thistle, is its main threat.', 'rare2010'],
```

### Yosemite onion (*Allium yosemitense*)
- **Why:** P S. **Status:** state rare, CNPS 1B, FS sensitive. **Where:** rocky outcrops and scree, about 2,600 to 7,200 feet in its range.
- **Recognize:** an onion, with a round cluster of pale flowers on a leafless stalk **(field)**.

```js
['Enid Michael first collected the Yosemite onion in 1922.', 'California lists it as rare, and it grows on rocky outcrops and scree.', 'rare2010'],
```

### Congdon’s lewisia (*Lewisia congdonii*)
- **Why:** P S. **Status:** state rare, FS sensitive. **Where:** cracks in rock. See the note above on whether it grows inside the park.
- **Recognize:** a tuft of long narrow leaves and sprays of small pink flowers **(field)**.

```js
['Congdon’s lewisia sends its roots deep into cracks in rock.', 'It flowers by early spring and dies back for the summer.', 'rare2010'],
```

### Yosemite lewisia (*Lewisia disepala*)
- **Why:** P S. **Status:** CNPS 1B, FS sensitive. **Where:** thin granite gravel on open rock.
- **Recognize:** a tiny tuft of fleshy leaves with pale flowers close to the gravel **(field)**.

```js
['Yosemite lewisia blooms very early, on thin granite gravel.', 'Trampling and camping on flat gravel pans can crush its tiny plants.', 'rare2010'],
```

### Short-leaved hulsea (*Hulsea brevifolia*)
- **Why:** P S. **Status:** CNPS 1B, FS sensitive. **Where:** openings in mountain conifer forest.
- **Recognize:** a sticky plant with yellow daisy heads **(field)**.

```js
['Short-leaved hulsea lives only in the Sierra Nevada, in openings in the mountain forest.', 'In the park, road work and perhaps a lack of fire threaten it.', 'rare2010'],
```

### Mountain lady’s slipper (*Cypripedium montanum*)
- **Why:** P V. **Status:** CNPS 4, FS sensitive. **Where:** moist spots and dry slopes in forest at middle elevation.
- **Recognize:** a white pouch-shaped lip and twisted brown side petals **(field)**.

```js
['Collecting is the main direct threat to the mountain lady’s slipper orchid in the park.', 'Some plants may also not come up every year.', 'rare2010'],
```

### Round-leaved sundew (*Drosera rotundifolia*)
- **Why:** P V. **Status:** rare on the park’s species list; give no places. **Where:** wet meadows and fens.
- **Recognize:** tiny round leaves covered with red sticky hairs **(field)**.

```js
['The round-leaved sundew eats insects caught on the sticky hairs of its leaves.', 'The meals make up for nutrients missing from the wet soil.', 'feissundew'],
['The round-leaved sundew is rare in Yosemite’s wet meadows.', 'Changes in water, and perhaps in acidity, can harm it.', 'rare2010'],
```

### Pansy monkeyflower (*Erythranthe pulchella*) and slender-stemmed monkeyflower (*E. filicaulis*)
- **Why:** P S. **Status:** both CNPS 1B, FS sensitive. **Where:** moist gravel and meadow edges, lower and middle mountains.
- **Recognize:** very small annuals; the colors are given in the facts.

```js
['The pansy monkeyflower wears two colors: purple above and yellow below.', 'It is rare and known from only three Sierra counties.', 'rare2010'],
['The slender-stemmed monkeyflower is a tiny reddish-purple annual on long, thin stalks.', 'It is listed as rare and threatened.', 'rare2010'],
```

### Slender lupine (*Lupinus gracilentus*) and Bolander’s clover (*Trifolium bolanderi*)
- **Why:** P S. **Status:** CNPS 1B.
- **Where:** slender lupine in wet gaps of lodgepole pine forest; Bolander’s clover in mountain meadows.
- **Recognize:** not described in the sources read.

```js
['Slender lupine lives only in a small part of the high Sierra.', 'It grows in wet gaps in lodgepole pine forest.', 'rare2010'],
['Bolander’s clover grows only in the central Sierra Nevada.', 'It is listed as rare in California and elsewhere.', 'rare2010'],
```

### Tompkins’ sedge (*Carex tompkinsii*)
- **Why:** P S. **Status:** state rare, CNPS 4. **Where:** river terraces and shady slopes at low elevation.
- **Recognize:** not described in the sources read.

```js
['Tompkins’ sedge is a rare sedge found only in the Sierra Nevada.', 'It lives on river terraces and shady low slopes, where weeds, building and fuel work threaten it.', 'rare2010'],
```

### Mountain bent grass (*Agrostis humilis*)
- **Why:** P. **Status:** CNPS 2, FS watch list. **Where:** moist edges of high lakes, ponds and meadows.
- **Recognize:** very small and fine; from a distance, stunted shorthair reedgrass can pass for it (`rare2010`).

```js
['Mountain bent grass is a tiny grass of wet edges around high lakes and ponds.', 'It is rare in California but more common elsewhere.', 'rare2010'],
```

### Others on the park’s special-status list
Three-bracted onion (*Allium tribracteatum*), Small’s southern clarkia (*Clarkia australis*), Congdon’s lomatium (*Lomatium congdonii*), Yosemite popcornflower (*Plagiobothrys torreyi* var. *torreyi*) and several sedges and grasses of wetlands (`rare2010`). No facts written.

## 6. Grasses, sedges and rushes

A handy rule: sedges have edges, rushes are round, grasses have joints **(field; true of many, not all)**.

### Shorthair sedge (*Carex exserta*)
- **Why:** K. **Status:** native. **Where:** dry subalpine and alpine meadows.
- **Recognize:** short, wiry tufts with a single small spike **(field)**.

```js
['Shorthair sedge is the main plant of many dry high-country meadows.', 'It is a small sedge of well-drained sandy soils on slopes, ridges and meadow edges.', 'nvcsedge'],
```

### Shorthair reedgrass (*Calamagrostis breweri*)
- **Why:** K. **Status:** native. **Where:** moist subalpine meadows. It shares a nickname with shorthair sedge but is a different plant.
- **Recognize:** a short, dense sod of fine leaves **(field)**.

```js
['Shorthair reedgrass forms the sod of many wetter high-country meadows.', 'It dominates moist Sierra meadows that flood for part of the year.', 'nvcreed'],
```

### Wetland sedges, rushes and grasses
- **Why:** K. **Status:** native. Few-flowered spikerush (*Eleocharis quinqueflora*), Holm’s Rocky Mountain sedge (*Carex scopulorum* var. *bracteosa*), Donner woodrush (*Luzula subcongesta*), bluejoint (*Calamagrostis canadensis*), tufted hairgrass (*Deschampsia cespitosa*).
- **Where:** wet meadows and fens.
- **Recognize:** see the rule at the top of this section.

```js
['Spikerush and Holm’s sedge are among the most common grass-like plants in Yosemite’s wetlands.', 'Each turned up in 10 of 16; Donner woodrush and bluejoint grass in 9, tufted hairgrass in 5 (our count, preliminary).', 'sienwet'],
```

### Deergrass (*Muhlenbergia rigens*)
- **Why:** H. **Status:** native. **Where:** foothill meadows and streamsides **(field)**.
- **Recognize:** large fountain-shaped bunches with long thin flower stalks **(field)**.

```js
['Deergrass was a main foundation material of Miwok coiled baskets.', 'Barrett and Gifford found it second only to willow, and one basket can take thousands of flower stalks.', 'coiled deergrass'],
```

### Santa Barbara sedge, or white root (*Carex barbarae*)
- **Why:** H. **Status:** native to California but not on the park’s species list. It is here for its place in Miwok basketry, not as a park plant. **Where:** foothill streamsides.
- **Recognize:** a tall sedge that spreads in large patches **(field)**.

```js
['Miwok weavers wrapped some coiled baskets with the root of a sedge.', 'Barrett and Gifford found root of Carex barbarae in 21 baskets, after redbud sapwood in 73.', 'coiled'],
```

## 7. Ferns and horsetails

The main source is Rodin’s 1960 book *Ferns of the Sierra*. Heights and elevations below are from it and cover the Sierra, not only the park. Taking plants is not allowed in the park (`rules`), so show ferns where they grow.

### Bracken (*Pteridium aquilinum*)
- **Why:** K H V. **Status:** native. **Where:** open forest and meadow edges.
- **Recognize:** one stout stalk holding a broad triangular frond.

```js
['Bracken’s long black underground stems gave Miwok weavers their dark patterns.', 'Barrett and Gifford found bracken root the material most used for brown and black designs.', 'coiled'],
['Bracken fronds are triangles 2 to 4 feet tall.', 'The spore cases line the rolled edges of the leaflets.', 'sierraferns'],
```

### Giant chain fern (*Woodwardia fimbriata*)
- **Why:** V H. **Status:** native. **Where:** places where water seeps all year.
- **Recognize:** very long arching fronds with chain-like rows of spore cases underneath.

```js
['The giant chain fern is the largest native fern of the Sierra.', 'Its fronds grow 3 to 8 feet long, where water seeps all year.', 'sierraferns'],
['The giant chain fern is named for its chains of spore cases beside each midvein.', 'Some California weavers dyed its fibers red with alder for baskets.', 'sierraferns'],
```

### Goldback fern (*Pentagramma triangularis*)
- **Why:** V H. **Status:** native. **Where:** foothill slopes, to about 4,500 feet.
- **Recognize:** a small triangular frond, 3 to 12 inches, golden underneath.

```js
['The back of a goldback fern frond is coated in golden powder.', 'In dry weather the fronds curl up and the plant goes dormant.', 'sierraferns'],
['A goldback fern frond leaves a gold print on dark cloth.', 'California Indian people also chewed the fern for toothache.', 'sierraferns'],
```
Educator note: the print means picking a frond, which park rules forbid. Show a photo.

### Coffee fern (*Pellaea andromedifolia*), bird’s-foot fern (*P. mucronata*), Brewer’s cliff brake (*P. breweri*)
- **Why:** V H. **Status:** native. **Where:** dry rocky slopes and granite.
- **Recognize:** wiry stalks and small leaflets; see each fact for the differences.

```js
['Coffee fern curls its leaflets into shapes like coffee berries.', 'It turns bronze-purple in dry summers on rocky foothill slopes.', 'sierraferns'],
['Bird’s-foot fern carries its leaflets in threes, like a bird’s foot.', 'Miwok people dug its long underground stems for brown basket color, as Barrett and Gifford recorded.', 'sierraferns'],
['Brewer’s cliff brake is a brittle little fern tucked among high granite rocks.', 'It grows from about 7,000 to 11,000 feet.', 'sierraferns'],
```

### Horsetails (*Equisetum*)
- **Why:** H V. **Status:** native. **Where:** wet sandy ground and streambanks.
- **Recognize:** hollow, jointed green stems with a toothed sheath at each joint.

```js
['Horsetail stems are hollow, jointed and gritty with silica.', 'California Indians polished arrows with them, and some kinds are called scouring rush.', 'sierraferns'],
```

### Moonworts or grape ferns (*Botrychium*)
- **Why:** P V. **Status:** native; some are treated as rare. No places. **Where:** meadows.
- **Recognize:** a tiny stalk with one leafy blade and a spike of bead-like spore cases **(field)**.

```js
['Moonworts are tiny ferns only 2 to 5 inches tall.', 'They hide among meadow sedges and are easy to step on.', 'sierraferns'],
```

## 8. Mosses and fens

### Wetland mosses: *Philonotis*, *Aulacomnium* and peat moss (*Sphagnum*)
- **Why:** K. **Status:** native. **Where:** wet meadows, seeps and fens.
- **Recognize:** peat moss forms soft cushions with a tuft of branches on top; the others need a hand lens **(field)**.

```js
['Philonotis and Aulacomnium are common mosses of Yosemite’s wetlands.', 'Philonotis turned up in 14 of 16 monitored wetlands and Aulacomnium in 12 (our count, preliminary).', 'sienwet'],
['Peat moss grows in half of Yosemite’s monitored wetlands.', 'It turned up in 8 of 16 (our count, preliminary).', 'sienwet'],
```

### Fens, the peat they build
- **Why:** K. The handbook already covers meadow fens and their repair.
- **Where:** slopes and meadows where water seeps all year **(field)**.
- **Recognize:** spongy, peaty ground **(field)**.

```js
['Mountain fens in Yosemite have stored about 850 pounds of carbon per acre each year.', 'That is the average over the last 50 years; over 100 years it was about 670 pounds.', 'usgsfens'],
['A fen takes thousands of years to build its peat.', 'Peat builds where soil stays soaked, and California’s dry summers do not allow true bogs.', 'fsfens'],
```

### What bryologists have found
- **Why:** H P. A moss new to science was described from the park. No habitat detail beyond this is given here, to protect it.
- **Where:** from the sequoia groves to the high country.
- **Recognize:** most species need a hand lens or a microscope **(field)**.

```js
['Henry Bolander was collecting mosses in the Mariposa Grove in 1864.', 'A project formalized in 2004 has since gathered more than 3,000 moss and liverwort specimens from the park.', 'ucdmoss'],
['One moss new to science was described from Yosemite.', 'It is called Pseudoleskea tribulosa and is known from only a very special high-country habitat.', 'ucdmoss'],
```

## 9. Weeds

The handbook already names Himalayan blackberry, oxeye daisy, bull thistle and velvet grass as some of the worst.

### The whole picture
```js
['Yosemite has 275 kinds of plants that came from elsewhere, beside more than 1,450 native kinds.', 'Twenty-eight of the newcomers have turned up since 2012.', 'invplants'],
```

### Yellow star-thistle (*Centaurea solstitialis*)
- **Why:** K V. **Status:** invasive. **Where:** dry, low, disturbed ground.
- **Recognize:** yellow heads ringed by long sharp spines.

```js
['Yellow star-thistle causes a disease in horses that has no treatment.', 'It is called chewing disease.', 'ucipm'],
['Yellow star-thistle came from the Mediterranean and reached California around 1850.', 'It arrived by way of South America, and a deep root lets it reach water underground.', 'ucipm feisthistle'],
['The park released insects at El Portal in 1994 and 1995 to fight yellow star-thistle.', 'They are living controls that attack the weed.', 'invtreat'],
```

### Himalayan and cut-leaved blackberry (*Rubus armeniacus*, *R. laciniatus*)
- **Why:** K V. **Status:** invasive. A bramble, so the woody plants file may also list it.
- **Where:** the Valley and other low, disturbed places **(field)**.
- **Recognize:** thorny arching canes with leaves of several leaflets; on cut-leaved blackberry the leaflets are deeply slashed **(field)**.

```js
['Blackberry weeds draw bears into busy parts of Yosemite.', 'The park’s weed program treats Himalayan blackberry as a priority.', 'invplants'],
['Work crews cut Yosemite’s blackberry cover by 93% in ten years.', 'It had peaked at 130 acres of canopy.', 'invplan24'],
['In Yosemite you may eat as many Himalayan blackberries as you like.', 'Other berries are limited to one pint a day, to eat right away.', 'rules'],
```
Educator note: some weed patches are treated with herbicide. Check current notices before suggesting berry picking. Where treatments happen was not checked.

### Velvet grass (*Holcus lanatus*), bull thistle (*Cirsium vulgare*), cheatgrass (*Bromus tectorum*)
- **Why:** K. **Status:** invasive.
- **Recognize:** velvet grass is soft and gray-green in dense wet patches; bull thistle has rough leaves and spiny wings down the stem; cheatgrass has drooping heads that turn from green to reddish to tan.
- **Where:** velvet grass in wet meadows; bull thistle in meadows and disturbed ground; cheatgrass on dry disturbed ground **(field)**.

```js
['Velvet grass was first recorded in Yosemite in 1919.', 'The park had ranked it a high-priority weed by 2006.', 'invmgmt'],
['Bull thistle is Yosemite’s most widespread high-priority weed.', 'Volunteers remove most of it by hand.', 'invplan24'],
['Cheatgrass can change how often land burns.', 'It came from Eurasia in the 1800s, and its barbed seeds hitch rides on socks and fur.', 'invplants lavocheat'],
```

### Watch list: rush skeletonweed, spotted knapweed, Italian thistle, medusahead, jointed goatgrass
- **Why:** K. **Status:** invasive.
- **Where:** roadsides and disturbed ground **(field)**.
- **Recognize:** skeletonweed has stiff, nearly bare stems with small yellow flowers; spotted knapweed has purple heads over black-tipped scales; Italian thistle has small heads and winged spiny stems; medusahead has long twisted bristles; goatgrass has a thin spike that breaks at the joints **(field)**.

```js
['Rush skeletonweed was found along El Portal Road in 2013.', 'The park treats it as a priority weed, with Italian thistle, spotted knapweed, medusahead and jointed goatgrass.', 'invplan24 invplants'],
['The park’s goal for spotted knapweed is to get rid of it altogether.', 'The 2024 work plan lists it for eradication.', 'invplan24'],
```

### Mullein (*Verbascum thapsus*), Kentucky bluegrass (*Poa pratensis*), reed canary grass (*Phalaris arundinacea*)
- **Why:** K. **Status:** introduced.
- **Where:** mullein on disturbed and burned ground; the two grasses in meadows **(field)**.
- **Recognize:** mullein has a woolly rosette, then a tall yellow spike; reed canary grass is tall and broad-leaved **(field)**.

```js
['A mullein seed can wait in the soil for decades.', 'The first year brings a woolly rosette and the second a yellow spike that can pass 8 feet.', 'lavomullein'],
['Kentucky bluegrass, a common lawn grass, invades wet meadows in the Sierra.', 'A U.S. Geological Survey study of Yosemite’s weeds lists it.', 'gerlach'],
['The park watches for reed canary grass in Yosemite Valley.', 'It is on the list of weeds to catch early.', 'invplan24'],
```

## 10. Fungi

The chytrid of frogs and the white-nose fungus of bats belong to the animal files.

### Fungi as a whole
```js
['Yosemite may hold thousands of kinds of fungi.', 'The first park-wide survey, led by Tom Bruns and Dennis Desjardin, had more than 500 specimens when it was described.', 'fungsurvey'],
```

### Morels (*Morchella*)
- **Why:** K V. **Status:** native. **Where:** burned conifer forest, the spring after fire.
- **Recognize:** a honeycombed cap on a hollow stem **(field)**. False morels are poisonous **(field)**.

```js
['Morels can come up thickly the spring after a Yosemite fire.', 'After the 2013 Rim Fire, scientists counted about 685 per acre in an old forest, mostly in clumps and most often on completely burned ground.', 'larson16 sefsmorel'],
['In Yosemite you may pick up to one pint of edible mushrooms per person per day.', 'The park’s rules say they must be cut, not pulled.', 'rules'],
```

### Death cap (*Amanita phalloides*)
- **Why:** V, safety. **Status:** deadly. Introduced to California **(field)**.
- **Where:** near oaks, including developed areas **(field)**.
- **Recognize:** pale greenish cap, white gills, a ring on the stalk and a cup at the base **(field)**. Never use these marks to decide that a mushroom is safe.

```js
['A death cap, one of the deadliest mushrooms, has been found in a Yosemite Valley picnic area.', 'A volunteer fungus survey reported it in 2011.', 'fungsurvey11'],
['Death cap poisoning can start more than six hours after the meal and cause liver failure.', 'If you are not sure what a mushroom is, don’t eat it.', 'ucdmush'],
```

### Oyster mushroom (*Pleurotus*) and worm-trapping fungi
- **Why:** V. **Status:** native. **Where:** dead hardwood.
- **Recognize:** pale fan-shaped caps in tiers, with gills running down the stalk **(field)**.

```js
['Oyster mushrooms catch and digest tiny roundworms.', 'Threads of the fungus lure and paralyze them, and some other fungi snare worms with loops.', 'shrooms'],
```

### Truffles and root partner fungi (*Rhizopogon* and others)
- **Why:** K. Most trees depend on root fungi **(field)**, and truffles feed wildlife.
- **Where:** in forest soil, under the trees they partner with.
- **Recognize:** lumpy, potato-like fungi below the surface **(field)**.
- The handbook already covers the question of whether fungal networks feed young trees.

```js
['Northern flying squirrels eat underground truffles and spread their spores.', 'In a Sierra forest south of Yosemite, fungal spores turned up in 99% of their droppings.', 'meyer05 ucdsquirrel'],
['In a Yosemite forest, burned and unburned areas held about the same weight and variety of truffles.', 'But truffles turned up more often where it had not burned.', 'meyer08'],
['Spores of root fungi survived the Rim Fire in the soil next to Yosemite.', 'A truffle-like fungus, Rhizopogon, became more common, while the number of kinds fell from about 32 to 20.', 'glassman16'],
```

### Root fungi of giant sequoias
- **Why:** K. **Status:** native.
- **Where:** the sequoia groves.
- **Recognize:** not visible to visitors; they live in and on the roots **(field)**.

```js
['Giant sequoias partner with a different kind of root fungus than sugar pines do.', 'Under Yosemite’s sequoias scientists found more arbuscular fungi, and under sugar pines more of the other main kind, called ectomycorrhizal.', 'carey20 seqfs'],
['Rotten roots are behind many fallen giant sequoias.', 'In one study of 33 toppled trees, decayed roots played a part in two of every three.', 'seqfs'],
```

### Annosus root disease (*Heterobasidion*)
- **Why:** K V. A native fungus that history made worse in the Valley. **Status:** native pathogen.
- **Where:** conifer forest, including Yosemite Valley.
- **Recognize:** a widening patch of dead and dying trees, with shelf-like growths at old stumps **(field)**.

```js
['A root fungus in Yosemite Valley spreads about 2 feet a year from tree to tree.', 'A 1989 study mapped 158 infected patches.', 'marosy89'],
['Trees with annosus root disease can fall without warning.', 'To protect people, one Yosemite project cut 249 trees over three years, nearly 90% of the tall trees around the infected spots.', 'west89'],
['Fire suppression and drained meadows helped annosus root disease spread in Yosemite Valley.', 'Dense young conifers and thousands of cut stumps gave the fungus new places to start.', 'slaughter99'],
```

### White pine blister rust (*Cronartium ribicola*)
- **Why:** K P. Kills sugar pine and whitebark pine. **Status:** introduced pathogen. The handbook already mentions it for whitebark pine; the trees file may cover sugar pine.
- **Where:** wherever sugar pine and whitebark pine grow.
- **Recognize:** orange blisters on the bark in spring and dead red-brown branches **(field)**.

```js
['White pine blister rust, a fungus from Asia, infects many of Yosemite’s sugar pines.', 'In one study it was found in about two of every three unburned study plots and one in four burned plots.', 'sugarnps fsblister'],
['White pine blister rust cannot finish its life cycle without a second plant, such as a currant or gooseberry.', 'It reached North America around 1900 and was seen in the West in 1921.', 'fsblister'],
```

### Honey mushroom (*Armillaria*), shelf fungi, snowbank fungi
- **Why:** K V. **Status:** native.
- **Where:** forest trees, logs and stumps; snowbank fungi at the edges of melting snow.
- **Recognize:** see each fact.

```js
['Honey mushrooms can mark a root disease that kills trees.', 'Look for honey-colored caps with a ring, white fans under the bark and black cord-like strands.', 'fidlarm'],
['The red belt conk is a shelf fungus with a dark top and a red rim.', 'It decays wood.', 'fidldecay'],
['Sulfur shelf fungus is orange on top and sulfur-yellow below.', 'It is common on red fir.', 'fidldecay'],
['Some mountain fungi fruit under the snow and melt little caves around themselves.', 'In western mountains they appear from about 4,900 to 12,500 feet; in the Sierra, look as the snow pulls back.', 'snowfungi ffsc'],
```

## 11. Lichens

The handbook already has: black cliff stripes are lichens, more than 500 kinds probably live here, nitrogen-loving kinds are increasing along the Merced, and wolf lichen marks snow depth.

### Lichens as a group
- **Where:** rock, bark and soil, up to the highest summits (`lichen`).
- **Recognize:** crusts, leafy rosettes and hanging tufts **(field)**.

```js
['A 2013 inventory recorded 562 kinds of lichens in Yosemite.', 'That was 461 more than the park’s database had listed, including five never before recorded in North America.', 'hutten13'],
['Climbers helped lichen experts sample Yosemite’s cliffs.', 'In September 2009 ten leading lichen specialists met in the park for its first Lichen Blitz.', 'lichen'],
['One rare lichen found in Yosemite, Solorina spongiosa, had been known from only one other California site.', 'It turned up during the survey of the park’s lichens.', 'lichen'],
```
No places for *Solorina*.

### Wolf lichen (*Letharia vulpina*)
- **Why:** V. **Status:** native. **Where:** bark and dead wood of conifers.
- **Recognize:** bright chartreuse, bushy tufts.

```js
['Wolf lichen gets its chartreuse color from a poisonous pigment called vulpinic acid.', 'Northwest Coast peoples used the lichen as a yellow dye.', 'cameo'],
```
Educator note: the pigment may be absorbed through skin, so wash hands after handling (`cameo`). A journal article titled “Why chartreuse?” reports that the pigment screens out blue light. Only its title was seen, so it is not written as a fact.

### Rock tripe (*Umbilicaria*)
- **Why:** V. **Status:** native. **Where:** rock faces.
- **Recognize:** leathery leaf-like discs held to the rock at one point.

```js
['Rock tripe is a leafy lichen that holds onto rock by one central point.', 'It is gray-brown, sometimes greenish.', 'rocktripe'],
```

### Orange lichens (*Xanthoria* and relatives)
- **Why:** V. **Status:** native. **Where:** sunny rock.
- **Recognize:** bright orange crusts and rosettes on rock.

```js
['Bright orange lichens often mark the perches of birds.', 'Some love the nitrogen in droppings; an Alaska park finds them where birds of prey hang out.', 'bela'],
```

### Crust lichens on granite, including map lichen (*Rhizocarpon*)
- **Why:** K. They are used to date rocks. **Status:** native.
- **Recognize:** map lichen is a yellow-green crust cut by black lines, like a map **(field)**.
- **Where:** bare granite and glacial boulders **(field)**.

```js
['Lichens on old Sierra glacial rubble can read thousands of years younger than the rubble is.', 'On one set of moraines the lichens read 2,000 to 3,000 years old, though the rubble is at least 10,000 years older; the researchers say forest shade had killed the first crusts.', 'scuderi13'],
```

### Horsehair and beard lichens (*Bryoria*, *Usnea*, *Alectoria*)
- **Why:** K. They feed wildlife and show air pollution. **Status:** native. **Where:** hanging from conifers.
- **Recognize:** horsehair lichen is dark and stringy; beard lichen is pale green and stringy **(field)**.

```js
['Flying squirrels eat the dark horsehair lichen that hangs from conifers.', 'In a southern Sierra study it was part of their diet.', 'meyer05'],
['Beard and horsehair lichens are sensitive to dirty air.', 'Lichens have no roots or outer skin, so they soak up what the air carries.', 'lichen'],
```

## 12. Often asked about: watermelon snow

Not a fungus or a lichen. It is a green alga with red pigment **(field)**.

```js
['Pink “watermelon snow” is colored by living algae.', 'In Sierra tests, ultraviolet light slowed the red algae’s photosynthesis by about a quarter, against 85% for green snow algae from shady woods.', 'thomasduval95'],
['Red algae did not make Sierra snowfields noticeably darker on average in one study.', 'Dirt on the snow did lower how much light it reflected.', 'thomasduval95'],
```
Do not eat colored snow **(field)**.

## Also worth knowing (named by the park’s flower guide, no facts written)

Seep monkeyflower, Applegate’s paintbrush, evening primrose, goldenrod, sneezeweed, woolly mule-ears, arrowleaf groundsel, rein orchids, great red paintbrush, subalpine paintbrush, Sierra penstemon, western wallflower, stonecrop, Sukdorf’s monkeyflower, blue gentians (`bloom`). Also common in the wetlands: little elephant’s head (8 of 16), corn lily (6 of 16), arrowhead butterweed and western blueberry (our count, preliminary).

## Not confirmed, or left out on purpose

- Where the columbine study was done.
- Wolf lichen use by Sierra Native people: no source found, so only the Northwest Coast use is given.
- Current rare plant listings. The statuses above are from 2010 and the NPS page dated 2015.
- A marsh marigold entry was left out. The NPS page calls it yellow, but the usual Sierra kind has white flowers **(field)**.
- Photos: none chosen. The handbook takes only CC0, CC BY or public domain pictures.

## New source keys

```js
// wildflowers, ferns, grasses
commonfl: ['NPS: Common wildflowers', 'https://home.nps.gov/yose/learn/nature/common-wildflowers.htm'],
fspoppy: ['US Forest Service: California poppy', 'https://www.fs.usda.gov/managing-land/wildflowers/plant-of-the-week/eschscholzia-californica'],
botany78: ['Yosemite Nature Notes 47(3), botanical history', 'https://www.yosemite.ca.us/library/yosemite_nature_notes/47/3/botanical_history.html'],
fssoaproot: ['US Forest Service: Soap plant', 'https://www.fs.usda.gov/wildflowers/plant-of-the-week/chlorogalum_pomeridianum.shtml'],
soapbrush: ['Barrett and Gifford 1933, Miwok Material Culture: soaproot brush', 'https://www.yosemite.ca.us/library/miwok_material_culture/soaproot_brush.html'],
bulbs: ['Barrett and Gifford 1933, Miwok Material Culture: bulbs and corms', 'https://www.yosemite.ca.us/library/miwok_material_culture/bulbs_corms.html'],
coiled: ['Barrett and Gifford 1933, Miwok Material Culture: coiled baskets', 'https://www.yosemite.ca.us/library/miwok_material_culture/coiled_baskets.html'],
nrcsuses: ['USDA NRCS: Native uses of native plants', 'https://www.nrcs.usda.gov/sites/default/files/2023-01/Native_Uses_of_Native_Plants-revised_2018-web.pdf'],
milkweedguide: ['USDA NRCS: Showy milkweed plant guide', 'https://www.nrcs.usda.gov/plantmaterials/idpmcpg12959.pdf'],
trailvalley: ['D. C. Morgenson 1975, Yosemite Wildflower Trails: the Valley', 'https://www.yosemite.ca.us/library/yosemite_wildflower_trails/yosemite_valley.html'],
trailsub: ['D. C. Morgenson 1975, Yosemite Wildflower Trails: subalpine', 'https://www.yosemite.ca.us/library/yosemite_wildflower_trails/subalpine.html'],
trailalp: ['D. C. Morgenson 1975, Yosemite Wildflower Trails: alpine', 'https://www.yosemite.ca.us/library/yosemite_wildflower_trails/alpine.html'],
hubbard: ['D. Hubbard 1958, Wild Flowers of the Sierra: high country', 'https://www.yosemite.ca.us/library/wild_flowers_of_the_sierra/high_country.html'],
cowparsnip: ['NPS, Alaska: Poisonous plants', 'https://www.nps.gov/anch/planyourvisit/poisonous-plants.htm'],
fswashlily: ['US Forest Service: Washington lily', 'https://www.fs.usda.gov/wildflowers/plant-of-the-week/lilium_washingtonianum.shtml'],
cebrshoot: ['NPS, Cedar Breaks: Shooting star', 'https://www.nps.gov/cebr/learn/nature/pretty-shooting-star.htm'],
arsveratrum: ['USDA ARS: False hellebore (corn lily)', 'https://www.ars.usda.gov/pacific-west-area/logan-ut/poisonous-plant-research/docs/false-hellebore-veratrum-californicum/'],
cyclopamine: ['Review of the cyclopamine story (PubMed Central PMC4856577)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4856577'],
arslarkspur: ['USDA ARS: Larkspur', 'https://www.ars.usda.gov/pacific-west-area/logan-ut/poisonous-plant-research/docs/larkspur-delphinium-spp/'],
monkeyblog: ['NPS blog: Monkeyflower research', 'https://www.nps.gov/yose/blogs/wildflowers-of-white-wolf-monkeyflower-research.htm'],
schemske99: ['Schemske and Bradshaw 1999, PNAS', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC18386'],
bradshaw03: ['Bradshaw and Schemske 2003, Nature', 'https://faculty.washington.edu/toby/pubs/Bradshaw&Schemske2003Nature.pdf'],
ramsey03: ['Ramsey, Bradshaw and Schemske 2003, Evolution', 'https://faculty.washington.edu/toby/pubs/Ramsey2003Evolution.pdf'],
hodges94: ['Hodges and Arnold 1994, columbine hybrid zone study', 'https://www.osti.gov/biblio/86521'],
fsfireweed: ['US Forest Service: Fireweed', 'https://fs.usda.gov/wildflowers/plant-of-the-week/chamerion_angustifolium.shtml'],
clausen: ['National Academy of Sciences: Jens Clausen memoir', 'https://www.nasonline.org/wp-content/uploads/2024/06/clausen-jens-c.pdf'],
dirzo: ['Stanford Dirzo Lab: the transplant study revisited', 'https://dirzolab.stanford.edu/research/revisiting-local-adaptation-to-climate-change-90-years-after'],
mtnpride: ['Lady Bird Johnson Wildflower Center: Mountain pride', 'https://www.wildflower.org/plants/result.php?id_plant=PENE3'],
fspinedrops: ['US Forest Service: Pinedrops', 'https://www.fs.usda.gov/wildflowers/plant-of-the-week/pterospora_andromedea.shtml'],
fscoralroot: ['US Forest Service: Coralroots', 'https://www.fs.usda.gov/wildflowers/beauty/corallorhiza/index.shtml'],
purcell09: ['Purcell and others 2009, fisher resting sites', 'https://research.fs.usda.gov/treesearch/35801'],
spotowl: ['US Forest Service, PSW-GTR-254: California spotted owl habitat', 'https://fs.usda.gov/psw/publications/documents/psw_gtr254/psw_gtr254_chapter03.pdf'],
sierraferns: ['R. J. Rodin 1960, Ferns of the Sierra', 'https://www.yosemite.ca.us/library/ferns_of_the_sierra/'],
nvcsedge: ['US National Vegetation Classification: shorthair sedge meadow', 'https://www1.usgs.gov/csas/nvcs/unitDetails/899107'],
nvcreed: ['US National Vegetation Classification: shorthair reedgrass meadow', 'https://www1.usgs.gov/csas/nvcs/unitDetails/899488'],
deergrass: ['University of California Cooperative Extension: deergrass', 'https://ucanr.edu/sites/RiversideMG/newsletters/Fact_Sheets_for_Native_Plants94500.pdf'],
// rare plants, mosses, wetland data
rare2010: ['Moore and others 2010, special status plant surveys in Yosemite (NPS report)', 'https://irma.nps.gov/DataStore/Reference/Profile/2165820'],
yborchid: ['NPS news release: new orchid species, 2007', 'https://www.nps.gov/yose/learn/news/yborchid.htm'],
feissundew: ['US Forest Service, FEIS: Round-leaved sundew', 'https://www.fs.usda.gov/database/feis/plants/forb/drorot/all.html'],
sienwet: ['NPS wetland monitoring data, 2014–2022 (our counts)', 'https://irma.nps.gov/DataStore/Reference/Profile/2321627'],
usgsfens: ['US Geological Survey: carbon stored in Yosemite fens', 'https://pubs.usgs.gov/publication/70170222'],
fsfens: ['US Forest Service: California fens', 'https://www.fs.usda.gov/wildflowers/beauty/California_Fens/what.shtml'],
ucdmoss: ['UC Davis Herbarium: Yosemite Bryoflora', 'https://herbarium.ucdavis.edu/yosemite-bryoflora'],
// weeds
invplants: ['NPS: Invasive plants', 'https://www.nps.gov/yose/learn/nature/invasive-plants.htm'],
invmgmt: ['NPS: Invasive plant management', 'https://www.nps.gov/yose/learn/nature/invasiveplantmanagement.htm'],
invplan24: ['NPS: Invasive plant work plan, 2024', 'https://www.nps.gov/yose/learn/nature/upload/2024-InvasivePlantManagementWorkPlan.pdf'],
invtreat: ['NPS: Invasive plant treatment', 'https://www.nps.gov/yose/learn/nature/invasive-treatment.htm'],
ucipm: ['UC Integrated Pest Management: Yellow star-thistle', 'https://ipm.ucanr.edu/PMG/PESTNOTES/pn7402.html'],
feisthistle: ['US Forest Service, FEIS: Yellow star-thistle', 'https://www.fs.usda.gov/database/feis/plants/forb/censol/all.html'],
lavocheat: ['NPS, Lassen: Cheatgrass', 'https://www.nps.gov/lavo/learn/nature/invasive-cheatgrass.htm'],
lavomullein: ['NPS, Lassen: Woolly mullein', 'https://www.nps.gov/lavo/learn/nature/wolly-mullein.htm'],
gerlach: ['Gerlach and others 2003, alien plant threats in Yosemite (USGS)', 'https://pubs.usgs.gov/publication/ofr02170'],
// fungi
fungsurvey: ['Bay Area Mycological Society: Yosemite fungal survey', 'https://bayareamushrooms.org/events/yosemite_fungal_survey.html'],
fungsurvey11: ['Bay Area Mycological Society: Yosemite fungal survey, 2011', 'https://bayareamushrooms.org/events/yosemite_fungal_survey_2011.html'],
larson16: ['Larson and others 2016, post-fire morels', 'https://umimpact.umt.edu/en/publications/post-fire-morel-morchella-mushroom-abundance-spatial-structure-an/'],
sefsmorel: ['University of Washington: morels after the Rim Fire', 'https://sefs.uw.edu/2016/07/researchers-study-morel-abundance-after-2013-rim-fire/'],
ucdmush: ['UC Davis Health: wild mushroom poisoning', 'https://health.ucdavis.edu/news/headlines/what-you-need-to-know-about-wild-mushroom-poisoning/2025/12'],
shrooms: ['NPS blog: Mushrooms, predators in the duff', 'https://www.nps.gov/yose/blogs/mushrooms-predators-in-the-duff.htm'],
meyer05: ['Meyer and others 2005, flying squirrel diet', 'https://www.fs.usda.gov/psw/publications/meyer/captured/psw_2005_meyer003.pdf'],
ucdsquirrel: ['UC Davis: flying squirrels and big trees', 'https://www.ucdavis.edu/news/nesting-flying-squirrels-need-big-trees-creek-access'],
meyer08: ['Meyer, North and Roberts 2008, truffles after fire', 'https://research.fs.usda.gov/treesearch/33985'],
glassman16: ['Glassman and others 2016, ISME Journal: root fungi after fire', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5029211'],
carey20: ['Carey and others 2020, fungi under sequoia and sugar pine', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7381575/'],
marosy89: ['Marosy and Parmeter 1989, annosus in Yosemite Valley', 'https://research.fs.usda.gov/treesearch/28317'],
west89: ['West 1989, managing annosus root disease in Yosemite', 'https://research.fs.usda.gov/treesearch/28331'],
slaughter99: ['Slaughter and Rizzo 1999, California Agriculture', 'https://californiaagriculture.org/article/109807'],
sugarnps: ['NPS: Decline of sugar pine at Yosemite', 'https://www.nps.gov/articles/decline-of-sugar-pine-at-yosemite-national-park.htm'],
fsblister: ['US Forest Service: White pine blister rust', 'https://www.fs.usda.gov/rm/highelevationwhitepines/Threats/blister-rust-threat.htm'],
fidlarm: ['US Forest Service: Armillaria root disease (FIDL 188)', 'https://www.fs.usda.gov/foresthealth/docs/fidls/FIDL-188-ArmillariaRootDisease.pdf'],
fidldecay: ['US Forest Service: Decays of forest trees (FIDL 52)', 'https://www.fs.usda.gov/foresthealth/docs/fidls/FIDL-52-Decays.pdf.pdf'],
snowfungi: ['Fungi magazine: snowbank mushrooms', 'https://www.fungimag.com/spring-09-articles/13_Snow.pdf'],
ffsc: ['Fungus Federation of Santa Cruz: spring fungi of the Sierra', 'https://www.ffsc.us/news/spring-fungi-of-the-sierra-nevada-2026-recap'],
// lichens and snow algae
hutten13: ['Hutten and others 2013, lichens of Yosemite, North American Fungi', 'https://www.lu.se/lup/publication/21d5e9ca-003d-41f1-b21f-de0c5fcff418'],
cameo: ['Museum of Fine Arts Boston, CAMEO: Vulpinic acid', 'https://cameo.mfa.org/wiki/Vulpinic_acid'],
rocktripe: ['US Forest Service: Rock tripe', 'https://fs.usda.gov/wildflowers/plant-of-the-week/umbilicaria_americana.shtml'],
bela: ['NPS, Bering Land Bridge: Lichens', 'https://www.nps.gov/bela/learn/nature/lichens.htm'],
scuderi13: ['Scuderi and Fawcett 2013, Quaternary Research', 'https://cambridge.org/core/journals/quaternary-research/article/holocene-environmental-change-resets-lichen-surface-dates-on-recess-peak-glacial-deposits-in-the-sierra-nevada-california/1610CB9811994D0A8EACAD69D1B45AC8'],
thomasduval95: ['Thomas and Duval 1995, Sierra Nevada snow algae', 'https://www.osti.gov/biblio/183234-sierra-nevada-california-snow-algae-snow-albedo-changes-algal-bacterial-interrelationships-ultraviolet-radiation-effects'],
```
