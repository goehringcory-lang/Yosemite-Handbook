// Seasons, the Dippers, the spring sky, and the Summer Triangle. The format is described in ../facts/land.js.
export const PART1 = {
  skyseasons: {
    what: 'The stars keep an unfailing calendar. Each month, the evening sky reveals a fresh stretch of constellations as Earth travels along its orbit around the Sun. Learn that annual rhythm once, and you can step outside on any clear night knowing what awaits overhead.',
    glance: [
      ['4 minutes', 'earlier that each star rises every night'],
      ['2 hours', 'earlier each star appears after one month'],
      ['88', 'official constellations dividing the entire sky'],
      ['April and May', 'evenings when the Big Dipper climbs highest'],
      ['Never', 'does the Southern Cross rise above Yosemite'],
      ['4 parts in 10', 'of the sky blocked by cliffs at the Yosemite Valley school ball field'],
    ],
    scenes: ['Turn the seasonal sky wheel', 'Why the evening stars shift through the year'],
    facts: [
      [
        'The sky’s calendar',
        [
          [
            'Every night, each star rises about four minutes earlier than it did the night before.',
            'Because Earth advances roughly one degree along its orbit each day, our planet must spin slightly farther to bring the Sun back around, though not to bring back a distant star.',
            'skycalc',
          ],
          [
            'Over a single month, the entire night sky shifts two hours earlier.',
            'Constellations overhead at 10 pm on August 1 stand in the same position at about 8 pm on September 1.',
            'skycalc',
          ],
          [
            'Orion never truly vanishes in summer; it crosses the sky in broad daylight.',
            'In June, the Sun sits between Earth and Orion, hiding the hunter in glare until he returns to evening skies in late fall.',
            'skycalc',
          ],
          [
            'Over the year, the Sun appears to travel through a ring of constellations known as the zodiac.',
            'The Moon and planets trace nearly the same narrow band across the sky, called the ecliptic.',
            'skycalc',
          ],
          [
            'Astronomers divide the entire celestial sphere into 88 official constellations with fixed boundaries.',
            'An international agreement established the set in 1922, preserving many patterns inherited from Greek astronomy.',
            'astIau',
          ],
        ],
      ],
      [
        'Spring',
        [
          [
            'On spring evenings, the Big Dipper rides high in the northern sky.',
            'During April and May after dark, it hangs inverted near overhead, making it an easy anchor for beginners.',
            'skycalc',
          ],
          [
            'Leo the Lion forms the most recognizable constellation of spring.',
            'Look for a backward question mark anchored by bright Regulus; by mid-July, the lion sinks into evening twilight.',
            'skycalc',
          ],
        ],
      ],
      [
        'Summer',
        [
          [
            'Three brilliant stars anchor Yosemite’s summer sky.',
            'Vega, Altair, and Deneb rise in the east in June and stay prominent into fall, forming the Summer Triangle.',
            'skycalc',
          ],
          [
            'Scorpius the Scorpion glides low across the southern horizon on summer nights.',
            'Its ruddy heart, Antares, clears the south valley wall from the school ball field late on June evenings and earlier through July, while the tail’s tip never clears the rim.',
            'skycalc',
          ],
        ],
      ],
      [
        'Fall',
        [
          [
            'In autumn, Cassiopeia replaces the sinking Big Dipper as a northern signpost.',
            'Because the two patterns sit opposite each other across the North Star, Cassiopeia’s bold W climbs higher as the Dipper drops.',
            'skycalc',
          ],
          [
            'The Great Square of Pegasus dominates the eastern sky on fall evenings.',
            'Each side of the winged horse’s four-star square spans 13 to 17 degrees, wider than a closed fist held at arm’s length.',
            'skycalc',
          ],
        ],
      ],
      [
        'Winter',
        [
          [
            'Winter evenings display more brilliant stars than any other season.',
            'Orion, Sirius, Aldebaran, Capella, and Gemini shine together, led by Sirius, the night sky’s brightest star, just 8.6 light-years away.',
            'skycalc',
          ],
          [
            'Orion’s three belt stars point straight toward Sirius.',
            'Follow the line of the belt downward and to the left to find the dazzling blue-white star.',
            'skycalc',
          ],
        ],
      ],
      [
        'How canyon walls reshape the calendar',
        [
          [
            'From the Yosemite Valley school ball field, granite walls and slopes block about 4 parts in 10 of the sky.',
            'As a result, stars rise later and set earlier than standard almanacs predict, sometimes by an hour or more.',
            'skycalc',
          ],
          [
            'Some southern constellations never rise above Yosemite’s horizon.',
            'Any star more than about 52 degrees south of the celestial equator remains hidden year-round, including the Southern Cross.',
            'skycalc',
          ],
        ],
      ],
    ],
    tips: {
      fact: 'Orion never leaves the sky; in June, he stands overhead in broad daylight, hidden behind the Sun’s glare.',
      ask: 'Which season are the stars announcing tonight?',
      do: 'Build a living orbit: one person holds a lantern in the center as the Sun while others form an outer ring as constellations. One walker circles the lantern facing outward and calls out each constellation coming into night view.',
      theme: 'Earth’s journey around the Sun turns the night sky into a living calendar anyone can learn to read.',
      story:
        'Last week at this hour, that star stood a touch lower; next month it will sit two hours farther along its arc. People have planted crops, hunted, and navigated oceans by this celestial clock for thousands of years, and it still keeps exact time. Tonight we can read the season straight from the stars rather than a screen. The Dipper anchors north, Arcturus welcomes summer, and within weeks the Great Square of Pegasus will signal colder nights ahead.',
      where: 'An open meadow with clear eastern and southern views where visitors can watch constellations rise.',
      props: 'A paper planisphere (star wheel) calibrated for 38 degrees north.',
      care: 'Trees and canyon walls cut off low constellations; preview your viewing site on an earlier night before promising any low star.',
      tricks: [
        'Master one new constellation each month; by October you will know six by heart.',
        'Line a bright star up with a treetop at the start of your program, then return to the exact spot at the end to watch how far it shifted.',
        'When someone remarks that the stars moved, remind them that Earth is the one turning.',
      ],
      school: [
        ['Grade 1', '1-ESS1-1', 'Observe the Moon and stars across several nights and describe a predictable pattern.'],
        ['Grade 5', '5-ESS1-2', 'Chart which constellations appear in the evening sky during each season.'],
        ['Middle school', 'MS-ESS1-1', 'Model Earth’s orbit to explain both the seasons and the shifting night sky.'],
      ],
      epc: 'III',
    },
    intro: [
      'The night sky runs like a clockwork calendar. While stars hold their relative positions over a human lifetime, the slice of sky visible after dinner shifts steadily week by week. Every night, each star rises about four minutes earlier than the night before, adding up to two hours per month until the entire sky completes its cycle in a year. That steady drift explains why a May stargazing walk and a September walk showcase two distinct skies from the very same meadow.',
      'Our own motion drives the change. As Earth orbits the Sun once a year, its nighttime side always faces directly away from solar glare. On summer nights, we gaze inward toward the dense core of the Milky Way, where Scorpius and the Teapot of Sagittarius ride across the south. Six months later, we face outward toward Orion and winter’s brilliant stars. Those winter constellations never vanish; in June they simply travel across the daytime sky beside the Sun.',
      'For an interpreter, the seasons supply a ready-made syllabus. Spring highlights the Big Dipper, Leo, and Arcturus; summer brings the Summer Triangle, Scorpius, and the Milky Way; autumn lifts Cassiopeia, the Great Square of Pegasus, and the Andromeda Galaxy into view. Yosemite Valley adds a dramatic local twist: from the school ball field, granite walls hide about 4 parts in 10 of the sky, delaying star-rises and hastening settings. Scout your horizon before promising low targets.',
    ],
  },

  skynorth: {
    what: 'The Big Dipper is the first pattern to share because it unlocks the rest of the sky. Its two outer bowl stars point to the North Star, its curving handle sweeps to Arcturus and Spica, and from Yosemite Valley you can watch it wheel around the pole and slip behind the cliffs.',
    glance: [
      ['7', 'bright stars outline the Big Dipper'],
      ['5', 'of those stars travel through space as one family'],
      ['430', 'light-years to the North Star, approximately'],
      ['47', 'night-sky stars shine brighter than Polaris'],
      ['6', 'stars make up what looks like the pair Mizar and Alcor'],
      ['38°', 'altitude of the North Star over Yosemite'],
    ],
    scenes: ['Watch the Big Dipper clock over Yosemite Falls', 'The Dipper is neither flat nor permanent'],
    facts: [
      [
        'A signpost in the sky',
        [
          [
            'The Big Dipper is a familiar star pattern inside a larger constellation rather than a constellation itself.',
            'Its seven stars belong to Ursa Major, the Great Bear; astronomers call a recognizable sub-pattern like this an asterism.',
            'astIau astDipper',
          ],
          [
            'The two outer stars of the Big Dipper’s bowl point directly toward the North Star.',
            'Trace a line from Merak through Dubhe and extend it about five times that span to reach Polaris.',
            'skycalc',
          ],
          [
            'Following the curve of the Big Dipper’s handle leads straight to Arcturus and then Spica.',
            'The mnemonic “Arc to Arcturus, speed on to Spica” is easy for a group to chant together.',
            'skycalc',
          ],
          [
            'From the Yosemite Valley school ball field, the Big Dipper slides behind the cliff wall just left of Yosemite Falls on summer nights.',
            'On July 15, 2027, the bowl’s front edge vanishes around 10 pm and the handle’s tip follows just after midnight, shifting four minutes earlier each night.',
            'skycalc',
          ],
        ],
      ],
      [
        'A moving family of stars',
        [
          [
            'Five of the Big Dipper’s seven stars formed together and drift together through space.',
            'Merak, Phecda, Megrez, Alioth, and Mizar lie roughly 80 light-years away and are a few hundred million years old.',
            'astUmg',
          ],
          [
            'The Big Dipper’s two end stars move independently of the other five.',
            'Dubhe at the lip of the bowl and Alkaid at the handle’s tip travel on separate paths, gradually warping the ladle’s shape over millennia.',
            'astUmg',
          ],
          [
            'The middle star of the Big Dipper’s handle served historically as an eyesight test.',
            'Sharp eyes can spot faint Alcor nestled beside brighter Mizar, a pairing used by Arab and Persian sky-watchers to test vision.',
            'astMizar',
          ],
          [
            'The apparent double star Mizar and Alcor is actually a six-star system.',
            'About 83 light-years away, Mizar consists of four orbiting stars and Alcor consists of two.',
            'astMizar',
          ],
        ],
      ],
      [
        'The North Star',
        [
          [
            'The North Star is far from the brightest star in the night sky.',
            'About 47 stars outshine Polaris; its fame comes from staying fixed in place while every other star wheels around it.',
            'astPolarisRank',
          ],
          [
            'Polaris is a luminous yellow-white supergiant roughly 430 light-years away.',
            'The light reaching your eye tonight left the star in the late 1500s, around the time Shakespeare began writing.',
            'astPolaris astPolarisRank',
          ],
          [
            'Polaris rhythmically swells and shrinks as part of a triple-star system.',
            'As a Cepheid variable star, it belongs to a class of pulsing stars astronomers use to measure cosmic distances.',
            'astPolaris',
          ],
          [
            'Polaris sits slightly off true celestial north.',
            'It traces a tight circle less than one degree from the true pole and will reach its closest alignment around the year 2100.',
            'astPolaris astPolarisRank',
          ],
        ],
      ],
      [
        'The Little Dipper',
        [
          [
            'The Little Dipper serves as a built-in gauge of sky darkness.',
            'Polaris and the bowl’s two outer stars stand out easily, while the four fainter stars linking them emerge only under dark skies.',
            'skycalc',
          ],
          [
            'The two brighter bowl stars of the Little Dipper are known as the Guardians of the Pole.',
            'Kochab and Pherkad circle tightly around Polaris throughout the night.',
            'astGuard',
          ],
          [
            'Kochab once served as Earth’s pole star.',
            'About 3,000 years ago, it stood closer to the celestial pole than Polaris did, though never closer than about 7 degrees.',
            'astGuard',
          ],
        ],
      ],
    ],
    tips: {
      fact: 'Five stars of the Big Dipper travel together as a sibling cluster, while the two on opposite ends are simply passing through.',
      ask: 'Can you pick out seven bright stars forming the outline of a ladle?',
      do: 'Have everyone trace the pointer line with one finger to Polaris, then face it and call out which direction is east.',
      theme: 'Learning one familiar star pattern gives you a compass that opens the entire night sky.',
      story:
        'Find the two stars at the outer edge of the bowl and step your gaze from one through the other, about five spans onward. The star you meet barely budges while every other star tonight wheels around it. Turn directly toward Polaris and you face true north, with east at your right shoulder. Travelers have crossed deserts and oceans using this single landmark. Now glance back to the Dipper and follow its curving handle the opposite way.',
      where: 'Any clearing with a wide northern horizon. At the Yosemite Valley school ball field, face Yosemite Falls; because Polaris can duck just behind the rim from mid-field, shift toward the eastern edge and verify visibility before your program.',
      care: 'Keep laser beams completely off granite walls and never shine one near rock climbers.',
      tricks: [
        'Invite the group to call out the names of both pointer stars together.',
        'When the Big Dipper drops low in October, switch to Cassiopeia as your starting signpost.',
        'Have visitors stack fists at arm’s length from a level horizon up to Polaris: just under four fists tall.',
      ],
      school: [
        ['Grade 1', '1-ESS1-1', 'Sketch the Big Dipper twice during one evening and describe how its position changed.'],
        ['Grade 5', '5-ESS1-2', 'Demonstrate how the Dipper circles the celestial pole over a night and across a year.'],
      ],
      epc: 'III',
    },
    intro: [
      'If visitors carry home only one skill from a night program, make it finding the Big Dipper. Seven bright stars form a bold ladle that almost anyone can spot, acting as a master signpost for the northern sky. Extend the two stars at the outer lip of its bowl to find the North Star, or sweep along the curve of its handle to land on Arcturus and Spica. Anyone who masters those two moves can navigate the sky from their own backyard without an app for life.',
      'The Big Dipper is an asterism rather than a standalone constellation, forming part of Ursa Major, the Great Bear. Cultures around the globe have pictured those same seven stars as a plough, a wagon, a funeral bier, seven sages, and more. Five of its stars truly belong together, born from one cloud and drifting roughly 80 light-years away, while the two end stars travel independent paths. Over tens of thousands of years, the ladle will slowly warp into a fresh shape, proving the sky itself is alive with motion.',
      'Across the pole hangs its quieter companion, the Little Dipper, with Polaris tipping its handle. Polaris is modest in brightness, yet Earth’s spin axis points nearly straight at it, holding it steady while constellations wheel around it at an altitude matching your latitude, about 38 degrees in Yosemite. From the valley school ball field, summer evenings offer a memorable bonus as the Big Dipper slips behind the cliff left of Yosemite Falls, one star at a time.',
    ],
  },

  skyspring: {
    what: 'Follow the sweeping curve of the Big Dipper’s handle to Arcturus, an orange giant and the brightest star in the northern sky. Around it shine Spica, Leo, the Northern Crown, and Hercules, defining the skies of spring and early summer.',
    glance: [
      ['37 light-years', 'distance to Arcturus'],
      ['25 times', 'wider than our Sun'],
      ['170 times', 'brighter than our Sun'],
      ['1933', 'year Arcturus starlight opened the Chicago World’s Fair'],
      ['54 million', 'light-years to the Virgo Cluster of galaxies'],
      ['4 days', 'for Spica’s twin stars to orbit each other'],
    ],
    scenes: ['Star-hop outward from the Big Dipper', 'Read a star’s temperature from its color'],
    facts: [
      [
        'Arcturus',
        [
          [
            'Arcturus is the brightest star in the northern celestial hemisphere.',
            'Only three stars in the entire night sky shine brighter.',
            'astArcturus',
          ],
          [
            'Arcturus is an orange giant roughly 25 times wider than the Sun.',
            'It radiates about 170 times as much total light.',
            'astArcturus',
          ],
          [
            'Arcturus offers a preview of our Sun’s distant future.',
            'Carrying roughly the Sun’s mass at an age of about 7 billion years, it has exhausted its core hydrogen and expanded into a giant.',
            'astArcturus',
          ],
          [
            'In 1933, starlight from Arcturus switched on the lights of the Chicago World’s Fair.',
            'Telescopes focused its beam onto photocells because astronomers then believed its light had departed 40 years earlier, during Chicago’s previous World’s Fair.',
            'astFair',
          ],
          [
            'Arcturus speeds across the sky fast enough to shift by one Moon-width in about 800 years.',
            'Most other bright stars drift far more slowly against the background.',
            'astArcturus',
          ],
          [
            'The name Arcturus means guardian of the bear.',
            'In Greek star lore, the herdsman Boötes follows Ursa Major around the northern pole.',
            'astArcturus astTheoi',
          ],
        ],
      ],
      [
        'Spica and Virgo',
        [
          [
            'Spica consists of two massive stars whipping around each other every four days.',
            'Gravity pulls them so close that both stars stretch into egg-like ovals.',
            'astSpica',
          ],
          [
            'Spica glows blue-white because its surface burns far hotter than the Sun.',
            'Its scorching temperature contrasts sharply with cooler, orange-tinted Arcturus nearby.',
            'astSpica',
          ],
          [
            'The name Spica comes from the Latin word for an ear of grain.',
            'Classical star maps depict the maiden Virgo holding that grain sheaf in her hand.',
            'astSpica',
          ],
          [
            'Behind Virgo lies a vast swarm of more than a thousand galaxies.',
            'Though invisible to unaided eyes, the Virgo Cluster sits roughly 54 million light-years away right where your finger points.',
            'astVirgo',
          ],
          ['Virgo ranks as the second largest of the 88 constellations.', 'Only Hydra covers more sky.', 'astArea'],
        ],
      ],
      [
        'Leo, the Northern Crown, and Hercules',
        [
          [
            'Regulus, the bright heart of Leo, completes one full spin in about 16 hours.',
            'That rapid rotation bulges its equator about a third wider than its pole-to-pole diameter.',
            'astRegulus',
          ],
          [
            'Leo’s head forms a striking backward question mark in the spring sky.',
            'Sky-watchers call that curve the Sickle, with bright Regulus marking the dot at its base.',
            'skycalc',
          ],
          [
            'The Northern Crown forms a delicate arc of stars right beside Arcturus.',
            'Greek tradition linked this semicircle to the crown of Ariadne.',
            'astTheoi',
          ],
          [
            'Along one edge of the Keystone of Hercules sits a dense globe of several hundred thousand stars.',
            'Known as M13, this globular cluster measures about 145 light-years wide and lies 22,000 to 25,000 light-years away, appearing as a faint smudge to sharp eyes under dark skies.',
            'astM13',
          ],
          [
            'The stars in globular cluster M13 are more than twice as old as the Sun.',
            'They formed about 11.65 billion years ago, compared with the Sun’s 4.6 billion years.',
            'astM13 astSun',
          ],
          [
            'In 1974, astronomers transmitted a radio message aimed toward M13.',
            'Traveling at the speed of light, the signal will need roughly 25,000 years to arrive.',
            'astM13',
          ],
        ],
      ],
    ],
    tips: {
      fact: 'The Arcturus starlight reaching your eye tonight departed about 37 years ago. Who in the group was born that year?',
      ask: 'Compare orange Arcturus with blue-white Spica: which star burns hotter?',
      do: 'Trace the sweeping arc from the Big Dipper’s handle together while reciting “arc to Arcturus, speed on to Spica.”',
      theme: 'A star’s color reveals its temperature, and its temperature tells its life story.',
      story:
        'In 1933, organizers wanted a memorable spark to open the Chicago World’s Fair. Astronomers aimed telescopes at Arcturus, captured its faint beam on a light sensor, and wired the signal to throw the switch on the fairgrounds. They picked this star because they thought its light had left roughly forty years earlier, when Chicago hosted its last fair. Look up at that orange beacon off the Dipper’s handle: the light touching your eye set out when someone here was just entering the world.',
      where: 'Any clearing with unobstructed southern and western skies in May and June.',
      care: 'Verify that Spica and Leo still stand above the canyon walls before promising them, as both set early by midsummer.',
      tricks: [
        'Ask visitors what color they perceive before naming it; eyes read Arcturus as orange, gold, or amber.',
        'Anchor Arcturus to a personal milestone by asking, “Who is about 37?”',
        'Mention upfront that M13 is subtle and challenging so no visitor feels discouraged.',
      ],
      school: [
        ['Grade 5', '5-ESS1-1', 'Why does Arcturus shine 170 times brighter than the Sun yet look far dimmer from Earth?'],
        ['High school', 'HS-ESS1-1', 'Use Arcturus to model our Sun’s eventual transition into a red giant.'],
      ],
    },
    intro: [
      'Arcturus is where a spring sky program turns a single pattern into a working map. Begin at the Big Dipper, sweep along the curve of its handle, and the first bright beacon you reach is orange Arcturus. Keep tracing that same arc to land on blue-white Spica. “Arc to Arcturus, speed on to Spica” sticks instantly with visitors of every age, introducing the brightest star of the northern sky and one of the four brightest in the entire night.',
      'Arcturus also carries a compelling story of stellar evolution and time. Lying about 37 light-years away, this orange giant weighs roughly as much as our Sun yet has burned through its core hydrogen and swollen to about 25 times the Sun’s width. Whenever someone wonders what awaits our own star billions of years from now, you can point directly to Arcturus. And because its light takes 37 years to arrive, anyone that age is watching starlight from their birth year.',
      'Surrounding Arcturus sits the rest of spring’s cast. Boötes, the herdsman, rises like a kite above it; Virgo holds Spica against a hidden backdrop of more than a thousand galaxies; Leo sketches his backward question mark to the west; and the Northern Crown and Hercules bridge east toward summer. Offer one memorable reason to care about each pattern, then move on.',
    ],
  },

  skysummer: {
    what: 'Vega, Altair, and Deneb span a giant triangle high overhead throughout Yosemite’s summer nights. Beneath them in the south sit Scorpius and the Teapot of Sagittarius, linked by the glowing river of the Milky Way.',
    glance: [
      ['25 light-years', 'distance to Vega'],
      ['17 light-years', 'distance to Altair'],
      ['1,400 or more', 'light-years to Deneb, estimated'],
      ['Under 9 hours', 'for Altair to complete one spin'],
      ['26°', 'highest altitude Antares ever reaches in Yosemite'],
      ['12,000 years', 'until Vega returns as the North Star'],
    ],
    scenes: ['Explore the Summer Triangle and Milky Way', 'Three stars of similar brightness, worlds apart'],
    facts: [
      [
        'Vega',
        [
          [
            'Vega passes nearly straight overhead on Yosemite summer nights.',
            'From the park’s latitude, it climbs within about one degree of the zenith.',
            'skycalc',
          ],
          [
            'Vega lies just 25 light-years from Earth.',
            'That proximity helps make it the fifth brightest star in the night sky.',
            'astVegaNasa astVega',
          ],
          [
            'Vega served as Earth’s North Star about 14,000 years ago and will claim that role again.',
            'Earth’s slow axial wobble will swing the celestial pole back near Vega in about 12,000 years.',
            'astVegaNasa',
          ],
          [
            'A broad disk of dust and rocky debris orbits Vega.',
            'Astronomers recognize this as the type of raw material from which planets assemble.',
            'astVegaNasa',
          ],
        ],
      ],
      [
        'Altair',
        [
          [
            'Altair spins completely around in less than nine hours.',
            'Compared with the Sun’s 25-day rotation, that dizzying whirl flattens Altair more than a fifth wider at its equator than from pole to pole.',
            'astAltair astSun',
          ],
          [
            'Altair became the first sunlike star beyond our Sun to have its surface directly imaged.',
            'Linked telescopes atop Mount Wilson in California revealed its visibly flattened disk.',
            'astAltairImg',
          ],
          ['Altair ranks among our nearest bright stellar neighbors.', 'It lies roughly 17 light-years away.', 'astAltair'],
        ],
      ],
      [
        'Deneb',
        [
          [
            'Deneb appears the dimmest of the Summer Triangle’s three stars, yet it is by far the most powerful.',
            'This distant supergiant pours out 50,000 to 200,000 times as much light as our Sun.',
            'astDeneb',
          ],
          [
            'Astronomers still do not know Deneb’s exact distance.',
            'Estimates span roughly 1,400 to 3,000 light-years because Deneb is too bright and distant for our sharpest star-mapping satellite.',
            'astDeneb',
          ],
        ],
      ],
      [
        'The Milky Way inside the Triangle',
        [
          [
            'A dark lane splits the glowing Milky Way right through the Summer Triangle.',
            'Known as the Great Rift, it is not empty space but dense clouds of gas and dust blocking starlight behind them and incubating future stars.',
            'astRift',
          ],
          [
            'Cygnus the Swan glides straight down the band of the Milky Way.',
            'Anchored by Deneb at its tail, Cygnus is also called the Northern Cross, with its long shaft aligned along our galaxy’s plane.',
            'skycalc',
          ],
        ],
      ],
      [
        'Low in the southern sky',
        [
          [
            'Antares is a red supergiant vast enough to swallow Mars.',
            'Placed where our Sun sits, it would engulf every planet past the orbit of Mars; it shines from about 550 light-years away.',
            'astAntares',
          ],
          [
            'The name Antares translates as rival of Mars.',
            'Both glow unmistakably reddish, and the planet periodically drifts right past the star.',
            'astAntares',
          ],
          [
            'Antares never rises higher than about 26 degrees above Yosemite’s southern horizon.',
            'Scorpius’s curved tail hangs even lower: from the valley school ball field, the stinger never clears the south wall, though higher overlooks reveal it.',
            'skycalc',
          ],
          [
            'When Scorpius rises in the east, Orion sinks in the west.',
            'Greek myth explains that the gods placed hunter and scorpion on opposite sides of the sky so they could never clash again.',
            'astTheoi skycalc',
          ],
          [
            'From the Yosemite Valley school ball field, the southern cliffs hide the Teapot of Sagittarius on July evenings.',
            'It clears the wall late on August evenings and shines easiest during the first half of September around nine or ten.',
            'skycalc',
          ],
          [
            'The spout of the Teapot points straight toward the center of our Milky Way galaxy.',
            'Sagittarius’s brightest stars sketch a tidy teapot whose steam rises right out of our galactic core.',
            'skycalc sgra',
          ],
        ],
      ],
    ],
    tips: {
      fact: 'Three stars that look like twins overhead tell a different story: two are porch lights next door, and one is a lighthouse far beyond the horizon.',
      ask: 'One corner of this triangle sits dramatically farther away than the other two. Which star do you pick?',
      do: 'Share the story of the Weaver Girl and the Cowherd while visitors trace the silver river separating Vega and Altair.',
      theme: 'How bright a star looks from Earth says almost nothing about its true power until you know its distance.',
      story:
        'Spot the brightest star soaring high in the east: Vega, whose light departed 25 years ago. Drop across the pale river of stars to Altair, just 17 light-years out. Then look to Deneb at the tail of the Swan. Deneb appears the faintest of the three, yet its light set out at least 1,400 years ago. To shine this clearly across such a gulf, it must blaze with the force of tens of thousands of Suns. Three stars that look like peers could hardly be more different.',
      where: 'Stretch out on the school ball field or a wide meadow; the Summer Triangle rides high overhead from August to October.',
      care: 'Wildfire smoke erases the Milky Way first; acknowledge conditions honestly and pivot to the Triangle’s bright stars.',
      tricks: [
        'Anchor every group in what everyone can immediately see: three bold stars.',
        'Demonstrate apparent brightness on the ground using three people holding flashlights at dramatically different distances.',
        'Close on the dark dust lanes of the Great Rift rather than piling on more constellations.',
      ],
      school: [
        ['Grade 5', '5-ESS1-1', 'Explain why Deneb appears fainter than Vega even though it radiates far more energy.'],
        ['High school', 'HS-ESS1-3', 'Where will the heavy elements forged inside Antares go after the star dies?'],
      ],
    },
    intro: [
      'From June through October, Yosemite’s evening sky hands interpreters an effortless opening. Look high overhead for three brilliant beacons: Vega, Altair, and Deneb. Each anchors its own constellation, Vega in the Lyre, Altair in the Eagle, and Deneb in the Swan, and together they outline the Summer Triangle. Because it cuts clearly through campground glow, it is often the first sky landmark visitors remember back home.',
      'The Summer Triangle also delivers astronomy’s most revealing lesson about perspective. All three corners look comparable in brightness, yet they are wildly different worlds. Altair lies 17 light-years away and spins fast enough to flatten its poles; Vega sits 25 light-years out and will reclaim the title of North Star in about 12,000 years; Deneb shines from more than a thousand light-years away, blazing like tens of thousands of Suns just to match its neighbors. Brightness deceives until distance enters the story.',
      'Streaming straight through the Triangle runs the Milky Way, our own galaxy seen edge-on from within, split down the middle by the dust clouds of the Great Rift. Follow that glowing band south to red-hearted Antares in Scorpius and the Teapot pointing toward our galactic center. Because valley walls block both low southern patterns early in summer, check your site beforehand, then close your evening lying back beneath the Triangle in shared silence.',
    ],
  },
};
